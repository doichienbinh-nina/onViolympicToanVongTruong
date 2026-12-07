import { ExamAttemptRecord, GameMode, Question, SavedSessionState } from '../types/quiz';
import {
  BADGE_CATALOG,
  BOSS_CATALOG,
  calculateLevelFromXp,
  createDailyQuestsForCycle,
  createWeeklyQuestsForCycle,
  DEFAULT_GAME_ENGINE_CONFIG,
  getVietnamDateKey,
  getVietnamWeekKey,
  ITEM_CATALOG,
  OUTFIT_CATALOG,
} from './gameCatalog';
import { compactSavedSession } from './DataMigrationService';
import { IGameStorageAdapter } from './IndexedDBAdapter';
import { localGameStorage } from './LocalGameStorage';
import { normalizeProfileIntegrity } from './LocalProfileService';
import { generateUuidV4 } from './StorageIntegrityService';
import {
  AttemptOutcomeSummary,
  AvatarId,
  BadgeId,
  GameEngineConfig,
  GameEventLogRecord,
  ItemId,
  OutfitId,
  ProfileSavedSessionRecord,
  QuestProgressRecord,
  RewardTransactionRecord,
  WarriorProfileData,
} from './types';

function updateQuestProgressList(
  quests: QuestProgressRecord[],
  deltas: Partial<Record<QuestProgressRecord['metric'], number>>,
  absolutes?: Partial<Record<QuestProgressRecord['metric'], number>>
): QuestProgressRecord[] {
  return quests.map((q) => {
    let nextCurrent = q.current;
    const absVal = absolutes?.[q.metric];
    if (typeof absVal === 'number') {
      nextCurrent = Math.max(nextCurrent, absVal);
    }
    const deltaVal = deltas[q.metric];
    if (typeof deltaVal === 'number' && deltaVal > 0) {
      nextCurrent = nextCurrent + deltaVal;
    }
    return {
      ...q,
      current: Math.min(q.target, nextCurrent),
    };
  });
}

function hydrateSessionRecord(
  record: ProfileSavedSessionRecord,
  questionMap: Map<string, Question>
): SavedSessionState | null {
  const hydratedQuestions: Question[] = [];
  for (const ref of record.questionRefs) {
    const base = questionMap.get(ref.questionId);
    if (!base) continue;
    if (base.type === 'mcq' && ref.shuffledOptions && ref.mappedCorrectAnswer) {
      hydratedQuestions.push({
        ...base,
        options: [...ref.shuffledOptions],
        correctAnswer: ref.mappedCorrectAnswer,
      });
    } else {
      hydratedQuestions.push({ ...base });
    }
  }
  if (hydratedQuestions.length === 0) return null;

  return {
    sessionKey: record.sessionKey,
    attemptId: record.attemptId,
    examId: record.examId,
    title: record.title,
    subtitle: record.subtitle,
    mode: record.mode,
    durationMinutes: record.durationMinutes,
    questions: hydratedQuestions,
    currentIndex: Math.min(record.currentIndex, Math.max(0, hydratedQuestions.length - 1)),
    answers: record.answers,
    flagged: record.flagged,
    streak: record.streak,
    bestStreakRun: record.bestStreakRun,
    hearts: record.hearts,
    elapsedSeconds: record.elapsedSeconds,
    remainingSeconds: record.remainingSeconds,
    updatedAt: record.updatedAt,
  };
}

export class GamePersistenceService {
  private adapter: IGameStorageAdapter;

  constructor(adapter: IGameStorageAdapter) {
    this.adapter = adapter;
  }

  getAdapter(): IGameStorageAdapter {
    return this.adapter;
  }

  getGameConfig(): GameEngineConfig {
    return localGameStorage.loadAdminGameConfig(DEFAULT_GAME_ENGINE_CONFIG);
  }

