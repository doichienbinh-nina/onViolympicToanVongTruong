import { Question } from '../types/quiz';
import { BackupService } from './BackupService';
import { levelService } from './core/LevelService';
import { IGameStorageAdapter } from './IndexedDBAdapter';
import { localGameStorage } from './LocalGameStorage';
import { getProfileDisplayLabel, normalizeProfileIntegrity } from './LocalProfileService';
import {
  computePassportChecksum,
  EconomyConsistencyReport,
  isValidUuid,
  sanitizeParsedJson,
  verifyEconomyConsistency,
} from './StorageIntegrityService';
import {
  APP_ID,
  GAME_SCHEMA_VERSION,
  GameEventLogRecord,
  MAX_PASSPORT_FILE_BYTES,
  ProfileSavedSessionRecord,
  RewardTransactionRecord,
  WarriorPassportFile,
  WarriorProfileData,
} from './types';

export interface PassportConflictInfo {
  existsLocally: boolean;
  existingProfileId?: string;
  existingDisplayName?: string;
  existingUpdatedAt?: string;
  existingLevel?: number;
  existingXp?: number;
  incomingBackupDate: string;
  incomingLevel: number;
  incomingXp: number;
}

export interface PassportValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  normalizedPassport: WarriorPassportFile | null;
  economyReport: EconomyConsistencyReport | null;
  bankCompatibility: {
    referencedQuestionCount: number;
    matchedQuestionCount: number;
    missingQuestionCount: number;
  } | null;
  conflict: PassportConflictInfo | null;
}

export interface RestoreExecutionResult {
  restored: boolean;
  profile: WarriorProfileData | null;
  preOverwriteBackupFilename: string | null;
  preOverwriteBackupJson: string | null;
  message: string;
}

/**
 * Warrior Passport Import & Validation Service (Section 9.2).
 * - Validates file size, JSON syntax, App ID, Schema Version, structure, required fields, Profile ID,
 *   XP/Coins ledger consistency, recomputes Level from XP, and checks question-bank compatibility.
 * - Never executes code from imported files.
 * - Never auto-merges or auto-sums XP/Coins from two backups.
 * - If invalid, leaves all local data completely untouched.
 */
export class RestoreService {
  private adapter: IGameStorageAdapter;
  private backupService: BackupService;

  constructor(adapter: IGameStorageAdapter, backupService: BackupService) {
    this.adapter = adapter;
    this.backupService = backupService;
  }

  async inspectPassportInput(
    rawText: string,
    fileByteSize: number,
    currentQuestions: Question[]
  ): Promise<PassportValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (fileByteSize > MAX_PASSPORT_FILE_BYTES) {
      errors.push(
        `Dung lượng tệp vượt quá giới hạn cho phép (${Math.round(MAX_PASSPORT_FILE_BYTES / (1024 * 1024))} MB).`
      );
      return {
        valid: false,
        errors,
        warnings,
        normalizedPassport: null,
        economyReport: null,
        bankCompatibility: null,
        conflict: null,
      };
    }

    let parsedRaw: unknown;
    try {
      parsedRaw = JSON.parse(rawText);
    } catch {
      errors.push('Tệp không đúng định dạng JSON hợp lệ.');
      return {
        valid: false,
        errors,
        warnings,
        normalizedPassport: null,
        economyReport: null,
        bankCompatibility: null,
        conflict: null,
      };
    }

    if (!parsedRaw || typeof parsedRaw !== 'object' || Array.isArray(parsedRaw)) {
      errors.push('Cấu trúc tệp Hộ chiếu không hợp lệ.');
      return {
        valid: false,
        errors,
        warnings,
        normalizedPassport: null,
        economyReport: null,
        bankCompatibility: null,
        conflict: null,
      };
    }

    const clean = sanitizeParsedJson(parsedRaw) as Partial<WarriorPassportFile>;

    if (clean.appId !== APP_ID) {
      errors.push('Tệp này không phải Hộ chiếu của MATH WARRIORS – Violympic Toán 4.');
    }

