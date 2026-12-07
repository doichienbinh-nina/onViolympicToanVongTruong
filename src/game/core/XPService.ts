import { ExamAttemptRecord, GameMode, Question } from '../../types/quiz';
import {
  BADGE_CATALOG,
  BOSS_CATALOG,
  createDailyQuestsForCycle,
  createWeeklyQuestsForCycle,
  getVietnamDateKey,
  getVietnamWeekKey,
} from '../gameCatalog';
import { IGameStorageAdapter } from '../IndexedDBAdapter';
import { localGameStorage } from '../LocalGameStorage';
import { normalizeProfileIntegrity } from '../LocalProfileService';
import { generateUuidV4 } from '../StorageIntegrityService';
import {
  AttemptOutcomeSummary,
  BadgeId,
  GameEventLogRecord,
  LevelUpNotification,
  QuestProgressRecord,
  RewardTransactionRecord,
  WarriorProfileData,
  XPRewardNotification,
  XPRewardType,
} from '../types';
import { gameConfigService } from './GameConfigService';
import { gameEventService } from './GameEventService';
import { levelService } from './LevelService';

export interface QuestionOutcomeInput {
  questionId: string;
  isCorrect: boolean;
  userAnswer?: string;
  topic?: Question['topic'];
  /** True if the answer/solution was already revealed during this same turn (not eligible for MISTAKE_CORRECTED XP) */
  answerRevealedInAttempt?: boolean;
  /**
   * Section 17 Essay/Open-Ended Safety Guard:
   * Defaults to true for auto-graded objective questions.
   * If explicitly false (e.g. unverified essay/self-response), XP is NEVER awarded.
   */
  gradingVerified?: boolean;
}

export interface ProcessQuestionOutcomesResult {
  profile: WarriorProfileData;
  applied: boolean;
  duplicate: boolean;
  xpEarned: number;
  grantedRewards: XPRewardNotification[];
  levelUp: LevelUpNotification | null;
  emittedEvents: GameEventLogRecord[];
}

export interface ProcessAttemptInput {
  profileId: string;
  record: ExamAttemptRecord;
  bestStreakInRun: number;
  attemptId: string;
  /** Number of questions actually answered in the attempt (0 => invalid/abandoned attempt) */
  answeredCount: number;
  contentTitle?: string;
  cancelled?: boolean;
  standardExamIds: string[];
  now?: Date;
}

export interface ProcessAttemptResult {
  profile: WarriorProfileData;
  summary: AttemptOutcomeSummary;
  levelUp: LevelUpNotification | null;
  emittedEvents: GameEventLogRecord[];
}

/**
 * Standardized idempotency key builders (Section 10).
 */
export const XPIdempotencyKeys = {
  firstCorrect: (profileId: string, questionId: string) =>
    `${profileId}::${questionId}::FIRST_CORRECT`,
  mistakeCorrected: (profileId: string, questionId: string) =>
    `${profileId}::${questionId}::MISTAKE_CORRECTED`,
  practiceCompleted: (profileId: string, contentId: string, vnDateKey: string) =>
    `${profileId}::${contentId}::${vnDateKey}::PRACTICE_COMPLETED`,
  score80: (profileId: string, contentId: string) =>
    `${profileId}::${contentId}::SCORE_80`,
  perfectPractice: (profileId: string, contentId: string) =>
    `${profileId}::${contentId}::PERFECT_PRACTICE`,
  perfectExam: (profileId: string, contentId: string) =>
    `${profileId}::${contentId}::PERFECT_EXAM`,
  attemptProcessed: (profileId: string, attemptId: string) =>
    `${profileId}::ATTEMPT::${attemptId}`,
};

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

function refreshCyclesInMemory(profile: WarriorProfileData, now: Date): WarriorProfileData {
  const todayKey = getVietnamDateKey(now);
  const weekKey = getVietnamWeekKey(now);
  const next = { ...profile };
  if (next.dailyQuests.cycleKey !== todayKey) {
    next.dailyQuests = createDailyQuestsForCycle(todayKey);
  }
  if (next.weeklyQuests.cycleKey !== weekKey) {
    next.weeklyQuests = createWeeklyQuestsForCycle(weekKey);
  }
  return next;
}

/**
 * Aggregates multiple identical reward types from a single batch (e.g., 20 FIRST_CORRECT at Exam end)
 * into clean summary notifications while keeping every individual ledger transaction intact in IndexedDB.
 */
function summarizeRewardToasts(rewards: XPRewardNotification[]): XPRewardNotification[] {
  if (rewards.length <= 1) return rewards;
  const grouped = new Map<XPRewardType, { totalXp: number; count: number; first: XPRewardNotification }>();
  for (const r of rewards) {
    const prev = grouped.get(r.rewardType);
    if (prev) {
      prev.totalXp += r.xpAmount;
      prev.count += 1;
    } else {
      grouped.set(r.rewardType, { totalXp: r.xpAmount, count: 1, first: r });
    }
  }
  const result: XPRewardNotification[] = [];
  for (const [type, entry] of grouped.entries()) {
    if (entry.count === 1) {
      result.push(entry.first);
    } else {
      result.push({
        id: `${entry.first.id}-batch-${entry.count}`,
        rewardType: type,
        xpAmount: entry.totalXp,
        count: entry.count,
        reason: gameConfigService.getRewardReason(type, entry.totalXp, entry.count),
        timestamp: entry.first.timestamp,
      });
    }
  }
  return result;
}

