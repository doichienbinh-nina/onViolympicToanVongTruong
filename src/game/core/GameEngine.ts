import { ExamAttemptRecord, GameMode, Question, SavedSessionState } from '../../types/quiz';
import { BackupService } from '../BackupService';
import { GamePersistenceService } from '../GamePersistenceService';
import { createResilientStorageAdapter, IGameStorageAdapter } from '../IndexedDBAdapter';
import { BootstrapProfilesResult, ProfileManager } from '../ProfileManager';
import { RestoreService } from '../RestoreService';
import { AvatarId, WarriorProfileData } from '../types';
import { gameConfigService, GameConfigService } from './GameConfigService';
import { gameEventService, GameEventService } from './GameEventService';
import { gameNotificationService, GameNotificationService } from './GameNotificationService';
import { levelService, LevelService } from './LevelService';
import {
  ProcessAttemptResult,
  ProcessQuestionOutcomesResult,
  QuestionOutcomeInput,
  XPService,
} from './XPService';

/**
 * Phase 2.1 Game Engine Core Facade (Section 6).
 * Cleanly separates Business Logic, Game Logic (XP/Level/Events), Persistence (IndexedDB),
 * Configuration, and Notifications without duplicating storage adapters.
 */
export class GameEngine {
  readonly adapter: IGameStorageAdapter;
  readonly fallbackReason: string | null;
  readonly config: GameConfigService;
  readonly events: GameEventService;
  readonly level: LevelService;
  readonly xp: XPService;
  readonly notifications: GameNotificationService;
  readonly persistence: GamePersistenceService;
  readonly profileManager: ProfileManager;
  readonly backupService: BackupService;
  readonly restoreService: RestoreService;
  private mutationQueue: Promise<unknown> = Promise.resolve();
  private activeProfileId: string | null = null;

  constructor(adapter: IGameStorageAdapter, fallbackReason: string | null = null) {
    this.adapter = adapter;
    this.fallbackReason = fallbackReason;
    this.config = gameConfigService;
    this.events = gameEventService;
    this.level = levelService;
    this.xp = new XPService(adapter);
    this.notifications = gameNotificationService;
    this.persistence = new GamePersistenceService(adapter);
    this.profileManager = new ProfileManager(adapter, this.persistence);
    this.backupService = new BackupService(adapter);
    this.restoreService = new RestoreService(adapter, this.backupService);
  }

  /** Serializes profile-mutating operations so back-to-back calls never clobber XP/state */
  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const next = this.mutationQueue.then(task, task);
    this.mutationQueue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  setActiveProfileId(profileId: string | null): void {
    if (this.activeProfileId !== profileId) {
      this.activeProfileId = profileId;
      this.notifications.clearAll();
    }
  }

  getActiveProfileId(): string | null {
    return this.activeProfileId;
  }

  private replayUncelebratedPendingNotification(profile: WarriorProfileData): void {
    const cfg = this.config.getConfig();
    if (!cfg.enableGamification || !cfg.enableLevelSystem || !cfg.enableLevelUpAnimation) {
      return;
    }
    const lastCelebrated = profile.lastCelebratedLevel ?? 1;
    const uncelebrated = (profile.pendingNotifications ?? []).filter(
      (n) => n.profileId === profile.profileId && n.newLevel > lastCelebrated
    );
    if (uncelebrated.length === 0) return;
    const first = uncelebrated[0];
    const latest = uncelebrated[uncelebrated.length - 1];
    const minOldLevel = Math.min(first.oldLevel, latest.oldLevel);
    const levelsCrossed: number[] = [];
    for (let lv = minOldLevel + 1; lv <= latest.newLevel; lv++) {
      levelsCrossed.push(lv);
    }
    const consolidated = {
      ...latest,
      oldLevel: minOldLevel,
      levelsCrossed: levelsCrossed.length > 0 ? levelsCrossed : latest.levelsCrossed,
    };
    this.notifications.pushLevelUp(consolidated);
  }

