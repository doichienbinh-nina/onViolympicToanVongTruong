import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  FlaskConical,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import { ExamSet, Question, TopicId } from '../types/quiz';
import { TOPICS } from '../data/defaultBank';
import { MATH_LAB_ZONES, SIMULATION_TEMPLATES, TEMPLATE_LIST } from './SimulationRegistry';
import { SimulationEngine } from './SimulationEngine';
import { MathLabZoneId, SimulationRecord, SimulationTemplateId } from './types';

interface MathLabHubProps {
  exams: ExamSet[];
  questions: Question[];
  simulations: SimulationRecord[];
  initialTopicId?: TopicId | null;
  onBackHome: () => void;
  onPracticeQuestion?: (examId: string, questionId: string) => void;
}

type BrowseTab = 'zones' | 'lessons' | 'topics' | 'templates' | 'catalog';

const SUBJECT_TABS = [
  { id: 'math', label: 'Toán Lớp 4', active: true },
  { id: 'science', label: 'Khoa học (Sắp mở)', active: false },
  { id: 'history-geo', label: 'Lịch sử & Địa lí (Sắp mở)', active: false },
  { id: 'technology', label: 'Công nghệ (Sắp mở)', active: false },
];

export function createSandboxRecord(templateId: SimulationTemplateId): SimulationRecord {
  const meta = SIMULATION_TEMPLATES[templateId];
  const now = new Date().toISOString();
  return {
    simulationId: `sandbox-${templateId}`,
    templateId,
    templateVersion: meta.templateVersion,
    subjectId: meta.subjectId,
    zoneId: meta.zoneId,
    lessonIds: [],
    topicIds: meta.topicIds,
    questionIds: [],
    questionVersionId: 'sandbox-v2',
    title: meta.title,
    description: meta.description,
    parameters: { ...meta.defaultParameters },
    unknowns: [...meta.defaultUnknowns],
    interactionConfig: {
      allowDrag: true,
      allowSliders: true,
      allowStepPlayback: meta.supportsPlayback,
      allowTools: true,
      lockGivensInQuiz: false,
      showMeasureReadoutInVisualize: true,
    },
    accessMode: 'explore_sandbox',
    revealRules: {
      allowTypeABeforeAnswer: true,
      allowInExamMode: false,
      requireSequentialSteps: true,
      hiddenKeysInVisualize: [],
    },
    hintSteps: meta.defaultHintSteps,
    sourceReference: 'Phòng thí nghiệm Toán học Lớp 4 – Math Lab',
    reviewStatus: 'APPROVED',
    publicationStatus: 'published',
    createdAt: now,
    updatedAt: now,
  };
}

