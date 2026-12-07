import {
  AnswerState,
  ExamAttemptRecord,
  GameMode,
  StudentProgress,
  TopicId,
} from '../types/quiz';

export const APP_ID = 'math-warriors-violympic-t4';
export const GAME_SCHEMA_VERSION = 2;
export const GAME_CONFIG_VERSION = '2.1.0';
export const IDB_DB_NAME = 'MathWarriorsLocalDB';
export const IDB_DB_VERSION = 3;
export const MAX_PASSPORT_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export type AvatarId =
  | 'astro-knight'
  | 'star-mage'
  | 'sky-ranger'
  | 'crystal-guardian'
  | 'robot-pi4';

export type OutfitId =
  | 'outfit-cadet'
  | 'outfit-starlight'
  | 'outfit-emerald-wind'
  | 'outfit-royal-gold';

export type ItemId =
  | 'starter-compass'
  | 'crystal-shield'
  | 'xp-lantern'
  | 'golden-quill'
  | 'sky-wings';

export type BadgeId =
  | 'first-victory'
  | 'streak-5'
  | 'streak-10'
  | 'perfect-exam'
  | 'wrong-conqueror'
  | 'five-exams'
  | 'boss-slayer'
  | 'passport-keeper';

export interface InventoryItemEntry {
  itemId: ItemId;
  quantity: number;
  acquiredAt: string;
}

export interface UnlockedBadgeRecord {
  badgeId: BadgeId;
  unlockedAt: string;
}

export interface QuestProgressRecord {
  questId: string;
  title: string;
  description: string;
  category: 'daily' | 'weekly' | 'journey';
  metric:
    | 'questions_answered'
    | 'questions_correct'
    | 'exams_completed'
    | 'wrong_fixed'
    | 'perfect_exams'
    | 'climb_runs'
    | 'total_stars';
  target: number;
  current: number;
  rewardXp: number;
  rewardCoins: number;
  claimed: boolean;
  claimedAt?: string;
}

export interface QuestCycleState {
  cycleKey: string; // e.g. "2026-12-07" (Asia/Ho_Chi_Minh) or "2026-W50"
  updatedAt: string;
  quests: QuestProgressRecord[];
}

export interface TopicProgressStat {
  answered: number;
  correct: number;
  attempts: number;
  bestAccuracy: number;
  lastPracticedAt: string | null;
}

export interface BossChallengeState {
  bossId: string;
  unlocked: boolean;
  defeated: boolean;
  defeatedAt?: string;
  bestScore: number;
  attempts: number;
}

export interface WorldAdventureProgress {
  unlockedIslandIds: string[];
  completedIslandIds: string[];
  currentIslandId: string;
  journeyPercent: number;
}

export interface WarriorProfileData {
  profileId: string;
  displayName: string; // e.g. "Chiến binh 0826"
  nickname: string; // Optional custom nickname (empty if unused)
  avatarId: AvatarId;
  equippedOutfitId: OutfitId;
  ownedOutfitIds: OutfitId[];
  inventory: InventoryItemEntry[];
  xp: number;
  level: number;
  title: string;
  coins: number;
  unlockedBadges: UnlockedBadgeRecord[];
  dailyQuests: QuestCycleState;
  weeklyQuests: QuestCycleState;
  journeyQuests: QuestProgressRecord[];
  progress: StudentProgress;
  topicStats: Record<TopicId, TopicProgressStat>;
  /** Stable Question IDs ever answered correctly (prevents duplicate FIRST_CORRECT XP) */
  everCorrectQuestionIds: string[];
  /** Stable Question IDs ever answered incorrectly (tracks eligibility for MISTAKE_CORRECTED XP) */
  everWrongQuestionIds: string[];
  /** Stable Question IDs that have already received MISTAKE_CORRECTED XP (max once per profile) */
  mistakeRewardedQuestionIds: string[];
  correctedQuestionIds: string[];
  /** Attempt IDs already processed for completion rewards (Section 20) */
  completedAttemptIds: string[];
  /** Daily completion reward counter keyed by `${contentId}::${vnDateKey}` (Section 19/20) */
  dailyCompletionCounts: Record<string, number>;
  /** Content IDs that have achieved 80%+ or 100% milestones */
  score80ContentIds: string[];
  perfectPracticeContentIds: string[];
  perfectExamContentIds: string[];
  /** Recorded Level-Up milestones for auditability & Passport export (Section 20/21) */
  levelUpHistory: LevelUpHistoryEntry[];
  /** Unacknowledged Level-Up notifications persisted across reloads until seen (Section 20) */
  pendingNotifications: LevelUpNotification[];
  worldProgress: WorldAdventureProgress;
  bossStates: Record<string, BossChallengeState>;
  processedEventIds: string[];
  practiceSessionCount: number;
  /** Highest Level whose celebratory modal has already been shown/acknowledged */
  lastCelebratedLevel?: number;
  lastBackupAt: string | null;
  lastBackupLevel: number;
  createdAt: string;
  updatedAt: string;
  configVersion: string;
  schemaVersion: number;
}