  async bootstrap(): Promise<BootstrapProfilesResult> {
    const result = await this.profileManager.bootstrap();
    this.activeProfileId = result.activeProfile.profileId;
    this.notifications.clearAll();
    if (result.isFirstVisitNewProfile) {
      const ev = this.events.createEvent({
        eventType: 'PROFILE_CREATED',
        profileId: result.activeProfile.profileId,
        summary: `Khởi tạo hồ sơ Chiến binh mới (${result.activeProfile.displayName}).`,
        payload: { avatarId: result.activeProfile.avatarId },
      });
      this.events.emit(ev);
    } else {
      this.replayUncelebratedPendingNotification(result.activeProfile);
    }
    return result;
  }

  async createProfile(options?: {
    nickname?: string;
    avatarId?: AvatarId;
    beforeSwitchFlush?: () => Promise<void>;
  }): Promise<{ activeProfile: WarriorProfileData; profiles: WarriorProfileData[] }> {
    return this.enqueue(async () => {
      const res = await this.profileManager.createProfile(options);
      this.activeProfileId = res.activeProfile.profileId;
      this.notifications.clearAll();
      this.events.emit(
        this.events.createEvent({
          eventType: 'PROFILE_CREATED',
          profileId: res.activeProfile.profileId,
          summary: `Tạo Chiến binh mới: ${res.activeProfile.displayName}.`,
          payload: { avatarId: res.activeProfile.avatarId },
        })
      );
      return res;
    });
  }

  async switchProfile(
    targetProfileId: string,
    beforeSwitchFlush?: () => Promise<void>
  ): Promise<{ activeProfile: WarriorProfileData; profiles: WarriorProfileData[] } | null> {
    return this.enqueue(async () => {
      const res = await this.profileManager.switchProfile(targetProfileId, beforeSwitchFlush);
      if (res) {
        this.activeProfileId = res.activeProfile.profileId;
        this.notifications.clearAll();
        this.events.emit(
          this.events.createEvent({
            eventType: 'PROFILE_SWITCHED',
            profileId: res.activeProfile.profileId,
            summary: `Chuyển sang Chiến binh ${res.activeProfile.displayName}.`,
            payload: { level: res.activeProfile.level, xp: res.activeProfile.xp },
          })
        );
        this.replayUncelebratedPendingNotification(res.activeProfile);
      }
      return res;
    });
  }

  setActiveSessionMode(mode: GameMode | null): void {
    this.notifications.setActiveSessionMode(mode);
  }

  flushDeferredCelebrations(): void {
    const cfg = this.config.getConfig();
    if (!cfg.enableGamification || !cfg.enableLevelSystem || !cfg.enableLevelUpAnimation) {
      return;
    }
    this.notifications.flushDeferredLevelUp();
  }

  /**
   * Marks a Level-Up celebration as seen in IndexedDB and clears matching pendingNotifications
   * so reloading or revisiting results will NEVER replay the same Level-Up animation (Section 14 & 20).
   */
  async acknowledgeLevelUp(
    profileId: string,
    celebratedLevel: number
  ): Promise<WarriorProfileData | null> {
    this.notifications.dismissLevelUp();
    return this.enqueue(async () => {
      const existing = await this.adapter.getProfile(profileId);
      if (!existing) return null;
      const nextCelebrated = Math.max(existing.lastCelebratedLevel ?? 1, celebratedLevel);
      const nextPending = (existing.pendingNotifications ?? []).filter(
        (n) => n.newLevel > nextCelebrated
      );
      if (
        nextCelebrated === existing.lastCelebratedLevel &&
        nextPending.length === (existing.pendingNotifications ?? []).length
      ) {
        return existing;
      }
      const updated: WarriorProfileData = {
        ...existing,
        lastCelebratedLevel: nextCelebrated,
        pendingNotifications: nextPending,
        updatedAt: new Date().toISOString(),
      };
      await this.adapter.saveProfile(updated);
      return updated;
    });
  }

