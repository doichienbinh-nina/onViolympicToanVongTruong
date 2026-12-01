import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ListTree, X } from 'lucide-react';
import {
  ExamAttemptRecord,
  ExamSet,
  GameMode,
  Question,
  StudentProgress,
  TopicId,
} from './types/quiz';
import {
  DEFAULT_EXAM_SETS,
  DEFAULT_QUESTIONS,
  loadQuestionBank,
  loadStudentProgress,
  resetQuestionBankToDefault,
  saveQuestionBank,
  saveStudentProgress,
  TOPICS,
} from './data/defaultBank';
import { ActiveRoute, Header } from './components/Header';
import { TableOfContentsSidebar } from './components/TableOfContentsSidebar';
import { HomeDashboard } from './components/HomeDashboard';
import { GameArena } from './components/GameArena';
import { AdminPanel } from './components/AdminPanel';
import { AdminAccessGate } from './components/AdminAccessGate';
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

interface ActiveSession {
  sessionId: number;
  examId: string;
  title: string;
  subtitle: string;
  mode: GameMode;
  durationMinutes: number;
  questions: Question[];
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
  const [progress, setProgress] = useState<StudentProgress>(() => loadStudentProgress());

  const [route, setRoute] = useState<ActiveRoute>('home');
  const [focusedExamId, setFocusedExamId] = useState<string | null>(null);
  const [focusedTopicId, setFocusedTopicId] = useState<TopicId | null>(null);
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);

  const ownerAuthorized = isAppOwner(authUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    loadCloudQuestionBank()
      .then((cloudBank) => {
        if (!active || !cloudBank) return;
        setBank(cloudBank);
        saveQuestionBank(cloudBank);
      })
      .catch((err) => {
        console.error('Could not load cloud question bank, using local default:', err);
      });
    return () => {
      active = false;
    };
  }, []);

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartExam = (examId: string, mode: GameMode) => {
    soundEngine.playClick();
    const exam = bank.examSets.find((e) => e.id === examId) ?? bank.examSets[0];
    if (!exam) return;
    const examQuestions = bank.questions
      .filter((q) => q.examId === exam.id)
      .sort((a, b) => a.order - b.order);

    setSession({
      sessionId: Date.now(),
      examId: exam.id,
      title: exam.code,
      subtitle:
        mode === 'exam'
          ? `Thi thử bấm giờ ${exam.durationMinutes} phút · ${exam.round}`
          : `Chế độ luyện tập từng câu · ${exam.round}`,
      mode,
      durationMinutes: exam.durationMinutes,
      questions: examQuestions,
    });
    setRoute('play');
    setMobileTocOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTopic = (topicId: TopicId) => {
    soundEngine.playClick();
    const topic = TOPICS.find((t) => t.id === topicId);
    const topicQuestions = shuffleArray(
      bank.questions.filter((q) => q.topic === topicId)
    ).slice(0, 25);
    setSession({
      sessionId: Date.now(),
      examId: `topic-${topicId}`,
      title: `Chuyên đề: ${topic?.shortName ?? topicId}`,
      subtitle: `${topicQuestions.length} câu hỏi chọn lọc từ ${bank.examSets.length} bộ đề Violympic Toán 4`,
      mode: 'practice',
      durationMinutes: 25,
      questions: topicQuestions,
    });
    setRoute('play');
    setMobileTocOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartClimbGame = () => {
    soundEngine.playClick();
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
    setMobileTocOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishAttempt = useCallback(
    (record: ExamAttemptRecord, bestStreakInRun: number) => {
      setProgress((prev) => {
        const nextBestByExam = { ...prev.bestByExam };
        const isStandardExam = bank.examSets.some((e) => e.id === record.examId);
        if (isStandardExam) {
          const old = nextBestByExam[record.examId];
          nextBestByExam[record.examId] = {
            bestScore: Math.max(old?.bestScore ?? 0, record.score),
            bestCorrect: Math.max(old?.bestCorrect ?? 0, record.correctCount),
            totalCount: record.totalCount,
            stars: Math.max(old?.stars ?? 0, record.stars),
            attempts: (old?.attempts ?? 0) + 1,
          };
        }

        const totalStars = Object.values(nextBestByExam).reduce((sum, e) => sum + e.stars, 0);

        const nextProgress: StudentProgress = {
          totalStars,
          totalCorrect: prev.totalCorrect + record.correctCount,
          totalAttempted: prev.totalAttempted + record.totalCount,
          bestStreak: Math.max(prev.bestStreak, bestStreakInRun),
          bestByExam: nextBestByExam,
          recentHistory: [record, ...prev.recentHistory].slice(0, 20),
        };
        saveStudentProgress(nextProgress);
        return nextProgress;
      });
    },
    [bank.examSets]
  );

  // Owner-only Admin handlers (strictly gated by verified owner identity + Firestore rules)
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
      'Đã đồng bộ câu hỏi lên Cloud'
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

  const nextExamForSession = (() => {
    if (!session) return undefined;
    const idx = bank.examSets.findIndex((e) => e.id === session.examId);
    if (idx >= 0 && idx < bank.examSets.length - 1) {
      const nextExam = bank.examSets[idx + 1];
      return () => handleStartExam(nextExam.id, session.mode);
    }
    return undefined;
  })();

  const showSidebarLayout = route !== 'play';

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-slate-900">
      <Header
        activeRoute={route}
        onNavigate={handleNavigate}
        onQuickStart={() => handleStartExam(bank.examSets[0]?.id ?? 'de-1', 'exam')}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
        isOwner={ownerAuthorized}
      />

      {/* Mobile / Tablet Table-of-Contents trigger bar */}
      {showSidebarLayout && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMobileTocOpen(true)}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 py-1.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer"
          >
            <ListTree className="w-4 h-4 text-blue-600" />
            Mục lục {bank.examSets.length} bộ đề &amp; Chuyên đề
          </button>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {progress.totalStars} ★ · {bank.questions.length} câu
          </span>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex">
        {/* Desktop Persistent Hierarchical Table of Contents */}
        {showSidebarLayout && (
          <TableOfContentsSidebar
            examSets={bank.examSets}
            questions={bank.questions}
            progress={progress}
            selectedExamId={focusedExamId}
            selectedTopicId={focusedTopicId}
            onSelectExam={(id) => {
              soundEngine.playClick();
              setFocusedExamId(id);
              setFocusedTopicId(null);
              setRoute('exams');
            }}
            onSelectTopic={(topicId) => {
              soundEngine.playClick();
              setFocusedTopicId(topicId);
              setFocusedExamId(null);
              setRoute('topics');
            }}
            onStartClimbGame={handleStartClimbGame}
            onOpenAdmin={() => handleNavigate('admin')}
            isOwner={ownerAuthorized}
            className="hidden lg:flex w-72 shrink-0 sticky top-16 h-[calc(100vh-4rem)]"
          />
        )}

        {/* Mobile / Tablet Slide-over Table of Contents Drawer */}
        {mobileTocOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mục lục bộ đề"
            className="fixed inset-0 z-50 lg:hidden flex"
          >
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
              onClick={() => setMobileTocOpen(false)}
            />
            <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full flex flex-col shadow-xl">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
                <span className="text-sm font-extrabold text-slate-900">Mục lục ôn luyện</span>
                <button
                  type="button"
                  onClick={() => setMobileTocOpen(false)}
                  aria-label="Đóng mục lục"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <TableOfContentsSidebar
                examSets={bank.examSets}
                questions={bank.questions}
                progress={progress}
                selectedExamId={focusedExamId}
                selectedTopicId={focusedTopicId}
                onSelectExam={(id) => {
                  soundEngine.playClick();
                  setFocusedExamId(id);
                  setFocusedTopicId(null);
                  setRoute('exams');
                  setMobileTocOpen(false);
                }}
                onSelectTopic={(topicId) => {
                  soundEngine.playClick();
                  setFocusedTopicId(topicId);
                  setFocusedExamId(null);
                  setRoute('topics');
                  setMobileTocOpen(false);
                }}
                onStartClimbGame={handleStartClimbGame}
                onOpenAdmin={() => {
                  handleNavigate('admin');
                  setMobileTocOpen(false);
                }}
                isOwner={ownerAuthorized}
                className="flex-1 border-r-0 overflow-hidden"
              />
            </div>
          </div>
        )}

        {/* Primary Main Workspace */}
        <main className="flex-1 min-w-0">
          {route === 'play' && session ? (
            <GameArena
              key={`${session.examId}-${session.mode}-${session.sessionId}`}
              title={session.title}
              subtitle={session.subtitle}
              examId={session.examId}
              mode={session.mode}
              durationMinutes={session.durationMinutes}
              questions={session.questions}
              onFinishAttempt={handleFinishAttempt}
              onExit={() => handleNavigate('exams')}
              onNextExam={nextExamForSession}
            />
          ) : route === 'admin' ? (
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
                onSaveQuestion={handleSaveQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onSaveExamSet={handleSaveExamSet}
                onDeleteExamSet={handleDeleteExamSet}
                onImportBank={handleImportBank}
                onResetDefault={handleResetDefault}
              />
            </AdminAccessGate>
          ) : (
            <HomeDashboard
              view={route === 'exams' ? 'exams' : route === 'topics' ? 'topics' : 'home'}
              examSets={bank.examSets}
              questions={bank.questions}
              progress={progress}
              focusedExamId={focusedExamId}
              focusedTopicId={focusedTopicId}
              onStartExam={handleStartExam}
              onStartTopic={handleStartTopic}
              onStartClimbGame={handleStartClimbGame}
              onViewAllExams={() => {
                setFocusedExamId(null);
                setRoute('exams');
              }}
            />
          )}
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Violympic Toán Lớp 4 · Tuyển tập {bank.examSets.length} bộ đề Vòng 7, 95 Bài Tập 1 &amp; 20 Đề Hay (2026 – 2027)</span>
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <span>Hỗ trợ bàn phím A–D / 1–4 / Enter · Công thức KaTeX &amp; Hình vẽ Vector</span>
            <span className="font-semibold text-slate-700">Created by Fb Sương Bạch</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
