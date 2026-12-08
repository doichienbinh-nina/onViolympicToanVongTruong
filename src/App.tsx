import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Sparkles, X } from 'lucide-react';
import {
  ExamAttemptRecord,
  ExamSet,
  GameMode,
  Question,
  SavedSessionState,
  StudentProgress,
  TopicId,
} from './types/quiz';
import {
  buildSessionKey,
  DEFAULT_EXAM_SETS,
  DEFAULT_QUESTIONS,
  EMPTY_PROGRESS,
  loadQuestionBank,
  mergeBankWithNewDefaults,
  resetQuestionBankToDefault,
  saveQuestionBank,
  TOPICS,
} from './data/defaultBank';
import { ActiveRoute, Header } from './components/Header';
import { TableOfContentsSidebar } from './components/TableOfContentsSidebar';
import { HomeDashboard } from './components/HomeDashboard';
import { GameArena } from './components/GameArena';
import { AdminPanel } from './components/AdminPanel';
import { AdminAccessGate } from './components/AdminAccessGate';
import { WarriorWelcomeBanner } from './components/WarriorWelcomeBanner';
import { WarriorHubTab, WarriorProfileHub } from './components/WarriorProfileHub';
import { GameHUD } from './components/GameHUD';
import { XPRewardToast } from './components/XPRewardToast';
import { LevelUpModal } from './components/LevelUpModal';
import { soundEngine } from './utils/sound';
import { auth, isAppOwner } from './firebase';
import {
  deleteCloudExamSet,
  deleteCloudQuestion,
  loadCloudQuestionBank,
  replaceCloudBank,
  saveCloudExamSet,
  saveCloudQuestion,
} from './services/bankService';
import { SimulationRecord } from './simulation/types';
import {
  batchSaveCloudSimulations,
  deleteCloudSimulation,
  loadAllAdminCloudSimulations,
  loadLocalSimulations,
  saveCloudSimulation,
  saveLocalSimulations,
} from './simulation/SimulationDataService';
import {
  AvatarId,
  createAnonymousWarriorProfile,
  createGameEngine,
  evaluateBackupReminder,
  GameEngine,
  GameProvider,
  getProfileDisplayLabel,
  inspectBrowserStorage,
  localGameStorage,
  LocalPreferences,
  PassportValidationResult,
  QuestionOutcomeInput,
  requestPersistentStorage,
  RewardTransactionRecord,
  StorageStatusInfo,
  WarriorProfileData,
} from './game';

