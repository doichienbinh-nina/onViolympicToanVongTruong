import {
  DEFAULT_GAME_ENGINE_CONFIG,
  DEFAULT_LEVEL_TABLE,
  validateLevelTable,
  VIETNAM_TIMEZONE,
} from '../gameCatalog';
import { localGameStorage } from '../LocalGameStorage';
import {
  GAME_CONFIG_VERSION,
  GAME_SCHEMA_VERSION,
  GameEngineConfig,
  LevelDefinition,
  XPRewardRuleConfig,
  XPRewardType,
} from '../types';

export interface XPRewardRuleMeta {
  type: XPRewardType;
  label: string;
  description: string;
  defaultXp: number;
}

export const XP_REWARD_METADATA: Record<XPRewardType, XPRewardRuleMeta> = {
  FIRST_CORRECT: {
    type: 'FIRST_CORRECT',
    label: 'Trả lời đúng câu hỏi lần đầu',
    description: 'Cộng một lần duy nhất cho mỗi Question ID ổn định khi trả lời đúng lần đầu.',
    defaultXp: 10,
  },
  MISTAKE_CORRECTED: {
    type: 'MISTAKE_CORRECTED',
    label: 'Sửa đúng câu từng làm sai',
    description:
      'Ưu tiên thay cho thưởng lần đầu khi tự sửa đúng câu từng sai (tối đa 1 lần/câu/hồ sơ).',
    defaultXp: 15,
  },
  PRACTICE_COMPLETED: {
    type: 'PRACTICE_COMPLETED',
    label: 'Hoàn thành lượt luyện tập',
    description: 'Cộng cho lượt học hợp lệ đã hoàn thành (giới hạn số lần/nội dung/ngày).',
    defaultXp: 30,
  },
  SCORE_80: {
    type: 'SCORE_80',
    label: 'Chinh phục mốc 80%',
    description:
      'Lần đầu đạt từ 80% đến dưới 100% một nội dung (không cấp nếu đã từng đạt 100%).',
    defaultXp: 40,
  },
  PERFECT_PRACTICE: {
    type: 'PERFECT_PRACTICE',
    label: 'Đạt kết quả hoàn hảo',
    description: 'Lần đầu đạt 100% ở một bài luyện tập hoặc chuyên đề.',
    defaultXp: 80,
  },
  PERFECT_EXAM: {
    type: 'PERFECT_EXAM',
    label: 'Chinh phục đề thi thử',
    description: 'Lần đầu đạt 100% ở một đề thi thử Violympic.',
    defaultXp: 150,
  },
};

type ConfigListener = (config: GameEngineConfig) => void;

/**
 * Centralized Game Engine Configuration Service (Section 19).
 * - Single source of truth for feature toggles, XP reward rules, Level definitions,
 *   repeat caps, timezone (Asia/Ho_Chi_Minh – GMT+7), configVersion, and schemaVersion.
 * - Changes to XP reward values apply ONLY to NEW transactions (never rewrite old ledger entries).
 * - Changes to Level thresholds never erase student XP or achievements.
 */
export class GameConfigService {
  private cached: GameEngineConfig | null = null;
  private listeners = new Set<ConfigListener>();