/**
 * Single authoritative XP Engine (Sections 8, 9, 10).
 * - All XP mutations MUST pass through XPService.
 * - Never deducts XP or demotes Level.
 * - Enforces reward-level idempotency keys atomically inside IndexedDB transactions.
 * - Writes complete XP Transaction Ledger entries consistent with total XP.
 */
export class XPService {
  private adapter: IGameStorageAdapter;

  constructor(adapter: IGameStorageAdapter) {
    this.adapter = adapter;
  }

  private buildXpTransaction(params: {
    profileId: string;
    sourceEventId: string;
    idempotencyKey: string;
    rewardType: XPRewardType;
    xpAmount: number;
    coinsDelta?: number;
    attemptId?: string;
    questionId?: string;
    contentId?: string;
    contentTitle?: string;
    timestamp: string;
  }): { tx: RewardTransactionRecord; toast: XPRewardNotification } {
    const cfg = gameConfigService.getConfig();
    const reason = gameConfigService.getRewardReason(params.rewardType, params.xpAmount);
    const tx: RewardTransactionRecord = {
      txId: generateUuidV4(),
      eventId: params.sourceEventId,
      idempotencyKey: params.idempotencyKey,
      profileId: params.profileId,
      attemptId: params.attemptId,
      questionId: params.questionId,
      contentId: params.contentId,
      contentTitle: params.contentTitle,
      type: params.rewardType,
      xpDelta: params.xpAmount,
      coinsDelta: params.coinsDelta ?? 0,
      note: reason,
      configVersion: cfg.configVersion,
      createdAt: params.timestamp,
    };
    const toast: XPRewardNotification = {
      id: `toast-${tx.txId}`,
      rewardType: params.rewardType,
      xpAmount: params.xpAmount,
      reason,
      timestamp: params.timestamp,
    };
    return { tx, toast };
  }

