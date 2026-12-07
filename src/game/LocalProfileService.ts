import { EMPTY_PROGRESS } from '../data/defaultBank';
import {
  createDailyQuestsForCycle,
  createEmptyTopicStats,
  createInitialBossStates,
  createInitialJourneyQuests,
  createInitialWorldProgress,
  createWeeklyQuestsForCycle,
  getVietnamDateKey,
  getVietnamWeekKey,
} from './gameCatalog';
import { generateUuidV4 } from './StorageIntegrityService';
import {
  AvatarId,
  GAME_CONFIG_VERSION,
  GAME_SCHEMA_VERSION,
  WarriorProfileData,
} from './types';
import { levelService } from './core/LevelService';

function generateRandomWarriorCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return String(num);
}

/**
 * Creates a brand-new anonymous Warrior Profile (Section 4).
 * Zero personal data required; Level 1, XP 0, Coins 0, starter Avatar & starter compass item.
 */
export function createAnonymousWarriorProfile(options?: {
  nickname?: string;
  avatarId?: AvatarId;
  now?: Date;
}): WarriorProfileData {
  const now = options?.now ?? new Date();
  const nowIso = now.toISOString();
  const dateKey = getVietnamDateKey(now);
  const weekKey = getVietnamWeekKey(now);
  const levelInfo = levelService.getLevelProgress(0);
  const cleanNickname = (options?.nickname ?? '').trim().slice(0, 24);

  return {
    profileId: generateUuidV4(),
    displayName: `Chiến binh ${generateRandomWarriorCode()}`,
    nickname: cleanNickname,
    avatarId: options?.avatarId ?? 'astro-knight',
    equippedOutfitId: 'outfit-cadet',
    ownedOutfitIds: ['outfit-cadet'],
    inventory: [
      {
        itemId: 'starter-compass',
        quantity: 1,
        acquiredAt: nowIso,
      },
    ],
    xp: 0,
    level: levelInfo.level,
    title: levelInfo.rankTitle,
    coins: 0,
    unlockedBadges: [],
    dailyQuests: createDailyQuestsForCycle(dateKey),
    weeklyQuests: createWeeklyQuestsForCycle(weekKey),
    journeyQuests: createInitialJourneyQuests(),
    progress: {
      ...EMPTY_PROGRESS,
      bestByExam: {},
      recentHistory: [],
      wrongQuestionBank: {},
    },
    topicStats: createEmptyTopicStats(),
    everCorrectQuestionIds: [],
    everWrongQuestionIds: [],
    mistakeRewardedQuestionIds: [],
    correctedQuestionIds: [],
    completedAttemptIds: [],
    dailyCompletionCounts: {},
    score80ContentIds: [],
    perfectPracticeContentIds: [],
    perfectExamContentIds: [],
    levelUpHistory: [],
    pendingNotifications: [],
    worldProgress: createInitialWorldProgress(),
    bossStates: createInitialBossStates(),
    processedEventIds: [],
    practiceSessionCount: 0,
    lastCelebratedLevel: levelInfo.level,
    lastBackupAt: null,
    lastBackupLevel: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
    configVersion: GAME_CONFIG_VERSION,
    schemaVersion: GAME_SCHEMA_VERSION,
  };
}

/**
 * Returns the student-visible name: custom nickname if provided, else anonymous default displayName.
 */
export function getProfileDisplayLabel(profile: Pick<WarriorProfileData, 'displayName' | 'nickname'>): string {
  const nick = profile.nickname?.trim();
  return nick ? nick : profile.displayName;
}

/**
 * Ensures any loaded or migrated profile has complete fields and deterministic Level/Title from XP.
 */