  /**
   * Handles confirmed answers via XPService, persists atomically to IndexedDB,
   * and triggers XP Toasts / Level-Up Celebration ONLY after commit succeeds
   * and ONLY for the currently active profile.
   */
  async handleQuestionOutcomes(params: {
    profileId: string;
    outcomes: QuestionOutcomeInput[];
    eventId: string;
    attemptId?: string;
    contentId?: string;
    contentTitle?: string;
    learningMode: GameMode;
    emitNotifications?: boolean;
    now?: Date;
  }): Promise<ProcessQuestionOutcomesResult | null> {
    return this.enqueue(async () => {
      const res = await this.xp.processQuestionOutcomes(params);
      const isActiveProfile =
        this.activeProfileId === null || params.profileId === this.activeProfileId;
      const cfg = this.config.getConfig();
      if (res && res.applied && params.emitNotifications !== false && isActiveProfile) {
        if (cfg.enableGamification && cfg.enableXPAnimation && res.grantedRewards.length > 0) {
          this.notifications.pushXpRewards(res.grantedRewards);
        }
        if (
          cfg.enableGamification &&
          cfg.enableLevelSystem &&
          cfg.enableLevelUpAnimation &&
          res.levelUp &&
          res.levelUp.newLevel > (res.profile.lastCelebratedLevel ?? 1)
        ) {
          this.notifications.pushLevelUp(res.levelUp);
        }
      }
      return res;
    });
  }

  /**
   * Handles completed Practice/Topic/Climb/Exam attempts via XPService, persists atomically,
   * and triggers XP Toasts / consolidated Level-Up Celebration safely upon completion.
   */
  async handleAttemptCompletion(params: {
    profileId: string;
    record: ExamAttemptRecord;
    bestStreakInRun: number;
    attemptId: string;
    answeredCount: number;
    contentTitle?: string;
    cancelled?: boolean;
    standardExamIds: string[];
    emitNotifications?: boolean;
    now?: Date;
  }): Promise<ProcessAttemptResult | null> {
    return this.enqueue(async () => {
      const res = await this.xp.processAttemptCompletion(params);
      const isActiveProfile =
        this.activeProfileId === null || params.profileId === this.activeProfileId;
      const cfg = this.config.getConfig();
      if (
        res &&
        !res.summary.duplicateIgnored &&
        params.emitNotifications !== false &&
        isActiveProfile
      ) {
        // Attempt just completed -> safe moment to release exam deferral before showing completion rewards
        this.notifications.setActiveSessionMode(null);
        if (
          cfg.enableGamification &&
          cfg.enableXPAnimation &&
          res.summary.grantedRewards.length > 0
        ) {
          this.notifications.pushXpRewards(res.summary.grantedRewards);
        }
        if (
          cfg.enableGamification &&
          cfg.enableLevelSystem &&
          cfg.enableLevelUpAnimation
        ) {
          if (
            res.levelUp &&
            res.levelUp.newLevel > (res.profile.lastCelebratedLevel ?? 1)
          ) {
            this.notifications.pushLevelUp(res.levelUp);
          } else {
            this.notifications.flushDeferredLevelUp();
          }
        }
      }
      return res;
    });
  }

  async saveActiveSession(profileId: string, snapshot: SavedSessionState): Promise<void> {
    return this.persistence.saveActiveSession(profileId, snapshot);
  }

  async clearActiveSession(profileId: string, examId: string, mode: GameMode): Promise<void> {
    return this.persistence.clearActiveSession(profileId, examId, mode);
  }

  async loadHydratedSessions(
    profileId: string,
    questions: Question[]
  ): Promise<Record<string, SavedSessionState>> {
    return this.persistence.loadHydratedSessions(profileId, questions);
  }
}

export async function createGameEngine(customAdapter?: IGameStorageAdapter): Promise<GameEngine> {
  const { adapter, fallbackReason } = customAdapter
    ? { adapter: customAdapter, fallbackReason: null }
    : await createResilientStorageAdapter();
  await adapter.init();
  return new GameEngine(adapter, fallbackReason);
}
