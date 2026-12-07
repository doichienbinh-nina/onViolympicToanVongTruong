import { TopicId } from '../types/quiz';
import {
  AvatarId,
  BadgeId,
  BossChallengeState,
  GameEngineConfig,
  ItemId,
  LevelDefinition,
  OutfitId,
  QuestCycleState,
  QuestProgressRecord,
  TopicProgressStat,
  WorldAdventureProgress,
} from './types';

export const VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh';

export interface AvatarDefinition {
  id: AvatarId;
  name: string;
  role: string;
  tagline: string;
  accentGradient: string;
}

export const AVATAR_CATALOG: AvatarDefinition[] = [
  {
    id: 'astro-knight',
    name: 'Hiệp sĩ Tinh Vân',
    role: 'Chiến binh Tiên phong',
    tagline: 'Bình tĩnh, chính xác trong từng phép tính lớn.',
    accentGradient: 'from-[#2563EB] to-[#0EA5E9]',
  },
  {
    id: 'star-mage',
    name: 'Pháp sư Sao Băng',
    role: 'Học giả Biểu thức',
    tagline: 'Nhanh nhạy tìm quy luật dãy số và phân số.',
    accentGradient: 'from-[#7C3AED] to-[#06B6D4]',
  },
  {
    id: 'sky-ranger',
    name: 'Kỵ sĩ Bầu Trời',
    role: 'Thám hiểm Hình học',
    tagline: 'Nhìn thấu mọi góc cạnh và bài toán thực tế.',
    accentGradient: 'from-[#059669] to-[#22C55E]',
  },
  {
    id: 'crystal-guardian',
    name: 'Vệ binh Pha Lê',
    role: 'Bậc thầy Logic',
    tagline: 'Kiên trì vượt qua mọi thử thách khó nhằn.',
    accentGradient: 'from-[#0284C7] to-[#20D9F5]',
  },
  {
    id: 'robot-pi4',
    name: 'Robot Pi-4',
    role: 'Trợ lý Toán học',
    tagline: 'Đồng hành vui vẻ trong mọi trận đấu Violympic.',
    accentGradient: 'from-[#1D4ED8] to-[#FFC83D]',
  },
];

export interface OutfitDefinition {
  id: OutfitId;
  name: string;
  description: string;
  costCoins: number;
  ringClass: string;
  accentHex: string;
}

export const OUTFIT_CATALOG: OutfitDefinition[] = [
  {
    id: 'outfit-cadet',
    name: 'Áo choàng Khởi hành',
    description: 'Trang phục chuẩn của học viện Sky Lab Academy.',
    costCoins: 0,
    ringClass: 'ring-[#20D9F5]',
    accentHex: '#20D9F5',
  },
  {
    id: 'outfit-starlight',
    name: 'Giáp Ánh Sao',
    description: 'Viền tinh thể tím-lam dành cho chiến binh chăm chỉ.',
    costCoins: 120,
    ringClass: 'ring-[#8B5CF6]',
    accentHex: '#8B5CF6',
  },
  {
    id: 'outfit-emerald-wind',
    name: 'Cánh Gió Ngọc Lục',
    description: 'Trang phục tốc độ của kỵ sĩ Đảo Kiến thức.',
    costCoins: 200,
    ringClass: 'ring-[#22C55E]',
    accentHex: '#22C55E',
  },
  {
    id: 'outfit-royal-gold',
    name: 'Hoàng Kim Trạng Nguyên',
    description: 'Ánh vàng rực rỡ của bậc thầy Violympic Toán 4.',
    costCoins: 350,
    ringClass: 'ring-[#FFC83D]',
    accentHex: '#FFC83D',
  },
];

export interface ItemDefinition {
  id: ItemId;
  name: string;
  description: string;
  costCoins: number;
  starter?: boolean;
}

