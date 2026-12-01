import React from 'react';
import {
  Play,
  Timer,
  Mountain,
  Star,
  Keyboard,
  ArrowRight,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { ExamSet, GameMode, Question, StudentProgress, TopicId } from '../types/quiz';
import { TOPICS } from '../data/defaultBank';

interface HomeDashboardProps {
  view: 'home' | 'exams' | 'topics';
  examSets: ExamSet[];
  questions: Question[];
  progress: StudentProgress;
  focusedExamId: string | null;
  focusedTopicId: TopicId | null;
  onStartExam: (examId: string, mode: GameMode) => void;
  onStartTopic: (topicId: TopicId) => void;
  onStartClimbGame: () => void;
  onViewAllExams: () => void;
}

function getStudentRank(stars: number): { title: string; nextAt: number } {
  if (stars >= 20) return { title: 'Trạng Nguyên Toán Học', nextAt: 24 };
  if (stars >= 12) return { title: 'Kiện Tướng Violympic', nextAt: 20 };
  if (stars >= 5) return { title: 'Chiến Binh Tư Duy', nextAt: 12 };
  return { title: 'Nhà Thám Hiểm Toán 4', nextAt: 5 };
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  view,
  examSets,
  questions,
  progress,
  focusedExamId,
  focusedTopicId,
  onStartExam,
  onStartTopic,
  onStartClimbGame,
  onViewAllExams,
}) => {
  const rank = getStudentRank(progress.totalStars);
  const accuracy =
    progress.totalAttempted > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempted) * 100)
      : 0;
  const completedExamsCount = Object.keys(progress.bestByExam).length;

  const visibleExams =
    focusedExamId && view === 'exams'
      ? examSets.filter((e) => e.id === focusedExamId)
      : examSets;

  const visibleTopics =
    focusedTopicId && view === 'topics'
      ? TOPICS.filter((t) => t.id === focusedTopicId)
      : TOPICS;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
      {/* HOME HERO & KPI ROW */}
      {view === 'home' && (
        <>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Primary Hero Anchor */}
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-700">
                  Violympic Toán Lớp 4 · Vòng 7, 95 Bài Tập 1 &amp; 20 Đề Hay · Năm học 2026 – 2027
                </p>
                <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
                  Chinh phục {examSets.length} bộ đề Toán Violympic thật vui và sắc bén
                </h1>
                <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-2xl">
                  Ôn luyện toàn bộ {questions.length} câu hỏi chuẩn có hình vẽ toán học trực quan,
                  công thức rõ ràng, hướng dẫn giải chi tiết của thầy cô và hỗ trợ trả lời nhanh
                  bằng bàn phím.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onStartExam(examSets[0]?.id ?? 'de-1', 'practice')}
                  className="btn-tactile inline-flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl border-b-4 border-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Bắt đầu luyện Đề số 1
                </button>

                <button
                  type="button"
                  onClick={onStartClimbGame}
                  className="btn-tactile inline-flex items-center gap-2 px-5 py-3 bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-sm rounded-xl border-b-4 border-amber-600 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Mountain className="w-4 h-4" />
                  Chơi Leo Núi Trí Tuệ
                </button>
              </div>
            </div>

            {/* Gamified Student Rank & Mountain Mascot Panel */}
            <div className="lg:col-span-4 bg-slate-900 text-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-amber-300">Danh hiệu hiện tại</p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-white">
                  {rank.title}
                </h2>
                <p className="mt-1 text-sm text-slate-300 tabular-nums">
                  {progress.totalStars} / {examSets.length * 3} sao vinh quang
                </p>

                {/* Crisp SVG Mountain Climb Progress Illustration */}
                <div className="mt-5">
                  <svg
                    viewBox="0 0 260 94"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Biểu đồ tiến trình leo đỉnh Violympic"
                  >
                    <path
                      d="M 10 86 L 78 34 L 122 58 L 194 14 L 250 86 Z"
                      fill="#1E293B"
                      stroke="#334155"
                      strokeWidth={1.5}
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 176 26 L 194 14 L 210 34 L 198 30 L 190 36 L 182 28 Z"
                      fill="#E2E8F0"
                    />
                    {/* Flag at summit */}
                    <line x1="194" y1="14" x2="194" y2="2" stroke="#FBBF24" strokeWidth={2} />
                    <polygon points="194,2 212,7 194,12" fill="#F59E0B" />
                    {/* Trail line */}
                    <path
                      d="M 22 82 L 78 38 L 122 60 L 192 18"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth={2.5}
                      strokeDasharray="5 4"
                      strokeLinecap="round"
                    />
                    {/* Milestone stars */}
                    {[
                      [22, 82, 0],
                      [78, 38, 1],
                      [122, 60, 4],
                      [192, 18, 8],
                    ].map(([cx, cy, req], idx) => (
                      <circle
                        key={idx}
                        cx={cx}
                        cy={cy}
                        r={5}
                        fill={completedExamsCount >= req ? '#FACC15' : '#475569'}
                        stroke="#0F172A"
                        strokeWidth={1.5}
                      />
                    ))}
                  </svg>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
                <span>Tiến độ bộ đề</span>
                <span className="font-mono font-bold text-amber-300 tabular-nums">
                  {completedExamsCount} / {examSets.length} đề
                </span>
              </div>
            </div>
          </section>

          {/* Full-width 4-column KPI strip */}
          <section
            aria-label="Thống kê học tập"
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs font-semibold text-slate-500">Ngân hàng câu hỏi</p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
                {questions.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">Từ {examSets.length} bộ đề ôn luyện chuẩn</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs font-semibold text-slate-500">Tổng sao đạt được</p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-amber-600 font-mono tabular-nums">
                {progress.totalStars}
              </p>
              <p className="mt-1 text-xs text-slate-500">Tối đa 3 sao mỗi đề</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs font-semibold text-slate-500">Chuỗi đúng dài nhất</p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-blue-700 font-mono tabular-nums">
                {progress.bestStreak}
              </p>
              <p className="mt-1 text-xs text-slate-500">Câu trả lời đúng liên tiếp</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs font-semibold text-slate-500">Độ chính xác</p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-emerald-700 font-mono tabular-nums">
                {accuracy}%
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                {progress.totalCorrect}/{progress.totalAttempted} câu đã làm
              </p>
            </div>
          </section>
        </>
      )}

      {/* EXAM SETS SECTION */}
      {(view === 'home' || view === 'exams') && (
        <section aria-labelledby="exams-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                id="exams-heading"
                className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
              >
                {focusedExamId && view === 'exams'
                  ? visibleExams[0]?.title ?? 'Chi tiết bộ đề'
                  : `Tuyển tập ${examSets.length} Bộ Đề Ôn Luyện Violympic Toán 4`}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Chọn chế độ Luyện tập để xem hướng dẫn từng câu hoặc Thi thử bấm giờ chinh phục điểm tối đa.
              </p>
            </div>

            {focusedExamId && view === 'exams' && (
              <button
                type="button"
                onClick={onViewAllExams}
                className="text-sm font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
              >
                Xem tất cả {examSets.length} bộ đề
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleExams.map((exam) => {
              const examQuestions = questions.filter((q) => q.examId === exam.id);
              const diagramCount = examQuestions.filter((q) => Boolean(q.diagram)).length;
              const best = progress.bestByExam[exam.id];

              return (
                <article
                  key={exam.id}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-blue-700">
                          {exam.code} · {exam.round}
                        </p>
                        <h3 className="mt-1 text-base sm:text-lg font-bold text-slate-900 leading-snug">
                          {exam.title.replace(/^Đề luyện thi số \d+ — /, '')}
                        </h3>
                      </div>

                      <div
                        className="flex items-center gap-0.5 shrink-0 pt-0.5"
                        aria-label={`Đạt ${best?.stars ?? 0} trên 3 sao`}
                      >
                        {[0, 1, 2].map((i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              best && i < best.stars
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {exam.description}
                    </p>

                    {/* Clean unboxed metadata */}
                    <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                      <span>{examQuestions.length} câu hỏi</span>
                      <span aria-hidden="true">·</span>
                      <span>{exam.durationMinutes} phút</span>
                      {diagramCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{diagramCount} bài có hình vẽ</span>
                        </>
                      )}
                      {best && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Cao nhất {best.bestScore} điểm
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onStartExam(exam.id, 'practice')}
                      className="btn-tactile flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl border-b-2 border-blue-800 whitespace-nowrap cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      Luyện tập
                    </button>

                    <button
                      type="button"
                      onClick={() => onStartExam(exam.id, 'exam')}
                      className="btn-tactile flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm rounded-xl border-b-2 border-slate-300 whitespace-nowrap cursor-pointer"
                    >
                      <Timer className="w-4 h-4 text-slate-700" />
                      Thi thử {exam.durationMinutes}p
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TOPICS SECTION */}
      {(view === 'home' || view === 'topics') && (
        <section aria-labelledby="topics-heading" className="space-y-4">
          <div>
            <h2
              id="topics-heading"
              className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
            >
              Ôn luyện phân cấp theo Chuyên đề Toán 4
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Tập trung rèn luyện từng mảng kiến thức trọng tâm xuất hiện nhiều nhất trong Vòng 7.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleTopics.map((topic) => {
              const count = questions.filter((q) => q.topic === topic.id).length;
              return (
                <div
                  key={topic.id}
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <p className={`text-xs font-bold ${topic.accentClass} tabular-nums`}>
                      {count} câu hỏi ôn tập
                    </p>
                    <h3 className="mt-1 text-base font-bold text-slate-900">
                      {topic.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {topic.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={count === 0}
                    onClick={() => onStartTopic(topic.id)}
                    className="mt-5 w-full btn-tactile inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-sm font-bold rounded-xl whitespace-nowrap cursor-pointer"
                  >
                    Luyện chuyên đề
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* KEYBOARD GUIDE STRIP */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Keyboard className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Trả lời siêu tốc bằng bàn phím như thi thật
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Dùng phím <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-xs font-bold text-slate-800">A</kbd>–<kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-xs font-bold text-slate-800">D</kbd> hoặc <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-xs font-bold text-slate-800">1</kbd>–<kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-xs font-bold text-slate-800">4</kbd> cho trắc nghiệm, nhập số rồi nhấn <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-xs font-bold text-slate-800">Enter</kbd> để kiểm tra &amp; chuyển câu, phím <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-xs font-bold text-slate-800">←</kbd> <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-xs font-bold text-slate-800">→</kbd> để chuyển nhanh, phím <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-xs font-bold text-slate-800">H</kbd> mở hướng dẫn giải.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
