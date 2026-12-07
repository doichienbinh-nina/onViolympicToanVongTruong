import React, { useEffect, useMemo, useRef, useState } from 'react';
import { fmtVi } from '../SimulationAnimationEngine';
import { TemplateComponentProps } from '../types';

function classifyAngleVi(deg: number): string {
  if (deg === 90) return 'Góc vuông (90°)';
  if (deg === 180) return 'Góc bẹt (180°)';
  if (deg < 90) return 'Góc nhọn (< 90°)';
  return 'Góc tù (90° < góc < 180°)';
}

/* ============================================================================
 * 1. ANGLE_MEASUREMENT & ANGLE_CLASSIFICATION
 * Pointer Events draggable ray OB + exact numeric input + Protractor + Ê ke 90°
 * ============================================================================ */
const AngleLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode, onMilestone }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const targetDeg = Number(params.targetDegrees ?? 85);
  const [rayDeg, setRayDeg] = useState<number>(
    effectiveMode === 'explore_sandbox' ? targetDeg : Number(params.initialRayDegrees ?? 90)
  );
  const [showProtractor, setShowProtractor] = useState(true);
  const [showSetSquare, setShowSetSquare] = useState(true);
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const cx = 210;
  const cy = 195;
  const r = 135;
  const rad = (rayDeg * Math.PI) / 180;
  const x2 = cx + Math.cos(rad) * r;
  const y2 = cy - Math.sin(rad) * r;

  const arcR = 46;
  const ax = cx + Math.cos(rad) * arcR;
  const ay = cy - Math.sin(rad) * arcR;
  const largeArc = rayDeg > 180 ? 1 : 0;

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const svgX = ((clientX - rect.left) / rect.width) * 420;
    const svgY = ((clientY - rect.top) / rect.height) * 225;
    const dx = svgX - cx;
    const dy = cy - svgY;
    let deg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
    if (deg < 0) deg = dx >= 0 ? 5 : 180;
    deg = Math.max(5, Math.min(180, deg));
    setRayDeg(deg);
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => setShowProtractor((v) => !v)}
            className={`px-2.5 py-1 rounded-lg border transition-colors ${
              showProtractor ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            {showProtractor ? 'Ẩn thước đo góc' : 'Bật thước đo góc 180°'}
          </button>
          <button
            type="button"
            onClick={() => setShowSetSquare((v) => !v)}
            className={`px-2.5 py-1 rounded-lg border transition-colors ${
              showSetSquare ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            {showSetSquare ? 'Ẩn Ê ke 90°' : 'Bật Ê ke 90°'}
          </button>
          {canReveal && (
            <button
              type="button"
              onClick={() => {
                setRayDeg(targetDeg);
                onMilestone?.();
              }}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
            >
              Khớp góc mẫu ({fmtVi(targetDeg)}°)
            </button>
          )}
        </div>
        <span className="text-xs font-extrabold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-lg tabular-nums">
          {canReveal ? `${fmtVi(rayDeg)}° — ${classifyAngleVi(rayDeg)}` : `Tia OB đang mở: ${fmtVi(rayDeg)}°`}
        </span>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 420 225"
        role="img"
        aria-label="Mô phỏng đo góc tương tác bằng thước đo góc 180 độ và ê ke 90 độ"
        className="w-full h-auto select-none touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          updateAngleFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          updateAngleFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (dragging) {
            e.currentTarget.releasePointerCapture(e.pointerId);
            setDragging(false);
            onMilestone?.();
          }
        }}
      >
        {/* Semi-circular Protractor */}
        {showProtractor && (
          <g opacity="0.92">
            <path
              d={`M ${cx - 145} ${cy} A 145 145 0 0 1 ${cx + 145} ${cy} Z`}
              fill="#e0f2fe"
              fillOpacity="0.45"
              stroke="#0284c7"
              strokeWidth="1.5"
            />
            {Array.from({ length: 37 }).map((_, idx) => {
              const deg = idx * 5;
              const a = (deg * Math.PI) / 180;
              const lenTick = deg % 30 === 0 ? 14 : deg % 10 === 0 ? 10 : 6;
              const tx1 = cx + Math.cos(a) * (145 - lenTick);
              const ty1 = cy - Math.sin(a) * (145 - lenTick);
              const tx2 = cx + Math.cos(a) * 145;
              const ty2 = cy - Math.sin(a) * 145;
              const lx = cx + Math.cos(a) * 119;
              const ly = cy - Math.sin(a) * 119;
              return (
                <g key={deg}>
                  <line
                    x1={tx1}
                    y1={ty1}
                    x2={tx2}
                    y2={ty2}
                    stroke="#0369a1"
                    strokeWidth={deg % 30 === 0 ? 1.8 : 0.9}
                  />
                  {deg % 30 === 0 && (
                    <text x={lx} y={ly + 4} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0c4a6e">
                      {deg}°
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}

        {/* Set square 90 deg reference */}
        {showSetSquare && (
          <g opacity="0.72">
            <polygon
              points={`${cx},${cy} ${cx + 88},${cy} ${cx},${cy - 88}`}
              fill="#fef08a"
              stroke="#ca8a04"
              strokeWidth="1.8"
            />
            <rect x={cx} y={cy - 14} width="14" height="14" fill="none" stroke="#b45309" strokeWidth="1.6" />
            <text x={cx + 26} y={cy - 18} fontSize="10" fontWeight="800" fill="#92400e">
              Ê ke 90°
            </text>
          </g>
        )}

        {/* Angle fill sector */}
        <path
          d={`M ${cx} ${cy} L ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax} ${ay} Z`}
          fill="#6366f1"
          fillOpacity="0.28"
          stroke="#4f46e5"
          strokeWidth="2"
        />

        {/* Base ray OA */}
        <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
        <text x={cx + r + 8} y={cy + 4} fontSize="12" fontWeight="900" fill="#0f172a">
          A
        </text>
        {/* Movable ray OB */}
        <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx={x2} cy={y2} r="9" fill="#dc2626" fillOpacity="0.2" />
        <circle cx={x2} cy={y2} r="6.5" fill="#dc2626" stroke="#ffffff" strokeWidth="2" />
        <text
          x={x2 + Math.cos(rad) * 14}
          y={y2 - Math.sin(rad) * 14 + 4}
          textAnchor="middle"
          fontSize="12"
          fontWeight="900"
          fill="#b91c1c"
        >
          B
        </text>
        <circle cx={cx} cy={cy} r="5" fill="#0f172a" />
        <text x={cx - 12} y={cy + 16} fontSize="12" fontWeight="900" fill="#0f172a">
          O
        </text>
      </svg>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex-1 min-w-[180px] text-xs font-bold text-slate-700">
          Kéo trực tiếp điểm B trên hình hoặc chỉnh thanh trượt ({fmtVi(rayDeg)}°):
          <input
            type="range"
            min={5}
            max={180}
            step={1}
            value={rayDeg}
            onChange={(e) => {
              setRayDeg(Number(e.target.value));
              onMilestone?.();
            }}
            className="w-full mt-1 accent-indigo-600"
          />
        </label>
        <label className="w-24 text-xs font-bold text-slate-700">
          Nhập độ (°)
          <input
            type="number"
            min={5}
            max={180}
            value={rayDeg}
            onChange={(e) => {
              const v = Math.max(5, Math.min(180, Math.round(Number(e.target.value) || 5)));
              setRayDeg(v);
              onMilestone?.();
            }}
            className="mt-1 w-full px-2 py-1 rounded-lg border border-slate-300 font-mono text-xs font-bold"
          />
        </label>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. PARALLEL_LINES & PERPENDICULAR_LINES (Pointer Events direct drag)
 * ============================================================================ */
const LinesLab: React.FC<TemplateComponentProps> = ({ record, params, effectiveMode, onMilestone }) => {
  const isParallelMode = record.templateId === 'PARALLEL_LINES';
  const canReveal = effectiveMode !== 'visualize_only';
  const [angle, setAngle] = useState<number>(
    isParallelMode ? Number(params.angleDegrees ?? 12) : Number(params.angleDegrees ?? 75)
  );
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gap = Number(params.gapPx ?? 68);
  const isExact = isParallelMode ? angle === 0 : angle === 90;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((clientX - rect.left) / rect.width) * 420;
    const y = ((clientY - rect.top) / rect.height) * 190;
    if (isParallelMode) {
      const cy = 60 + gap;
      const deg = Math.round((Math.atan2(y - cy, x - 210) * 180) / Math.PI);
      const clamped = Math.max(-25, Math.min(25, deg));
      setAngle(Math.abs(clamped) <= 2 ? 0 : clamped);
    } else {
      const deg = Math.round((Math.atan2(115 - y, x - 210) * 180) / Math.PI);
      const clamped = Math.max(35, Math.min(145, deg));
      setAngle(Math.abs(clamped - 90) <= 2 ? 90 : clamped);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span className="text-slate-700">
          {isParallelMode
            ? 'Kéo trực tiếp đầu mút đường thẳng màu xanh để kiểm chứng song song'
            : 'Kéo trực tiếp đường thẳng màu xanh và áp Ê ke 90° kiểm tra vuông góc'}
        </span>
        <span
          className={`px-2.5 py-1 rounded-lg tabular-nums ${
            isExact ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
          }`}
        >
          {isParallelMode
            ? isExact
              ? 'Song song (lệch 0°)'
              : `Đang lệch ${fmtVi(Math.abs(angle))}°`
            : isExact
              ? 'Vuông góc (đúng 90°)'
              : `Góc giao: ${fmtVi(angle)}°`}
        </span>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 420 190"
        role="img"
        aria-label="Mô phỏng hai đường thẳng song song hoặc vuông góc"
        className="w-full h-auto bg-slate-50 rounded-xl border border-slate-200 select-none touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (dragging) {
            e.currentTarget.releasePointerCapture(e.pointerId);
            setDragging(false);
            onMilestone?.();
          }
        }}
      >
        {isParallelMode ? (
          <>
            <line x1="40" y1="60" x2="380" y2="60" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
            <text x="386" y="64" fontSize="11" fontWeight="800" fill="#0f172a">a</text>
            <g transform={`rotate(${angle} 210 ${60 + gap})`}>
              <line x1="40" y1={60 + gap} x2="380" y2={60 + gap} stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="360" cy={60 + gap} r="7" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
              <text x="386" y={64 + gap} fontSize="11" fontWeight="800" fill="#1d4ed8">b</text>
            </g>
            {isExact && (
              <>
                <line x1="120" y1="60" x2="120" y2={60 + gap} stroke="#10b981" strokeWidth="2" strokeDasharray="4 3" />
                <line x1="300" y1="60" x2="300" y2={60 + gap} stroke="#10b981" strokeWidth="2" strokeDasharray="4 3" />
                <text x="210" y={60 + gap / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">
                  Khoảng cách luôn không đổi ({fmtVi(gap)} px)
                </text>
              </>
            )}
          </>
        ) : (
          <>
            <line x1="50" y1="115" x2="370" y2="115" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="210,115 265,115 210,60" fill="#fef08a" fillOpacity="0.8" stroke="#ca8a04" strokeWidth="1.8" />
            <g transform={`rotate(${90 - angle} 210 115)`}>
              <line x1="210" y1="22" x2="210" y2="178" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="210" cy="34" r="7" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
            </g>
            {isExact && (
              <rect x="210" y="99" width="16" height="16" fill="none" stroke="#059669" strokeWidth="2.4" />
            )}
          </>
        )}
      </svg>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex-1 text-xs font-bold text-slate-700">
          {isParallelMode ? `Góc nghiêng (${fmtVi(angle)}°):` : `Góc giao cắt (${fmtVi(angle)}°):`}
          <input
            type="range"
            min={isParallelMode ? -25 : 35}
            max={isParallelMode ? 25 : 145}
            step={1}
            value={angle}
            onChange={(e) => {
              setAngle(Number(e.target.value));
              onMilestone?.();
            }}
            className="w-full mt-1 accent-blue-600"
          />
        </label>
        {canReveal && (
          <button
            type="button"
            onClick={() => {
              setAngle(isParallelMode ? 0 : 90);
              onMilestone?.();
            }}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
          >
            {isParallelMode ? 'Chỉnh Song song (0°)' : 'Chỉnh Vuông góc (90°)'}
          </button>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. AREA_GRID (Interactive Unit-Square Painter + Fixed-Step Perimeter Runner)
 * ============================================================================ */
const AreaGridLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode, reducedMotion, onMilestone }) => {
  const isSandbox = effectiveMode === 'explore_sandbox';
  const canReveal = effectiveMode !== 'visualize_only';

  const [w, setW] = useState(Math.min(12, Math.max(2, Number(params.width ?? 8))));
  const [h, setH] = useState(Math.min(8, Math.max(2, Number(params.height ?? 6))));
  const [runningPerimeter, setRunningPerimeter] = useState(false);
  const [runnerDist, setRunnerDist] = useState(0); // 0 .. 2*(effW + effH)

  const effW = isSandbox ? w : Math.min(12, Math.max(2, Number(params.width ?? 8)));
  const effH = isSandbox ? h : Math.min(8, Math.max(2, Number(params.height ?? 6)));
  const unitSize = Number(params.unitSize ?? 1);
  const unitLabel = String(params.unitLabel || 'm');

  const cell = 26;
  const padX = 48;
  const padY = 34;
  const realW = effW * unitSize;
  const realH = effH * unitSize;
  const totalEdges = 2 * (effW + effH);

  // Fixed-timestep RAF loop for perimeter tracer, pauses when tab is hidden
  useEffect(() => {
    if (!runningPerimeter) return;
    const onVis = () => {
      if (document.hidden) setRunningPerimeter(false);
    };
    document.addEventListener('visibilitychange', onVis);
    let rafId = 0;
    let lastTs = performance.now();
    const speedEdgesPerSec = reducedMotion ? 12 : 4.5;

    const step = (ts: number) => {
      const dt = Math.min(Math.max(0, (ts - lastTs) / 1000), 0.05);
      lastTs = ts;
      setRunnerDist((prev) => {
        const next = prev + dt * speedEdgesPerSec;
        if (next >= totalEdges) {
          setRunningPerimeter(false);
          return totalEdges;
        }
        return next;
      });
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [runningPerimeter, totalEdges, reducedMotion]);

  // Compute runner (x, y) on rectangle perimeter
  const runnerPoint = useMemo(() => {
    const d = Math.max(0, Math.min(totalEdges, runnerDist));
    if (d <= effW) return { x: padX + d * cell, y: padY };
    if (d <= effW + effH) return { x: padX + effW * cell, y: padY + (d - effW) * cell };
    if (d <= 2 * effW + effH) return { x: padX + (2 * effW + effH - d) * cell, y: padY + effH * cell };
    return { x: padX, y: padY + (totalEdges - d) * cell };
  }, [runnerDist, effW, effH, totalEdges]);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span className="text-slate-700 tabular-nums">
          Hình chữ nhật: {fmtVi(realW)} {unitLabel} × {fmtVi(realH)} {unitLabel}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (runnerDist >= totalEdges) setRunnerDist(0);
              setRunningPerimeter((r) => !r);
              onMilestone?.();
            }}
            className={`px-3 py-1 rounded-lg border ${
              runningPerimeter ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {runningPerimeter ? 'Tạm dừng chạy viền' : 'Chạy điểm đo Chu vi'}
          </button>
          {runnerDist > 0 && (
            <button
              type="button"
              onClick={() => {
                setRunningPerimeter(false);
                setRunnerDist(0);
              }}
              className="px-2 py-1 rounded-lg border border-slate-200 text-slate-600"
            >
              Về 0
            </button>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${effW * cell + padX * 2} ${effH * cell + padY * 2}`}
        role="img"
        aria-label="Lưới ô vuông trực quan chu vi và diện tích"
        className="w-full max-h-60 h-auto mx-auto select-none"
      >
        {Array.from({ length: effH }).map((_, rIdx) =>
          Array.from({ length: effW }).map((__, cIdx) => (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={padX + cIdx * cell}
              y={padY + rIdx * cell}
              width={cell}
              height={cell}
              fill={(rIdx + cIdx) % 2 === 0 ? '#dbeafe' : '#bfdbfe'}
              stroke="#60a5fa"
              strokeWidth="1"
            />
          ))
        )}
        <rect
          x={padX}
          y={padY}
          width={effW * cell}
          height={effH * cell}
          fill="none"
          stroke={runnerDist > 0 ? '#e11d48' : '#1d4ed8'}
          strokeWidth={runnerDist > 0 ? 3.5 : 2.5}
        />
        {runnerDist > 0 && (
          <g>
            <circle cx={runnerPoint.x} cy={runnerPoint.y} r="7.5" fill="#e11d48" stroke="#ffffff" strokeWidth="2.5" />
          </g>
        )}
        <text x={padX + (effW * cell) / 2} y={padY - 10} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1e293b">
          {fmtVi(realW)} {unitLabel}
        </text>
        <text x={padX - 10} y={padY + (effH * cell) / 2 + 4} textAnchor="end" fontSize="13" fontWeight="800" fill="#1e293b">
          {fmtVi(realH)} {unitLabel}
        </text>
      </svg>

      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold flex flex-wrap justify-between gap-2 tabular-nums">
        <span className="text-rose-700">
          Quãng đường viền đã đi: {fmtVi(runnerDist * unitSize, 1)} {unitLabel}
          {canReveal ? ` / Chu vi = ${fmtVi((realW + realH) * 2)} ${unitLabel}` : ''}
        </span>
        <span className="text-blue-700">
          Diện tích (phủ kín): {canReveal ? `${fmtVi(realW)} × ${fmtVi(realH)} = ${fmtVi(realW * realH)} ${unitLabel}²` : '?'}
        </span>
      </div>

      {isSandbox && (
        <div className="grid grid-cols-2 gap-3 text-xs font-bold text-slate-700">
          <label>
            Chiều dài ({w} ô):
            <input
              type="range"
              min={2}
              max={12}
              value={w}
              onChange={(e) => {
                setW(Number(e.target.value));
                setRunnerDist(0);
              }}
              className="w-full accent-blue-600"
            />
          </label>
          <label>
            Chiều rộng ({h} ô):
            <input
              type="range"
              min={2}
              max={8}
              value={h}
              onChange={(e) => {
                setH(Number(e.target.value));
                setRunnerDist(0);
              }}
              className="w-full accent-blue-600"
            />
          </label>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 4. SHAPE_COMPOSITION (3 Biến thể: cut-corners, paper-split, tile-arrange)
 * ============================================================================ */
const ShapeCompositionLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode, onMilestone }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const variant = String(params.variant || 'cut-corners');
  const unitLabel = String(params.unitLabel || 'cm');

  const [pushProgress, setPushProgress] = useState(0);
  const [pairIdx, setPairIdx] = useState(0);

  if (variant === 'paper-split') {
    const sqArea = Number(params.squareArea ?? 64);
    const rectArea = Number(params.rectArea ?? 144);
    const side = Math.round(Math.sqrt(sqArea));
    const rectLen = Math.round(rectArea / Math.max(1, side));
    const fullLen = rectLen + side;
    const perimeter = (fullLen + side) * 2;

    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="text-xs font-extrabold text-slate-700">
          Tờ giấy ghép từ mảnh chữ nhật ({fmtVi(rectArea)} {unitLabel}²) và mảnh hình vuông ({fmtVi(sqArea)} {unitLabel}²)
        </div>
        <svg viewBox="0 0 460 170" className="w-full h-auto select-none">
          <rect x="40" y="38" width="230" height="96" fill="#bbf7d0" stroke="#15803d" strokeWidth="2.5" />
          <text x="155" y="92" textAnchor="middle" fontSize="18" fontWeight="900" fill="#14532d">
            {fmtVi(rectArea)} {unitLabel}²
          </text>
          <rect x="270" y="38" width="110" height="96" fill="#ddd6fe" stroke="#6d28d9" strokeWidth="2.5" />
          <text x="325" y="92" textAnchor="middle" fontSize="18" fontWeight="900" fill="#4c1d95">
            {fmtVi(sqArea)} {unitLabel}²
          </text>
          <line x1="270" y1="38" x2="270" y2="134" stroke="#e11d48" strokeWidth="3.5" strokeDasharray="5 3" />
          <text x="325" y="28" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6d28d9">
            {canReveal ? `Cạnh vuông = ${fmtVi(side)} ${unitLabel}` : 'Cạnh = ?'}
          </text>
          <text x="155" y="28" textAnchor="middle" fontSize="12" fontWeight="800" fill="#15803d">
            {canReveal ? `Chiều dài mảnh HCN = ${fmtVi(rectLen)} ${unitLabel}` : 'Chiều dài = ?'}
          </text>
          <text x="392" y="90" fontSize="12" fontWeight="800" fill="#be123c">
            {canReveal ? `${fmtVi(side)} ${unitLabel}` : '?'}
          </text>
        </svg>
        <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">
          {canReveal
            ? `Cạnh chung = ${fmtVi(side)} ${unitLabel} → Chiều dài tờ giấy = ${fmtVi(rectLen)} + ${fmtVi(side)} = ${fmtVi(fullLen)} ${unitLabel} → Chu vi = (${fmtVi(fullLen)} + ${fmtVi(side)}) × 2 = ${fmtVi(perimeter)} ${unitLabel}`
            : 'Gợi ý quan sát: Mảnh hình vuông và mảnh hình chữ nhật có chung chiều rộng (nét đứt đỏ)!'}
        </div>
      </div>
    );
  }

  if (variant === 'tile-arrange') {
    const tileCount = Math.max(4, Math.min(36, Number(params.tileCount ?? 12)));
    const unitSize = Math.max(1, Number(params.unitSize ?? 2));
    const pairs = useMemo(() => {
      const list: Array<[number, number]> = [];
      for (let r = 1; r <= Math.sqrt(tileCount); r++) {
        if (tileCount % r === 0) list.push([r, tileCount / r]);
      }
      return list.length > 0 ? list : [[1, tileCount] as [number, number]];
    }, [tileCount]);

    const [rows, cols] = pairs[pairIdx % pairs.length];
    const cell = Math.min(28, Math.floor(340 / Math.max(cols, 4)));
    const lenCm = cols * unitSize;
    const widCm = rows * unitSize;

    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-slate-700">
            Thử các cách ghép {fmtVi(tileCount)} hình vuông (cạnh {fmtVi(unitSize)} {unitLabel}):
          </span>
          <div className="flex flex-wrap gap-1.5">
            {pairs.map(([r, c], idx) => (
              <button
                key={`${r}x${c}`}
                type="button"
                onClick={() => {
                  setPairIdx(idx);
                  onMilestone?.();
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                  pairIdx % pairs.length === idx
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {r} hàng × {c} cột
              </button>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 420 160" className="w-full h-auto bg-slate-50 rounded-xl border border-slate-200">
          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => (
              <rect
                key={`${r}-${c}`}
                x={30 + c * cell}
                y={28 + r * cell}
                width={cell - 2}
                height={cell - 2}
                rx="3"
                fill="#34d399"
                stroke="#047857"
                strokeWidth="1.5"
              />
            ))
          )}
        </svg>

        <div className="text-xs font-bold text-slate-700 flex flex-wrap justify-between gap-2 tabular-nums">
          <span>
            Cách xếp hiện tại: <strong>{rows} × {cols}</strong> (dài {fmtVi(lenCm)} {unitLabel}, rộng {fmtVi(widCm)} {unitLabel})
          </span>
          {canReveal && (
            <span className="text-emerald-700">
              Chu vi = ({fmtVi(lenCm)} + {fmtVi(widCm)}) × 2 = {fmtVi((lenCm + widCm) * 2)} {unitLabel}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Default: cut-corners perimeter invariance
  const sqArea = Number(params.squareArea ?? 64);
  const side = Math.round(Math.sqrt(sqArea));
  const notch = 34;
  const shift = (pushProgress / 100) * notch;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="text-xs font-extrabold text-slate-700">
        Thí nghiệm đẩy 4 góc lõm ra ngoài (hình vuông diện tích {fmtVi(sqArea)} {unitLabel}²)
      </div>

      <svg viewBox="0 0 360 220" className="w-full max-h-56 h-auto mx-auto select-none">
        <rect x="95" y="25" width="170" height="170" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 4" />
        <path
          d={`M ${95 + notch} 25 L ${265 - notch} 25 L ${265 - notch} ${25 + notch} L 265 ${25 + notch} L 265 ${195 - notch} L ${265 - notch} ${195 - notch} L ${265 - notch} 195 L ${95 + notch} 195 L ${95 + notch} ${195 - notch} L 95 ${195 - notch} L 95 ${25 + notch} L ${95 + notch} ${25 + notch} Z`}
          fill="#ddd6fe"
          stroke="#6d28d9"
          strokeWidth="2.5"
        />
        <line x1={95} y1={25 + notch - shift} x2={95 + notch} y2={25 + notch - shift} stroke="#e11d48" strokeWidth="3.5" />
        <line x1={95 + notch - shift} y1={25} x2={95 + notch - shift} y2={25 + notch} stroke="#0284c7" strokeWidth="3.5" />

        <line x1={265 - notch} y1={25 + notch - shift} x2={265} y2={25 + notch - shift} stroke="#e11d48" strokeWidth="3.5" />
        <line x1={265 - notch + shift} y1={25} x2={265 - notch + shift} y2={25 + notch} stroke="#0284c7" strokeWidth="3.5" />

        <line x1={95} y1={195 - notch + shift} x2={95 + notch} y2={195 - notch + shift} stroke="#e11d48" strokeWidth="3.5" />
        <line x1={95 + notch - shift} y1={195 - notch} x2={95 + notch - shift} y2={195} stroke="#0284c7" strokeWidth="3.5" />

        <line x1={265 - notch} y1={195 - notch + shift} x2={265} y2={195 - notch + shift} stroke="#e11d48" strokeWidth="3.5" />
        <line x1={265 - notch + shift} y1={195 - notch} x2={265 - notch + shift} y2={195} stroke="#0284c7" strokeWidth="3.5" />
      </svg>

      <label className="block text-xs font-bold text-slate-700">
        Kéo thanh trượt để đẩy các cạnh cắt màu đỏ &amp; xanh ra viền ngoài ({pushProgress}%):
        <input
          type="range"
          min={0}
          max={100}
          value={pushProgress}
          onChange={(e) => {
            setPushProgress(Number(e.target.value));
            if (Number(e.target.value) === 100) onMilestone?.();
          }}
          className="w-full mt-1 accent-purple-600"
        />
      </label>

      <div className="text-xs font-bold text-slate-700">
        {pushProgress >= 95
          ? canReveal
            ? `Chu vi KHÔNG ĐỔI! Bằng chu vi hình vuông cạnh ${fmtVi(side)} ${unitLabel} = ${fmtVi(side)} × 4 = ${fmtVi(side * 4)} ${unitLabel}.`
            : 'Các cạnh lõm vừa khớp khít với 4 cạnh của hình vuông ban đầu!'
          : 'Hãy kéo thanh trượt đến 100% để khám phá điều bất ngờ về chu vi!'}
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. GEOMETRIC_SOLID (True 3D Orthographic Rotation + Hidden Dashed Edges)
 * ============================================================================ */
interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const CUBE_FACES: Array<{ indices: [number, number, number, number]; normal: Vec3; shade: string }> = [
  { indices: [4, 5, 6, 7], normal: { x: 0, y: 0, z: 1 }, shade: '#a7f3d0' }, // Top (+z)
  { indices: [0, 3, 2, 1], normal: { x: 0, y: 0, z: -1 }, shade: '#059669' }, // Bottom (-z)
  { indices: [1, 2, 6, 5], normal: { x: 1, y: 0, z: 0 }, shade: '#34d399' }, // Right (+x)
  { indices: [0, 4, 7, 3], normal: { x: -1, y: 0, z: 0 }, shade: '#10b981' }, // Left (-x)
  { indices: [2, 3, 7, 6], normal: { x: 0, y: 1, z: 0 }, shade: '#6ee7b7' }, // Front (+y)
  { indices: [0, 1, 5, 4], normal: { x: 0, y: -1, z: 0 }, shade: '#047857' }, // Back (-y)
];

const GeometricSolidLab: React.FC<TemplateComponentProps> = ({ effectiveMode, onMilestone }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const heightMap = [
    [1, 1, 2],
    [2, 1, 2],
    [1, 1, 3],
  ];

  // Camera angles in degrees (yaw around Z, pitch elevation)
  const [yaw, setYaw] = useState(38);
  const [pitch, setPitch] = useState(28);
  const [showHiddenEdges, setShowHiddenEdges] = useState(true);
  const [viewPreset, setViewPreset] = useState<'iso' | 'right' | 'front' | 'top'>('iso');
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  const rightHeights = heightMap.map((row) => Math.max(...row));
  const rightCount = rightHeights.reduce((a, b) => a + b, 0);

  const setPreset = (preset: 'iso' | 'right' | 'front' | 'top') => {
    setViewPreset(preset);
    if (preset === 'iso') {
      setYaw(38);
      setPitch(28);
    } else if (preset === 'right') {
      setYaw(90);
      setPitch(0);
    } else if (preset === 'front') {
      setYaw(0);
      setPitch(0);
    } else {
      setYaw(0);
      setPitch(88);
    }
    onMilestone?.();
  };

  // True 3D projection + Painter's algorithm face sorting + hidden back-edge detection
  const renderedFaces = useMemo(() => {
    const yr = (yaw * Math.PI) / 180;
    const pr = (pitch * Math.PI) / 180;
    const cy = Math.cos(yr);
    const sy = Math.sin(yr);
    const cp = Math.cos(pr);
    const sp = Math.sin(pr);
    const scale = 34;

    const project = (v: Vec3) => {
      // Center stack around (1.5, 1.5, 1.2)
      const x = v.x - 1.5;
      const y = v.y - 1.5;
      const z = v.z - 1.1;
      // Rotate around Z (yaw)
      const x1 = x * cy - y * sy;
      const y1 = x * sy + y * cy;
      // Rotate around X (pitch)
      const y2 = y1 * cp - z * sp;
      const z2 = y1 * sp + z * cp;
      return { sx: 195 + x1 * scale, sy: 112 - z2 * scale, depth: y2 };
    };

    const viewDir: Vec3 = {
      x: sy * cp,
      y: cy * cp,
      z: sp,
    };

    const faces: Array<{
      key: string;
      points: string;
      fill: string;
      depth: number;
    }> = [];

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const h = heightMap[r][c];
        for (let z = 0; z < h; z++) {
          const verts: Vec3[] = [
            { x: c, y: r, z },
            { x: c + 1, y: r, z },
            { x: c + 1, y: r + 1, z },
            { x: c, y: r + 1, z },
            { x: c, y: r, z: z + 1 },
            { x: c + 1, y: r, z: z + 1 },
            { x: c + 1, y: r + 1, z: z + 1 },
            { x: c, y: r + 1, z: z + 1 },
          ];
          const pVerts = verts.map(project);

          for (let f = 0; f < CUBE_FACES.length; f++) {
            const face = CUBE_FACES[f];
            const dot =
              face.normal.x * viewDir.x +
              face.normal.y * viewDir.y +
              face.normal.z * viewDir.z;
            if (dot <= -0.02) continue; // Back-face culling
            const pts = face.indices.map((i) => pVerts[i]);
            const avgDepth = (pts[0].depth + pts[1].depth + pts[2].depth + pts[3].depth) / 4;
            faces.push({
              key: `${r}-${c}-${z}-${f}`,
              points: pts.map((p) => `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`).join(' '),
              fill: face.shade,
              depth: avgDepth,
            });
          }
        }
      }
    }

    faces.sort((a, b) => a.depth - b.depth);

    // Outer 3x3x3 bounding box wireframe for hidden-line spatial reference
    const boxVerts: Vec3[] = [
      { x: 0, y: 0, z: 0 },
      { x: 3, y: 0, z: 0 },
      { x: 3, y: 3, z: 0 },
      { x: 0, y: 3, z: 0 },
      { x: 0, y: 0, z: 3 },
      { x: 3, y: 0, z: 3 },
      { x: 3, y: 3, z: 3 },
      { x: 0, y: 3, z: 3 },
    ].map(project) as unknown as Vec3[];
    const pBox = [
      { x: 0, y: 0, z: 0 },
      { x: 3, y: 0, z: 0 },
      { x: 3, y: 3, z: 0 },
      { x: 0, y: 3, z: 0 },
      { x: 0, y: 0, z: 3 },
      { x: 3, y: 0, z: 3 },
      { x: 3, y: 3, z: 3 },
      { x: 0, y: 3, z: 3 },
    ].map(project);
    void boxVerts;
    const edges: Array<[number, number]> = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    return { faces, pBox, edges };
  }, [yaw, pitch]);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {([
            ['iso', 'Góc 3D'],
            ['right', 'Nhìn từ bên phải'],
            ['front', 'Nhìn trực diện'],
            ['top', 'Nhìn từ trên xuống'],
          ] as const).map(([v, lbl]) => (
            <button
              key={v}
              type="button"
              onClick={() => setPreset(v)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                viewPreset === v ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
          <input
            type="checkbox"
            checked={showHiddenEdges}
            onChange={(e) => setShowHiddenEdges(e.target.checked)}
            className="accent-emerald-600"
          />
          Nét đứt khung không gian
        </label>
      </div>

      <svg
        viewBox="0 0 390 225"
        role="img"
        aria-label="Mô hình không gian 3D chồng khối lập phương xoay tự do"
        className="w-full max-h-60 h-auto bg-slate-50 rounded-xl border border-slate-200 select-none touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = { x: e.clientX, y: e.clientY, yaw, pitch };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          setYaw(Math.round((dragRef.current.yaw - dx * 0.65) % 360));
          setPitch(Math.max(-10, Math.min(88, Math.round(dragRef.current.pitch + dy * 0.55))));
          setViewPreset('iso');
        }}
        onPointerUp={(e) => {
          if (dragRef.current) {
            e.currentTarget.releasePointerCapture(e.pointerId);
            dragRef.current = null;
            onMilestone?.();
          }
        }}
      >
        {/* Back dashed edges */}
        {showHiddenEdges &&
          renderedFaces.edges.map(([a, b], idx) => (
            <line
              key={`edge-${idx}`}
              x1={renderedFaces.pBox[a].sx}
              y1={renderedFaces.pBox[a].sy}
              x2={renderedFaces.pBox[b].sx}
              y2={renderedFaces.pBox[b].sy}
              stroke="#94a3b8"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          ))}

        {/* Sorted 3D cube faces */}
        {renderedFaces.faces.map((f) => (
          <polygon
            key={f.key}
            points={f.points}
            fill={f.fill}
            stroke="#065f46"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        ))}

        <text x="12" y="212" fontSize="10.5" fontWeight="700" fill="#475569">
          Kéo trực tiếp để xoay 3D · Góc xoay: {fmtVi(yaw)}° / Cao: {fmtVi(pitch)}°
        </text>
      </svg>

      <div className="text-xs font-bold text-slate-700">
        {viewPreset === 'right'
          ? canReveal
            ? `Góc nhìn từ bên phải thấy ${rightHeights.join(' + ')} = ${fmtVi(rightCount)} hình vuông!`
            : 'Hãy đếm trực tiếp từng hình vuông màu xanh trên hình chiếu bên phải!'
          : 'Kéo chuột/ngón tay để xoay tự do khối 3D hoặc bấm "Nhìn từ bên phải" để đối chiếu hình chiếu.'}
      </div>
    </div>
  );
};

export const GeometryToolsBundle: React.FC<TemplateComponentProps> = (props) => {
  switch (props.record.templateId) {
    case 'ANGLE_MEASUREMENT':
    case 'ANGLE_CLASSIFICATION':
      return <AngleLab {...props} />;
    case 'PARALLEL_LINES':
    case 'PERPENDICULAR_LINES':
      return <LinesLab {...props} />;
    case 'AREA_GRID':
      return <AreaGridLab {...props} />;
    case 'SHAPE_COMPOSITION':
      return <ShapeCompositionLab {...props} />;
    case 'GEOMETRIC_SOLID':
      return <GeometricSolidLab {...props} />;
    default:
      return <AngleLab {...props} />;
  }
};

export default GeometryToolsBundle;