export const ITEM_CATALOG: ItemDefinition[] = [
  {
    id: 'starter-compass',
    name: 'La bàn Khám phá',
    description: 'Vật phẩm khởi đầu giúp định hướng trên Bản đồ Thế giới.',
    costCoins: 0,
    starter: true,
  },
  {
    id: 'crystal-shield',
    name: 'Khiên Pha lê',
    description: 'Biểu tượng ý chí vững vàng khi chinh phục câu hỏi khó.',
    costCoins: 80,
  },
  {
    id: 'xp-lantern',
    name: 'Đèn lồng Tri thức',
    description: 'Soi sáng những bước giải trong Thung lũng Rèn luyện.',
    costCoins: 110,
  },
  {
    id: 'golden-quill',
    name: 'Bút lông Vàng',
    description: 'Kỷ vật dành cho chiến binh giải chuẩn các bài toán lời văn.',
    costCoins: 160,
  },
  {
    id: 'sky-wings',
    name: 'Đôi cánh Bầu trời',
    description: 'Vật phẩm hiếm đánh dấu hành trình chinh phục Đỉnh Vinh quang.',
    costCoins: 260,
  },
];

export interface BadgeDefinition {
  id: BadgeId;
  name: string;
  description: string;
  rewardXp: number;
  rewardCoins: number;
}

export const BADGE_CATALOG: BadgeDefinition[] = [
  {
    id: 'first-victory',
    name: 'Khởi đầu Rực rỡ',
    description: 'Hoàn thành bộ đề hoặc bài luyện tập đầu tiên.',
    rewardXp: 40,
    rewardCoins: 25,
  },
  {
    id: 'streak-5',
    name: 'Chuỗi Lửa 5 Câu',
    description: 'Trả lời đúng liên tiếp 5 câu hỏi trong một lượt.',
    rewardXp: 50,
    rewardCoins: 30,
  },
  {
    id: 'streak-10',
    name: 'Bão Tố Trí Tuệ',
    description: 'Đạt chuỗi 10 câu trả lời đúng liên tiếp.',
    rewardXp: 100,
    rewardCoins: 60,
  },
  {
    id: 'perfect-exam',
    name: 'Ngôi Sao Hoàn Hảo',
    description: 'Đạt 3 sao (từ 90% trở lên) trong một bộ đề Violympic.',
    rewardXp: 120,
    rewardCoins: 80,
  },
  {
    id: 'wrong-conqueror',
    name: 'Chiến binh Vượt khó',
    description: 'Sửa đúng ít nhất 5 câu từng làm sai trong Thung lũng Rèn luyện.',
    rewardXp: 90,
    rewardCoins: 55,
  },
  {
    id: 'five-exams',
    name: 'Nhà Thám Hiểm 5 Đảo',
    description: 'Hoàn thành ít nhất 5 bộ đề Violympic khác nhau.',
    rewardXp: 150,
    rewardCoins: 100,
  },
  {
    id: 'boss-slayer',
    name: 'Khắc tinh Thử thách Boss',
    description: 'Chinh phục thành công một thử thách Boss của Thế giới Toán học.',
    rewardXp: 180,
    rewardCoins: 120,
  },
  {
    id: 'passport-keeper',
    name: 'Người giữ Hộ chiếu',
    description: 'Sao lưu Hộ chiếu Chiến binh an toàn lần đầu tiên.',
    rewardXp: 30,
    rewardCoins: 20,
  },
];

export interface BossDefinition {
  bossId: string;
  name: string;
  islandTitle: string;
  examId: string;
  requiredStarsToUnlock: number;
  minScorePercent: number;
  rewardXp: number;
  rewardCoins: number;
}

export const BOSS_CATALOG: BossDefinition[] = [
  {
    bossId: 'boss-guardian-de1',
    name: 'Hộ vệ Cổng Số học',
    islandTitle: 'Đảo Kiến thức',
    examId: 'de-1',
    requiredStarsToUnlock: 0,
    minScorePercent: 70,
    rewardXp: 120,
    rewardCoins: 75,
  },
  {
    bossId: 'boss-titan-de4',
    name: 'Người Khổng Lồ Phép tính',
    islandTitle: 'Vùng Đất Nhiệm Vụ',
    examId: 'de-4',
    requiredStarsToUnlock: 3,
    minScorePercent: 75,
    rewardXp: 160,
    rewardCoins: 100,
  },
  {
    bossId: 'boss-sphinx-de8',
    name: 'Nhân Sư Hình học',
    islandTitle: 'Đấu Trường Chiến Binh',
    examId: 'de-8',
    requiredStarsToUnlock: 9,
    minScorePercent: 80,
    rewardXp: 200,
    rewardCoins: 140,
  },
  {
    bossId: 'boss-emperor-final',
    name: 'Đại Sư Đỉnh Vinh Quang',
    islandTitle: 'Đỉnh Núi Vinh Quang',
    examId: 'de-21',
    requiredStarsToUnlock: 18,
    minScorePercent: 85,
    rewardXp: 280,
    rewardCoins: 200,
  },
];

