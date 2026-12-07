import { getVietnamDateKey } from './gameCatalog';
import { gameConfigService } from './core/GameConfigService';
import { IGameStorageAdapter } from './IndexedDBAdapter';
import { localGameStorage } from './LocalGameStorage';
import { normalizeProfileIntegrity } from './LocalProfileService';
import { computePassportChecksum } from './StorageIntegrityService';
import {
  APP_ID,
  GAME_SCHEMA_VERSION,
  RewardEligibilitySnapshot,
  WarriorPassportFile,
  WarriorProfileData,
} from './types';

export interface PassportExportResult {
  filename: string;
  passport: WarriorPassportFile;
  jsonString: string;
  updatedProfile: WarriorProfileData;
}

/**
 * Generates filename: MathWarriors_Passport_YYYY-MM-DD.json (Vietnam GMT+7 date).
 */
export function buildPassportFilename(date: Date = new Date()): string {
  const dateKey = getVietnamDateKey(date);
  return `MathWarriors_Passport_${dateKey}.json`;
}

/**
 * Warrior Passport Export Service (Section 21).
 * Exports ONLY the selected student profile's game/learning data — NEVER API keys, admin tokens, or secrets.
 * Never injects unconfigured XP/Coins side effects on export.
 */
export class BackupService {
  private adapter: IGameStorageAdapter;

  constructor(adapter: IGameStorageAdapter) {
    this.adapter = adapter;
  }

  async buildPassport(
    profileId: string,
    options?: { markAsBackedUp?: boolean; now?: Date }
  ): Promise<PassportExportResult> {
    const raw = await this.adapter.getProfile(profileId);
    if (!raw) {
      throw new Error('Không tìm thấy hồ sơ Chiến binh để sao lưu.');
    }

    const now = options?.now ?? new Date();
    const nowIso = now.toISOString();
    let profile = normalizeProfileIntegrity(raw, now);

    // Record backup metadata cleanly without mutating XP/Coins outside XPService
    if (options?.markAsBackedUp !== false) {
      profile = {
        ...profile,
        lastBackupAt: nowIso,
        lastBackupLevel: profile.level,
        updatedAt: nowIso,
      };
      await this.adapter.saveProfile(profile);
      localGameStorage.broadcast('profile_updated', profileId);
    }

    const [transactions, events, activeSessions] = await Promise.all([
      this.adapter.listTransactions(profileId),
      this.adapter.listEvents(profileId),
      this.adapter.listSessions(profileId),
    ]);

    const cfg = gameConfigService.getConfig();
    const rewardEligibility: RewardEligibilitySnapshot = {
      firstCorrectQuestionIds: [...profile.everCorrectQuestionIds],
      everWrongQuestionIds: [...profile.everWrongQuestionIds],
      correctedMistakeQuestionIds: [...profile.mistakeRewardedQuestionIds],
      completedAttemptIds: [...profile.completedAttemptIds],
      score80ContentIds: [...profile.score80ContentIds],
      perfectPracticeContentIds: [...profile.perfectPracticeContentIds],
      perfectExamContentIds: [...profile.perfectExamContentIds],
      dailyCompletionCounts: { ...(profile.dailyCompletionCounts ?? {}) },
    };

    const payloadWithoutChecksum: Omit<WarriorPassportFile, 'checksum'> = {
      appId: APP_ID,
      schemaVersion: GAME_SCHEMA_VERSION,
      configVersion: cfg.configVersion,
      backupDate: nowIso,
      profileId: profile.profileId,
      totalXp: profile.xp,
      profile,
      transactions,
      processedEvents: [...profile.processedEventIds],
      rewardEligibility,
      learningHistory: profile.progress,
      levelUpHistory: [...profile.levelUpHistory],
      events,
      activeSessions,
    };

    const passport: WarriorPassportFile = {
      ...payloadWithoutChecksum,
      checksum: computePassportChecksum(payloadWithoutChecksum),
    };

    return {
      filename: buildPassportFilename(now),
      passport,
      jsonString: JSON.stringify(passport, null, 2),
      updatedProfile: profile,
    };
  }

  triggerBrowserDownload(filename: string, jsonString: string): void {
    if (typeof document === 'undefined' || typeof Blob === 'undefined') return;
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 2500);
  }
}

export interface BackupReminderReason {
  shouldShow: boolean;
  reasonLabel: string;
}

/**
 * Evaluates gentle backup reminder criteria (Section 10):
 * - Reached a new Level since last backup
 * - Achieved a milestone (3-star exam, Boss clear, or >= 5 unlocked badges) without recent backup
 * - Long time since last backup (>= 7 days) and student has earned progress
 */
export function evaluateBackupReminder(
  profile: WarriorProfileData,
  dismissedAt: string | null,
  now: Date = new Date()
): BackupReminderReason {
  const hasMeaningfulProgress =
    profile.xp > 0 ||
    profile.progress.totalStars > 0 ||
    profile.progress.recentHistory.length > 0;

  if (!hasMeaningfulProgress) {
    return { shouldShow: false, reasonLabel: '' };
  }

  // Respect user dismissal for 24 hours
  if (dismissedAt) {
    const dismissedMs = new Date(dismissedAt).getTime();
    if (Number.isFinite(dismissedMs) && now.getTime() - dismissedMs < 24 * 60 * 60 * 1000) {
      return { shouldShow: false, reasonLabel: '' };
    }
  }

  if (profile.level > profile.lastBackupLevel) {
    return {
      shouldShow: true,
      reasonLabel: `Chúc mừng Chiến binh đã đạt Level ${profile.level}!`,
    };
  }

  const defeatedBoss = Object.values(profile.bossStates).some((b) => b.defeated);
  const hasPerfectExam = Object.values(profile.progress.bestByExam).some((b) => b.stars >= 3);

  if (!profile.lastBackupAt && (defeatedBoss || hasPerfectExam || profile.progress.recentHistory.length >= 2)) {
    return {
      shouldShow: true,
      reasonLabel: 'Con vừa đạt thành tích nổi bật trên thiết bị này!',
    };
  }

  if (profile.lastBackupAt) {
    const lastMs = new Date(profile.lastBackupAt).getTime();
    if (Number.isFinite(lastMs) && now.getTime() - lastMs >= 7 * 24 * 60 * 60 * 1000) {
      return {
        shouldShow: true,
        reasonLabel: 'Đã hơn 7 ngày kể từ lần sao lưu gần nhất.',
      };
    }
  }

  return { shouldShow: false, reasonLabel: '' };
}
