import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  Flag,
  Lightbulb,
  Flame,
  Heart,
  Star,
  Clock,
  RotateCcw,
  Send,
  Home,
  Lock,
  Swords,
  Mountain,
  BookOpen,
  AlertTriangle,
} from 'lucide-react';
import {
  AnswerState,
  ExamAttemptRecord,
  GameMode,
  Question,
  SavedSessionState,
} from '../types/quiz';
import { MathText } from './MathText';
import { MathDiagram } from './MathDiagram';
import {
  checkQuestionAnswer,
  formatCorrectAnswerDisplay,
  shuffleQuestionsOptions,
} from '../utils/normalizeAnswer';
import { soundEngine } from '../utils/sound';
import { buildSessionKey, TOPICS } from '../data/defaultBank';
import {
  GAME_IMAGES,
  GameArtwork,
  MascotCompanion,
  TrophyCupSvg,
} from './GameAssets';
import { generateUuidV4 } from '../game/StorageIntegrityService';
import { QuestionOutcomeInput, useGameEngine } from '../game';
import { GameHUD } from './GameHUD';

interface GameArenaProps {
  title: string;
  subtitle: string;
  examId: string;
  mode: GameMode;
  durationMinutes: number;
  questions: Question[];
  initialState?: SavedSessionState;
  onFinishAttempt: (
    record: ExamAttemptRecord,
    bestStreakInRun: number,
    attemptEventId: string,
    answeredCount: number,
    contentTitle?: string
  ) => void;
  onSaveProgress?: (state: SavedSessionState) => void;
  onClearSavedProgress?: (examId: string, mode: GameMode) => void;
  onRecordQuestionOutcomes?: (
    outcomes: QuestionOutcomeInput[],
    eventId: string,
    meta: { attemptId: string; contentId: string; contentTitle?: string; learningMode: GameMode }
  ) => void;
  onExit: () => void;
  onNextExam?: () => void;
  muted?: boolean;
  effectsEnabled?: boolean;
  onToggleMute?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

const PRAISE_MESSAGES = [
  'Chính xác! Tuyệt vời, Chiến binh!',
  'Con đã vượt qua thử thách! Tiếp tục phát huy nhé!',
  'Xuất sắc! Tư duy Toán học thật sắc bén!',
  'Chuẩn không cần chỉnh! Bước tiến tuyệt vời!',
];

const ENCOURAGE_MESSAGES = [
  'Chưa chính xác, nhưng mỗi lần thử là một cơ hội học hỏi! Con xem hướng dẫn giải bên dưới nhé.',
  'Cố lên Chiến binh! Đọc kỹ từng bước giải bên dưới để lần sau làm đúng ngay nhé!',
];

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function isQuestionAnswered(q: Question, st?: AnswerState): boolean {
  if (!st) return false;
  if (q.type === 'dual-fill') {
    return Boolean(st.dualValue?.[0]?.trim() && st.dualValue?.[1]?.trim());
  }
  return Boolean(st.value.trim());
}

export const GameArena: React.FC<GameArenaProps> = ({
  title,
  subtitle,
  examId,
  mode,
  durationMinutes,
  questions: sourceQuestions,
  initialState,
  onFinishAttempt,
  onSaveProgress,
  onClearSavedProgress,
  onRecordQuestionOutcomes,
  onExit,
  onNextExam,
  muted: externalMuted,
  effectsEnabled = true,
  onToggleMute: externalToggleMute,
}) => {
  const [questions, setQuestions] = useState<Question[]>(() =>
    initialState?.questions?.length
      ? initialState.questions
      : shuffleQuestionsOptions(sourceQuestions)
  );
  const [currentIndex, setCurrentIndex] = useState(() =>
    initialState ? Math.min(initialState.currentIndex, Math.max(0, initialState.questions.length - 1)) : 0
  );
  const [answers, setAnswers] = useState<Record<string, AnswerState>>(
    () => initialState?.answers ?? {}
  );
  const [flagged, setFlagged] = useState<Record<string, boolean>>(
    () => initialState?.flagged ?? {}
  );
  const [showHint, setShowHint] = useState(false);
  const [localMuted, setLocalMuted] = useState(() => soundEngine.isMuted());
  const [streak, setStreak] = useState(() => initialState?.streak ?? 0);
  const [bestStreakRun, setBestStreakRun] = useState(() => initialState?.bestStreakRun ?? 0);
  const [hearts, setHearts] = useState(() => initialState?.hearts ?? 3);
  const [shakeKey, setShakeKey] = useState(0);
  const [finished, setFinished] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>('all');
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);

  const muted = externalMuted ?? localMuted;

  // Timer: countdown in exam mode, elapsed count-up in practice/climb
  const initialLimit = durationMinutes * 60;
  const [elapsedSeconds, setElapsedSeconds] = useState(() => initialState?.elapsedSeconds ?? 0);
  const [remainingSeconds, setRemainingSeconds] = useState(
    () => initialState?.remainingSeconds ?? initialLimit
  );

  const singleInputRef = useRef<HTMLInputElement | null>(null);
  const dualInput1Ref = useRef<HTMLInputElement | null>(null);
  const dualInput2Ref = useRef<HTMLInputElement | null>(null);
  const engine = useGameEngine();
  const submittedRef = useRef(false);
  const attemptEventIdRef = useRef<string>(
    initialState?.attemptId || `attempt::${examId}::${mode}::${generateUuidV4()}`
  );

  // Section 14 Safe Level-Up Timing: defer Level-Up modal during active sessions, release on finish/exit
  useEffect(() => {
    engine?.setActiveSessionMode(finished ? null : mode);
    return () => {
      engine?.setActiveSessionMode(null);
    };
  }, [engine, finished, mode]);

  const currentQuestion = questions[currentIndex];
  const currentAns: AnswerState = answers[currentQuestion?.id] ?? {
    value: '',
    dualValue: ['', ''],
    checked: false,
    isCorrect: false,
  };

  const topicName = useMemo(() => {
    if (!currentQuestion) return '';
    return TOPICS.find((t) => t.id === currentQuestion.topic)?.shortName ?? '';
  }, [currentQuestion]);

  const elapsedSecondsRef = useRef(elapsedSeconds);
  elapsedSecondsRef.current = elapsedSeconds;
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const bestStreakRunRef = useRef(bestStreakRun);
  bestStreakRunRef.current = bestStreakRun;