export interface LevelUpHistoryEntry {
  id: string;
  oldLevel: number;
  newLevel: number;
  levelsCrossed: number[];
  oldTitle: string;
  newTitle: string;
  totalXp: number;
  attemptId?: string;
  contentId?: string;
  timestamp: string;
}

export type XPRewardType =
  | 'FIRST_CORRECT'
  | 'MISTAKE_CORRECTED'
  | 'PRACTICE_COMPLETED'
  | 'SCORE_80'
  | 'PERFECT_PRACTICE'
  | 'PERFECT_EXAM';

export type RewardTransactionType =
  | XPRewardType
  | 'answer_correct'
  | 'exam_complete'
  | 'quest_claim'
  | 'badge_unlock'
  | 'boss_clear'
  | 'shop_purchase'
  | 'wrong_fix'
  | 'migration';

export interface RewardTransactionRecord {
  txId: string;
  eventId: string;
  idempotencyKey?: string;
  profileId: string;
  attemptId?: string;
  questionId?: string;
  contentId?: string;
  /** Human-readable exam, topic, or activity title for Journey Log display (Section 16) */
  contentTitle?: string;
  type: RewardTransactionType;
  xpDelta: number;
  coinsDelta: number;
  itemId?: string;
  badgeId?: string;
  note: string;
  configVersion?: string;
  createdAt: string;
}

/** Phase 2.1 Active Game Event Types */
export type ActiveGameEventType =
  | 'ANSWER_SUBMITTED'
  | 'QUESTION_CORRECT'
  | 'QUESTION_INCORRECT'
  | 'MISTAKE_CORRECTED'
  | 'PRACTICE_COMPLETED'
  | 'TOPIC_COMPLETED'
  | 'EXAM_COMPLETED'
  | 'SCORE_MILESTONE_ACHIEVED'
  | 'PERFECT_SCORE_ACHIEVED'
  | 'XP_GRANTED'
  | 'LEVEL_UP'
  | 'PROFILE_CREATED'
  | 'PROFILE_SWITCHED'
  | 'GAME_PROGRESS_SAVED';

/** Reserved Event Contracts for Future Phases (interface only — no fake implementations) */
export type FutureGameEventType =
  | 'ACHIEVEMENT_UNLOCKED'
  | 'QUEST_COMPLETED'
  | 'COIN_GRANTED'
  | 'REWARD_GRANTED'
  | 'ITEM_UNLOCKED'
  | 'WORLD_DISCOVERED'
  | 'BOSS_DEFEATED';

export type GameEventType = ActiveGameEventType | FutureGameEventType;

export interface GameEventLogRecord {
  eventId: string;
  eventType?: GameEventType;
  profileId: string;
  attemptId?: string;
  questionId?: string;
  contentId?: string;
  learningMode?: GameMode | 'system';
  kind: string;
  summary: string;
  payload?: Record<string, unknown>;
  configVersion?: string;
  schemaVersion?: number;
  createdAt: string;
}

/**
 * Compact persisted session record stored in IndexedDB.
 * Links to the current question bank via stable `questionId` instead of copying full prompts/diagrams.
 */
export interface CompactQuestionOrderRef {
  questionId: string;
  /** Preserves exact shuffled MCQ options and mapped correct letter for lossless resume */
  shuffledOptions?: string[];
  mappedCorrectAnswer?: string;
}

export interface ProfileSavedSessionRecord {
  compositeKey: string; // `${profileId}::${sessionKey}`
  profileId: string;
  sessionKey: string;
  attemptId?: string;
  examId: string;
  title: string;
  subtitle: string;
  mode: GameMode;
  durationMinutes: number;
  questionRefs: CompactQuestionOrderRef[];
  currentIndex: number;
  answers: Record<string, AnswerState>;
  flagged: Record<string, boolean>;
  streak: number;
  bestStreakRun: number;
  hearts: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  updatedAt: string;
}

/** Lightweight preferences stored ONLY in LocalStorage (Section 6) */
export interface LocalPreferences {
  activeProfileId: string | null;
  soundEnabled: boolean;
  musicEnabled: boolean;
  effectsEnabled: boolean;
  reducedMotion: boolean;
  uiTheme: 'sky-adventure' | 'high-contrast';
  hasSeenIntro: boolean;
  backupReminderDismissedAt: string | null;
}

export type StorageSaveState = 'idle' | 'saving' | 'saved' | 'error' | 'unavailable';