/**
 * Section 11.1 — Exact Default 10-Level Table (extensible via Game Configuration).
 */
export const DEFAULT_LEVEL_TABLE: LevelDefinition[] = [
  { level: 1, title: 'Tân binh Toán học', minXp: 0 },
  { level: 2, title: 'Nhà khám phá', minXp: 200 },
  { level: 3, title: 'Chiến binh tập sự', minXp: 500 },
  { level: 4, title: 'Chiến binh Tri thức', minXp: 1000 },
  { level: 5, title: 'Hiệp sĩ Toán học', minXp: 1800 },
  { level: 6, title: 'Bậc thầy Số học', minXp: 3000 },
  { level: 7, title: 'Thủ lĩnh Tri thức', minXp: 4500 },
  { level: 8, title: 'Siêu chiến binh', minXp: 6500 },
  { level: 9, title: 'Nhà vô địch Toán học', minXp: 9000 },
  { level: 10, title: 'Huyền thoại Violympic', minXp: 12000 },
];

export interface LevelTableValidationResult {
  valid: boolean;
  errors: string[];
  sanitizedLevels: LevelDefinition[];
}

/**
 * Validates any Level Configuration table against Section 11.1 invariants:
 * - Starts at Level 1 with consecutive integer levels (1, 2, 3...)
 * - Strictly increasing non-negative XP thresholds (Level 1 = 0 XP)
 * - No duplicate thresholds, no negative XP, no empty titles
 */
export function validateLevelTable(levels: unknown): LevelTableValidationResult {
  const errors: string[] = [];
  if (!Array.isArray(levels) || levels.length === 0) {
    return {
      valid: false,
      errors: ['Bảng Level phải có ít nhất 1 cấp độ.'],
      sanitizedLevels: DEFAULT_LEVEL_TABLE.map((l) => ({ ...l })),
    };
  }

  const sanitized: LevelDefinition[] = [];
  const seenXp = new Set<number>();

  for (let i = 0; i < levels.length; i++) {
    const raw = levels[i] as Partial<LevelDefinition> | null | undefined;
    const expectedLevel = i + 1;
    if (!raw || typeof raw !== 'object') {
      errors.push(`Dòng Level ${expectedLevel} không hợp lệ.`);
      continue;
    }
    const levelNum = Number(raw.level);
    const minXp = Number(raw.minXp);
    const title = typeof raw.title === 'string' ? raw.title.trim() : '';

    if (!Number.isInteger(levelNum) || levelNum !== expectedLevel) {
      errors.push(`Level phải bắt đầu từ 1 và tăng liên tiếp (sai tại vị trí ${expectedLevel}).`);
    }
    if (!Number.isFinite(minXp) || !Number.isInteger(minXp) || minXp < 0) {
      errors.push(`Ngưỡng XP tại Level ${expectedLevel} không được âm và phải là số nguyên.`);
    }
    if (i === 0 && minXp !== 0) {
      errors.push('Ngưỡng XP của Level 1 bắt buộc phải bằng 0.');
    }
    if (i > 0 && sanitized[i - 1] && minXp <= sanitized[i - 1].minXp) {
      errors.push(`Ngưỡng XP tại Level ${expectedLevel} phải lớn hơn Level ${expectedLevel - 1}.`);
    }
    if (seenXp.has(minXp)) {
      errors.push(`Ngưỡng XP ${minXp} bị trùng lặp tại Level ${expectedLevel}.`);
    }
    if (!title) {
      errors.push(`Danh hiệu tại Level ${expectedLevel} không được để trống.`);
    }

    seenXp.add(minXp);
    sanitized.push({
      level: expectedLevel,
      title: title || `Chiến binh Cấp ${expectedLevel}`,
      minXp: Number.isFinite(minXp) ? Math.max(0, Math.floor(minXp)) : 0,
    });
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      sanitizedLevels: DEFAULT_LEVEL_TABLE.map((l) => ({ ...l })),
    };
  }

  return { valid: true, errors: [], sanitizedLevels: sanitized };
}

