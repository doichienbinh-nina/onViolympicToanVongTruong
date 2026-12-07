import React, { useMemo, useState } from 'react';
import {
  Play,
  Timer,
  Mountain,
  Star,
  Keyboard,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Compass,
  Trophy,
  Swords,
  Sparkles,
  Clock,
  Flame,
  ListTree,
  CircleDashed,
  Award,
  Wrench,
  RotateCcw,
  Trash2,
  Check,
  PlayCircle,
} from 'lucide-react';
import {
  ExamSet,
  GameMode,
  Question,
  SavedSessionState,
  StudentProgress,
  TopicId,
} from '../types/quiz';
import { buildSessionKey, TOPICS } from '../data/defaultBank';
import { ActiveRoute } from './Header';
import { MathText } from './MathText';
import {
  GAME_IMAGES,
  GameArtwork,
  MascotCompanion,
  TOPIC_REALM_META,
  TopicEmblemSvg,
  TrophyCupSvg,
} from './GameAssets';

interface HomeDashboardProps {
  view: 'home' | 'exams' | 'topics' | 'valley' | 'hall';
  examSets: ExamSet[];
  questions: Question[];
  progress: StudentProgress;
  savedSessions: Record<string, SavedSessionState>;
  focusedExamId: string | null;
  focusedTopicId: TopicId | null;
  onNavigate: (route: ActiveRoute) => void;
  onStartExam: (examId: string, mode: GameMode, forceFresh?: boolean) => void;
  onStartTopic: (topicId: TopicId, forceFresh?: boolean) => void;
  onStartClimbGame: (forceFresh?: boolean) => void;
  onResumeSession: (saved: SavedSessionState) => void;
  onDiscardSession: (sessionKey: string) => void;
  onStartWrongBankPractice: (options?: {
    topicFilter?: TopicId;
    focusQuestionId?: string;
  }) => void;
  onRemoveWrongQuestion: (questionId: string) => void;
  onViewAllExams: () => void;
  onOpenToc: () => void;
}

const RANK_LADDER = [
  { minStars: 0, title: 'Nhà Thám Hiểm Toán 4' },
  { minStars: 5, title: 'Chiến Binh Tư Duy' },
  { minStars: 12, title: 'Kiện Tướng Violympic' },
  { minStars: 20, title: 'Trạng Nguyên Toán Học' },
];

function getStudentRank(stars: number): { title: string; nextAt: number; nextTitle: string | null } {
  if (stars >= 20) return { title: 'Trạng Nguyên Toán Học', nextAt: 20, nextTitle: null };
  if (stars >= 12) return { title: 'Kiện Tướng Violympic', nextAt: 20, nextTitle: 'Trạng Nguyên Toán Học' };
  if (stars >= 5) return { title: 'Chiến Binh Tư Duy', nextAt: 12, nextTitle: 'Kiện Tướng Violympic' };
  return { title: 'Nhà Thám Hiểm Toán 4', nextAt: 5, nextTitle: 'Chiến Binh Tư Duy' };
}

function formatExamShortTitle(exam: ExamSet): string {
  return (exam.title || exam.code).replace(/^Đề luyện thi số (\d+)\s*—.*$/, 'Đề số $1');
}

function formatDurationCompact(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatHistoryDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '–';
  }
}