  /**
   * Checks Asia/Ho_Chi_Minh (GMT+7) day and week cycle.
   * Resets ONLY expired daily/weekly quests; NEVER resets XP, Level, Coins, Avatar, Badges, Inventory, or History.
   */
  async refreshQuestCycles(
    profileId: string,
    now: Date = new Date()
  ): Promise<WarriorProfileData | null> {
    const raw = await this.adapter.getProfile(profileId);
    if (!raw) return null;
    const profile = normalizeProfileIntegrity(raw, now);

    const todayKey = getVietnamDateKey(now);
    const weekKey = getVietnamWeekKey(now);
    let changed = false;

    const nextProfile: WarriorProfileData = { ...profile };
    if (profile.dailyQuests.cycleKey !== todayKey) {
      nextProfile.dailyQuests = createDailyQuestsForCycle(todayKey);
      changed = true;
    }
    if (profile.weeklyQuests.cycleKey !== weekKey) {
      nextProfile.weeklyQuests = createWeeklyQuestsForCycle(weekKey);
      changed = true;
    }

    if (changed) {
      nextProfile.updatedAt = now.toISOString();
      await this.adapter.saveProfile(nextProfile);
      localGameStorage.broadcast('profile_updated', profileId);
      return nextProfile;
    }

    return profile;
  }

  /**
   * Records individual question outcomes (Practice / Climb live check or Exam submit).
   * Atomically updates wrongQuestionBank, correctedQuestionIds, topicStats, daily/weekly quests, and awards XP/Coins.
   */
  async recordQuestionOutcomes(
    profileId: string,
    outcomes: Array<{
      questionId: string;
      isCorrect: boolean;
      userAnswer?: string;
      topic?: Question['topic'];
    }>,
    eventId: string,
    now: Date = new Date()
  ): Promise<WarriorProfileData | null> {
    if (outcomes.length === 0) return this.adapter.getProfile(profileId);

    const refreshed = await this.refreshQuestCycles(profileId, now);
    if (!refreshed) return null;

    const config = this.getGameConfig();
    const nowIso = now.toISOString();
    const nextWrongBank = { ...(refreshed.progress.wrongQuestionBank ?? {}) };
    const nextCorrectedSet = new Set(refreshed.correctedQuestionIds);
    const nextTopicStats = { ...refreshed.topicStats };

    let correctCount = 0;
    let wrongFixedCount = 0;

    for (const item of outcomes) {
      if (item.topic && nextTopicStats[item.topic]) {
        const cur = nextTopicStats[item.topic];
        const nextAns = cur.answered + 1;
        const nextCor = cur.correct + (item.isCorrect ? 1 : 0);
        nextTopicStats[item.topic] = {
          ...cur,
          answered: nextAns,
          correct: nextCor,
          bestAccuracy: Math.max(cur.bestAccuracy, Math.round((nextCor / Math.max(1, nextAns)) * 100)),
          lastPracticedAt: nowIso,
        };
      }

      if (!item.isCorrect) {
        const existing = nextWrongBank[item.questionId];
        nextWrongBank[item.questionId] = {
          questionId: item.questionId,
          wrongCount: (existing?.wrongCount ?? 0) + 1,
          lastWrongAt: nowIso,
          lastUserAnswer: item.userAnswer ?? existing?.lastUserAnswer,
        };
      } else {
        correctCount += 1;
        if (nextWrongBank[item.questionId]) {
          delete nextWrongBank[item.questionId];
          nextCorrectedSet.add(item.questionId);
          wrongFixedCount += 1;
        }
      }
    }

    const answerXp = correctCount * config.xpPerCorrectAnswer;
    const answerCoins = correctCount * config.coinsPerCorrectAnswer;
    const fixXp = wrongFixedCount * config.xpPerWrongFix;
    const fixCoins = wrongFixedCount * config.coinsPerWrongFix;

    const totalXpDelta = answerXp + fixXp;
    const totalCoinsDelta = answerCoins + fixCoins;

    const nextXp = refreshed.xp + totalXpDelta;
    const nextCoins = refreshed.coins + totalCoinsDelta;
    const levelInfo = calculateLevelFromXp(nextXp);

    const questDeltas = {
      questions_answered: outcomes.length,
      questions_correct: correctCount,
      wrong_fixed: wrongFixedCount,
    };

    const nextProfile: WarriorProfileData = {
      ...refreshed,
      xp: nextXp,
      coins: nextCoins,
      level: levelInfo.level,
      title: levelInfo.title,
      topicStats: nextTopicStats,
      correctedQuestionIds: Array.from(nextCorrectedSet),
      progress: {
        ...refreshed.progress,
        wrongQuestionBank: nextWrongBank,
      },
      dailyQuests: {
        ...refreshed.dailyQuests,
        updatedAt: nowIso,
        quests: updateQuestProgressList(refreshed.dailyQuests.quests, questDeltas),
      },
      weeklyQuests: {
        ...refreshed.weeklyQuests,
        updatedAt: nowIso,
        quests: updateQuestProgressList(refreshed.weeklyQuests.quests, questDeltas),
      },
    };

    const transactions: RewardTransactionRecord[] = [];
    if (answerXp > 0 || answerCoins > 0) {
      transactions.push({
        txId: generateUuidV4(),
        eventId,
        profileId,
        type: 'answer_correct',
        xpDelta: answerXp,
        coinsDelta: answerCoins,
        note: `Trả lời đúng ${correctCount} câu hỏi.`,
        createdAt: nowIso,
      });
    }
    if (fixXp > 0 || fixCoins > 0) {
      transactions.push({
        txId: generateUuidV4(),
        eventId,
        profileId,
        type: 'wrong_fix',
        xpDelta: fixXp,
        coinsDelta: fixCoins,
        note: `Sửa đúng ${wrongFixedCount} câu từng làm sai trong Thung lũng Rèn luyện.`,
        createdAt: nowIso,
      });
    }

    const events: GameEventLogRecord[] = [
      {
        eventId,
        profileId,
        kind: 'question_outcomes',
        summary: `Cập nhật ${outcomes.length} câu (${correctCount} đúng, ${wrongFixedCount} sửa sai).`,
        createdAt: nowIso,
      },
    ];

    const res = await this.adapter.commitProfileMutation({
      profile: nextProfile,
      transactions,
      events,
      idempotencyEventId: eventId,
    });

    if (res.applied) {
      localGameStorage.broadcast('profile_updated', profileId);
    }
    return res.profile;
  }

