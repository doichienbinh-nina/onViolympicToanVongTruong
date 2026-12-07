import { GameMode } from '../../types/quiz';
import { LevelUpNotification, XPRewardNotification } from '../types';

export interface GameNotificationSnapshot {
  toasts: XPRewardNotification[];
  activeLevelUp: LevelUpNotification | null;
  miniLevelUpBanner: LevelUpNotification | null;
  hasDeferredLevelUp: boolean;
  lastXpPulseAt: number;
}

type NotificationListener = (snapshot: GameNotificationSnapshot) => void;

function mergeLevelUps(
  existing: LevelUpNotification | null,
  incoming: LevelUpNotification
): LevelUpNotification {
  if (!existing || existing.profileId !== incoming.profileId) {
    return incoming;
  }
  const mergedCrossed = Array.from(
    new Set([...existing.levelsCrossed, ...incoming.levelsCrossed])
  ).sort((a, b) => a - b);

  return {
    ...incoming,
    oldLevel: Math.min(existing.oldLevel, incoming.oldLevel),
    oldTitle: existing.oldLevel <= incoming.oldLevel ? existing.oldTitle : incoming.oldTitle,
    newLevel: Math.max(existing.newLevel, incoming.newLevel),
    newTitle: incoming.newLevel >= existing.newLevel ? incoming.newTitle : existing.newTitle,
    levelsCrossed: mergedCrossed,
    totalXp: Math.max(existing.totalXp, incoming.totalXp),
  };
}

/**
 * Manages non-intrusive XP Reward Toasts, HUD XP Pulse, and Safe-Timed Level-Up Celebrations (Sections 13 & 14).
 * - Never triggers before IndexedDB transactions commit successfully.
 * - Never pops a blocking Level Up modal mid-question or mid-exam:
 *   - Practice/Climb active: shows brief non-blocking mini banner & queues modal for session end/safe moment.
 *   - Exam active: stays completely silent during exam; releases consolidated celebration after exam finishes.
 * - Multi-level jumps within a session are merged into a single consolidated celebration modal.
 */
export class GameNotificationService {
  private toasts: XPRewardNotification[] = [];
  private deferredXpRewards: XPRewardNotification[] = [];
  private activeLevelUp: LevelUpNotification | null = null;
  private deferredLevelUp: LevelUpNotification | null = null;
  private miniLevelUpBanner: LevelUpNotification | null = null;
  private activeSessionMode: GameMode | null = null;
  private lastXpPulseAt = 0;

  private listeners = new Set<NotificationListener>();
  private timers = new Map<string, ReturnType<typeof setTimeout>>();
  private miniBannerTimer: ReturnType<typeof setTimeout> | null = null;

  getSnapshot(): GameNotificationSnapshot {
    return {
      toasts: [...this.toasts],
      activeLevelUp: this.activeLevelUp,
      miniLevelUpBanner: this.miniLevelUpBanner,
      hasDeferredLevelUp: Boolean(this.deferredLevelUp),
      lastXpPulseAt: this.lastXpPulseAt,
    };
  }