export const MathLabHub: React.FC<MathLabHubProps> = ({
  exams,
  questions,
  simulations,
  initialTopicId,
  onBackHome,
  onPracticeQuestion,
}) => {
  const [browseTab, setBrowseTab] = useState<BrowseTab>(initialTopicId ? 'topics' : 'zones');
  const [selectedZone, setSelectedZone] = useState<MathLabZoneId>('word-problems');
  const [selectedExamId, setSelectedExamId] = useState<string>(exams[0]?.id ?? '');
  const [selectedTopic, setSelectedTopic] = useState<TopicId>(initialTopicId ?? 'word-problems');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRecord, setActiveRecord] = useState<SimulationRecord>(() =>
    createSandboxRecord('SUM_DIFFERENCE_BAR_MODEL')
  );

  const visibleSims = useMemo(
    () => simulations.filter((s) => s.publicationStatus === 'published'),
    [simulations]
  );

  const questionMap = useMemo(() => {
    const map = new Map<string, Question>();
    questions.forEach((q) => map.set(q.id, q));
    return map;
  }, [questions]);

  const examMap = useMemo(() => {
    const map = new Map<string, ExamSet>();
    exams.forEach((e) => map.set(e.id, e));
    return map;
  }, [exams]);

  const zoneTemplates = useMemo(
    () => TEMPLATE_LIST.filter((t) => t.zoneId === selectedZone),
    [selectedZone]
  );

  const zoneLinkedSims = useMemo(
    () => visibleSims.filter((s) => s.zoneId === selectedZone).slice(0, 18),
    [visibleSims, selectedZone]
  );

  const lessonSims = useMemo(
    () => visibleSims.filter((s) => s.lessonIds.includes(selectedExamId)),
    [visibleSims, selectedExamId]
  );

  const topicSims = useMemo(
    () => visibleSims.filter((s) => s.topicIds.includes(selectedTopic)),
    [visibleSims, selectedTopic]
  );

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? visibleSims.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.sourceReference.toLowerCase().includes(q) ||
            s.templateId.toLowerCase().includes(q)
        )
      : visibleSims;
    return list.slice(0, 40);
  }, [visibleSims, searchQuery]);

  const linkedQuestion =
    activeRecord.questionIds.length > 0 ? questionMap.get(activeRecord.questionIds[0]) : undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-indigo-50 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-700 hover:text-blue-900"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại Trang chủ
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                <FlaskConical className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  MATH LAB – PHÒNG THÍ NGHIỆM TOÁN HỌC
                </h1>
                <p className="text-xs sm:text-sm font-semibold text-slate-600">
                  Khám phá 8 khu vực thực hành tương tác · 25 mô hình chuẩn Toán Lớp 4 · Không tính vào điểm bài thi
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SUBJECT_TABS.map((subj) => (
              <span
                key={subj.id}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  subj.active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white/70 text-slate-400 border-slate-200'
                }`}
              >
                {subj.label}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-4">
          {([
            ['zones', '8 Khu vực Math Lab', Compass],
            ['lessons', 'Theo Bộ đề (Bài học)', BookOpen],
            ['topics', 'Theo Chuyên đề', Layers],
            ['templates', '25 Dạng mô hình', FlaskConical],
            ['catalog', `Kho mô phỏng câu hỏi (${visibleSims.length})`, Sparkles],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setBrowseTab(id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                browseTab === id
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-blue-50/40'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          {browseTab === 'zones' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {MATH_LAB_ZONES.map((zone) => {
                  const active = selectedZone === zone.id;
                  const count = visibleSims.filter((s) => s.zoneId === zone.id).length;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => {
                        setSelectedZone(zone.id);
                        const firstTpl = TEMPLATE_LIST.find((t) => t.zoneId === zone.id);
                        if (firstTpl) setActiveRecord(createSandboxRecord(firstTpl.templateId));
                      }}
                      className={`text-left rounded-2xl border-2 p-3 transition-all ${
                        active
                          ? `${zone.accentBg} ${zone.accentBorder} ring-2 ring-blue-200`
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className={`text-xs font-black ${active ? zone.accentText : 'text-slate-900'}`}>
                        {zone.name}
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500 mt-1">
                        {TEMPLATE_LIST.filter((t) => t.zoneId === zone.id).length} mô hình · {count} bài toán
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Mô hình thực hành tự do trong khu vực
                </div>
                <div className="space-y-2">
                  {zoneTemplates.map((tpl) => (
                    <button
                      key={tpl.templateId}
                      type="button"
                      onClick={() => setActiveRecord(createSandboxRecord(tpl.templateId))}
                      className={`w-full text-left rounded-xl border p-3 transition-colors ${
                        activeRecord.simulationId === `sandbox-${tpl.templateId}`
                          ? 'border-blue-500 bg-blue-50/60'
                          : 'border-slate-200 hover:border-blue-300 bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-slate-900">{tpl.title}</span>
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                          Sandbox
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{tpl.description}</p>
                    </button>
                  ))}
                </div>

                {zoneLinkedSims.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Bài toán tiêu biểu có sẵn mô phỏng ({zoneLinkedSims.length})
                    </div>
                    <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                      {zoneLinkedSims.map((sim) => (
                        <button
                          key={sim.simulationId}
                          type="button"
                          onClick={() => setActiveRecord(sim)}
                          className={`w-full text-left rounded-xl border px-3 py-2 text-xs transition-colors ${
                            activeRecord.simulationId === sim.simulationId
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-950 font-bold'
                              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold'
                          }`}
                        >
                          <div className="truncate">{sim.title}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 truncate">{sim.sourceReference}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {browseTab === 'lessons' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <label className="block text-xs font-extrabold text-slate-700">
                Chọn Bộ đề ({exams.length} bộ đề chuẩn):
                <select
                  value={selectedExamId}
                  onChange={(e) => setSelectedExamId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800"
                >
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.code} — {ex.title}
                    </option>
                  ))}
                </select>
              </label>

              <div className="text-xs font-bold text-slate-500">
                Có {lessonSims.length} mô phỏng tương tác thuộc bộ đề này:
              </div>
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {lessonSims.map((sim) => (
                  <button
                    key={sim.simulationId}
                    type="button"
                    onClick={() => setActiveRecord(sim)}
                    className={`w-full text-left rounded-xl border p-3 transition-colors ${
                      activeRecord.simulationId === sim.simulationId
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-slate-900">{sim.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{sim.sourceReference}</div>
                  </button>
                ))}
                {lessonSims.length === 0 && (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    Bộ đề này chưa có mô phỏng gắn sẵn — em có thể thử 25 dạng mô hình ở mục bên cạnh!
                  </p>
                )}
              </div>
            </div>
          )}

          {browseTab === 'topics' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {TOPICS.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedTopic(topic.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                      selectedTopic === topic.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {topic.name}
                  </button>
                ))}
              </div>
              <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
                {topicSims.slice(0, 35).map((sim) => (
                  <button
                    key={sim.simulationId}
                    type="button"
                    onClick={() => setActiveRecord(sim)}
                    className={`w-full text-left rounded-xl border p-3 transition-colors ${
                      activeRecord.simulationId === sim.simulationId
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-slate-900">{sim.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{sim.sourceReference}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {browseTab === 'templates' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 max-h-[560px] overflow-y-auto">
              {TEMPLATE_LIST.map((tpl, idx) => (
                <button
                  key={tpl.templateId}
                  type="button"
                  onClick={() => setActiveRecord(createSandboxRecord(tpl.templateId))}
                  className={`w-full text-left rounded-xl border p-3 transition-colors ${
                    activeRecord.templateId === tpl.templateId
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900">
                      {idx + 1}. {tpl.title}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-slate-500">{tpl.shortTitle}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">{tpl.description}</p>
                </button>
              ))}
            </div>
          )}

          {browseTab === 'catalog' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm theo dạng toán, tên bộ đề hoặc từ khóa..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800"
                />
              </div>
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {filteredCatalog.map((sim) => (
                  <button
                    key={sim.simulationId}
                    type="button"
                    onClick={() => setActiveRecord(sim)}
                    className={`w-full text-left rounded-xl border p-3 transition-colors ${
                      activeRecord.simulationId === sim.simulationId
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-slate-900">{sim.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{sim.sourceReference}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {linkedQuestion && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                  Bài toán gắn kèm · {examMap.get(linkedQuestion.examId)?.code ?? linkedQuestion.examId} (Câu {linkedQuestion.order})
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 line-clamp-3">
                  {linkedQuestion.prompt}
                </p>
              </div>
              {onPracticeQuestion && (
                <button
                  type="button"
                  onClick={() => onPracticeQuestion(linkedQuestion.examId, linkedQuestion.id)}
                  className="shrink-0 px-3 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
                >
                  Làm câu hỏi này
                </button>
              )}
            </div>
          )}

          <SimulationEngine
            record={activeRecord}
            effectiveMode="explore_sandbox"
            canSwitchToGuided={true}
            onRequestModeChange={(nextMode) =>
              setActiveRecord((prev) => ({ ...prev, accessMode: nextMode }))
            }
          />
        </div>
      </div>
    </div>
  );
};