  /**
   * Atomically completes an exam/practice/climb session with strict `attemptEventId` idempotency.
   * Clicking Submit multiple times or re-entering results screen CANNOT double-award XP/Coins.
   */
  async recordAttemptCompletion(params: {
    profileId: string;
    record: ExamAttemptRecord;
    bestStreakInRun: number;
    attemptEventId: string;
    standardExamIds: string[];
    now?: Date;
  }): Promise<{ profile: WarriorProfileData; summary: AttemptOutcomeSummary } | null> {
    const { profileId, record, bestStreakInRun, attemptEventId, standardExamIds } = params;
    const now = params.now ?? new Date();
    const nowIso = now.toISOString();

    const refreshed = await this.refreshQuestCycles(profileId, now);
    if (!refreshed) return null;

    // Fast duplicate check before computing
    if (refreshed.processedEventIds.includes(attemptEventId)) {
      return {
        profile: refreshed,
        summary: {
          attemptRecord: record,
          xpEarned: 0,
          coinsEarned: 0,
          leveledUp: false,
          oldLevel: refreshed.level,
          newLevel: refreshed.level,
          newBadges: [],
          grantedRewards: [],
          duplicateIgnored: true,
        },
      };
    }

    const config = this.getGameConfig();
    const nextBestByExam = { ...refreshed.progress.bestByExam };
    const isStandardExam = standardExamIds.includes(record.examId);

    if (isStandardExam) {
      const old = nextBestByExam[record.examId];
      nextBestByExam[record.examId] = {
        bestScore: Math.max(old?.bestScore ?? 0, record.score),
        bestCorrect: Math.max(old?.bestCorrect ?? 0, record.correctCount),
        totalCount: record.totalCount,
        stars: Math.max(old?.stars ?? 0, record.stars),
        attempts: (old?.attempts ?? 0) + 1,
      };
    }

    const totalStars = Object.values(nextBestByExam).reduce((sum, e) => sum + e.stars, 0);
    const completedExamCount = Object.keys(nextBestByExam).length;
    const perfectExamsCount = Object.values(nextBestByExam).filter((e) => e.stars >= 3).length;
    const nextBestStreak = Math.max(refreshed.progress.bestStreak, bestStreakInRun);
    const nextRecentHistory = [record, ...refreshed.progress.recentHistory].slice(0, 60);

    // Base completion rewards
    const completionXp = config.xpPerExamBonus + record.stars * 20;
    const completionCoins = record.stars * config.coinsPerStar + (record.correctCount > 0 ? 10 : 0);

    const transactions: RewardTransactionRecord[] = [
      {
        txId: generateUuidV4(),
        eventId: attemptEventId,
        profileId,
        type: 'exam_complete',
        xpDelta: completionXp,
        coinsDelta: completionCoins,
        note: `Hoàn thành lượt ${record.examId} (${record.correctCount}/${record.totalCount} đúng, ${record.stars} sao).`,
        createdAt: nowIso,
      },
    ];

    let totalXpEarned = completionXp;
    let totalCoinsEarned = completionCoins;

    // Evaluate Boss Challenges
    const nextBossStates = { ...refreshed.bossStates };
    let bossDefeatedId: string | undefined;
    const scorePct = record.totalCount > 0 ? Math.round((record.correctCount / record.totalCount) * 100) : 0;

    for (const boss of BOSS_CATALOG) {
      const curState = nextBossStates[boss.bossId] ?? {
        bossId: boss.bossId,
        unlocked: totalStars >= boss.requiredStarsToUnlock,
        defeated: false,
        bestScore: 0,
        attempts: 0,
      };
      const unlocked = curState.unlocked || totalStars >= boss.requiredStarsToUnlock;
      let defeated = curState.defeated;
      let defeatedAt = curState.defeatedAt;
      let bestScore = curState.bestScore;
      let attempts = curState.attempts;

      if (record.examId === boss.examId && unlocked) {
        attempts += 1;
        bestScore = Math.max(bestScore, record.score);
        if (!defeated && scorePct >= boss.minScorePercent) {
          defeated = true;
          defeatedAt = nowIso;
          bossDefeatedId = boss.bossId;
          totalXpEarned += boss.rewardXp;
          totalCoinsEarned += boss.rewardCoins;
          transactions.push({
            txId: generateUuidV4(),
            eventId: attemptEventId,
            profileId,
            type: 'boss_clear',
            xpDelta: boss.rewardXp,
            coinsDelta: boss.rewardCoins,
            note: `Đánh bại Boss ${boss.name}!`,
            createdAt: nowIso,
          });
        }
      }

      nextBossStates[boss.bossId] = {
        bossId: boss.bossId,
        unlocked,
        defeated,
        defeatedAt,
        bestScore,
        attempts,
      };
    }

    // Evaluate Badge unlocks
    const ownedBadgeSet = new Set(refreshed.unlockedBadges.map((b) => b.badgeId));
    const newlyUnlockedBadges: BadgeId[] = [];
    const anyBossDefeated = Object.values(nextBossStates).some((b) => b.defeated);

    const badgeChecks: Array<[BadgeId, boolean]> = [
      ['first-victory', nextRecentHistory.length >= 1],
      ['streak-5', nextBestStreak >= 5],
      ['streak-10', nextBestStreak >= 10],
      ['perfect-exam', perfectExamsCount >= 1],
      ['wrong-conqueror', refreshed.correctedQuestionIds.length >= 5],
      ['five-exams', completedExamCount >= 5],
      ['boss-slayer', anyBossDefeated],
    ];

    const nextUnlockedBadges = [...refreshed.unlockedBadges];
    for (const [badgeId, met] of badgeChecks) {
      if (met && !ownedBadgeSet.has(badgeId)) {
        const def = BADGE_CATALOG.find((b) => b.id === badgeId);
        ownedBadgeSet.add(badgeId);
        newlyUnlockedBadges.push(badgeId);
        nextUnlockedBadges.push({ badgeId, unlockedAt: nowIso });
        if (def) {
          totalXpEarned += def.rewardXp;
          totalCoinsEarned += def.rewardCoins;
          transactions.push({
            txId: generateUuidV4(),
            eventId: attemptEventId,
            profileId,
            type: 'badge_unlock',
            xpDelta: def.rewardXp,
            coinsDelta: def.rewardCoins,
            badgeId,
            note: `Mở khóa huy hiệu "${def.name}".`,
            createdAt: nowIso,
          });
        }
      }
    }

    // Update World Progress
    const unlockedIslands = new Set(refreshed.worldProgress.unlockedIslandIds);
    unlockedIslands.add('island-knowledge');
    unlockedIslands.add('island-valley');
    if (completedExamCount >= 1 || nextRecentHistory.length >= 1) {
      unlockedIslands.add('island-quests');
    }
    if (totalStars >= 3) {
      unlockedIslands.add('island-arena');
    }
    if (totalStars >= 9) {
      unlockedIslands.add('island-summit');
    }
    const journeyPercent = Math.min(
      100,
      Math.round((completedExamCount / Math.max(1, standardExamIds.length)) * 100)
    );

    const nextXp = refreshed.xp + totalXpEarned;
    const nextCoins = refreshed.coins + totalCoinsEarned;
    const prevLevel = refreshed.level;
    const levelInfo = calculateLevelFromXp(nextXp);

    const climbRunsCount = nextRecentHistory.filter((h) => h.mode === 'climb').length;
    const questDeltas = {
      exams_completed: 1,
      climb_runs: record.mode === 'climb' ? 1 : 0,
    };
    const journeyAbsolutes = {
      exams_completed: Math.max(completedExamCount, nextRecentHistory.length),
      total_stars: totalStars,
      perfect_exams: perfectExamsCount,
      climb_runs: climbRunsCount,
    };

    const nextProfile: WarriorProfileData = {
      ...refreshed,
      xp: nextXp,
      coins: nextCoins,
      level: levelInfo.level,
      title: levelInfo.title,
      unlockedBadges: nextUnlockedBadges,
      practiceSessionCount: refreshed.practiceSessionCount + 1,
      bossStates: nextBossStates,
      worldProgress: {
        unlockedIslandIds: Array.from(unlockedIslands),
        completedIslandIds:
          journeyPercent >= 100
            ? Array.from(unlockedIslands)
            : refreshed.worldProgress.completedIslandIds,
        currentIslandId:
          totalStars >= 9
            ? 'island-summit'
            : totalStars >= 3
              ? 'island-arena'
              : 'island-knowledge',
        journeyPercent,
      },
      progress: {
        ...refreshed.progress,
        totalStars,
        totalCorrect: refreshed.progress.totalCorrect + record.correctCount,
        totalAttempted: refreshed.progress.totalAttempted + record.totalCount,
        bestStreak: nextBestStreak,
        bestByExam: nextBestByExam,
        recentHistory: nextRecentHistory,
      },
      dailyQuests: {
        ...refreshed.dailyQuests,
        updatedAt: nowIso,
        quests: updateQuestProgressList(refreshed.dailyQuests.quests, questDeltas),
      },
      weeklyQuests: {
        ...refreshed.weeklyQuests,
        updatedAt: nowIso,
        quests: updateQuestProgressList(refreshed.weeklyQuests.quests, questDeltas),
      },
      journeyQuests: updateQuestProgressList(refreshed.journeyQuests, {}, journeyAbsolutes),
    };

    const res = await this.adapter.commitProfileMutation({
      profile: nextProfile,
      transactions,
      events: [
        {
          eventId: attemptEventId,
          profileId,
          kind: 'attempt_completed',
          summary: `Hoàn thành ${record.examId} (${record.mode}): +${totalXpEarned} XP, +${totalCoinsEarned} Xu.`,
          createdAt: nowIso,
        },
      ],
      idempotencyEventId: attemptEventId,
    });

    if (res.duplicate) {
      return {
        profile: res.profile,
        summary: {
          attemptRecord: record,
          xpEarned: 0,
          coinsEarned: 0,
          leveledUp: false,
          oldLevel: res.profile.level,
          newLevel: res.profile.level,
          newBadges: [],
          grantedRewards: [],
          duplicateIgnored: true,
        },
      };
    }

    localGameStorage.broadcast('profile_updated', profileId);

    return {
      profile: res.profile,
      summary: {
        attemptRecord: record,
        xpEarned: totalXpEarned,
        coinsEarned: totalCoinsEarned,
        leveledUp: levelInfo.level > prevLevel,
        oldLevel: prevLevel,
        newLevel: levelInfo.level,
        newBadges: newlyUnlockedBadges,
        bossDefeatedId,
        grantedRewards: [],
        duplicateIgnored: false,
      },
    };
  }

