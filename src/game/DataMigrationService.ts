import {
  DEFAULT_EXAM_SETS,
  loadSavedSessions,
  loadStudentProgress,
} from '../data/defaultBank';
import { SavedSessionState, StudentProgress } from '../types/quiz';
import { calculateLevelFromXp } from './gameCatalog';
import { IGameStorageAdapter } from './IndexedDBAdapter';
import { createAnonymousWarriorProfile, normalizeProfileIntegrity } from './LocalProfileService';
import { generateUuidV4 } from './StorageIntegrityService';
import {
  CompactQuestionOrderRef,
  GAME_SCHEMA_VERSION,
  ProfileSavedSessionRecord,
  RewardTransactionRecord,
  WarriorProfileData,
} from './types';

const META_LEGACY_MIGRATION_KEY = 'legacy_localstorage_migrated_v1';
const META_SCHEMA_VERSION_KEY = 'db_schema_version';

export interface MigrationReport {
  migratedLegacyData: boolean;
  upgradedProfilesCount: number;
  recoveredProfileId: string | null;
  errorMessage: string | null;
}

function hasMeaningfulLegacyProgress(progress: StudentProgress): boolean {
  return (
    progress.totalStars > 0 ||
    progress.totalAttempted > 0 ||
    progress.totalCorrect > 0 ||
    Object.keys(progress.bestByExam ?? {}).length > 0 ||
    (progress.recentHistory?.length ?? 0) > 0 ||
    Object.keys(progress.wrongQuestionBank ?? {}).length > 0
  );
}

export function compactSavedSession(
  profileId: string,
  session: SavedSessionState
): ProfileSavedSessionRecord {
  const questionRefs: CompactQuestionOrderRef[] = session.questions.map((q) => ({
    questionId: q.id,
    shuffledOptions: q.type === 'mcq' && q.options ? [...q.options] : undefined,
    mappedCorrectAnswer: q.type === 'mcq' ? q.correctAnswer : undefined,
  }));

  return {
    compositeKey: `${profileId}::${session.sessionKey}`,
    profileId,
    sessionKey: session.sessionKey,
    attemptId: session.attemptId,
    examId: session.examId,
    title: session.title,
    subtitle: session.subtitle,
    mode: session.mode,
    durationMinutes: session.durationMinutes,
    questionRefs,
    currentIndex: session.currentIndex,
    answers: session.answers,
    flagged: session.flagged,
    streak: session.streak,
    bestStreakRun: session.bestStreakRun,
    hearts: session.hearts,
    elapsedSeconds: session.elapsedSeconds,
    remainingSeconds: session.remainingSeconds,
    updatedAt: session.updatedAt,
  };
}

/**
 * Non-destructive data migration service (Section 13).
 * - Never calls localStorage.clear() or wipes IndexedDB.
 * - Preserves existing Profile IDs, XP, Coins, Badges, History, and Inventory across upgrades.
 * - Imports legacy v1 LocalStorage progress/sessions ONCE if no IndexedDB profile exists yet.
 */
export async function runSafeDataMigrations(
  adapter: IGameStorageAdapter
): Promise<MigrationReport> {
  const report: MigrationReport = {
    migratedLegacyData: false,
    upgradedProfilesCount: 0,
    recoveredProfileId: null,
    errorMessage: null,
  };

  try {
    const existingProfiles = await adapter.listProfiles();

    // Step 1: Upgrade any existing profiles with older schemaVersion without changing profileId or re-rewarding
    for (const rawProfile of existingProfiles) {
      if ((rawProfile.schemaVersion ?? 1) < GAME_SCHEMA_VERSION) {
        const upgraded = normalizeProfileIntegrity(rawProfile);
        await adapter.saveProfile(upgraded);
        report.upgradedProfilesCount += 1;
      }
    }

    // Step 2: Check one-time legacy LocalStorage migration when IndexedDB has no profiles yet
    const alreadyMigrated = await adapter.getMeta<boolean>(META_LEGACY_MIGRATION_KEY);
    if (!alreadyMigrated && existingProfiles.length === 0) {
      const legacyProgress = loadStudentProgress();
      const legacySessions = loadSavedSessions();
      const hasLegacySessions = Object.keys(legacySessions).length > 0;

      if (hasMeaningfulLegacyProgress(legacyProgress) || hasLegacySessions) {
        const nowIso = new Date().toISOString();
        const migrated = createAnonymousWarriorProfile();
        migrated.progress = {
          ...legacyProgress,
          wrongQuestionBank: legacyProgress.wrongQuestionBank ?? {},
        };
        migrated.practiceSessionCount = legacyProgress.recentHistory?.length ?? 0;

        // Grant deterministic migration XP/Coins matching prior achievements (recorded with single migration tx)
        const baseXp = Math.max(0, legacyProgress.totalCorrect * 10 + legacyProgress.totalStars * 25);
        const baseCoins = Math.max(0, legacyProgress.totalStars * 15);
        const levelInfo = calculateLevelFromXp(baseXp);
        migrated.xp = baseXp;
        migrated.coins = baseCoins;
        migrated.level = levelInfo.level;
        migrated.title = levelInfo.title;

        // Reflect completed standard exams on world journey percent
        const completedCount = Object.keys(legacyProgress.bestByExam ?? {}).length;
        migrated.worldProgress.journeyPercent = Math.min(
          100,
          Math.round((completedCount / Math.max(1, DEFAULT_EXAM_SETS.length)) * 100)
        );

        const migrationEventId = `migration-legacy-${migrated.profileId}`;
        const transactions: RewardTransactionRecord[] =
          baseXp > 0 || baseCoins > 0
            ? [
                {
                  txId: generateUuidV4(),
                  eventId: migrationEventId,
                  profileId: migrated.profileId,
                  type: 'migration',
                  xpDelta: baseXp,
                  coinsDelta: baseCoins,
                  note: 'Chuyển đổi an toàn tiến độ học tập cũ sang IndexedDB.',
                  createdAt: nowIso,
                },
              ]
            : [];

        await adapter.commitProfileMutation({
          profile: migrated,
          transactions,
          events: [
            {
              eventId: migrationEventId,
              profileId: migrated.profileId,
              kind: 'legacy_migration',
              summary: `Chuyển đổi ${completedCount} bộ đề đã làm và ${legacyProgress.totalStars} sao.`,
              createdAt: nowIso,
            },
          ],
          idempotencyEventId: migrationEventId,
        });

        for (const sess of Object.values(legacySessions)) {
          await adapter.saveSession(compactSavedSession(migrated.profileId, sess));
        }

        report.migratedLegacyData = true;
        report.recoveredProfileId = migrated.profileId;
      }

      await adapter.setMeta(META_LEGACY_MIGRATION_KEY, true);
    }

    await adapter.setMeta(META_SCHEMA_VERSION_KEY, GAME_SCHEMA_VERSION);
  } catch (err) {
    // Preserve all existing data untouched on error and surface clear message
    report.errorMessage =
      err instanceof Error
        ? `Nâng cấp dữ liệu gặp sự cố (dữ liệu cũ vẫn được giữ nguyên): ${err.message}`
        : 'Nâng cấp dữ liệu gặp sự cố, dữ liệu cũ vẫn được giữ nguyên.';
  }

  return report;
}
