import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Save,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ExamSet, Question, TopicId } from '../../types/quiz';
import { TOPICS } from '../../data/defaultBank';
import { MATH_LAB_ZONES, SIMULATION_TEMPLATES, TEMPLATE_LIST } from '../SimulationRegistry';
import { validateSimulationRecord } from '../SimulationParameterValidator';
import { SimulationEngine } from '../SimulationEngine';
import {
  SimulationAccessMode,
  SimulationHintStep,
  SimulationRecord,
  SimulationTemplateId,
} from '../types';

interface SimulationBuilderProps {
  initialRecord?: SimulationRecord | null;
  exams: ExamSet[];
  questions: Question[];
  onSave: (record: SimulationRecord) => void;
  onCancel: () => void;
}

function buildFreshRecord(templateId: SimulationTemplateId = 'SUM_DIFFERENCE_BAR_MODEL'): SimulationRecord {
  const meta = SIMULATION_TEMPLATES[templateId];
  const now = new Date().toISOString();
  return {
    simulationId: `sim-${Date.now()}`,
    templateId,
    templateVersion: meta.templateVersion,
    subjectId: 'math',
    zoneId: meta.zoneId,
    lessonIds: [],
    topicIds: [...meta.topicIds],
    questionIds: [],
    questionVersionId: 'v2',
    title: meta.title,
    description: meta.description,
    parameters: { ...meta.defaultParameters },
    unknowns: [...meta.defaultUnknowns],
    interactionConfig: {
      allowDrag: true,
      allowSliders: true,
      allowStepPlayback: meta.supportsPlayback,
      allowTools: true,
      lockGivensInQuiz: true,
      showMeasureReadoutInVisualize: false,
    },
    accessMode: 'visualize_only',
    revealRules: {
      allowTypeABeforeAnswer: true,
      allowInExamMode: false,
      requireSequentialSteps: true,
      hiddenKeysInVisualize: [],
    },
    hintSteps: [
      { ...meta.defaultHintSteps[0] },
      { ...meta.defaultHintSteps[1] },
      { ...meta.defaultHintSteps[2] },
    ],
    sourceReference: 'Giáo viên tạo mới trong Simulation Builder',
    reviewStatus: 'DRAFT',
    publicationStatus: 'unpublished',
    createdAt: now,
    updatedAt: now,
    isAutoSuggested: false,
  };
}