  /**
   * Processes confirmed question outcomes (Practice/Climb live answers or Exam batch grading).
   * Enforces:
   * - FIRST_CORRECT (+10 XP) once per (profileId, stable questionId)
   * - MISTAKE_CORRECTED (+15 XP) once per (profileId, stable questionId), prioritized over FIRST_CORRECT,
   *   and blocked if answer was revealed during the same turn.
   * - Zero XP deduction on wrong answers.
   * - Essay/open-ended guard: skips XP when gradingVerified === false.
   * - Respects GameConfig enableGamification / enableXP flags while always preserving learning progress.
   */
  async processQuestionOutcomes(params: {
    profileId: string;
    outcomes: QuestionOutcomeInput[];
    eventId: string;
    attemptId?: string;
    contentId?: string;
    contentTitle?: string;
    learningMode: GameMode;
    now?: Date;
  }): Promise<ProcessQuestionOutcomesResult | null> {
    const { profileId, outcomes, eventId, attemptId, contentId, contentTitle, learningMode } = params;
    if (outcomes.length === 0) return null;

    const now = params.now ?? new Date();
    const nowIso = now.toISOString();
    const raw = await this.adapter.getProfile(profileId);
    if (!raw) return null;

    const profile = refreshCyclesInMemory(normalizeProfileIntegrity(raw, now), now);

    // Fast event-level idempotency check
    if (profile.processedEventIds.includes(eventId)) {
      return {
        profile,
        applied: false,
        duplicate: true,
        xpEarned: 0,
        grantedRewards: [],
        levelUp: null,
        emittedEvents: [],
      };
    }

    const nextWrongBank = { ...(profile.progress.wrongQuestionBank ?? {}) };
    const everCorrectSet = new Set(profile.everCorrectQuestionIds);
    const everWrongSet = new Set(profile.everWrongQuestionIds);
    const mistakeRewardedSet = new Set(profile.mistakeRewardedQuestionIds);
    const correctedSet = new Set(profile.correctedQuestionIds);
    const nextTopicStats = { ...profile.topicStats };

    const transactions: RewardTransactionRecord[] = [];
    const grantedRewards: XPRewardNotification[] = [];
    const emittedEvents: GameEventLogRecord[] = [];
    const idempotencyKeys: string[] = [];

    let totalXpDelta = 0;
    let totalCoinsDelta = 0;
    let correctCount = 0;
    let wrongFixedCount = 0;

    // Deduplicate same questionId inside the same batch just in case
    const seenInBatch = new Set<string>();

    for (const item of outcomes) {
      if (!item.questionId || seenInBatch.has(item.questionId)) continue;
      seenInBatch.add(item.questionId);

      // Update real topic statistics
      if (item.topic && nextTopicStats[item.topic]) {
        const cur = nextTopicStats[item.topic];
        const nextAns = cur.answered + 1;
        const nextCor = cur.correct + (item.isCorrect ? 1 : 0);
        nextTopicStats[item.topic] = {
          ...cur,
          answered: nextAns,
          correct: nextCor,
          bestAccuracy: Math.max(
            cur.bestAccuracy,
            Math.round((nextCor / Math.max(1, nextAns)) * 100)
          ),
          lastPracticedAt: nowIso,
        };
      }

      // Emit ANSWER_SUBMITTED event contract
      emittedEvents.push(
        gameEventService.createEvent({
          eventId: `${eventId}::sub::${item.questionId}`,
          eventType: 'ANSWER_SUBMITTED',
          profileId,
          attemptId,
          questionId: item.questionId,
          contentId,
          learningMode,
          summary: `Học sinh trả lời câu ${item.questionId}.`,
          payload: { isCorrect: item.isCorrect },
          timestamp: nowIso,
        })
      );

      if (!item.isCorrect) {
        // Educational Rule 8.6: NEVER deduct XP on wrong answer
        const existing = nextWrongBank[item.questionId];
        nextWrongBank[item.questionId] = {
          questionId: item.questionId,
          wrongCount: (existing?.wrongCount ?? 0) + 1,
          lastWrongAt: nowIso,
          lastUserAnswer: item.userAnswer ?? existing?.lastUserAnswer,
        };
        everWrongSet.add(item.questionId);

        emittedEvents.push(
          gameEventService.createEvent({
            eventId: `${eventId}::wrong::${item.questionId}`,
            eventType: 'QUESTION_INCORRECT',
            profileId,
            attemptId,
            questionId: item.questionId,
            contentId,
            learningMode,
            summary: `Trả lời chưa đúng câu ${item.questionId} (đưa vào Thung lũng Rèn luyện).`,
            payload: {},
            timestamp: nowIso,
          })
        );
        continue;
      }

      // Student answered correctly (confirmed by learning system)
      correctCount += 1;
      const wasInWrongBank = Boolean(nextWrongBank[item.questionId]);
      const wasEverWrong = everWrongSet.has(item.questionId) || wasInWrongBank;

      if (wasInWrongBank) {
        delete nextWrongBank[item.questionId];
        correctedSet.add(item.questionId);
        wrongFixedCount += 1;
      }

      emittedEvents.push(
        gameEventService.createEvent({
          eventId: `${eventId}::ok::${item.questionId}`,
          eventType: 'QUESTION_CORRECT',
          profileId,
          attemptId,
          questionId: item.questionId,
          contentId,
          learningMode,
          summary: `Trả lời đúng câu ${item.questionId}.`,
          payload: { wasEverWrong },
          timestamp: nowIso,
        })
      );

      const cfg = gameConfigService.getConfig();
      const xpSystemActive = cfg.enableGamification && cfg.enableXP;

      // Rule 8.3 & Section 17: If answer was revealed in the same turn, OR grading is unverified (essay/open-ended),
      // OR gamification/XP is disabled, do NOT grant XP reward.
      if (item.answerRevealedInAttempt || item.gradingVerified === false || !xpSystemActive) {
        continue;
      }

      // Priority Rule 8.3: MISTAKE_CORRECTED (+15 XP) overrides FIRST_CORRECT (+10 XP)
      if (wasEverWrong && !mistakeRewardedSet.has(item.questionId)) {
        const key = XPIdempotencyKeys.mistakeCorrected(profileId, item.questionId);
        const alreadyInDb = await this.adapter.hasIdempotencyKey(key);
        if (!alreadyInDb) {
          const xpAmount = gameConfigService.getXpForReward('MISTAKE_CORRECTED');
          const coinsDelta = 0;
          if (xpAmount > 0) {
            const { tx, toast } = this.buildXpTransaction({
              profileId,
              sourceEventId: eventId,
              idempotencyKey: key,
              rewardType: 'MISTAKE_CORRECTED',
              xpAmount,
              coinsDelta,
              attemptId,
              questionId: item.questionId,
              contentId,
              contentTitle,
              timestamp: nowIso,
            });
            transactions.push(tx);
            grantedRewards.push(toast);
            idempotencyKeys.push(key);
            totalXpDelta += xpAmount;
            totalCoinsDelta += coinsDelta;
            mistakeRewardedSet.add(item.questionId);
            // Also mark everCorrect so it never receives FIRST_CORRECT later
            everCorrectSet.add(item.questionId);

            emittedEvents.push(
              gameEventService.createEvent({
                eventId: `${eventId}::fix::${item.questionId}`,
                eventType: 'MISTAKE_CORRECTED',
                profileId,
                attemptId,
                questionId: item.questionId,
                contentId,
                learningMode,
                summary: `Sửa đúng câu từng làm sai (${item.questionId}).`,
                payload: { xpAmount },
                timestamp: nowIso,
              })
            );
          }
        }
      } else if (!everCorrectSet.has(item.questionId) && !wasEverWrong) {
        // Rule 8.2: FIRST_CORRECT (+10 XP) strictly once per (profileId, stable questionId)
        const key = XPIdempotencyKeys.firstCorrect(profileId, item.questionId);
        const alreadyInDb = await this.adapter.hasIdempotencyKey(key);
        if (!alreadyInDb) {
          const xpAmount = gameConfigService.getXpForReward('FIRST_CORRECT');
          const coinsDelta = 0;
          if (xpAmount > 0) {
            const { tx, toast } = this.buildXpTransaction({
              profileId,
              sourceEventId: eventId,
              idempotencyKey: key,
              rewardType: 'FIRST_CORRECT',
              xpAmount,
              coinsDelta,
              attemptId,
              questionId: item.questionId,
              contentId,
              contentTitle,
              timestamp: nowIso,
            });
            transactions.push(tx);
            grantedRewards.push(toast);
            idempotencyKeys.push(key);
            totalXpDelta += xpAmount;
            totalCoinsDelta += coinsDelta;
            everCorrectSet.add(item.questionId);
          }
        }
      }
    }

    const activeCfg = gameConfigService.getConfig();
    const prevXp = profile.xp;
    const nextXp = prevXp + totalXpDelta;
    const nextCoins = profile.coins + totalCoinsDelta;
    const levelTransition = levelService.detectTransition(profileId, prevXp, nextXp, nowIso);
    const levelAfter = levelService.getLevelProgress(nextXp);

    if (totalXpDelta > 0) {
      emittedEvents.push(
        gameEventService.createEvent({
          eventId: `${eventId}::xp`,
          eventType: 'XP_GRANTED',
          profileId,
          attemptId,
          contentId,
          learningMode,
          summary: `Cộng +${totalXpDelta} XP từ ${grantedRewards.length} phần thưởng hợp lệ.`,
          payload: { xpDelta: totalXpDelta, rewardCount: grantedRewards.length },
          timestamp: nowIso,
        })
      );
    }

    if (levelTransition.leveledUp) {
      emittedEvents.push(
        gameEventService.createEvent({
          eventId: `${eventId}::lvlup::${levelTransition.newLevel}`,
          eventType: 'LEVEL_UP',
          profileId,
          attemptId,
          contentId,
          learningMode,
          summary: `Thăng cấp từ Level ${levelTransition.oldLevel} lên Level ${levelTransition.newLevel} (${levelTransition.newTitle}).`,
          payload: {
            oldLevel: levelTransition.oldLevel,
            newLevel: levelTransition.newLevel,
            levelsCrossed: levelTransition.levelsCrossed,
            newTitle: levelTransition.newTitle,
          },
          timestamp: nowIso,
        })
      );
    }

    const questDeltas = {
      questions_answered: seenInBatch.size,
      questions_correct: correctCount,
      wrong_fixed: wrongFixedCount,
    };

    const nextLevelUpHistory = levelTransition.leveledUp
      ? [
          {
            id: `${eventId}::lvlup::${levelTransition.newLevel}`,
            oldLevel: levelTransition.oldLevel,
            newLevel: levelTransition.newLevel,
            levelsCrossed: levelTransition.levelsCrossed,
            oldTitle: levelTransition.oldTitle,
            newTitle: levelTransition.newTitle,
            totalXp: nextXp,
            timestamp: nowIso,
          },
          ...profile.levelUpHistory,
        ].slice(0, 100)
      : profile.levelUpHistory;

    const nextPendingNotifications =
      levelTransition.leveledUp &&
      levelTransition.notification &&
      activeCfg.enableGamification &&
      activeCfg.enableLevelSystem &&
      activeCfg.enableLevelUpAnimation &&
      levelTransition.newLevel > (profile.lastCelebratedLevel ?? 1)
        ? [...profile.pendingNotifications, levelTransition.notification].slice(-5)
        : profile.pendingNotifications;

    const nextProfile: WarriorProfileData = {
      ...profile,
      xp: nextXp,
      coins: nextCoins,
      level: levelAfter.level,
      title: levelAfter.rankTitle,
      topicStats: nextTopicStats,
      everCorrectQuestionIds: Array.from(everCorrectSet),
      everWrongQuestionIds: Array.from(everWrongSet),
      mistakeRewardedQuestionIds: Array.from(mistakeRewardedSet),
      correctedQuestionIds: Array.from(correctedSet),
      levelUpHistory: nextLevelUpHistory,
      pendingNotifications: nextPendingNotifications,
      configVersion: activeCfg.configVersion,
      progress: {
        ...profile.progress,
        wrongQuestionBank: nextWrongBank,
      },
      dailyQuests: {
        ...profile.dailyQuests,
        updatedAt: nowIso,
        quests: updateQuestProgressList(profile.dailyQuests.quests, questDeltas),
      },
      weeklyQuests: {
        ...profile.weeklyQuests,
        updatedAt: nowIso,
        quests: updateQuestProgressList(profile.weeklyQuests.quests, questDeltas),
      },
    };

    // Root event ensures eventId uniqueness in the events object store
    const rootEvent = gameEventService.createEvent({
      eventId,
      eventType: 'GAME_PROGRESS_SAVED',
      profileId,
      attemptId,
      contentId,
      learningMode,
      summary: `Lưu tiến độ ${seenInBatch.size} câu (${correctCount} đúng, +${totalXpDelta} XP).`,
      payload: { xpDelta: totalXpDelta, correctCount },
      timestamp: nowIso,
    });

    const commitRes = await this.adapter.commitProfileMutation({
      profile: nextProfile,
      transactions,
      events: [rootEvent, ...emittedEvents],
      idempotencyEventId: eventId,
      idempotencyKeys,
    });

    if (!commitRes.applied) {
      return {
        profile: commitRes.profile,
        applied: false,
        duplicate: true,
        xpEarned: 0,
        grantedRewards: [],
        levelUp: null,
        emittedEvents: [],
      };
    }

    localGameStorage.broadcast('profile_updated', profileId);
    const allEvents = [...emittedEvents, rootEvent];
    gameEventService.emitBatch(allEvents);

    return {
      profile: commitRes.profile,
      applied: true,
      duplicate: false,
      xpEarned: totalXpDelta,
      grantedRewards: summarizeRewardToasts(grantedRewards),
      levelUp: levelTransition.notification,
      emittedEvents: allEvents,
    };
  }