export const DEFAULT_GAME_ENGINE_CONFIG: GameEngineConfig = {
  enableGamification: true,
  enableXP: true,
  enableLevelSystem: true,
  enableGameHUD: true,
  enableXPAnimation: true,
  enableLevelUpAnimation: true,
  enableGameSound: true,
  xpRewardRules: {
    FIRST_CORRECT: { enabled: true, xp: 10 },
    MISTAKE_CORRECTED: { enabled: true, xp: 15 },
    PRACTICE_COMPLETED: { enabled: true, xp: 30 },
    SCORE_80: { enabled: true, xp: 40 },
    PERFECT_PRACTICE: { enabled: true, xp: 80 },
    PERFECT_EXAM: { enabled: true, xp: 150 },
  },
  levelDefinitions: DEFAULT_LEVEL_TABLE.map((l) => ({ ...l })),
  levels: DEFAULT_LEVEL_TABLE.map((l) => ({ ...l })),
  maxCompletionRewardsPerDay: 1,
  timezone: VIETNAM_TIMEZONE,
  configVersion: '2.1.0',
  schemaVersion: 2,
  xpFirstCorrect: 10,
  xpMistakeCorrected: 15,
  xpPracticeCompleted: 30,
  xpScore80: 40,
  xpPerfectPractice: 80,
  xpPerfectExam: 150,
  xpPerCorrectAnswer: 10,
  coinsPerCorrectAnswer: 5,
  xpPerExamBonus: 30,
  coinsPerStar: 20,
  xpPerWrongFix: 15,
  coinsPerWrongFix: 10,
  bossBonusXp: 150,
  bossBonusCoins: 100,
  updatedAt: '2026-12-07T00:00:00.000Z',
};

/**
 * Returns minimum XP threshold for a given Level using the provided table (or DEFAULT_LEVEL_TABLE).
 */
export function getXpRequiredForLevel(
  level: number,
  levelTable: LevelDefinition[] = DEFAULT_LEVEL_TABLE
): number {
  const table = levelTable.length > 0 ? levelTable : DEFAULT_LEVEL_TABLE;
  const safeLevel = Math.max(1, Math.min(table.length, Math.floor(level)));
  return table[safeLevel - 1]?.minXp ?? 0;
}

/**
 * Deterministic Level & Progress calculation (Sections 11.2 & 11.3).
 * - Current Level = highest Level whose minXp <= totalXp.
 * - Progress % = (Current XP - Current Threshold) / (Next Threshold - Current Threshold) * 100
 *   rounded cleanly to 2 decimal places (e.g. 1350 XP -> 43.75%).
 * - Safely handles MAX LEVEL without division by zero or out-of-bounds lookup.
 */