    if (
      typeof clean.schemaVersion !== 'number' ||
      clean.schemaVersion < 1 ||
      clean.schemaVersion > GAME_SCHEMA_VERSION
    ) {
      errors.push(
        `Phiên bản cấu trúc dữ liệu (${String(clean.schemaVersion ?? 'không rõ')}) không được hỗ trợ.`
      );
    }

    if (!isValidUuid(clean.profileId)) {
      errors.push('Mã hồ sơ (Profile ID) không hợp lệ.');
    }

    if (!clean.profile || typeof clean.profile !== 'object') {
      errors.push('Thiếu dữ liệu hồ sơ Chiến binh (profile).');
    } else if (clean.profile.profileId !== clean.profileId) {
      errors.push('Mã Profile ID trong tiêu đề và trong dữ liệu hồ sơ không khớp nhau.');
    }

    if (typeof clean.backupDate !== 'string' || Number.isNaN(Date.parse(clean.backupDate))) {
      errors.push('Thiếu hoặc sai định dạng thời điểm sao lưu (backupDate).');
    }

    if (!Array.isArray(clean.transactions)) {
      errors.push('Thiếu nhật ký giao dịch phần thưởng (transactions).');
    }

    if (!Array.isArray(clean.events)) {
      errors.push('Thiếu nhật ký sự kiện (events).');
    }

    if (errors.length > 0) {
      return {
        valid: false,
        errors,
        warnings,
        normalizedPassport: null,
        economyReport: null,
        bankCompatibility: null,
        conflict: null,
      };
    }

    // Merge Section 21 top-level passport fields safely into profile (backward-compatible with v2.0 passports)
    const rawProfileData = clean.profile as WarriorProfileData;
    const mergedRawProfile: Partial<WarriorProfileData> & { profileId: string } = {
      ...rawProfileData,
      profileId: clean.profileId as string,
      processedEventIds:
        Array.isArray(clean.processedEvents) && clean.processedEvents.length > 0
          ? Array.from(new Set([...(rawProfileData.processedEventIds ?? []), ...clean.processedEvents]))
          : rawProfileData.processedEventIds,
      everCorrectQuestionIds:
        clean.rewardEligibility?.firstCorrectQuestionIds ?? rawProfileData.everCorrectQuestionIds,
      everWrongQuestionIds:
        clean.rewardEligibility?.everWrongQuestionIds ?? rawProfileData.everWrongQuestionIds,
      mistakeRewardedQuestionIds:
        clean.rewardEligibility?.correctedMistakeQuestionIds ??
        rawProfileData.mistakeRewardedQuestionIds,
      completedAttemptIds:
        clean.rewardEligibility?.completedAttemptIds ?? rawProfileData.completedAttemptIds,
      score80ContentIds:
        clean.rewardEligibility?.score80ContentIds ?? rawProfileData.score80ContentIds,
      perfectPracticeContentIds:
        clean.rewardEligibility?.perfectPracticeContentIds ??
        rawProfileData.perfectPracticeContentIds,
      perfectExamContentIds:
        clean.rewardEligibility?.perfectExamContentIds ?? rawProfileData.perfectExamContentIds,
      dailyCompletionCounts:
        clean.rewardEligibility?.dailyCompletionCounts ?? rawProfileData.dailyCompletionCounts,
      levelUpHistory: Array.isArray(clean.levelUpHistory)
        ? clean.levelUpHistory
        : rawProfileData.levelUpHistory,
      progress: clean.learningHistory ?? rawProfileData.progress,
      configVersion: clean.configVersion ?? rawProfileData.configVersion,
    };

    // Normalize & deterministically recompute Level and Title from XP via LevelService
    const incomingProfile = normalizeProfileIntegrity(mergedRawProfile);
    const recomputedLevel = levelService.getLevelProgress(incomingProfile.xp);

    if (typeof clean.totalXp === 'number' && clean.totalXp !== incomingProfile.xp) {
      warnings.push(
        `Chỉ số totalXp (${clean.totalXp}) khác với hồ sơ (${incomingProfile.xp} XP) — hệ thống đối chiếu theo nhật ký giao dịch.`
      );
    }