  const finishSession = useCallback(
    (finalAnswers: Record<string, AnswerState>, finalBestStreak: number) => {
      if (submittedRef.current) return;
      submittedRef.current = true;

      let correctCount = 0;
      let answeredTotal = 0;
      const evaluated: Record<string, AnswerState> = { ...finalAnswers };

      const outcomes: QuestionOutcomeInput[] = [];

      questions.forEach((q) => {
        const st = evaluated[q.id] ?? {
          value: '',
          dualValue: ['', ''] as [string, string],
          checked: false,
          isCorrect: false,
        };
        const answered = isQuestionAnswered(q, st);
        if (answered) answeredTotal += 1;
        const ok = checkQuestionAnswer(q, st.value, st.dualValue);
        evaluated[q.id] = { ...st, checked: true, isCorrect: ok };
        if (ok) correctCount += 1;

        const userDisplay =
          q.type === 'dual-fill'
            ? st.dualValue?.some((v) => v.trim())
              ? `${st.dualValue[0]} ${q.dualLabels?.[0] ?? ''} ${st.dualValue[1]} ${q.dualLabels?.[1] ?? ''}`.trim()
              : ''
            : st.value.trim();

        // In practice/climb, already-checked answers were recorded live; record all exam questions (and any unchecked ones) on finish
        if (mode === 'exam' || (!st.checked && answered)) {
          outcomes.push({
            questionId: q.id,
            isCorrect: ok,
            userAnswer: userDisplay || undefined,
            topic: q.topic,
            answerRevealedInAttempt: false,
            gradingVerified: true,
          });
        }
      });

      setAnswers(evaluated);
      setFinished(true);
      setConfirmSubmit(false);
      onClearSavedProgress?.(examId, mode);
      if (outcomes.length > 0 && answeredTotal > 0) {
        onRecordQuestionOutcomes?.(outcomes, `${attemptEventIdRef.current}::outcomes`, {
          attemptId: attemptEventIdRef.current,
          contentId: examId,
          contentTitle: title,
          learningMode: mode,
        });
      }

      const totalCount = questions.length;
      const ratio = totalCount > 0 ? correctCount / totalCount : 0;
      // Preserved Violympic scoring: 10 points per question (30 questions = 300 điểm)
      const score = correctCount * 10;
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0;

      const prefersReduced =
        document.documentElement.getAttribute('data-reduced-motion') === 'true' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (ratio >= 0.7) {
        soundEngine.playVictory();
        if (effectsEnabled && !prefersReduced) {
          confetti({
            particleCount: 80,
            spread: 68,
            origin: { y: 0.6 },
          });
        }
      }

      onFinishAttempt(
        {
          examId,
          mode,
          correctCount,
          totalCount,
          score,
          stars,
          elapsedSeconds: elapsedSecondsRef.current,
          completedAt: new Date().toISOString(),
        },
        finalBestStreak,
        attemptEventIdRef.current,
        answeredTotal,
        title
      );
    },
    [
      effectsEnabled,
      examId,
      mode,
      onClearSavedProgress,
      onFinishAttempt,
      onRecordQuestionOutcomes,
      questions,
      title,
    ]
  );

  const finishSessionRef = useRef(finishSession);
  finishSessionRef.current = finishSession;