export function calculateLevelFromXp(
  xp: number,
  levelTable: LevelDefinition[] = DEFAULT_LEVEL_TABLE
): {
  level: number;
  title: string;
  maxLevel: number;
  isMaxLevel: boolean;
  currentLevelFloorXp: number;
  nextLevel: number | null;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpSpanInLevel: number;
  xpNeededForNext: number;
  progressPercent: number;
} {
  const table = levelTable.length > 0 ? levelTable : DEFAULT_LEVEL_TABLE;
  const safeXp = Math.max(0, Math.floor(Number.isFinite(xp) ? xp : 0));

  let currentIdx = 0;
  for (let i = 0; i < table.length; i++) {
    if (safeXp >= table[i].minXp) {
      currentIdx = i;
    } else {
      break;
    }
  }

  const currentDef = table[currentIdx];
  const nextDef = currentIdx + 1 < table.length ? table[currentIdx + 1] : null;
  const maxLevel = table[table.length - 1].level;
  const isMaxLevel = nextDef === null;

  if (isMaxLevel || !nextDef) {
    return {
      level: currentDef.level,
      title: currentDef.title,
      maxLevel,
      isMaxLevel: true,
      currentLevelFloorXp: currentDef.minXp,
      nextLevel: null,
      nextLevelXp: null,
      xpIntoLevel: Math.max(0, safeXp - currentDef.minXp),
      xpSpanInLevel: 0,
      xpNeededForNext: 0,
      progressPercent: 100,
    };
  }

  const span = Math.max(1, nextDef.minXp - currentDef.minXp);
  const xpIntoLevel = Math.max(0, safeXp - currentDef.minXp);
  const rawPct = (xpIntoLevel / span) * 100;
  const progressPercent = Math.min(100, Math.max(0, Math.round(rawPct * 100) / 100));

  return {
    level: currentDef.level,
    title: currentDef.title,
    maxLevel,
    isMaxLevel: false,
    currentLevelFloorXp: currentDef.minXp,
    nextLevel: nextDef.level,
    nextLevelXp: nextDef.minXp,
    xpIntoLevel,
    xpSpanInLevel: span,
    xpNeededForNext: Math.max(0, nextDef.minXp - safeXp),
    progressPercent,
  };
}

/**
 * Computes YYYY-MM-DD in Asia/Ho_Chi_Minh (GMT+7).
 * Note: Relies on device clock because system runs locally without server clock authority.
 */
export function getVietnamDateKey(date: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: VIETNAM_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
    const m = parts.find((p) => p.type === 'month')?.value ?? '01';
    const d = parts.find((p) => p.type === 'day')?.value ?? '01';
    return `${y}-${m}-${d}`;
  } catch {
    const gmt7 = new Date(date.getTime() + 7 * 60 * 60 * 1000);
    return gmt7.toISOString().slice(0, 10);
  }
}

/**
 * Computes ISO week key (YYYY-Www) anchored in Asia/Ho_Chi_Minh (GMT+7).
 */