    if (
      typeof clean.profile?.level === 'number' &&
      clean.profile.level !== recomputedLevel.level
    ) {
      warnings.push(
        `Đã tự động tính lại Level theo XP thực tế (${clean.profile.level} → Level ${recomputedLevel.level}).`
      );
    }
    incomingProfile.level = recomputedLevel.level;
    incomingProfile.title = recomputedLevel.rankTitle;
    // Never replay historical Level-Up popups upon restoring a passport
    incomingProfile.lastCelebratedLevel = Math.max(
      incomingProfile.lastCelebratedLevel ?? 1,
      recomputedLevel.level
    );
    incomingProfile.pendingNotifications = [];

    const incomingTransactions = (clean.transactions as RewardTransactionRecord[]).map((t) => ({
      ...t,
      profileId: incomingProfile.profileId,
    }));
    const incomingEvents = (clean.events as GameEventLogRecord[]).map((e) => ({
      ...e,
      profileId: incomingProfile.profileId,
    }));
    const incomingSessions = Array.isArray(clean.activeSessions)
      ? (clean.activeSessions as ProfileSavedSessionRecord[]).map((s) => ({
          ...s,
          profileId: incomingProfile.profileId,
          compositeKey: `${incomingProfile.profileId}::${s.sessionKey}`,
        }))
      : [];

    // Verify checksum integrity if present
    const payloadWithoutChecksum: Omit<WarriorPassportFile, 'checksum'> = {
      appId: APP_ID,
      schemaVersion: clean.schemaVersion as number,
      configVersion: clean.configVersion ?? incomingProfile.configVersion,
      backupDate: clean.backupDate as string,
      profileId: incomingProfile.profileId,
      totalXp: incomingProfile.xp,
      profile: incomingProfile,
      transactions: incomingTransactions,
      processedEvents: incomingProfile.processedEventIds,
      rewardEligibility: {
        firstCorrectQuestionIds: incomingProfile.everCorrectQuestionIds,
        everWrongQuestionIds: incomingProfile.everWrongQuestionIds,
        correctedMistakeQuestionIds: incomingProfile.mistakeRewardedQuestionIds,
        completedAttemptIds: incomingProfile.completedAttemptIds,
        score80ContentIds: incomingProfile.score80ContentIds,
        perfectPracticeContentIds: incomingProfile.perfectPracticeContentIds,
        perfectExamContentIds: incomingProfile.perfectExamContentIds,
        dailyCompletionCounts: incomingProfile.dailyCompletionCounts,
      },
      learningHistory: incomingProfile.progress,
      levelUpHistory: incomingProfile.levelUpHistory,
      events: incomingEvents,
      activeSessions: incomingSessions,
    };
    const expectedChecksum = computePassportChecksum(payloadWithoutChecksum);
    if (clean.checksum && clean.checksum !== expectedChecksum) {
      warnings.push(
        'Mã kiểm tra toàn vẹn (checksum) khác với bản gốc — tệp có thể đã bị chỉnh sửa thủ công.'
      );
    }

    // Verify XP & Coins consistency against transaction ledger
    const economyReport = verifyEconomyConsistency(incomingProfile, incomingTransactions);
    if (!economyReport.consistent) {
      warnings.push(...economyReport.warnings);
    }

    // Check compatibility with current question bank
    const knownQuestionIds = new Set(currentQuestions.map((q) => q.id));
    const referencedIds = new Set<string>();
    for (const qid of Object.keys(incomingProfile.progress.wrongQuestionBank ?? {})) {
      referencedIds.add(qid);
    }
    for (const qid of incomingProfile.correctedQuestionIds) {
      referencedIds.add(qid);
    }
    for (const sess of incomingSessions) {
      for (const ref of sess.questionRefs ?? []) {
        referencedIds.add(ref.questionId);
      }
    }
    let matchedQuestionCount = 0;
    let missingQuestionCount = 0;
    for (const qid of referencedIds) {
      if (knownQuestionIds.has(qid)) matchedQuestionCount += 1;
      else missingQuestionCount += 1;
    }
    if (missingQuestionCount > 0) {
      warnings.push(
        `Có ${missingQuestionCount} mã câu hỏi trong bản sao lưu không còn nằm trong ngân hàng hiện tại (hệ thống sẽ tự bỏ qua an toàn).`
      );
    }