  subscribe(listener: ConfigListener): () => void {
    this.listeners.add(listener);
    listener(this.getConfig());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    if (!this.cached) return;
    const snap = this.cached;
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  private buildNormalizedConfig(
    raw: Partial<GameEngineConfig>,
    base: GameEngineConfig = DEFAULT_GAME_ENGINE_CONFIG
  ): GameEngineConfig {
    const candidateLevels = raw.levelDefinitions ?? raw.levels ?? base.levelDefinitions;
    const levelValidation = validateLevelTable(candidateLevels);
    const cleanLevels = levelValidation.sanitizedLevels.map((l) => ({ ...l }));

    const mergeRule = (
      type: XPRewardType,
      flatField: keyof Pick<
        GameEngineConfig,
        | 'xpFirstCorrect'
        | 'xpMistakeCorrected'
        | 'xpPracticeCompleted'
        | 'xpScore80'
        | 'xpPerfectPractice'
        | 'xpPerfectExam'
      >
    ): XPRewardRuleConfig => {
      const incomingRule = raw.xpRewardRules?.[type];
      const baseRule = base.xpRewardRules[type];
      const rawFlat = raw[flatField];
      const xpVal =
        typeof incomingRule?.xp === 'number'
          ? incomingRule.xp
          : typeof rawFlat === 'number'
            ? rawFlat
            : baseRule.xp;
      const enabled =
        typeof incomingRule?.enabled === 'boolean' ? incomingRule.enabled : baseRule.enabled;
      return {
        enabled,
        xp: this.sanitizeNonNegative(xpVal),
      };
    };

    const xpRewardRules: Record<XPRewardType, XPRewardRuleConfig> = {
      FIRST_CORRECT: mergeRule('FIRST_CORRECT', 'xpFirstCorrect'),
      MISTAKE_CORRECTED: mergeRule('MISTAKE_CORRECTED', 'xpMistakeCorrected'),
      PRACTICE_COMPLETED: mergeRule('PRACTICE_COMPLETED', 'xpPracticeCompleted'),
      SCORE_80: mergeRule('SCORE_80', 'xpScore80'),
      PERFECT_PRACTICE: mergeRule('PERFECT_PRACTICE', 'xpPerfectPractice'),
      PERFECT_EXAM: mergeRule('PERFECT_EXAM', 'xpPerfectExam'),
    };

    const maxPerDayRaw =
      typeof raw.maxCompletionRewardsPerDay === 'number'
        ? raw.maxCompletionRewardsPerDay
        : base.maxCompletionRewardsPerDay;

    return {
      ...base,
      ...raw,
      enableGamification:
        typeof raw.enableGamification === 'boolean'
          ? raw.enableGamification
          : base.enableGamification,
      enableXP: typeof raw.enableXP === 'boolean' ? raw.enableXP : base.enableXP,
      enableLevelSystem:
        typeof raw.enableLevelSystem === 'boolean'
          ? raw.enableLevelSystem
          : base.enableLevelSystem,
      enableGameHUD:
        typeof raw.enableGameHUD === 'boolean' ? raw.enableGameHUD : base.enableGameHUD,
      enableXPAnimation:
        typeof raw.enableXPAnimation === 'boolean'
          ? raw.enableXPAnimation
          : base.enableXPAnimation,
      enableLevelUpAnimation:
        typeof raw.enableLevelUpAnimation === 'boolean'
          ? raw.enableLevelUpAnimation
          : base.enableLevelUpAnimation,
      enableGameSound:
        typeof raw.enableGameSound === 'boolean' ? raw.enableGameSound : base.enableGameSound,
      xpRewardRules,
      levelDefinitions: cleanLevels,
      levels: cleanLevels.map((l) => ({ ...l })),
      maxCompletionRewardsPerDay: Number.isFinite(maxPerDayRaw)
        ? Math.max(0, Math.min(20, Math.floor(maxPerDayRaw)))
        : 1,
      timezone: raw.timezone?.trim() || VIETNAM_TIMEZONE,
      configVersion: raw.configVersion || GAME_CONFIG_VERSION,
      schemaVersion: GAME_SCHEMA_VERSION,
      xpFirstCorrect: xpRewardRules.FIRST_CORRECT.xp,
      xpMistakeCorrected: xpRewardRules.MISTAKE_CORRECTED.xp,
      xpPracticeCompleted: xpRewardRules.PRACTICE_COMPLETED.xp,
      xpScore80: xpRewardRules.SCORE_80.xp,
      xpPerfectPractice: xpRewardRules.PERFECT_PRACTICE.xp,
      xpPerfectExam: xpRewardRules.PERFECT_EXAM.xp,
      updatedAt: raw.updatedAt || base.updatedAt,
    };
  }

  getConfig(): GameEngineConfig {
    if (this.cached) return this.cached;
    const loaded = localGameStorage.loadAdminGameConfig<Partial<GameEngineConfig>>(
      DEFAULT_GAME_ENGINE_CONFIG
    );
    this.cached = this.buildNormalizedConfig(loaded, DEFAULT_GAME_ENGINE_CONFIG);
    return this.cached;
  }

  getLevelTable(): LevelDefinition[] {
    return this.getConfig().levelDefinitions;
  }

  isRewardRuleEnabled(type: XPRewardType): boolean {
    const cfg = this.getConfig();
    if (!cfg.enableGamification || !cfg.enableXP) return false;
    return cfg.xpRewardRules[type]?.enabled ?? true;
  }

  getXpForReward(type: XPRewardType): number {
    const cfg = this.getConfig();
    if (!cfg.enableGamification || !cfg.enableXP) return 0;
    const rule = cfg.xpRewardRules[type];
    if (!rule || !rule.enabled) return 0;
    return rule.xp;
  }

  getMaxCompletionRewardsPerDay(): number {
    return this.getConfig().maxCompletionRewardsPerDay;
  }

  getRewardReason(type: XPRewardType, xpAmount: number, count?: number): string {
    if (count && count > 1 && type === 'FIRST_CORRECT') {
      return `+${xpAmount} XP – Trả lời đúng ${count} câu hỏi lần đầu.`;
    }
    if (count && count > 1 && type === 'MISTAKE_CORRECTED') {
      return `+${xpAmount} XP – Sửa đúng ${count} câu từng làm sai.`;
    }
    return `+${xpAmount} XP – ${XP_REWARD_METADATA[type].label}.`;
  }

  saveConfig(next: Partial<GameEngineConfig>): GameEngineConfig {
    const current = this.getConfig();
    const candidateLevels = next.levelDefinitions ?? next.levels ?? current.levelDefinitions;
    const validation = validateLevelTable(candidateLevels);
    if (!validation.valid) {
      throw new Error(validation.errors[0] ?? 'Bảng Level không hợp lệ.');
    }

    const merged = this.buildNormalizedConfig(
      {
        ...next,
        levelDefinitions: validation.sanitizedLevels,
        levels: validation.sanitizedLevels,
        configVersion: GAME_CONFIG_VERSION,
        schemaVersion: GAME_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
      },
      current
    );

    this.cached = merged;
    localGameStorage.saveAdminGameConfig(merged);
    this.notify();
    return merged;
  }

  resetToDefault(): GameEngineConfig {
    const fresh = this.buildNormalizedConfig(
      {
        ...DEFAULT_GAME_ENGINE_CONFIG,
        levelDefinitions: DEFAULT_LEVEL_TABLE.map((l) => ({ ...l })),
        levels: DEFAULT_LEVEL_TABLE.map((l) => ({ ...l })),
        configVersion: GAME_CONFIG_VERSION,
        schemaVersion: GAME_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
      },
      DEFAULT_GAME_ENGINE_CONFIG
    );
    this.cached = fresh;
    localGameStorage.saveAdminGameConfig(fresh);
    this.notify();
    return fresh;
  }

  invalidateCache(): void {
    this.cached = null;
    this.notify();
  }

  private sanitizeNonNegative(val: number): number {
    return Number.isFinite(val) ? Math.max(0, Math.floor(val)) : 0;
  }
}

export const gameConfigService = new GameConfigService();
