import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileCode2,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SIMULATION_TEMPLATES } from './SimulationRegistry';
import { fmtVi, playLabSound, useSimulationPlayback } from './SimulationAnimationEngine';
import { computeModelSnapshot, getTemplatePedagogy } from './SimulationPedagogyData';
import { sanitizeParametersForMode } from './SimulationAccessController';
import { downloadStandaloneSimulationHtml } from './StandaloneHtmlExporter';
import { SimulationRenderer } from './SimulationRenderer';
import { SimulationAccessMode, SimulationRecord } from './types';

export interface SimulationEngineProps {
  record: SimulationRecord;
  effectiveMode: SimulationAccessMode;
  canSwitchToGuided?: boolean;
  onRequestModeChange?: (mode: SimulationAccessMode) => void;
  onClose?: () => void;
  compact?: boolean;
  showHeader?: boolean;
}

type PedagogyTabId = 'goal' | 'table' | 'questions' | 'challenge' | 'assumptions';

const RoboPiMascot: React.FC<{ celebrated: boolean }> = ({ celebrated }) => (
  <svg
    viewBox="0 0 56 56"
    className={`w-10 h-10 shrink-0 ${celebrated ? 'scale-105' : ''} transition-transform`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="roboHeadGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
    </defs>
    <line x1="28" y1="5" x2="28" y2="13" stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round" />
    <circle cx="28" cy="5" r="3.5" fill={celebrated ? '#f59e0b' : '#38bdf8'} />
    <rect x="10" y="13" width="36" height="30" rx="11" fill="url(#roboHeadGrad)" stroke="#1e40af" strokeWidth="2" />
    <rect x="16" y="20" width="24" height="14" rx="6" fill="#0f172a" />
    <circle cx="23" cy="27" r="2.8" fill={celebrated ? '#fde047' : '#38bdf8'} />
    <circle cx="33" cy="27" r="2.8" fill={celebrated ? '#fde047' : '#38bdf8'} />
    <path
      d={celebrated ? 'M 22 37 Q 28 42 34 37' : 'M 23 38 Q 28 40 33 38'}
      fill="none"
      stroke="#ffffff"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <rect x="18" y="45" width="20" height="7" rx="3.5" fill="#1e3a8a" />
    <text x="28" y="50.5" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#fde047">
      π
    </text>
  </svg>
);

const MODE_LABELS: Record<SimulationAccessMode, { label: string; desc: string }> = {
  visualize_only: {
    label: 'Trực quan đề bài (Loại A)',
    desc: 'Mô phỏng giúp hình dung dữ kiện, không tiết lộ đáp án trước khi trả lời.',
  },
  guided_solution: {
    label: 'Hướng dẫn giải 3 bước (Loại B)',
    desc: 'Mở khóa từng bước một để hiểu rõ bản chất và công thức giải.',
  },
  explore_sandbox: {
    label: 'Thí nghiệm ảo Math Lab (Loại C)',
    desc: 'Thử nghiệm tự do số liệu, ghi bảng đo và xuất file HTML chạy ngoại tuyến.',
  },
};

export const SimulationEngine: React.FC<SimulationEngineProps> = ({
  record,
  effectiveMode,
  canSwitchToGuided = false,
  onRequestModeChange,
  onClose,
  compact = false,
  showHeader = true,
}) => {
  const meta = SIMULATION_TEMPLATES[record.templateId];
  const pedagogy = useMemo(() => getTemplatePedagogy(record.templateId), [record.templateId]);
  const safeParams = useMemo(
    () => sanitizeParametersForMode(record, effectiveMode),
    [record, effectiveMode]
  );
  const snapshot = useMemo(
    () => computeModelSnapshot(record, safeParams, effectiveMode),
    [record, safeParams, effectiveMode]
  );

  const maxStep =
    record.templateId === 'SUM_DIFFERENCE_BAR_MODEL'
      ? 5
      : record.templateId === 'COLUMN_ADDITION' ||
          record.templateId === 'COLUMN_SUBTRACTION' ||
          record.templateId === 'COLUMN_MULTIPLICATION'
        ? 7
        : record.templateId === 'LONG_DIVISION' || record.templateId === 'WORD_PROBLEM_BAR_MODEL'
          ? 2
          : meta?.supportsPlayback
            ? 3
            : 0;

  const [muted, setMuted] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [guidedStep, setGuidedStep] = useState<1 | 2 | 3>(1);
  const [celebrated, setCelebrated] = useState(false);
  const [activeTab, setActiveTab] = useState<PedagogyTabId | null>(
    effectiveMode === 'explore_sandbox' && !compact ? 'goal' : null
  );
  const [recordedRows, setRecordedRows] = useState<string[][]>([]);
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [challengeInput, setChallengeInput] = useState('');
  const [challengeResult, setChallengeResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const instanceKey = `${record.simulationId}-${record.templateId}-${effectiveMode}-${resetKey}`;
  const playback = useSimulationPlayback(maxStep, instanceKey, muted);

  useEffect(() => {
    setGuidedStep(1);
    setCelebrated(false);
    setRecordedRows([]);
    setOpenHints({});
    setChallengeInput('');
    setChallengeResult('idle');
  }, [record.simulationId, effectiveMode]);

  const handleMilestone = useCallback(() => {
    setCelebrated(true);
    window.setTimeout(() => setCelebrated(false), 1200);
  }, []);

  const handleResetAll = () => {
    playback.resetPlayback();
    setGuidedStep(1);
    setZoom(1);
    setRecordedRows([]);
    setOpenHints({});
    setChallengeInput('');
    setChallengeResult('idle');
    setResetKey((k) => k + 1);
    playLabSound('snap', muted);
  };

  const handleRecordRow = () => {
    setRecordedRows((prev) => [...prev, snapshot.recordRow]);
    setActiveTab('table');
    playLabSound('snap', muted);
  };

  const handleExportCsv = () => {
    const header = pedagogy.tableColumns.join(',');
    const lines = recordedRows.map((row, idx) =>
      [String(idx + 1), ...row].map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    );
    const csvContent = `\uFEFF${[header, ...lines].join('\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `so-lieu-${record.templateId.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice('Đã xuất bảng số liệu CSV thành công.');
    window.setTimeout(() => setExportNotice(null), 3000);
  };

  const handleDownloadOfflineHtml = () => {
    const file = downloadStandaloneSimulationHtml(record);
    setExportNotice(`Đã tải tệp chạy ngoại tuyến: ${file}`);
    window.setTimeout(() => setExportNotice(null), 4000);
  };

  const handleCheckChallenge = () => {
    if (!snapshot.challenge) return;
    const normalized = Number(challengeInput.trim().replace(/\s+/g, '').replace(',', '.'));
    if (!Number.isFinite(normalized)) {
      setChallengeResult('wrong');
      playLabSound('warn', muted);
      return;
    }
    const tol = snapshot.challenge.tolerance ?? 0.001;
    const ok = Math.abs(normalized - snapshot.challenge.expectedValue) <= tol;
    setChallengeResult(ok ? 'correct' : 'wrong');
    playLabSound(ok ? 'discover' : 'warn', muted);
    if (ok) handleMilestone();
  };

  const modeMeta = MODE_LABELS[effectiveMode];
  const showChallengeTab = effectiveMode === 'explore_sandbox' && Boolean(snapshot.challenge);

  const workbenchContent = (
    <div
      className={`flex flex-col rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 via-white to-sky-50/40 shadow-sm overflow-hidden ${
        isFullscreen ? 'w-full max-w-5xl max-h-[92vh]' : 'w-full'
      }`}
    >
      {showHeader && (
        <div className="bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
              {record.title}
            </h3>
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 mt-0.5">
              <span>Toán Lớp 4</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-blue-700">{modeMeta.label}</span>
              {!compact && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{modeMeta.desc}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {canSwitchToGuided && onRequestModeChange && (
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                <button
                  type="button"
                  onClick={() => onRequestModeChange('visualize_only')}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
                    effectiveMode === 'visualize_only'
                      ? 'bg-white text-sky-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Đề bài
                </button>
                <button
                  type="button"
                  onClick={() => onRequestModeChange('guided_solution')}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
                    effectiveMode === 'guided_solution'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Giải 3 bước
                </button>
              </div>
            )}

            {effectiveMode === 'explore_sandbox' && (
              <button
                type="button"
                onClick={handleDownloadOfflineHtml}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-700 whitespace-nowrap"
                title="Tải 1 tệp HTML chạy ngoại tuyến trên trình duyệt không cần mạng"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                Tải HTML
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsFullscreen((f) => !f)}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              title={isFullscreen ? 'Thu nhỏ' : 'Mở rộng toàn màn hình'}
              aria-label={isFullscreen ? 'Thu nhỏ' : 'Mở rộng toàn màn hình'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                title="Đóng mô phỏng"
                aria-label="Đóng mô phỏng"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Control Toolbar */}
      <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {maxStep > 0 && effectiveMode !== 'visualize_only' && (
            <>
              <button
                type="button"
                onClick={playback.togglePlay}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 whitespace-nowrap"
              >
                {playback.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playback.isPlaying ? 'Tạm dừng' : 'Bắt đầu'}
              </button>
              <button
                type="button"
                onClick={playback.prevStep}
                disabled={playback.step <= 0}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                title="Bước trước"
                aria-label="Bước trước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-600 px-1 tabular-nums">
                {playback.step}/{maxStep}
              </span>
              <button
                type="button"
                onClick={playback.nextStep}
                disabled={playback.step >= maxStep}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                title="Bước tiếp theo"
                aria-label="Bước tiếp theo"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white overflow-hidden">
                {[0.25, 0.5, 1, 1.5, 2].map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => playback.setSpeed(sp)}
                    className={`px-1.5 py-1 text-[11px] font-bold tabular-nums ${
                      playback.speed === sp ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {fmtVi(sp, sp % 1 === 0 ? 0 : sp === 0.25 ? 2 : 1)}×
                  </button>
                ))}
              </div>
            </>
          )}
          <button
            type="button"
            onClick={handleRecordRow}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Ghi số liệu
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.1).toFixed(2))))}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            title="Thu nhỏ mô hình"
            aria-label="Thu nhỏ mô hình"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-bold text-slate-500 w-9 text-center tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            title="Phóng to mô hình"
            aria-label="Phóng to mô hình"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            title={muted ? 'Bật âm thanh phòng thí nghiệm' : 'Tắt âm thanh'}
            aria-label={muted ? 'Bật âm thanh phòng thí nghiệm' : 'Tắt âm thanh'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-800 flex items-center justify-between">
          <span>{exportNotice}</span>
          <button type="button" onClick={() => setExportNotice(null)} aria-label="Đóng thông báo">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Stage */}
      <div className="p-3 sm:p-4 overflow-auto flex-1 space-y-4">
        <div
          key={resetKey}
          style={zoom !== 1 ? { transform: `scale(${zoom})`, transformOrigin: 'top center' } : undefined}
          className="transition-transform duration-200"
        >
          <SimulationRenderer
            record={record}
            effectiveMode={effectiveMode}
            guidedStep={guidedStep}
            playbackStep={playback.step}
            speed={playback.speed}
            reducedMotion={playback.reducedMotion}
            onMilestone={handleMilestone}
          />
        </div>

        {/* Synchronized Readout Cards (STEM Skill Section 5) */}
        {snapshot.readouts.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {snapshot.readouts.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2"
              >
                <div className="text-[11px] font-semibold text-slate-500 truncate">{item.label}</div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums truncate">
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Sequential 3-Step Guided Solution Panel (Strictly Type B only) */}
        {effectiveMode === 'guided_solution' && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                Lộ trình giải 3 bước tuần tự
              </div>
              <div className="flex items-center gap-1.5">
                {([1, 2, 3] as const).map((s) => {
                  const unlocked = s <= guidedStep;
                  const canOpenNext = s === guidedStep + 1;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!unlocked && !canOpenNext}
                      onClick={() => {
                        setGuidedStep(s);
                        playLabSound('step', muted);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                        s === guidedStep
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : unlocked
                            ? 'bg-white text-emerald-800 border-emerald-300'
                            : canOpenNext
                              ? 'bg-white text-slate-700 border-dashed border-emerald-400 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                      }`}
                    >
                      {!unlocked && !canOpenNext && <Lock className="w-3 h-3" />}
                      Bước {s}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              {record.hintSteps.slice(0, guidedStep).map((step) => (
                <div key={step.stepNumber} className="rounded-xl bg-white border border-emerald-200/80 p-3 text-xs sm:text-sm">
                  <div className="font-extrabold text-emerald-900">{step.title}</div>
                  <p className="text-slate-700 mt-1 leading-relaxed">{step.content}</p>
                  {step.formula && (
                    <div className="mt-1.5 inline-block rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-mono text-xs font-bold text-emerald-900">
                      {step.formula}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {guidedStep < 3 && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setGuidedStep((s) => Math.min(3, s + 1) as 1 | 2 | 3);
                    playLabSound('discover', muted);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Mở khóa Bước {guidedStep + 1}
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEM Pedagogical Tabs: Objectives, Data Table (CSV), Discovery Questions, +GAME Challenge, Assumptions */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center gap-1 p-1.5 bg-slate-50 border-b border-slate-200">
            {([
              ['goal', 'Mục tiêu & Hướng dẫn'],
              ['table', `Bảng số liệu (${recordedRows.length})`],
              ['questions', 'Câu hỏi khám phá'],
              ...(showChallengeTab ? ([['challenge', 'Thử thách']] as const) : []),
              ['assumptions', 'Giả định'],
            ] as ReadonlyArray<readonly [PedagogyTabId, string]>).map(([id, label]) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(active ? null : id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {activeTab === 'goal' && (
            <div className="p-3.5 space-y-3 text-xs text-slate-700">
              <div>
                <div className="font-extrabold text-slate-900 mb-1">Mục tiêu học tập</div>
                <ul className="list-disc pl-4 space-y-1">
                  {pedagogy.objectives.map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-extrabold text-slate-900 mb-1">Quy trình 4 bước thực hành</div>
                <ol className="list-decimal pl-4 space-y-1">
                  {pedagogy.labSteps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'table' && (
            <div className="p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-700">
                  Bấm "Ghi số liệu" sau mỗi lần thay đổi thông số để rút ra quy luật.
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleRecordRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700"
                  >
                    <Plus className="w-3.5 h-3.5" /> Ghi dòng mới
                  </button>
                  <button
                    type="button"
                    disabled={recordedRows.length === 0}
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Download className="w-3.5 h-3.5" /> Xuất CSV
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700">
                      {pedagogy.tableColumns.map((col, idx) => (
                        <th key={idx} className="border border-slate-200 px-2 py-1.5 font-bold text-center">
                          {col}
                        </th>
                      ))}
                      <th className="border border-slate-200 px-2 py-1.5 w-10 text-center">Xóa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recordedRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={pedagogy.tableColumns.length + 1}
                          className="border border-slate-200 px-3 py-4 text-center text-slate-400 font-semibold"
                        >
                          Chưa có dòng số liệu nào. Hãy bấm "Ghi số liệu" để bắt đầu thí nghiệm.
                        </td>
                      </tr>
                    ) : (
                      recordedRows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50">
                          <td className="border border-slate-200 px-2 py-1.5 text-center font-mono tabular-nums font-bold">
                            {rIdx + 1}
                          </td>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="border border-slate-200 px-2 py-1.5 text-center tabular-nums">
                              {cell}
                            </td>
                          ))}
                          <td className="border border-slate-200 px-2 py-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => setRecordedRows((prev) => prev.filter((_, idx) => idx !== rIdx))}
                              className="text-slate-400 hover:text-rose-600"
                              aria-label="Xóa dòng"
                            >
                              <Trash2 className="w-3.5 h-3.5 inline" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'questions' && (
            <div className="p-3.5 divide-y divide-slate-100 text-xs">
              {pedagogy.discoveryQuestions.map((dq, idx) => (
                <div key={idx} className="py-2.5 first:pt-0 last:pb-0 space-y-1.5">
                  <p className="font-bold text-slate-900">
                    Câu {idx + 1}: {dq.question}
                  </p>
                  {effectiveMode !== 'visualize_only' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setOpenHints((h) => ({ ...h, [idx]: !h[idx] }))}
                        className="text-blue-700 font-bold hover:underline"
                      >
                        {openHints[idx] ? 'Ẩn gợi ý' : 'Xem gợi ý'}
                      </button>
                      {openHints[idx] && (
                        <p className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-2 text-emerald-900 font-medium">
                          {dq.hint}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      Gợi ý khám phá sẽ mở sau khi em hoàn thành câu trả lời.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'challenge' && showChallengeTab && snapshot.challenge && (
            <div className="p-3.5 space-y-2.5 text-xs">
              <p className="font-extrabold text-slate-900">{snapshot.challenge.prompt}</p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={challengeInput}
                  onChange={(e) => {
                    setChallengeInput(e.target.value);
                    setChallengeResult('idle');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCheckChallenge();
                  }}
                  placeholder="Nhập kết quả..."
                  className="px-3 py-1.5 rounded-lg border border-slate-300 font-mono font-bold text-sm text-slate-900 w-40"
                />
                {snapshot.challenge.unit && (
                  <span className="font-bold text-slate-600">{snapshot.challenge.unit}</span>
                )}
                <button
                  type="button"
                  onClick={handleCheckChallenge}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700"
                >
                  Kiểm tra
                </button>
              </div>
              {challengeResult === 'correct' && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-emerald-900 font-bold flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Chính xác! {snapshot.challenge.explanation}</span>
                </div>
              )}
              {challengeResult === 'wrong' && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-900 font-bold flex items-start gap-2">
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>Chưa đúng rồi — em hãy thao tác thêm trên mô hình rồi thử lại nhé!</span>
                </div>
              )}
            </div>
          )}

          {activeTab === 'assumptions' && (
            <div className="p-3.5 text-xs text-slate-700">
              <ul className="list-disc pl-4 space-y-1.5">
                {pedagogy.assumptions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Robo-Pi Companion */}
        <div className="rounded-xl border border-sky-200/80 bg-white px-3.5 py-2.5 flex items-center gap-3">
          <RoboPiMascot celebrated={celebrated} />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold text-sky-800">Robo-Pi gợi ý thao tác</div>
            <p className="text-xs font-semibold text-slate-700 leading-snug">
              {celebrated
                ? 'Tuyệt vời! Em vừa thực hiện một bước khám phá rất chính xác — tiếp tục quan sát mô hình nhé!'
                : meta?.robotTip || 'Hãy thao tác trực tiếp lên mô hình để tự khám phá quy luật toán học!'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
        {workbenchContent}
      </div>
    );
  }

  return workbenchContent;
};