  /**
   * Atomically claims a completed Daily, Weekly, or Journey quest reward with idempotency.
   */
  async claimQuestReward(
    profileId: string,
    category: 'daily' | 'weekly' | 'journey',
    questId: string
  ): Promise<{ profile: WarriorProfileData; claimed: boolean } | null> {
    const refreshed = await this.refreshQuestCycles(profileId);
    if (!refreshed) return null;

    const list =
      category === 'daily'
        ? refreshed.dailyQuests.quests
        : category === 'weekly'
          ? refreshed.weeklyQuests.quests
          : refreshed.journeyQuests;

    const targetQuest = list.find((q) => q.questId === questId);
    if (!targetQuest || targetQuest.claimed || targetQuest.current < targetQuest.target) {
      return { profile: refreshed, claimed: false };
    }

    const cycleTag =
      category === 'daily'
        ? refreshed.dailyQuests.cycleKey
        : category === 'weekly'
          ? refreshed.weeklyQuests.cycleKey
          : 'journey';
    const eventId = `quest-claim::${profileId}::${category}::${cycleTag}::${questId}`;
    const nowIso = new Date().toISOString();

    const markClaimed = (items: QuestProgressRecord[]) =>
      items.map((q) => (q.questId === questId ? { ...q, claimed: true, claimedAt: nowIso } : q));

    const nextXp = refreshed.xp + targetQuest.rewardXp;
    const nextCoins = refreshed.coins + targetQuest.rewardCoins;
    const levelInfo = calculateLevelFromXp(nextXp);

    const nextProfile: WarriorProfileData = {
      ...refreshed,
      xp: nextXp,
      coins: nextCoins,
      level: levelInfo.level,
      title: levelInfo.title,
      dailyQuests:
        category === 'daily'
          ? { ...refreshed.dailyQuests, quests: markClaimed(refreshed.dailyQuests.quests) }
          : refreshed.dailyQuests,
      weeklyQuests:
        category === 'weekly'
          ? { ...refreshed.weeklyQuests, quests: markClaimed(refreshed.weeklyQuests.quests) }
          : refreshed.weeklyQuests,
      journeyQuests:
        category === 'journey' ? markClaimed(refreshed.journeyQuests) : refreshed.journeyQuests,
    };

    const res = await this.adapter.commitProfileMutation({
      profile: nextProfile,
      transactions: [
        {
          txId: generateUuidV4(),
          eventId,
          profileId,
          type: 'quest_claim',
          xpDelta: targetQuest.rewardXp,
          coinsDelta: targetQuest.rewardCoins,
          note: `Nhận thưởng nhiệm vụ "${targetQuest.title}".`,
          createdAt: nowIso,
        },
      ],
      events: [
        {
          eventId,
          profileId,
          kind: 'quest_claim',
          summary: `Nhận thưởng "${targetQuest.title}" (+${targetQuest.rewardXp} XP, +${targetQuest.rewardCoins} Xu).`,
          createdAt: nowIso,
        },
      ],
      idempotencyEventId: eventId,
    });

    if (res.applied) {
      localGameStorage.broadcast('profile_updated', profileId);
    }
    return { profile: res.profile, claimed: res.applied };
  }

