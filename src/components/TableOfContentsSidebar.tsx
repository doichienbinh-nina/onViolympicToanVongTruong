import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  BookOpen,
  Layers,
  Star,
  Mountain,
  Lock,
  ShieldCheck,
  Trophy,
  Wrench,
  Clock,
} from 'lucide-react';
import { ExamSet, Question, SavedSessionState, StudentProgress, TopicId } from '../types/quiz';
import { buildSessionKey, TOPICS } from '../data/defaultBank';

interface TableOfContentsSidebarProps {
  examSets: ExamSet[];
  questions: Question[];
  progress: StudentProgress;
  savedSessions: Record<string, SavedSessionState>;
  selectedExamId: string | null;
  selectedTopicId: TopicId | null;
  onSelectExam: (examId: string) => void;
  onSelectTopic: (topicId: TopicId) => void;
  onStartClimbGame: () => void;
  onOpenValley: () => void;
  onOpenHall: () => void;
  onOpenAdmin: () => void;
  isOwner?: boolean;
  className?: string;
}

export const TableOfContentsSidebar: React.FC<TableOfContentsSidebarProps> = ({
  examSets,
  questions,
  progress,
  savedSessions,
  selectedExamId,
  selectedTopicId,
  onSelectExam,
  onSelectTopic,
  onStartClimbGame,
  onOpenValley,
  onOpenHall,
  onOpenAdmin,
  isOwner = false,
  className = '',
}) => {
  const [examsOpen, setExamsOpen] = useState(true);
  const [topicsOpen, setTopicsOpen] = useState(true);

  const countByExam = (examId: string) =>
    questions.filter((q) => q.examId === examId).length;

  const countByTopic = (topicId: TopicId) =>
    questions.filter((q) => q.topic === topicId).length;

  const wrongCount = Object.keys(progress.wrongQuestionBank ?? {}).length;

  return (
    <aside
      aria-label="Bản đồ mục lục bộ đề và chuyên đề"
      className={`bg-[#F5FAFF] flex flex-col ${className}`}
    >
      <div className="p-4 border-b border-sky-200/70 bg-[#101C3D] text-white">
        <p className="text-xs font-bold text-[#20D9F5]">Bản đồ dịch chuyển nhanh</p>
        <h2 className="mt-0.5 font-game-display text-base font-extrabold leading-snug">
          Math Warriors · Toán 4
        </h2>
        <p className="mt-1 text-xs text-slate-300 tabular-nums">
          {examSets.length} bộ đề · {questions.length} câu hỏi chuẩn
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Level 1A: Bộ Đề Thi Chuẩn */}
        <div>
          <button
            type="button"
            onClick={() => setExamsOpen((v) => !v)}
            className="w-full flex items-center justify-between px-2.5 py-2.5 text-xs font-extrabold text-[#101C3D] hover:bg-sky-100/70 rounded-xl transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <BookOpen className="w-4 h-4 text-[#2563EB] shrink-0" />
              Hành trình {examSets.length} Bộ đề
            </span>
            {examsOpen ? (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {examsOpen && (
            <ul className="mt-1 space-y-1 pl-1">
              {examSets.map((exam) => {
                const count = countByExam(exam.id);
                const best = progress.bestByExam[exam.id];
                const isSelected = selectedExamId === exam.id;
                const hasSaved = Boolean(
                  savedSessions[buildSessionKey(exam.id, 'practice')] ||
                    savedSessions[buildSessionKey(exam.id, 'exam')]
                );

                return (
                  <li key={exam.id}>
                    <button
                      type="button"
                      onClick={() => onSelectExam(exam.id)}
                      className={`w-full text-left px-3 py-2.5 min-h-[44px] rounded-xl transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-[#2563EB] text-white font-bold shadow-xs'
                          : 'text-[#101C3D] hover:bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold leading-tight truncate">
                          {exam.code}
                        </div>
                        <div
                          className={`text-xs tabular-nums mt-0.5 truncate ${
                            isSelected ? 'text-blue-100' : 'text-slate-500'
                          }`}
                        >
                          {count} câu · {exam.durationMinutes} phút
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-1">
                        {hasSaved ? (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-bold ${
                              isSelected ? 'text-[#FFC83D]' : 'text-[#0284C7]'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            Đang làm
                          </span>
                        ) : best && best.stars > 0 ? (
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 3 }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={`w-3.5 h-3.5 ${
                                  idx < best.stars
                                    ? 'fill-[#FFC83D] text-[#FFC83D]'
                                    : isSelected
                                      ? 'text-blue-300/40'
                                      : 'text-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                        ) : (
                          <span
                            className={`text-xs tabular-nums ${
                              isSelected ? 'text-blue-100' : 'text-slate-400'
                            }`}
                          >
                            Chưa luyện
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Level 1B: 8 Chuyên Đề Trọng Tâm */}
        <div className="pt-2 border-t border-sky-200/70">
          <button
            type="button"
            onClick={() => setTopicsOpen((v) => !v)}
            className="w-full flex items-center justify-between px-2.5 py-2.5 text-xs font-extrabold text-[#101C3D] hover:bg-sky-100/70 rounded-xl transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <Layers className="w-4 h-4 text-[#8B5CF6] shrink-0" />
              Vương quốc 8 Chuyên đề
            </span>
            {topicsOpen ? (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {topicsOpen && (
            <ul className="mt-1 space-y-1 pl-1">
              {TOPICS.map((topic) => {
                const count = countByTopic(topic.id);
                const isSelected = selectedTopicId === topic.id;
                const hasSaved = Boolean(
                  savedSessions[buildSessionKey(`topic-${topic.id}`, 'practice')]
                );
                return (
                  <li key={topic.id}>
                    <button
                      type="button"
                      onClick={() => onSelectTopic(topic.id)}
                      className={`w-full text-left px-3 py-2.5 min-h-[44px] rounded-xl transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-[#8B5CF6] text-white font-bold shadow-xs'
                          : 'text-[#101C3D] hover:bg-white'
                      }`}
                    >
                      <span className="text-sm font-semibold truncate">{topic.shortName}</span>
                      <span
                        className={`text-xs tabular-nums shrink-0 ${
                          hasSaved
                            ? isSelected
                              ? 'text-[#FFC83D] font-bold'
                              : 'text-[#0284C7] font-bold'
                            : isSelected
                              ? 'text-purple-100'
                              : 'text-slate-500'
                        }`}
                      >
                        {hasSaved ? 'Đang làm' : `${count} câu`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Mini-game shortcut, Training Valley, Hall of Fame & Owner Admin */}
        <div className="pt-3 border-t border-sky-200/70 space-y-2 px-1">
          <button
            type="button"
            onClick={onStartClimbGame}
            className="btn-game btn-game-gold w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer"
          >
            <Mountain className="w-4 h-4 shrink-0" />
            <span className="truncate">Leo Núi Trí Tuệ (10 câu)</span>
          </button>

          <button
            type="button"
            onClick={onOpenValley}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 min-h-[44px] rounded-xl bg-emerald-50 border border-emerald-200 hover:border-[#22C55E] text-[#101C3D] text-sm font-bold transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Wrench className="w-4 h-4 text-[#15803D] shrink-0" />
              <span className="truncate">Thung lũng Rèn luyện</span>
            </span>
            <span className="text-xs font-mono font-bold text-[#15803D] tabular-nums shrink-0">
              {wrongCount} câu
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenHall}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-xl bg-white border border-sky-200 hover:border-[#2563EB] text-[#101C3D] text-sm font-bold transition-colors cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-[#D97706] shrink-0" />
            <span className="truncate">Đại sảnh Vinh danh</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-xl text-slate-600 hover:text-[#101C3D] hover:bg-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {isOwner ? (
              <ShieldCheck className="w-4 h-4 text-[#22C55E] shrink-0" />
            ) : (
              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <span className="truncate">Quản trị ngân hàng đề</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