  /**
   * Processes a valid completed attempt (Practice, Topic, Climb, or Exam).
   * Enforces Sections 8.4, 8.5, 9, and 10 atomically via IndexedDB transaction:
   * - Rejects abandoned/empty/cancelled/duplicate attempts
   * - PRACTICE_COMPLETED (+30 XP): max once per (profileId, contentId, Vietnam date)
   * - SCORE_80 (+40 XP): first time 80% <= score < 100%, NEVER if already achieved 100%, NEVER stacked with 100%
   * - PERFECT_PRACTICE (+80 XP): first time 100% on practice/topic/climb
   * - PERFECT_EXAM (+150 XP): first time 100% on exam
   * - Preserves existing learning scoring, star awards, history, quests, badges, and Boss progression.
   */
  async processAttemptCompletion(
    params: ProcessAttemptInput
  ): Promise<ProcessAttemptResult | null> {
    const {
      profileId,
      record,
      bestStreakInRun,
      attemptId,
      answeredCount,
      contentTitle,
      cancelled,
      standardExamIds,
    } = params;

    const now = params.now ?? new Date();
    const nowIso = now.toISOString();
    const raw = await this.adapter.getProfile(profileId);
    if (!raw) return null;

    const profile = refreshCyclesInMemory(normalizeProfileIntegrity(raw, now), now);
    const attemptEventId = XPIdempotencyKeys.attemptProcessed(profileId, attemptId);

    // Block invalid / cancelled / zero-answer / duplicate attempts
    const isInvalidAttempt =
      Boolean(cancelled) || record.totalCount <= 0 || answeredCount <= 0;
    const isDuplicateAttempt =
      profile.processedEventIds.includes(attemptEventId) ||
      (await this.adapter.hasIdempotencyKey(attemptEventId));

    if (isInvalidAttempt || isDuplicateAttempt) {
      return {
        profile,
        summary: {
          attemptRecord: record,
          xpEarned: 0,
          coinsEarned: 0,
          leveledUp: false,
          oldLevel: profile.level,
          newLevel: profile.level,
          newBadges: [],
          grantedRewards: [],
          duplicateIgnored: isDuplicateAttempt,
        },
        levelUp: null,
        emittedEvents: [],
      };
    }

    const contentId = record.examId;
    const vnDateKey = getVietnamDateKey(now);
    const ratio = record.totalCount > 0 ? record.correctCount / record.totalCount : 0;
    const scorePct = Math.round(ratio * 100);
    const isPerfect = record.totalCount > 0 && record.correctCount === record.totalCount;
    const isScore80Band = ratio >= 0.8 && !isPerfect;

    const nextBestByExam = { ...profile.progress.bestByExam };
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
    const nextBestStreak = Math.max(profile.progress.bestStreak, bestStreakInRun);
    const nextRecentHistory = [record, ...profile.progress.recentHistory].slice(0, 60);

    const transactions: RewardTransactionRecord[] = [];
    const grantedRewards: XPRewardNotification[] = [];
    const emittedEvents: GameEventLogRecord[] = [];
    const idempotencyKeys: string[] = [attemptEventId];

    const score80Set = new Set(profile.score80ContentIds);
    const perfectPracticeSet = new Set(profile.perfectPracticeContentIds);
    const perfectExamSet = new Set(profile.perfectExamContentIds);

    let totalXpDelta = 0;
    let totalCoinsDelta = 0;

    // Emit completion domain event (PRACTICE_COMPLETED / TOPIC_COMPLETED / EXAM_COMPLETED)
    const completionEventType =
      record.mode === 'exam'
        ? 'EXAM_COMPLETED'
        : contentId.startsWith('topic-')
          ? 'TOPIC_COMPLETED'
          : 'PRACTICE_COMPLETED';
    emittedEvents.push(
      gameEventService.createEvent({
        eventId: `${attemptEventId}::done`,
        eventType: completionEventType,
        profileId,
        attemptId,
        contentId,
        learningMode: record.mode,
        summary: `Hoàn thành ${contentId} (${record.correctCount}/${record.totalCount} câu đúng, ${scorePct}%).`,
        payload: {
          correctCount: record.correctCount,
          totalCount: record.totalCount,
          score: record.score,
          stars: record.stars,
          scorePct,
        },
        timestamp: nowIso,
      })
    );

    const activeCfg = gameConfigService.getConfig();
    const xpSystemActive = activeCfg.enableGamification && activeCfg.enableXP;
    const nextDailyCompletionCounts = { ...(profile.dailyCompletionCounts ?? {}) };

    // 1. PRACTICE_COMPLETED (+30 XP) — capped by config.maxCompletionRewardsPerDay per (profileId, contentId, Vietnam date)
    if (xpSystemActive) {
      const maxPerDay = gameConfigService.getMaxCompletionRewardsPerDay();
      const dayBucketKey = `${contentId}::${vnDateKey}`;
      const usedToday = nextDailyCompletionCounts[dayBucketKey] ?? 0;
      if (maxPerDay > 0 && usedToday < maxPerDay) {
        const slotIndex = usedToday + 1;
        const baseDailyKey = XPIdempotencyKeys.practiceCompleted(profileId, contentId, vnDateKey);
        const completionDailyKey = slotIndex === 1 ? baseDailyKey : `${baseDailyKey}::${slotIndex}`;
        const alreadyCompletedSlot = await this.adapter.hasIdempotencyKey(completionDailyKey);
        if (!alreadyCompletedSlot) {
          const xpAmount = gameConfigService.getXpForReward('PRACTICE_COMPLETED');
          const coinsDelta = 0;
          if (xpAmount > 0) {
            const { tx, toast } = this.buildXpTransaction({
              profileId,
              sourceEventId: attemptEventId,
              idempotencyKey: completionDailyKey,
              rewardType: 'PRACTICE_COMPLETED',
              xpAmount,
              coinsDelta,
              attemptId,
              contentId,
              contentTitle,
              timestamp: nowIso,
            });
            transactions.push(tx);
            grantedRewards.push(toast);
            idempotencyKeys.push(completionDailyKey);
            totalXpDelta += xpAmount;
            totalCoinsDelta += coinsDelta;
            nextDailyCompletionCounts[dayBucketKey] = slotIndex;
          }
        }
      }
    }

    // 2. Score Milestone Rewards (Section 8.5)
    // Mutual exclusivity: NEVER grant SCORE_80 and PERFECT_* in the same attempt,
    // and NEVER grant SCORE_80 if student already achieved 100% on this content previously.
    const alreadyAchievedPerfect =
      perfectPracticeSet.has(contentId) || perfectExamSet.has(contentId);

    if (xpSystemActive && isPerfect) {
      const rewardType: XPRewardType =
        record.mode === 'exam' ? 'PERFECT_EXAM' : 'PERFECT_PRACTICE';
      const perfectKey =
        record.mode === 'exam'
          ? XPIdempotencyKeys.perfectExam(profileId, contentId)
          : XPIdempotencyKeys.perfectPractice(profileId, contentId);
      const alreadyRewarded =
        (record.mode === 'exam'
          ? perfectExamSet.has(contentId)
          : perfectPracticeSet.has(contentId)) || (await this.adapter.hasIdempotencyKey(perfectKey));

      if (!alreadyRewarded) {
        const xpAmount = gameConfigService.getXpForReward(rewardType);
        if (xpAmount > 0) {
          const { tx, toast } = this.buildXpTransaction({
            profileId,
            sourceEventId: attemptEventId,
            idempotencyKey: perfectKey,
            rewardType,
            xpAmount,
            attemptId,
            contentId,
            contentTitle,
            timestamp: nowIso,
          });
          transactions.push(tx);
          grantedRewards.push(toast);
          idempotencyKeys.push(perfectKey);
          totalXpDelta += xpAmount;
          if (record.mode === 'exam') {
            perfectExamSet.add(contentId);
          } else {
            perfectPracticeSet.add(contentId);
          }

          emittedEvents.push(
            gameEventService.createEvent({
              eventId: `${attemptEventId}::perfect`,
              eventType: 'PERFECT_SCORE_ACHIEVED',
              profileId,
              attemptId,
              contentId,
              learningMode: record.mode,
              summary: `Đạt kết quả 100% ở ${contentTitle || contentId}!`,
              payload: { rewardType, xpAmount },
              timestamp: nowIso,
            })
          );
        }
      }
    } else if (xpSystemActive && isScore80Band && !alreadyAchievedPerfect) {
      const score80Key = XPIdempotencyKeys.score80(profileId, contentId);
      const alreadyRewarded80 =
        score80Set.has(contentId) || (await this.adapter.hasIdempotencyKey(score80Key));

      if (!alreadyRewarded80) {
        const xpAmount = gameConfigService.getXpForReward('SCORE_80');
        if (xpAmount > 0) {
          const { tx, toast } = this.buildXpTransaction({
            profileId,
            sourceEventId: attemptEventId,
            idempotencyKey: score80Key,
            rewardType: 'SCORE_80',
            xpAmount,
            attemptId,
            contentId,
            contentTitle,
            timestamp: nowIso,
          });
          transactions.push(tx);
          grantedRewards.push(toast);
          idempotencyKeys.push(score80Key);
          totalXpDelta += xpAmount;
          score80Set.add(contentId);

          emittedEvents.push(
            gameEventService.createEvent({
              eventId: `${attemptEventId}::score80`,
              eventType: 'SCORE_MILESTONE_ACHIEVED',
              profileId,
              attemptId,
              contentId,
              learningMode: record.mode,
              summary: `Chinh phục mốc 80% ở ${contentTitle || contentId} (${scorePct}%).`,
              payload: { scorePct, xpAmount },
              timestamp: nowIso,
            })
          );
        }
      }
    }

    // Preserve Phase 2.0 Boss Challenge state tracking (without adding extra unconfigured XP outside Phase 2.1 table)
    const nextBossStates = { ...profile.bossStates };
    let bossDefeatedId: string | undefined;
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

    // Preserve Phase 2.0 Badge unlocks (unlock records preserved; XP strictly from Phase 2.1 XP Engine table)
    const ownedBadgeSet = new Set(profile.unlockedBadges.map((b) => b.badgeId));
    const newlyUnlockedBadges: BadgeId[] = [];
    const anyBossDefeated = Object.values(nextBossStates).some((b) => b.defeated);
    const badgeChecks: Array<[BadgeId, boolean]> = [
      ['first-victory', nextRecentHistory.length >= 1],
      ['streak-5', nextBestStreak >= 5],
      ['streak-10', nextBestStreak >= 10],
      ['perfect-exam', perfectExamsCount >= 1],
      ['wrong-conqueror', profile.correctedQuestionIds.length >= 5],
      ['five-exams', completedExamCount >= 5],
      ['boss-slayer', anyBossDefeated],
    ];
    const nextUnlockedBadges = [...profile.unlockedBadges];
    for (const [badgeId, met] of badgeChecks) {
      if (met && !ownedBadgeSet.has(badgeId)) {
        const exists = BADGE_CATALOG.some((b) => b.id === badgeId);
        if (exists) {
          ownedBadgeSet.add(badgeId);
          newlyUnlockedBadges.push(badgeId);
          nextUnlockedBadges.push({ badgeId, unlockedAt: nowIso });
        }
      }
    }

    // World progress
    const unlockedIslands = new Set(profile.worldProgress.unlockedIslandIds);
    unlockedIslands.add('island-knowledge');
    unlockedIslands.add('island-valley');
    if (completedExamCount >= 1 || nextRecentHistory.length >= 1) {
      unlockedIslands.add('island-quests');
    }
    if (totalStars >= 3) unlockedIslands.add('island-arena');
    if (totalStars >= 9) unlockedIslands.add('island-summit');
    const journeyPercent = Math.min(
      100,
      Math.round((completedExamCount / Math.max(1, standardExamIds.length)) * 100)
    );

    const prevXp = profile.xp;
    const nextXp = prevXp + totalXpDelta;
    const nextCoins = profile.coins + totalCoinsDelta;
    const levelTransition = levelService.detectTransition(profileId, prevXp, nextXp, nowIso);
    const levelAfter = levelService.getLevelProgress(nextXp);

    if (totalXpDelta > 0) {
      emittedEvents.push(
        gameEventService.createEvent({
          eventId: `${attemptEventId}::xp`,
          eventType: 'XP_GRANTED',
          profileId,
          attemptId,
          contentId,
          learningMode: record.mode,
          summary: `Cộng +${totalXpDelta} XP khi hoàn thành ${contentId}.`,
          payload: { xpDelta: totalXpDelta, rewards: grantedRewards.map((r) => r.rewardType) },
          timestamp: nowIso,
        })
      );
    }

    if (levelTransition.leveledUp) {
      emittedEvents.push(
        gameEventService.createEvent({
          eventId: `${attemptEventId}::lvlup::${levelTransition.newLevel}`,
          eventType: 'LEVEL_UP',
          profileId,
          attemptId,
          contentId,
          learningMode: record.mode,
          summary: `Thăng cấp từ Level ${levelTransition.oldLevel} lên Level ${levelTransition.newLevel} (${levelTransition.newTitle})!`,
          payload: {
            oldLevel: levelTransition.oldLevel,
            newLevel: levelTransition.newLevel,
            levelsCrossed: levelTransition.levelsCrossed,
            newTitle: levelTransition.newTitle,
          },
          timestamp: nowIso,
        })
      );
    }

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

    const nextCompletedAttemptIds = Array.from(
      new Set([...(profile.completedAttemptIds ?? []), attemptId])
    ).slice(-500);

    const nextLevelUpHistory = levelTransition.leveledUp
      ? [
          {
            id: `${attemptEventId}::lvlup::${levelTransition.newLevel}`,
            oldLevel: levelTransition.oldLevel,
            newLevel: levelTransition.newLevel,
            levelsCrossed: levelTransition.levelsCrossed,
            oldTitle: levelTransition.oldTitle,
            newTitle: levelTransition.newTitle,
            totalXp: nextXp,
            timestamp: nowIso,
          },
          ...profile.levelUpHistory,
        ].slice(0, 100)
      : profile.levelUpHistory;

    const nextPendingNotifications =
      levelTransition.leveledUp &&
      levelTransition.notification &&
      activeCfg.enableGamification &&
      activeCfg.enableLevelSystem &&
      activeCfg.enableLevelUpAnimation &&
      levelTransition.newLevel > (profile.lastCelebratedLevel ?? 1)
        ? [...profile.pendingNotifications, levelTransition.notification].slice(-5)
        : profile.pendingNotifications;

    const nextProfile: WarriorProfileData = {
      ...profile,
      xp: nextXp,
      coins: nextCoins,
      level: levelAfter.level,
      title: levelAfter.rankTitle,
      unlockedBadges: nextUnlockedBadges,
      practiceSessionCount: profile.practiceSessionCount + 1,
      completedAttemptIds: nextCompletedAttemptIds,
      dailyCompletionCounts: nextDailyCompletionCounts,
      score80ContentIds: Array.from(score80Set),
      perfectPracticeContentIds: Array.from(perfectPracticeSet),
      perfectExamContentIds: Array.from(perfectExamSet),
      levelUpHistory: nextLevelUpHistory,
      pendingNotifications: nextPendingNotifications,
      configVersion: activeCfg.configVersion,
      bossStates: nextBossStates,
      worldProgress: {
        unlockedIslandIds: Array.from(unlockedIslands),
        completedIslandIds:
          journeyPercent >= 100
            ? Array.from(unlockedIslands)
            : profile.worldProgress.completedIslandIds,
        currentIslandId:
          totalStars >= 9
            ? 'island-summit'
            : totalStars >= 3
              ? 'island-arena'
              : 'island-knowledge',
        journeyPercent,
      },
      progress: {
        ...profile.progress,
        totalStars,
        totalCorrect: profile.progress.totalCorrect + record.correctCount,
        totalAttempted: profile.progress.totalAttempted + record.totalCount,
        bestStreak: nextBestStreak,
        bestByExam: nextBestByExam,
        recentHistory: nextRecentHistory,
      },
      dailyQuests: {
        ...profile.dailyQuests,
        updatedAt: nowIso,
        quests: updateQuestProgressList(profile.dailyQuests.quests, questDeltas),
      },
      weeklyQuests: {
        ...profile.weeklyQuests,
        updatedAt: nowIso,
        quests: updateQuestProgressList(profile.weeklyQuests.quests, questDeltas),
      },
      journeyQuests: updateQuestProgressList(profile.journeyQuests, {}, journeyAbsolutes),
    };

    const rootSavedEvent = gameEventService.createEvent({
      eventId: attemptEventId,
      eventType: 'GAME_PROGRESS_SAVED',
      profileId,
      attemptId,
      contentId,
      learningMode: record.mode,
      summary: `Lưu kết quả hoàn thành ${contentId} (+${totalXpDelta} XP).`,
      payload: { xpDelta: totalXpDelta, scorePct },
      timestamp: nowIso,
    });

    const commitRes = await this.adapter.commitProfileMutation({
      profile: nextProfile,
      transactions,
      events: [rootSavedEvent, ...emittedEvents],
      idempotencyEventId: attemptEventId,
      idempotencyKeys,
    });

    if (!commitRes.applied) {
      return {
        profile: commitRes.profile,
        summary: {
          attemptRecord: record,
          xpEarned: 0,
          coinsEarned: 0,
          leveledUp: false,
          oldLevel: commitRes.profile.level,
          newLevel: commitRes.profile.level,
          newBadges: [],
          grantedRewards: [],
          duplicateIgnored: true,
        },
        levelUp: null,
        emittedEvents: [],
      };
    }

    localGameStorage.broadcast('profile_updated', profileId);
    const allEvents = [...emittedEvents, rootSavedEvent];
    gameEventService.emitBatch(allEvents);

    return {
      profile: commitRes.profile,
      summary: {
        attemptRecord: record,
        xpEarned: totalXpDelta,
        coinsEarned: totalCoinsDelta,
        leveledUp: levelTransition.leveledUp,
        oldLevel: levelTransition.oldLevel,
        newLevel: levelTransition.newLevel,
        newBadges: newlyUnlockedBadges,
        bossDefeatedId,
        grantedRewards,
        duplicateIgnored: false,
      },
      levelUp: levelTransition.notification,
      emittedEvents: allEvents,
    };
  }
}