  /**
   * Atomically purchases an item or outfit using Math Coins and writes transaction ledger.
   */
  async purchaseCatalogEntry(
    profileId: string,
    kind: 'item' | 'outfit',
    id: ItemId | OutfitId
  ): Promise<{ profile: WarriorProfileData; ok: boolean; message: string }> {
    const raw = await this.adapter.getProfile(profileId);
    if (!raw) {
      throw new Error('Không tìm thấy hồ sơ Chiến binh.');
    }
    const profile = normalizeProfileIntegrity(raw);
    const nowIso = new Date().toISOString();

    if (kind === 'outfit') {
      const outfit = OUTFIT_CATALOG.find((o) => o.id === id);
      if (!outfit) return { profile, ok: false, message: 'Trang phục không tồn tại.' };
      if (profile.ownedOutfitIds.includes(outfit.id)) {
        const equipped = { ...profile, equippedOutfitId: outfit.id, updatedAt: nowIso };
        await this.adapter.saveProfile(equipped);
        localGameStorage.broadcast('profile_updated', profileId);
        return { profile: equipped, ok: true, message: `Đã trang bị ${outfit.name}!` };
      }
      if (profile.coins < outfit.costCoins) {
        return {
          profile,
          ok: false,
          message: `Con cần thêm ${outfit.costCoins - profile.coins} Math Coins để đổi ${outfit.name}.`,
        };
      }

      const eventId = `shop-outfit::${profileId}::${outfit.id}`;
      const nextProfile: WarriorProfileData = {
        ...profile,
        coins: profile.coins - outfit.costCoins,
        ownedOutfitIds: [...profile.ownedOutfitIds, outfit.id],
        equippedOutfitId: outfit.id,
      };

      const res = await this.adapter.commitProfileMutation({
        profile: nextProfile,
        transactions: [
          {
            txId: generateUuidV4(),
            eventId,
            profileId,
            type: 'shop_purchase',
            xpDelta: 0,
            coinsDelta: -outfit.costCoins,
            itemId: outfit.id,
            note: `Đổi trang phục "${outfit.name}".`,
            createdAt: nowIso,
          },
        ],
        events: [
          {
            eventId,
            profileId,
            kind: 'shop_purchase',
            summary: `Đổi trang phục ${outfit.name} (-${outfit.costCoins} Xu).`,
            createdAt: nowIso,
          },
        ],
        idempotencyEventId: eventId,
      });

      if (res.applied) {
        localGameStorage.broadcast('profile_updated', profileId);
      }
      return { profile: res.profile, ok: true, message: `Đã mở khóa và trang bị ${outfit.name}!` };
    }

    const item = ITEM_CATALOG.find((i) => i.id === id);
    if (!item) return { profile, ok: false, message: 'Vật phẩm không tồn tại.' };
    if (profile.coins < item.costCoins) {
      return {
        profile,
        ok: false,
        message: `Con cần thêm ${item.costCoins - profile.coins} Math Coins để đổi ${item.name}.`,
      };
    }

    const eventId = `shop-item::${profileId}::${item.id}::${generateUuidV4()}`;
    const existingItem = profile.inventory.find((entry) => entry.itemId === item.id);
    const nextInventory = existingItem
      ? profile.inventory.map((entry) =>
          entry.itemId === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry
        )
      : [...profile.inventory, { itemId: item.id, quantity: 1, acquiredAt: nowIso }];

    const nextProfile: WarriorProfileData = {
      ...profile,
      coins: profile.coins - item.costCoins,
      inventory: nextInventory,
    };

    const res = await this.adapter.commitProfileMutation({
      profile: nextProfile,
      transactions: [
        {
          txId: generateUuidV4(),
          eventId,
          profileId,
          type: 'shop_purchase',
          xpDelta: 0,
          coinsDelta: -item.costCoins,
          itemId: item.id,
          note: `Đổi vật phẩm "${item.name}".`,
          createdAt: nowIso,
        },
      ],
      events: [
        {
          eventId,
          profileId,
          kind: 'shop_purchase',
          summary: `Đổi vật phẩm ${item.name} (-${item.costCoins} Xu).`,
          createdAt: nowIso,
        },
      ],
      idempotencyEventId: eventId,
    });

    if (res.applied) {
      localGameStorage.broadcast('profile_updated', profileId);
    }
    return { profile: res.profile, ok: true, message: `Đã thêm ${item.name} vào kho vật phẩm!` };
  }