  // Timer tick (strictly isolated from answer clicks, React re-renders, and game effects)
  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      if (mode === 'exam') {
        setRemainingSeconds((r) => {
          if (r <= 11 && r > 1) {
            soundEngine.playTick();
          }
          if (r <= 1) {
            window.clearInterval(id);
            finishSessionRef.current(answersRef.current, bestStreakRunRef.current);
            return 0;
          }
          return r - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, mode]);

  // Auto-focus fill inputs when changing question & auto-open explanation once answered (Practice/Climb)
  useEffect(() => {
    setShowHint(mode !== 'exam' && currentAns.checked);
    if (finished || !currentQuestion) return;
    if (currentQuestion.type === 'fill' && !currentAns.checked) {
      window.setTimeout(() => singleInputRef.current?.focus(), 40);
    } else if (currentQuestion.type === 'dual-fill' && !currentAns.checked) {
      window.setTimeout(() => dualInput1Ref.current?.focus(), 40);
    }
  }, [currentIndex, finished, currentQuestion, currentAns.checked, mode]);

  const handleToggleMute = useCallback(() => {
    if (externalToggleMute) {
      externalToggleMute();
    } else {
      const nowMuted = soundEngine.toggleMute();
      setLocalMuted(nowMuted);
    }
  }, [externalToggleMute]);

  const submitCurrentAnswer = useCallback(
    (overrideVal?: string, overrideDual?: [string, string]) => {
      if (!currentQuestion || finished) return;
      const val = overrideVal ?? currentAns.value;
      const dual = overrideDual ?? currentAns.dualValue ?? ['', ''];

      if (mode === 'exam') {
        // Exam mode records selection without revealing correctness until final submit
        soundEngine.playClick();
        setAnswers((prev) => ({
          ...prev,
          [currentQuestion.id]: {
            value: val,
            dualValue: dual,
            checked: false,
            isCorrect: false,
          },
        }));
        return;
      }

      if (currentAns.checked) return;

      // Require non-empty input before checking
      if (currentQuestion.type === 'fill' && !val.trim()) return;
      if (currentQuestion.type === 'dual-fill' && (!dual[0].trim() || !dual[1].trim())) return;

      const isCorrect = checkQuestionAnswer(currentQuestion, val, dual);
      const nextAnswers: Record<string, AnswerState> = {
        ...answers,
        [currentQuestion.id]: {
          value: val,
          dualValue: dual,
          checked: true,
          isCorrect,
        },
      };
      setAnswers(nextAnswers);

      const userDisplay =
        currentQuestion.type === 'dual-fill'
          ? `${dual[0]} ${currentQuestion.dualLabels?.[0] ?? ''} ${dual[1]} ${currentQuestion.dualLabels?.[1] ?? ''}`.trim()
          : val.trim();
      onRecordQuestionOutcomes?.(
        [
          {
            questionId: currentQuestion.id,
            isCorrect,
            userAnswer: userDisplay || undefined,
            topic: currentQuestion.topic,
            answerRevealedInAttempt: false,
            gradingVerified: true,
          },
        ],
        `${attemptEventIdRef.current}::q::${currentQuestion.id}`,
        {
          attemptId: attemptEventIdRef.current,
          contentId: examId,
          contentTitle: title,
          learningMode: mode,
        }
      );

      if (isCorrect) {
        const nextStreak = streak + 1;
        const nextBest = Math.max(bestStreakRun, nextStreak);
        setStreak(nextStreak);
        setBestStreakRun(nextBest);
        soundEngine.playCorrect(nextStreak);

        const prefersReduced =
          document.documentElement.getAttribute('data-reduced-motion') === 'true' ||
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (effectsEnabled && !prefersReduced && (nextStreak === 5 || nextStreak === 10 || nextStreak === 15)) {
          confetti({
            particleCount: 40,
            spread: 52,
            origin: { y: 0.65 },
          });
        }
      } else {
        setStreak(0);
        setShakeKey((k) => k + 1);
        soundEngine.playWrong();
        if (mode === 'climb') {
          const nextHearts = hearts - 1;
          setHearts(nextHearts);
          if (nextHearts <= 0) {
            window.setTimeout(() => {
              finishSession(nextAnswers, bestStreakRun);
            }, 900);
          }
        }
      }
    },
    [
      answers,
      bestStreakRun,
      currentAns.checked,
      currentAns.dualValue,
      currentAns.value,
      currentQuestion,
      effectsEnabled,
      examId,
      finishSession,
      finished,
      hearts,
      mode,
      onRecordQuestionOutcomes,
      streak,
      title,
    ]
  );

  const goNext = useCallback(() => {
    if (finished) return;
    if (currentIndex < questions.length - 1) {
      soundEngine.playClick();
      setCurrentIndex((i) => i + 1);
    } else if (mode !== 'exam') {
      finishSession(answers, bestStreakRun);
    } else {
      setConfirmSubmit(true);
    }
  }, [answers, bestStreakRun, currentIndex, finishSession, finished, mode, questions.length]);

  const goPrev = useCallback(() => {
    if (finished || currentIndex <= 0) return;
    soundEngine.playClick();
    setCurrentIndex((i) => i - 1);
  }, [currentIndex, finished]);

  // Global keyboard controls (A-D / 1-4 for MCQ, Enter to check/advance, Arrows to navigate, H for hint, M for mute)
  useEffect(() => {
    if (finished || !currentQuestion) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (confirmSubmit) setConfirmSubmit(false);
        if (confirmRestart) setConfirmRestart(false);
        return;
      }

      if (confirmRestart) return;

      if (!isTyping && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (!isTyping && (e.key === 'h' || e.key === 'H') && mode !== 'exam' && currentAns.checked) {
        e.preventDefault();
        setShowHint((v) => !v);
        return;
      }

      if (e.key === 'ArrowRight' && (!isTyping || e.altKey)) {
        e.preventDefault();
        goNext();
        return;
      }

      if (e.key === 'ArrowLeft' && (!isTyping || e.altKey)) {
        e.preventDefault();
        goPrev();
        return;
      }

      if (e.key === 'Enter') {
        if (confirmSubmit) {
          e.preventDefault();
          finishSession(answers, bestStreakRun);
          return;
        }
        if (mode !== 'exam' && currentAns.checked) {
          e.preventDefault();
          goNext();
          return;
        }
        if (currentQuestion.type === 'fill') {
          e.preventDefault();
          if (mode === 'exam') {
            goNext();
          } else {
            submitCurrentAnswer();
          }
          return;
        }
        if (currentQuestion.type === 'dual-fill') {
          if (target === dualInput1Ref.current) {
            e.preventDefault();
            dualInput2Ref.current?.focus();
            return;
          }
          e.preventDefault();
          if (mode === 'exam') {
            goNext();
          } else {
            submitCurrentAnswer();
          }
          return;
        }
        if (currentQuestion.type === 'mcq' && mode === 'exam' && currentAns.value) {
          e.preventDefault();
          goNext();
          return;
        }
      }

      // MCQ letter/number hotkeys strictly matching displayed shuffled option order
      if (!isTyping && currentQuestion.type === 'mcq' && currentQuestion.options) {
        const keyUpper = e.key.toUpperCase();
        let optIndex = OPTION_LETTERS.indexOf(keyUpper);
        if (optIndex === -1 && ['1', '2', '3', '4'].includes(e.key)) {
          optIndex = Number(e.key) - 1;
        }
        if (optIndex >= 0 && optIndex < currentQuestion.options.length) {
          e.preventDefault();
          const letter = OPTION_LETTERS[optIndex];
          submitCurrentAnswer(letter);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    answers,
    bestStreakRun,
    confirmRestart,
    confirmSubmit,
    currentAns.checked,
    currentAns.value,
    currentQuestion,
    finishSession,
    finished,
    goNext,
    goPrev,
    handleToggleMute,
    mode,
    submitCurrentAnswer,
  ]);

  const handleRestart = () => {
    soundEngine.playClick();
    submittedRef.current = false;
    attemptEventIdRef.current = `attempt::${examId}::${mode}::${generateUuidV4()}`;
    onClearSavedProgress?.(examId, mode);
    setQuestions((prev) => shuffleQuestionsOptions(sourceQuestions, prev));
    setCurrentIndex(0);
    setAnswers({});
    setFlagged({});
    setShowHint(false);
    setStreak(0);
    setBestStreakRun(0);
    setHearts(3);
    setElapsedSeconds(0);
    setRemainingSeconds(initialLimit);
    setFinished(false);
    setConfirmSubmit(false);
    setConfirmRestart(false);
    setReviewFilter('all');
  };

  const answeredCount = useMemo(() => {
    return questions.filter((q) => isQuestionAnswered(q, answers[q.id])).length;
  }, [answers, questions]);

  const buildCurrentSnapshot = useCallback(
    (): SavedSessionState => ({
      sessionKey: buildSessionKey(examId, mode),
      attemptId: attemptEventIdRef.current,
      examId,
      title,
      subtitle,
      mode,
      durationMinutes,
      questions,
      currentIndex,
      answers,
      flagged,
      streak,
      bestStreakRun,
      hearts,
      elapsedSeconds,
      remainingSeconds,
      updatedAt: new Date().toISOString(),
    }),
    [
      answers,
      bestStreakRun,
      currentIndex,
      durationMinutes,
      elapsedSeconds,
      examId,
      flagged,
      hearts,
      mode,
      questions,
      remainingSeconds,
      streak,
      subtitle,
      title,
    ]
  );

  const snapshotRef = useRef<SavedSessionState | null>(null);
  const canPersistRef = useRef(false);

  useEffect(() => {
    const hasProgress = !finished && (answeredCount > 0 || currentIndex > 0 || elapsedSeconds >= 5);
    canPersistRef.current = hasProgress;
    snapshotRef.current = buildCurrentSnapshot();
  }, [answeredCount, buildCurrentSnapshot, currentIndex, elapsedSeconds, finished]);

  // Auto-save whenever answers, currentIndex, flagged, streak, or hearts change
  useEffect(() => {
    if (finished || !onSaveProgress) return;
    if (answeredCount > 0 || currentIndex > 0) {
      onSaveProgress(buildCurrentSnapshot());
    }
  }, [answers, answeredCount, buildCurrentSnapshot, currentIndex, finished, flagged, hearts, onSaveProgress, streak]);

  // Periodic timer save every 5 seconds while active
  useEffect(() => {
    if (finished || !onSaveProgress) return;
    if (elapsedSeconds > 0 && elapsedSeconds % 5 === 0 && (answeredCount > 0 || currentIndex > 0 || elapsedSeconds >= 5)) {
      onSaveProgress(buildCurrentSnapshot());
    }
  }, [answeredCount, buildCurrentSnapshot, currentIndex, elapsedSeconds, finished, onSaveProgress]);

  // Flush saved progress on page unload / tab close
  useEffect(() => {
    if (!onSaveProgress) return;
    const handleBeforeUnload = () => {
      if (canPersistRef.current && snapshotRef.current) {
        onSaveProgress(snapshotRef.current);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [onSaveProgress]);

  const handleSaveAndExit = () => {
    if (!finished && onSaveProgress && (answeredCount > 0 || currentIndex > 0 || elapsedSeconds >= 5)) {
      onSaveProgress(buildCurrentSnapshot());
    }
    onExit();
  };

  const correctSoFar = useMemo(() => {
    return Object.values(answers).filter((a) => a.checked && a.isCorrect).length;
  }, [answers]);

  if (!currentQuestion) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center">
        <p className="text-slate-600">Chưa có câu hỏi nào trong bộ đề này.</p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 btn-game btn-game-royal px-5 py-2.5 font-bold rounded-xl cursor-pointer"
        >
          Quay lại bản đồ
        </button>
      </div>
    );
  }

  // ===================== MISSION COMPLETED / VICTORY SUMMARY =====================
  if (finished) {
    const totalCount = questions.length;
    const correctTotal = questions.filter((q) => answers[q.id]?.isCorrect).length;
    const unansweredTotal = questions.filter((q) => !isQuestionAnswered(q, answers[q.id])).length;
    const wrongAnsweredTotal = Math.max(0, totalCount - correctTotal - unansweredTotal);
    const score = correctTotal * 10;
    const maxScore = totalCount * 10;
    const pct = totalCount > 0 ? Math.round((correctTotal / totalCount) * 100) : 0;
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;

    const completionStatusText =
      pct === 100
        ? 'Hoàn hảo tuyệt đối 100% · Chinh phục trọn vẹn!'
        : stars === 3
          ? 'Đạt 3 sao xuất sắc (≥ 90%)'
          : stars === 2
            ? 'Đạt 2 sao rất tốt (≥ 70%)'
            : stars === 1
              ? 'Hoàn thành lượt làm bài · Đạt 1 sao'
              : 'Hoàn thành lượt làm bài · Cần ôn thêm lời giải';

    const encouragement =
      stars === 3
        ? 'Xuất sắc quá, Chiến binh! Con đã làm chủ hoàn toàn thử thách Toán 4 này!'
        : stars === 2
          ? 'Rất tốt! Xem kỹ vài câu còn nhầm bên dưới để đạt trọn 3 sao ở lượt sau nhé!'
          : stars === 1
            ? 'Cố lên nhé! Đọc kỹ phần Hướng dẫn giải bên dưới rồi thử chinh phục lại nào!'
            : 'Đừng nản lòng! Mỗi lần xem kỹ lời giải là con lại mạnh hơn một bước!';

    // Prioritize wrong / unanswered questions at top of review for faster learning
    const sortedReviewQuestions = [...questions].sort((a, b) => {
      const aOk = Boolean(answers[a.id]?.isCorrect);
      const bOk = Boolean(answers[b.id]?.isCorrect);
      if (aOk !== bOk) return aOk ? 1 : -1;
      return (a.order || 0) - (b.order || 0);
    });

    const filteredReview = sortedReviewQuestions.filter((q) => {
      const ok = Boolean(answers[q.id]?.isCorrect);
      if (reviewFilter === 'wrong') return !ok;
      if (reviewFilter === 'correct') return ok;
      return true;
    });

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 animate-pop-in">
        <GameHUD variant="compact" />
        {/* Celebratory Mission Completed Card */}
        <section className="relative rounded-3xl overflow-hidden bg-world-sky text-white shadow-xl border border-[#20D9F5]/20">
          <div className="p-6 sm:p-8 lg:p-10 text-center">
            <div className="inline-flex items-center justify-center mb-2">
              <TrophyCupSvg className="w-16 h-16 sm:w-20 sm:h-20 animate-float-gentle" />
            </div>

            <p className="text-xs sm:text-sm font-bold tracking-wider text-[#20D9F5]">
              {title}
            </p>
            <h1 className="mt-1 font-game-display text-3xl sm:text-4xl font-extrabold text-white">
              Hoàn thành nhiệm vụ!
            </h1>
            <p className="mt-1.5 text-sm font-bold text-[#FFC83D]">{completionStatusText}</p>

            {/* 3 Achievement Stars */}
            <div
              className="mt-4 flex items-center justify-center gap-2.5"
              aria-label={`Đạt ${stars} trên 3 sao`}
            >
              {[0, 1, 2].map((i) => (
                <Star
                  key={i}
                  style={{ animationDelay: `${i * 90}ms` }}
                  className={`w-10 h-10 sm:w-12 sm:h-12 ${
                    i < stars
                      ? 'fill-[#FFC83D] text-[#FFC83D] animate-star-burst'
                      : 'text-white/20'
                  }`}
                />
              ))}
            </div>

            <div className="mt-5 max-w-xl mx-auto text-left">
              <MascotCompanion
                mood={stars >= 2 ? 'victory' : 'encourage'}
                message={encouragement}
                darkSurface
              />
            </div>

            {/* Real Metrics Grid */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-left">
              <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                <p className="text-xs text-slate-300">Điểm số</p>
                <p className="mt-1 text-xl font-extrabold text-[#FFC83D] font-mono tabular-nums">
                  {score}/{maxScore}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                <p className="text-xs text-slate-300">Câu đúng</p>
                <p className="mt-1 text-xl font-extrabold text-[#22C55E] font-mono tabular-nums">
                  {correctTotal}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                <p className="text-xs text-slate-300">Câu sai</p>
                <p className="mt-1 text-xl font-extrabold text-[#FF647C] font-mono tabular-nums">
                  {wrongAnsweredTotal}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                <p className="text-xs text-slate-300">Chưa trả lời</p>
                <p className="mt-1 text-xl font-extrabold text-slate-200 font-mono tabular-nums">
                  {unansweredTotal}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                <p className="text-xs text-slate-300">Chính xác</p>
                <p className="mt-1 text-xl font-extrabold text-[#20D9F5] font-mono tabular-nums">
                  {pct}%
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                <p className="text-xs text-slate-300">Thời gian</p>
                <p className="mt-1 text-xl font-extrabold text-white font-mono tabular-nums">
                  {formatTime(elapsedSeconds)}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="btn-game btn-game-gold inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-extrabold rounded-2xl whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Làm lại (đảo đáp án)
              </button>
              {onNextExam && (
                <button
                  type="button"
                  onClick={onNextExam}
                  className="btn-game btn-game-emerald inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-extrabold rounded-2xl whitespace-nowrap cursor-pointer"
                >
                  Đề tiếp theo
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onExit}
                className="btn-game btn-game-cloud inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-extrabold rounded-2xl whitespace-nowrap cursor-pointer"
              >
                <Home className="w-4 h-4" />
                Về bản đồ bộ đề
              </button>
            </div>
          </div>
        </section>

        {/* Detailed Answer Review (wrong questions prioritized on top) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-game-display text-xl sm:text-2xl font-extrabold text-[#101C3D]">
                Xem lại chi tiết đáp án &amp; hướng dẫn giải
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Các câu cần xem lại được ưu tiên xếp lên trên để con rút kinh nghiệm ngay.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1.5 bg-white border border-sky-200 rounded-2xl">
              {[
                { id: 'all' as const, label: `Tất cả (${totalCount})` },
                { id: 'wrong' as const, label: `Cần xem lại (${totalCount - correctTotal})` },
                { id: 'correct' as const, label: `Đã đúng (${correctTotal})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-3 py-1.5 min-h-[38px] text-xs sm:text-sm font-bold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                    reviewFilter === tab.id
                      ? 'bg-[#101C3D] text-white'
                      : 'text-slate-600 hover:text-[#101C3D]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3.5">
            {filteredReview.map((q, idx) => {
              const st = answers[q.id];
              const ok = Boolean(st?.isCorrect);
              const userDisplay =
                q.type === 'dual-fill'
                  ? st?.dualValue?.some((v) => v.trim())
                    ? `${st.dualValue[0]} ${q.dualLabels?.[0] ?? ''} ${st.dualValue[1]} ${q.dualLabels?.[1] ?? ''}`.trim()
                    : '(Chưa trả lời)'
                  : st?.value?.trim() || '(Chưa trả lời)';

              return (
                <article
                  key={q.id}
                  className={`bg-white rounded-3xl border-2 p-5 sm:p-6 space-y-3.5 ${
                    ok ? 'border-emerald-200' : 'border-[#FF647C]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-100">
                    <span className="font-game-display text-base font-extrabold text-[#101C3D] tabular-nums">
                      Câu {q.order || idx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold ${
                        ok ? 'text-[#15803D]' : 'text-[#E11D48]'
                      }`}
                    >
                      {ok ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Chính xác (+10 điểm)
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          Cần xem lại
                        </>
                      )}
                    </span>
                  </div>

                  <div className="text-base sm:text-lg text-[#101C3D] leading-relaxed">
                    <MathText text={q.prompt} />
                  </div>

                  {q.diagram && <MathDiagram diagram={q.diagram} showSolution={true} />}

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm sm:text-base pt-1">
                    <div>
                      <span className="text-slate-500">Con chọn: </span>
                      <span className={`font-bold ${ok ? 'text-[#15803D]' : 'text-[#E11D48]'}`}>
                        <MathText text={userDisplay} />
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Đáp án đúng: </span>
                      <span className="font-bold text-[#15803D]">
                        <MathText text={formatCorrectAnswerDisplay(q)} />
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F5FAFF] border border-sky-200/80 p-4 text-sm sm:text-base text-[#101C3D] leading-relaxed">
                    <p className="font-bold text-[#2563EB] mb-1">Hướng dẫn giải chi tiết:</p>
                    <MathText text={q.explanation} />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // ===================== ACTIVE GAME / LEGENDARY CHAMPIONS ARENA =====================
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const climberPct =
    mode === 'climb'
      ? Math.round((correctSoFar / questions.length) * 100)
      : Math.round((answeredCount / questions.length) * 100);
  const isTimeCritical = mode === 'exam' && remainingSeconds <= 180;

  const praiseText = PRAISE_MESSAGES[currentIndex % PRAISE_MESSAGES.length];
  const encourageText = ENCOURAGE_MESSAGES[currentIndex % ENCOURAGE_MESSAGES.length];

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5">
      <GameHUD variant="compact" suppressXpEffects={mode === 'exam'} />
      {/* Arena Game HUD Bar — Distinct Legendary Arena feel for Exam Mode */}
      <div className="relative rounded-3xl overflow-hidden bg-[#101C3D] text-white shadow-lg border border-[#20D9F5]/20">
        {(mode === 'exam' || mode === 'climb') && (
          <>
            <GameArtwork
              src={mode === 'exam' ? GAME_IMAGES.championsArena : GAME_IMAGES.summitMountain}
              alt={mode === 'exam' ? 'Đấu trường Huyền thoại' : 'Đỉnh Cao Trí Tuệ'}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-25 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#101C3D]/95 via-[#101C3D]/88 to-[#101C3D]/80 pointer-events-none"
            />
          </>
        )}

        <div className="relative z-10 px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleSaveAndExit}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] text-sm font-bold text-slate-100 bg-white/10 hover:bg-white/20 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{answeredCount > 0 || currentIndex > 0 ? 'Lưu & Thoát' : 'Thoát'}</span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold text-[#20D9F5]">
                {mode === 'exam' ? (
                  <>
                    <Swords className="w-3.5 h-3.5 text-[#FFC83D] shrink-0" />
                    <span className="text-[#FFC83D] truncate">LEGENDARY CHAMPIONS ARENA</span>
                  </>
                ) : mode === 'climb' ? (
                  <>
                    <Mountain className="w-3.5 h-3.5 text-[#FFC83D] shrink-0" />
                    <span className="text-[#FFC83D] truncate">LEO NÚI TRÍ TUỆ</span>
                  </>
                ) : (
                  <>
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">LUYỆN TẬP CHIẾN BINH</span>
                  </>
                )}
              </div>
              <h1 className="font-game-display text-base sm:text-lg font-extrabold text-white truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Climb hearts */}
            {mode === 'climb' && (
              <div
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15"
                aria-label={`Còn ${hearts} trái tim`}
              >
                {[0, 1, 2].map((i) => (
                  <Heart
                    key={i}
                    className={`w-5 h-5 ${
                      i < hearts ? 'fill-[#FF647C] text-[#FF647C]' : 'text-white/25'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Streak counter in practice & climb */}
            {mode !== 'exam' && (
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-sm font-extrabold text-[#FFC83D] font-mono tabular-nums"
                title="Chuỗi trả lời đúng liên tiếp"
              >
                <Flame
                  className={`w-4 h-4 ${
                    streak > 0 ? 'fill-[#FFC83D] text-[#FFC83D]' : 'text-white/35'
                  }`}
                />
                <span>{streak}</span>
              </div>
            )}

            {/* Score (practice/climb) OR Prominent Countdown Clock (exam) */}
            {mode !== 'exam' ? (
              <div className="px-3 py-1.5 rounded-xl bg-[#2563EB]/35 border border-[#20D9F5]/30 text-sm font-extrabold text-white font-mono tabular-nums">
                {correctSoFar * 10} điểm
              </div>
            ) : (
              <div
                role="timer"
                aria-live="off"
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-sm sm:text-base font-extrabold font-mono tabular-nums ${
                  isTimeCritical
                    ? 'bg-[#FF647C]/25 border-[#FF647C] text-[#FFE4E8]'
                    : 'bg-white/12 border-[#FFC83D]/40 text-[#FFC83D]'
                }`}
              >
                {isTimeCritical ? (
                  <AlertTriangle className="w-4 h-4 text-[#FF647C] shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 shrink-0" />
                )}
                <span>{formatTime(remainingSeconds)}</span>
                {isTimeCritical && (
                  <span className="hidden sm:inline text-xs font-sans font-bold text-[#FFE4E8]">
                    · Sắp hết giờ
                  </span>
                )}
              </div>
            )}

            {/* Restart from beginning (re-shuffles MCQ answers) */}
            <button
              type="button"
              onClick={() => {
                if (answeredCount === 0 && currentIndex === 0) {
                  handleRestart();
                } else {
                  setConfirmRestart(true);
                }
              }}
              aria-label="Làm lại từ đầu và đảo đáp án"
              title="Làm lại từ đầu (đảo đáp án mới)"
              className="inline-flex items-center gap-1.5 px-3 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#20D9F5]" />
              <span className="hidden sm:inline">Làm lại</span>
            </button>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Bật âm thanh (phím M)' : 'Tắt âm thanh (phím M)'}
              title="Bật/tắt âm thanh (phím M)"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-slate-300" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#20D9F5]" />
              )}
            </button>

            {/* Submit button in Exam mode */}
            {mode === 'exam' && (
              <button
                type="button"
                onClick={() => setConfirmSubmit(true)}
                className="btn-game btn-game-emerald inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-extrabold rounded-xl whitespace-nowrap cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Nộp bài</span>
              </button>
            )}
          </div>
        </div>

        {/* Gamified Track Progress Bar inside HUD */}
        <div className="relative z-10 px-4 sm:px-5 pb-3.5 pt-1 flex items-center gap-3">
          <span className="text-xs font-bold text-[#FFC83D] font-mono tabular-nums whitespace-nowrap">
            Câu {currentIndex + 1}/{questions.length}
          </span>
          <div className="relative flex-1 h-3 bg-white/15 rounded-full overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                mode === 'climb'
                  ? 'bg-gradient-to-r from-[#FFC83D] to-[#22C55E]'
                  : mode === 'exam'
                    ? 'bg-gradient-to-r from-[#20D9F5] to-[#FFC83D]'
                    : 'bg-gradient-to-r from-[#20D9F5] to-[#2563EB]'
              }`}
              style={{ width: `${Math.max(4, mode === 'climb' ? climberPct : progressPct)}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-slate-200 font-mono tabular-nums whitespace-nowrap">
            Đã làm {answeredCount}/{questions.length}
          </span>
        </div>
      </div>

      {/* Main Split Stage: Clean Distraction-Free Question Card (left) + Quest Navigator (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Focused High-Contrast Question Card (White canvas, crisp typography, zero clutter) */}
        <div
          key={`${currentQuestion.id}-${shakeKey}`}
          className={`lg:col-span-8 bg-white border-2 border-sky-200/90 rounded-3xl p-5 sm:p-8 shadow-sm space-y-6 ${
            shakeKey > 0 && currentAns.checked && !currentAns.isCorrect ? 'animate-gentle-shake' : ''
          }`}
        >
          {/* Question Header Metadata (unboxed text, zero pills) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-500">
              <span className="font-game-display font-extrabold text-[#2563EB] text-base tabular-nums">
                Câu {currentIndex + 1}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-700">
                {currentQuestion.type === 'mcq'
                  ? 'Trắc nghiệm'
                  : currentQuestion.type === 'dual-fill'
                    ? 'Điền 2 ô số'
                    : 'Điền đáp số'}
              </span>
              {topicName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{topicName}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              {mode !== 'exam' && (
                <button
                  type="button"
                  disabled={!currentAns.checked}
                  onClick={() => setShowHint((v) => !v)}
                  title={
                    currentAns.checked
                      ? 'Mở hoặc ẩn hướng dẫn giải (phím H)'
                      : 'Chỉ có thể mở hướng dẫn giải sau khi trả lời câu hỏi'
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] text-xs font-bold rounded-xl transition-colors ${
                    !currentAns.checked
                      ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                      : showHint
                        ? 'bg-amber-100 text-amber-950 border border-amber-300 cursor-pointer'
                        : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 cursor-pointer'
                  }`}
                >
                  {currentAns.checked ? (
                    <Lightbulb className="w-3.5 h-3.5" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {currentAns.checked
                      ? showHint
                        ? 'Ẩn lời giải (H)'
                        : 'Xem lời giải (H)'
                      : 'Lời giải (Trả lời để mở)'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) => ({
                    ...prev,
                    [currentQuestion.id]: !prev[currentQuestion.id],
                  }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                  flagged[currentQuestion.id]
                    ? 'bg-rose-50 text-[#E11D48] border border-rose-200'
                    : 'text-slate-500 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{flagged[currentQuestion.id] ? 'Đã đánh dấu' : 'Đánh dấu'}</span>
              </button>
            </div>
          </div>

          {/* Crisp Fluid Question Prompt (20–26px optimal Grade 4 reading comfort) */}
          <div className="text-question-fluid font-semibold text-[#101C3D]">
            <MathText text={currentQuestion.prompt} />
          </div>

          {/* Mathematical Vector Diagram (if present) */}
          {currentQuestion.diagram && (
            <div className="py-1">
              <MathDiagram
                diagram={currentQuestion.diagram}
                showSolution={currentAns.checked && showHint}
              />
            </div>
          )}

          {/* ANSWER CONTROLS */}
          {currentQuestion.type === 'mcq' && currentQuestion.options && (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
              role="radiogroup"
              aria-label="Các phương án trả lời"
            >
              {currentQuestion.options.map((opt, idx) => {
                const letter = OPTION_LETTERS[idx];
                const isSelected = currentAns.value.toUpperCase() === letter;
                const isCorrectOpt = currentQuestion.correctAnswer.toUpperCase() === letter;

                let stateClasses =
                  'bg-[#F5FAFF] border-sky-200 hover:border-[#2563EB] hover:bg-blue-50/70 text-[#101C3D]';

                if (mode === 'exam') {
                  if (isSelected) {
                    stateClasses =
                      'bg-blue-50 border-[#2563EB] text-[#101C3D] ring-2 ring-[#2563EB]/25';
                  }
                } else if (currentAns.checked) {
                  if (isCorrectOpt) {
                    stateClasses =
                      'bg-emerald-50 border-[#22C55E] text-emerald-950 ring-2 ring-[#22C55E]/30';
                  } else if (isSelected && !isCorrectOpt) {
                    stateClasses =
                      'bg-rose-50 border-[#FF647C] text-rose-950 ring-2 ring-[#FF647C]/25';
                  } else {
                    stateClasses = 'bg-slate-50 border-slate-200 text-slate-400';
                  }
                }

                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={mode !== 'exam' && currentAns.checked}
                    onClick={() => submitCurrentAnswer(letter)}
                    className={`btn-game btn-game-answer min-h-[62px] w-full text-left px-4 py-3.5 rounded-2xl border-2 flex items-center gap-3.5 transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${stateClasses}`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-10 h-10 rounded-xl font-game-display text-base font-extrabold shrink-0 ${
                        mode !== 'exam' && currentAns.checked && isCorrectOpt
                          ? 'bg-[#22C55E] text-white'
                          : mode !== 'exam' && currentAns.checked && isSelected && !isCorrectOpt
                            ? 'bg-[#FF647C] text-white'
                            : isSelected
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-white border border-sky-200 text-[#101C3D]'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-answer-fluid font-semibold flex-1">
                      <MathText text={opt} />
                    </span>
                    {mode !== 'exam' && currentAns.checked && isCorrectOpt && (
                      <CheckCircle2 className="w-6 h-6 text-[#22C55E] shrink-0" />
                    )}
                    {mode !== 'exam' && currentAns.checked && isSelected && !isCorrectOpt && (
                      <XCircle className="w-6 h-6 text-[#FF647C] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* SINGLE FILL-IN-THE-BLANK */}
          {currentQuestion.type === 'fill' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (mode === 'exam' || currentAns.checked) {
                  goNext();
                } else {
                  submitCurrentAnswer();
                }
              }}
              className="space-y-3.5"
            >
              <div className="flex flex-wrap items-center gap-3">
                {currentQuestion.inputPrefix && (
                  <span className="text-base sm:text-lg font-bold text-[#101C3D]">
                    {currentQuestion.inputPrefix}
                  </span>
                )}

                <input
                  ref={singleInputRef}
                  type="text"
                  inputMode={
                    /^-?\d+$/.test(currentQuestion.correctAnswer.replace(/\s+/g, ''))
                      ? 'numeric'
                      : 'text'
                  }
                  disabled={mode !== 'exam' && currentAns.checked}
                  value={currentAns.value}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQuestion.id]: {
                        ...currentAns,
                        value: nextVal,
                      },
                    }));
                  }}
                  placeholder={
                    ['<', '>', '='].includes(currentQuestion.correctAnswer)
                      ? 'Nhập dấu >, < hoặc ='
                      : 'Nhập đáp số...'
                  }
                  aria-label="Ô nhập đáp số"
                  className="flex-1 min-w-[200px] max-w-xs px-4 py-3.5 text-xl font-mono font-bold tabular-nums bg-[#F5FAFF] text-[#101C3D] border-2 border-sky-300 focus:border-[#2563EB] focus:bg-white rounded-2xl outline-none transition-colors disabled:bg-slate-100"
                />

                {currentQuestion.inputSuffix && (
                  <span className="text-base sm:text-lg font-bold text-[#101C3D]">
                    {currentQuestion.inputSuffix}
                  </span>
                )}

                {mode !== 'exam' && !currentAns.checked && (
                  <button
                    type="submit"
                    disabled={!currentAns.value.trim()}
                    className="btn-game btn-game-royal px-5 py-3.5 disabled:opacity-40 font-extrabold text-sm sm:text-base rounded-2xl whitespace-nowrap cursor-pointer"
                  >
                    Kiểm tra (Enter)
                  </button>
                )}
              </div>

              {/* Quick comparison operator buttons when answer is <, >, = */}
              {['<', '>', '='].includes(currentQuestion.correctAnswer) && !currentAns.checked && (
                <div className="flex items-center gap-2.5 pt-1">
                  <span className="text-xs sm:text-sm font-semibold text-slate-600">
                    Chọn nhanh dấu:
                  </span>
                  {['>', '<', '='].map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => submitCurrentAnswer(sym)}
                      className="btn-game btn-game-cloud w-12 h-12 rounded-2xl font-mono text-xl font-extrabold text-[#101C3D] cursor-pointer"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              )}
            </form>
          )}

          {/* DUAL FILL-IN-THE-BLANK */}
          {currentQuestion.type === 'dual-fill' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (mode === 'exam' || currentAns.checked) {
                  goNext();
                } else {
                  submitCurrentAnswer();
                }
              }}
              className="flex flex-wrap items-center gap-3.5"
            >
              <div className="flex items-center gap-2">
                <input
                  ref={dualInput1Ref}
                  type="text"
                  inputMode="numeric"
                  disabled={mode !== 'exam' && currentAns.checked}
                  value={currentAns.dualValue?.[0] ?? ''}
                  onChange={(e) => {
                    const v1 = e.target.value;
                    const v2 = currentAns.dualValue?.[1] ?? '';
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQuestion.id]: {
                        ...currentAns,
                        value: `${v1},${v2}`,
                        dualValue: [v1, v2],
                      },
                    }));
                  }}
                  placeholder="Ô 1"
                  aria-label={currentQuestion.dualLabels?.[0] ?? 'Ô thứ nhất'}
                  className="w-28 sm:w-32 px-3.5 py-3.5 text-xl font-mono font-bold tabular-nums bg-[#F5FAFF] text-[#101C3D] border-2 border-sky-300 focus:border-[#2563EB] focus:bg-white rounded-2xl outline-none"
                />
                <span className="text-base sm:text-lg font-bold text-[#101C3D]">
                  {currentQuestion.dualLabels?.[0] ?? ''}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={dualInput2Ref}
                  type="text"
                  inputMode={
                    /^-?\d+$/.test((currentQuestion.dualAnswers?.[1] ?? '').trim())
                      ? 'numeric'
                      : 'text'
                  }
                  disabled={mode !== 'exam' && currentAns.checked}
                  value={currentAns.dualValue?.[1] ?? ''}
                  onChange={(e) => {
                    const v1 = currentAns.dualValue?.[0] ?? '';
                    const v2 = e.target.value;
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQuestion.id]: {
                        ...currentAns,
                        value: `${v1},${v2}`,
                        dualValue: [v1, v2],
                      },
                    }));
                  }}
                  placeholder="Ô 2"
                  aria-label={currentQuestion.dualLabels?.[1] ?? 'Ô thứ hai'}
                  className="w-28 sm:w-32 px-3.5 py-3.5 text-xl font-mono font-bold tabular-nums bg-[#F5FAFF] text-[#101C3D] border-2 border-sky-300 focus:border-[#2563EB] focus:bg-white rounded-2xl outline-none"
                />
                <span className="text-base sm:text-lg font-bold text-[#101C3D]">
                  {currentQuestion.dualLabels?.[1] ?? ''}
                </span>
              </div>

              {mode !== 'exam' && !currentAns.checked && (
                <button
                  type="submit"
                  disabled={!currentAns.dualValue?.[0]?.trim() || !currentAns.dualValue?.[1]?.trim()}
                  className="btn-game btn-game-royal px-5 py-3.5 disabled:opacity-40 font-extrabold text-sm sm:text-base rounded-2xl whitespace-nowrap cursor-pointer"
                >
                  Kiểm tra (Enter)
                </button>
              )}
            </form>
          )}

          {/* FEEDBACK & INSTANT EXPLANATION (Practice & Climb — opens automatically once answered) */}
          {mode !== 'exam' && currentAns.checked && (
            <div
              className={`rounded-2xl p-4 sm:p-5 border-2 animate-pop-in space-y-3.5 ${
                currentAns.isCorrect
                  ? 'bg-emerald-50/90 border-[#22C55E]'
                  : 'bg-rose-50/90 border-[#FF647C]'
              }`}
            >
              <div className="flex items-start gap-3">
                {currentAns.isCorrect ? (
                  <CheckCircle2 className="w-6 h-6 text-[#16A34A] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-[#E11D48] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={`font-game-display text-base sm:text-lg font-extrabold ${
                      currentAns.isCorrect ? 'text-emerald-950' : 'text-rose-950'
                    }`}
                  >
                    {currentAns.isCorrect
                      ? `${praiseText} (+10 điểm${streak >= 3 ? ` · Chuỗi ${streak} câu đúng!` : ''})`
                      : 'Chưa chính xác rồi!'}
                  </p>
                  {!currentAns.isCorrect && (
                    <p className="mt-1 text-sm sm:text-base text-rose-900">
                      Đáp án đúng là:{' '}
                      <strong className="text-[#15803D]">
                        <MathText text={formatCorrectAnswerDisplay(currentQuestion)} />
                      </strong>
                      . {encourageText}
                    </p>
                  )}
                </div>
              </div>

              {showHint && (
                <div className="pt-3.5 border-t border-slate-900/10 text-base text-[#101C3D] leading-relaxed animate-pop-in">
                  <p className="text-xs font-extrabold text-[#2563EB] mb-1">
                    Hướng dẫn giải chi tiết:
                  </p>
                  <MathText text={currentQuestion.explanation} />
                </div>
              )}
            </div>
          )}

          {/* Bottom Prev / Next Navigation Bar */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="btn-game btn-game-cloud inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-2xl disabled:opacity-40 font-extrabold text-sm sm:text-base whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Câu trước</span>
            </button>

            <button
              type="button"
              onClick={goNext}
              className="btn-game btn-game-royal inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-2xl font-extrabold text-sm sm:text-base whitespace-nowrap cursor-pointer"
            >
              <span>
                {currentIndex === questions.length - 1
                  ? mode === 'exam'
                    ? 'Nộp bài thi'
                    : 'Xem kết quả'
                  : 'Câu tiếp theo'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* RIGHT: Quest Progress Map Palette & Companion */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Mascot quick companion */}
          <div className="hidden lg:block">
            <MascotCompanion
              mood={
                mode !== 'exam' && currentAns.checked
                  ? currentAns.isCorrect
                    ? 'cheer'
                    : 'encourage'
                  : 'welcome'
              }
              message={
                mode === 'exam'
                  ? 'Con đang ở Đấu trường Thi thử! Bình tĩnh đọc kỹ đề, đánh dấu câu khó để quay lại kiểm tra nhé.'
                  : currentAns.checked
                    ? currentAns.isCorrect
                      ? 'Tuyệt đỉnh Chiến binh! Nhấn Enter hoặc Câu tiếp theo để tiến bước!'
                      : 'Không sao đâu! Đọc kỹ hướng dẫn giải rồi tiếp tục chinh phục câu sau nhé!'
                    : 'Đọc thật kỹ dữ kiện, đơn vị đo và dùng nháp trước khi chọn đáp án nhé!'
              }
            />
          </div>

          <div className="bg-white border-2 border-sky-200/80 rounded-3xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-game-display text-base font-extrabold text-[#101C3D]">
                Bản đồ câu hỏi
              </h2>
              <span className="text-xs font-bold text-[#2563EB] font-mono tabular-nums">
                {answeredCount}/{questions.length} đã làm
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const st = answers[q.id];
                const isCurrent = idx === currentIndex;
                const isFlagged = Boolean(flagged[q.id]);
                const hasAns = isQuestionAnswered(q, st);

                let btnClass = 'bg-[#F5FAFF] border-sky-200 text-[#101C3D] hover:border-[#2563EB]';
                if (mode !== 'exam' && st?.checked) {
                  btnClass = st.isCorrect
                    ? 'bg-emerald-100 border-[#22C55E] text-emerald-950 font-extrabold'
                    : 'bg-rose-100 border-[#FF647C] text-rose-950 font-extrabold';
                } else if (hasAns) {
                  btnClass = 'bg-blue-100 border-[#2563EB] text-[#101C3D] font-extrabold';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setCurrentIndex(idx);
                    }}
                    className={`relative h-11 rounded-xl border-2 text-xs sm:text-sm font-mono tabular-nums transition-colors cursor-pointer ${btnClass} ${
                      isCurrent ? 'ring-2 ring-[#FFC83D] ring-offset-1 font-extrabold' : ''
                    }`}
                  >
                    {idx + 1}
                    {isFlagged && (
                      <span
                        aria-label="Đã đánh dấu"
                        className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#FF647C] border-2 border-white"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
              <span>Xanh dương: Đã làm</span>
              {mode !== 'exam' && <span>Xanh lá: Đúng · Hồng đỏ: Sai</span>}
              <span>Chấm đỏ: Đánh dấu</span>
            </div>
          </div>

          {/* Concise keyboard shortcuts card */}
          <div className="bg-white border border-sky-200/80 rounded-2xl p-4 text-xs text-slate-600 space-y-2">
            <p className="font-game-display text-sm font-extrabold text-[#101C3D]">
              Phím tắt siêu tốc
            </p>
            <div className="grid grid-cols-2 gap-y-1.5 gap-x-2">
              <span>Chọn trắc nghiệm:</span>
              <span className="font-mono font-bold text-[#101C3D]">A, B, C, D / 1–4</span>
              <span>Kiểm tra / Tiếp:</span>
              <span className="font-mono font-bold text-[#101C3D]">Enter</span>
              <span>Chuyển câu:</span>
              <span className="font-mono font-bold text-[#101C3D]">← / →</span>
              <span>Âm thanh / Lời giải:</span>
              <span className="font-mono font-bold text-[#101C3D]">M / H</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Exam Submit Confirmation Modal */}
      {confirmSubmit && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-dialog-title"
          className="fixed inset-0 z-50 bg-[#101C3D]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border-2 border-sky-200 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-pop-in">
            <h2
              id="submit-dialog-title"
              className="font-game-display text-xl font-extrabold text-[#101C3D]"
            >
              Xác nhận nộp bài thi?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed tabular-nums">
              Con đã hoàn thành <strong className="text-[#101C3D]">{answeredCount}/{questions.length}</strong> câu hỏi.
              {answeredCount < questions.length &&
                ` Còn ${questions.length - answeredCount} câu chưa điền đáp án.`}
              {' '}Nhấn <strong>Nộp bài ngay</strong> để chấm điểm và mở toàn bộ hướng dẫn giải chi tiết.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="btn-game btn-game-cloud px-4 py-2.5 text-sm font-bold rounded-xl cursor-pointer"
              >
                Kiểm tra lại
              </button>
              <button
                type="button"
                onClick={() => finishSession(answers, bestStreakRun)}
                className="btn-game btn-game-emerald px-5 py-2.5 text-sm font-extrabold rounded-xl cursor-pointer"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restart Confirmation Modal */}
      {confirmRestart && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="restart-dialog-title"
          className="fixed inset-0 z-50 bg-[#101C3D]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border-2 border-sky-200 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-pop-in">
            <h2
              id="restart-dialog-title"
              className="font-game-display text-xl font-extrabold text-[#101C3D]"
            >
              Làm lại bài từ đầu?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Tiến độ lượt hiện tại sẽ được đặt lại về câu 1 và thứ tự các đáp án trắc nghiệm sẽ được đảo mới hoàn toàn.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmRestart(false)}
                className="btn-game btn-game-cloud px-4 py-2.5 text-sm font-bold rounded-xl cursor-pointer"
              >
                Tiếp tục làm
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="btn-game btn-game-royal px-5 py-2.5 text-sm font-extrabold rounded-xl cursor-pointer"
              >
                Bắt đầu lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