    // Check if Profile ID already exists locally
    const existingLocal = await this.adapter.getProfile(incomingProfile.profileId);
    const conflict: PassportConflictInfo = existingLocal
      ? {
          existsLocally: true,
          existingProfileId: existingLocal.profileId,
          existingDisplayName: getProfileDisplayLabel(existingLocal),
          existingUpdatedAt: existingLocal.updatedAt,
          existingLevel: existingLocal.level,
          existingXp: existingLocal.xp,
          incomingBackupDate: clean.backupDate as string,
          incomingLevel: incomingProfile.level,
          incomingXp: incomingProfile.xp,
        }
      : {
          existsLocally: false,
          incomingBackupDate: clean.backupDate as string,
          incomingLevel: incomingProfile.level,
          incomingXp: incomingProfile.xp,
        };

    const normalizedPassport: WarriorPassportFile = {
      ...payloadWithoutChecksum,
      schemaVersion: GAME_SCHEMA_VERSION,
      checksum: expectedChecksum,
    };

    return {
      valid: true,
      errors,
      warnings,
      normalizedPassport,
      economyReport,
      bankCompatibility: {
        referencedQuestionCount: referencedIds.size,
        matchedQuestionCount,
        missingQuestionCount,
      },
      conflict,
    };
  }

  /**
   * Executes restore ONLY after validation and explicit user confirmation when conflict exists.
   * When overwriting an existing profile, automatically exports a pre-overwrite safety backup first.
   * Never auto-merges or auto-sums XP/Coins from two profiles.
   */
  async applyValidatedRestore(
    validation: PassportValidationResult,
    options: {
      confirmOverwrite: boolean;
      downloadSafetyBackupBeforeOverwrite?: boolean;
    }
  ): Promise<RestoreExecutionResult> {
    if (!validation.valid || !validation.normalizedPassport) {
      return {
        restored: false,
        profile: null,
        preOverwriteBackupFilename: null,
        preOverwriteBackupJson: null,
        message: 'Tệp Hộ chiếu không hợp lệ. Dữ liệu hiện tại được giữ nguyên.',
      };
    }

    const passport = validation.normalizedPassport;
    const existing = await this.adapter.getProfile(passport.profileId);

    if (existing && !options.confirmOverwrite) {
      return {
        restored: false,
        profile: existing,
        preOverwriteBackupFilename: null,
        preOverwriteBackupJson: null,
        message: 'Cần xác nhận ghi đè hồ sơ hiện tại trước khi khôi phục.',
      };
    }

    let preOverwriteBackupFilename: string | null = null;
    let preOverwriteBackupJson: string | null = null;

    if (existing) {
      const safetyExport = await this.backupService.buildPassport(existing.profileId, {
        markAsBackedUp: false,
      });
      preOverwriteBackupFilename = safetyExport.filename.replace(
        '.json',
        '_TruocKhiGhiDe.json'
      );
      preOverwriteBackupJson = safetyExport.jsonString;
      if (options.downloadSafetyBackupBeforeOverwrite) {
        this.backupService.triggerBrowserDownload(
          preOverwriteBackupFilename,
          preOverwriteBackupJson
        );
      }
    }

    // Re-normalize to guarantee schemaVersion, deterministic Level/Title, and no historical Level-Up replay
    const finalProfile = normalizeProfileIntegrity(passport.profile);
    finalProfile.lastCelebratedLevel = Math.max(
      finalProfile.lastCelebratedLevel ?? 1,
      finalProfile.level
    );
    finalProfile.pendingNotifications = [];
    await this.adapter.replaceProfileBundle({
      profile: finalProfile,
      transactions: passport.transactions,
      events: passport.events,
      sessions: passport.activeSessions,
    });

    localGameStorage.setActiveProfileId(finalProfile.profileId);
    localGameStorage.broadcast('profile_switched', finalProfile.profileId);

    return {
      restored: true,
      profile: finalProfile,
      preOverwriteBackupFilename,
      preOverwriteBackupJson,
      message: existing
        ? `Đã sao lưu bản cũ và khôi phục thành công Hộ chiếu "${getProfileDisplayLabel(finalProfile)}".`
        : `Đã khôi phục thành công Hộ chiếu "${getProfileDisplayLabel(finalProfile)}" trên thiết bị này.`,
    };
  }
}
