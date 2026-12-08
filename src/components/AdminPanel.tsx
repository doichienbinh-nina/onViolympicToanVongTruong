import React, { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Download,
  Upload,
  RotateCcw,
  Search,
  X,
  Check,
  Image as ImageIcon,
  FolderPlus,
} from 'lucide-react';
import {
  DiagramConfig,
  DiagramKind,
  ExamSet,
  Question,
  QuestionType,
  TopicId,
} from '../types/quiz';
import { DEFAULT_EXAM_SETS, DEFAULT_QUESTIONS, TOPICS } from '../data/defaultBank';
import { MathText } from './MathText';
import { DIAGRAM_LABELS, MathDiagram } from './MathDiagram';
import { SimulationRecord } from '../simulation/types';
import { SimulationManager } from '../simulation/admin/SimulationManager';
import {
  AVATAR_CATALOG,
  BADGE_CATALOG,
  BOSS_CATALOG,
  gameConfigService,
  GameEngineConfig,
  ITEM_CATALOG,
  OUTFIT_CATALOG,
  validateLevelTable,
  XPRewardType,
} from '../game';

interface AdminPanelProps {
  examSets: ExamSet[];
  questions: Question[];
  simulations: SimulationRecord[];
  onSaveQuestion: (question: Question) => void;
  onDeleteQuestion: (questionId: string) => void;
  onSaveExamSet: (examSet: ExamSet) => void;
  onDeleteExamSet: (examId: string) => void;
  onImportBank: (data: { examSets: ExamSet[]; questions: Question[] }) => void;
  onResetDefault: () => void;
  onSaveSimulation: (record: SimulationRecord) => void;
  onBatchSaveSimulations: (records: SimulationRecord[]) => void;
  onDeleteSimulation: (simulationId: string) => void;
}