  subscribe(listener: NotificationListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) {
      fn(snap);
    }
  }

  setActiveSessionMode(mode: GameMode | null): void {
    this.activeSessionMode = mode;
    if (mode === null) {
      if (this.deferredXpRewards.length > 0) {
        const queued = this.deferredXpRewards;
        this.deferredXpRewards = [];
        this.pushXpRewards(queued);
      }
      if (this.deferredLevelUp) {
        this.flushDeferredLevelUp();
      }
    }
  }

  getActiveSessionMode(): GameMode | null {
    return this.activeSessionMode;
  }

  pushXpRewards(rewards: XPRewardNotification[], autoDismissMs = 3800): void {
    if (rewards.length === 0) return;

    // During active Exam mode: defer XP toasts and HUD pulse until exam finishes
    if (this.activeSessionMode === 'exam') {
      for (const reward of rewards) {
        if (!this.deferredXpRewards.some((t) => t.id === reward.id)) {
          this.deferredXpRewards.push(reward);
        }
      }
      return;
    }

    // Trigger short HUD XP bar glow pulse
    this.lastXpPulseAt = Date.now();

    for (const reward of rewards) {
      if (this.toasts.some((t) => t.id === reward.id)) continue;
      this.toasts = [reward, ...this.toasts].slice(0, 4);
      if (typeof setTimeout !== 'undefined') {
        const timer = setTimeout(() => {
          this.dismissToast(reward.id);
        }, autoDismissMs);
        this.timers.set(reward.id, timer);
      }
    }
    this.notify();
  }

  dismissToast(id: string): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    const beforeLen = this.toasts.length;
    this.toasts = this.toasts.filter((t) => t.id !== id);
    if (this.toasts.length !== beforeLen) {
      this.notify();
    }
  }

  /**
   * Queues a Level-Up celebration respecting Section 14 Safe Timing rules.
   */
  pushLevelUp(notification: LevelUpNotification | null): void {
    if (!notification) return;

    // During active Practice/Climb: update HUD immediately, show tiny non-blocking banner,
    // and defer full celebratory modal until completion/safe moment.
    if (this.activeSessionMode === 'practice' || this.activeSessionMode === 'climb') {
      this.deferredLevelUp = mergeLevelUps(this.deferredLevelUp, notification);
      this.miniLevelUpBanner = this.deferredLevelUp;
      if (this.miniBannerTimer) clearTimeout(this.miniBannerTimer);
      if (typeof setTimeout !== 'undefined') {
        this.miniBannerTimer = setTimeout(() => {
          this.miniLevelUpBanner = null;
          this.miniBannerTimer = null;
          this.notify();
        }, 4200);
      }
      this.notify();
      return;
    }

    // During active Exam: keep silent so student focus & timer are undisturbed; defer to exam end.
    if (this.activeSessionMode === 'exam') {
      this.deferredLevelUp = mergeLevelUps(this.deferredLevelUp, notification);
      this.notify();
      return;
    }

    // Safe moment (session finished or on hub/map): consolidate any deferred jump + show modal now.
    const consolidated = mergeLevelUps(this.deferredLevelUp, notification);
    this.deferredLevelUp = null;
    this.miniLevelUpBanner = null;
    this.activeLevelUp = mergeLevelUps(this.activeLevelUp, consolidated);
    this.notify();
  }

  /**
   * Releases any deferred Level-Up modal at a safe moment (attempt completed or exited).
   */
  flushDeferredLevelUp(): void {
    if (!this.deferredLevelUp) return;
    const pending = this.deferredLevelUp;
    this.deferredLevelUp = null;
    this.miniLevelUpBanner = null;
    if (this.miniBannerTimer) {
      clearTimeout(this.miniBannerTimer);
      this.miniBannerTimer = null;
    }
    this.activeLevelUp = mergeLevelUps(this.activeLevelUp, pending);
    this.notify();
  }

  dismissMiniLevelUp(): void {
    if (this.miniBannerTimer) {
      clearTimeout(this.miniBannerTimer);
      this.miniBannerTimer = null;
    }
    if (this.miniLevelUpBanner) {
      this.miniLevelUpBanner = null;
      this.notify();
    }
  }

  dismissLevelUp(): void {
    if (!this.activeLevelUp) return;
    this.activeLevelUp = null;
    this.notify();
  }

  clearAll(): void {
    for (const t of this.timers.values()) clearTimeout(t);
    this.timers.clear();
    if (this.miniBannerTimer) {
      clearTimeout(this.miniBannerTimer);
      this.miniBannerTimer = null;
    }
    this.toasts = [];
    this.deferredXpRewards = [];
    this.activeLevelUp = null;
    this.deferredLevelUp = null;
    this.miniLevelUpBanner = null;
    this.activeSessionMode = null;
    this.notify();
  }
}

export const gameNotificationService = new GameNotificationService();