export const SimulationBuilder: React.FC<SimulationBuilderProps> = ({
  initialRecord,
  exams,
  questions,
  onSave,
  onCancel,
}) => {
  const [draft, setDraft] = useState<SimulationRecord>(() =>
    initialRecord
      ? {
          ...initialRecord,
          parameters: { ...initialRecord.parameters },
          revealRules: { ...initialRecord.revealRules },
          interactionConfig: { ...initialRecord.interactionConfig },
          hintSteps: [
            { ...initialRecord.hintSteps[0] },
            { ...initialRecord.hintSteps[1] },
            { ...initialRecord.hintSteps[2] },
          ],
          isAutoSuggested: false,
        }
      : buildFreshRecord()
  );
  const [previewMode, setPreviewMode] = useState<SimulationAccessMode>('visualize_only');
  const [questionSearch, setQuestionSearch] = useState('');

  const meta = SIMULATION_TEMPLATES[draft.templateId];
  const validation = useMemo(() => validateSimulationRecord(draft), [draft]);

  const matchingQuestions = useMemo(() => {
    const q = questionSearch.trim().toLowerCase();
    const list = draft.lessonIds.length > 0
      ? questions.filter((item) => draft.lessonIds.includes(item.examId))
      : questions;
    if (!q) return list.slice(0, 30);
    return list
      .filter(
        (item) =>
          item.id.toLowerCase().includes(q) ||
          item.prompt.toLowerCase().includes(q) ||
          `câu ${item.order}`.includes(q)
      )
      .slice(0, 30);
  }, [questions, draft.lessonIds, questionSearch]);

  const handleChangeTemplate = (nextTpl: SimulationTemplateId) => {
    const nextMeta = SIMULATION_TEMPLATES[nextTpl];
    setDraft((prev) => ({
      ...prev,
      templateId: nextTpl,
      templateVersion: nextMeta.templateVersion,
      zoneId: nextMeta.zoneId,
      topicIds: prev.topicIds.length ? prev.topicIds : [...nextMeta.topicIds],
      title: prev.title === meta.title ? nextMeta.title : prev.title,
      description: nextMeta.description,
      parameters: { ...nextMeta.defaultParameters },
      unknowns: [...nextMeta.defaultUnknowns],
      hintSteps: [
        { ...nextMeta.defaultHintSteps[0] },
        { ...nextMeta.defaultHintSteps[1] },
        { ...nextMeta.defaultHintSteps[2] },
      ],
    }));
  };

  const updateParam = (key: string, val: unknown) => {
    setDraft((prev) => ({
      ...prev,
      parameters: { ...prev.parameters, [key]: val },
    }));
  };

  const updateHint = (idx: 0 | 1 | 2, patch: Partial<SimulationHintStep>) => {
    setDraft((prev) => {
      const next: [SimulationHintStep, SimulationHintStep, SimulationHintStep] = [
        { ...prev.hintSteps[0] },
        { ...prev.hintSteps[1] },
        { ...prev.hintSteps[2] },
      ];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, hintSteps: next };
    });
  };

  const handleFinalize = (publish: boolean) => {
    if (!validation.valid) return;
    const now = new Date().toISOString();
    const safeId = draft.simulationId.startsWith('auto-')
      ? `custom-${draft.simulationId.slice(5)}`
      : draft.simulationId;
    onSave({
      ...draft,
      simulationId: safeId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64),
      parameters: validation.sanitized,
      reviewStatus: publish ? 'APPROVED' : 'DRAFT',
      publicationStatus: publish ? 'published' : 'unpublished',
      updatedAt: now,
      isAutoSuggested: false,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Trình tạo mô phỏng không cần code (Simulation Builder)"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-6xl w-full max-h-[94vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Simulation Builder — Tạo / Biên tập Mô phỏng (10 bước không cần code)
            </h2>
            <p className="text-xs text-slate-500">
              Kiểm duyệt tự động thông số toán học &amp; quy tắc bảo vệ kết quả trước khi xuất bản cho học sinh.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-9 h-9 rounded-lg border border-slate-200 inline-flex items-center justify-center text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: 2 Columns (Left Form Steps 1–7, Right Live Preview & Validation Steps 8–10) */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Configuration Column */}
          <div className="lg:col-span-6 space-y-5">
            {/* Steps 1–3: Subject, Zone, Template */}
            <section className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
              <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
                Bước 1–3 · Môn học, Khu vực &amp; Chọn Mẫu Mô phỏng
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="text-xs font-bold text-slate-700">
                  Môn học
                  <select
                    value={draft.subjectId}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, subjectId: e.target.value as SimulationRecord['subjectId'] }))
                    }
                    className="w-full mt-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl"
                  >
                    <option value="math">Toán học (Lớp 4)</option>
                    <option value="science">Khoa học (Mở rộng)</option>
                    <option value="history-geo">Lịch sử &amp; Địa lí</option>
                    <option value="technology">Công nghệ</option>
                  </select>
                </label>

                <label className="text-xs font-bold text-slate-700">
                  Khu vực Math Lab
                  <select
                    value={draft.zoneId}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, zoneId: e.target.value as SimulationRecord['zoneId'] }))
                    }
                    className="w-full mt-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl"
                  >
                    {MATH_LAB_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block text-xs font-bold text-slate-700">
                Mẫu Mô phỏng (25 Templates chuẩn)
                <select
                  value={draft.templateId}
                  onChange={(e) => handleChangeTemplate(e.target.value as SimulationTemplateId)}
                  className="w-full mt-1 px-3 py-2 text-sm font-bold bg-white border border-slate-300 rounded-xl"
                >
                  {TEMPLATE_LIST.map((t) => (
                    <option key={t.templateId} value={t.templateId}>
                      {t.title} ({t.templateId})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Tiêu đề hiển thị cho học sinh
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl"
                />
              </label>
            </section>

            {/* Step 2b: Link to ExamSet, Topic, and Question */}
            <section className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
              <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
                Gắn vào Bộ đề, Chuyên đề &amp; Câu hỏi
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="text-xs font-bold text-slate-700">
                  Bộ đề liên kết
                  <select
                    value={draft.lessonIds[0] ?? ''}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, lessonIds: e.target.value ? [e.target.value] : [] }))
                    }
                    className="w-full mt-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl"
                  >
                    <option value="">— Dùng chung toàn Math Lab —</option>
                    {exams.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.code} — {ex.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-xs font-bold text-slate-700">
                  Chuyên đề
                  <select
                    value={draft.topicIds[0] ?? 'word-problems'}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, topicIds: [e.target.value as TopicId] }))
                    }
                    className="w-full mt-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl"
                  >
                    {TOPICS.map((topic) => (
                      <option key={topic.id} value={topic.id}>
                        {topic.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Gắn trực tiếp vào Câu hỏi (tùy chọn)
                  <input
                    type="text"
                    value={questionSearch}
                    onChange={(e) => setQuestionSearch(e.target.value)}
                    placeholder="Lọc nhanh theo mã câu hoặc nội dung..."
                    className="w-full mt-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </label>
                <select
                  value={draft.questionIds[0] ?? ''}
                  onChange={(e) => {
                    const qid = e.target.value;
                    const found = questions.find((q) => q.id === qid);
                    setDraft((p) => ({
                      ...p,
                      questionIds: qid ? [qid] : [],
                      lessonIds: found ? [found.examId] : p.lessonIds,
                      sourceReference: found ? `${found.examId} · Câu ${found.order}` : p.sourceReference,
                    }));
                  }}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl"
                >
                  <option value="">— Không gắn câu hỏi cụ thể —</option>
                  {matchingQuestions.map((q) => (
                    <option key={q.id} value={q.id}>
                      [{q.examId} · Câu {q.order}] {q.prompt.slice(0, 75)}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* Steps 4–5: Dynamic Parameters Form */}
            <section className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
              <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
                Bước 4–5 · Thông số Toán học của Mẫu ({meta.shortTitle})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {meta.fieldSpecs.map((spec) => {
                  const rawVal = draft.parameters[spec.key];
                  if (spec.kind === 'select') {
                    return (
                      <label key={spec.key} className="text-xs font-bold text-slate-700">
                        {spec.label}
                        <select
                          value={String(rawVal ?? '')}
                          onChange={(e) => updateParam(spec.key, e.target.value)}
                          className="w-full mt-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl"
                        >
                          {spec.options?.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    );
                  }
                  if (spec.kind === 'boolean') {
                    return (
                      <label
                        key={spec.key}
                        className="flex items-center gap-2 text-xs font-bold text-slate-700 pt-4"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(rawVal)}
                          onChange={(e) => updateParam(spec.key, e.target.checked)}
                          className="w-4 h-4 accent-blue-600"
                        />
                        {spec.label}
                      </label>
                    );
                  }
                  if (spec.kind === 'number-list') {
                    const str = Array.isArray(rawVal) ? rawVal.join(', ') : String(rawVal ?? '');
                    return (
                      <label key={spec.key} className="text-xs font-bold text-slate-700 sm:col-span-2">
                        {spec.label}
                        <input
                          type="text"
                          value={str}
                          onChange={(e) => {
                            const nums = e.target.value
                              .split(/[,;\s]+/)
                              .map((s) => Number(s.trim()))
                              .filter((n) => Number.isFinite(n));
                            updateParam(spec.key, nums.length > 0 ? nums : e.target.value);
                          }}
                          className="w-full mt-1 px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-xl"
                        />
                      </label>
                    );
                  }
                  if (spec.kind === 'number') {
                    return (
                      <label key={spec.key} className="text-xs font-bold text-slate-700">
                        {spec.label}
                        <input
                          type="number"
                          min={spec.min}
                          max={spec.max}
                          step={spec.step ?? 1}
                          value={Number(rawVal ?? 0)}
                          onChange={(e) => updateParam(spec.key, Number(e.target.value))}
                          className="w-full mt-1 px-3 py-2 text-sm font-mono font-bold bg-white border border-slate-300 rounded-xl"
                        />
                      </label>
                    );
                  }
                  return (
                    <label key={spec.key} className="text-xs font-bold text-slate-700">
                      {spec.label}
                      <input
                        type="text"
                        value={String(rawVal ?? '')}
                        onChange={(e) => updateParam(spec.key, e.target.value)}
                        className="w-full mt-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl"
                      />
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Steps 6–7: Reveal Rules & 3 Sequential Hints */}
            <section className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
              <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
                Bước 6–7 · Quy tắc Bảo vệ Kết quả &amp; 3 Bước Hướng dẫn Giải
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-700">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={draft.revealRules.allowTypeABeforeAnswer}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        revealRules: { ...p.revealRules, allowTypeABeforeAnswer: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 accent-blue-600"
                  />
                  Cho phép mở Loại A (Trực quan đề bài) trước khi trả lời
                </label>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                  Tự động khóa trong Chế độ Thi thử
                </span>
              </div>

              <div className="space-y-2">
                {([0, 1, 2] as const).map((idx) => (
                  <div key={idx} className="rounded-xl bg-white border border-slate-200 p-3 space-y-1.5">
                    <div className="text-xs font-extrabold text-emerald-800">
                      Bước {idx + 1} (mở khóa tuần tự sau khi trả lời)
                    </div>
                    <input
                      type="text"
                      value={draft.hintSteps[idx].title}
                      onChange={(e) => updateHint(idx, { title: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs font-bold border border-slate-200 rounded-lg"
                    />
                    <textarea
                      rows={2}
                      value={draft.hintSteps[idx].content}
                      onChange={(e) => updateHint(idx, { content: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Live Preview + Validation Column (Steps 8–10) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <Eye className="w-4 h-4 text-blue-600" />
                Bước 8 · Xem trước trực tiếp (Live Preview)
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                {([
                  ['visualize_only', 'Loại A (Đề bài)'],
                  ['guided_solution', 'Loại B (3 bước)'],
                  ['explore_sandbox', 'Loại C (Math Lab)'],
                ] as const).map(([m, lbl]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPreviewMode(m)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                      previewMode === m ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <SimulationEngine
              record={{ ...draft, parameters: validation.sanitized }}
              effectiveMode={previewMode}
              compact
            />

            {/* Step 9: Deterministic Validation Panel */}
            <div
              className={`rounded-2xl border p-4 space-y-2 ${
                validation.valid
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : 'border-rose-200 bg-rose-50/70'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-extrabold">
                {validation.valid ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-900">
                      Bước 9 · Kiểm duyệt toán học &amp; sư phạm ĐẠT (sẵn sàng xuất bản)
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span className="text-rose-900">
                      Bước 9 · Phát hiện {validation.errors.length} lỗi cần sửa trước khi xuất bản
                    </span>
                  </>
                )}
              </div>
              {validation.errors.map((err, i) => (
                <p key={i} className="text-xs font-semibold text-rose-800">
                  • {err}
                </p>
              ))}
              {validation.warnings.map((warn, i) => (
                <p key={i} className="text-xs font-semibold text-amber-800">
                  • Lưu ý: {warn}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions (Step 10) */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-500">
            Bước 10 · Lưu bản nháp hoặc Xuất bản ngay cho toàn bộ học sinh
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-100"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={!validation.valid}
              onClick={() => handleFinalize(false)}
              className="px-4 py-2 rounded-xl border border-blue-300 bg-blue-50 text-xs sm:text-sm font-bold text-blue-800 hover:bg-blue-100 disabled:opacity-40"
            >
              Lưu bản nháp
            </button>
            <button
              type="button"
              disabled={!validation.valid}
              onClick={() => handleFinalize(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold hover:bg-emerald-700 disabled:opacity-40"
            >
              <Save className="w-4 h-4" />
              Duyệt &amp; Xuất bản
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
