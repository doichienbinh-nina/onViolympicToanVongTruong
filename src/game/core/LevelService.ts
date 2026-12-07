import { calculateLevelFromXp, getXpRequiredForLevel } from '../gameCatalog';
import { LevelDefinition, LevelUpNotification } from '../types';
import { generateUuidV4 } from '../StorageIntegrityService';
import { gameConfigService } from './GameConfigService';

export interface LevelProgressSnapshot {
  level: number;
  maxLevel: number;
  isMaxLevel: boolean;
  nextLevel: number | null;
  rankTitle: string;
  rankTier: 'bronze' | 'silver' | 'gold' | 'emerald' | 'diamond';
  totalXp: number;
  currentLevelFloorXp: number;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpSpanInLevel: number;
  xpNeededForNext: number;
  progressPercent: number;
}

export interface LevelTransitionResult {
  leveledUp: boolean;
  oldLevel: number;
  newLevel: number;
  levelsCrossed: number[];
  oldTitle: string;
  newTitle: string;
  levelsGained: number;
  isMaxLevel: boolean;
  notification: LevelUpNotification | null;
}

/** Reserved Phase 2.3 extension hook contract (not awarding coins/items in Phase 2.1) */
export type LevelUpRewardHook = (context: {
  profileId: string;
  levelsCrossed: number[];
  newLevel: number;
}) => void;

function getRankTierForLevel(level: number): LevelProgressSnapshot['rankTier'] {
  if (level >= 10) return 'diamond';
  if (level >= 8) return 'emerald';
  if (level >= 5) return 'gold';
  if (level >= 3) return 'silver';
  return 'bronze';
}

/**
 * Deterministic Level & Rank Engine (Section 11).
 * - Uses configurable Level Table from GameConfigService (extensible for future levels).
 * - Exact progress percentage: (Current XP - Current Threshold) / (Next Threshold - Current Threshold) * 100.
 * - Safe MAX LEVEL handling (100% progress, no divide-by-zero, continues tracking valid XP).
 * - Supports multi-level jump in a single XP grant, recording every crossed milestone.
 * - Never demotes Level or deducts XP on level up.
 */
export class LevelService {
  private rewardHooks: LevelUpRewardHook[] = [];

  getLevelTable(customTable?: LevelDefinition[]): LevelDefinition[] {
    return customTable && customTable.length > 0 ? customTable : gameConfigService.getLevelTable();
  }

  /** Extension point for Phase 2.3 level-up rewards (inactive/empty in Phase 2.1) */
  registerLevelUpRewardHook(hook: LevelUpRewardHook): () => void {
    this.rewardHooks.push(hook);
    return () => {
      this.rewardHooks = this.rewardHooks.filter((h) => h !== hook);
    };
  }

  getLevelProgress(
    totalXp: number,
    customTable?: LevelDefinition[]
  ): LevelProgressSnapshot {
    const table = customTable ?? this.getLevelTable();
    const safeXp = Math.max(0, Math.floor(Number.isFinite(totalXp) ? totalXp : 0));
    const calc = calculateLevelFromXp(safeXp, table);
    return {
      level: calc.level,
      maxLevel: calc.maxLevel,
      isMaxLevel: calc.isMaxLevel,
      nextLevel: calc.nextLevel,
      rankTitle: calc.title,
      rankTier: getRankTierForLevel(calc.level),
      totalXp: safeXp,
      currentLevelFloorXp: calc.currentLevelFloorXp,
      nextLevelXp: calc.nextLevelXp,
      xpIntoLevel: calc.xpIntoLevel,
      xpSpanInLevel: calc.xpSpanInLevel,
      xpNeededForNext: calc.xpNeededForNext,
      progressPercent: calc.progressPercent,
    };
  }

  getXpThreshold(level: number, customTable?: LevelDefinition[]): number {
    return getXpRequiredForLevel(level, customTable ?? this.getLevelTable());
  }

  detectTransition(
    profileId: string,
    previousXp: number,
    nextXp: number,
    timestamp: string = new Date().toISOString(),
    customTable?: LevelDefinition[]
  ): LevelTransitionResult {
    const table = customTable ?? this.getLevelTable();
    const safePrev = Math.max(0, Math.floor(Number.isFinite(previousXp) ? previousXp : 0));
    const safeNext = Math.max(safePrev, Math.floor(Number.isFinite(nextXp) ? nextXp : 0));

    const before = this.getLevelProgress(safePrev, table);
    const after = this.getLevelProgress(safeNext, table);
    const leveledUp = after.level > before.level;

    const levelsCrossed: number[] = [];
    if (leveledUp) {
      for (let lvl = before.level + 1; lvl <= after.level; lvl++) {
        levelsCrossed.push(lvl);
      }
      for (const hook of this.rewardHooks) {
        hook({ profileId, levelsCrossed, newLevel: after.level });
      }
    }

    return {
      leveledUp,
      oldLevel: before.level,
      newLevel: after.level,
      levelsCrossed,
      oldTitle: before.rankTitle,
      newTitle: after.rankTitle,
      levelsGained: levelsCrossed.length,
      isMaxLevel: after.isMaxLevel,
      notification: leveledUp
        ? {
            id: `lvlup-${generateUuidV4()}`,
            profileId,
            oldLevel: before.level,
            newLevel: after.level,
            levelsCrossed,
            oldTitle: before.rankTitle,
            newTitle: after.rankTitle,
            totalXp: after.totalXp,
            nextLevelXp: after.nextLevelXp,
            isMaxLevel: after.isMaxLevel,
            timestamp,
          }
        : null,
    };
  }
}

export const levelService = new LevelService();