const MATH_SNIPPETS = [
  { label: '×', insert: ' \\times ' },
  { label: 'cm²', insert: '\\text{ cm}^2' },
  { label: 'dm²', insert: '\\text{ dm}^2' },
  { label: 'm²', insert: '\\text{ m}^2' },
  { label: 'Phân số', insert: '$\\dfrac{1}{3}$' },
  { label: 'Gạch số', insert: '$\\overline{a0b}$' },
  { label: 'Ô trống □', insert: '$\\square$' },
  { label: 'Độ °', insert: '$^\\circ$' },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  examSets,
  questions,
  simulations,
  onSaveQuestion,
  onDeleteQuestion,
  onSaveExamSet,
  onDeleteExamSet,
  onImportBank,
  onResetDefault,
  onSaveSimulation,
  onBatchSaveSimulations,
  onDeleteSimulation,
}) => {
  const [activeTab, setActiveTab] = useState<'questions' | 'exams' | 'simulations' | 'game-config'>('questions');
  const [gameConfig, setGameConfig] = useState<GameEngineConfig>(() =>
    gameConfigService.getConfig()
  );
  const [levelConfigErrors, setLevelConfigErrors] = useState<string[]>([]);
  const [filterExam, setFilterExam] = useState<string>('all');
  const [filterTopic, setFilterTopic] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Question editor modal state
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isNewQuestion, setIsNewQuestion] = useState(false);

  // Exam set modal state
  const [editingExam, setEditingExam] = useState<ExamSet | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 4000);
  };

  const filteredQuestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions
      .filter((item) => {
        if (filterExam !== 'all' && item.examId !== filterExam) return false;
        if (filterTopic !== 'all' && item.topic !== filterTopic) return false;
        if (q) {
          const hay = `${item.prompt} ${item.explanation} ${item.correctAnswer}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.examId !== b.examId) return a.examId.localeCompare(b.examId);
        return a.order - b.order;
      });
  }, [questions, filterExam, filterTopic, search]);

  const openNewQuestion = () => {
    const targetExamId = filterExam !== 'all' ? filterExam : examSets[0]?.id ?? 'de-1';
    const nextOrder =
      questions.filter((q) => q.examId === targetExamId).reduce((m, q) => Math.max(m, q.order), 0) +
      1;
    setIsNewQuestion(true);
    setEditingQuestion({
      id: `custom-${Date.now()}`,
      examId: targetExamId,
      order: nextOrder,
      type: 'mcq',
      topic: 'numbers',
      prompt: '',
      options: ['', '', '', ''],
      correctAnswer: 'A',
      explanation: '',
    });
  };

  const openEditQuestion = (q: Question) => {
    setIsNewQuestion(false);
    setEditingQuestion({
      ...q,
      options: q.options ? [...q.options] : ['', '', '', ''],
      dualAnswers: q.dualAnswers ? [...q.dualAnswers] : ['', ''],
      dualLabels: q.dualLabels ? [...q.dualLabels] : ['', ''],
      diagram: q.diagram ? { ...q.diagram } : undefined,
    });
  };

  const handleExportJson = () => {
    const payload = JSON.stringify({ examSets, questions }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `violympic-toan4-ngan-hang-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã xuất tệp sao lưu ngân hàng câu hỏi JSON.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.examSets) && Array.isArray(parsed.questions)) {
          onImportBank({ examSets: parsed.examSets, questions: parsed.questions });
          notify(`Đã nhập thành công ${parsed.questions.length} câu hỏi từ ${parsed.examSets.length} bộ đề.`);
        } else {
          notify('Tệp JSON không đúng định dạng ngân hàng câu hỏi.');
        }
      } catch {
        notify('Không thể đọc tệp JSON. Vui lòng kiểm tra lại định dạng tệp.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSubmitQuestionForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion || !editingQuestion.prompt.trim()) return;

    const clean: Question = {
      ...editingQuestion,
      prompt: editingQuestion.prompt.trim(),
      explanation: editingQuestion.explanation.trim() || 'Xem lại đáp án đúng và kiểm tra các bước tính.',
    };

    if (clean.type === 'mcq') {
      clean.options = (clean.options ?? ['', '', '', '']).map((o) => o.trim()).filter(Boolean);
      if (clean.options.length < 2) {
        notify('Câu trắc nghiệm cần ít nhất 2 phương án trả lời.');
        return;
      }
      delete clean.dualAnswers;
      delete clean.dualLabels;
    } else if (clean.type === 'dual-fill') {
      const a1 = clean.dualAnswers?.[0]?.trim() ?? '';
      const a2 = clean.dualAnswers?.[1]?.trim() ?? '';
      clean.dualAnswers = [a1, a2];
      clean.correctAnswer = `${a1},${a2}`;
      delete clean.options;
    } else {
      clean.correctAnswer = clean.correctAnswer.trim();
      delete clean.options;
      delete clean.dualAnswers;
      delete clean.dualLabels;
    }

    onSaveQuestion(clean);
    setEditingQuestion(null);
    notify(isNewQuestion ? 'Đã thêm câu hỏi mới vào ngân hàng đề.' : 'Đã cập nhật câu hỏi thành công.');
  };

  const openNewExamSet = () => {
    const nextNum = examSets.length + 1;
    setEditingExam({
      id: `de-${Date.now()}`,
      code: `Đề số ${nextNum}`,
      title: `Đề luyện thi số ${nextNum} — Tự soạn`,
      round: 'Vòng 7 — Cấp Trường',
      grade: 'Lớp 4',
      year: '2026 – 2027',
      durationMinutes: 30,
      description: 'Bộ đề ôn luyện bổ sung do giáo viên cập nhật.',
    });
  };

  const handleSubmitExamForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExam || !editingExam.code.trim() || !editingExam.title.trim()) return;
    onSaveExamSet(editingExam);
    setEditingExam(null);
    notify('Đã lưu thông tin bộ đề.');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header & Data Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-blue-700">Khu vực Giáo viên &amp; Quản trị</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Quản trị Ngân hàng Câu hỏi
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            Đang quản lý {examSets.length} bộ đề và {questions.length} câu hỏi có hỗ trợ công thức LaTeX &amp; hình vẽ SVG.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Nhập JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-xl whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Khôi phục bộ đề gốc
          </button>
        </div>
      </div>

      {/* Inline Toast Notification */}
      {statusMessage && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-sm font-semibold flex items-center justify-between gap-2 animate-pop-in"
        >
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-700 shrink-0" />
            {statusMessage}
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Segmented Tabs + Primary Add Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'questions'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Danh sách câu hỏi ({questions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('exams')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'exams'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bộ đề thi ({examSets.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('simulations')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'simulations'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Quản lý mô phỏng ({simulations.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('game-config')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'game-config'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cấu hình Game Engine
          </button>
        </div>

        {activeTab === 'questions' ? (
          <button
            type="button"
            onClick={openNewQuestion}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl border-b-2 border-blue-800 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Thêm câu hỏi mới
          </button>
        ) : activeTab === 'exams' ? (
          <button
            type="button"
            onClick={openNewExamSet}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl border-b-2 border-blue-800 whitespace-nowrap cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            Tạo bộ đề mới
          </button>
        ) : null}
      </div>

      {/* TAB 1: QUESTION BANK TABLE */}
      {activeTab === 'questions' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm nội dung câu hỏi, đáp án..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl outline-none"
              />
            </div>

            <select
              value={filterExam}
              onChange={(e) => setFilterExam(e.target.value)}
              aria-label="Lọc theo bộ đề"
              className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl outline-none"
            >
              <option value="all">Tất cả bộ đề ({examSets.length})</option>
              {examSets.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.code}
                </option>
              ))}
            </select>

            <select
              value={filterTopic}
              onChange={(e) => setFilterTopic(e.target.value)}
              aria-label="Lọc theo chuyên đề"
              className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl outline-none"
            >
              <option value="all">Tất cả chuyên đề</option>
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.shortName}
                </option>
              ))}
            </select>
          </div>

          {/* Question List */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500 tabular-nums">
              <span>Hiển thị {filteredQuestions.length} câu hỏi</span>
              <span>Nhấn Sửa để chỉnh công thức LaTeX hoặc hình vẽ</span>
            </div>

            {filteredQuestions.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Không tìm thấy câu hỏi nào khớp với bộ lọc hiện tại.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredQuestions.slice(0, 80).map((q) => {
                  const examLabel = examSets.find((e) => e.id === q.examId)?.code ?? q.examId;
                  const topicLabel = TOPICS.find((t) => t.id === q.topic)?.shortName ?? q.topic;
                  return (
                    <div
                      key={q.id}
                      className="p-4 sm:px-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span className="font-bold text-blue-700 tabular-nums">
                            {examLabel} · Câu {q.order}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {q.type === 'mcq'
                              ? 'Trắc nghiệm'
                              : q.type === 'dual-fill'
                                ? 'Điền 2 ô'
                                : 'Điền số'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{topicLabel}</span>
                          {q.diagram && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700 font-semibold inline-flex items-center gap-1">
                                <ImageIcon className="w-3 h-3" />
                                Có hình vẽ
                              </span>
                            </>
                          )}
                        </div>

                        <div className="text-sm text-slate-900 leading-relaxed line-clamp-2">
                          <MathText text={q.prompt} />
                        </div>

                        <div className="text-xs text-emerald-700 font-semibold">
                          Đáp án: <span className="font-mono">{q.correctAnswer}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditQuestion(q)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Sửa
                        </button>

                        {confirmDeleteId === q.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteQuestion(q.id);
                                setConfirmDeleteId(null);
                                notify('Đã xóa câu hỏi.');
                              }}
                              className="px-2.5 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                            >
                              Xóa hẳn
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 text-xs font-bold text-slate-600 bg-slate-100 rounded-lg cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(q.id)}
                            aria-label="Xóa câu hỏi"
                            className="inline-flex items-center justify-center w-8 h-8 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {filteredQuestions.length > 80 && (
                  <div className="px-5 py-3 text-xs text-slate-500 text-center bg-slate-50">
                    Đang hiển thị 80/{filteredQuestions.length} câu đầu tiên. Hãy chọn cụ thể 1 Bộ đề hoặc gõ từ khóa tìm kiếm để xem nhanh hơn.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EXAM SETS MANAGER */}
      {activeTab === 'exams' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {examSets.map((exam) => {
            const count = questions.filter((q) => q.examId === exam.id).length;
            return (
              <div
                key={exam.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <h3 className="text-base font-bold text-slate-900">{exam.title || exam.code}</h3>
                  {exam.description && (
                    <p className="mt-1 text-sm text-slate-600">{exam.description}</p>
                  )}
                  <p className="mt-2 text-xs text-slate-500 tabular-nums">
                    {count} câu hỏi · Thời lượng {exam.durationMinutes} phút
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingExam({ ...exam })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Chỉnh sửa đề
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFilterExam(exam.id);
                      setActiveTab('questions');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                  >
                    Xem {count} câu hỏi
                  </button>
                  {examSets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteExamSet(exam.id);
                        notify(`Đã xóa ${exam.code}.`);
                      }}
                      className="ml-auto inline-flex items-center justify-center w-8 h-8 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      aria-label={`Xóa ${exam.code}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: SIMULATION MANAGER */}
      {activeTab === 'simulations' && (
        <SimulationManager
          exams={examSets}
          questions={questions}
          simulations={simulations}
          onSaveSimulation={onSaveSimulation}
          onBatchSaveSimulations={onBatchSaveSimulations}
          onDeleteSimulation={onDeleteSimulation}
        />
      )}

      {/* TAB 4: GAME ENGINE CONFIGURATION (SECTION 19 — LOCAL-FIRST TRANSPARENCY) */}
      {activeTab === 'game-config' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 space-y-1.5">
            <p className="font-bold">Lưu ý kiến trúc Local-First &amp; Chính sách dữ liệu (Section 19)</p>
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              Cấu hình Game Engine dưới đây được lưu cục bộ trên trình duyệt này (không lưu khóa API
              hay mật khẩu quản trị) nên không tự động đồng bộ sang trình duyệt của học sinh khác.
              Thay đổi mức XP chỉ áp dụng cho các giao dịch mới; thay đổi ngưỡng Level không bao giờ
              xóa XP hoặc thành tích học sinh đã đạt được.
            </p>
            <p className="text-xs font-mono text-amber-900/90 pt-1">
              Config v{gameConfig.configVersion} · Schema v{gameConfig.schemaVersion} · Múi giờ:{' '}
              {gameConfig.timezone} (GMT+7 theo đồng hồ thiết bị) · Cập nhật:{' '}
              {new Date(gameConfig.updatedAt).toLocaleString('vi-VN')}
            </p>
          </div>

          {/* Feature Switches + Save/Reset Controls */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Công tắc hệ thống Game Engine (Feature Flags)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tắt Gamification hoặc XP sẽ vẫn bảo toàn đầy đủ điểm bài làm, lịch sử học tập và
                  ngân hàng câu sai của học sinh.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const resetCfg = gameConfigService.resetToDefault();
                    setGameConfig(resetCfg);
                    setLevelConfigErrors([]);
                    notify('Đã khôi phục toàn bộ cấu hình Game Engine mặc định trên trình duyệt này.');
                  }}
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                >
                  Khôi phục mặc định
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const check = validateLevelTable(gameConfig.levels);
                    if (!check.valid) {
                      setLevelConfigErrors(check.errors);
                      return;
                    }
                    setLevelConfigErrors([]);
                    const saved = gameConfigService.saveConfig({
                      ...gameConfig,
                      levelDefinitions: gameConfig.levels,
                    });
                    setGameConfig(saved);
                    notify('Đã lưu cấu hình Game Engine cục bộ — áp dụng ngay lập tức.');
                  }}
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
                >
                  Lưu cấu hình cục bộ
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(
                [
                  [
                    'enableGamification',
                    'Bật Gamification tổng',
                    'Công tắc tổng cho toàn bộ XP, Level, HUD và hiệu ứng game',
                  ],
                  [
                    'enableXP',
                    'Bật hệ thống XP',
                    'Tính và ghi nhận điểm kinh nghiệm từ câu đúng và hoàn thành bài',
                  ],
                  [
                    'enableLevelSystem',
                    'Bật hệ thống Level',
                    'Tính cấp độ, danh hiệu chiến binh và lộ trình thăng cấp',
                  ],
                  [
                    'enableGameHUD',
                    'Hiển thị Game HUD',
                    'Hiển thị thanh nhân vật, cấp độ và tiến trình XP trên trang học',
                  ],
                  [
                    'enableXPAnimation',
                    'Hiệu ứng thông báo +XP',
                    'Hiển thị thông báo +XP không chặn thao tác khi trả lời đúng',
                  ],
                  [
                    'enableLevelUpAnimation',
                    'Hiệu ứng thăng cấp Level Up',
                    'Hiển thị màn hình vinh danh khi chiến binh đạt cấp độ mới',
                  ],
                  [
                    'enableGameSound',
                    'Âm thanh hiệu ứng game',
                    'Phát âm thanh chúc mừng khi thăng cấp (vẫn tôn trọng nút tắt tiếng)',
                  ],
                ] as Array<
                  [
                    keyof Pick<
                      GameEngineConfig,
                      | 'enableGamification'
                      | 'enableXP'
                      | 'enableLevelSystem'
                      | 'enableGameHUD'
                      | 'enableXPAnimation'
                      | 'enableLevelUpAnimation'
                      | 'enableGameSound'
                    >,
                    string,
                    string,
                  ]
                >
              ).map(([flagKey, title, desc]) => {
                const checked = gameConfig[flagKey];
                return (
                  <label
                    key={flagKey}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                      checked
                        ? 'bg-blue-50/50 border-blue-200'
                        : 'bg-slate-50 border-slate-200 opacity-80'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setGameConfig((prev) => ({
                          ...prev,
                          [flagKey]: e.target.checked,
                        }))
                      }
                      className="mt-0.5 w-4 h-4 accent-blue-600 cursor-pointer shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900">{title}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Structured XP Reward Rules + Daily Cap */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Quy tắc thưởng XP (XP Reward Rules) &amp; Giới hạn chống cày điểm
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Chỉ áp dụng cho giao dịch mới sau khi lưu; không thay đổi các giao dịch XP đã ghi.
                </p>
              </div>
              <label className="block space-y-1 text-xs font-bold text-slate-700 shrink-0">
                <span>Giới hạn thưởng hoàn thành / bài / ngày</span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={gameConfig.maxCompletionRewardsPerDay}
                  onChange={(e) =>
                    setGameConfig((prev) => ({
                      ...prev,
                      maxCompletionRewardsPerDay: Math.max(
                        0,
                        Math.min(20, Math.floor(Number(e.target.value) || 0))
                      ),
                    }))
                  }
                  className="w-40 px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </label>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-3.5 py-2.5 w-16">Bật</th>
                    <th className="px-3.5 py-2.5">Mã quy tắc &amp; Mô tả</th>
                    <th className="px-3.5 py-2.5 w-40">Số XP thưởng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(
                    [
                      ['FIRST_CORRECT', 'xpFirstCorrect', 'Trả lời đúng câu hỏi lần đầu'],
                      ['MISTAKE_CORRECTED', 'xpMistakeCorrected', 'Sửa đúng câu từng làm sai'],
                      ['PRACTICE_COMPLETED', 'xpPracticeCompleted', 'Hoàn thành lượt luyện tập'],
                      ['SCORE_80', 'xpScore80', 'Đạt từ 80% đến dưới 100% lần đầu'],
                      ['PERFECT_PRACTICE', 'xpPerfectPractice', 'Đạt 100% lượt luyện tập lần đầu'],
                      ['PERFECT_EXAM', 'xpPerfectExam', 'Đạt 100% bài thi thử lần đầu'],
                    ] as Array<
                      [
                        XPRewardType,
                        keyof Pick<
                          GameEngineConfig,
                          | 'xpFirstCorrect'
                          | 'xpMistakeCorrected'
                          | 'xpPracticeCompleted'
                          | 'xpScore80'
                          | 'xpPerfectPractice'
                          | 'xpPerfectExam'
                        >,
                        string,
                      ]
                    >
                  ).map(([ruleKey, flatField, fallbackDesc]) => {
                    const rule = gameConfig.xpRewardRules[ruleKey];
                    return (
                      <tr key={ruleKey} className="bg-white">
                        <td className="px-3.5 py-2.5">
                          <input
                            type="checkbox"
                            aria-label={`Bật quy tắc ${ruleKey}`}
                            checked={rule?.enabled ?? true}
                            onChange={(e) => {
                              const nextEnabled = e.target.checked;
                              setGameConfig((prev) => ({
                                ...prev,
                                xpRewardRules: {
                                  ...prev.xpRewardRules,
                                  [ruleKey]: {
                                    ...prev.xpRewardRules[ruleKey],
                                    enabled: nextEnabled,
                                  },
                                },
                              }));
                            }}
                            className="w-4 h-4 accent-blue-600 cursor-pointer"
                          />
                        </td>
                        <td className="px-3.5 py-2.5">
                          <p className="font-mono text-xs font-extrabold text-slate-800">
                            {ruleKey}
                          </p>
                          <p className="text-xs text-slate-600">{fallbackDesc}</p>
                        </td>
                        <td className="px-3.5 py-2.5">
                          <input
                            type="number"
                            min={0}
                            max={2000}
                            disabled={!(rule?.enabled ?? true)}
                            value={rule?.xp ?? gameConfig[flatField]}
                            onChange={(e) => {
                              const nextXp = Math.max(0, Math.min(2000, Number(e.target.value) || 0));
                              setGameConfig((prev) => ({
                                ...prev,
                                [flatField]: nextXp,
                                xpRewardRules: {
                                  ...prev.xpRewardRules,
                                  [ruleKey]: {
                                    ...prev.xpRewardRules[ruleKey],
                                    xp: nextXp,
                                  },
                                },
                              }));
                            }}
                            className="w-full px-2.5 py-1.5 text-xs sm:text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg disabled:opacity-50"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Extensible Level Engine Table Configuration (Section 11.1 & 19) */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Bảng cấu hình Level Engine ({gameConfig.levels.length} cấp độ — có thể mở rộng)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Level bắt đầu từ 1 (0 XP), ngưỡng XP tăng dần không trùng, danh hiệu không rỗng.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {gameConfig.levels.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setGameConfig((prev) => {
                        const nextLevels = prev.levels.slice(0, -1);
                        return {
                          ...prev,
                          levels: nextLevels,
                          levelDefinitions: nextLevels,
                        };
                      });
                      setLevelConfigErrors([]);
                    }}
                    className="px-3 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl cursor-pointer"
                  >
                    Bỏ cấp cuối
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setGameConfig((prev) => {
                      const last = prev.levels[prev.levels.length - 1];
                      const nextLevelNum = (last?.level ?? 0) + 1;
                      const nextMinXp = (last?.minXp ?? 0) + 3500;
                      const nextLevels = [
                        ...prev.levels,
                        {
                          level: nextLevelNum,
                          title: `Chiến binh Cấp ${nextLevelNum}`,
                          minXp: nextMinXp,
                        },
                      ];
                      return {
                        ...prev,
                        levels: nextLevels,
                        levelDefinitions: nextLevels,
                      };
                    });
                    setLevelConfigErrors([]);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm Level mới</span>
                </button>
              </div>
            </div>

            {levelConfigErrors.length > 0 && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900 space-y-1">
                <p className="font-bold">Bảng Level chưa hợp lệ:</p>
                <ul className="list-disc pl-5 space-y-0.5">
                  {levelConfigErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-3.5 py-2.5 w-20">Level</th>
                    <th className="px-3.5 py-2.5">Danh hiệu</th>
                    <th className="px-3.5 py-2.5 w-44">XP tối thiểu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {gameConfig.levels.map((entry, idx) => (
                    <tr key={entry.level} className="bg-white">
                      <td className="px-3.5 py-2 font-mono font-extrabold text-slate-800">
                        Lv.{entry.level}
                      </td>
                      <td className="px-3.5 py-2">
                        <input
                          type="text"
                          value={entry.title}
                          onChange={(e) => {
                            const nextTitle = e.target.value;
                            setGameConfig((prev) => {
                              const nextLevels = prev.levels.map((lv, i) =>
                                i === idx ? { ...lv, title: nextTitle } : lv
                              );
                              return {
                                ...prev,
                                levels: nextLevels,
                                levelDefinitions: nextLevels,
                              };
                            });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg"
                        />
                      </td>
                      <td className="px-3.5 py-2">
                        <input
                          type="number"
                          min={0}
                          disabled={entry.level === 1}
                          value={entry.minXp}
                          onChange={(e) => {
                            const nextXp = Math.max(0, Number(e.target.value) || 0);
                            setGameConfig((prev) => {
                              const nextLevels = prev.levels.map((lv, i) =>
                                i === idx ? { ...lv, minXp: nextXp } : lv
                              );
                              return {
                                ...prev,
                                levels: nextLevels,
                                levelDefinitions: nextLevels,
                              };
                            });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs sm:text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg disabled:opacity-60"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-bold text-slate-500">Nhân vật &amp; Trang phục</p>
              <p className="text-lg font-extrabold text-slate-900 font-mono">
                {AVATAR_CATALOG.length} Avatar · {OUTFIT_CATALOG.length} Trang phục
              </p>
              <p className="text-xs text-slate-500">
                {AVATAR_CATALOG.map((a) => a.name).join(', ')}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-bold text-slate-500">Huy hiệu thành tích</p>
              <p className="text-lg font-extrabold text-slate-900 font-mono">
                {BADGE_CATALOG.length} Huy hiệu
              </p>
              <p className="text-xs text-slate-500">
                {BADGE_CATALOG.slice(0, 4).map((b) => b.name).join(', ')}...
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-bold text-slate-500">Kho vật phẩm</p>
              <p className="text-lg font-extrabold text-slate-900 font-mono">
                {ITEM_CATALOG.length} Vật phẩm
              </p>
              <p className="text-xs text-slate-500">
                {ITEM_CATALOG.map((i) => i.name).join(', ')}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-bold text-slate-500">Bản đồ &amp; Boss Challenge</p>
              <p className="text-lg font-extrabold text-slate-900 font-mono">
                {BOSS_CATALOG.length} Thử thách Boss
              </p>
              <p className="text-xs text-slate-500">
                {BOSS_CATALOG.map((b) => b.name).join(', ')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* QUESTION EDITOR MODAL */}
      {editingQuestion && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Biên tập câu hỏi"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <form
            onSubmit={handleSubmitQuestionForm}
            className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-pop-in"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                {isNewQuestion ? 'Thêm câu hỏi mới' : `Chỉnh sửa câu hỏi (Câu ${editingQuestion.order})`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Row 1: Exam, Order, Type, Topic */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="space-y-1 text-xs font-bold text-slate-700">
                  Bộ đề
                  <select
                    value={editingQuestion.examId}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, examId: e.target.value })
                    }
                    className="w-full mt-1 px-3 py-2 text-sm font-medium bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    {examSets.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.code}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-bold text-slate-700">
                  Số thứ tự câu
                  <input
                    type="number"
                    min={1}
                    value={editingQuestion.order}
                    onChange={(e) =>
                      setEditingQuestion({
                        ...editingQuestion,
                        order: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full mt-1 px-3 py-2 text-sm font-mono font-bold bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-slate-700">
                  Dạng câu hỏi
                  <select
                    value={editingQuestion.type}
                    onChange={(e) => {
                      const nextType = e.target.value as QuestionType;
                      setEditingQuestion({
                        ...editingQuestion,
                        type: nextType,
                        correctAnswer: nextType === 'mcq' ? 'A' : '',
                        options:
                          nextType === 'mcq'
                            ? editingQuestion.options?.length
                              ? editingQuestion.options
                              : ['', '', '', '']
                            : undefined,
                        dualAnswers: nextType === 'dual-fill' ? ['', ''] : undefined,
                        dualLabels: nextType === 'dual-fill' ? ['phút', 'giây'] : undefined,
                      });
                    }}
                    className="w-full mt-1 px-3 py-2 text-sm font-medium bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="mcq">Trắc nghiệm (A/B/C/D)</option>
                    <option value="fill">Điền đáp số (1 ô)</option>
                    <option value="dual-fill">Điền đáp số (2 ô)</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs font-bold text-slate-700">
                  Chuyên đề
                  <select
                    value={editingQuestion.topic}
                    onChange={(e) =>
                      setEditingQuestion({
                        ...editingQuestion,
                        topic: e.target.value as TopicId,
                      })
                    }
                    className="w-full mt-1 px-3 py-2 text-sm font-medium bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    {TOPICS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.shortName}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Prompt + Quick LaTeX Toolbar + Live Preview */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-700">
                    Đề bài (đặt công thức toán trong cặp dấu $...$ hoặc $$...$$)
                  </label>
                  <div className="flex flex-wrap items-center gap-1">
                    {MATH_SNIPPETS.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() =>
                          setEditingQuestion({
                            ...editingQuestion,
                            prompt: editingQuestion.prompt + s.insert,
                          })
                        }
                        className="px-2 py-1 text-xs font-mono font-semibold bg-slate-100 hover:bg-blue-100 text-slate-800 rounded cursor-pointer"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  required
                  rows={3}
                  value={editingQuestion.prompt}
                  onChange={(e) =>
                    setEditingQuestion({ ...editingQuestion, prompt: e.target.value })
                  }
                  placeholder="Ví dụ: Tính diện tích hình chữ nhật dài $12\text{ cm}$, rộng $5\text{ cm}$."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl outline-none"
                />

                {editingQuestion.prompt.trim() && (
                  <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 text-sm text-slate-900">
                    <span className="text-xs font-bold text-blue-700 block mb-1">
                      Xem trước công thức toán:
                    </span>
                    <MathText text={editingQuestion.prompt} />
                  </div>
                )}
              </div>

              {/* Answer section by Type */}
              {editingQuestion.type === 'mcq' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {['A', 'B', 'C', 'D'].map((letter, idx) => (
                      <label key={letter} className="space-y-1 text-xs font-bold text-slate-700">
                        Phương án {letter}
                        <input
                          type="text"
                          value={editingQuestion.options?.[idx] ?? ''}
                          onChange={(e) => {
                            const next = [...(editingQuestion.options ?? ['', '', '', ''])];
                            next[idx] = e.target.value;
                            setEditingQuestion({ ...editingQuestion, options: next });
                          }}
                          placeholder={`Nhập đáp án ${letter}...`}
                          className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                        />
                      </label>
                    ))}
                  </div>
                  <label className="block text-xs font-bold text-slate-700">
                    Đáp án đúng
                    <select
                      value={editingQuestion.correctAnswer}
                      onChange={(e) =>
                        setEditingQuestion({ ...editingQuestion, correctAnswer: e.target.value })
                      }
                      className="ml-3 px-3 py-1.5 text-sm font-bold bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-lg"
                    >
                      {['A', 'B', 'C', 'D'].map((l) => (
                        <option key={l} value={l}>
                          Đáp án {l}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              {editingQuestion.type === 'fill' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1 text-xs font-bold text-slate-700">
                    Đáp số chính xác
                    <input
                      required
                      type="text"
                      value={editingQuestion.correctAnswer}
                      onChange={(e) =>
                        setEditingQuestion({ ...editingQuestion, correctAnswer: e.target.value })
                      }
                      placeholder="VD: 7500 hoặc <"
                      className="w-full mt-1 px-3 py-2 text-sm font-mono font-bold bg-emerald-50 border border-emerald-300 rounded-lg"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-bold text-slate-700">
                    Chữ trước ô nhập (tùy chọn)
                    <input
                      type="text"
                      value={editingQuestion.inputPrefix ?? ''}
                      onChange={(e) =>
                        setEditingQuestion({ ...editingQuestion, inputPrefix: e.target.value })
                      }
                      placeholder="VD: Lớp đó có"
                      className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-bold text-slate-700">
                    Đơn vị sau ô nhập (tùy chọn)
                    <input
                      type="text"
                      value={editingQuestion.inputSuffix ?? ''}
                      onChange={(e) =>
                        setEditingQuestion({ ...editingQuestion, inputSuffix: e.target.value })
                      }
                      placeholder="VD: cm², kg, tuổi"
                      className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                    />
                  </label>
                </div>
              )}

              {editingQuestion.type === 'dual-fill' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <label className="text-xs font-bold text-slate-700">
                    Đáp án ô 1
                    <input
                      required
                      type="text"
                      value={editingQuestion.dualAnswers?.[0] ?? ''}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          dualAnswers: [e.target.value, editingQuestion.dualAnswers?.[1] ?? ''],
                        })
                      }
                      className="w-full mt-1 px-3 py-2 text-sm font-mono font-bold bg-emerald-50 border border-emerald-300 rounded-lg"
                    />
                  </label>
                  <label className="text-xs font-bold text-slate-700">
                    Đơn vị ô 1
                    <input
                      type="text"
                      value={editingQuestion.dualLabels?.[0] ?? ''}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          dualLabels: [e.target.value, editingQuestion.dualLabels?.[1] ?? ''],
                        })
                      }
                      className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                    />
                  </label>
                  <label className="text-xs font-bold text-slate-700">
                    Đáp án ô 2
                    <input
                      required
                      type="text"
                      value={editingQuestion.dualAnswers?.[1] ?? ''}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          dualAnswers: [editingQuestion.dualAnswers?.[0] ?? '', e.target.value],
                        })
                      }
                      className="w-full mt-1 px-3 py-2 text-sm font-mono font-bold bg-emerald-50 border border-emerald-300 rounded-lg"
                    />
                  </label>
                  <label className="text-xs font-bold text-slate-700">
                    Đơn vị ô 2
                    <input
                      type="text"
                      value={editingQuestion.dualLabels?.[1] ?? ''}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          dualLabels: [editingQuestion.dualLabels?.[0] ?? '', e.target.value],
                        })
                      }
                      className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                    />
                  </label>
                </div>
              )}

              {/* Diagram Picker & Custom SVG */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-700">
                  Hình vẽ toán học minh họa (tùy chọn)
                  <select
                    value={editingQuestion.diagram?.kind ?? 'none'}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'none') {
                        setEditingQuestion({ ...editingQuestion, diagram: undefined });
                      } else {
                        const kind = val as DiagramKind;
                        const nextDiag: DiagramConfig = {
                          kind,
                          customSvg:
                            kind === 'custom-svg'
                              ? editingQuestion.diagram?.customSvg ??
                                '<svg viewBox="0 0 240 120" width="240" height="120" xmlns="http://www.w3.org/2000/svg"><rect x="30" y="20" width="180" height="80" fill="#DBEAFE" stroke="#1E3A8A" stroke-width="2" /><text x="120" y="65" text-anchor="middle" font-size="14" font-weight="bold">Hình chữ nhật</text></svg>'
                              : undefined,
                          clockData:
                            kind === 'clock-face'
                              ? editingQuestion.diagram?.clockData ?? { hours: 9, minutes: 0 }
                              : undefined,
                        };
                        setEditingQuestion({ ...editingQuestion, diagram: nextDiag });
                      }
                    }}
                    className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="none">— Không kèm hình vẽ —</option>
                    {Object.entries(DIAGRAM_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>

                {editingQuestion.diagram?.kind === 'custom-svg' && (
                  <label className="block text-xs font-bold text-slate-700">
                    Mã SVG hình vẽ (vector sắc nét)
                    <textarea
                      rows={4}
                      value={editingQuestion.diagram.customSvg ?? ''}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          diagram: {
                            kind: 'custom-svg',
                            customSvg: e.target.value,
                          },
                        })
                      }
                      className="w-full mt-1 px-3 py-2 font-mono text-xs bg-slate-50 border border-slate-300 rounded-lg"
                    />
                  </label>
                )}

                {editingQuestion.diagram && (
                  <MathDiagram diagram={editingQuestion.diagram} showSolution={false} />
                )}
              </div>

              {/* Teacher Explanation */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Hướng dẫn giải chi tiết (hiển thị sau khi học sinh trả lời)
                </label>
                <textarea
                  rows={3}
                  value={editingQuestion.explanation}
                  onChange={(e) =>
                    setEditingQuestion({ ...editingQuestion, explanation: e.target.value })
                  }
                  placeholder="Viết từng bước giải dễ hiểu cho học sinh lớp 4..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl outline-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="px-4 py-2 text-sm font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="btn-tactile px-5 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl border-b-2 border-blue-800 cursor-pointer"
              >
                Lưu câu hỏi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EXAM SET EDITOR MODAL */}
      {editingExam && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Biên tập bộ đề"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSubmitExamForm}
            className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 animate-pop-in"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">Thông tin Bộ đề thi</h2>
              <button
                type="button"
                onClick={() => setEditingExam(null)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-bold text-slate-700">
                Mã đề (ngắn gọn)
                <input
                  required
                  type="text"
                  value={editingExam.code}
                  onChange={(e) => setEditingExam({ ...editingExam, code: e.target.value })}
                  className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                />
              </label>
              <label className="text-xs font-bold text-slate-700">
                Thời gian thi (phút)
                <input
                  required
                  type="number"
                  min={5}
                  max={120}
                  value={editingExam.durationMinutes}
                  onChange={(e) =>
                    setEditingExam({
                      ...editingExam,
                      durationMinutes: Math.max(5, Number(e.target.value) || 30),
                    })
                  }
                  className="w-full mt-1 px-3 py-2 text-sm font-mono font-bold bg-slate-50 border border-slate-300 rounded-lg"
                />
              </label>
            </div>

            <label className="block text-xs font-bold text-slate-700">
              Tên đầy đủ của bộ đề
              <input
                required
                type="text"
                value={editingExam.title}
                onChange={(e) => setEditingExam({ ...editingExam, title: e.target.value })}
                className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              />
            </label>

            <label className="block text-xs font-bold text-slate-700">
              Mô tả nội dung kiến thức
              <textarea
                rows={3}
                value={editingExam.description}
                onChange={(e) => setEditingExam({ ...editingExam, description: e.target.value })}
                className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              />
            </label>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingExam(null)}
                className="px-4 py-2 text-sm font-bold text-slate-700 bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="btn-tactile px-5 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl border-b-2 border-blue-800 cursor-pointer"
              >
                Lưu bộ đề
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RESET CONFIRMATION MODAL */}
      {confirmReset && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 animate-pop-in">
            <h2 className="text-lg font-extrabold text-slate-900">Khôi phục ngân hàng đề gốc?</h2>
            <p className="text-sm text-slate-600">
              Toàn bộ {DEFAULT_EXAM_SETS.length} bộ đề chuẩn ({DEFAULT_QUESTIONS.length} câu hỏi) sẽ được khôi phục nguyên bản. Các chỉnh sửa cục bộ chưa xuất JSON sẽ bị ghi đè.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 text-sm font-bold text-slate-700 bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDefault();
                  setConfirmReset(false);
                  notify(
                    `Đã khôi phục nguyên bản ${DEFAULT_EXAM_SETS.length} bộ đề chuẩn (${DEFAULT_QUESTIONS.length} câu hỏi).`
                  );
                }}
                className="px-4 py-2 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
              >
                Khôi phục ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