interface ActiveSession {
  sessionId: number;
  examId: string;
  title: string;
  subtitle: string;
  mode: GameMode;
  durationMinutes: number;
  questions: Question[];
  initialState?: SavedSessionState;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function App() {
  const [bank, setBank] = useState(() => loadQuestionBank());
  const [preferences, setPreferences] = useState<LocalPreferences>(() => {
    const loaded = localGameStorage.loadPreferences();
    soundEngine.setMuted(!loaded.soundEnabled);
    return loaded;
  });

  // Phase 2.1 Local-First Game Engine Core (IndexedDB primary storage)
  const runtimeRef = useRef<GameEngine | null>(null);
  const [engineInstance, setEngineInstance] = useState<GameEngine | null>(null);
  const [activeProfile, setActiveProfile] = useState<WarriorProfileData>(() =>
    createAnonymousWarriorProfile()
  );
  const [allProfiles, setAllProfiles] = useState<WarriorProfileData[]>([]);
  const [transactions, setTransactions] = useState<RewardTransactionRecord[]>([]);
  const [savedSessions, setSavedSessions] = useState<Record<string, SavedSessionState>>({});
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const [profileHubTab, setProfileHubTab] = useState<WarriorHubTab>('profile');
  const [storageStatus, setStorageStatus] = useState<StorageStatusInfo>({
    saveState: 'idle',
    backend: 'indexeddb',
    lastSavedAt: null,
    errorMessage: null,
    quotaUsedBytes: null,
    quotaTotalBytes: null,
    isPersistent: null,
  });

  const [simulations, setSimulations] = useState<SimulationRecord[]>(() =>
    loadLocalSimulations()
  );

  const [route, setRoute] = useState<ActiveRoute>('home');
  const [focusedExamId, setFocusedExamId] = useState<string | null>(null);
  const [focusedTopicId, setFocusedTopicId] = useState<TopicId | null>(null);
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tocDrawerOpen, setTocDrawerOpen] = useState(false);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);

  const ownerAuthorized = isAppOwner(authUser);
  const progress: StudentProgress = activeProfile.progress ?? EMPTY_PROGRESS;
  const muted = !preferences.soundEnabled;
  const reducedMotion = preferences.reducedMotion;

  const bankQuestionsRef = useRef(bank.questions);
  useEffect(() => {
    bankQuestionsRef.current = bank.questions;
  }, [bank.questions]);

  const activeProfileRef = useRef(activeProfile);
  useEffect(() => {
    activeProfileRef.current = activeProfile;
  }, [activeProfile]);

  const refreshStorageEstimate = useCallback(async () => {
    const est = await inspectBrowserStorage();
    setStorageStatus((prev) => ({
      ...prev,
      quotaUsedBytes: est.usageBytes,
      quotaTotalBytes: est.quotaBytes,
      isPersistent: est.isPersistent,
    }));
  }, []);

  const hydrateProfileRuntimeState = useCallback(
    async (rt: GameEngine, profile: WarriorProfileData) => {
      rt.setActiveProfileId(profile.profileId);
      const [profilesList, txList, hydratedSessions] = await Promise.all([
        rt.profileManager.listProfiles(),
        rt.persistence.listTransactions(profile.profileId),
        rt.persistence.loadHydratedSessions(profile.profileId, bankQuestionsRef.current),
      ]);
      setActiveProfile(profile);
      setAllProfiles(profilesList);
      setTransactions(txList);
      setSavedSessions(hydratedSessions);
    },
    []
  );

  const runTrackedWrite = useCallback(async <T,>(task: () => Promise<T>): Promise<T | null> => {
    setStorageStatus((prev) => ({ ...prev, saveState: 'saving', errorMessage: null }));
    try {
      const result = await task();
      setStorageStatus((prev) => ({
        ...prev,
        saveState: prev.backend === 'memory-fallback' ? 'unavailable' : 'saved',
        lastSavedAt: new Date().toISOString(),
        errorMessage: prev.backend === 'memory-fallback' ? prev.errorMessage : null,
      }));
      return result;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Lưu dữ liệu thất bại. Hãy sao lưu Hộ chiếu Chiến binh để tránh mất tiến độ.';
      setStorageStatus((prev) => ({
        ...prev,
        saveState: 'error',
        errorMessage: message,
      }));
      return null;
    }
  }, []);

  // Bootstrap Local-First Game Engine (IndexedDB + Non-destructive Migration + Anonymous Profile)
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const rt = await createGameEngine();
        if (cancelled) return;
        runtimeRef.current = rt;
        setEngineInstance(rt);

        const boot = await rt.bootstrap();
        if (cancelled) return;

        await hydrateProfileRuntimeState(rt, boot.activeProfile);
        const est = await inspectBrowserStorage();
        if (cancelled) return;

        const hasMigrationError = Boolean(boot.migrationReport.errorMessage);
        const fallbackWarning = rt.fallbackReason || boot.migrationReport.errorMessage;
        setStorageStatus({
          saveState:
            rt.adapter.backend === 'memory-fallback'
              ? 'unavailable'
              : hasMigrationError
                ? 'error'
                : 'saved',
          backend: rt.adapter.backend,
          lastSavedAt: boot.activeProfile.updatedAt,
          errorMessage: fallbackWarning,
          quotaUsedBytes: est.usageBytes,
          quotaTotalBytes: est.quotaBytes,
          isPersistent: est.isPersistent,
        });

        const prefs = localGameStorage.loadPreferences();
        if (boot.isFirstVisitNewProfile && !prefs.hasSeenIntro) {
          setIsFirstVisit(true);
        }
      } catch (err) {
        if (cancelled) return;
        setStorageStatus((prev) => ({
          ...prev,
          saveState: 'unavailable',
          backend: 'memory-fallback',
          errorMessage:
            err instanceof Error
              ? err.message
              : 'Không thể khởi tạo bộ nhớ cục bộ trên trình duyệt.',
        }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hydrateProfileRuntimeState]);

  // Multi-tab state synchronization (same browser, multiple open tabs)
  useEffect(() => {
    const unsubscribe = localGameStorage.subscribe((msg) => {
      const rt = runtimeRef.current;
      if (!rt) return;
      void (async () => {
        const activeId =
          msg.type === 'profile_switched'
            ? msg.profileId
            : localGameStorage.getActiveProfileId() ?? activeProfileRef.current.profileId;
        const found =
          (activeId ? await rt.adapter.getProfile(activeId) : null) ??
          (await rt.profileManager.listProfiles())[0];
        if (found) {
          await hydrateProfileRuntimeState(rt, found);
        }
      })();
    });
    return unsubscribe;
  }, [hydrateProfileRuntimeState]);

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-reduced-motion',
      reducedMotion ? 'true' : 'false'
    );
  }, [reducedMotion]);

  // Owner-only Firebase Auth listener (strictly preserved for Admin Panel only — NEVER used for students)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Load owner-published question bank from Firestore (read-only content catalog; student data stays 100% local)
  useEffect(() => {
    let active = true;
    loadCloudQuestionBank()
      .then((cloudBank) => {
        if (!active || !cloudBank) return;
        const mergedBank = mergeBankWithNewDefaults(cloudBank);
        setBank(mergedBank);
        saveQuestionBank(mergedBank);
        const rt = runtimeRef.current;
        if (rt && activeProfileRef.current) {
          void rt.persistence
            .loadHydratedSessions(activeProfileRef.current.profileId, mergedBank.questions)
            .then((hydrated) => {
              if (active) setSavedSessions(hydrated);
            });
        }
      })
      .catch((err) => {
        console.error('Could not load cloud question bank, using local default:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUpdatePreferences = useCallback((partial: Partial<LocalPreferences>) => {
    const next = localGameStorage.savePreferences(partial);
    setPreferences(next);
    if (partial.soundEnabled !== undefined) {
      soundEngine.setMuted(!partial.soundEnabled);
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    const next = localGameStorage.savePreferences({ soundEnabled: !nextMuted });
    setPreferences(next);
  }, []);

  // Session persistence in IndexedDB (compact questionId references — no full bank copy!)
  const handleSaveSessionProgress = useCallback(
    (snapshot: SavedSessionState) => {
      setSavedSessions((prev) => ({ ...prev, [snapshot.sessionKey]: snapshot }));
      const rt = runtimeRef.current;
      const pid = activeProfileRef.current.profileId;
      if (!rt) return;
      void runTrackedWrite(() => rt.persistence.saveActiveSession(pid, snapshot));
    },
    [runTrackedWrite]
  );

  const handleClearSavedSession = useCallback(
    (examId: string, mode: GameMode) => {
      const key = buildSessionKey(examId, mode);
      setSavedSessions((prev) => {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
      const rt = runtimeRef.current;
      const pid = activeProfileRef.current.profileId;
      if (!rt) return;
      void runTrackedWrite(() => rt.persistence.clearActiveSession(pid, examId, mode));
    },
    [runTrackedWrite]
  );

  const handleDiscardSessionKey = useCallback(
    (sessionKey: string) => {
      soundEngine.playClick();
      setSavedSessions((prev) => {
        if (!prev[sessionKey]) return prev;
        const next = { ...prev };
        delete next[sessionKey];
        return next;
      });
      const rt = runtimeRef.current;
      const pid = activeProfileRef.current.profileId;
      if (!rt) return;
      void runTrackedWrite(() => rt.persistence.clearActiveSessionByKey(pid, sessionKey));
    },
    [runTrackedWrite]
  );

  const handleRecordQuestionOutcomes = useCallback(
    (
      outcomes: QuestionOutcomeInput[],
      eventId: string,
      meta: { attemptId: string; contentId: string; contentTitle?: string; learningMode: GameMode }
    ) => {
      if (outcomes.length === 0) return;
      const rt = runtimeRef.current;
      const pid = activeProfileRef.current.profileId;
      if (!rt) return;
      void runTrackedWrite(async () => {
        const res = await rt.handleQuestionOutcomes({
          profileId: pid,
          outcomes,
          eventId,
          attemptId: meta.attemptId,
          contentId: meta.contentId,
          contentTitle: meta.contentTitle,
          learningMode: meta.learningMode,
        });
        if (res?.profile && res.profile.profileId === activeProfileRef.current.profileId) {
          setActiveProfile(res.profile);
          const [profilesList, txList] = await Promise.all([
            rt.profileManager.listProfiles(),
            rt.persistence.listTransactions(res.profile.profileId),
          ]);
          setAllProfiles(profilesList);
          setTransactions(txList);
        }
      });
    },
    [runTrackedWrite]
  );

  const handleRemoveWrongQuestion = useCallback(
    (questionId: string) => {
      soundEngine.playClick();
      const rt = runtimeRef.current;
      const pid = activeProfileRef.current.profileId;
      if (!rt) return;
      void runTrackedWrite(async () => {
        const updated = await rt.persistence.removeWrongQuestion(pid, questionId);
        if (updated) {
          setActiveProfile(updated);
          setAllProfiles(await rt.profileManager.listProfiles());
        }
      });
    },
    [runTrackedWrite]
  );

  const handleFinishAttempt = useCallback(
    (
      record: ExamAttemptRecord,
      bestStreakInRun: number,
      attemptEventId: string,
      answeredCount: number,
      contentTitle?: string
    ) => {
      const rt = runtimeRef.current;
      const pid = activeProfileRef.current.profileId;
      if (!rt) return;
      const standardExamIds = bank.examSets.map((e) => e.id);
      void runTrackedWrite(async () => {
        const res = await rt.handleAttemptCompletion({
          profileId: pid,
          record,
          bestStreakInRun,
          attemptId: attemptEventId,
          answeredCount,
          contentTitle,
          standardExamIds,
        });
        if (res && res.profile.profileId === activeProfileRef.current.profileId) {
          setActiveProfile(res.profile);
          const [profilesList, txList] = await Promise.all([
            rt.profileManager.listProfiles(),
            rt.persistence.listTransactions(res.profile.profileId),
          ]);
          setAllProfiles(profilesList);
          setTransactions(txList);
        }
      });
    },
    [bank.examSets, runTrackedWrite]
  );

  // Profile Hub & Warrior Passport handlers
  const handleSelectIntroAvatar = async (avatarId: AvatarId, nickname: string) => {
    soundEngine.playClick();
    const rt = runtimeRef.current;
    if (rt) {
      await runTrackedWrite(async () => {
        const res = await rt.profileManager.updateProfileIdentity(
          activeProfileRef.current.profileId,
          { avatarId, nickname }
        );
        if (res) {
          setActiveProfile(res.updated);
          setAllProfiles(res.profiles);
        }
      });
    }
    handleUpdatePreferences({ hasSeenIntro: true });
    setIsFirstVisit(false);
  };

  const handleDismissIntro = () => {
    soundEngine.playClick();
    handleUpdatePreferences({ hasSeenIntro: true });
    setIsFirstVisit(false);
  };

  const handleUpdateIdentity = async (
    profileId: string,
    updates: { nickname?: string; avatarId?: AvatarId }
  ) => {
    const rt = runtimeRef.current;
    if (!rt) return;
    await runTrackedWrite(async () => {
      const res = await rt.profileManager.updateProfileIdentity(profileId, updates);
      if (res) {
        if (profileId === activeProfileRef.current.profileId) {
          setActiveProfile(res.updated);
        }
        setAllProfiles(res.profiles);
      }
    });
  };

  const handleSwitchProfile = async (profileId: string) => {
    soundEngine.playClick();
    const rt = runtimeRef.current;
    if (!rt) return;
    await runTrackedWrite(async () => {
      const switched = await rt.switchProfile(profileId);
      if (switched) {
        setSession(null);
        await hydrateProfileRuntimeState(rt, switched.activeProfile);
      }
    });
  };

  const handleCreateProfile = async (options: { nickname: string; avatarId: AvatarId }) => {
    soundEngine.playClick();
    const rt = runtimeRef.current;
    if (!rt) return;
    await runTrackedWrite(async () => {
      const created = await rt.createProfile({
        nickname: options.nickname,
        avatarId: options.avatarId,
      });
      setSession(null);
      await hydrateProfileRuntimeState(rt, created.activeProfile);
    });
  };

  const handleDeleteProfile = async (profileId: string) => {
    soundEngine.playClick();
    const rt = runtimeRef.current;
    if (!rt) return;
    await runTrackedWrite(async () => {
      const res = await rt.profileManager.deleteProfile(profileId);
      setSession(null);
      await hydrateProfileRuntimeState(rt, res.activeProfile);
    });
  };

  const handleExportPassport = async (profileId: string): Promise<string | null> => {
    const rt = runtimeRef.current;
    if (!rt) return null;
    const result = await runTrackedWrite(async () => {
      const exported = await rt.backupService.buildPassport(profileId, { markAsBackedUp: true });
      rt.backupService.triggerBrowserDownload(exported.filename, exported.jsonString);
      if (profileId === activeProfileRef.current.profileId) {
        setActiveProfile(exported.updatedProfile);
        setTransactions(await rt.persistence.listTransactions(profileId));
      }
      setAllProfiles(await rt.profileManager.listProfiles());
      return exported.filename;
    });
    return result;
  };

  const handleInspectPassportFile = async (
    rawText: string,
    fileSize: number
  ): Promise<PassportValidationResult> => {
    const rt = runtimeRef.current;
    if (!rt) {
      return {
        valid: false,
        errors: ['Hệ thống lưu trữ cục bộ chưa sẵn sàng.'],
        warnings: [],
        normalizedPassport: null,
        economyReport: null,
        bankCompatibility: null,
        conflict: null,
      };
    }
    return rt.restoreService.inspectPassportInput(rawText, fileSize, bank.questions);
  };

  const handleConfirmRestorePassport = async (
    validation: PassportValidationResult,
    confirmOverwrite: boolean
  ): Promise<{ restored: boolean; message: string }> => {
    const rt = runtimeRef.current;
    if (!rt) return { restored: false, message: 'Hệ thống lưu trữ cục bộ chưa sẵn sàng.' };
    const res = await runTrackedWrite(async () => {
      const out = await rt.restoreService.applyValidatedRestore(validation, {
        confirmOverwrite,
        downloadSafetyBackupBeforeOverwrite: true,
      });
      if (out.restored && out.profile) {
        setSession(null);
        await hydrateProfileRuntimeState(rt, out.profile);
      }
      return out;
    });
    return res ?? { restored: false, message: 'Khôi phục Hộ chiếu thất bại.' };
  };

  const handleRequestPersistentStorage = async (): Promise<boolean> => {
    return requestPersistentStorage();
  };

  // Owner-only Admin handlers (strictly preserved — gated by verified owner identity + Firestore rules)
  const updateBankLocal = useCallback((next: { examSets: ExamSet[]; questions: Question[] }) => {
    setBank(next);
    saveQuestionBank(next);
  }, []);

  const runCloudMutation = useCallback(async (task: () => Promise<void>, successText: string) => {
    setCloudSyncing(true);
    setCloudNotice(null);
    try {
      await task();
      setCloudNotice(successText);
    } catch (err) {
      console.error('Cloud sync failed:', err);
      setCloudNotice('Không thể đồng bộ lên Cloud — vui lòng kiểm tra quyền chủ sở hữu.');
    } finally {
      setCloudSyncing(false);
    }
  }, []);

  const handleNavigate = (nextRoute: ActiveRoute) => {
    soundEngine.playClick();
    setRoute(nextRoute);
    if (nextRoute !== 'play') {
      setSession(null);
    }
    if (nextRoute === 'exams') {
      setFocusedExamId(null);
    }
    if (nextRoute === 'topics') {
      setFocusedTopicId(null);
    }
    setTocDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleOpenProfileHub = (tab: WarriorHubTab = 'profile') => {
    setProfileHubTab(tab);
    handleNavigate('profile');
  };

  const handleResumeSession = (saved: SavedSessionState) => {
    soundEngine.playClick();
    setSession({
      sessionId: Date.now(),
      examId: saved.examId,
      title: saved.title,
      subtitle: saved.subtitle,
      mode: saved.mode,
      durationMinutes: saved.durationMinutes,
      questions: saved.questions,
      initialState: saved,
    });
    setRoute('play');
    setTocDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleStartExam = (examId: string, mode: GameMode, forceFresh = false) => {
    soundEngine.playClick();
    const key = buildSessionKey(examId, mode);
    if (forceFresh) {
      handleClearSavedSession(examId, mode);
    } else if (savedSessions[key]) {
      handleResumeSession(savedSessions[key]);
      return;
    }

    const exam = bank.examSets.find((e) => e.id === examId) ?? bank.examSets[0];
    if (!exam) return;
    const examQuestions = bank.questions
      .filter((q) => q.examId === exam.id)
      .sort((a, b) => a.order - b.order);

    setSession({
      sessionId: Date.now(),
      examId: exam.id,
      title: exam.title || exam.code,
      subtitle:
        mode === 'exam'
          ? `Đấu trường Thi thử · ${exam.durationMinutes} phút`
          : 'Chế độ luyện tập từng câu · Mở hướng dẫn giải ngay sau khi trả lời',
      mode,
      durationMinutes: exam.durationMinutes,
      questions: examQuestions,
    });
    setRoute('play');
    setTocDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleStartTopic = (topicId: TopicId, forceFresh = false) => {
    soundEngine.playClick();
    const examId = `topic-${topicId}`;
    const key = buildSessionKey(examId, 'practice');
    if (forceFresh) {
      handleClearSavedSession(examId, 'practice');
    } else if (savedSessions[key]) {
      handleResumeSession(savedSessions[key]);
      return;
    }

    const topic = TOPICS.find((t) => t.id === topicId);
    const topicQuestions = shuffleArray(
      bank.questions.filter((q) => q.topic === topicId)
    ).slice(0, 25);
    setSession({
      sessionId: Date.now(),
      examId,
      title: `Chuyên đề: ${topic?.shortName ?? topicId}`,
      subtitle: `${topicQuestions.length} câu hỏi chọn lọc từ ${bank.examSets.length} bộ đề Violympic Toán 4`,
      mode: 'practice',
      durationMinutes: 25,
      questions: topicQuestions,
    });
    setRoute('play');
    setTocDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleStartClimbGame = (forceFresh = false) => {
    soundEngine.playClick();
    const key = buildSessionKey('climb-challenge', 'climb');
    if (forceFresh) {
      handleClearSavedSession('climb-challenge', 'climb');
    } else if (savedSessions[key]) {
      handleResumeSession(savedSessions[key]);
      return;
    }

    const picked = shuffleArray(bank.questions).slice(0, 10);
    setSession({
      sessionId: Date.now(),
      examId: 'climb-challenge',
      title: 'Leo Núi Trí Tuệ Violympic',
      subtitle: 'Vượt 10 thử thách ngẫu nhiên · 3 trái tim · Giữ chuỗi combo điểm cao!',
      mode: 'climb',
      durationMinutes: 15,
      questions: picked,
    });
    setRoute('play');
    setTocDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleStartWrongBankPractice = (options?: {
    topicFilter?: TopicId;
    focusQuestionId?: string;
  }) => {
    soundEngine.playClick();
    const wrongMap = progress.wrongQuestionBank ?? {};
    const wrongIds = Object.keys(wrongMap);
    let selectedQuestions = bank.questions.filter((q) => wrongIds.includes(q.id));

    if (options?.topicFilter) {
      selectedQuestions = selectedQuestions.filter((q) => q.topic === options.topicFilter);
    }
    if (selectedQuestions.length === 0) return;

    let ordered: Question[];
    if (options?.focusQuestionId) {
      const target = selectedQuestions.find((q) => q.id === options.focusQuestionId);
      const rest = shuffleArray(selectedQuestions.filter((q) => q.id !== options.focusQuestionId));
      ordered = target ? [target, ...rest] : shuffleArray(selectedQuestions);
    } else {
      ordered = [...selectedQuestions].sort(
        (a, b) => (wrongMap[b.id]?.wrongCount ?? 1) - (wrongMap[a.id]?.wrongCount ?? 1)
      );
    }

    handleClearSavedSession('wrong-bank-review', 'practice');
    const topicLabel = options?.topicFilter
      ? TOPICS.find((t) => t.id === options.topicFilter)?.shortName
      : null;

    setSession({
      sessionId: Date.now(),
      examId: 'wrong-bank-review',
      title: topicLabel
        ? `Thung lũng Rèn luyện · ${topicLabel}`
        : 'Thung lũng Rèn luyện · Sửa câu sai',
      subtitle: `${ordered.length} câu cần chinh phục lại · Trả lời đúng sẽ tự động đánh dấu đã nắm vững!`,
      mode: 'practice',
      durationMinutes: Math.max(15, ordered.length * 2),
      questions: ordered,
    });
    setRoute('play');
    setTocDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  // Owner-only Admin handlers
  const handleSaveQuestion = (question: Question) => {
    if (!authUser || !ownerAuthorized) return;
    const exists = bank.questions.some((q) => q.id === question.id);
    const nextQuestions = exists
      ? bank.questions.map((q) => (q.id === question.id ? question : q))
      : [...bank.questions, question];
    const nextBank = { examSets: bank.examSets, questions: nextQuestions };
    updateBankLocal(nextBank);
    void runCloudMutation(
      () => saveCloudQuestion(authUser.uid, question, nextBank),
      'Đã lưu câu hỏi lên Cloud'
    );
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!authUser || !ownerAuthorized) return;
    const nextBank = {
      examSets: bank.examSets,
      questions: bank.questions.filter((q) => q.id !== questionId),
    };
    updateBankLocal(nextBank);
    void runCloudMutation(
      () => deleteCloudQuestion(authUser.uid, questionId, nextBank),
      'Đã xóa câu hỏi trên Cloud'
    );
  };

  const handleSaveExamSet = (examSet: ExamSet) => {
    if (!authUser || !ownerAuthorized) return;
    const exists = bank.examSets.some((e) => e.id === examSet.id);
    const nextExams = exists
      ? bank.examSets.map((e) => (e.id === examSet.id ? examSet : e))
      : [...bank.examSets, examSet];
    const nextBank = { examSets: nextExams, questions: bank.questions };
    updateBankLocal(nextBank);
    void runCloudMutation(
      () => saveCloudExamSet(authUser.uid, examSet, nextBank),
      'Đã lưu bộ đề lên Cloud'
    );
  };

  const handleDeleteExamSet = (examId: string) => {
    if (!authUser || !ownerAuthorized) return;
    const removedQuestionIds = bank.questions
      .filter((q) => q.examId === examId)
      .map((q) => q.id);
    const nextBank = {
      examSets: bank.examSets.filter((e) => e.id !== examId),
      questions: bank.questions.filter((q) => q.examId !== examId),
    };
    updateBankLocal(nextBank);
    void runCloudMutation(
      () => deleteCloudExamSet(authUser.uid, examId, removedQuestionIds, nextBank),
      'Đã xóa bộ đề trên Cloud'
    );
  };

  const handleImportBank = (nextBank: { examSets: ExamSet[]; questions: Question[] }) => {
    if (!authUser || !ownerAuthorized) return;
    const prevBank = bank;
    updateBankLocal(nextBank);
    void runCloudMutation(
      () => replaceCloudBank(authUser.uid, nextBank, prevBank),
      'Đã đồng bộ toàn bộ ngân hàng câu hỏi lên Cloud'
    );
  };

  const handleResetDefault = () => {
    if (!authUser || !ownerAuthorized) return;
    const prevBank = bank;
    const fresh = resetQuestionBankToDefault();
    setBank(fresh);
    void runCloudMutation(
      () =>
        replaceCloudBank(
          authUser.uid,
          { examSets: DEFAULT_EXAM_SETS, questions: DEFAULT_QUESTIONS },
          prevBank
        ),
      `Đã khôi phục ${DEFAULT_EXAM_SETS.length} bộ đề gốc trên Cloud`
    );
  };

  useEffect(() => {
    if (!ownerAuthorized) return;
    let cancelled = false;
    void loadAllAdminCloudSimulations().then((records) => {
      if (cancelled || records.length === 0) return;
      setSimulations(records);
      saveLocalSimulations(records);
    });
    return () => {
      cancelled = true;
    };
  }, [ownerAuthorized]);

  const handleSaveSimulation = (record: SimulationRecord) => {
    if (!authUser || !ownerAuthorized) return;
    setSimulations((prev) => {
      const exists = prev.some((s) => s.simulationId === record.simulationId);
      const next = exists
        ? prev.map((s) => (s.simulationId === record.simulationId ? record : s))
        : [...prev, record];
      saveLocalSimulations(next);
      return next;
    });
    void runCloudMutation(() => saveCloudSimulation(record), 'Đã lưu mô phỏng lên Cloud');
  };

  const handleBatchSaveSimulations = (records: SimulationRecord[]) => {
    if (!authUser || !ownerAuthorized) return;
    setSimulations((prev) => {
      const map = new Map(prev.map((s) => [s.simulationId, s]));
      records.forEach((r) => map.set(r.simulationId, r));
      const next = Array.from(map.values());
      saveLocalSimulations(next);
      return next;
    });
    void runCloudMutation(
      () => batchSaveCloudSimulations(records),
      `Đã đồng bộ ${records.length} mô phỏng lên Cloud`
    );
  };

  const handleDeleteSimulation = (simulationId: string) => {
    if (!authUser || !ownerAuthorized) return;
    setSimulations((prev) => {
      const next = prev.filter((s) => s.simulationId !== simulationId);
      saveLocalSimulations(next);
      return next;
    });
    void runCloudMutation(
      () => deleteCloudSimulation(simulationId),
      'Đã xóa mô phỏng trên Cloud'
    );
  };

  const nextExamForSession = (() => {
    if (!session) return undefined;
    const idx = bank.examSets.findIndex((e) => e.id === session.examId);
    if (idx >= 0 && idx < bank.examSets.length - 1) {
      const nextExam = bank.examSets[idx + 1];
      return () => handleStartExam(nextExam.id, session.mode, true);
    }
    return undefined;
  })();

  const nextUncompletedExamId =
    bank.examSets.find((e) => !progress.bestByExam[e.id])?.id ??
    bank.examSets[0]?.id ??
    'de-1';

  const mostRecentSavedSession = useMemo(() => {
    const list = Object.values(savedSessions);
    if (list.length === 0) return null;
    return list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0];
  }, [savedSessions]);

  const backupReminder = useMemo(
    () => evaluateBackupReminder(activeProfile, preferences.backupReminderDismissedAt),
    [activeProfile, preferences.backupReminderDismissedAt]
  );

  const wrongCount = Object.keys(progress.wrongQuestionBank ?? {}).length;
  const isAdminView = route === 'admin';
  const warriorLabel = getProfileDisplayLabel(activeProfile);

  return (
    <GameProvider
      engine={engineInstance}
      profile={activeProfile}
      allProfiles={allProfiles.length > 0 ? allProfiles : [activeProfile]}
      storageStatus={storageStatus}
      onProfileSynced={setActiveProfile}
    >
      <div
        className={`min-h-screen flex flex-col ${
          isAdminView ? 'bg-[#F4F7FB] text-slate-900' : 'bg-[#F5FAFF] text-[#101C3D]'
        }`}
      >
      <Header
        activeRoute={route}
        onNavigate={handleNavigate}
        onQuickStart={() => handleStartExam(nextUncompletedExamId, 'exam')}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
        onOpenToc={() => {
          soundEngine.playClick();
          setTocDrawerOpen(true);
        }}
        totalStars={progress.totalStars}
        wrongCount={wrongCount}
        warriorAvatarId={activeProfile.avatarId}
        warriorLabel={warriorLabel}
        warriorLevel={activeProfile.level}
        muted={muted}
        onToggleMute={handleToggleMute}
        isOwner={ownerAuthorized}
      />

      {/* Slide-over Quick Map Drawer */}
      {tocDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#101C3D]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Mục lục nhanh bộ đề và chuyên đề"
          onClick={() => setTocDrawerOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white h-full shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 bg-[#101C3D] text-white flex items-center justify-between gap-2 shrink-0">
              <div>
                <p className="font-game-display text-sm font-extrabold">
                  Bản đồ nhanh — {bank.examSets.length} bộ đề
                </p>
                <p className="text-[11px] text-sky-200">
                  Chọn nhanh đề thi hoặc chuyên đề để bắt đầu
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTocDrawerOpen(false)}
                aria-label="Đóng mục lục"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <TableOfContentsSidebar
              examSets={bank.examSets}
              questions={bank.questions}
              progress={progress}
              savedSessions={savedSessions}
              selectedExamId={focusedExamId}
              selectedTopicId={focusedTopicId}
              onSelectExam={(id) => {
                soundEngine.playClick();
                setFocusedExamId(id);
                setFocusedTopicId(null);
                setRoute('exams');
                setTocDrawerOpen(false);
              }}
              onSelectTopic={(topicId) => {
                soundEngine.playClick();
                setFocusedTopicId(topicId);
                setFocusedExamId(null);
                setRoute('topics');
                setTocDrawerOpen(false);
              }}
              onStartClimbGame={() => handleStartClimbGame(false)}
              onOpenValley={() => handleNavigate('valley')}
              onOpenHall={() => handleNavigate('hall')}
              onOpenAdmin={() => handleNavigate('admin')}
              isOwner={ownerAuthorized}
              className="flex-1 overflow-hidden"
            />
          </div>
        </div>
      )}

      {/* Primary Main Workspace */}
      <main className="flex-1 min-w-0 w-full">
        {route === 'play' && session ? (
          <GameArena
            key={`${activeProfile.profileId}-${session.examId}-${session.mode}-${session.sessionId}`}
            title={session.title}
            subtitle={session.subtitle}
            examId={session.examId}
            mode={session.mode}
            durationMinutes={session.durationMinutes}
            questions={session.questions}
            initialState={session.initialState}
            onFinishAttempt={handleFinishAttempt}
            onSaveProgress={handleSaveSessionProgress}
            onClearSavedProgress={handleClearSavedSession}
            onRecordQuestionOutcomes={handleRecordQuestionOutcomes}
            onExit={() =>
              handleNavigate(
                session.examId === 'wrong-bank-review'
                  ? 'valley'
                  : session.examId.startsWith('topic-')
                    ? 'topics'
                    : 'exams'
              )
            }
            onNextExam={nextExamForSession}
            muted={muted}
            effectsEnabled={preferences.effectsEnabled}
            onToggleMute={handleToggleMute}
          />
        ) : route === 'profile' ? (
          <WarriorProfileHub
            initialTab={profileHubTab}
            activeProfile={activeProfile}
            allProfiles={allProfiles.length > 0 ? allProfiles : [activeProfile]}
            transactions={transactions}
            storageStatus={storageStatus}
            preferences={preferences}
            allQuestions={bank.questions}
            examSets={bank.examSets}
            onUpdateIdentity={handleUpdateIdentity}
            onSwitchProfile={handleSwitchProfile}
            onCreateProfile={handleCreateProfile}
            onDeleteProfile={handleDeleteProfile}
            onExportPassport={handleExportPassport}
            onInspectPassportFile={handleInspectPassportFile}
            onConfirmRestorePassport={handleConfirmRestorePassport}
            onRequestPersistentStorage={handleRequestPersistentStorage}
            onRefreshStorageEstimate={refreshStorageEstimate}
            onUpdatePreferences={handleUpdatePreferences}
          />
        ) : route === 'admin' ? (
          <div className="max-w-[1440px] mx-auto">
            <AdminAccessGate
              user={authUser}
              authLoading={authLoading}
              isOwner={ownerAuthorized}
              cloudSyncing={cloudSyncing}
              cloudNotice={cloudNotice}
              onBackHome={() => handleNavigate('home')}
            >
              <AdminPanel
                examSets={bank.examSets}
                questions={bank.questions}
                simulations={simulations}
                onSaveQuestion={handleSaveQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onSaveExamSet={handleSaveExamSet}
                onDeleteExamSet={handleDeleteExamSet}
                onImportBank={handleImportBank}
                onResetDefault={handleResetDefault}
                onSaveSimulation={handleSaveSimulation}
                onBatchSaveSimulations={handleBatchSaveSimulations}
                onDeleteSimulation={handleDeleteSimulation}
              />
            </AdminAccessGate>
          </div>
        ) : (
          <>
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 space-y-4">
              <GameHUD
                variant={route === 'home' ? 'full' : 'compact'}
                showHomeButton={route !== 'home'}
                reducedMotion={reducedMotion}
                onOpenProfile={() => handleOpenProfileHub('profile')}
                onOpenPassport={() => handleOpenProfileHub('passport')}
                onGoHome={() => handleNavigate('home')}
              />
              {route === 'home' && (
                <WarriorWelcomeBanner
                  profile={activeProfile}
                  isFirstVisit={isFirstVisit}
                  showBackupReminder={backupReminder.shouldShow}
                  backupReminderReason={backupReminder.reasonLabel}
                  storageStatus={storageStatus}
                  hasResumeSession={Boolean(mostRecentSavedSession)}
                  onSelectIntroAvatar={handleSelectIntroAvatar}
                  onDismissIntro={handleDismissIntro}
                  onOpenProfileHub={handleOpenProfileHub}
                  onQuickBackupPassport={() => void handleExportPassport(activeProfile.profileId)}
                  onDismissBackupReminder={() =>
                    handleUpdatePreferences({
                      backupReminderDismissedAt: new Date().toISOString(),
                    })
                  }
                  onContinueJourney={() => {
                    if (mostRecentSavedSession) {
                      handleResumeSession(mostRecentSavedSession);
                    }
                  }}
                />
              )}
            </div>
            <HomeDashboard
              view={
                route === 'exams'
                  ? 'exams'
                  : route === 'topics'
                    ? 'topics'
                    : route === 'valley'
                      ? 'valley'
                      : route === 'hall'
                        ? 'hall'
                        : 'home'
              }
              examSets={bank.examSets}
              questions={bank.questions}
              progress={progress}
              savedSessions={savedSessions}
              focusedExamId={focusedExamId}
              focusedTopicId={focusedTopicId}
              onNavigate={handleNavigate}
              onStartExam={handleStartExam}
              onStartTopic={handleStartTopic}
              onStartClimbGame={handleStartClimbGame}
              onResumeSession={handleResumeSession}
              onDiscardSession={handleDiscardSessionKey}
              onStartWrongBankPractice={handleStartWrongBankPractice}
              onRemoveWrongQuestion={handleRemoveWrongQuestion}
              onViewAllExams={() => {
                setFocusedExamId(null);
                setRoute('exams');
              }}
              onOpenToc={() => setTocDrawerOpen(true)}
            />
          </>
        )}
      </main>

      <footer
        className={`mt-auto border-t ${
          isAdminView
            ? 'border-slate-200 bg-white text-slate-500'
            : 'border-sky-200/80 bg-[#101C3D] text-slate-300'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
            <span className={`font-bold ${isAdminView ? 'text-slate-700' : 'text-white'}`}>
              MATH WARRIORS – Thế Giới Chiến Binh Toán Học
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Violympic Toán Lớp 4 ({bank.examSets.length} bộ đề · {bank.questions.length} câu hỏi)
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2">
            {!isAdminView && (
              <button
                type="button"
                onClick={() => handleUpdatePreferences({ reducedMotion: !reducedMotion })}
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#20D9F5]" />
                <span>
                  {reducedMotion ? 'Bật hiệu ứng chuyển động' : 'Giảm hiệu ứng chuyển động'}
                </span>
              </button>
            )}
            <span
              className={`font-bold ${isAdminView ? 'text-slate-700' : 'text-[#FFC83D]'}`}
            >
              Created by FB Sương Bạch
            </span>
          </div>
        </div>
      </footer>

      {!isAdminView && (
        <>
          <XPRewardToast reducedMotion={reducedMotion} />
          <LevelUpModal
            reducedMotion={reducedMotion}
            effectsEnabled={preferences.effectsEnabled}
            onOpenPassport={() => handleOpenProfileHub('passport')}
          />
        </>
      )}
    </div>
    </GameProvider>
  );
}
