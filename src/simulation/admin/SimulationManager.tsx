import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ExamSet, Question } from '../../types/quiz';
import { MATH_LAB_ZONES, SIMULATION_TEMPLATES } from '../SimulationRegistry';
import { classifyQuestionToSimulation } from '../SimulationClassificationService';
import { validateSimulationRecord } from '../SimulationParameterValidator';
import { downloadStandaloneSimulationHtml } from '../StandaloneHtmlExporter';
import { SimulationEngine } from '../SimulationEngine';
import { SimulationBuilder } from './SimulationBuilder';
import { MathLabZoneId, SimulationRecord } from '../types';

interface SimulationManagerProps {
  exams: ExamSet[];
  questions: Question[];
  simulations: SimulationRecord[];
  onSaveSimulation: (record: SimulationRecord) => void;
  onBatchSaveSimulations: (records: SimulationRecord[]) => void;
  onDeleteSimulation: (simulationId: string) => void;
}

export const SimulationManager: React.FC<SimulationManagerProps> = ({
  exams,
  questions,
  simulations,
  onSaveSimulation,
  onBatchSaveSimulations,
  onDeleteSimulation,
}) => {
  const [zoneFilter, setZoneFilter] = useState<'all' | MathLabZoneId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'unpublished' | 'hidden'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'custom' | 'auto'>('all');
  const [search, setSearch] = useState('');
  const [builderRecord, setBuilderRecord] = useState<SimulationRecord | null | undefined>(undefined);
  const [previewRecord, setPreviewRecord] = useState<SimulationRecord | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return simulations.filter((s) => {
      if (zoneFilter !== 'all' && s.zoneId !== zoneFilter) return false;
      if (statusFilter !== 'all' && s.publicationStatus !== statusFilter) return false;
      if (sourceFilter === 'custom' && s.isAutoSuggested) return false;
      if (sourceFilter === 'auto' && !s.isAutoSuggested) return false;
      if (q) {
        const hay = `${s.title} ${s.templateId} ${s.sourceReference} ${s.questionIds.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [simulations, zoneFilter, statusFilter, sourceFilter, search]);

  const customCount = simulations.filter((s) => !s.isAutoSuggested).length;
  const publishedCount = simulations.filter((s) => s.publicationStatus === 'published').length;

  const handleTogglePublish = (sim: SimulationRecord) => {
    const nextStatus = sim.publicationStatus === 'published' ? 'hidden' : 'published';
    const safeId = sim.simulationId.startsWith('auto-')
      ? `custom-${sim.simulationId.slice(5)}`
      : sim.simulationId;
    onSaveSimulation({
      ...sim,
      simulationId: safeId,
      publicationStatus: nextStatus,
      reviewStatus: nextStatus === 'published' ? 'APPROVED' : sim.reviewStatus,
      updatedAt: new Date().toISOString(),
      isAutoSuggested: false,
    });
    flash(nextStatus === 'published' ? 'Đã xuất bản mô phỏng cho học sinh.' : 'Đã ẩn mô phỏng khỏi giao diện học sinh.');
  };

  const handleDuplicate = (sim: SimulationRecord) => {
    const now = new Date().toISOString();
    const copy: SimulationRecord = {
      ...sim,
      simulationId: `sim-${Date.now()}`,
      title: `${sim.title} (Bản sao)`,
      reviewStatus: 'DRAFT',
      publicationStatus: 'unpublished',
      createdAt: now,
      updatedAt: now,
      isAutoSuggested: false,
    };
    setBuilderRecord(copy);
  };

  const handleBatchAutoSuggest = () => {
    const examMap = new Map<string, ExamSet>();
    exams.forEach((e) => examMap.set(e.id, e));
    const existingQids = new Set(
      simulations.filter((s) => !s.isAutoSuggested).flatMap((s) => s.questionIds)
    );
    const batch: SimulationRecord[] = [];
    for (const q of questions) {
      if (existingQids.has(q.id)) continue;
      const suggestion = classifyQuestionToSimulation(q, examMap);
      if (suggestion && validateSimulationRecord(suggestion).valid) {
        batch.push({
          ...suggestion,
          simulationId: `synced-${q.id}`,
          reviewStatus: 'APPROVED',
          publicationStatus: 'published',
          isAutoSuggested: false,
        });
      }
      if (batch.length >= 60) break;
    }
    if (batch.length === 0) {
      flash('Tất cả câu hỏi phù hợp đã được đồng bộ cấu hình mô phỏng.');
      return;
    }
    onBatchSaveSimulations(batch);
    flash(`Đã tạo & đồng bộ ${batch.length} mô phỏng chuẩn vào kho quản trị.`);
  };

  const handleExportJson = () => {
    const customList = simulations.filter((s) => !s.isAutoSuggested);
    const payload = JSON.stringify(customList.length > 0 ? customList : simulations.slice(0, 100), null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mathlab-simulations-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash('Đã xuất tệp cấu hình mô phỏng JSON.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          flash('Tệp JSON phải là danh sách các mô phỏng.');
          return;
        }
        const validRecs = parsed.filter(
          (r: SimulationRecord) =>
            r && r.simulationId && r.templateId && SIMULATION_TEMPLATES[r.templateId] && validateSimulationRecord(r).valid
        );
        if (validRecs.length === 0) {
          flash('Không có mô phỏng hợp lệ nào trong tệp JSON.');
          return;
        }
        onBatchSaveSimulations(validRecs.map((r: SimulationRecord) => ({ ...r, isAutoSuggested: false })));
        flash(`Đã nhập thành công ${validRecs.length} mô phỏng hợp lệ.`);
      } catch {
        flash('Không thể đọc tệp JSON mô phỏng.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      {/* Summary & Primary Actions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            Quản lý Mô phỏng Toán học (Simulation Manager)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Tổng {simulations.length} mô phỏng · {publishedCount} đang bật cho học sinh · {customCount} đã lưu Cloud/tùy chỉnh · 25 mẫu chuẩn.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBuilderRecord(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Tạo mô phỏng mới
          </button>
          <button
            type="button"
            onClick={handleBatchAutoSuggest}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-bold hover:bg-indigo-100"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Đồng bộ gợi ý từ ngân hàng đề
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50"
          >
            <Upload className="w-3.5 h-3.5" />
            Nhập JSON
          </button>
          <input ref={fileRef} type="file" accept=".json" onChange={handleImportJson} className="hidden" />
        </div>
      </div>

      {notice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-900 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {notice}
          </span>
          <button type="button" onClick={() => setNotice(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tiêu đề, mẫu, mã câu..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
          />
        </div>
        <select
          value={zoneFilter}
          onChange={(e) => setZoneFilter(e.target.value as 'all' | MathLabZoneId)}
          className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold"
        >
          <option value="all">Tất cả 8 Khu vực</option>
          {MATH_LAB_ZONES.map((z) => (
            <option key={z.id} value={z.id}>
              {z.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold"
        >
          <option value="all">Mọi trạng thái xuất bản</option>
          <option value="published">Đang xuất bản (Học sinh thấy)</option>
          <option value="unpublished">Bản nháp (Chưa xuất bản)</option>
          <option value="hidden">Đang ẩn</option>
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as typeof sourceFilter)}
          className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold"
        >
          <option value="all">Tất cả nguồn mô phỏng</option>
          <option value="custom">Đã lưu Cloud / Giáo viên chỉnh</option>
          <option value="auto">Tự động nhận diện từ ngân hàng đề</option>
        </select>
      </div>

      {/* Simulation List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 text-xs font-semibold text-slate-500 flex justify-between">
          <span>Hiển thị {Math.min(60, filtered.length)} / {filtered.length} mô phỏng</span>
          <span>Mỗi mô phỏng đều được kiểm duyệt toán học &amp; khóa trong chế độ Thi thử</span>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.slice(0, 60).map((sim) => {
            const tpl = SIMULATION_TEMPLATES[sim.templateId];
            return (
              <div
                key={sim.simulationId}
                className="p-4 hover:bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-extrabold text-slate-900">{sim.title}</span>
                    <span className="font-mono text-[11px] text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                      {tpl?.shortTitle ?? sim.templateId}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        sim.publicationStatus === 'published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : sim.publicationStatus === 'hidden'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {sim.publicationStatus === 'published'
                        ? 'Đang bật'
                        : sim.publicationStatus === 'hidden'
                          ? 'Đã ẩn'
                          : 'Bản nháp'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-2">
                    <span>{sim.sourceReference}</span>
                    <span>·</span>
                    <span>{sim.isAutoSuggested ? 'Tự động khớp từ ngân hàng' : 'Đã lưu tùy chỉnh Cloud'}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewRecord(sim)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-xs font-bold text-slate-700"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Xem thử
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuilderRecord(sim)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-xs font-bold text-slate-700"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(sim)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                      sim.publicationStatus === 'published'
                        ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    {sim.publicationStatus === 'published' ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Ẩn
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Xuất bản
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const fname = downloadStandaloneSimulationHtml(sim);
                      flash(`Đã xuất tệp chạy ngoại tuyến: ${fname}`);
                    }}
                    title="Tải 1 file HTML chạy offline không cần mạng"
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(sim)}
                    title="Nhân bản mô phỏng"
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {!sim.isAutoSuggested && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteSimulation(sim.simulationId);
                        flash('Đã xóa bản tùy chỉnh mô phỏng.');
                      }}
                      title="Xóa bản tùy chỉnh"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Builder Modal */}
      {builderRecord !== undefined && (
        <SimulationBuilder
          initialRecord={builderRecord}
          exams={exams}
          questions={questions}
          onSave={(rec) => {
            onSaveSimulation(rec);
            setBuilderRecord(undefined);
            flash(`Đã lưu mô phỏng "${rec.title}".`);
          }}
          onCancel={() => setBuilderRecord(undefined)}
        />
      )}

      {/* Live Preview Modal */}
      {previewRecord && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
        >
          <div className="max-w-3xl w-full max-h-[92vh] overflow-y-auto">
            <SimulationEngine
              record={previewRecord}
              effectiveMode="explore_sandbox"
              canSwitchToGuided
              onClose={() => setPreviewRecord(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
