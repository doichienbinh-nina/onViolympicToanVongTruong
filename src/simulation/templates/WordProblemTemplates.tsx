import React, { useMemo, useState } from 'react';
import { TemplateComponentProps } from '../types';

function fmt(n: number): string {
  return n.toLocaleString('vi-VN');
}

/* ============================================================================
 * 1. SUM_DIFFERENCE_BAR_MODEL (Sơ đồ đoạn thẳng Tổng – Hiệu)
 * ============================================================================ */
const SumDifferenceBarModel: React.FC<TemplateComponentProps> = ({
  params,
  effectiveMode,
  playbackStep,
  onMilestone,
}) => {
  const isSandbox = effectiveMode === 'explore_sandbox';
  const canReveal = effectiveMode !== 'visualize_only';

  const [total, setTotal] = useState<number>(Number(params.total ?? 194));
  const [diff, setDiff] = useState<number>(Number(params.difference ?? 2));
  const [method, setMethod] = useState<'small-first' | 'large-first'>('small-first');
  const [cutDone, setCutDone] = useState(false);

  const labelLarge = String(params.labelLarge || 'Số lớn');
  const labelSmall = String(params.labelSmall || 'Số bé');
  const unit = String(params.unit || '');

  const effTotal = isSandbox ? total : Number(params.total ?? 194);
  const effDiff = isSandbox ? Math.min(diff, Math.max(0, effTotal - 2)) : Number(params.difference ?? 2);
  const smallVal = Math.round((effTotal - effDiff) / 2);
  const largeVal = smallVal + effDiff;

  // Step 0..5 from playback or interactive toggle
  const activeStep = canReveal ? Math.max(playbackStep, cutDone ? 3 : 0) : 0;

  const maxBarPx = 310;
  const smallRatio = Math.max(0.28, Math.min(0.82, smallVal / Math.max(1, largeVal)));
  const smallW = Math.round(maxBarPx * smallRatio);
  const diffW = Math.max(36, maxBarPx - smallW);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="text-xs font-extrabold text-slate-700">
            Sơ đồ đoạn thẳng · Tổng = <span className="text-blue-700">{fmt(effTotal)}</span> · Hiệu ={' '}
            <span className="text-amber-700">{fmt(effDiff)}</span> {unit}
          </div>
          {canReveal && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setMethod('small-first')}
                className={`px-2 py-1 rounded-md ${
                  method === 'small-first' ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                Cách 1: Cắt bớt Hiệu
              </button>
              <button
                type="button"
                onClick={() => setMethod('large-first')}
                className={`px-2 py-1 rounded-md ${
                  method === 'large-first' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                }`}
              >
                Cách 2: Bù thêm Hiệu
              </button>
            </div>
          )}
        </div>

        <svg viewBox="0 0 520 195" className="w-full h-auto select-none">
          {/* Small bar */}
          <text x="14" y="54" fontSize="13" fontWeight="800" fill="#1e293b">
            {labelSmall}
          </text>
          <rect
            x="92"
            y="34"
            width={smallW}
            height="32"
            rx="8"
            fill="#38bdf8"
            stroke="#0284c7"
            strokeWidth="2"
          />
          <text
            x={92 + smallW / 2}
            y="55"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill="#0c4a6e"
          >
            {canReveal && activeStep >= 4 ? `${fmt(smallVal)} ${unit}` : '?'}
          </text>

          {/* Ghost compensation bar for Method 2 */}
          {canReveal && method === 'large-first' && activeStep >= 2 && (
            <g>
              <rect
                x={92 + smallW}
                y="34"
                width={diffW}
                height="32"
                rx="8"
                fill="#fef3c7"
                stroke="#d97706"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <text
                x={92 + smallW + diffW / 2}
                y="55"
                textAnchor="middle"
                fontSize="12"
                fontWeight="800"
                fill="#92400e"
              >
                +{fmt(effDiff)}
              </text>
            </g>
          )}

          {/* Large bar = small segment + diff segment */}
          <text x="14" y="122" fontSize="13" fontWeight="800" fill="#1e293b">
            {labelLarge}
          </text>
          <rect
            x="92"
            y="102"
            width={smallW}
            height="32"
            rx="8"
            fill="#818cf8"
            stroke="#4f46e5"
            strokeWidth="2"
          />
          <text
            x={92 + smallW / 2}
            y="123"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill="#ffffff"
          >
            {canReveal && activeStep >= 4 ? `${fmt(smallVal)}` : '?'}
          </text>

          {/* Difference piece (slides out when cut in Method 1) */}
          <g
            transform={
              canReveal && method === 'small-first' && activeStep >= 2
                ? 'translate(14, 10)'
                : 'translate(0, 0)'
            }
            className="transition-transform duration-300"
          >
            <rect
              x={92 + smallW}
              y="102"
              width={diffW}
              height="32"
              rx="8"
              fill={canReveal && method === 'small-first' && activeStep >= 2 ? '#fde68a' : '#fbbf24'}
              stroke="#d97706"
              strokeWidth="2"
              strokeDasharray={canReveal && method === 'small-first' && activeStep >= 2 ? '5 4' : undefined}
            />
            <text
              x={92 + smallW + diffW / 2}
              y="123"
              textAnchor="middle"
              fontSize="12"
              fontWeight="800"
              fill="#78350f"
            >
              {fmt(effDiff)}
            </text>
          </g>

          {/* Vertical alignment dashed line */}
          <line
            x1={92 + smallW}
            y1="26"
            x2={92 + smallW}
            y2="146"
            stroke="#64748b"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Total curly brace on the right */}
          <path
            d={`M ${92 + maxBarPx + 20} 36 Q ${92 + maxBarPx + 34} 36 ${92 + maxBarPx + 34} 60 L ${92 + maxBarPx + 34} 78 Q ${92 + maxBarPx + 34} 86 ${92 + maxBarPx + 44} 86 Q ${92 + maxBarPx + 34} 86 ${92 + maxBarPx + 34} 94 L ${92 + maxBarPx + 34} 112 Q ${92 + maxBarPx + 34} 136 ${92 + maxBarPx + 20} 136`}
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
          />
          <text
            x={92 + maxBarPx + 50}
            y="83"
            fontSize="12"
            fontWeight="800"
            fill="#0f172a"
          >
            Tổng
          </text>
          <text
            x={92 + maxBarPx + 50}
            y="101"
            fontSize="14"
            fontWeight="900"
            fill="#1d4ed8"
          >
            {fmt(effTotal)}
          </text>

          {/* Bottom status callout */}
          <rect x="92" y="156" width="320" height="28" rx="8" fill="#f1f5f9" />
          <text x="252" y="174" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#334155">
            {!canReveal
              ? 'Quan sát đoạn chênh lệch màu vàng để tự suy luận cách tìm 2 đoạn bằng nhau'
              : activeStep >= 4
                ? `Kết quả: ${labelSmall} = ${fmt(smallVal)} · ${labelLarge} = ${fmt(largeVal)} ${unit}`
                : method === 'small-first'
                  ? `Cắt bớt Hiệu (${fmt(effDiff)}) → 2 lần ${labelSmall} = ${fmt(effTotal)} − ${fmt(effDiff)}`
                  : `Bù thêm Hiệu (${fmt(effDiff)}) → 2 lần ${labelLarge} = ${fmt(effTotal)} + ${fmt(effDiff)}`}
          </text>
        </svg>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          {canReveal ? (
            <button
              type="button"
              onClick={() => {
                setCutDone((c) => !c);
                onMilestone?.();
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600"
            >
              {cutDone ? 'Ghép lại đoạn Hiệu' : method === 'small-first' ? 'Thử cắt đoạn Hiệu ra' : 'Thử bù thêm đoạn Hiệu'}
            </button>
          ) : (
            <span className="text-xs font-semibold text-sky-700">
              Chế độ trực quan đề bài: Em hãy dựa vào sơ đồ trên để tính nháp rồi chọn đáp án!
            </span>
          )}

          {canReveal && (
            <div className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">
              {method === 'small-first'
                ? `${labelSmall} = (${fmt(effTotal)} − ${fmt(effDiff)}) : 2 = ${fmt(smallVal)}`
                : `${labelLarge} = (${fmt(effTotal)} + ${fmt(effDiff)}) : 2 = ${fmt(largeVal)}`}
            </div>
          )}
        </div>
      </div>

      {isSandbox && (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label className="font-bold text-slate-700">
            Tổng hai số: <span className="text-blue-700">{fmt(total)}</span>
            <input
              type="range"
              min={20}
              max={400}
              step={2}
              value={total}
              onChange={(e) => setTotal(Number(e.target.value))}
              className="w-full mt-1 accent-blue-600"
            />
          </label>
          <label className="font-bold text-slate-700">
            Hiệu hai số: <span className="text-amber-700">{fmt(diff)}</span>
            <input
              type="range"
              min={2}
              max={Math.max(4, total - 10)}
              step={2}
              value={Math.min(diff, Math.max(4, total - 10))}
              onChange={(e) => setDiff(Number(e.target.value))}
              className="w-full mt-1 accent-amber-500"
            />
          </label>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. WORD_PROBLEM_BAR_MODEL (Bối cảnh Mua bán & Gấp nhiều lần)
 * ============================================================================ */
const WordProblemBarModel: React.FC<TemplateComponentProps> = ({
  params,
  effectiveMode,
  playbackStep,
  onMilestone,
}) => {
  const isSandbox = effectiveMode === 'explore_sandbox';
  const canReveal = effectiveMode !== 'visualize_only';
  const scene = String(params.scene || 'shopping');

  const [qtyA, setQtyA] = useState(Number(params.qtyA ?? 4));
  const [qtyB, setQtyB] = useState(Number(params.qtyB ?? 6));
  const [activeGroup, setActiveGroup] = useState<'A' | 'B' | 'all'>('all');

  if (scene === 'shopping') {
    const qA = isSandbox ? qtyA : Number(params.qtyA ?? 4);
    const qB = isSandbox ? qtyB : Number(params.qtyB ?? 6);
    const pA = Number(params.priceA ?? 18000);
    const pB = Number(params.priceB ?? 25000);
    const labelA = String(params.itemALabel || 'Quả bóng');
    const labelB = String(params.itemBLabel || 'Ô tô đồ chơi');
    const unit = String(params.unit || 'đồng');
    const subA = qA * pA;
    const subB = qB * pB;
    const grand = subA + subB;

    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveGroup('A');
              onMilestone?.();
            }}
            className={`text-left rounded-2xl border-2 p-3.5 transition-all ${
              activeGroup === 'A' ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-sky-900">{labelA}</span>
              <span className="text-[11px] font-bold bg-sky-100 text-sky-800 px-2 py-0.5 rounded">
                {fmt(pA)} {unit}/cái
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {Array.from({ length: Math.min(qA, 12) }).map((_, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-white text-[11px] font-black flex items-center justify-center shadow-xs"
                >
                  {i + 1}
                </div>
              ))}
            </div>
            <div className="mt-2.5 text-xs font-bold text-slate-700">
              Số lượng: <span className="text-sky-700">{qA}</span>
              {canReveal && (
                <span className="ml-2 text-emerald-700">
                  → {qA} × {fmt(pA)} = {fmt(subA)} {unit}
                </span>
              )}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveGroup('B');
              onMilestone?.();
            }}
            className={`text-left rounded-2xl border-2 p-3.5 transition-all ${
              activeGroup === 'B' ? 'border-rose-500 bg-rose-50' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-rose-900">{labelB}</span>
              <span className="text-[11px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded">
                {fmt(pB)} {unit}/cái
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {Array.from({ length: Math.min(qB, 12) }).map((_, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-400 to-red-600 text-white text-[11px] font-black flex items-center justify-center shadow-xs"
                >
                  {i + 1}
                </div>
              ))}
            </div>
            <div className="mt-2.5 text-xs font-bold text-slate-700">
              Số lượng: <span className="text-rose-700">{qB}</span>
              {canReveal && (
                <span className="ml-2 text-emerald-700">
                  → {qB} × {fmt(pB)} = {fmt(subB)} {unit}
                </span>
              )}
            </div>
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="text-slate-700">
            Cấu trúc bài toán: (Tiền nhóm 1) + (Tiền nhóm 2) = Tổng số tiền phải trả
          </span>
          <span className={canReveal ? 'text-emerald-800 font-mono' : 'text-sky-700'}>
            {canReveal ? `Tổng = ${fmt(subA)} + ${fmt(subB)} = ${fmt(grand)} ${unit}` : 'Tổng = ?'}
          </span>
        </div>

        {isSandbox && (
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-white border border-slate-200 p-3 text-xs font-bold text-slate-700">
            <label>
              Số lượng {labelA}: {qtyA}
              <input
                type="range"
                min={1}
                max={10}
                value={qtyA}
                onChange={(e) => setQtyA(Number(e.target.value))}
                className="w-full mt-1 accent-sky-600"
              />
            </label>
            <label>
              Số lượng {labelB}: {qtyB}
              <input
                type="range"
                min={1}
                max={10}
                value={qtyB}
                onChange={(e) => setQtyB(Number(e.target.value))}
                className="w-full mt-1 accent-rose-600"
              />
            </label>
          </div>
        )}
      </div>
    );
  }

  // Library / Ratio multi-step bar model
  const labelA = String(params.itemALabel || 'Buổi sáng');
  const labelB = String(params.itemBLabel || 'Buổi chiều');
  const valA = Number(params.itemAValue ?? 6180);
  const delta = Number(params.extraDelta ?? 180);
  const mult = Math.max(2, Number(params.multiplier ?? 3));
  const unit = String(params.unit || 'quyển');

  const adjustedA = valA + delta;
  const valB = Math.round(adjustedA / mult);
  const bothTotal = valA + valB;

  const segW = Math.floor(270 / mult);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="text-xs font-extrabold text-slate-700">
        Sơ đồ quan hệ thêm/bớt &amp; gấp {mult} lần
      </div>
      <svg viewBox="0 0 500 175" className="w-full h-auto select-none">
        {/* Group A */}
        <text x="10" y="48" fontSize="12.5" fontWeight="800" fill="#1e293b">
          {labelA}
        </text>
        <rect x="96" y="28" width={segW * mult - 38} height="30" rx="7" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
        <text x={96 + (segW * mult - 38) / 2} y="47" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0c4a6e">
          {fmt(valA)} {unit}
        </text>

        {/* Added piece */}
        <rect
          x={96 + segW * mult - 38}
          y="28"
          width="38"
          height="30"
          rx="7"
          fill="#fef08a"
          stroke="#ca8a04"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <text x={96 + segW * mult - 19} y="47" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#854d0e">
          {delta >= 0 ? `+${fmt(delta)}` : fmt(delta)}
        </text>

        {/* Bracket for equal parts */}
        {Array.from({ length: mult }).map((_, i) => (
          <g key={i}>
            <line
              x1={96 + i * segW}
              y1="62"
              x2={96 + i * segW}
              y2="72"
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <rect
              x={96 + i * segW + 2}
              y="66"
              width={segW - 4}
              height="6"
              rx="3"
              fill={canReveal && playbackStep >= 1 ? '#6366f1' : '#cbd5e1'}
            />
          </g>
        ))}

        {/* Group B = 1 part */}
        <text x="10" y="116" fontSize="12.5" fontWeight="800" fill="#1e293b">
          {labelB}
        </text>
        <rect x="96" y="96" width={segW} height="30" rx="7" fill="#34d399" stroke="#059669" strokeWidth="2" />
        <text x={96 + segW / 2} y="115" textAnchor="middle" fontSize="12" fontWeight="800" fill="#064e3b">
          {canReveal && playbackStep >= 2 ? fmt(valB) : '1 phần'}
        </text>

        <rect x="96" y="140" width="320" height="24" rx="7" fill="#f8fafc" />
        <text x="256" y="156" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#334155">
          {canReveal
            ? `Sau thêm: ${fmt(adjustedA)} → ${labelB} = ${fmt(valB)} → Cả 2 = ${fmt(bothTotal)} ${unit}`
            : `Khi thêm ${fmt(Math.abs(delta))} vào ${labelA} sẽ chia đều thành ${mult} phần bằng ${labelB}`}
        </text>
      </svg>
    </div>
  );
};

/* ============================================================================
 * 3. AVERAGE_DISTRIBUTION (San đều khám phá Số Trung bình cộng)
 * ============================================================================ */
const AverageDistribution: React.FC<TemplateComponentProps> = ({
  params,
  effectiveMode,
  onMilestone,
}) => {
  const canReveal = effectiveMode !== 'visualize_only';
  const initialValues = useMemo(() => {
    const arr = Array.isArray(params.values)
      ? params.values.map((v) => Math.max(1, Math.round(Number(v))))
      : [8, 12, 10, 14];
    return arr.length >= 2 ? arr.slice(0, 6) : [8, 12, 10, 14];
  }, [params.values]);

  const labels = useMemo(() => {
    if (Array.isArray(params.labels) && params.labels.length >= initialValues.length) {
      return params.labels.map(String);
    }
    return initialValues.map((_, i) => `Nhóm ${i + 1}`);
  }, [params.labels, initialValues]);

  const [bars, setBars] = useState<number[]>(initialValues);
  const [selectedSrc, setSelectedSrc] = useState<number | null>(null);

  const sum = bars.reduce((a, b) => a + b, 0);
  const avg = sum / bars.length;
  const maxVal = Math.max(...bars, 10);
  const isLeveled = bars.every((v) => Math.abs(v - avg) < 0.01);

  const handleBarClick = (idx: number) => {
    if (selectedSrc === null) {
      if (bars[idx] > 0) setSelectedSrc(idx);
      return;
    }
    if (selectedSrc === idx) {
      setSelectedSrc(null);
      return;
    }
    const stepAmt = maxVal > 30 ? Math.max(1, Math.round(maxVal / 12)) : 1;
    setBars((prev) => {
      const next = [...prev];
      const moved = Math.min(stepAmt, next[selectedSrc]);
      next[selectedSrc] -= moved;
      next[idx] += moved;
      return next;
    });
    setSelectedSrc(null);
    onMilestone?.();
  };

  const handleAutoLevel = () => {
    const exact = Math.round(avg);
    setBars(bars.map(() => exact));
    setSelectedSrc(null);
    onMilestone?.();
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-700">
          {selectedSrc === null
            ? 'Bấm vào một cột cao để lấy bớt, rồi bấm cột thấp để chuyển sang!'
            : `Đang lấy từ ${labels[selectedSrc]} — hãy bấm vào cột nhận để san đều.`}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setBars(initialValues);
              setSelectedSrc(null);
            }}
            className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 font-bold hover:bg-slate-50"
          >
            Đặt lại cột
          </button>
          {canReveal && (
            <button
              type="button"
              onClick={handleAutoLevel}
              className="px-2.5 py-1 rounded-lg bg-teal-600 text-white font-bold hover:bg-teal-700"
            >
              San đều tự động
            </button>
          )}
        </div>
      </div>

      <div className="relative h-56 border-b-2 border-slate-300 flex items-end justify-around gap-2 px-3 pt-6 bg-slate-50/70 rounded-xl">
        {canReveal && (
          <div
            style={{ bottom: `${Math.min(92, (avg / (maxVal * 1.12)) * 100)}%` }}
            className="absolute left-2 right-2 border-t-2 border-dashed border-emerald-600 pointer-events-none"
          >
            <span className="absolute right-1 -top-5 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">
              Trung bình = {Number.isInteger(avg) ? avg : avg.toFixed(1)}
            </span>
          </div>
        )}

        {bars.map((val, idx) => {
          const pct = Math.max(8, (val / (maxVal * 1.12)) * 100);
          const isSel = selectedSrc === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleBarClick(idx)}
              className="flex-1 max-w-[84px] h-full flex flex-col justify-end items-center group"
            >
              <span className="text-xs font-extrabold text-slate-800 mb-1 tabular-nums">{val}</span>
              <div
                style={{ height: `${pct}%` }}
                className={`w-full rounded-t-xl border-2 transition-all duration-200 ${
                  isSel
                    ? 'bg-amber-400 border-amber-600 scale-105'
                    : isLeveled
                      ? 'bg-emerald-500 border-emerald-700'
                      : 'bg-sky-500 border-sky-700 group-hover:bg-sky-400'
                }`}
              />
              <span className="text-[11px] font-bold text-slate-600 mt-1.5 truncate w-full text-center">
                {labels[idx]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="text-xs font-bold text-slate-600 flex flex-wrap justify-between gap-2">
        <span>
          Tổng cộng: <strong className="text-slate-900">{fmt(sum)}</strong> · Số nhóm:{' '}
          <strong className="text-slate-900">{bars.length}</strong>
        </span>
        <span className={canReveal || isLeveled ? 'text-emerald-700' : 'text-sky-700'}>
          {canReveal || isLeveled
            ? `Số trung bình cộng = ${fmt(sum)} : ${bars.length} = ${Number.isInteger(avg) ? avg : avg.toFixed(1)}`
            : 'Hãy thử san bằng các cột để tự tìm chiều cao đều nhau!'}
        </span>
      </div>
    </div>
  );
};

export const WordProblemTemplateBundle: React.FC<TemplateComponentProps> = (props) => {
  switch (props.record.templateId) {
    case 'SUM_DIFFERENCE_BAR_MODEL':
      return <SumDifferenceBarModel {...props} />;
    case 'WORD_PROBLEM_BAR_MODEL':
      return <WordProblemBarModel {...props} />;
    case 'AVERAGE_DISTRIBUTION':
      return <AverageDistribution {...props} />;
    default:
      return <SumDifferenceBarModel {...props} />;
  }
};

export default WordProblemTemplateBundle;