export function normalizeProfileIntegrity(
  raw: Partial<WarriorProfileData> & { profileId: string },
  now: Date = new Date()
): WarriorProfileData {
  const fallback = createAnonymousWarriorProfile({ now });
  const safeXp = Math.max(0, Math.floor(Number(raw.xp) || 0));
  const safeCoins = Math.max(0, Math.floor(Number(raw.coins) || 0));
  const levelInfo = levelService.getLevelProgress(safeXp);

  const mergedProgress = {
    ...EMPTY_PROGRESS,
    ...(raw.progress ?? {}),
    bestByExam: raw.progress?.bestByExam ?? {},
    recentHistory: Array.isArray(raw.progress?.recentHistory) ? raw.progress.recentHistory : [],
    wrongQuestionBank: raw.progress?.wrongQuestionBank ?? {},
  };

  const mergedTopicStats = {
    ...createEmptyTopicStats(),
    ...(raw.topicStats ?? {}),
  };

  const mergedBossStates = {
    ...createInitialBossStates(),
    ...(raw.bossStates ?? {}),
  };

  const safeDailyCounts: Record<string, number> = {};
  if (raw.dailyCompletionCounts && typeof raw.dailyCompletionCounts === 'object') {
    for (const [k, v] of Object.entries(raw.dailyCompletionCounts)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        safeDailyCounts[k] = Math.floor(v);
      }
    }
  }

  return {
    ...fallback,
    ...raw,
    profileId: raw.profileId,
    displayName: raw.displayName?.trim() || fallback.displayName,
    nickname: (raw.nickname ?? '').trim().slice(0, 24),
    avatarId: raw.avatarId ?? 'astro-knight',
    equippedOutfitId: raw.equippedOutfitId ?? 'outfit-cadet',
    ownedOutfitIds:
      Array.isArray(raw.ownedOutfitIds) && raw.ownedOutfitIds.length > 0
        ? Array.from(new Set(['outfit-cadet', ...raw.ownedOutfitIds]))
        : ['outfit-cadet'],
    inventory:
      Array.isArray(raw.inventory) && raw.inventory.length > 0
        ? raw.inventory
        : fallback.inventory,
    xp: safeXp,
    level: levelInfo.level,
    title: levelInfo.rankTitle,
    coins: safeCoins,
    unlockedBadges: Array.isArray(raw.unlockedBadges) ? raw.unlockedBadges : [],
    dailyQuests: raw.dailyQuests?.cycleKey ? raw.dailyQuests : fallback.dailyQuests,
    weeklyQuests: raw.weeklyQuests?.cycleKey ? raw.weeklyQuests : fallback.weeklyQuests,
    journeyQuests:
      Array.isArray(raw.journeyQuests) && raw.journeyQuests.length > 0
        ? raw.journeyQuests
        : fallback.journeyQuests,
    progress: mergedProgress,
    topicStats: mergedTopicStats,
    everCorrectQuestionIds: Array.isArray(raw.everCorrectQuestionIds)
      ? Array.from(new Set(raw.everCorrectQuestionIds))
      : [],
    everWrongQuestionIds: Array.isArray(raw.everWrongQuestionIds)
      ? Array.from(
          new Set([
            ...raw.everWrongQuestionIds,
            ...Object.keys(mergedProgress.wrongQuestionBank ?? {}),
          ])
        )
      : Object.keys(mergedProgress.wrongQuestionBank ?? {}),
    mistakeRewardedQuestionIds: Array.isArray(raw.mistakeRewardedQuestionIds)
      ? Array.from(new Set(raw.mistakeRewardedQuestionIds))
      : Array.isArray(raw.correctedQuestionIds)
        ? Array.from(new Set(raw.correctedQuestionIds))
        : [],
    correctedQuestionIds: Array.isArray(raw.correctedQuestionIds)
      ? Array.from(new Set(raw.correctedQuestionIds))
      : [],
    completedAttemptIds: Array.isArray(raw.completedAttemptIds)
      ? Array.from(new Set(raw.completedAttemptIds))
      : [],
    dailyCompletionCounts: safeDailyCounts,
    score80ContentIds: Array.isArray(raw.score80ContentIds)
      ? Array.from(new Set(raw.score80ContentIds))
      : [],
    perfectPracticeContentIds: Array.isArray(raw.perfectPracticeContentIds)
      ? Array.from(new Set(raw.perfectPracticeContentIds))
      : [],
    perfectExamContentIds: Array.isArray(raw.perfectExamContentIds)
      ? Array.from(new Set(raw.perfectExamContentIds))
      : [],
    levelUpHistory: Array.isArray(raw.levelUpHistory) ? raw.levelUpHistory : [],
    pendingNotifications: Array.isArray(raw.pendingNotifications) ? raw.pendingNotifications : [],
    worldProgress: raw.worldProgress ?? fallback.worldProgress,
    bossStates: mergedBossStates,
    processedEventIds: Array.isArray(raw.processedEventIds)
      ? Array.from(new Set(raw.processedEventIds))
      : [],
    practiceSessionCount: Math.max(0, Number(raw.practiceSessionCount) || 0),
    lastCelebratedLevel:
      typeof raw.lastCelebratedLevel === 'number' && Number.isFinite(raw.lastCelebratedLevel)
        ? Math.max(1, Math.floor(raw.lastCelebratedLevel))
        : levelInfo.level,
    lastBackupAt: raw.lastBackupAt ?? null,
    lastBackupLevel: Math.max(1, Number(raw.lastBackupLevel) || 1),
    createdAt: raw.createdAt || fallback.createdAt,
    updatedAt: raw.updatedAt || fallback.updatedAt,
    configVersion: raw.configVersion || GAME_CONFIG_VERSION,
    schemaVersion: GAME_SCHEMA_VERSION,
  };
}
