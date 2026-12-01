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
} from 'lucide-react';
import { ExamSet, Question, StudentProgress, TopicId } from '../types/quiz';
import { TOPICS } from '../data/defaultBank';

interface TableOfContentsSidebarProps {
  examSets: ExamSet[];
  questions: Question[];
  progress: StudentProgress;
  selectedExamId: string | null;
  selectedTopicId: TopicId | null;
  onSelectExam: (examId: string) => void;
  onSelectTopic: (topicId: TopicId) => void;
  onStartClimbGame: () => void;
  onOpenAdmin: () => void;
  isOwner?: boolean;
  className?: string;
}

export const TableOfContentsSidebar: React.FC<TableOfContentsSidebarProps> = ({
  examSets,
  questions,
  progress,
  selectedExamId,
  selectedTopicId,
  onSelectExam,
  onSelectTopic,
  onStartClimbGame,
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

  return (
    <aside
      aria-label="Mục lục phân cấp bộ đề"
      className={`bg-white border-r border-slate-200 flex flex-col ${className}`}
    >
      <div className="p-5 border-b border-slate-100">
        <p className="text-xs font-semibold text-blue-700">Mục lục học tập</p>
        <h2 className="mt-1 text-base font-bold text-slate-900 leading-snug">
          Violympic Toán Lớp 4 · Tổng hợp
        </h2>
        <p className="mt-1 text-xs text-slate-500 tabular-nums">
          {examSets.length} bộ đề · {questions.length} câu hỏi chuẩn
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        {/* Level 1A: 8 Bộ Đề Thi Chuẩn */}
        <div>
          <button
            type="button"
            onClick={() => setExamsOpen((v) => !v)}
            className="w-full flex items-center justify-between px-2.5 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
              Tuyển tập {examSets.length} Đề Thi
            </span>
            {examsOpen ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {examsOpen && (
            <ul className="mt-1 space-y-0.5 pl-2">
              {examSets.map((exam) => {
                const count = countByExam(exam.id);
                const best = progress.bestByExam[exam.id];
                const isSelected = selectedExamId === exam.id;
                return (
                  <li key={exam.id}>
                    <button
                      type="button"
                      onClick={() => onSelectExam(exam.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50 text-blue-800 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm leading-tight truncate">
                          {exam.code}
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums mt-0.5 truncate">
                          {count} câu · {exam.durationMinutes} phút
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-0.5">
                        {best && best.stars > 0 ? (
                          Array.from({ length: 3 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className={`w-3.5 h-3.5 ${
                                idx < best.stars
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-slate-200'
                              }`}
                            />
                          ))
                        ) : (
                          <span className="text-xs text-slate-400 tabular-nums">
                            Chưa thi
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

        {/* Level 1B: 6 Chuyên Đề Trọng Tâm */}
        <div className="pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setTopicsOpen((v) => !v)}
            className="w-full flex items-center justify-between px-2.5 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <Layers className="w-4 h-4 text-emerald-600 shrink-0" />
              Luyện theo Chuyên đề
            </span>
            {topicsOpen ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {topicsOpen && (
            <ul className="mt-1 space-y-0.5 pl-2">
              {TOPICS.map((topic) => {
                const count = countByTopic(topic.id);
                const isSelected = selectedTopicId === topic.id;
                return (
                  <li key={topic.id}>
                    <button
                      type="button"
                      onClick={() => onSelectTopic(topic.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50 text-emerald-800 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-sm truncate">{topic.shortName}</span>
                      <span className="text-xs text-slate-400 tabular-nums shrink-0">
                        {count} câu
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Mini-game shortcut & Teacher Admin */}
        <div className="pt-3 border-t border-slate-100 space-y-1.5 px-1">
          <button
            type="button"
            onClick={onStartClimbGame}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-sm font-bold transition-colors cursor-pointer"
          >
            <Mountain className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="truncate">Leo Núi Trí Tuệ (10 câu)</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
          >
            {isOwner ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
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