  async updateAppearance(
    profileId: string,
    updates: { nickname?: string; avatarId?: AvatarId; equippedOutfitId?: OutfitId }
  ): Promise<WarriorProfileData | null> {
    const raw = await this.adapter.getProfile(profileId);
    if (!raw) return null;
    const profile = normalizeProfileIntegrity(raw);
    const nextProfile: WarriorProfileData = {
      ...profile,
      nickname:
        updates.nickname !== undefined ? updates.nickname.trim().slice(0, 24) : profile.nickname,
      avatarId: updates.avatarId ?? profile.avatarId,
      equippedOutfitId:
        updates.equippedOutfitId && profile.ownedOutfitIds.includes(updates.equippedOutfitId)
          ? updates.equippedOutfitId
          : profile.equippedOutfitId,
      updatedAt: new Date().toISOString(),
    };
    await this.adapter.saveProfile(nextProfile);
    localGameStorage.broadcast('profile_updated', profileId);
    return nextProfile;
  }

  async removeWrongQuestion(
    profileId: string,
    questionId: string
  ): Promise<WarriorProfileData | null> {
    const raw = await this.adapter.getProfile(profileId);
    if (!raw) return null;
    const profile = normalizeProfileIntegrity(raw);
    const cur = profile.progress.wrongQuestionBank ?? {};
    if (!cur[questionId]) return profile;
    const nextBank = { ...cur };
    delete nextBank[questionId];
    const nextProfile: WarriorProfileData = {
      ...profile,
      progress: {
        ...profile.progress,
        wrongQuestionBank: nextBank,
      },
      updatedAt: new Date().toISOString(),
    };
    await this.adapter.saveProfile(nextProfile);
    localGameStorage.broadcast('profile_updated', profileId);
    return nextProfile;
  }