export interface StorageStatusInfo {
  saveState: StorageSaveState;
  backend: 'indexeddb' | 'memory-fallback';
  lastSavedAt: string | null;
  errorMessage: string | null;
  quotaUsedBytes: number | null;
  quotaTotalBytes: number | null;
  isPersistent: boolean | null;
}

export interface RewardEligibilitySnapshot {
  firstCorrectQuestionIds: string[];
  everWrongQuestionIds: string[];
  correctedMistakeQuestionIds: string[];
  completedAttemptIds: string[];
  score80ContentIds: string[];
  perfectPracticeContentIds: string[];
  perfectExamContentIds: string[];
  dailyCompletionCounts: Record<string, number>;
}

export interface WarriorPassportFile {
  appId: string;
  schemaVersion: number;
  configVersion?: string;
  backupDate: string;
  profileId: string;
  totalXp?: number;
  profile: WarriorProfileData;
  transactions: RewardTransactionRecord[];
  processedEvents?: string[];
  rewardEligibility?: RewardEligibilitySnapshot;
  learningHistory?: StudentProgress;
  levelUpHistory?: LevelUpHistoryEntry[];
  events: GameEventLogRecord[];
  activeSessions: ProfileSavedSessionRecord[];
  checksum: string;
}

export interface ProfileMutationInput {
  profile: WarriorProfileData;
  transactions?: RewardTransactionRecord[];
  events?: GameEventLogRecord[];
  /** Optional idempotency eventId verified atomically inside the IndexedDB transaction */
  idempotencyEventId?: string;
  /** Optional list of reward-level idempotency keys verified & reserved atomically in IndexedDB */
  idempotencyKeys?: string[];
}

export interface ProfileMutationResult {
  applied: boolean;
  duplicate: boolean;
  blockedKeys?: string[];
  profile: WarriorProfileData;
}

export interface LevelDefinition {
  level: number;
  title: string;
  minXp: number;
}

export interface XPRewardRuleConfig {
  enabled: boolean;
  xp: number;
}

export interface GameEngineConfig {
  /** Master & subsystem feature flags (Section 19) */
  enableGamification: boolean;
  enableXP: boolean;
  enableLevelSystem: boolean;
  enableGameHUD: boolean;
  enableXPAnimation: boolean;
  enableLevelUpAnimation: boolean;
  enableGameSound: boolean;
  /** Structured per-rule XP settings (Section 19) */
  xpRewardRules: Record<XPRewardType, XPRewardRuleConfig>;
  /** Configurable Level thresholds & Vietnamese rank titles (Sections 11.1 & 19) */
  levelDefinitions: LevelDefinition[];
  /** Alias kept in sync with levelDefinitions for backward compatibility */
  levels: LevelDefinition[];
  /** Max PRACTICE_COMPLETED rewards per content per Vietnam day (default 1) */
  maxCompletionRewardsPerDay: number;
  /** Anchor timezone for daily/weekly boundaries (default Asia/Ho_Chi_Minh, GMT+7) */
  timezone: string;
  configVersion: string;
  schemaVersion: number;
  /** Flat XP fields kept in sync with xpRewardRules for backward compatibility */
  xpFirstCorrect: number;
  xpMistakeCorrected: number;
  xpPracticeCompleted: number;
  xpScore80: number;
  xpPerfectPractice: number;
  xpPerfectExam: number;
  /** Legacy / Phase 2.0 coin economy params preserved for future Phase 2.3 compatibility */
  xpPerCorrectAnswer: number;
  coinsPerCorrectAnswer: number;
  xpPerExamBonus: number;
  coinsPerStar: number;
  xpPerWrongFix: number;
  coinsPerWrongFix: number;
  bossBonusXp: number;
  bossBonusCoins: number;
  updatedAt: string;
}

export interface XPRewardNotification {
  id: string;
  rewardType: XPRewardType;
  xpAmount: number;
  reason: string;
  count?: number;
  timestamp: string;
}

export interface LevelUpNotification {
  id: string;
  profileId: string;
  oldLevel: number;
  newLevel: number;
  /** Every level threshold crossed in this transition (supports multi-level jump) */
  levelsCrossed: number[];
  oldTitle: string;
  newTitle: string;
  totalXp: number;
  nextLevelXp: number | null;
  isMaxLevel: boolean;
  timestamp: string;
}

export interface AttemptOutcomeSummary {
  attemptRecord: ExamAttemptRecord;
  xpEarned: number;
  coinsEarned: number;
  leveledUp: boolean;
  oldLevel: number;
  newLevel: number;
  newBadges: BadgeId[];
  bossDefeatedId?: string;
  grantedRewards: XPRewardNotification[];
  duplicateIgnored: boolean;
}
