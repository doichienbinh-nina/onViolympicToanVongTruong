import React, { useEffect, useMemo, useRef, useState } from 'react';
import { fmtVi } from '../SimulationAnimationEngine';
import { TemplateComponentProps } from '../types';

function fmt(n: number): string {
  return n.toLocaleString('vi-VN');
}

const PLACE_NAMES = [
  'Trăm triệu',
  'Chục triệu',
  'Triệu',
  'Trăm nghìn',
  'Chục nghìn',
  'Nghìn',
  'Trăm',
  'Chục',
  'Đơn vị',
];

const PLACE_VALUES = [
  100_000_000,
  10_000_000,
  1_000_000,
  100_000,
  10_000,
  1_000,
  100,
  10,
  1,
];

/* 1. PLACE_VALUE_TABLE */
const PlaceValueTable: React.FC<TemplateComponentProps> = ({ params, effectiveMode, onMilestone }) => {
  const isSandbox = effectiveMode === 'explore_sandbox';
  const canReveal = effectiveMode !== 'visualize_only';
  const [num, setNum] = useState(Number(params.number ?? 7054836));
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const effNum = isSandbox ? num : Number(params.number ?? 7054836);
  const padded = String(Math.max(0, Math.round(effNum))).padStart(9, ' ');
  const highlightDigit = params.highlightDigit !== undefined ? Number(params.highlightDigit) : null;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-extrabold">
        <div className="bg-rose-100 text-rose-900 py-1 rounded-t-lg">Lớp triệu</div>
        <div className="bg-amber-100 text-amber-900 py-1 rounded-t-lg">Lớp nghìn</div>
        <div className="bg-sky-100 text-sky-900 py-1 rounded-t-lg">Lớp đơn vị</div>
      </div>

      <div className="grid grid-cols-9 gap-1">
        {padded.split('').map((ch, idx) => {
          const isBlank = ch === ' ';
          const digit = isBlank ? null : Number(ch);
          const isSelected = selectedIdx === idx;
          const isHint = canReveal && highlightDigit !== null && digit === highlightDigit;
          const clsBg = idx < 3 ? 'bg-rose-50' : idx < 6 ? 'bg-amber-50' : 'bg-sky-50';
          return (
            <button
              key={idx}
              type="button"
              disabled={isBlank}
              onClick={() => {
                setSelectedIdx(idx);
                onMilestone?.();
              }}
              className={`rounded-xl border p-1.5 flex flex-col items-center transition-all ${
                isSelected
                  ? 'border-blue-600 bg-blue-600 text-white scale-105'
                  : isHint
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                    : `${clsBg} border-slate-200 text-slate-900 hover:border-blue-400`
              } disabled:opacity-35`}
            >
              <span className="text-[9px] font-bold leading-tight text-center h-6 flex items-center">
                {PLACE_NAMES[idx]}
              </span>
              <span className="text-lg sm:text-xl font-black font-mono mt-1">
                {isBlank ? '—' : ch}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">
        {selectedIdx !== null && padded[selectedIdx] !== ' ' ? (
          canReveal ? (
            <span>
              Chữ số <strong className="text-blue-700">{padded[selectedIdx]}</strong> ở hàng{' '}
              <strong>{PLACE_NAMES[selectedIdx]}</strong> → Giá trị ={' '}
              <strong className="text-emerald-700">
                {fmt(Number(padded[selectedIdx]) * PLACE_VALUES[selectedIdx])}
              </strong>
            </span>
          ) : (
            <span>
              Chữ số <strong className="text-blue-700">{padded[selectedIdx]}</strong> thuộc hàng{' '}
              <strong>{PLACE_NAMES[selectedIdx]}</strong> (Hãy tự tính giá trị của chữ số này!).
            </span>
          )
        ) : (
          'Bấm vào một chữ số bất kỳ trên bảng để xem hàng và lớp của nó.'
        )}
      </div>

      {isSandbox && (
        <label className="block text-xs font-bold text-slate-700">
          Nhập thử số khác:
          <input
            type="number"
            min={0}
            max={999999999}
            value={num}
            onChange={(e) => setNum(Math.max(0, Math.min(999999999, Number(e.target.value) || 0)))}
            className="mt-1 w-full px-3 py-1.5 rounded-xl border border-slate-300 font-mono text-sm"
          />
        </label>
      )}
    </div>
  );
};

/* 2. NUMBER_LINE (Pointer Events drag + jump arcs) */
const NumberLineLab: React.FC<TemplateComponentProps> = ({ params, onMilestone }) => {
  const start = Number(params.start ?? 0);
  const step = Math.max(1, Number(params.step ?? 10));
  const count = Math.min(12, Math.max(4, Number(params.count ?? 10)));
  const [posIdx, setPosIdx] = useState(() => {
    const m = Number(params.marker ?? start + step * 3);
    return Math.max(0, Math.min(count, Math.round((m - start) / step)));
  });
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const currentVal = start + posIdx * step;

  const updateFromPointer = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = ((clientX - rect.left) / rect.width) * 480;
    const ratio = (svgX - 36) / 408;
    const idx = Math.max(0, Math.min(count, Math.round(ratio * count)));
    setPosIdx(idx);
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span>Kéo trực tiếp điểm xanh trên trục số · Mỗi bước = {fmtVi(step)}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPosIdx((i) => Math.max(0, i - 1));
              onMilestone?.();
            }}
            className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50"
          >
            − {fmtVi(step)}
          </button>
          <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-mono tabular-nums">
            {fmtVi(currentVal)}
          </span>
          <button
            type="button"
            onClick={() => {
              setPosIdx((i) => Math.min(count, i + 1));
              onMilestone?.();
            }}
            className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50"
          >
            + {fmtVi(step)}
          </button>
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 480 112"
        role="img"
        aria-label="Trục số tương tác kéo thả"
        className="w-full h-auto select-none touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          updateFromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          updateFromPointer(e.clientX);
        }}
        onPointerUp={(e) => {
          if (dragging) {
            e.currentTarget.releasePointerCapture(e.pointerId);
            setDragging(false);
            onMilestone?.();
          }
        }}
      >
        <line x1="28" y1="64" x2="452" y2="64" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
        {/* Jump arcs from 0 to posIdx */}
        {Array.from({ length: posIdx }).map((_, j) => {
          const x1 = 36 + (j / count) * 408;
          const x2 = 36 + ((j + 1) / count) * 408;
          const xm = (x1 + x2) / 2;
          return (
            <path
              key={`arc-${j}`}
              d={`M ${x1} 60 Q ${xm} 42 ${x2} 60`}
              fill="none"
              stroke="#60a5fa"
              strokeWidth="2"
            />
          );
        })}
        {Array.from({ length: count + 1 }).map((_, i) => {
          const x = 36 + (i / count) * 408;
          const active = i === posIdx;
          return (
            <g key={i}>
              <line x1={x} y1="55" x2={x} y2="73" stroke="#334155" strokeWidth="2" />
              <text x={x} y="92" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
                {fmtVi(start + i * step)}
              </text>
              {active && (
                <>
                  <circle cx={x} cy="64" r="11" fill="#2563eb" fillOpacity="0.18" />
                  <circle cx={x} cy="64" r="8" fill="#2563eb" stroke="#ffffff" strokeWidth="2.5" />
                  <rect x={Math.min(418, Math.max(6, x - 28))} y="12" width="56" height="24" rx="6" fill="#2563eb" />
                  <text
                    x={Math.min(446, Math.max(34, x))}
                    y="28"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="800"
                    fill="#ffffff"
                  >
                    {fmtVi(start + i * step)}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* 3. NUMBER_ORDERING */
const NumberOrderingLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode, onMilestone }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const initial = useMemo(() => {
    const list = Array.isArray(params.compareNumbers)
      ? params.compareNumbers.map((x) => Number(x)).filter((n) => Number.isFinite(n))
      : [1487063, 2487603, 2847063, 2478630];
    return list.length >= 2 ? list : [1487063, 2487603, 2847063, 2478630];
  }, [params.compareNumbers]);

  const [cards, setCards] = useState<number[]>(initial);
  const [alignColumns, setAlignColumns] = useState(true);

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= cards.length) return;
    setCards((prev) => {
      const copy = [...prev];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
      return copy;
    });
    onMilestone?.();
  };

  const maxLen = Math.max(...cards.map((n) => String(n).length));
  const maxVal = Math.max(...cards);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span>Xếp thẳng cột từng hàng để so sánh từ trái sang phải:</span>
        <button
          type="button"
          onClick={() => setAlignColumns((v) => !v)}
          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
        >
          {alignColumns ? 'Hiện dạng thẻ ngang' : 'Xếp thẳng cột'}
        </button>
      </div>

      <div className="space-y-2">
        {cards.map((n, idx) => {
          const str = String(n).padStart(maxLen, ' ');
          return (
            <div
              key={`${n}-${idx}`}
              className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 ${
                canReveal && n === maxVal ? 'border-emerald-400 bg-emerald-50/70' : 'border-slate-200 bg-slate-50/70'
              }`}
            >
              <div className="flex items-center gap-1 font-mono text-sm sm:text-base font-black">
                {alignColumns ? (
                  str.split('').map((ch, ci) => (
                    <span
                      key={ci}
                      className="w-6 h-7 rounded bg-white border border-slate-200 inline-flex items-center justify-center text-slate-900"
                    >
                      {ch === ' ' ? '' : ch}
                    </span>
                  ))
                ) : (
                  <span>{fmt(n)}</span>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className="px-2 py-1 rounded bg-white border border-slate-200 text-xs font-bold disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === cards.length - 1}
                  className="px-2 py-1 rounded bg-white border border-slate-200 text-xs font-bold disabled:opacity-30"
                >
                  ↓
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 4. ROUNDING_NUMBER */
const RoundingNumberLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode, onMilestone }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const num = Number(params.number ?? 18705681);
  const [unitStep, setUnitStep] = useState<number>(() => {
    const t = String(params.roundTarget || 'hundred-thousand');
    if (t === 'million') return 1_000_000;
    if (t === 'ten-thousand') return 10_000;
    if (t === 'thousand') return 1_000;
    return 100_000;
  });

  const lower = Math.floor(num / unitStep) * unitStep;
  const upper = lower + unitStep;
  const mid = lower + unitStep / 2;
  const rounded = num >= mid ? upper : lower;
  const ratio = (num - lower) / unitStep;
  const markerX = 48 + ratio * 384;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span>Số cần xét: <strong className="text-blue-700 font-mono">{fmt(num)}</strong></span>
        <div className="flex flex-wrap gap-1">
          {([
            [10_000, 'Chục nghìn'],
            [100_000, 'Trăm nghìn'],
            [1_000_000, 'Triệu'],
          ] as const).map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                setUnitStep(val);
                onMilestone?.();
              }}
              className={`px-2 py-1 rounded-lg border text-[11px] ${
                unitStep === val ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 480 120" className="w-full h-auto select-none">
        <line x1="48" y1="68" x2="432" y2="68" stroke="#1e293b" strokeWidth="3.5" />
        {/* Lower, Mid, Upper ticks */}
        <line x1="48" y1="54" x2="48" y2="82" stroke="#0284c7" strokeWidth="3" />
        <line x1="240" y1="58" x2="240" y2="78" stroke="#d97706" strokeWidth="2.5" strokeDasharray="3 2" />
        <line x1="432" y1="54" x2="432" y2="82" stroke="#059669" strokeWidth="3" />

        <text x="48" y="102" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0369a1">{fmt(lower)}</text>
        <text x="240" y="102" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#b45309">Giữa ({fmt(mid)})</text>
        <text x="432" y="102" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">{fmt(upper)}</text>

        <circle cx={markerX} cy="68" r="8" fill="#ea580c" stroke="#ffffff" strokeWidth="2.5" />
        <rect x={Math.min(360, Math.max(12, markerX - 54))} y="16" width="108" height="24" rx="7" fill="#ea580c" />
        <text
          x={Math.min(414, Math.max(66, markerX))}
          y="32"
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill="#ffffff"
        >
          {fmt(num)}
        </text>
      </svg>

      <div className="text-xs font-bold text-slate-700">
        {canReveal
          ? `Điểm nằm ${num >= mid ? 'từ mốc giữa trở về bên phải' : 'bên trái mốc giữa'} → Làm tròn được: ${fmt(rounded)}`
          : 'Quan sát điểm màu cam gần mốc bên trái hay mốc bên phải hơn!'}
      </div>
    </div>
  );
};

/* 5 & 6. COLUMN_ADDITION / COLUMN_SUBTRACTION */
const ColumnAddSub: React.FC<TemplateComponentProps> = ({ record, params, effectiveMode, playbackStep }) => {
  const isAdd = record.templateId === 'COLUMN_ADDITION';
  const canReveal = effectiveMode !== 'visualize_only';
  const a = Math.max(0, Math.round(Number(params.operandA ?? (isAdd ? 1234567 : 85724))));
  const b = Math.max(0, Math.round(Number(params.operandB ?? (isAdd ? 720000 : 47561))));
  const res = isAdd ? a + b : Math.max(0, a - b);

  const sA = String(a);
  const sB = String(b);
  const sR = String(res);
  const cols = Math.max(sA.length, sB.length, sR.length);
  const pA = sA.padStart(cols, ' ');
  const pB = sB.padStart(cols, ' ');
  const pR = sR.padStart(cols, ' ');

  const revealedRightDigits = canReveal ? Math.min(cols, playbackStep === 0 ? cols : playbackStep) : 0;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="text-xs font-extrabold text-slate-700">
        Đặt tính thẳng cột trên giấy ô ly ({isAdd ? 'Phép cộng' : 'Phép trừ'})
      </div>
      <div className="inline-block rounded-xl border border-sky-200 bg-sky-50/40 p-4 font-mono text-xl sm:text-2xl font-black tracking-widest">
        <div className="flex justify-end gap-1 text-slate-900">
          {pA.split('').map((c, i) => (
            <span key={i} className="w-7 text-center">{c}</span>
          ))}
        </div>
        <div className="flex justify-end gap-1 text-slate-900 relative">
          <span className="w-7 text-center text-blue-700">{isAdd ? '+' : '−'}</span>
          {pB.split('').map((c, i) => (
            <span key={i} className="w-7 text-center">{c}</span>
          ))}
        </div>
        <div className="border-t-2 border-slate-800 my-1.5" />
        <div className="flex justify-end gap-1 text-emerald-700">
          {pR.split('').map((c, i) => {
            const fromRight = cols - 1 - i;
            const visible = fromRight < revealedRightDigits;
            return (
              <span key={i} className="w-7 text-center">
                {visible ? c : '?'}
              </span>
            );
          })}
        </div>
      </div>
      <p className="text-xs font-semibold text-slate-600">
        {canReveal
          ? `Cộng/trừ lần lượt từng cột từ hàng đơn vị sang trái → Kết quả = ${fmt(res)}`
          : 'Các chữ số cùng hàng đã được đặt thẳng cột. Em hãy tính từ phải sang trái trên vở nháp!'}
      </p>
    </div>
  );
};

/* 7. COLUMN_MULTIPLICATION */
const ColumnMultiplication: React.FC<TemplateComponentProps> = ({ params, effectiveMode, playbackStep }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const a = Math.max(1, Math.round(Number(params.operandA ?? 245)));
  const b = Math.max(2, Math.round(Number(params.operandB ?? 36)));
  const bDigits = String(b).split('').reverse().map(Number);
  const partials = bDigits.map((d, shift) => ({ d, shift, val: a * d }));
  const total = a * b;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="text-xs font-extrabold text-slate-700">
        Đặt tính Phép nhân &amp; Tích riêng ({fmt(a)} × {fmt(b)})
      </div>
      <div className="inline-block rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 font-mono text-lg sm:text-xl font-black text-right">
        <div>{a}</div>
        <div>× {b}</div>
        <div className="border-t-2 border-slate-800 my-1" />
        {canReveal ? (
          <>
            {partials.map((p, idx) => (
              <div
                key={idx}
                style={{ paddingRight: `${p.shift * 14}px` }}
                className={playbackStep === 0 || playbackStep > idx ? 'text-indigo-700' : 'opacity-20'}
              >
                {p.val}
              </div>
            ))}
            {partials.length > 1 && (
              <>
                <div className="border-t-2 border-slate-800 my-1" />
                <div className="text-emerald-700">{total}</div>
              </>
            )}
          </>
        ) : (
          <div className="text-slate-400">? ? ?</div>
        )}
      </div>
    </div>
  );
};

/* 8. LONG_DIVISION */
const LongDivisionLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const a = Math.max(1, Math.round(Number(params.operandA ?? 901)));
  const b = Math.max(1, Math.round(Number(params.operandB ?? 7)));
  const r = Math.max(0, Math.round(Number(params.remainder ?? 5)));
  const unknown = String(params.unknownField || 'divisor');

  const computedDivisor = Math.round((a - r) / b);
  const computedQuotient = Math.floor(a / b);
  const computedRem = a % b;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="text-xs font-extrabold text-slate-700">Khung phép chia có dư chuẩn Việt Nam</div>
      <div className="flex flex-wrap items-center gap-6">
        <div className="inline-grid grid-cols-2 border-collapse font-mono text-lg font-black">
          <div className="pr-4 py-1 border-r-2 border-slate-800 text-slate-900">{a}</div>
          <div className="pl-4 py-1 border-b-2 border-slate-800 text-blue-700">
            {unknown === 'divisor' ? (canReveal ? computedDivisor : '□') : b}
          </div>
          <div className="pr-4 py-1 border-r-2 border-slate-800 text-amber-700 text-sm">
            Dư: {unknown === 'divisor' ? r : canReveal ? computedRem : '?'}
          </div>
          <div className="pl-4 py-1 text-emerald-700">
            {unknown === 'divisor' ? b : canReveal ? computedQuotient : '?'}
          </div>
        </div>
        <div className="text-xs font-bold text-slate-700 space-y-1">
          <div>Công thức chia có dư:</div>
          <div className="font-mono bg-slate-100 px-2.5 py-1 rounded-lg">
            Số bị chia = Số chia × Thương + Số dư
          </div>
          {canReveal && unknown === 'divisor' && (
            <div className="text-emerald-700 font-mono">
              □ = ({a} − {r}) : {b} = {a - r} : {b} = {computedDivisor}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* 9. MULTIPLICATION_ARRAY */
const MultiplicationArrayLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode, onMilestone }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const rows = Math.min(10, Math.max(2, Number(params.rows ?? 6)));
  const cols = Math.min(12, Math.max(3, Number(params.cols ?? 8)));
  const [splitAt, setSplitAt] = useState(Math.min(cols - 1, Math.max(1, Number(params.splitAt ?? 5))));

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="text-xs font-extrabold text-slate-700">
        Tách mảng {rows} × {cols} thành ({rows} × {splitAt}) + ({rows} × {cols - splitAt})
      </div>
      <div className="overflow-x-auto">
        <div className="inline-flex flex-col gap-1">
          {Array.from({ length: rows }).map((_, r) => (
            <div key={r} className="flex gap-1">
              {Array.from({ length: cols }).map((__, c) => (
                <div
                  key={c}
                  className={`w-6 h-6 rounded-md border ${
                    c < splitAt
                      ? 'bg-sky-400 border-sky-600'
                      : 'bg-amber-400 border-amber-600'
                  } ${c === splitAt ? 'ml-2' : ''}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <label className="block text-xs font-bold text-slate-700">
        Kéo vạch tách cột ({splitAt} | {cols - splitAt}):
        <input
          type="range"
          min={1}
          max={cols - 1}
          value={splitAt}
          onChange={(e) => {
            setSplitAt(Number(e.target.value));
            onMilestone?.();
          }}
          className="w-full mt-1 accent-blue-600"
        />
      </label>
      {canReveal && (
        <div className="text-xs font-mono font-bold text-emerald-800">
          {rows} × {cols} = {rows * splitAt} + {rows * (cols - splitAt)} = {rows * cols}
        </div>
      )}
    </div>
  );
};

/* 10. EQUAL_GROUPS (Logic / Sharing) */
const EqualGroupsLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode, onMilestone }) => {
  const isSandbox = effectiveMode === 'explore_sandbox';
  const [totalItems, setTotalItems] = useState(Math.min(48, Math.max(4, Number(params.totalItems ?? 23))));
  const [groups, setGroups] = useState(Math.min(8, Math.max(2, Number(params.groups ?? 4))));
  const itemLabel = String(params.itemLabel || 'viên bi');

  const perGroup = Math.floor(totalItems / groups);
  const leftover = totalItems % groups;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {Array.from({ length: groups }).map((_, g) => (
          <div key={g} className="rounded-xl border border-fuchsia-200 bg-fuchsia-50/60 p-2.5">
            <div className="text-[11px] font-extrabold text-fuchsia-900 mb-1.5">Khay {g + 1}</div>
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: perGroup }).map((__, i) => (
                <span key={i} className="w-3.5 h-3.5 rounded-full bg-fuchsia-500 inline-block" />
              ))}
            </div>
          </div>
        ))}
      </div>

      {leftover > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 flex items-center gap-2 text-xs font-bold text-amber-900">
          <span>Còn dư {leftover} {itemLabel}:</span>
          <div className="flex gap-1">
            {Array.from({ length: leftover }).map((_, i) => (
              <span key={i} className="w-3.5 h-3.5 rounded-full bg-amber-500 inline-block" />
            ))}
          </div>
        </div>
      )}

      {isSandbox && (
        <div className="grid grid-cols-2 gap-3 text-xs font-bold text-slate-700">
          <label>
            Tổng số {itemLabel}: {totalItems}
            <input
              type="range"
              min={4}
              max={48}
              value={totalItems}
              onChange={(e) => {
                setTotalItems(Number(e.target.value));
                onMilestone?.();
              }}
              className="w-full accent-fuchsia-600"
            />
          </label>
          <label>
            Số khay: {groups}
            <input
              type="range"
              min={2}
              max={8}
              value={groups}
              onChange={(e) => {
                setGroups(Number(e.target.value));
                onMilestone?.();
              }}
              className="w-full accent-fuchsia-600"
            />
          </label>
        </div>
      )}
    </div>
  );
};

/* 11. EXPRESSION_GROUPING (with Mathematical Legality Validation + Undo + History) */
const ExpressionGroupingLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode, onMilestone }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const initialTerms = useMemo(() => {
    const arr = Array.isArray(params.terms)
      ? params.terms.map(Number).filter((n) => Number.isFinite(n))
      : [25, 17, 4];
    return arr.length >= 2 ? arr : [25, 17, 4];
  }, [params.terms]);
  const op = String(params.operator || '×');

  const [terms, setTerms] = useState<number[]>(initialTerms);
  const [groupedPair, setGroupedPair] = useState<[number, number] | null>(null);
  const [history, setHistory] = useState<number[][]>([]);
  const [warning, setWarning] = useState<string | null>(null);

  const isCommutative = op === '+' || op === '×';

  const swapWithNext = (idx: number) => {
    if (!isCommutative) {
      setWarning('Phép trừ (−) KHÔNG có tính chất giao hoán! Không thể tự ý đổi chỗ hai số.');
      return;
    }
    setWarning(null);
    setHistory((h) => [...h, terms]);
    setTerms((prev) => {
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
    setGroupedPair(null);
    onMilestone?.();
  };

  const handleGroupAdjacent = (idx: number) => {
    if (!isCommutative) {
      setWarning('Trong phép trừ (−), thêm ngoặc sai quy tắc sẽ làm đổi giá trị biểu thức!');
      return;
    }
    setWarning(null);
    setGroupedPair([idx, idx + 1]);
    onMilestone?.();
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    setTerms(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
    setGroupedPair(null);
    setWarning(null);
  };

  const value =
    op === '×'
      ? terms.reduce((acc, v) => acc * v, 1)
      : op === '+'
        ? terms.reduce((acc, v) => acc + v, 0)
        : terms.slice(1).reduce((acc, v) => acc - v, terms[0]);

  const groupVal =
    groupedPair !== null
      ? op === '×'
        ? terms[groupedPair[0]] * terms[groupedPair[1]]
        : terms[groupedPair[0]] + terms[groupedPair[1]]
      : null;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span>Đổi chỗ hai số cạnh nhau hoặc gom ngoặc để tính nhanh:</span>
        <button
          type="button"
          onClick={handleUndo}
          disabled={history.length === 0}
          className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-700 disabled:opacity-40"
        >
          Hoàn tác ({history.length})
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 py-2">
        {terms.map((t, idx) => {
          const inGroupStart = groupedPair?.[0] === idx;
          const inGroupEnd = groupedPair?.[1] === idx;
          return (
            <React.Fragment key={`${idx}-${t}`}>
              {inGroupStart && <span className="text-xl font-black text-violet-700">(</span>}
              <span
                className={`px-3.5 py-2 rounded-xl border-2 font-mono text-base font-black ${
                  inGroupStart || inGroupEnd
                    ? 'bg-violet-100 border-violet-500 text-violet-950'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                {fmt(t)}
              </span>
              {inGroupEnd && <span className="text-xl font-black text-violet-700">)</span>}
              {idx < terms.length - 1 && (
                <div className="flex flex-col items-center gap-1">
                  <span className="text-base font-black text-slate-600">{op}</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => swapWithNext(idx)}
                      className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-blue-100 text-[10px] font-bold text-slate-700"
                      title="Đổi chỗ 2 số cạnh nhau"
                    >
                      ⇄
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGroupAdjacent(idx)}
                      className="px-1.5 py-0.5 rounded bg-violet-100 hover:bg-violet-200 text-[10px] font-bold text-violet-800"
                      title="Gom ngoặc cặp này"
                    >
                      ( )
                    </button>
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {warning && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800">
          {warning}
        </div>
      )}

      {groupVal !== null && (
        <div className="rounded-xl bg-violet-50 border border-violet-200 px-3 py-2 text-xs font-bold text-violet-900">
          Giá trị trong ngoặc: {fmt(terms[groupedPair![0]])} {op} {fmt(terms[groupedPair![1]])} ={' '}
          <strong className="font-mono">{fmt(groupVal)}</strong>
        </div>
      )}

      {canReveal && (
        <div className="text-xs font-mono font-bold text-emerald-800">
          Giá trị biểu thức = {fmt(value)}
        </div>
      )}
    </div>
  );
};

/* 12. BALANCE_SCALE (Fixed-step Symplectic Euler damped harmonic beam physics) */
const BalanceScaleLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode, reducedMotion, onMilestone }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const baseLeft = Number(params.leftValue ?? 86);
  const targetRight = Number(params.rightValue ?? 100);
  const unit = String(params.unit || 'yến');
  const leftLabel = String(params.leftLabel || `${fmtVi(baseLeft)} ${unit}`);
  const rightLabel = String(params.rightLabel || `${fmtVi(targetRight)} ${unit}`);

  const [added, setAdded] = useState(0);
  const totalLeft = baseLeft + added;
  const diff = targetRight - totalLeft;
  const targetDeg = Math.max(-14, Math.min(14, (diff / Math.max(10, targetRight)) * 35));
  const balanced = diff === 0;

  const [beamDeg, setBeamDeg] = useState(targetDeg);
  const physRef = useRef({ theta: targetDeg, omega: 0 });

  useEffect(() => {
    if (reducedMotion) {
      physRef.current = { theta: targetDeg, omega: 0 };
      setBeamDeg(targetDeg);
      return;
    }
    let rafId = 0;
    let lastTs = performance.now();
    let acc = 0;
    const DT = 1 / 240;
    const K = 42;
    const DAMP = 6.5;

    const onVis = () => {
      if (document.hidden) window.cancelAnimationFrame(rafId);
    };
    document.addEventListener('visibilitychange', onVis);

    const step = (ts: number) => {
      const frameDt = Math.min(Math.max(0, (ts - lastTs) / 1000), 0.05);
      lastTs = ts;
      acc += frameDt;
      while (acc >= DT) {
        const accel = -K * (physRef.current.theta - targetDeg) - DAMP * physRef.current.omega;
        // Symplectic Euler (velocity first, then position)
        physRef.current.omega += accel * DT;
        physRef.current.theta += physRef.current.omega * DT;
        acc -= DT;
      }
      setBeamDeg(physRef.current.theta);
      const settled =
        Math.abs(physRef.current.theta - targetDeg) < 0.04 &&
        Math.abs(physRef.current.omega) < 0.04;
      if (!settled && !document.hidden) {
        rafId = window.requestAnimationFrame(step);
      } else {
        physRef.current = { theta: targetDeg, omega: 0 };
        setBeamDeg(targetDeg);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [targetDeg, reducedMotion]);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <svg viewBox="0 0 420 175" role="img" aria-label="Cân thăng bằng hai đĩa có dao động vật lý" className="w-full h-auto select-none">
        <polygon points="190,158 230,158 210,104" fill="#475569" />
        {/* Center needle */}
        <line x1="210" y1="104" x2="210" y2="54" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
        <g transform={`rotate(${beamDeg.toFixed(2)} 210 104)`}>
          <line x1="210" y1="104" x2="210" y2="62" stroke={balanced ? '#059669' : '#d97706'} strokeWidth="2.5" />
          <line x1="75" y1="104" x2="345" y2="104" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
          <rect x="42" y="68" width="96" height="32" rx="8" fill="#fde68a" stroke="#d97706" strokeWidth="2" />
          <text x="90" y="88" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#78350f">
            {leftLabel}{added > 0 ? ` +${fmtVi(added)}` : ''}
          </text>
          <rect x="282" y="68" width="96" height="32" rx="8" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
          <text x="330" y="88" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0c4a6e">
            {rightLabel}
          </text>
        </g>
        <circle cx="210" cy="104" r="6" fill={balanced ? '#10b981' : '#f59e0b'} />
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[1, 2, 5, 10].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => {
                setAdded((a) => a + w);
                onMilestone?.();
              }}
              className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold"
            >
              +{w} {unit}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAdded(0)}
            className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 text-xs font-bold"
          >
            Bỏ quả cân
          </button>
        </div>

        <span className={`text-xs font-extrabold tabular-nums ${balanced ? 'text-emerald-700' : 'text-slate-600'}`}>
          {balanced
            ? `Thăng bằng hoàn hảo! Đã thêm ${fmtVi(added)} ${unit}`
            : canReveal
              ? `Còn thiếu ${fmtVi(diff)} ${unit} để thăng bằng`
              : `Đã thêm: ${fmtVi(added)} ${unit}`}
        </span>
      </div>
    </div>
  );
};

/* 13. UNIT_CONVERSION */
const UnitConversionLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode, onMilestone }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const category = String(params.category || 'mass');
  const val = Number(params.leftValue ?? 37);
  const steps = category === 'area' ? ['m²', 'dm²', 'cm²'] : ['tấn', 'tạ', 'yến', 'kg'];
  const factor = category === 'area' ? 100 : 10;
  const [selectedUnit, setSelectedUnit] = useState(steps[steps.length - 1]);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="text-xs font-extrabold text-slate-700">
        Bậc thang đổi đơn vị {category === 'area' ? 'Diện tích (mỗi bậc × 100)' : 'Khối lượng (mỗi bậc × 10)'}
      </div>
      <div className="flex items-end gap-2">
        {steps.map((u, idx) => (
          <button
            key={u}
            type="button"
            onClick={() => {
              setSelectedUnit(u);
              onMilestone?.();
            }}
            style={{ height: `${56 + (steps.length - 1 - idx) * 18}px` }}
            className={`flex-1 rounded-xl border-2 font-extrabold text-xs sm:text-sm flex flex-col items-center justify-center transition-all ${
              selectedUnit === u
                ? 'bg-amber-500 text-white border-amber-600'
                : 'bg-amber-50 text-amber-950 border-amber-200 hover:border-amber-400'
            }`}
          >
            <span>{u}</span>
            {idx < steps.length - 1 && (
              <span className="text-[10px] opacity-75">×{factor} →</span>
            )}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">
        {canReveal && category === 'mass'
          ? `${val} kg = ${Math.floor(val / 10)} yến ${val % 10} kg`
          : `Đang chọn bậc "${selectedUnit}": đi sang phải nhân ${factor}, đi sang trái chia ${factor}.`}
      </div>
    </div>
  );
};

/* 14. INTERACTIVE_CLOCK (Pointer Events draggable minute hand & Century Timeline) */
const InteractiveClockLab: React.FC<TemplateComponentProps> = ({ params, effectiveMode, onMilestone }) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const modeKind = String(params.modeKind || 'clock');

  const [century, setCentury] = useState(Math.max(1, Math.min(25, Number(params.centuryNumber ?? 19))));
  const baseMinutes = Number(params.startHours ?? 7) * 60 + Number(params.startMinutes ?? 30);
  const [offsetMin, setOffsetMin] = useState(0);
  const clockRef = useRef<SVGSVGElement | null>(null);
  const prevDragAngleRef = useRef<number | null>(null);

  if (modeKind === 'century') {
    const startYear = (century - 1) * 100 + 1;
    const endYear = century * 100;
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-extrabold">
          <span>Dòng thời gian Thế kỉ thứ {century}</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => {
                setCentury((c) => Math.max(1, c - 1));
                onMilestone?.();
              }}
              className="px-2 py-1 rounded border border-slate-300"
            >
              −1 thế kỉ
            </button>
            <button
              type="button"
              onClick={() => {
                setCentury((c) => Math.min(25, c + 1));
                onMilestone?.();
              }}
              className="px-2 py-1 rounded border border-slate-300"
            >
              +1 thế kỉ
            </button>
          </div>
        </div>
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-center justify-between font-mono text-sm font-black text-amber-950">
          <span>Năm đầu: {canReveal ? startYear : '…01'}</span>
          <span className="text-xs font-sans font-bold text-amber-700">100 năm</span>
          <span>Năm cuối: {canReveal ? endYear : '…00'}</span>
        </div>
      </div>
    );
  }

  const curTotal = (baseMinutes + offsetMin + 1440) % 1440;
  const h = Math.floor(curTotal / 60);
  const m = curTotal % 60;
  const minAngle = m * 6 - 90;
  const hourAngle = ((h % 12) + m / 60) * 30 - 90;

  const getPointerClockDeg = (clientX: number, clientY: number) => {
    const svg = clockRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = ((clientX - rect.left) / rect.width) * 180 - 90;
    const y = ((clientY - rect.top) / rect.height) * 180 - 90;
    return ((Math.atan2(y, x) * 180) / Math.PI + 450) % 360;
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row items-center gap-4">
      <svg
        ref={clockRef}
        viewBox="0 0 180 180"
        role="img"
        aria-label="Đồng hồ tương tác có thể kéo kim phút"
        className="w-44 h-44 shrink-0 select-none touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          prevDragAngleRef.current = getPointerClockDeg(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (prevDragAngleRef.current === null) return;
          const deg = getPointerClockDeg(e.clientX, e.clientY);
          if (deg === null) return;
          let deltaDeg = deg - prevDragAngleRef.current;
          if (deltaDeg > 180) deltaDeg -= 360;
          if (deltaDeg < -180) deltaDeg += 360;
          const deltaMin = Math.round(deltaDeg / 6);
          if (deltaMin !== 0) {
            setOffsetMin((o) => o + deltaMin);
            prevDragAngleRef.current = deg;
          }
        }}
        onPointerUp={(e) => {
          if (prevDragAngleRef.current !== null) {
            e.currentTarget.releasePointerCapture(e.pointerId);
            prevDragAngleRef.current = null;
            onMilestone?.();
          }
        }}
      >
        <circle cx="90" cy="90" r="82" fill="#f8fafc" stroke="#0f172a" strokeWidth="4" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = ((i * 30 - 60) * Math.PI) / 180;
          return (
            <text
              key={i}
              x={90 + Math.cos(a) * 64}
              y={90 + Math.sin(a) * 64 + 4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill="#334155"
            >
              {i + 1}
            </text>
          );
        })}
        <line
          x1="90"
          y1="90"
          x2={90 + Math.cos((hourAngle * Math.PI) / 180) * 42}
          y2={90 + Math.sin((hourAngle * Math.PI) / 180) * 42}
          stroke="#0f172a"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line
          x1="90"
          y1="90"
          x2={90 + Math.cos((minAngle * Math.PI) / 180) * 60}
          y2={90 + Math.sin((minAngle * Math.PI) / 180) * 60}
          stroke="#2563eb"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle
          cx={90 + Math.cos((minAngle * Math.PI) / 180) * 60}
          cy={90 + Math.sin((minAngle * Math.PI) / 180) * 60}
          r="5"
          fill="#2563eb"
          stroke="#ffffff"
          strokeWidth="1.5"
        />
        <circle cx="90" cy="90" r="5" fill="#dc2626" />
      </svg>

      <div className="flex-1 space-y-2.5 text-xs">
        <div className="text-xl font-black font-mono text-blue-700 tabular-nums">
          {String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}
        </div>
        <div className="text-slate-600 font-semibold">
          Kéo trực tiếp kim phút xanh hoặc bấm nút · Độ lệch:{' '}
          <strong className="text-slate-900 tabular-nums">{offsetMin} phút</strong>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[-35, -20, -15, -5, 5, 15, 20].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setOffsetMin((o) => o + d);
                onMilestone?.();
              }}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 font-bold text-slate-700"
            >
              {d > 0 ? `+${d}p` : `${d}p`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 15. BAR_CHART */
const BarChartLab: React.FC<TemplateComponentProps> = ({ params, onMilestone }) => {
  const initialVals = useMemo(() => {
    const arr = Array.isArray(params.values) ? params.values.map(Number).filter((n) => Number.isFinite(n)) : [27, 32, 33, 28];
    return arr.length >= 2 ? arr : [27, 32, 33, 28];
  }, [params.values]);
  const labels = Array.isArray(params.labels) && params.labels.length >= initialVals.length
    ? params.labels.map(String)
    : initialVals.map((_, i) => `Mục ${i + 1}`);
  const unit = String(params.unit || 'đơn vị');

  const [style, setStyle] = useState<'bar' | 'pictograph'>(
    params.chartStyle === 'pictograph' ? 'pictograph' : 'bar'
  );
  const [selected, setSelected] = useState<number[]>([]);

  const maxV = Math.max(...initialVals, 10);
  const toggleSel = (i: number) => {
    setSelected((prev) => {
      if (prev.includes(i)) return prev.filter((x) => x !== i);
      const next = [...prev, i].slice(-2);
      onMilestone?.();
      return next;
    });
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span>Bấm chọn 2 cột để so sánh hơn kém ({unit}):</span>
        <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
          <button
            type="button"
            onClick={() => setStyle('bar')}
            className={`px-2 py-1 rounded-md ${style === 'bar' ? 'bg-teal-600 text-white' : 'text-slate-600'}`}
          >
            Biểu đồ cột
          </button>
          <button
            type="button"
            onClick={() => setStyle('pictograph')}
            className={`px-2 py-1 rounded-md ${style === 'pictograph' ? 'bg-teal-600 text-white' : 'text-slate-600'}`}
          >
            Biểu đồ tranh
          </button>
        </div>
      </div>

      {style === 'bar' ? (
        <div className="h-48 border-b-2 border-slate-300 flex items-end justify-around gap-3 px-4 pt-6 bg-slate-50 rounded-xl">
          {initialVals.map((v, i) => {
            const isSel = selected.includes(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => toggleSel(i)}
                className="flex-1 max-w-[78px] h-full flex flex-col justify-end items-center"
              >
                <span className="text-xs font-extrabold text-slate-800 mb-1">{v}</span>
                <div
                  style={{ height: `${Math.max(10, (v / (maxV * 1.12)) * 100)}%` }}
                  className={`w-full rounded-t-xl border-2 transition-colors ${
                    isSel ? 'bg-amber-400 border-amber-600' : 'bg-teal-500 border-teal-700'
                  }`}
                />
                <span className="text-[11px] font-bold text-slate-600 mt-1">{labels[i]}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2 bg-slate-50 rounded-xl p-3">
          {initialVals.map((v, i) => (
            <button
              key={i}
              type="button"
              onClick={() => toggleSel(i)}
              className={`w-full text-left flex items-center gap-3 px-2.5 py-1.5 rounded-lg border ${
                selected.includes(i) ? 'bg-amber-50 border-amber-400' : 'bg-white border-slate-200'
              }`}
            >
              <span className="w-14 text-xs font-extrabold text-slate-700">{labels[i]}</span>
              <div className="flex flex-wrap gap-1 flex-1">
                {Array.from({ length: Math.min(12, Math.max(1, Math.round(v / 5))) }).map((_, idx) => (
                  <span key={idx} className="w-4 h-4 rounded-full bg-teal-500 inline-block" />
                ))}
              </div>
              <span className="text-xs font-mono font-bold text-slate-800">{v}</span>
            </button>
          ))}
        </div>
      )}

      {selected.length === 2 && (
        <div className="text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-3 py-2 rounded-xl">
          Chênh lệch giữa {labels[selected[0]]} ({initialVals[selected[0]]}) và {labels[selected[1]]} ({initialVals[selected[1]]}) là{' '}
          <strong>{Math.abs(initialVals[selected[0]] - initialVals[selected[1]])}</strong> {unit}.
        </div>
      )}
    </div>
  );
};

export const MathManipulativesBundle: React.FC<TemplateComponentProps> = (props) => {
  switch (props.record.templateId) {
    case 'PLACE_VALUE_TABLE':
      return <PlaceValueTable {...props} />;
    case 'NUMBER_LINE':
      return <NumberLineLab {...props} />;
    case 'NUMBER_ORDERING':
      return <NumberOrderingLab {...props} />;
    case 'ROUNDING_NUMBER':
      return <RoundingNumberLab {...props} />;
    case 'COLUMN_ADDITION':
    case 'COLUMN_SUBTRACTION':
      return <ColumnAddSub {...props} />;
    case 'COLUMN_MULTIPLICATION':
      return <ColumnMultiplication {...props} />;
    case 'LONG_DIVISION':
      return <LongDivisionLab {...props} />;
    case 'MULTIPLICATION_ARRAY':
      return <MultiplicationArrayLab {...props} />;
    case 'EQUAL_GROUPS':
      return <EqualGroupsLab {...props} />;
    case 'EXPRESSION_GROUPING':
      return <ExpressionGroupingLab {...props} />;
    case 'BALANCE_SCALE':
      return <BalanceScaleLab {...props} />;
    case 'UNIT_CONVERSION':
      return <UnitConversionLab {...props} />;
    case 'INTERACTIVE_CLOCK':
      return <InteractiveClockLab {...props} />;
    case 'BAR_CHART':
      return <BarChartLab {...props} />;
    default:
      return <PlaceValueTable {...props} />;
  }
};

export default MathManipulativesBundle;