function countAnsweredInSaved(saved: SavedSessionState): number {
  return saved.questions.filter((q) => {
    const st = saved.answers[q.id];
    if (!st) return false;
    if (q.type === 'dual-fill') {
      return Boolean(st.dualValue?.[0]?.trim() && st.dualValue?.[1]?.trim());
    }
    return Boolean(st.value?.trim());
  }).length;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  view,
  examSets,
  questions,
  progress,
  savedSessions,
  focusedExamId,
  focusedTopicId,
  onNavigate,
  onStartExam,
  onStartTopic,
  onStartClimbGame,
  onResumeSession,
  onDiscardSession,
  onStartWrongBankPractice,
  onRemoveWrongQuestion,
  onViewAllExams,
  onOpenToc,
}) => {
  const [examFilter, setExamFilter] = useState<
    'all' | 'in-progress' | 'unstarted' | 'attempted' | 'perfect'
  >('all');
  const [valleyTopicFilter, setValleyTopicFilter] = useState<'all' | TopicId>('all');

  const rank = getStudentRank(progress.totalStars);
  const maxPossibleStars = Math.max(1, examSets.length * 3);
  const starProgressPct = Math.min(100, Math.round((progress.totalStars / maxPossibleStars) * 100));
  const accuracy =
    progress.totalAttempted > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempted) * 100)
      : 0;
  const completedExamsCount = Object.keys(progress.bestByExam).length;
  const perfectExamsCount = Object.values(progress.bestByExam).filter((b) => b.stars >= 3).length;

  const activeSavedList = useMemo(() => {
    return Object.values(savedSessions).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [savedSessions]);

  const inProgressExamIds = useMemo(() => {
    const ids = new Set<string>();
    for (const s of activeSavedList) {
      ids.add(s.examId);
    }
    return ids;
  }, [activeSavedList]);

  const inProgressStandardExamsCount = useMemo(() => {
    return examSets.filter((e) => inProgressExamIds.has(e.id)).length;
  }, [examSets, inProgressExamIds]);

  const wrongBankMap = progress.wrongQuestionBank ?? {};

  const wrongQuestionsList = useMemo(() => {
    return questions
      .filter((q) => Boolean(wrongBankMap[q.id]))
      .sort((a, b) => {
        const ea = wrongBankMap[a.id];
        const eb = wrongBankMap[b.id];
        if ((eb?.wrongCount ?? 0) !== (ea?.wrongCount ?? 0)) {
          return (eb?.wrongCount ?? 0) - (ea?.wrongCount ?? 0);
        }
        return (
          new Date(eb?.lastWrongAt ?? 0).getTime() - new Date(ea?.lastWrongAt ?? 0).getTime()
        );
      });
  }, [questions, wrongBankMap]);

  const filteredWrongQuestions = useMemo(() => {
    if (valleyTopicFilter === 'all') return wrongQuestionsList;
    return wrongQuestionsList.filter((q) => q.topic === valleyTopicFilter);
  }, [valleyTopicFilter, wrongQuestionsList]);

  const wrongCountByTopic = useMemo(() => {
    const counts: Partial<Record<TopicId, number>> = {};
    for (const q of wrongQuestionsList) {
      counts[q.topic] = (counts[q.topic] ?? 0) + 1;
    }
    return counts;
  }, [wrongQuestionsList]);

  const nextRecommendedExam =
    examSets.find((e) => !progress.bestByExam[e.id]) ?? examSets[0];

  // Real topic attempt count computed strictly from saved recentHistory
  const topicAttemptsMap = useMemo(() => {
    const map: Record<string, { attempts: number; bestPct: number }> = {};
    for (const rec of progress.recentHistory) {
      if (rec.examId.startsWith('topic-')) {
        const tid = rec.examId.replace('topic-', '');
        const pct = rec.totalCount > 0 ? Math.round((rec.correctCount / rec.totalCount) * 100) : 0;
        const prev = map[tid];
        map[tid] = {
          attempts: (prev?.attempts ?? 0) + 1,
          bestPct: Math.max(prev?.bestPct ?? 0, pct),
        };
      }
    }
    return map;
  }, [progress.recentHistory]);

  const visibleExams = useMemo(() => {
    if (focusedExamId && view === 'exams') {
      return examSets.filter((e) => e.id === focusedExamId);
    }
    if (view !== 'exams') {
      return examSets.slice(0, 4);
    }
    return examSets.filter((exam) => {
      const best = progress.bestByExam[exam.id];
      const hasSaved = inProgressExamIds.has(exam.id);
      if (examFilter === 'in-progress') return hasSaved;
      if (examFilter === 'unstarted') return !best && !hasSaved;
      if (examFilter === 'attempted') return Boolean(best);
      if (examFilter === 'perfect') return Boolean(best && best.stars >= 3);
      return true;
    });
  }, [examFilter, examSets, focusedExamId, inProgressExamIds, progress.bestByExam, view]);

  const visibleTopics =
    focusedTopicId && view === 'topics'
      ? TOPICS.filter((t) => t.id === focusedTopicId)
      : TOPICS;

  const pi4HomeMessage =
    activeSavedList.length > 0
      ? `Con đang có ${activeSavedList.length} lượt làm bài dang dở đã được lưu an toàn. Bấm "Tiếp tục ngay" để chinh phục tiếp nhé!`
      : wrongQuestionsList.length > 0
        ? `Thung lũng Rèn luyện đang có ${wrongQuestionsList.length} câu cần sửa. Vào rèn lại để chinh phục trọn vẹn nhé!`
        : completedExamsCount === 0
          ? 'Chào Chiến binh! Chọn một Hòn đảo bên dưới để bắt đầu hành trình chinh phục Toán lớp 4 nhé!'
          : rank.nextTitle
            ? `Tuyệt lắm! Con đã đạt ${progress.totalStars} sao. Thêm ${Math.max(0, rank.nextAt - progress.totalStars)} sao nữa là lên danh hiệu ${rank.nextTitle}!`
            : `Xuất sắc! Con đã đạt danh hiệu cao nhất Trạng Nguyên Toán Học với ${progress.totalStars} sao!`;

  const climbSaved = savedSessions[buildSessionKey('climb-challenge', 'climb')];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-10">
      {/* =====================================================================
          VIEW 1: HOME — ĐẠI BẢN DOANH CHIẾN BINH TOÁN HỌC (WORLD MAP HUB)
         ===================================================================== */}
      {view === 'home' && (
        <>
          {/* Cinematic 3D Floating Islands Hero Panorama */}
          <section className="relative rounded-3xl overflow-hidden bg-world-sky text-white shadow-xl border border-[#20D9F5]/20">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-8 relative min-h-[340px] sm:min-h-[390px] p-6 sm:p-9 lg:p-10 flex flex-col justify-between overflow-hidden">
                <GameArtwork
                  src={GAME_IMAGES.worldHero}
                  alt="Thế giới những hòn đảo bay Math Warriors"
                  eager
                  className="absolute inset-0 w-full h-full object-cover object-center"
                  fallbackTitle="Thế Giới Chiến Binh Toán Học"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#101C3D]/95 via-[#101C3D]/78 to-[#101C3D]/35"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#101C3D]/90 via-transparent to-[#101C3D]/40"
                />

                <div className="relative z-10 max-w-2xl">
                  <p className="text-xs sm:text-sm font-bold tracking-wider text-[#20D9F5]">
                    MATH WARRIORS · THẾ GIỚI CHIẾN BINH TOÁN HỌC
                  </p>
                  <h1 className="mt-2 font-game-display text-hero-fluid font-extrabold tracking-tight text-white [text-wrap:balance]">
                    Đại bản doanh Chiến binh Toán học Lớp 4
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-slate-100 leading-relaxed max-w-xl">
                    Ôn luyện toàn bộ {questions.length} câu hỏi chuẩn có hình vẽ toán học trực quan,
                    công thức rõ ràng, hướng dẫn giải chi tiết và hỗ trợ trả lời nhanh bằng bàn phím.
                  </p>
                </div>

                <div className="relative z-10 mt-7 flex flex-wrap items-center gap-3">
                  {activeSavedList[0] ? (
                    <button
                      type="button"
                      onClick={() => onResumeSession(activeSavedList[0])}
                      className="btn-game btn-game-emerald inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-2xl text-sm sm:text-base font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <PlayCircle className="w-5 h-5 shrink-0" />
                      <span>Tiếp tục: {activeSavedList[0].title}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onStartExam(nextRecommendedExam?.id ?? 'de-1', 'practice')
                      }
                      className="btn-game btn-game-gold inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-2xl text-sm sm:text-base font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current shrink-0" />
                      <span>
                        Bắt đầu luyện {nextRecommendedExam ? formatExamShortTitle(nextRecommendedExam) : 'Đề số 1'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onStartExam(nextRecommendedExam?.id ?? 'de-1', 'exam')}
                    className="btn-game btn-game-royal inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm sm:text-base font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Swords className="w-4 h-4 shrink-0" />
                    <span>Vào Đấu trường thi thử</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenToc}
                    className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-2xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <ListTree className="w-4 h-4 text-[#20D9F5] shrink-0" />
                    <span>Mục lục {examSets.length} đề</span>
                  </button>
                </div>
              </div>

              {/* Right: Warrior Companion Panel */}
              <div className="lg:col-span-4 bg-[#101C3D] border-t lg:border-t-0 lg:border-l border-white/15 p-6 sm:p-7 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#FFC83D]">Hồ sơ Chiến binh</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('hall')}
                      className="text-xs font-semibold text-[#20D9F5] hover:underline cursor-pointer"
                    >
                      Đại sảnh Vinh danh →
                    </button>
                  </div>

                  <h2 className="mt-1.5 font-game-display text-2xl font-extrabold text-white tracking-tight">
                    {rank.title}
                  </h2>

                  <div className="mt-3 flex items-center justify-between text-xs text-slate-300 tabular-nums">
                    <span>Sao vinh quang đã đạt</span>
                    <span className="font-mono font-bold text-[#FFC83D]">
                      {progress.totalStars} / {maxPossibleStars} ★
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 w-full rounded-full bg-white/10 overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#20D9F5] via-[#FFC83D] to-[#22C55E] transition-all duration-300"
                      style={{ width: `${Math.max(4, starProgressPct)}%` }}
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-white/8 border border-white/10 px-3 py-2.5">
                      <span className="text-slate-300">Bộ đề đã luyện</span>
                      <p className="mt-0.5 font-mono text-base font-extrabold text-white tabular-nums">
                        {completedExamsCount}/{examSets.length}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/8 border border-white/10 px-3 py-2.5">
                      <span className="text-slate-300">Câu cần rèn lại</span>
                      <p className="mt-0.5 font-mono text-base font-extrabold text-[#20D9F5] tabular-nums">
                        {wrongQuestionsList.length} câu
                      </p>
                    </div>
                  </div>
                </div>

                <MascotCompanion
                  mood={completedExamsCount > 0 ? 'cheer' : 'welcome'}
                  message={pi4HomeMessage}
                  darkSurface
                />
              </div>
            </div>
          </section>

          {/* RESUME IN-PROGRESS SESSIONS STRIP (Shown only when real paused sessions exist) */}
          {activeSavedList.length > 0 && (
            <section
              aria-labelledby="resume-sessions-heading"
              className="bg-white border-2 border-[#20D9F5] rounded-3xl p-5 sm:p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-sky-100 text-[#0284C7] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h2
                      id="resume-sessions-heading"
                      className="font-game-display text-lg sm:text-xl font-extrabold text-[#101C3D]"
                    >
                      Hành trình đang dang dở ({activeSavedList.length})
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600">
                      Tiến độ, thời gian và thứ tự đáp án của lượt đang làm đã được tự động lưu.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {activeSavedList.map((saved) => {
                  const answered = countAnsweredInSaved(saved);
                  const total = saved.questions.length;
                  const modeLabel =
                    saved.mode === 'exam'
                      ? 'Thi thử bấm giờ'
                      : saved.mode === 'climb'
                        ? 'Leo Núi Trí Tuệ'
                        : 'Luyện tập';
                  return (
                    <div
                      key={saved.sessionKey}
                      className="rounded-2xl bg-[#F5FAFF] border border-sky-200 p-4 flex flex-col justify-between gap-3.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="font-bold text-[#0284C7]">{modeLabel}</span>
                          <span className="font-mono tabular-nums">
                            {formatHistoryDate(saved.updatedAt)}
                          </span>
                        </div>
                        <h3 className="mt-1 font-game-display text-base font-extrabold text-[#101C3D] truncate">
                          {saved.title}
                        </h3>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 font-mono tabular-nums">
                          <span>Đã làm {answered}/{total} câu</span>
                          <span aria-hidden="true">·</span>
                          <span>Câu {saved.currentIndex + 1}/{total}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {saved.mode === 'exam'
                              ? `Còn ${formatDurationCompact(saved.remainingSeconds)}`
                              : `Đã học ${formatDurationCompact(saved.elapsedSeconds)}`}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onResumeSession(saved)}
                          className="btn-game btn-game-emerald flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer"
                        >
                          <PlayCircle className="w-4 h-4 shrink-0" />
                          <span>Tiếp tục ngay</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDiscardSession(saved.sessionKey)}
                          aria-label={`Hủy lượt làm bài đang dở ${saved.title}`}
                          title="Hủy lượt làm dở này"
                          className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 text-slate-500 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Interactive World Map — 5 Floating Adventure Islands (Balanced 3 + 2 Bento Grid) */}
          <section aria-labelledby="world-map-heading" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#2563EB] tracking-wide">
                  Bản đồ Thế giới Phiêu lưu
                </p>
                <h2
                  id="world-map-heading"
                  className="mt-0.5 font-game-display text-section-fluid font-extrabold text-[#101C3D]"
                >
                  Chọn Hòn đảo để bắt đầu nhiệm vụ
                </h2>
              </div>
              <p className="text-sm text-slate-600">
                5 khu vực phiêu lưu gắn trực tiếp với các chế độ luyện thi và rèn luyện thực tế.
              </p>
            </div>

            {/* Row 1: 3 Primary Floating Islands */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Island 1: Hành trình Chinh phục (22 Bộ đề) */}
              <button
                type="button"
                onClick={() => onNavigate('exams')}
                className="island-card group text-left bg-white rounded-3xl border-2 border-sky-200/90 hover:border-[#2563EB] shadow-md hover:shadow-xl overflow-hidden flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#101C3D]">
                  <GameArtwork
                    src={GAME_IMAGES.adventureQuest}
                    alt="Hòn đảo Hành trình Chinh phục 22 bộ đề"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    fallbackTitle="Hành trình Chinh phục"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#101C3D]/85 via-[#101C3D]/35 to-transparent"
                  />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-bold text-white">
                    <span className="inline-flex items-center gap-1.5 text-[#FFC83D]">
                      <Compass className="w-4 h-4" />
                      Luyện theo Bộ đề
                    </span>
                    <span className="font-mono tabular-nums text-sky-100">
                      {completedExamsCount}/{examSets.length} đề
                    </span>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-game-display text-xl font-extrabold text-[#101C3D] group-hover:text-[#2563EB] transition-colors">
                      Hành trình Chinh phục
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      Khám phá {examSets.length} cổng bộ đề chuẩn với chế độ lưu tự động, Luyện tập và Thi thử.
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-extrabold text-[#2563EB]">
                    <span>Mở bản đồ bộ đề</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>

              {/* Island 2: Vương quốc Kiến thức (8 Chuyên đề) */}
              <button
                type="button"
                onClick={() => onNavigate('topics')}
                className="island-card group text-left bg-white rounded-3xl border-2 border-purple-200/90 hover:border-[#8B5CF6] shadow-md hover:shadow-xl overflow-hidden flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#101C3D]">
                  <GameArtwork
                    src={GAME_IMAGES.knowledgeAcademy}
                    alt="Học viện Vương quốc Kiến thức 8 chuyên đề"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    fallbackTitle="Vương quốc Kiến thức"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#101C3D]/85 via-[#101C3D]/35 to-transparent"
                  />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-bold text-white">
                    <span className="inline-flex items-center gap-1.5 text-[#20D9F5]">
                      <BookOpen className="w-4 h-4" />
                      Luyện theo Chuyên đề
                    </span>
                    <span className="font-mono tabular-nums text-purple-100">
                      {TOPICS.length} vùng đất
                    </span>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-game-display text-xl font-extrabold text-[#101C3D] group-hover:text-[#7C3AED] transition-colors">
                      Vương quốc Kiến thức
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      Rèn sâu từng mảng trọng tâm Toán 4: Số học, Phân số, Hình học, Đo lường, Tổng – Hiệu...
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-extrabold text-[#7C3AED]">
                    <span>Khám phá chuyên đề</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>

              {/* Island 3: Đấu trường Huyền thoại (Thi thử Violympic) */}
              <button
                type="button"
                onClick={() => onStartExam(nextRecommendedExam?.id ?? 'de-1', 'exam')}
                className="island-card group text-left bg-white rounded-3xl border-2 border-amber-200/90 hover:border-[#D97706] shadow-md hover:shadow-xl overflow-hidden flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#101C3D]">
                  <GameArtwork
                    src={GAME_IMAGES.championsArena}
                    alt="Đấu trường Huyền thoại thi thử Violympic"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    fallbackTitle="Đấu trường Huyền thoại"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#101C3D]/85 via-[#101C3D]/35 to-transparent"
                  />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-bold text-white">
                    <span className="inline-flex items-center gap-1.5 text-[#FFC83D]">
                      <Swords className="w-4 h-4" />
                      Thi thử bấm giờ
                    </span>
                    <span className="font-mono tabular-nums text-amber-100">
                      {nextRecommendedExam?.durationMinutes ?? 30} phút
                    </span>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-game-display text-xl font-extrabold text-[#101C3D] group-hover:text-[#B45309] transition-colors">
                      Đấu trường Huyền thoại
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      Thử sức bấm giờ nghiêm túc như phòng thi thật, đảo đáp án mới mỗi lượt, chấm điểm tự động.
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-extrabold text-[#B45309]">
                    <span>Thi thử {nextRecommendedExam ? formatExamShortTitle(nextRecommendedExam) : 'ngay'}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            </div>

            {/* Row 2: 2 Wide Featured Islands (Thung lũng Rèn luyện + Đỉnh Cao Trí Tuệ) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Island 4: Thung lũng Rèn luyện (Ngân hàng câu sai riêng) */}
              <button
                type="button"
                onClick={() => onNavigate('valley')}
                className="island-card group text-left bg-white rounded-3xl border-2 border-emerald-200 hover:border-[#22C55E] shadow-md hover:shadow-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22C55E]"
              >
                <div className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto overflow-hidden bg-[#101C3D]">
                  <GameArtwork
                    src={GAME_IMAGES.trainingValley}
                    alt="Hòn đảo Thung lũng Rèn luyện sửa câu sai"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    fallbackTitle="Thung lũng Rèn luyện"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#101C3D]/85 to-transparent"
                  />
                  <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#22C55E]">
                    <Wrench className="w-3.5 h-3.5" />
                    Ôn lại câu sai
                  </span>
                </div>
                <div className="sm:col-span-7 p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="text-[#15803D]">Ngân hàng câu sai cá nhân</span>
                      <span className="font-mono tabular-nums text-[#101C3D]">
                        {wrongQuestionsList.length} câu cần sửa
                      </span>
                    </div>
                    <h3 className="mt-1 font-game-display text-xl font-extrabold text-[#101C3D] group-hover:text-[#15803D] transition-colors">
                      Thung lũng Rèn luyện
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      Tự động gom mọi câu con từng làm nhầm để ôn sửa theo chuyên đề. Làm đúng lại là tự xóa khỏi danh sách!
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-extrabold text-[#15803D]">
                    <span>
                      {wrongQuestionsList.length > 0
                        ? `Vào sửa ${wrongQuestionsList.length} câu sai ngay`
                        : 'Mở Thung lũng Rèn luyện'}
                    </span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>

              {/* Island 5: Đỉnh Cao Trí Tuệ (Leo Núi 10 câu) */}
              <button
                type="button"
                onClick={() => onStartClimbGame(false)}
                className="island-card group text-left bg-white rounded-3xl border-2 border-cyan-200 hover:border-[#0284C7] shadow-md hover:shadow-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
              >
                <div className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto overflow-hidden bg-[#101C3D]">
                  <GameArtwork
                    src={GAME_IMAGES.summitMountain}
                    alt="Đỉnh núi pha lê Leo Núi Trí Tuệ"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    fallbackTitle="Đỉnh Cao Trí Tuệ"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#101C3D]/85 to-transparent"
                  />
                  <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#20D9F5]">
                    <Mountain className="w-3.5 h-3.5" />
                    Leo Núi Trí Tuệ
                  </span>
                </div>
                <div className="sm:col-span-7 p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="text-[#0369A1]">
                        {climbSaved ? 'Đang leo núi dở' : 'Thử thách 10 câu · 3 ♥'}
                      </span>
                      <span className="font-mono tabular-nums text-[#101C3D]">
                        Kỷ lục chuỗi: {progress.bestStreak}
                      </span>
                    </div>
                    <h3 className="mt-1 font-game-display text-xl font-extrabold text-[#101C3D] group-hover:text-[#0369A1] transition-colors">
                      Đỉnh Cao Trí Tuệ
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      Chinh phục 10 câu hỏi ngẫu nhiên từ toàn kho đề, bảo vệ 3 trái tim và lập kỷ lục combo!
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-extrabold text-[#0369A1]">
                    <span>{climbSaved ? 'Tiếp tục leo đỉnh ngay' : 'Bắt đầu leo đỉnh'}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            </div>
          </section>

          {/* Real-Data Hall of Fame Summary Strip */}
          <section
            aria-label="Thành tích thực tế của học sinh"
            className="bg-white border border-sky-200/80 rounded-3xl p-5 sm:p-6 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <TrophyCupSvg className="w-10 h-10 shrink-0" />
                <div>
                  <h2 className="font-game-display text-xl font-extrabold text-[#101C3D]">
                    Đại sảnh Vinh danh · Thành tích thật
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Toàn bộ số liệu được ghi nhận trực tiếp từ các lượt luyện tập và thi thử của con.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('hall')}
                className="btn-game btn-game-cloud inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <span>Xem lịch sử &amp; huy chương</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-[#F5FAFF] border border-sky-100 p-4">
                <p className="text-xs font-semibold text-slate-500">Kho câu hỏi chuẩn</p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#101C3D] font-mono tabular-nums">
                  {questions.length}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{examSets.length} bộ đề · {TOPICS.length} chuyên đề</p>
              </div>
              <div className="rounded-2xl bg-amber-50/70 border border-amber-200/70 p-4">
                <p className="text-xs font-semibold text-amber-800">Sao vinh quang</p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#B45309] font-mono tabular-nums">
                  {progress.totalStars} ★
                </p>
                <p className="mt-0.5 text-xs text-amber-800/80 tabular-nums">
                  {perfectExamsCount} bộ đề đạt tối đa 3 sao
                </p>
              </div>
              <div className="rounded-2xl bg-blue-50/70 border border-blue-200/70 p-4">
                <p className="text-xs font-semibold text-blue-800">Chuỗi đúng dài nhất</p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1D4ED8] font-mono tabular-nums">
                  {progress.bestStreak}
                </p>
                <p className="mt-0.5 text-xs text-blue-800/80">Câu trả lời đúng liên tiếp</p>
              </div>
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/70 p-4">
                <p className="text-xs font-semibold text-emerald-800">Tỉ lệ chính xác</p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#15803D] font-mono tabular-nums">
                  {accuracy}%
                </p>
                <p className="mt-0.5 text-xs text-emerald-800/80 tabular-nums">
                  {progress.totalCorrect}/{progress.totalAttempted} câu đã trả lời
                </p>
              </div>
            </div>
          </section>

          {/* Featured Quest Gates Preview */}
          <section aria-labelledby="quick-exams-heading" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="quick-exams-heading"
                  className="font-game-display text-section-fluid font-extrabold text-[#101C3D]"
                >
                  Cổng thử thách mở nhanh
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  Vào ngay các bộ đề đầu tiên hoặc mở toàn bộ Hành trình {examSets.length} bộ đề.
                </p>
              </div>
              <button
                type="button"
                onClick={onViewAllExams}
                className="btn-game btn-game-royal inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <span>Xem cả {examSets.length} bộ đề</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleExams.map((exam) => {
                const examQuestions = questions.filter((q) => q.examId === exam.id);
                const diagramCount = examQuestions.filter((q) => Boolean(q.diagram)).length;
                const best = progress.bestByExam[exam.id];

                return (
                  <ExamQuestCard
                    key={exam.id}
                    exam={exam}
                    questionCount={examQuestions.length}
                    diagramCount={diagramCount}
                    best={best}
                    savedPractice={savedSessions[buildSessionKey(exam.id, 'practice')]}
                    savedExam={savedSessions[buildSessionKey(exam.id, 'exam')]}
                    onStartExam={onStartExam}
                    onResumeSession={onResumeSession}
                  />
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* =====================================================================
          VIEW 2: EXAMS — HÀNH TRÌNH CHINH PHỤC (ADVENTURE QUEST MAP — 22 BỘ ĐỀ)
         ===================================================================== */}
      {view === 'exams' && (
        <section aria-labelledby="exams-heading" className="space-y-6">
          <div className="relative rounded-3xl overflow-hidden bg-[#101C3D] text-white shadow-lg">
            <GameArtwork
              src={GAME_IMAGES.adventureQuest}
              alt="Bản đồ Hành trình Chinh phục 22 bộ đề Violympic"
              eager
              className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
              fallbackTitle="Hành trình Chinh phục"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#101C3D]/95 via-[#101C3D]/80 to-[#101C3D]/45"
            />
            <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-wider text-[#FFC83D]">
                  HÀNH TRÌNH CHINH PHỤC · ADVENTURE QUEST MAP
                </p>
                <h1
                  id="exams-heading"
                  className="mt-1.5 font-game-display text-section-fluid font-extrabold text-white"
                >
                  {focusedExamId
                    ? visibleExams[0]
                      ? formatExamShortTitle(visibleExams[0])
                      : 'Chi tiết bộ đề'
                    : `Chinh phục ${examSets.length} Cổng Bộ Đề Violympic Toán 4`}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed">
                  Các lượt đang làm dở được tự động lưu. Con có thể bấm <strong>Tiếp tục</strong> bất cứ lúc nào hoặc chọn <strong>Luyện lại từ đầu</strong> để đảo đáp án mới.
                </p>
              </div>

              <div className="bg-white/10 border border-white/15 rounded-2xl p-4 min-w-[240px] shrink-0">
                <div className="flex items-center justify-between text-xs text-slate-200 tabular-nums">
                  <span>Tiến độ hành trình</span>
                  <span className="font-mono font-bold text-[#FFC83D]">
                    {completedExamsCount}/{examSets.length} đề
                  </span>
                </div>
                <div className="mt-2 h-2.5 bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#20D9F5] to-[#FFC83D] rounded-full"
                    style={{
                      width: `${Math.max(
                        4,
                        Math.round((completedExamsCount / Math.max(1, examSets.length)) * 100)
                      )}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-300 tabular-nums">
                  Đang luyện: <strong className="text-[#20D9F5]">{inProgressStandardExamsCount}</strong> · Đạt 3 sao:{' '}
                  <strong className="text-[#FFC83D]">{perfectExamsCount}</strong>
                </p>
              </div>
            </div>
          </div>

          {/* Interactive 4-Status Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {focusedExamId ? (
              <button
                type="button"
                onClick={onViewAllExams}
                className="btn-game btn-game-cloud inline-flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl cursor-pointer"
              >
                <span>Xem toàn bộ {examSets.length} bộ đề</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div
                role="tablist"
                aria-label="Lọc trạng thái bộ đề"
                className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-sky-200 rounded-2xl shadow-2xs"
              >
                {[
                  { id: 'all' as const, label: `Tất cả (${examSets.length})` },
                  { id: 'in-progress' as const, label: `Đang luyện (${inProgressStandardExamsCount})` },
                  {
                    id: 'unstarted' as const,
                    label: `Chưa luyện (${examSets.filter((e) => !progress.bestByExam[e.id] && !inProgressExamIds.has(e.id)).length})`,
                  },
                  { id: 'attempted' as const, label: `Đã luyện (${completedExamsCount})` },
                  { id: 'perfect' as const, label: `Đạt 3 sao (${perfectExamsCount})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={examFilter === tab.id}
                    onClick={() => setExamFilter(tab.id)}
                    className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      examFilter === tab.id
                        ? 'bg-[#101C3D] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#101C3D] hover:bg-sky-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => onStartClimbGame(false)}
              className="btn-game btn-game-gold inline-flex items-center gap-2 px-4 py-2 text-sm font-extrabold rounded-xl whitespace-nowrap cursor-pointer"
            >
              <Mountain className="w-4 h-4" />
              <span>{climbSaved ? 'Tiếp tục Leo Núi' : 'Chơi Leo Núi Trí Tuệ'}</span>
            </button>
          </div>

          {visibleExams.length === 0 ? (
            <div className="bg-white border border-sky-200 rounded-3xl p-8 text-center space-y-3">
              <p className="font-game-display text-xl font-bold text-[#101C3D]">
                Chưa có bộ đề nào trong nhóm lọc này
              </p>
              <p className="text-sm text-slate-600">
                Hãy chuyển về danh sách Tất cả để chọn một bộ đề và bắt đầu chinh phục sao nhé!
              </p>
              <button
                type="button"
                onClick={() => setExamFilter('all')}
                className="btn-game btn-game-royal px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
              >
                Xem tất cả {examSets.length} bộ đề
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {visibleExams.map((exam) => {
                const examQuestions = questions.filter((q) => q.examId === exam.id);
                const diagramCount = examQuestions.filter((q) => Boolean(q.diagram)).length;
                const best = progress.bestByExam[exam.id];

                return (
                  <ExamQuestCard
                    key={exam.id}
                    exam={exam}
                    questionCount={examQuestions.length}
                    diagramCount={diagramCount}
                    best={best}
                    savedPractice={savedSessions[buildSessionKey(exam.id, 'practice')]}
                    savedExam={savedSessions[buildSessionKey(exam.id, 'exam')]}
                    onStartExam={onStartExam}
                    onResumeSession={onResumeSession}
                  />
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          VIEW 3: TOPICS — VƯƠNG QUỐC KIẾN THỨC (KNOWLEDGE KINGDOM — 8 CHUYÊN ĐỀ)
         ===================================================================== */}
      {view === 'topics' && (
        <section aria-labelledby="topics-heading" className="space-y-6">
          <div className="relative rounded-3xl overflow-hidden bg-[#101C3D] text-white shadow-lg">
            <GameArtwork
              src={GAME_IMAGES.knowledgeAcademy}
              alt="Học viện Vương quốc Kiến thức"
              eager
              className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
              fallbackTitle="Vương quốc Kiến thức"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#101C3D]/95 via-[#101C3D]/80 to-[#101C3D]/45"
            />
            <div className="relative z-10 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8">
                <p className="text-xs font-bold tracking-wider text-[#20D9F5]">
                  VƯƠNG QUỐC KIẾN THỨC · BẢN ĐỒ {TOPICS.length} VÙNG ĐẤT TOÁN 4
                </p>
                <h1
                  id="topics-heading"
                  className="mt-1.5 font-game-display text-section-fluid font-extrabold text-white"
                >
                  Ôn luyện chuyên sâu theo Chuyên đề
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                  Tất cả {TOPICS.length} vùng kiến thức đều mở tự do và tự động lưu tiến độ giữa chừng để con quay lại luyện tiếp bất cứ khi nào.
                </p>
              </div>
              <div className="lg:col-span-4">
                <MascotCompanion
                  mood="welcome"
                  message="Con muốn luyện chắc mảng kiến thức nào trước? Các vùng chưa luyện được đánh dấu nổi bật để con dễ nhận ra!"
                  darkSurface
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleTopics.map((topic) => {
              const count = questions.filter((q) => q.topic === topic.id).length;
              const realm = TOPIC_REALM_META[topic.id];
              const stats = topicAttemptsMap[topic.id];
              const savedTopic = savedSessions[buildSessionKey(`topic-${topic.id}`, 'practice')];
              const savedAnswered = savedTopic ? countAnsweredInSaved(savedTopic) : 0;
              const isUnpracticed = !stats && !savedTopic;

              return (
                <article
                  key={topic.id}
                  className={`island-card bg-white rounded-3xl border-2 p-5 flex flex-col justify-between shadow-xs hover:shadow-lg ${
                    savedTopic
                      ? 'border-[#20D9F5]'
                      : isUnpracticed
                        ? 'border-sky-300'
                        : 'border-emerald-200'
                  } ${realm.borderHover}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <TopicEmblemSvg topicId={topic.id} className="w-12 h-12 shrink-0" />
                      <div className="text-right">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold ${
                            savedTopic
                              ? 'text-[#0284C7]'
                              : isUnpracticed
                                ? 'text-[#2563EB]'
                                : 'text-[#15803D]'
                          }`}
                        >
                          {savedTopic ? (
                            <>
                              <Clock className="w-3.5 h-3.5" />
                              Đang làm {savedAnswered}/{savedTopic.questions.length}
                            </>
                          ) : isUnpracticed ? (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              Mới · Chưa luyện
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Đã luyện {stats?.attempts} lượt
                            </>
                          )}
                        </span>
                        <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                          {count} câu hỏi
                        </p>
                      </div>
                    </div>

                    <p className={`mt-4 text-xs font-extrabold ${realm.badgeText}`}>
                      {realm.realmName}
                    </p>
                    <h3 className="mt-0.5 font-game-display text-lg font-extrabold text-[#101C3D] leading-snug">
                      {topic.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {topic.description}
                    </p>

                    {stats && (
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 tabular-nums">
                        <span>Độ chính xác cao nhất</span>
                        <span className="font-mono font-bold text-[#15803D]">
                          {stats.bestPct}%
                        </span>
                      </div>
                    )}
                  </div>

                  {savedTopic ? (
                    <div className="mt-5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onResumeSession(savedTopic)}
                        className="btn-game btn-game-emerald flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-extrabold rounded-2xl whitespace-nowrap cursor-pointer"
                      >
                        <PlayCircle className="w-4 h-4 shrink-0" />
                        <span>Tiếp tục</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartTopic(topic.id, true)}
                        title="Luyện lại lượt mới từ đầu"
                        className="btn-game btn-game-cloud inline-flex items-center justify-center px-3 py-2.5 text-xs font-bold rounded-2xl whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={count === 0}
                      onClick={() => onStartTopic(topic.id, true)}
                      className={`mt-5 w-full btn-game inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-extrabold rounded-2xl whitespace-nowrap cursor-pointer disabled:opacity-40 ${
                        isUnpracticed ? 'btn-game-royal' : 'btn-game-emerald'
                      }`}
                    >
                      <span>{isUnpracticed ? 'Khám phá ngay' : 'Luyện tiếp chuyên đề'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* =====================================================================
          VIEW 4: VALLEY — THUNG LŨNG RÈN LUYỆN (NGÂN HÀNG CÂU SAI RIÊNG)
         ===================================================================== */}
      {view === 'valley' && (
        <section aria-labelledby="valley-heading" className="space-y-6">
          <div className="relative rounded-3xl overflow-hidden bg-[#101C3D] text-white shadow-lg">
            <GameArtwork
              src={GAME_IMAGES.trainingValley}
              alt="Thung lũng Rèn luyện Toán học"
              eager
              className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
              fallbackTitle="Thung lũng Rèn luyện"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#101C3D]/95 via-[#101C3D]/82 to-[#101C3D]/45"
            />
            <div className="relative z-10 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8">
                <p className="text-xs font-bold tracking-wider text-[#22C55E]">
                  THUNG LŨNG RÈN LUYỆN · NGÂN HÀNG CÂU SAI CÁ NHÂN
                </p>
                <h1
                  id="valley-heading"
                  className="mt-1.5 font-game-display text-section-fluid font-extrabold text-white"
                >
                  Biến mọi câu làm nhầm thành điểm mạnh!
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                  Mỗi khi con trả lời chưa đúng trong bất kỳ bộ đề, chuyên đề hay Đấu trường nào, câu hỏi sẽ tự động được giữ lại tại đây. Khi con làm đúng lại câu đó, hệ thống sẽ tự động đánh dấu đã chinh phục!
                </p>

                {wrongQuestionsList.length > 0 && (
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onStartWrongBankPractice({
                          topicFilter: valleyTopicFilter === 'all' ? undefined : valleyTopicFilter,
                        })
                      }
                      className="btn-game btn-game-gold inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm sm:text-base font-extrabold whitespace-nowrap cursor-pointer"
                    >
                      <Wrench className="w-4 h-4 shrink-0" />
                      <span>
                        {valleyTopicFilter === 'all'
                          ? `Rèn ngay tất cả (${wrongQuestionsList.length} câu)`
                          : `Rèn nhóm đang chọn (${filteredWrongQuestions.length} câu)`}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <div className="lg:col-span-4">
                <MascotCompanion
                  mood={wrongQuestionsList.length === 0 ? 'victory' : 'encourage'}
                  message={
                    wrongQuestionsList.length === 0
                      ? 'Thung lũng đang sạch bóng câu sai! Con hãy chinh phục thêm bộ đề mới để thử thách bản thân nhé.'
                      : `Đang có ${wrongQuestionsList.length} câu chờ con chinh phục lại. Làm đúng mỗi câu là tinh thể tri thức lại sáng rực!`
                  }
                  darkSurface
                />
              </div>
            </div>
          </div>

          {wrongQuestionsList.length === 0 ? (
            <div className="bg-white border-2 border-emerald-200 rounded-3xl p-8 text-center space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-50 text-[#15803D]">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="font-game-display text-2xl font-extrabold text-[#101C3D]">
                Chưa có câu sai nào cần sửa!
              </h2>
              <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto">
                Khi con luyện bộ đề, chuyên đề hoặc thi thử, bất kỳ câu nào làm nhầm sẽ tự động được gom vào Thung lũng Rèn luyện để con ôn tập riêng.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('exams')}
                  className="btn-game btn-game-royal px-5 py-3 rounded-2xl text-sm font-extrabold cursor-pointer"
                >
                  Vào Hành trình 22 Bộ đề
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('topics')}
                  className="btn-game btn-game-cloud px-5 py-3 rounded-2xl text-sm font-bold cursor-pointer"
                >
                  Luyện theo Chuyên đề
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Filter by Topic (only topics that have wrong questions) */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Lọc câu sai theo chuyên đề"
                  className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-sky-200 rounded-2xl"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={valleyTopicFilter === 'all'}
                    onClick={() => setValleyTopicFilter('all')}
                    className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer ${
                      valleyTopicFilter === 'all'
                        ? 'bg-[#101C3D] text-white'
                        : 'text-slate-600 hover:text-[#101C3D] hover:bg-sky-50'
                    }`}
                  >
                    Tất cả ({wrongQuestionsList.length})
                  </button>
                  {TOPICS.filter((t) => (wrongCountByTopic[t.id] ?? 0) > 0).map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      role="tab"
                      aria-selected={valleyTopicFilter === topic.id}
                      onClick={() => setValleyTopicFilter(topic.id)}
                      className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer ${
                        valleyTopicFilter === topic.id
                          ? 'bg-[#101C3D] text-white'
                          : 'text-slate-600 hover:text-[#101C3D] hover:bg-sky-50'
                      }`}
                    >
                      {topic.shortName} ({wrongCountByTopic[topic.id]})
                    </button>
                  ))}
                </div>
              </div>

              {/* Wrong Questions Cards */}
              <div className="space-y-3.5">
                {filteredWrongQuestions.map((q) => {
                  const meta = wrongBankMap[q.id];
                  const examObj = examSets.find((e) => e.id === q.examId);
                  const topicObj = TOPICS.find((t) => t.id === q.topic);

                  return (
                    <article
                      key={q.id}
                      className="bg-white border-2 border-sky-200/80 hover:border-[#22C55E] rounded-3xl p-5 sm:p-6 transition-colors space-y-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600">
                          <span className="font-bold text-[#101C3D]">
                            {examObj ? formatExamShortTitle(examObj) : q.examId} · Câu {q.order}
                          </span>
                          {topicObj && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#2563EB]">
                                {topicObj.shortName}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-[#E11D48] tabular-nums">
                            Nhầm {meta?.wrongCount ?? 1} lần
                          </span>
                          {meta?.lastWrongAt && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-xs text-slate-400 tabular-nums">
                                {formatHistoryDate(meta.lastWrongAt)}
                              </span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onStartWrongBankPractice({
                                topicFilter:
                                  valleyTopicFilter === 'all' ? undefined : valleyTopicFilter,
                                focusQuestionId: q.id,
                              })
                            }
                            className="btn-game btn-game-emerald inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Ôn ngay câu này</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onRemoveWrongQuestion(q.id)}
                            title="Đánh dấu đã hiểu và bỏ khỏi danh sách câu sai"
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#F5FAFF] border border-sky-200 hover:border-emerald-400 hover:text-[#15803D] text-xs font-bold text-slate-600 whitespace-nowrap transition-colors cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Đã hiểu</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-base sm:text-lg font-medium text-[#101C3D] leading-relaxed">
                        <MathText text={q.prompt} />
                      </div>

                      {meta?.lastUserAnswer && (
                        <p className="text-xs sm:text-sm text-slate-500">
                          Lần gần nhất con chọn:{' '}
                          <span className="font-bold text-[#E11D48]">
                            <MathText text={meta.lastUserAnswer} />
                          </span>
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
      )}

      {/* =====================================================================
          VIEW 5: HALL — ĐẠI SẢNH VINH DANH (REAL ACHIEVEMENTS & HISTORY)
         ===================================================================== */}
      {view === 'hall' && (
        <section aria-labelledby="hall-heading" className="space-y-6">
          <div className="relative rounded-3xl overflow-hidden bg-[#101C3D] text-white shadow-lg">
            <GameArtwork
              src={GAME_IMAGES.summitMountain}
              alt="Đỉnh núi kho báu Đại sảnh Vinh danh"
              eager
              className="absolute inset-0 w-full h-full object-cover object-center opacity-40"
              fallbackTitle="Đại sảnh Vinh danh"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#101C3D]/95 via-[#101C3D]/85 to-[#101C3D]/60"
            />
            <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <TrophyCupSvg className="w-16 h-16 shrink-0 animate-float-gentle" />
                <div>
                  <p className="text-xs font-bold tracking-wider text-[#FFC83D]">
                    ĐẠI SẢNH VINH DANH · BẢNG VÀNG CHIẾN BINH
                  </p>
                  <h1
                    id="hall-heading"
                    className="mt-1 font-game-display text-section-fluid font-extrabold text-white"
                  >
                    {rank.title}
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-200 max-w-xl">
                    Lưu giữ toàn bộ sao vinh quang, kỷ lục chuỗi trả lời đúng và lịch sử 20 lượt làm bài gần nhất của con.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
                <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
                  <p className="text-xs text-slate-300">Tổng sao</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#FFC83D] tabular-nums">
                    {progress.totalStars} ★
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
                  <p className="text-xs text-slate-300">Chuỗi dài nhất</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#20D9F5] tabular-nums">
                    {progress.bestStreak}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
                  <p className="text-xs text-slate-300">Chính xác</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#22C55E] tabular-nums">
                    {accuracy}%
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
                  <p className="text-xs text-slate-300">Bộ đề đã thi</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-white tabular-nums">
                    {completedExamsCount}/{examSets.length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Rank Milestone Ladder */}
          <div className="bg-white border border-sky-200/80 rounded-3xl p-5 sm:p-6">
            <h2 className="font-game-display text-xl font-extrabold text-[#101C3D]">
              Cột mốc Danh hiệu Chiến binh
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {RANK_LADDER.map((tier) => {
                const unlocked = progress.totalStars >= tier.minStars;
                return (
                  <div
                    key={tier.title}
                    className={`rounded-2xl border-2 p-4 flex items-center gap-3 ${
                      unlocked
                        ? 'bg-amber-50/70 border-[#FFC83D]'
                        : 'bg-slate-50 border-slate-200 opacity-75'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        unlocked ? 'bg-[#FFC83D] text-[#101C3D]' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      <Award className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-game-display text-base font-extrabold text-[#101C3D] truncate">
                        {tier.title}
                      </p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {unlocked
                          ? `Đã đạt (từ ${tier.minStars} ★)`
                          : `Cần ${tier.minStars} sao vinh quang`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Real Attempt History */}
          <div className="bg-white border border-sky-200/80 rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-game-display text-xl font-extrabold text-[#101C3D]">
                  Nhật ký Hành trình gần đây
                </h2>
                <p className="text-sm text-slate-600">
                  Hiển thị tối đa 20 lượt luyện tập, thi thử, rèn câu sai và leo núi gần nhất.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('exams')}
                className="btn-game btn-game-royal px-4 py-2 rounded-xl text-sm font-bold cursor-pointer"
              >
                Chinh phục thêm bộ đề
              </button>
            </div>

            {progress.recentHistory.length === 0 ? (
              <div className="rounded-2xl bg-[#F5FAFF] border border-sky-200/70 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <MascotCompanion
                  mood="welcome"
                  message="Con chưa hoàn thành lượt thi nào. Hãy thử sức với Đề số 1 hoặc Leo Núi Trí Tuệ để ghi tên lên Bảng vàng nhé!"
                />
                <button
                  type="button"
                  onClick={() => onStartExam(examSets[0]?.id ?? 'de-1', 'practice')}
                  className="btn-game btn-game-gold px-5 py-3 rounded-2xl text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Luyện Đề số 1 ngay
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                      <th className="py-3 pr-4">Nhiệm vụ</th>
                      <th className="py-3 px-3">Chế độ</th>
                      <th className="py-3 px-3 text-right">Điểm số</th>
                      <th className="py-3 px-3 text-right">Đúng</th>
                      <th className="py-3 px-3 text-center">Sao</th>
                      <th className="py-3 px-3 text-right">Thời gian</th>
                      <th className="py-3 pl-3 text-right">Hoàn thành</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {progress.recentHistory.map((item, idx) => {
                      const examMatch = examSets.find((e) => e.id === item.examId);
                      const topicMatch = item.examId.startsWith('topic-')
                        ? TOPICS.find((t) => `topic-${t.id}` === item.examId)
                        : null;
                      const label =
                        item.examId === 'climb-challenge'
                          ? 'Leo Núi Trí Tuệ'
                          : item.examId === 'wrong-bank-review'
                            ? 'Thung lũng Rèn luyện'
                            : examMatch
                              ? formatExamShortTitle(examMatch)
                              : topicMatch
                                ? `Chuyên đề: ${topicMatch.shortName}`
                                : item.examId;
                      const modeText =
                        item.mode === 'exam'
                          ? 'Thi thử'
                          : item.mode === 'climb'
                            ? 'Leo núi'
                            : 'Luyện tập';
                      return (
                        <tr key={`${item.completedAt}-${idx}`} className="hover:bg-[#F5FAFF]">
                          <td className="py-3 pr-4 font-bold text-[#101C3D] whitespace-nowrap">
                            {label}
                          </td>
                          <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                            {modeText}
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-[#2563EB] tabular-nums whitespace-nowrap">
                            {item.score} / {item.totalCount * 10}
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-semibold text-[#15803D] tabular-nums whitespace-nowrap">
                            {item.correctCount}/{item.totalCount}
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center justify-center gap-0.5">
                              {[0, 1, 2].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${
                                    s < item.stars
                                      ? 'fill-[#FFC83D] text-[#D97706]'
                                      : 'text-slate-200'
                                  }`}
                                />
                              ))}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-slate-600 tabular-nums whitespace-nowrap">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              {formatDurationCompact(item.elapsedSeconds)}
                            </span>
                          </td>
                          <td className="py-3 pl-3 text-right text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
                            {formatHistoryDate(item.completedAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* KEYBOARD GUIDE STRIP */}
      <section className="bg-white border border-sky-200/80 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <Keyboard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-game-display text-base font-extrabold text-[#101C3D]">
              Trả lời siêu tốc bằng bàn phím như thi Violympic thật
            </h3>
            <p className="mt-1 text-sm text-slate-600 leading-relaxed">
              Nhấn <kbd className="px-1.5 py-0.5 bg-[#F5FAFF] border border-sky-200 rounded font-mono text-xs font-bold text-[#101C3D]">A</kbd>–<kbd className="px-1.5 py-0.5 bg-[#F5FAFF] border border-sky-200 rounded font-mono text-xs font-bold text-[#101C3D]">D</kbd> hoặc <kbd className="px-1.5 py-0.5 bg-[#F5FAFF] border border-sky-200 rounded font-mono text-xs font-bold text-[#101C3D]">1</kbd>–<kbd className="px-1.5 py-0.5 bg-[#F5FAFF] border border-sky-200 rounded font-mono text-xs font-bold text-[#101C3D]">4</kbd> chọn trắc nghiệm, nhập đáp số rồi nhấn <kbd className="px-1.5 py-0.5 bg-[#F5FAFF] border border-sky-200 rounded font-mono text-xs font-bold text-[#101C3D]">Enter</kbd> để kiểm tra &amp; qua câu, phím <kbd className="px-1.5 py-0.5 bg-[#F5FAFF] border border-sky-200 rounded font-mono text-xs font-bold text-[#101C3D]">←</kbd> <kbd className="px-1.5 py-0.5 bg-[#F5FAFF] border border-sky-200 rounded font-mono text-xs font-bold text-[#101C3D]">→</kbd> chuyển câu, phím <kbd className="px-1.5 py-0.5 bg-[#F5FAFF] border border-sky-200 rounded font-mono text-xs font-bold text-[#101C3D]">H</kbd> bật/tắt hướng dẫn giải.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
   Subcomponent: ExamQuestCard — Explicit 4 states + Resume vs Restart Fresh
   (Strict Turn 7 rule: exam title ONLY, no summary text)
   ============================================================================ */
interface ExamQuestCardProps {
  exam: ExamSet;
  questionCount: number;
  diagramCount: number;
  best?: StudentProgress['bestByExam'][string];
  savedPractice?: SavedSessionState;
  savedExam?: SavedSessionState;
  onStartExam: (examId: string, mode: GameMode, forceFresh?: boolean) => void;
  onResumeSession: (saved: SavedSessionState) => void;
}

const ExamQuestCard: React.FC<ExamQuestCardProps> = ({
  exam,
  questionCount,
  diagramCount,
  best,
  savedPractice,
  savedExam,
  onStartExam,
  onResumeSession,
}) => {
  const isPerfect = Boolean(best && best.stars >= 3);
  const isAttempted = Boolean(best);
  const activeSaved = savedPractice ?? savedExam;
  const savedAnswered = activeSaved ? countAnsweredInSaved(activeSaved) : 0;
  const maxScore = questionCount * 10;

  return (
    <article
      className={`island-card bg-white rounded-3xl border-2 p-5 sm:p-6 flex flex-col justify-between shadow-xs hover:shadow-lg ${
        activeSaved
          ? 'border-[#20D9F5] hover:border-[#0284C7]'
          : isPerfect
            ? 'border-[#FFC83D]'
            : isAttempted
              ? 'border-emerald-200 hover:border-[#22C55E]'
              : 'border-sky-200/90 hover:border-[#2563EB]'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {/* Explicit 4-State Dual-Coded Status (Icon + Text, never hue-only) */}
            <div
              className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                activeSaved
                  ? 'text-[#0284C7]'
                  : isPerfect
                    ? 'text-[#B45309]'
                    : isAttempted
                      ? 'text-[#15803D]'
                      : 'text-[#2563EB]'
              }`}
            >
              {activeSaved ? (
                <>
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Đang luyện ({savedAnswered}/{activeSaved.questions.length} câu)
                  </span>
                </>
              ) : isPerfect ? (
                <>
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                  <span>Hoàn thành 3 sao</span>
                </>
              ) : isAttempted ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Đã luyện · {best?.attempts} lượt</span>
                </>
              ) : (
                <>
                  <CircleDashed className="w-3.5 h-3.5 shrink-0" />
                  <span>Chưa luyện</span>
                </>
              )}
            </div>

            <h3 className="mt-1 font-game-display text-xl font-extrabold text-[#101C3D] leading-snug">
              {formatExamShortTitle(exam)}
            </h3>
          </div>

          <div
            className="flex items-center gap-0.5 shrink-0 pt-1"
            aria-label={`Đạt ${best?.stars ?? 0} trên 3 sao`}
          >
            {[0, 1, 2].map((i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  best && i < best.stars
                    ? 'fill-[#FFC83D] text-[#D97706]'
                    : 'text-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Clean Unboxed Metadata */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600 tabular-nums">
          <span>{questionCount} câu hỏi</span>
          <span aria-hidden="true">·</span>
          <span>{exam.durationMinutes} phút</span>
          {diagramCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>{diagramCount} hình vẽ</span>
            </>
          )}
        </div>

        {best && (
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
              <Flame className="w-3.5 h-3.5 text-[#FFC83D]" />
              Kỷ lục cao nhất
            </span>
            <span className="font-mono font-extrabold text-[#101C3D]">
              {best.bestScore}/{maxScore} điểm ({best.bestCorrect}/{best.totalCount} câu)
            </span>
          </div>
        )}
      </div>

      {/* Clear distinction between Tiếp tục luyện & Luyện lại từ đầu */}
      <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5">
        {activeSaved && (
          <button
            type="button"
            onClick={() => onResumeSession(activeSaved)}
            className="btn-game btn-game-emerald w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-extrabold rounded-2xl whitespace-nowrap cursor-pointer"
          >
            <PlayCircle className="w-4 h-4 shrink-0" />
            <span>
              {activeSaved.mode === 'exam'
                ? `Tiếp tục thi (còn ${formatDurationCompact(activeSaved.remainingSeconds)})`
                : `Tiếp tục luyện (Câu ${activeSaved.currentIndex + 1}/${activeSaved.questions.length})`}
            </span>
          </button>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onStartExam(exam.id, 'practice', true)}
            className={`btn-game flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-sm font-extrabold rounded-2xl whitespace-nowrap cursor-pointer ${
              activeSaved ? 'btn-game-cloud' : 'btn-game-royal'
            }`}
          >
            {activeSaved || isAttempted ? (
              <RotateCcw className="w-4 h-4 shrink-0" />
            ) : (
              <BookOpen className="w-4 h-4 shrink-0" />
            )}
            <span>
              {activeSaved || isAttempted ? 'Luyện lại từ đầu' : 'Luyện tập'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onStartExam(exam.id, 'exam', true)}
            className={`btn-game flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-sm font-extrabold rounded-2xl whitespace-nowrap cursor-pointer ${
              activeSaved ? 'btn-game-cloud' : 'btn-game-gold'
            }`}
          >
            <Timer className="w-4 h-4 shrink-0" />
            <span>{savedExam ? 'Thi lại mới' : `Thi thử ${exam.durationMinutes}p`}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