export function getVietnamWeekKey(date: Date = new Date()): string {
  const dateKey = getVietnamDateKey(date);
  const [yStr, mStr, dStr] = dateKey.split('-');
  const utcDate = new Date(Date.UTC(Number(yStr), Number(mStr) - 1, Number(dStr)));
  const dayNum = utcDate.getUTCDay() || 7; // 1 (Mon) .. 7 (Sun)
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utcDate.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utcDate.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function createDailyQuestsForCycle(dateKey: string): QuestCycleState {
  const now = new Date().toISOString();
  return {
    cycleKey: dateKey,
    updatedAt: now,
    quests: [
      {
        questId: `daily-answer-10`,
        title: 'Khởi động 10 câu Toán',
        description: 'Trả lời 10 câu hỏi bất kỳ trong hôm nay.',
        category: 'daily',
        metric: 'questions_answered',
        target: 10,
        current: 0,
        rewardXp: 40,
        rewardCoins: 20,
        claimed: false,
      },
      {
        questId: `daily-correct-8`,
        title: 'Chính xác 8 thử thách',
        description: 'Trả lời đúng 8 câu hỏi Toán lớp 4 hôm nay.',
        category: 'daily',
        metric: 'questions_correct',
        target: 8,
        current: 0,
        rewardXp: 55,
        rewardCoins: 30,
        claimed: false,
      },
      {
        questId: `daily-finish-1`,
        title: 'Hoàn thành 1 lượt thi hoặc luyện',
        description: 'Nộp bài hoàn chỉnh ít nhất 1 bộ đề hoặc chuyên đề.',
        category: 'daily',
        metric: 'exams_completed',
        target: 1,
        current: 0,
        rewardXp: 65,
        rewardCoins: 35,
        claimed: false,
      },
    ],
  };
}

export function createWeeklyQuestsForCycle(weekKey: string): QuestCycleState {
  const now = new Date().toISOString();
  return {
    cycleKey: weekKey,
    updatedAt: now,
    quests: [
      {
        questId: `weekly-correct-40`,
        title: 'Chinh phục 40 câu đúng trong tuần',
        description: 'Tích lũy 40 câu trả lời đúng trong tuần này.',
        category: 'weekly',
        metric: 'questions_correct',
        target: 40,
        current: 0,
        rewardXp: 140,
        rewardCoins: 90,
        claimed: false,
      },
      {
        questId: `weekly-exams-3`,
        title: 'Vượt qua 3 bộ đề trong tuần',
        description: 'Hoàn thành 3 lượt luyện tập hoặc thi thử trong tuần.',
        category: 'weekly',
        metric: 'exams_completed',
        target: 3,
        current: 0,
        rewardXp: 160,
        rewardCoins: 100,
        claimed: false,
      },
      {
        questId: `weekly-wrong-fix-3`,
        title: 'Rèn đúng 3 câu từng sai',
        description: 'Sửa đúng 3 câu hỏi trong Thung lũng Rèn luyện.',
        category: 'weekly',
        metric: 'wrong_fixed',
        target: 3,
        current: 0,
        rewardXp: 120,
        rewardCoins: 80,
        claimed: false,
      },
    ],
  };
}

export function createInitialJourneyQuests(): QuestProgressRecord[] {
  return [
    {
      questId: 'journey-first-exam',
      title: 'Bước chân đầu tiên trên Đảo Kiến thức',
      description: 'Hoàn thành bộ đề đầu tiên trong hành trình.',
      category: 'journey',
      metric: 'exams_completed',
      target: 1,
      current: 0,
      rewardXp: 80,
      rewardCoins: 50,
      claimed: false,
    },
    {
      questId: 'journey-stars-10',
      title: 'Thu thập 10 Ngôi sao Vinh quang',
      description: 'Tích lũy tổng cộng 10 sao từ các bộ đề Violympic.',
      category: 'journey',
      metric: 'total_stars',
      target: 10,
      current: 0,
      rewardXp: 180,
      rewardCoins: 120,
      claimed: false,
    },
    {
      questId: 'journey-perfect-3',
      title: 'Ba lần chạm mốc 3 Sao',
      description: 'Đạt 3 sao ở 3 bộ đề khác nhau.',
      category: 'journey',
      metric: 'perfect_exams',
      target: 3,
      current: 0,
      rewardXp: 240,
      rewardCoins: 160,
      claimed: false,
    },
    {
      questId: 'journey-climb-2',
      title: 'Kỵ sĩ Đỉnh núi Trí tuệ',
      description: 'Hoàn thành 2 lượt thử thách Leo Núi Trí Tuệ.',
      category: 'journey',
      metric: 'climb_runs',
      target: 2,
      current: 0,
      rewardXp: 150,
      rewardCoins: 90,
      claimed: false,
    },
  ];
}

export function createEmptyTopicStats(): Record<TopicId, TopicProgressStat> {
  const topicIds: TopicId[] = [
    'numbers',
    'operations',
    'fractions',
    'average',
    'measurement',
    'geometry',
    'word-problems',
    'logic-time',
  ];
  const map = {} as Record<TopicId, TopicProgressStat>;
  for (const id of topicIds) {
    map[id] = {
      answered: 0,
      correct: 0,
      attempts: 0,
      bestAccuracy: 0,
      lastPracticedAt: null,
    };
  }
  return map;
}

export function createInitialBossStates(): Record<string, BossChallengeState> {
  const states: Record<string, BossChallengeState> = {};
  for (const boss of BOSS_CATALOG) {
    states[boss.bossId] = {
      bossId: boss.bossId,
      unlocked: boss.requiredStarsToUnlock === 0,
      defeated: false,
      bestScore: 0,
      attempts: 0,
    };
  }
  return states;
}

export function createInitialWorldProgress(): WorldAdventureProgress {
  return {
    unlockedIslandIds: ['island-knowledge', 'island-valley'],
    completedIslandIds: [],
    currentIslandId: 'island-knowledge',
    journeyPercent: 0,
  };
}