  async saveActiveSession(profileId: string, snapshot: SavedSessionState): Promise<void> {
    const compact = compactSavedSession(profileId, snapshot);
    await this.adapter.saveSession(compact);
    localGameStorage.broadcast('session_updated', profileId);
  }

  async clearActiveSession(profileId: string, examId: string, mode: GameMode): Promise<void> {
    await this.adapter.deleteSession(profileId, `${examId}::${mode}`);
    localGameStorage.broadcast('session_updated', profileId);
  }

  async clearActiveSessionByKey(profileId: string, sessionKey: string): Promise<void> {
    await this.adapter.deleteSession(profileId, sessionKey);
    localGameStorage.broadcast('session_updated', profileId);
  }

  async loadHydratedSessions(
    profileId: string,
    allQuestions: Question[]
  ): Promise<Record<string, SavedSessionState>> {
    const records = await this.adapter.listSessions(profileId);
    const qMap = new Map(allQuestions.map((q) => [q.id, q]));
    const result: Record<string, SavedSessionState> = {};
    for (const rec of records) {
      const hydrated = hydrateSessionRecord(rec, qMap);
      if (hydrated) {
        result[hydrated.sessionKey] = hydrated;
      }
    }
    return result;
  }

  async listTransactions(profileId: string): Promise<RewardTransactionRecord[]> {
    return this.adapter.listTransactions(profileId);
  }

  async listEvents(profileId: string): Promise<GameEventLogRecord[]> {
    return this.adapter.listEvents(profileId);
  }
}
