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
  Trophy,
  Send,
  Home,
  Lock,
} from 'lucide-react';
import { ExamAttemptRecord, GameMode, Question } from '../types/quiz';
import { MathText } from './MathText';
import { MathDiagram } from './MathDiagram';
import {
  checkQuestionAnswer,
  formatCorrectAnswerDisplay,
  shuffleQuestionsOptions,
} from '../utils/normalizeAnswer';
import { soundEngine } from '../utils/sound';
import { TOPICS } from '../data/defaultBank';

interface GameArenaProps {
  title: string;
  subtitle: string;
  examId: string;
  mode: GameMode;
  durationMinutes: number;
  questions: Question[];
  onFinishAttempt: (record: ExamAttemptRecord, bestStreakInRun: number) => void;
  onExit: () => void;
  onNextExam?: () => void;
}

interface AnswerState {
  value: string;
  dualValue?: [string, string];
  checked: boolean;
  isCorrect: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const GameArena: React.FC<GameArenaProps> = ({
  title,
  subtitle,
  examId,
  mode,
  durationMinutes,
  questions: sourceQuestions,
  onFinishAttempt,
  onExit,
  onNextExam,
}) => {
  const [questions, setQuestions] = useState<Question[]>(() =>
    shuffleQuestionsOptions(sourceQuestions)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState(false);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [streak, setStreak] = useState(0);
  const [bestStreakRun, setBestStreakRun] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [shakeKey, setShakeKey] = useState(0);
  const [finished, setFinished] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>('all');
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);

  // Timer: countdown in exam mode, elapsed count-up in practice/climb
  const initialLimit = durationMinutes * 60;
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(initialLimit);

  const singleInputRef = useRef<HTMLInputElement | null>(null);
  const dualInput1Ref = useRef<HTMLInputElement | null>(null);
  const dualInput2Ref = useRef<HTMLInputElement | null>(null);
  const submittedRef = useRef(false);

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

  const finishSession = useCallback(
    (finalAnswers: Record<string, AnswerState>, finalBestStreak: number) => {
      if (submittedRef.current) return;
      submittedRef.current = true;

      let correctCount = 0;
      const evaluated: Record<string, AnswerState> = { ...finalAnswers };

      questions.forEach((q) => {
        const st = evaluated[q.id] ?? {
          value: '',
          dualValue: ['', ''] as [string, string],
          checked: false,
          isCorrect: false,
        };
        const ok = checkQuestionAnswer(q, st.value, st.dualValue);
        evaluated[q.id] = { ...st, checked: true, isCorrect: ok };
        if (ok) correctCount += 1;
      });

      setAnswers(evaluated);
      setFinished(true);
      setConfirmSubmit(false);

      const totalCount = questions.length;
      const ratio = totalCount > 0 ? correctCount / totalCount : 0;
      // Violympic 10 points per question (30 questions = 300 điểm)
      const score = correctCount * 10;
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0;

      if (ratio >= 0.7) {
        soundEngine.playVictory();
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
        });
      }

      onFinishAttempt(
        {
          examId,
          mode,
          correctCount,
          totalCount,
          score,
          stars,
          elapsedSeconds,
          completedAt: new Date().toISOString(),
        },
        finalBestStreak
      );
    },
    [elapsedSeconds, examId, mode, onFinishAttempt, questions]
  );

  // Timer tick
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
            finishSession(answers, bestStreakRun);
            return 0;
          }
          return r - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [answers, bestStreakRun, finishSession, finished, mode]);

  // Auto-focus fill inputs when changing question & auto-open explanation once answered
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
    const nowMuted = soundEngine.toggleMute();
    setMuted(nowMuted);
  }, []);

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

      if (isCorrect) {
        const nextStreak = streak + 1;
        const nextBest = Math.max(bestStreakRun, nextStreak);
        setStreak(nextStreak);
        setBestStreakRun(nextBest);
        soundEngine.playCorrect(nextStreak);

        if (nextStreak === 5 || nextStreak === 10 || nextStreak === 15) {
          confetti({
            particleCount: 45,
            spread: 55,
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
      finishSession,
      finished,
      hearts,
      mode,
      streak,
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
        if (confirmSubmit) {
          setConfirmSubmit(false);
        }
        if (confirmRestart) {
          setConfirmRestart(false);
        }
        return;
      }

      if (confirmRestart) {
        return;
      }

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

      // MCQ letter/number hotkeys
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
    return questions.filter((q) => {
      const a = answers[q.id];
      if (!a) return false;
      if (q.type === 'dual-fill') {
        return Boolean(a.dualValue?.[0]?.trim() && a.dualValue?.[1]?.trim());
      }
      return Boolean(a.value.trim());
    }).length;
  }, [answers, questions]);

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
          className="mt-4 px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl cursor-pointer"
        >
          Quay lại
        </button>
      </div>
    );
  }

  // ===================== VICTORY / RESULT SUMMARY =====================
  if (finished) {
    const totalCount = questions.length;
    const correctTotal = questions.filter((q) => answers[q.id]?.isCorrect).length;
    const score = correctTotal * 10;
    const maxScore = totalCount * 10;
    const pct = totalCount > 0 ? Math.round((correctTotal / totalCount) * 100) : 0;
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;

    const encouragement =
      stars === 3
        ? 'Xuất sắc! Em đã làm chủ hoàn toàn bộ đề Vòng 7 này!'
        : stars === 2
          ? 'Rất tốt! Xem lại vài câu còn nhầm để đạt điểm tuyệt đối 300 nhé!'
          : stars === 1
            ? 'Cố lên nhé! Đọc kỹ phần Hướng dẫn giải bên dưới rồi thử lại nào!'
            : 'Đừng nản lòng! Hãy xem từng lời giải mẫu để nắm chắc phương pháp nhé!';

    const filteredReview = questions.filter((q) => {
      const ok = Boolean(answers[q.id]?.isCorrect);
      if (reviewFilter === 'wrong') return !ok;
      if (reviewFilter === 'correct') return ok;
      return true;
    });

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-pop-in">
        {/* Victory Card */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 mb-3">
            <Trophy className="w-8 h-8" />
          </div>
          <p className="text-sm font-semibold text-blue-700">{title}</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
            Hoàn thành bài luyện thi!
          </h1>

          {/* 3 Stars */}
          <div className="mt-4 flex items-center justify-center gap-2" aria-label={`Đạt ${stars} trên 3 sao`}>
            {[0, 1, 2].map((i) => (
              <Star
                key={i}
                className={`w-9 h-9 ${
                  i < stars ? 'fill-amber-400 text-amber-500' : 'text-slate-200'
                }`}
              />
            ))}
          </div>

          <p className="mt-3 text-base text-slate-700 max-w-xl mx-auto">
            {encouragement}
          </p>

          {/* Metrics Row */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">Điểm Violympic</p>
              <p className="mt-1 text-2xl font-extrabold text-blue-700 font-mono tabular-nums">
                {score} / {maxScore}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">Số câu đúng</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700 font-mono tabular-nums">
                {correctTotal} / {totalCount}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">Tỉ lệ chính xác</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                {pct}%
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">Thời gian làm bài</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                {formatTime(elapsedSeconds)}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="btn-tactile inline-flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl border-b-4 border-blue-800 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Làm lại đề này
            </button>
            {onNextExam && (
              <button
                type="button"
                onClick={onNextExam}
                className="btn-tactile inline-flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl border-b-4 border-emerald-800 whitespace-nowrap cursor-pointer"
              >
                Chuyển sang đề tiếp theo
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="btn-tactile inline-flex items-center gap-2 px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm rounded-xl border-b-2 border-slate-300 whitespace-nowrap cursor-pointer"
            >
              <Home className="w-4 h-4" />
              Về mục lục
            </button>
          </div>
        </section>

        {/* Detailed Answer Review */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">
              Xem lại chi tiết đáp án và hướng dẫn giải
            </h2>

            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl">
              {[
                { id: 'all' as const, label: `Tất cả (${totalCount})` },
                { id: 'wrong' as const, label: `Cần xem lại (${totalCount - correctTotal})` },
                { id: 'correct' as const, label: `Đã đúng (${correctTotal})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    reviewFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredReview.map((q, idx) => {
              const st = answers[q.id];
              const ok = Boolean(st?.isCorrect);
              const userDisplay =
                q.type === 'dual-fill'
                  ? st?.dualValue?.some((v) => v.trim())
                    ? `${st.dualValue[0]} ${q.dualLabels?.[0] ?? ''} ${st.dualValue[1]} ${q.dualLabels?.[1] ?? ''}`.trim()
                    : '(Bỏ trống)'
                  : st?.value?.trim() || '(Bỏ trống)';

              return (
                <article
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      Câu {q.order || idx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                        ok ? 'text-emerald-700' : 'text-rose-700'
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
                          Chưa chính xác
                        </>
                      )}
                    </span>
                  </div>

                  <div className="text-base text-slate-900 leading-relaxed">
                    <MathText text={q.prompt} />
                  </div>

                  {q.diagram && <MathDiagram diagram={q.diagram} showSolution={true} />}

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm pt-1">
                    <div>
                      <span className="text-slate-500">Em chọn: </span>
                      <span className={`font-bold ${ok ? 'text-emerald-700' : 'text-rose-700'}`}>
                        <MathText text={userDisplay} />
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Đáp án đúng: </span>
                      <span className="font-bold text-emerald-700">
                        <MathText text={formatCorrectAnswerDisplay(q)} />
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 leading-relaxed">
                    <p className="font-bold text-slate-900 mb-1">Hướng dẫn giải:</p>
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

  // ===================== ACTIVE GAME / EXAM ARENA =====================
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const climberPct =
    mode === 'climb'
      ? Math.round((correctSoFar / questions.length) * 100)
      : Math.round((answeredCount / questions.length) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Compact Game HUD Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Thoát
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
              {title}
            </h1>
            <p className="text-xs text-slate-500 truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          {/* Climb hearts */}
          {mode === 'climb' && (
            <div className="flex items-center gap-1" aria-label={`Còn ${hearts} trái tim`}>
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`w-5 h-5 ${
                    i < hearts ? 'fill-rose-500 text-rose-600' : 'text-slate-200'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Streak counter in practice & climb */}
          {mode !== 'exam' && (
            <div className="flex items-center gap-1.5 text-sm font-bold text-amber-600 font-mono tabular-nums">
              <Flame className={`w-4 h-4 ${streak > 0 ? 'fill-amber-400 text-amber-600' : 'text-slate-300'}`} />
              <span>{streak}</span>
            </div>
          )}

          {/* Score / Progress */}
          {mode !== 'exam' ? (
            <div className="text-sm font-bold text-blue-700 font-mono tabular-nums">
              {correctSoFar * 10} điểm
            </div>
          ) : (
            <div
              className={`flex items-center gap-1.5 text-sm font-bold font-mono tabular-nums ${
                remainingSeconds <= 180 ? 'text-rose-600' : 'text-slate-800'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatTime(remainingSeconds)}</span>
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
            title="Làm lại từ đầu (đảo đáp án)"
            className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">Làm lại</span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Bật âm thanh (phím M)' : 'Tắt âm thanh (phím M)'}
            title="Bật/tắt âm thanh (phím M)"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-blue-600" />}
          </button>

          {/* Submit button in Exam mode */}
          {mode === 'exam' && (
            <button
              type="button"
              onClick={() => setConfirmSubmit(true)}
              className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-lg border-b-2 border-emerald-800 whitespace-nowrap cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Nộp bài
            </button>
          )}
        </div>
      </div>

      {/* Gamified Track Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-3">
        <span className="text-xs font-bold text-slate-600 font-mono tabular-nums whitespace-nowrap">
          Câu {currentIndex + 1}/{questions.length}
        </span>
        <div className="relative flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-transform duration-300 origin-left ${
              mode === 'climb' ? 'bg-amber-400' : 'bg-blue-600'
            }`}
            style={{ width: `${Math.max(4, mode === 'climb' ? climberPct : progressPct)}%` }}
          />
        </div>
        <span className="text-xs font-semibold text-slate-500 font-mono tabular-nums whitespace-nowrap">
          Đã trả lời {answeredCount}/{questions.length}
        </span>
      </div>

      {/* Main Split Stage: Question Card (left) + Navigator Palette (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Interactive Question Stage */}
        <div
          key={`${currentQuestion.id}-${shakeKey}`}
          className={`lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 space-y-6 ${
            shakeKey > 0 && currentAns.checked && !currentAns.isCorrect ? 'animate-gentle-shake' : ''
          }`}
        >
          {/* Question Header Metadata (unboxed text, zero pills) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500">
              <span className="font-bold text-blue-700 tabular-nums">
                Câu {currentIndex + 1}
              </span>
              <span aria-hidden="true">·</span>
              <span>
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
                      ? 'Mở hoặc ẩn gợi ý giải (phím H)'
                      : 'Chỉ có thể mở gợi ý giải sau khi trả lời câu hỏi'
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                    !currentAns.checked
                      ? 'bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed'
                      : showHint
                        ? 'bg-amber-100 text-amber-900 cursor-pointer'
                        : 'bg-amber-50 text-amber-800 hover:bg-amber-100 cursor-pointer'
                  }`}
                >
                  {currentAns.checked ? (
                    <Lightbulb className="w-3.5 h-3.5" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" />
                  )}
                  {currentAns.checked
                    ? showHint
                      ? 'Ẩn gợi ý giải (H)'
                      : 'Gợi ý giải (H)'
                    : 'Gợi ý giải (Trả lời để mở)'}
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
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  flagged[currentQuestion.id]
                    ? 'bg-rose-50 text-rose-700'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {flagged[currentQuestion.id] ? 'Đã đánh dấu' : 'Đánh dấu'}
              </button>
            </div>
          </div>

          {/* Prompt */}
          <div className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
            <MathText text={currentQuestion.prompt} />
          </div>

          {/* Mathematical Vector Diagram (if present) */}
          {currentQuestion.diagram && (
            <MathDiagram
              diagram={currentQuestion.diagram}
              showSolution={currentAns.checked && showHint}
            />
          )}

          {/* ANSWER CONTROLS */}
          {currentQuestion.type === 'mcq' && currentQuestion.options && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Các phương án trả lời">
              {currentQuestion.options.map((opt, idx) => {
                const letter = OPTION_LETTERS[idx];
                const isSelected = currentAns.value.toUpperCase() === letter;
                const isCorrectOpt = currentQuestion.correctAnswer.toUpperCase() === letter;

                let stateClasses =
                  'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-slate-900';

                if (mode === 'exam') {
                  if (isSelected) {
                    stateClasses = 'bg-blue-50 border-blue-600 text-blue-950 ring-2 ring-blue-200';
                  }
                } else if (currentAns.checked) {
                  if (isCorrectOpt) {
                    stateClasses = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-200';
                  } else if (isSelected && !isCorrectOpt) {
                    stateClasses = 'bg-rose-50 border-rose-500 text-rose-950';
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
                    className={`btn-tactile min-h-[56px] w-full text-left px-4 py-3.5 rounded-xl border-2 flex items-center gap-3.5 transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${stateClasses}`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-mono text-sm font-bold shrink-0 ${
                        mode !== 'exam' && currentAns.checked && isCorrectOpt
                          ? 'bg-emerald-600 text-white'
                          : mode !== 'exam' && currentAns.checked && isSelected && !isCorrectOpt
                            ? 'bg-rose-600 text-white'
                            : isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-base font-medium leading-snug flex-1">
                      <MathText text={opt} />
                    </span>
                    {mode !== 'exam' && currentAns.checked && isCorrectOpt && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}
                    {mode !== 'exam' && currentAns.checked && isSelected && !isCorrectOpt && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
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
                if (mode === 'exam') {
                  goNext();
                } else if (currentAns.checked) {
                  goNext();
                } else {
                  submitCurrentAnswer();
                }
              }}
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center gap-3">
                {currentQuestion.inputPrefix && (
                  <span className="text-base font-semibold text-slate-700">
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
                  className="flex-1 min-w-[180px] max-w-xs px-4 py-3 text-lg font-mono font-bold tabular-nums bg-slate-50 border-2 border-slate-300 focus:border-blue-600 focus:bg-white rounded-xl outline-none transition-colors disabled:bg-slate-100"
                />

                {currentQuestion.inputSuffix && (
                  <span className="text-base font-semibold text-slate-700">
                    {currentQuestion.inputSuffix}
                  </span>
                )}

                {mode !== 'exam' && !currentAns.checked && (
                  <button
                    type="submit"
                    disabled={!currentAns.value.trim()}
                    className="btn-tactile px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold text-sm rounded-xl border-b-4 border-blue-800 whitespace-nowrap cursor-pointer"
                  >
                    Kiểm tra (Enter)
                  </button>
                )}
              </div>

              {/* Quick comparison operator buttons when answer is <, >, = */}
              {['<', '>', '='].includes(currentQuestion.correctAnswer) && !currentAns.checked && (
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-xs text-slate-500">Chọn nhanh dấu:</span>
                  {['>', '<', '='].map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => submitCurrentAnswer(sym)}
                      className="btn-tactile w-11 h-11 rounded-xl bg-slate-100 hover:bg-blue-100 border border-slate-300 font-mono text-lg font-extrabold text-slate-900 cursor-pointer"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              )}
            </form>
          )}

          {/* DUAL FILL-IN-THE-BLANK (e.g. phút & giây, thế kỉ & năm) */}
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
              className="flex flex-wrap items-center gap-3"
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
                  className="w-28 px-3.5 py-3 text-lg font-mono font-bold tabular-nums bg-slate-50 border-2 border-slate-300 focus:border-blue-600 focus:bg-white rounded-xl outline-none"
                />
                <span className="text-base font-semibold text-slate-700">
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
                  className="w-28 px-3.5 py-3 text-lg font-mono font-bold tabular-nums bg-slate-50 border-2 border-slate-300 focus:border-blue-600 focus:bg-white rounded-xl outline-none"
                />
                <span className="text-base font-semibold text-slate-700">
                  {currentQuestion.dualLabels?.[1] ?? ''}
                </span>
              </div>

              {mode !== 'exam' && !currentAns.checked && (
                <button
                  type="submit"
                  disabled={!currentAns.dualValue?.[0]?.trim() || !currentAns.dualValue?.[1]?.trim()}
                  className="btn-tactile px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold text-sm rounded-xl border-b-4 border-blue-800 whitespace-nowrap cursor-pointer"
                >
                  Kiểm tra (Enter)
                </button>
              )}
            </form>
          )}

          {/* FEEDBACK & TEACHER EXPLANATION (Practice & Climb modes — explanation only unlocks after answering) */}
          {mode !== 'exam' && currentAns.checked && (
            <div
              className={`rounded-xl p-4 sm:p-5 border animate-pop-in ${
                currentAns.isCorrect
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                  {currentAns.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                      <span className="text-emerald-900">
                        Chính xác! +10 điểm {streak >= 3 ? `· Chuỗi ${streak} câu đúng liên tiếp!` : ''}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-700 shrink-0" />
                      <span className="text-rose-900">
                        Chưa đúng rồi! Đáp án đúng là:{' '}
                        <MathText text={formatCorrectAnswerDisplay(currentQuestion)} />
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-white/90 hover:bg-white border border-slate-200 text-amber-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                  {showHint ? 'Ẩn gợi ý giải (H)' : 'Mở gợi ý giải (H)'}
                </button>
              </div>

              {showHint && (
                <div className="mt-3 pt-3 border-t border-slate-900/10 text-sm sm:text-base text-slate-800 leading-relaxed animate-pop-in">
                  <p className="text-xs font-bold text-slate-600 mb-1">Hướng dẫn giải:</p>
                  <MathText text={currentQuestion.explanation} />
                </div>
              )}
            </div>
          )}

          {/* Bottom Prev / Next Bar */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 font-bold text-sm whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Câu trước
            </button>

            <button
              type="button"
              onClick={goNext}
              className="btn-tactile inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm border-b-2 border-blue-800 whitespace-nowrap cursor-pointer"
            >
              {currentIndex === questions.length - 1
                ? mode === 'exam'
                  ? 'Nộp bài thi'
                  : 'Xem kết quả'
                : 'Câu tiếp theo'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* RIGHT: Question Map Palette & Keyboard Shortcuts */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900">Bảng câu hỏi</h2>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {answeredCount}/{questions.length}
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const st = answers[q.id];
                const isCurrent = idx === currentIndex;
                const isFlagged = Boolean(flagged[q.id]);
                const hasAns =
                  q.type === 'dual-fill'
                    ? Boolean(st?.dualValue?.[0]?.trim() && st?.dualValue?.[1]?.trim())
                    : Boolean(st?.value?.trim());

                let btnClass = 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-400';
                if (mode !== 'exam' && st?.checked) {
                  btnClass = st.isCorrect
                    ? 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold'
                    : 'bg-rose-100 border-rose-400 text-rose-900 font-bold';
                } else if (hasAns) {
                  btnClass = 'bg-blue-100 border-blue-400 text-blue-900 font-bold';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setCurrentIndex(idx);
                    }}
                    className={`relative h-10 rounded-lg border text-xs font-mono tabular-nums transition-colors cursor-pointer ${btnClass} ${
                      isCurrent ? 'ring-2 ring-blue-600 ring-offset-1 font-extrabold' : ''
                    }`}
                  >
                    {idx + 1}
                    {isFlagged && (
                      <span
                        aria-label="Đã đánh dấu"
                        className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 border border-white"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
              <span>Xanh dương: Đã làm</span>
              {mode !== 'exam' && <span>Xanh lá: Đúng · Đỏ: Sai</span>}
              <span>Chấm đỏ: Đánh dấu</span>
            </div>
          </div>

          {/* Concise keyboard legend */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 text-xs text-slate-600 space-y-2">
            <p className="font-bold text-slate-900">Phím tắt nhanh</p>
            <div className="grid grid-cols-2 gap-y-1.5 gap-x-2">
              <span>Chọn đáp án:</span>
              <span className="font-mono font-bold text-slate-800">A, B, C, D / 1–4</span>
              <span>Kiểm tra / Tiếp:</span>
              <span className="font-mono font-bold text-slate-800">Enter</span>
              <span>Chuyển câu:</span>
              <span className="font-mono font-bold text-slate-800">← / →</span>
              <span>Âm thanh / Gợi ý:</span>
              <span className="font-mono font-bold text-slate-800">M / H</span>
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
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 animate-pop-in">
            <h2 id="submit-dialog-title" className="text-lg font-extrabold text-slate-900">
              Xác nhận nộp bài thi?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed tabular-nums">
              Em đã hoàn thành <strong>{answeredCount}/{questions.length}</strong> câu hỏi.
              {answeredCount < questions.length &&
                ` Còn ${questions.length - answeredCount} câu chưa điền đáp án.`}
              {' '}Nhấn <strong>Nộp bài ngay</strong> để hệ thống chấm điểm và mở lời giải chi tiết.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="px-4 py-2.5 text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Kiểm tra lại
              </button>
              <button
                type="button"
                onClick={() => finishSession(answers, bestStreakRun)}
                className="btn-tactile px-5 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl border-b-2 border-emerald-800 cursor-pointer"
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
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 animate-pop-in">
            <h2 id="restart-dialog-title" className="text-lg font-extrabold text-slate-900">
              Làm lại bài từ đầu?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tiến độ hiện tại sẽ được đặt lại về câu 1 và thứ tự các đáp án trắc nghiệm sẽ được đảo mới hoàn toàn.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmRestart(false)}
                className="px-4 py-2.5 text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Tiếp tục làm
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="btn-tactile px-5 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl border-b-2 border-blue-800 cursor-pointer"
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
