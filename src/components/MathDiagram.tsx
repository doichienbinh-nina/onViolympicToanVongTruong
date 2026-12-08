import React from 'react';
import { DiagramConfig, DiagramKind } from '../types/quiz';

interface MathDiagramProps {
  diagram: DiagramConfig;
  showSolution?: boolean;
}

export const DIAGRAM_LABELS: Record<DiagramKind, string> = {
  'l-notched-square': 'Hình vuông 6cm khuyết góc 2cm (Đề 1 - Câu 14)',
  'grid-2xn': 'Dãy ô vuông 2×1, 2×2, 2×3 (Đề 1 - Câu 30 / Đề 2 - Câu 5)',
  'inverted-t-blocks': 'Dãy hình chữ T ngược (Đề 2 - Câu 10, 13)',
  'u-notched-rect': 'Hình chữ nhật 14cm×8cm khuyết trên (Đề 2 - Câu 27, 30)',
  'l-perimeter': 'Hình chữ L tính chu vi 12m-5m-8m-6m (Đề 3 - Câu 2)',
  'rect-peak-angles': 'Hình chữ nhật đếm góc nhọn (Đề 3 - Câu 15)',
  'parallelogram-diag': 'Hình bình hành có đường chéo (Đề 3 - Câu 16)',
  'rhombus-diags-obtuse': 'Tứ giác hai đường chéo đếm góc tù (Đề 3 - Câu 17)',
  'pentagon-right-angles': 'Ngũ giác ABCED đếm góc tù (Đề 3 - Câu 18)',
  'blue-balls-box': 'Hộp đựng 4 quả bóng xanh dương (Đề 3 - Câu 22)',
  'data-table': 'Bảng số liệu toán học (Đề 4, Đề 5)',
  'clock-face': 'Đồng hồ kim (Đề 4 - Câu 5 / Đề 8 - Câu 1)',
  'water-jugs': 'Hai bình nước tổng 18 lít (Đề 4 - Câu 8)',
  'number-bricks': 'Sơ đồ gạch cộng số (Đề 4 - Câu 9)',
  'mosaic-addition': 'Ghép hai mảnh hình vuông màu 3×3 (Đề 4 - Câu 20)',
  'isometric-cubes': 'Khối lập phương 3D xếp bậc thang (Đề 4 - Câu 22)',
  'rounding-green-box': 'Làm tròn đến hàng triệu có ô xanh (Đề 5 - Câu 12)',
  'rounding-flowchart': 'Sơ đồ làm tròn 3 hàng (Đề 5 - Câu 14)',
  'star-square-pattern': 'Dãy hình vuông viền tam giác (Đề 5 - Câu 17, 26)',
  'triangle-tessellation': 'Dãy hình tam giác đều nhỏ (Đề 5 - Câu 20 / Đề 6 - Câu 27)',
  'count-triangles-12': 'Tam giác chia 5 miền đếm 12 tam giác (Đề 5 - Câu 23)',
  'four-rects-grid': '4 hình chữ nhật ghép thành hình lớn (Đề 6 - Câu 3)',
  'three-green-bricks': '3 viên gạch xanh xếp hàng ngang (Đề 6 - Câu 25)',
  'shop-items-travel': 'Mũ, váy và mắt kính đi du lịch (Đề 7 - Câu 5)',
  'arrow-subtract': 'Sơ đồ mũi tên phép trừ (Đề 7 - Câu 7)',
  'heart-rounding': 'Trái tim làm tròn đến 500 000 000 (Đề 7 - Câu 12)',
  'parrot-equation': 'Phép tính có con vẹt che số (Đề 7 - Câu 15)',
  'puzzle-nine-digits': '3 mảnh ghép ghép số 9 chữ số (Đề 7 - Câu 19)',
  'star-equation': 'Phép trừ có ngôi sao che số (Đề 7 - Câu 21)',
  'balance-scale': 'Cân thăng bằng bao gạo và bao nho (Đề 7 - Câu 29)',
  'bakery-items': 'Bánh mì 12 000đ và kem 10 000đ (Đề 7 - Câu 30)',
  'trapezoid-perp': 'Hình thang vuông ABCD có đường chéo BD (Đề 8 - Câu 4)',
  'trapezoid-parallel': 'Hình thang ABCE có cạnh song song (Đề 8 - Câu 5)',
  'three-line-pairs': 'Ba cặp đường thẳng song song/cắt/vuông góc (Đề 8 - Câu 6)',
  'cut-corners-square': 'Miếng bìa hình vuông cắt 4 góc (Đề 8 - Câu 8)',
  'toy-food-shop': 'Đồ chơi và thực phẩm có giá tiền (Đề 8 - Câu 19)',
  'rice-divide-9': 'Bì gạo 7 tạ 5 yến 6kg chia 9 bao nhỏ (Đề 8 - Câu 21)',
  'green-square-frame': 'Khung vuông xanh viền 2m quanh vuông vàng (Đề 8 - Câu 28)',
  'rhombus-perp-diags': 'Hình thoi hai đường chéo vuông góc (Đề 8 - Câu 32)',
  'sacks-total-kg': 'Tổng khối lượng 4 bao gạo và 1 bao rau (Đề 8 - Câu 36)',
  'rect-parallelogram-mbnd': 'Hình chữ nhật ABCD chứa hình bình hành MBND (Cụm 06 - Câu 9)',
  'rect-obtuse-geif': 'Hình chữ nhật GHFJ có các đoạn EI, EF, IF đếm góc tù (Đề 21 - Câu 1)',
  'paper-144-64': 'Tờ giấy ghép hình chữ nhật 144 cm² và hình vuông 64 cm² (Đề 21 - Câu 16 / Đề 22 - Câu 22)',
  'bee-even-paths': 'Con ong đi theo đường số chẵn tới bông hoa (Đề 21 - Câu 22 / Đề 22 - Câu 18)',
  'cubes-right-view-7': 'Khối lập phương nhìn từ bên phải (Đề 21 - Câu 25)',
  'squares-lan-van-8': 'Lan và Vân xếp 8 hình vuông nhỏ (Đề 21 & Đề 22 - Câu 26)',
  'square-diamond-eq': 'Phép tính hình vuông xanh và hình thoi xanh dương (Đề 21 - Câu 29 / Đề 22 - Câu 25)',
  'mango-basket': 'Giỏ đựng toàn quả xoài vàng (Đề 22 - Câu 4)',
  'toy-ball-car-price': 'Quả bóng 18 000 đồng và ô tô đồ chơi 25 000 đồng (Đề 22 - Câu 21)',
  'four-clocks-straight-angle': 'Bốn đồng hồ A, B, C, D tìm góc bẹt (Đề 23 - Câu 3 / Đề 24 - Câu 8)',
  'fourteen-cups-row': 'Hàng ngang 14 chiếc cốc lật ngược (Đề 23 - Câu 5 / Đề 24 - Câu 28 / Đề 25 - Câu 22)',
  'cubes-left-view-6': 'Khối lập phương nhìn từ bên trái (Đề 23 & Đề 25 - Câu 10 / Đề 26 - Câu 21)',
  'pencil-cup-3-colors': 'Hộp đựng 3 chiếc bút chì đỏ, xanh lá, vàng (Đề 23 - Câu 14 / Đề 24 - Câu 2 / Đề 26 - Câu 5)',
  'rect-abnm-mncd': 'Hình chữ nhật ABCD chia đôi bởi MN (Đề 23 - Câu 24 / Đề 24 - Câu 29)',
  'squares-hai-ha-12': 'Hải (2×6) và Hà (3×4) xếp 12 hình vuông nhỏ (Đề 23..26)',
  'rabbit-even-paths': 'Bạn thỏ đi theo các nhánh số chẵn tới cà rốt, lá cây, bắp ngô, bí ngô (Đề 24 - Câu 13 / Đề 25 - Câu 14)',
  'paper-60-25': 'Tờ giấy ghép hình chữ nhật 60 cm² và hình vuông 25 cm² (Đề 25 - Câu 18 / Đề 26 - Câu 7)',
  'custom-svg': 'Hình vẽ SVG tùy chỉnh (Quản trị viên)',
};

const SVG_BASE = 'mx-auto max-w-full h-auto select-none';

function renderRightAngle(x: number, y: number, dx: number, dy: number) {
  return (
    <path
      d={`M ${x + dx} ${y} L ${x + dx} ${y + dy} L ${x} ${y + dy}`}
      fill="none"
      stroke="#1E293B"
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  );
}

/** Mini 3x3 mosaic helper for Đề 4 Câu 20 */
const MosaicGrid: React.FC<{
  cells: Array<[number, number, string]>;
  ox: number;
  oy: number;
  size?: number;
}> = ({ cells, ox, oy, size = 22 }) => (
  <g>
    {cells.map(([r, c, color], i) => (
      <rect
        key={i}
        x={ox + c * size}
        y={oy + r * size}
        width={size}
        height={size}
        fill={color}
        stroke="#475569"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
    ))}
  </g>
);

/** Isometric unit cube helper for Đề 4 Câu 22 */
const IsoCube: React.FC<{
  gx: number;
  gy: number;
  gz: number;
  topColor: string;
  leftColor: string;
  rightColor: string;
  originX: number;
  originY: number;
  unit?: number;
}> = ({ gx, gy, gz, topColor, leftColor, rightColor, originX, originY, unit = 22 }) => {
  const dx = unit * 0.866;
  const dy = unit * 0.5;
  const cx = originX + (gx - gy) * dx;
  const cy = originY + (gx + gy) * dy - gz * unit;

  const topPts = `${cx},${cy - unit} ${cx + dx},${cy - dy} ${cx},${cy} ${cx - dx},${cy - dy}`;
  const leftPts = `${cx - dx},${cy - dy} ${cx},${cy} ${cx},${cy + unit} ${cx - dx},${cy + dy}`;
  const rightPts = `${cx},${cy} ${cx + dx},${cy - dy} ${cx + dx},${cy + dy} ${cx},${cy + unit}`;

  return (
    <g stroke="#1E293B" strokeWidth={0.9} strokeLinejoin="round">
      <polygon points={leftPts} fill={leftColor} />
      <polygon points={rightPts} fill={rightColor} />
      <polygon points={topPts} fill={topColor} />
    </g>
  );
};

export const MathDiagram: React.FC<MathDiagramProps> = ({ diagram, showSolution = false }) => {
  const { kind } = diagram;

  if (kind === 'custom-svg' && diagram.customSvg) {
    // Strip any script tags for safety before rendering admin SVG
    const safeSvg = diagram.customSvg.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
    return (
      <div className="my-3 flex flex-col items-center justify-center rounded-xl bg-white border border-slate-200 p-4">
        <div
          className="max-w-full overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: safeSvg }}
        />
        {diagram.caption && (
          <p className="mt-2 text-xs text-slate-500 text-center">{diagram.caption}</p>
        )}
      </div>
    );
  }

  if (kind === 'data-table' && diagram.tableData) {
    const { headers, rows, layout = 'horizontal' } = diagram.tableData;
    return (
      <div className="my-3 overflow-x-auto flex justify-center">
        <table className="border-collapse bg-white text-sm sm:text-base tabular-nums shadow-xs rounded-lg overflow-hidden">
          {layout === 'horizontal' ? (
            <>
              <thead>
                <tr className="bg-slate-100 text-slate-800">
                  {headers.map((h, i) => (
                    <th
                      key={i}
                      className="border border-slate-300 px-4 py-2.5 font-semibold text-center whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td
                        key={ci}
                        className={`border border-slate-300 px-4 py-2.5 text-center font-medium ${
                          cell.highlight === 'yellow'
                            ? 'bg-amber-300 text-slate-900 font-bold'
                            : cell.highlight === 'blue'
                              ? 'bg-sky-400 text-slate-900 font-bold'
                              : 'text-slate-800'
                        }`}
                      >
                        {cell.text}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </>
          ) : (
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  <th className="border border-slate-300 bg-slate-100 px-4 py-2.5 text-left font-semibold text-slate-800 whitespace-nowrap">
                    {headers[ri]}
                  </th>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`border border-slate-300 px-5 py-2.5 text-center font-medium ${
                        cell.highlight === 'yellow'
                          ? 'bg-amber-300 text-slate-900 font-bold'
                          : cell.highlight === 'blue'
                            ? 'bg-sky-400 text-slate-900 font-bold'
                            : 'text-slate-800'
                      }`}
                    >
                      {cell.text}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    );
  }

  let content: React.ReactNode = null;

  switch (kind) {
    case 'l-notched-square': {
      // 6cm x 6cm square with top-right 4cm x 2cm cutout
      content = (
        <svg viewBox="0 0 260 215" width="260" height="215" className={SVG_BASE} role="img" aria-label="Hình vuông cạnh 6 cm khuyết góc hình chữ nhật">
          {/* Dashed outer completion when showing solution */}
          {showSolution && (
            <path
              d="M 110 35 L 210 35 L 210 85"
              fill="#F8FAFC"
              stroke="#64748B"
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
          )}
          {/* Main shaded polygon: scale 1cm = 25px -> 6cm = 150px, 2cm = 50px */}
          <polygon
            points="60,35 110,35 110,85 210,85 210,185 60,185"
            fill="#7DD3FC"
            stroke="#0F172A"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          {renderRightAngle(60, 35, 11, 11)}
          {renderRightAngle(60, 185, 11, -11)}
          {renderRightAngle(210, 185, -11, -11)}
          {renderRightAngle(210, 85, -11, 11)}
          {renderRightAngle(110, 35, -11, 11)}
          {/* Labels */}
          <text x="85" y="25" textAnchor="middle" className="text-[14px] font-semibold fill-slate-800">2 cm</text>
          <text x="136" y="64" textAnchor="middle" className="text-[14px] font-semibold fill-slate-800">2 cm</text>
          <text x="34" y="114" textAnchor="middle" className="text-[14px] font-semibold fill-slate-800">6 cm</text>
          <text x="135" y="206" textAnchor="middle" className="text-[14px] font-semibold fill-slate-800">6 cm</text>
        </svg>
      );
      break;
    }

    case 'grid-2xn': {
      const s = 28;
      const drawGrid = (cols: number, ox: number, label: string) => (
        <g key={label}>
          {Array.from({ length: 2 }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => (
              <rect
                key={`${r}-${c}`}
                x={ox + c * s}
                y={20 + r * s}
                width={s}
                height={s}
                fill="#E2E8F0"
                stroke="#0F172A"
                strokeWidth={2}
                strokeLinejoin="round"
              />
            ))
          )}
          <text
            x={ox + (cols * s) / 2}
            y={104}
            textAnchor="middle"
            className="text-[14px] font-semibold fill-slate-800"
          >
            {label}
          </text>
        </g>
      );
      content = (
        <svg viewBox="0 0 360 116" width="360" height="116" className={SVG_BASE} role="img" aria-label="Dãy 3 hình ô vuông theo quy luật">
          {drawGrid(1, 38, 'Hình 1')}
          {drawGrid(2, 122, 'Hình 2')}
          {drawGrid(3, 232, 'Hình 3')}
        </svg>
      );
      break;
    }

    case 'inverted-t-blocks': {
      const s = 22;
      const baseY = 98;
      const drawT = (step: number, ox: number) => {
        const blocks: Array<[number, number]> = [];
        // Base row of (2*step - 1) blocks
        for (let c = 0; c < 2 * step - 1; c++) {
          blocks.push([c, 0]);
        }
        // Center column above base: step - 1 blocks
        const centerCol = step - 1;
        for (let r = 1; r < step; r++) {
          blocks.push([centerCol, r]);
        }
        return (
          <g key={step}>
            <circle cx={ox + 12} cy={22} r={11} fill="white" stroke="#0F172A" strokeWidth={1.6} />
            <text x={ox + 12} y={27} textAnchor="middle" className="text-[13px] font-bold fill-slate-800">
              {step}
            </text>
            {blocks.map(([c, r], idx) => (
              <rect
                key={idx}
                x={ox + c * s}
                y={baseY - (r + 1) * s}
                width={s}
                height={s}
                fill="#93C5FD"
                stroke="#0F172A"
                strokeWidth={1.8}
                strokeLinejoin="round"
              />
            ))}
          </g>
        );
      };
      content = (
        <svg viewBox="0 0 360 112" width="360" height="112" className={SVG_BASE} role="img" aria-label="Dãy hình khối ô vuông hình chữ T ngược">
          {drawT(1, 32)}
          {drawT(2, 102)}
          {drawT(3, 212)}
        </svg>
      );
      break;
    }

    case 'u-notched-rect': {
      // 14cm x 8cm with top notch: 5cm left, 4cm notch (2cm deep), 5cm right
      // scale: 1cm = 18px -> 14cm = 252px, 8cm = 144px, 5cm = 90px, 4cm = 72px, 2cm = 36px
      const x0 = 40;
      const y0 = 44;
      content = (
        <svg viewBox="0 0 365 236" width="365" height="236" className={SVG_BASE} role="img" aria-label="Hình chữ nhật dài 14cm, rộng 8cm có phần khuyết sâu 2cm">
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F172A" />
            </marker>
          </defs>
          {/* Optional cutout dashed top */}
          {diagram.variant === 'area' && (
            <>
              <line x1={x0 + 90} y1={y0} x2={x0 + 162} y2={y0} stroke="#64748B" strokeWidth={1.5} strokeDasharray="5 4" />
              <text x={x0 + 132} y={y0 + 24} textAnchor="middle" className="text-[12px] font-medium fill-slate-500">H1</text>
            </>
          )}
          <polygon
            points={`${x0},${y0} ${x0 + 90},${y0} ${x0 + 90},${y0 + 36} ${x0 + 162},${y0 + 36} ${x0 + 162},${y0} ${x0 + 252},${y0} ${x0 + 252},${y0 + 144} ${x0},${y0 + 144}`}
            fill="#F8FAFC"
            stroke="#0F172A"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          {/* Top-left 5 cm */}
          <line x1={x0} y1={y0 - 16} x2={x0 + 90} y2={y0 - 16} stroke="#0F172A" strokeWidth={1.3} markerStart="url(#arr)" markerEnd="url(#arr)" />
          <rect x={x0 + 28} y={y0 - 26} width={36} height={18} fill="#FFFFFF" />
          <text x={x0 + 46} y={y0 - 12} textAnchor="middle" className="text-[13px] font-semibold fill-slate-800">5 cm</text>
          {/* Top-right 5 cm */}
          <line x1={x0 + 162} y1={y0 - 16} x2={x0 + 252} y2={y0 - 16} stroke="#0F172A" strokeWidth={1.3} markerStart="url(#arr)" markerEnd="url(#arr)" />
          <rect x={x0 + 190} y={y0 - 26} width={36} height={18} fill="#FFFFFF" />
          <text x={x0 + 208} y={y0 - 12} textAnchor="middle" className="text-[13px] font-semibold fill-slate-800">5 cm</text>
          {/* Notch depth 2 cm */}
          <line x1={x0 + 102} y1={y0 + 2} x2={x0 + 102} y2={y0 + 34} stroke="#0F172A" strokeWidth={1.3} markerStart="url(#arr)" markerEnd="url(#arr)" />
          <text x={x0 + 114} y={y0 + 22} className="text-[13px] font-semibold fill-slate-800">2 cm</text>
          {/* Right side 8 cm */}
          <line x1={x0 + 274} y1={y0} x2={x0 + 274} y2={y0 + 144} stroke="#0F172A" strokeWidth={1.3} markerStart="url(#arr)" markerEnd="url(#arr)" />
          <rect x={x0 + 256} y={y0 + 62} width={38} height={20} fill="#FFFFFF" />
          <text x={x0 + 276} y={y0 + 76} textAnchor="middle" className="text-[13px] font-semibold fill-slate-800">8 cm</text>
          {/* Bottom 14 cm */}
          <line x1={x0} y1={y0 + 166} x2={x0 + 252} y2={y0 + 166} stroke="#0F172A" strokeWidth={1.3} markerStart="url(#arr)" markerEnd="url(#arr)" />
          <rect x={x0 + 104} y={y0 + 156} width={44} height={20} fill="#FFFFFF" />
          <text x={x0 + 126} y={y0 + 170} textAnchor="middle" className="text-[13px] font-semibold fill-slate-800">14 cm</text>
        </svg>
      );
      break;
    }

    case 'l-perimeter': {
      // Top 12m, right upper 5m, inner horiz 8m, inner vert 6m -> left 11m, bottom 4m
      // scale 1m = 13px
      content = (
        <svg viewBox="0 0 260 205" width="260" height="205" className={SVG_BASE} role="img" aria-label="Hình chữ L có các cạnh 12m, 5m, 8m, 6m">
          <polygon
            points="45,35 201,35 201,100 97,100 97,178 45,178"
            fill="#EFF6FF"
            stroke="#0F172A"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          <text x="123" y="25" textAnchor="middle" className="text-[15px] font-bold fill-blue-700">12 m</text>
          <text x="222" y="72" textAnchor="middle" className="text-[15px] font-bold fill-blue-700">5 m</text>
          <text x="149" y="120" textAnchor="middle" className="text-[15px] font-bold fill-blue-700">8 m</text>
          <text x="118" y="150" textAnchor="middle" className="text-[15px] font-bold fill-blue-700">6 m</text>
        </svg>
      );
      break;
    }

    case 'rect-peak-angles': {
      content = (
        <svg viewBox="0 0 250 165" width="250" height="165" className={SVG_BASE} role="img" aria-label="Hình chữ nhật chứa các đoạn thẳng tạo góc nhọn">
          <rect x="40" y="25" width="170" height="115" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth={2.2} strokeLinejoin="round" />
          <line x1="40" y1="140" x2="108" y2="25" stroke="#1E3A8A" strokeWidth={2.2} strokeLinecap="round" />
          <line x1="108" y1="25" x2="210" y2="92" stroke="#1E3A8A" strokeWidth={2.2} strokeLinecap="round" />
          {[
            [40, 25], [108, 25], [210, 25], [210, 92], [210, 140], [40, 140],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={3.5} fill="#DC2626" />
          ))}
        </svg>
      );
      break;
    }

    case 'parallelogram-diag': {
      content = (
        <svg viewBox="0 0 320 120" width="320" height="120" className={SVG_BASE} role="img" aria-label="Hình bình hành với một đường chéo">
          <polygon points="35,98 118,22 285,22 202,98" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth={2.2} strokeLinejoin="round" />
          <line x1="35" y1="98" x2="285" y2="22" stroke="#1E3A8A" strokeWidth={2.2} strokeLinecap="round" />
          {[[35, 98], [118, 22], [285, 22], [202, 98]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={3.5} fill="#DC2626" />
          ))}
        </svg>
      );
      break;
    }

    case 'rhombus-diags-obtuse': {
      content = (
        <svg viewBox="0 0 320 140" width="320" height="140" className={SVG_BASE} role="img" aria-label="Tứ giác có hai đường chéo cắt nhau">
          <polygon points="35,76 125,20 285,54 195,120" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth={2.2} strokeLinejoin="round" />
          <line x1="35" y1="76" x2="285" y2="54" stroke="#1E3A8A" strokeWidth={2} strokeLinecap="round" />
          <line x1="125" y1="20" x2="195" y2="120" stroke="#1E3A8A" strokeWidth={2} strokeLinecap="round" />
          {[[35, 76], [125, 20], [285, 54], [195, 120]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={3.5} fill="#DC2626" />
          ))}
        </svg>
      );
      break;
    }

    case 'pentagon-right-angles': {
      // A(55,148), B(78,52), D(185,28), E(238,94), C(185,148)
      // Angle ACD = 90 deg (C is directly below D, A is directly left of C)
      // Angle DEC = 90 deg (D=(185,28), C=(185,148), mid=(185,88), radius=60, E=(185+60,88)=(245,88))
      content = (
        <svg viewBox="0 0 290 182" width="290" height="182" className={SVG_BASE} role="img" aria-label="Hình ngũ giác ABDEC có góc vuông tại C và E">
          <polygon points="55,148 78,52 185,28 245,88 185,148" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth={2.2} strokeLinejoin="round" />
          <line x1="55" y1="148" x2="185" y2="28" stroke="#1E3A8A" strokeWidth={2} />
          <line x1="185" y1="28" x2="185" y2="148" stroke="#1E3A8A" strokeWidth={2} />
          {/* Right angle at C */}
          {renderRightAngle(185, 148, -12, -12)}
          {/* Right angle at E (45 deg rotated square) */}
          <path d="M 236 79 L 227 88 L 236 97" fill="none" stroke="#1E293B" strokeWidth={1.6} strokeLinejoin="round" />
          {[
            [55, 148, 'A', 42, 160],
            [78, 52, 'B', 66, 44],
            [185, 28, 'D', 186, 18],
            [245, 88, 'E', 260, 93],
            [185, 148, 'C', 186, 168],
          ].map(([cx, cy, label, lx, ly]) => (
            <g key={String(label)}>
              <circle cx={Number(cx)} cy={Number(cy)} r={3.5} fill="#0F172A" />
              <text x={Number(lx)} y={Number(ly)} textAnchor="middle" className="text-[15px] italic font-bold fill-slate-900">
                {label}
              </text>
            </g>
          ))}
        </svg>
      );
      break;
    }

    case 'blue-balls-box': {
      content = (
        <svg viewBox="0 0 220 150" width="220" height="150" className={SVG_BASE} role="img" aria-label="Chiếc hộp đựng 4 quả bóng màu xanh dương">
          {/* Open box flaps */}
          <polygon points="55,34 165,34 185,54 35,54" fill="#D6A87C" stroke="#92400E" strokeWidth={1.8} strokeLinejoin="round" />
          <rect x="55" y="54" width="110" height="72" fill="#B45309" stroke="#78350F" strokeWidth={1.8} />
          {/* Left & right flaps */}
          <polygon points="35,54 55,54 55,126 35,108" fill="#E6C29F" stroke="#92400E" strokeWidth={1.6} strokeLinejoin="round" />
          <polygon points="165,54 185,54 185,108 165,126" fill="#E6C29F" stroke="#92400E" strokeWidth={1.6} strokeLinejoin="round" />
          {/* 4 Blue balls */}
          {[
            [86, 78],
            [132, 78],
            [98, 102],
            [126, 102],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r={17} fill="#0EA5E9" stroke="#0369A1" strokeWidth={1.8} />
              <circle cx={cx - 5} cy={cy - 5} r={5} fill="#BAE6FD" opacity={0.85} />
            </g>
          ))}
          {/* Front box rim */}
          <polygon points="55,126 165,126 155,140 65,140" fill="#F3D9BF" stroke="#92400E" strokeWidth={1.6} strokeLinejoin="round" />
        </svg>
      );
      break;
    }

    case 'clock-face': {
      const hours = diagram.clockData?.hours ?? 4;
      const minutes = diagram.clockData?.minutes ?? 40;
      const minAngle = minutes * 6;
      const hrAngle = ((hours % 12) + minutes / 60) * 30;
      const cx = 100;
      const cy = 100;
      const r = 82;
      content = (
        <svg viewBox="0 0 200 200" width="190" height="190" className={SVG_BASE} role="img" aria-label={`Đồng hồ chỉ ${hours} giờ ${minutes} phút`}>
          <circle cx={cx} cy={cy} r={r + 5} fill="#1E293B" />
          <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#0F172A" strokeWidth={2} />
          {/* 60 ticks */}
          {Array.from({ length: 60 }).map((_, i) => {
            const rad = ((i * 6 - 90) * Math.PI) / 180;
            const isHour = i % 5 === 0;
            const r1 = r - (isHour ? 11 : 6);
            const r2 = r - 2;
            return (
              <line
                key={i}
                x1={cx + r1 * Math.cos(rad)}
                y1={cy + r1 * Math.sin(rad)}
                x2={cx + r2 * Math.cos(rad)}
                y2={cy + r2 * Math.sin(rad)}
                stroke="#0F172A"
                strokeWidth={isHour ? 2.4 : 1}
                strokeLinecap="round"
              />
            );
          })}
          {/* Numbers 1..12 */}
          {Array.from({ length: 12 }).map((_, idx) => {
            const num = idx + 1;
            const rad = ((num * 30 - 90) * Math.PI) / 180;
            const nr = r - 23;
            return (
              <text
                key={num}
                x={cx + nr * Math.cos(rad)}
                y={cy + nr * Math.sin(rad) + 5}
                textAnchor="middle"
                className="text-[14px] font-bold fill-slate-900 tabular-nums"
              >
                {num}
              </text>
            );
          })}
          {/* Minute hand */}
          <line
            x1={cx}
            y1={cy}
            x2={cx + 54 * Math.cos(((minAngle - 90) * Math.PI) / 180)}
            y2={cy + 54 * Math.sin(((minAngle - 90) * Math.PI) / 180)}
            stroke="#0F172A"
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          {/* Hour hand */}
          <line
            x1={cx}
            y1={cy}
            x2={cx + 38 * Math.cos(((hrAngle - 90) * Math.PI) / 180)}
            y2={cy + 38 * Math.sin(((hrAngle - 90) * Math.PI) / 180)}
            stroke="#2563EB"
            strokeWidth={4.8}
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r={5} fill="#0F172A" />
        </svg>
      );
      break;
    }

    case 'water-jugs': {
      content = (
        <svg viewBox="0 0 260 190" width="250" height="190" className={SVG_BASE} role="img" aria-label="Hai bình nước tổng cộng 18 lít, bình lớn 12 lít">
          {/* Small jug (? l) */}
          <rect x="64" y="26" width="24" height="12" rx="3" fill="#2563EB" />
          <path d="M 68 38 L 68 50 L 52 66 L 52 140 Q 52 148 60 148 L 92 148 Q 100 148 100 140 L 100 66 L 84 50 L 84 38 Z" fill="#93C5FD" stroke="#1D4ED8" strokeWidth={2} strokeLinejoin="round" />
          <rect x="57" y="88" width="26" height="24" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth={1.6} />
          <text x="70" y="105" textAnchor="middle" className="text-[15px] font-bold fill-slate-900">?</text>
          <text x="90" y="105" textAnchor="middle" className="text-[14px] italic font-semibold fill-slate-800">l</text>

          {/* Big jug (12 l) */}
          <rect x="155" y="22" width="32" height="14" rx="3" fill="#2563EB" />
          <path d="M 160 36 L 160 48 L 136 68 L 136 138 Q 136 148 146 148 L 196 148 Q 206 148 206 138 L 206 68 L 182 48 L 182 36 Z" fill="#7DD3FC" stroke="#0284C7" strokeWidth={2} strokeLinejoin="round" />
          <rect x="148" y="88" width="46" height="26" rx="5" fill="#E0F2FE" stroke="#0369A1" strokeWidth={1.4} />
          <text x="171" y="106" textAnchor="middle" className="text-[15px] font-bold fill-slate-900">12 l</text>

          {/* Bottom curly bracket */}
          <path d="M 52 156 Q 52 166 64 166 L 118 166 Q 129 166 129 174 Q 129 166 140 166 L 194 166 Q 206 166 206 156" fill="none" stroke="#334155" strokeWidth={2} strokeLinecap="round" />
          <text x="129" y="187" textAnchor="middle" className="text-[15px] font-bold fill-slate-900">18 l</text>
        </svg>
      );
      break;
    }

    case 'number-bricks': {
      content = (
        <svg viewBox="0 0 420 96" width="410" height="96" className={SVG_BASE} role="img" aria-label="Sơ đồ gạch cộng số: 10 và 20 tạo thành 30; 20 000 và dấu hỏi tạo thành 50 000">
          {/* Example pair */}
          <rect x="16" y="12" width="76" height="34" fill="#FDE047" stroke="#1E293B" strokeWidth={2} />
          <rect x="92" y="12" width="76" height="34" fill="#FDE047" stroke="#1E293B" strokeWidth={2} />
          <rect x="54" y="46" width="76" height="34" fill="#FACC15" stroke="#1E293B" strokeWidth={2} />
          <text x="54" y="34" textAnchor="middle" className="text-[16px] font-bold fill-slate-900">10</text>
          <text x="130" y="34" textAnchor="middle" className="text-[16px] font-bold fill-slate-900">20</text>
          <text x="92" y="68" textAnchor="middle" className="text-[16px] font-bold fill-slate-900">30</text>

          {/* Question pair */}
          <rect x="224" y="12" width="90" height="34" fill="#FDE047" stroke="#1E293B" strokeWidth={2} />
          <rect x="314" y="12" width="90" height="34" fill="#FDE047" stroke="#1E293B" strokeWidth={2} />
          <rect x="269" y="46" width="90" height="34" fill="#FACC15" stroke="#1E293B" strokeWidth={2} />
          <text x="269" y="34" textAnchor="middle" className="text-[16px] font-bold fill-slate-900">20 000</text>
          <text x="359" y="34" textAnchor="middle" className="text-[17px] font-bold fill-blue-700">?</text>
          <text x="314" y="68" textAnchor="middle" className="text-[16px] font-bold fill-slate-900">50 000</text>
        </svg>
      );
      break;
    }

    case 'mosaic-addition': {
      const P = '#E879F9'; // pink/magenta
      const Y = '#FACC15'; // yellow
      const B = '#60A5FA'; // sky blue
      const piece1: Array<[number, number, string]> = [
        [0, 0, P],
        [1, 0, P],
        [1, 1, P],
        [2, 0, Y],
      ];
      const piece2: Array<[number, number, string]> = [
        [0, 0, B],
        [0, 1, Y],
        [1, 1, B],
        [2, 0, B],
        [2, 1, P],
      ];
      const optA: Array<[number, number, string]> = [
        [0, 0, P], [0, 1, B], [0, 2, Y],
        [1, 0, P], [1, 1, P], [1, 2, B],
        [2, 0, Y], [2, 1, B], [2, 2, P],
      ];
      const optB: Array<[number, number, string]> = [
        [0, 0, Y], [0, 1, B], [0, 2, Y],
        [1, 0, B], [1, 1, P], [1, 2, B],
        [2, 0, P], [2, 1, Y], [2, 2, P],
      ];
      const optC: Array<[number, number, string]> = [
        [0, 0, P], [0, 1, B], [0, 2, Y],
        [1, 0, P], [1, 1, P], [1, 2, P],
        [2, 0, Y], [2, 1, B], [2, 2, B],
      ];
      content = (
        <svg viewBox="0 0 380 185" width="380" height="185" className={SVG_BASE} role="img" aria-label="Cộng hai mảnh ghép màu tạo thành hình vuông 3x3 với các phương án A, B, C">
          {/* Equation top */}
          <MosaicGrid cells={piece1} ox={86} oy={12} size={22} />
          <text x="150" y="54" textAnchor="middle" className="text-[24px] font-bold fill-slate-900">+</text>
          <MosaicGrid cells={piece2} ox={172} oy={12} size={22} />
          <text x="246" y="54" textAnchor="middle" className="text-[24px] font-bold fill-slate-900">= ?</text>

          {/* Divider */}
          <line x1="20" y1="92" x2="360" y2="92" stroke="#E2E8F0" strokeWidth={1.4} />

          {/* Options A, B, C */}
          <text x="34" y="144" textAnchor="middle" className="text-[16px] font-bold fill-slate-900">A.</text>
          <MosaicGrid cells={optA} ox={48} oy={106} size={22} />

          <text x="154" y="144" textAnchor="middle" className="text-[16px] font-bold fill-slate-900">B.</text>
          <MosaicGrid cells={optB} ox={168} oy={106} size={22} />

          <text x="274" y="144" textAnchor="middle" className="text-[16px] font-bold fill-slate-900">C.</text>
          <MosaicGrid cells={optC} ox={288} oy={106} size={22} />
        </svg>
      );
      break;
    }

    case 'isometric-cubes': {
      // Stepped 3D isometric stack matching Đề 4 Câu 22:
      // 4x4 grid with 4 distinct color layers from bottom to top:
      // Actually let's draw a symmetric stepped 5x4 pyramid where yellow cubes = 16 (clearly 6 + 6 + 4 = 16):
      // Let's check: grid (gx: 0..4, gy: 0..3):
      // Height map h(gx, gy):
      //   col 0: 1 (green)
      //   col 1: 2 (yellow) -> wait 4 cols x 2 = 8?
      // Better yet: Make layer-2 (gz=1) ALL YELLOW across a 4x4 block (4x4 = 16 yellow cubes!)
      // sitting on a 6x4 green base (gz=0), topped by a 3x3 blue layer (gz=2) and 2x2 purple peak (gz=3)!
      // Even closer to the PDF: PDF has 4 rows x 5 cols stepped colors where:
      // Let's render painter's algorithm (back to front: gx+gy ascending, then gz ascending).
      const cubes: Array<{ gx: number; gy: number; gz: number; color: 'green' | 'yellow' | 'blue' | 'purple' }> = [];
      // Base 5x4 footprint (gx: 0..4, gy: 0..3)
      // Height per (gx, gy):
      //   gz=0 (Green base): all gx in 0..4, gy in 0..3 except let's make it look like the stepped pyramid in PDF:
      //   Look at PDF p.20: 4 steps on the right-downward slope (purple -> blue -> yellow -> green),
      //   2 steps on the left-downward slope (purple -> blue -> yellow -> green):
      //   Specifically, layer 0 (green) = 5x4, layer 1 (yellow) = 4x4 (16 cubes!), layer 2 (blue) = 2x3, layer 3 (purple) = 1x2!
      //   Wait: let's check yellow visibility:
      //   If layer 0 (green): gx 0..5, gy 0..3 (or gx 0..4, gy 0..4)
      //   And layer 1 (yellow): gx 0..3, gy 0..3 -> 4 x 4 = 16 yellow cubes!
      //   Wait: if gz=1 is yellow across 4x4, then on the left & right edges, we see the yellow step wrapping cleanly around the blue & purple peak!
      //   Let's check:
      //   - gz = 0 (green): gx in 0..4, gy in 0..4 (outer rim visible on front-left & front-right)
      //   - gz = 1 (yellow): gx in 0..3, gy in 0..3 (exactly 4×4 = 16 yellow cubes! 6+6+4 = 16!)
      //   - gz = 2 (blue): gx in 0..2, gy in 0..2 (9 blue cubes)
      //   - gz = 3 (purple): gx in 0..1, gy in 0..1 (4 purple cubes)
      //   Let's verify how that looks in isometric view: Back-top corner has purple 2×2 peak, stepping down smoothly to blue 3×3, then yellow 4×4, then green 5×5! Every single layer is super clean, unmistakable, and mathematically 100% rigorous (Yellow layer = 4 × 4 = 16 cubes)!
      for (let gx = 0; gx < 5; gx++) {
        for (let gy = 0; gy < 5; gy++) {
          cubes.push({ gx, gy, gz: 0, color: 'green' });
        }
      }
      for (let gx = 0; gx < 4; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          cubes.push({ gx, gy, gz: 1, color: 'yellow' });
        }
      }
      for (let gx = 0; gx < 3; gx++) {
        for (let gy = 0; gy < 3; gy++) {
          cubes.push({ gx, gy, gz: 2, color: 'blue' });
        }
      }
      for (let gx = 0; gx < 2; gx++) {
        for (let gy = 0; gy < 2; gy++) {
          cubes.push({ gx, gy, gz: 3, color: 'purple' });
        }
      }
      cubes.sort((a, b) => a.gx + a.gy - (b.gx + b.gy) || a.gz - b.gz);
      const palette = {
        green: { top: '#84CC16', left: '#65A30D', right: '#4D7C0F' },
        yellow: { top: '#FACC15', left: '#EAB308', right: '#CA8A04' },
        blue: { top: '#38BDF8', left: '#0284C7', right: '#0369A1' },
        purple: { top: '#C084FC', left: '#9333EA', right: '#7E22CE' },
      };
      content = (
        <svg viewBox="0 0 280 215" width="270" height="205" className={SVG_BASE} role="img" aria-label="Khối hình lập phương xếp thành 4 tầng màu xanh lá, vàng, xanh dương và tím">
          {cubes.map((c, idx) => (
            <IsoCube
              key={idx}
              gx={c.gx}
              gy={c.gy}
              gz={c.gz}
              topColor={palette[c.color].top}
              leftColor={palette[c.color].left}
              rightColor={palette[c.color].right}
              originX={140}
              originY={96}
              unit={20}
            />
          ))}
        </svg>
      );
      break;
    }

    case 'rounding-green-box': {
      content = (
        <svg viewBox="0 0 430 76" width="420" height="76" className={SVG_BASE} role="img" aria-label="Số 57 ô xanh 64 302 làm tròn đến hàng triệu thành 57 000 000">
          <rect x="6" y="8" width="418" height="60" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={1.5} />
          <text x="38" y="45" textAnchor="middle" className="text-[20px] font-bold fill-slate-900 tabular-nums">57</text>
          <rect x="57" y="21" width="24" height="32" rx="4" fill="#4ADE80" stroke="#15803D" strokeWidth={2} />
          <text x="122" y="45" textAnchor="middle" className="text-[20px] font-bold fill-slate-900 tabular-nums">64 302</text>

          {/* Arrow */}
          <defs>
            <marker id="arrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563EB" />
            </marker>
          </defs>
          <line x1="168" y1="39" x2="294" y2="39" stroke="#2563EB" strokeWidth={2.2} markerEnd="url(#arrBlue)" />
          <text x="230" y="30" textAnchor="middle" className="text-[13px] font-semibold fill-slate-700">Làm tròn đến</text>
          <text x="230" y="57" textAnchor="middle" className="text-[13px] font-semibold fill-slate-700">hàng triệu</text>

          <text x="360" y="45" textAnchor="middle" className="text-[20px] font-bold fill-slate-900 tabular-nums">57 000 000</text>
        </svg>
      );
      break;
    }

    case 'rounding-flowchart': {
      const rows = [
        ['175 289 574', '175 000 000', '180 000 000'],
        ['261 703 889', '262 000 000', '260 000 000'],
        ['315 509 188', '...', '?'],
      ];
      content = (
        <svg viewBox="0 0 440 165" width="440" height="165" className={SVG_BASE} role="img" aria-label="Sơ đồ làm tròn số đến hàng triệu và hàng chục triệu">
          <defs>
            <marker id="arrDark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
            </marker>
          </defs>
          {rows.map((r, i) => {
            const y = 28 + i * 38;
            return (
              <g key={i}>
                <text x="68" y={y} textAnchor="middle" className="text-[15px] font-semibold fill-slate-900 tabular-nums">{r[0]}</text>
                <line x1="126" y1={y - 5} x2="164" y2={y - 5} stroke="#334155" strokeWidth={1.8} markerEnd="url(#arrDark)" />
                <text x="220" y={y} textAnchor="middle" className="text-[15px] font-semibold fill-slate-900 tabular-nums">{r[1]}</text>
                <line x1="278" y1={y - 5} x2="316" y2={y - 5} stroke="#334155" strokeWidth={1.8} markerEnd="url(#arrDark)" />
                <text x="372" y={y} textAnchor="middle" className={`text-[15px] font-bold tabular-nums ${r[2] === '?' ? 'fill-blue-700' : 'fill-slate-900'}`}>{r[2]}</text>
              </g>
            );
          })}
          <text x="68" y="142" textAnchor="middle" className="text-[13px] font-medium fill-slate-600">Số đã cho</text>
          <text x="220" y="140" textAnchor="middle" className="text-[13px] font-medium fill-slate-600">Làm tròn đến</text>
          <text x="220" y="156" textAnchor="middle" className="text-[13px] font-medium fill-slate-600">hàng triệu</text>
          <text x="372" y="140" textAnchor="middle" className="text-[13px] font-medium fill-slate-600">Làm tròn đến</text>
          <text x="372" y="156" textAnchor="middle" className="text-[13px] font-medium fill-slate-600">hàng chục triệu</text>
        </svg>
      );
      break;
    }

    case 'star-square-pattern': {
      const s = 17;
      const triH = 15;
      const drawStarGrid = (n: number, cx: number, cy: number, label: string) => {
        const half = (n * s) / 2;
        const x0 = cx - half;
        const y0 = cy - half;
        return (
          <g key={label}>
            {/* n x n squares */}
            {Array.from({ length: n }).map((_, r) =>
              Array.from({ length: n }).map((__, c) => (
                <rect
                  key={`sq-${r}-${c}`}
                  x={x0 + c * s}
                  y={y0 + r * s}
                  width={s}
                  height={s}
                  fill="#FFFFFF"
                  stroke="#1E293B"
                  strokeWidth={1.6}
                />
              ))
            )}
            {/* n triangles on each of 4 sides */}
            {Array.from({ length: n }).map((_, k) => {
              const bx = x0 + k * s;
              const by = y0 + k * s;
              return (
                <g key={`tri-${k}`} fill="#CBD5E1" stroke="#1E293B" strokeWidth={1.6} strokeLinejoin="round">
                  {/* Top */}
                  <polygon points={`${bx},${y0} ${bx + s},${y0} ${bx + s / 2},${y0 - triH}`} />
                  {/* Bottom */}
                  <polygon points={`${bx},${y0 + n * s} ${bx + s},${y0 + n * s} ${bx + s / 2},${y0 + n * s + triH}`} />
                  {/* Left */}
                  <polygon points={`${x0},${by} ${x0},${by + s} ${x0 - triH},${by + s / 2}`} />
                  {/* Right */}
                  <polygon points={`${x0 + n * s},${by} ${x0 + n * s},${by + s} ${x0 + n * s + triH},${by + s / 2}`} />
                </g>
              );
            })}
            <text x={cx} y={118} textAnchor="middle" className="text-[14px] font-semibold fill-slate-800">
              {label}
            </text>
          </g>
        );
      };
      content = (
        <svg viewBox="0 0 380 128" width="380" height="128" className={SVG_BASE} role="img" aria-label="Dãy 3 hình gồm lưới hình vuông ở giữa và các tam giác xung quanh">
          {drawStarGrid(1, 58, 52, 'Hình 1')}
          {drawStarGrid(2, 174, 52, 'Hình 2')}
          {drawStarGrid(3, 304, 52, 'Hình 3')}
        </svg>
      );
      break;
    }

    case 'triangle-tessellation': {
      const side = 28;
      const h = (side * Math.sqrt(3)) / 2;
      const drawTri = (n: number, cx: number, baseY: number, label: string) => {
        const upTris: string[] = [];
        const downTris: string[] = [];
        const dots: Array<[number, number]> = [];
        for (let row = 0; row <= n; row++) {
          const y = baseY - (n - row) * h;
          const startX = cx - (row * side) / 2;
          for (let col = 0; col <= row; col++) {
            dots.push([startX + col * side, y]);
          }
        }
        for (let row = 0; row < n; row++) {
          const yTop = baseY - (n - row) * h;
          const yBot = yTop + h;
          const topStartX = cx - (row * side) / 2;
          const botStartX = cx - ((row + 1) * side) / 2;
          for (let col = 0; col <= row; col++) {
            const tx = topStartX + col * side;
            const bx1 = botStartX + col * side;
            const bx2 = bx1 + side;
            upTris.push(`${tx},${yTop} ${bx1},${yBot} ${bx2},${yBot}`);
            if (col < row) {
              downTris.push(`${tx},${yTop} ${tx + side},${yTop} ${bx2},${yBot}`);
            }
          }
        }
        return (
          <g key={label}>
            {upTris.map((pts, i) => (
              <polygon key={`u-${i}`} points={pts} fill="#BAE6FD" stroke="#1E3A8A" strokeWidth={1.8} strokeLinejoin="round" />
            ))}
            {downTris.map((pts, i) => (
              <polygon key={`d-${i}`} points={pts} fill="#E0F2FE" stroke="#1E3A8A" strokeWidth={1.8} strokeLinejoin="round" />
            ))}
            {dots.map(([dx, dy], i) => (
              <circle key={i} cx={dx} cy={dy} r={2.6} fill="#EA580C" />
            ))}
            <text x={cx} y={baseY + 24} textAnchor="middle" className="text-[14px] font-semibold fill-slate-800">
              {label}
            </text>
          </g>
        );
      };
      content = (
        <svg viewBox="0 0 360 128" width="360" height="128" className={SVG_BASE} role="img" aria-label="Dãy hình tam giác đều theo quy luật Hình 1, Hình 2, Hình 3">
          {drawTri(1, 56, 94, 'Hình 1')}
          {drawTri(2, 162, 94, 'Hình 2')}
          {drawTri(3, 286, 94, 'Hình 3')}
        </svg>
      );
      break;
    }

    case 'count-triangles-12': {
      // Big triangle A(130,18), B(36,166), C(224,166)
      // D on AB at 65% from A: (69, 114)
      // E on AC at 55% from A: (182, 100)
      // Segments: D-C, B-E, D-E
      content = (
        <svg viewBox="0 0 260 185" width="250" height="180" className={SVG_BASE} role="img" aria-label="Hình tam giác được chia thành 5 phần bởi các đoạn thẳng cắt nhau">
          <polygon points="130,18 36,166 224,166" fill="#FDBA74" stroke="#1E3A8A" strokeWidth={2.2} strokeLinejoin="round" />
          <line x1="69" y1="114" x2="182" y2="100" stroke="#1E3A8A" strokeWidth={2} />
          <line x1="69" y1="114" x2="224" y2="166" stroke="#1E3A8A" strokeWidth={2} />
          <line x1="36" y1="166" x2="182" y2="100" stroke="#1E3A8A" strokeWidth={2} />
          {showSolution && (
            <g className="text-[13px] font-bold fill-slate-900">
              <text x="128" y="84" textAnchor="middle">3</text>
              <text x="66" y="138" textAnchor="middle">1</text>
              <text x="116" y="120" textAnchor="middle">2</text>
              <text x="176" y="134" textAnchor="middle">4</text>
              <text x="126" y="156" textAnchor="middle">5</text>
            </g>
          )}
        </svg>
      );
      break;
    }

    case 'four-rects-grid': {
      content = (
        <svg viewBox="0 0 260 165" width="250" height="160" className={SVG_BASE} role="img" aria-label="Bốn hình chữ nhật kích thước 8cm và 6cm ghép thành hình chữ nhật lớn">
          <rect x="42" y="20" width="88" height="62" fill="#93C5FD" stroke="#1E3A8A" strokeWidth={2} />
          <rect x="130" y="20" width="88" height="62" fill="#93C5FD" stroke="#1E3A8A" strokeWidth={2} />
          <rect x="42" y="82" width="88" height="62" fill="#93C5FD" stroke="#1E3A8A" strokeWidth={2} />
          <rect x="130" y="82" width="88" height="62" fill="#93C5FD" stroke="#1E3A8A" strokeWidth={2} />
        </svg>
      );
      break;
    }

    case 'three-green-bricks': {
      content = (
        <svg viewBox="0 0 320 76" width="310" height="76" className={SVG_BASE} role="img" aria-label="Ba viên gạch hình chữ nhật xếp sát nhau thành hàng ngang">
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={22 + i * 92}
              y={16}
              width={92}
              height={44}
              fill="#A7F3D0"
              stroke="#047857"
              strokeWidth={2}
              strokeLinejoin="round"
            />
          ))}
        </svg>
      );
      break;
    }

    case 'shop-items-travel': {
      content = (
        <svg viewBox="0 0 420 132" width="410" height="132" className={SVG_BASE} role="img" aria-label="Mũ giá 40 000 đồng, váy giá 70 000 đồng, mắt kính giá 25 000 đồng">
          {/* Hat */}
          <g transform="translate(20, 10)">
            <ellipse cx="52" cy="64" rx="44" ry="11" fill="#D97706" stroke="#92400E" strokeWidth={1.6} />
            <path d="M 28 62 Q 32 30 52 30 Q 72 30 76 62 Z" fill="#F59E0B" stroke="#92400E" strokeWidth={1.6} />
            <path d="M 29 54 Q 52 59 75 54" fill="none" stroke="#78350F" strokeWidth={4} />
            <rect x="0" y="84" width="104" height="28" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.6} />
            <text x="52" y="103" textAnchor="middle" className="text-[13px] font-bold fill-slate-900">40 000 đồng</text>
          </g>
          {/* Dress */}
          <g transform="translate(158, 10)">
            <path d="M 38 14 L 66 14 L 62 34 L 78 76 L 26 76 L 42 34 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth={1.8} strokeLinejoin="round" />
            <line x1="42" y1="34" x2="62" y2="34" stroke="#0369A1" strokeWidth={2} />
            <rect x="0" y="84" width="104" height="28" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.6} />
            <text x="52" y="103" textAnchor="middle" className="text-[13px] font-bold fill-slate-900">70 000 đồng</text>
          </g>
          {/* Sunglasses */}
          <g transform="translate(296, 10)">
            <circle cx="34" cy="52" r="14" fill="#BAE6FD" stroke="#EA580C" strokeWidth={3.5} />
            <circle cx="70" cy="52" r="14" fill="#BAE6FD" stroke="#EA580C" strokeWidth={3.5} />
            <path d="M 48 50 Q 52 46 56 50" fill="none" stroke="#EA580C" strokeWidth={3} />
            <rect x="0" y="84" width="104" height="28" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.6} />
            <text x="52" y="103" textAnchor="middle" className="text-[13px] font-bold fill-slate-900">25 000 đồng</text>
          </g>
        </svg>
      );
      break;
    }

    case 'arrow-subtract': {
      content = (
        <svg viewBox="0 0 380 72" width="370" height="72" className={SVG_BASE} role="img" aria-label="756 830 trừ 200 005 bằng dấu hỏi chấm">
          <defs>
            <marker id="arrRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
            </marker>
          </defs>
          <rect x="16" y="16" width="114" height="40" rx="20" fill="#86EFAC" stroke="#DC2626" strokeWidth={2} />
          <text x="73" y="42" textAnchor="middle" className="text-[18px] font-bold fill-slate-900 tabular-nums">756 830</text>
          <text x="190" y="26" textAnchor="middle" className="text-[15px] font-bold fill-slate-900 tabular-nums">− 200 005</text>
          <line x1="142" y1="36" x2="238" y2="36" stroke="#DC2626" strokeWidth={2.2} markerEnd="url(#arrRed)" />
          <rect x="252" y="18" width="110" height="36" rx="4" fill="#86EFAC" stroke="#DC2626" strokeWidth={2} />
          <text x="307" y="42" textAnchor="middle" className="text-[20px] font-bold fill-slate-900">?</text>
        </svg>
      );
      break;
    }

    case 'heart-rounding': {
      content = (
        <svg viewBox="0 0 430 82" width="420" height="82" className={SVG_BASE} role="img" aria-label="Số trong hình trái tim làm tròn đến hàng chục triệu được 500 000 000">
          <defs>
            <marker id="arrBlk" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F172A" />
            </marker>
          </defs>
          {/* Heart */}
          <path d="M 46 66 C 46 66 16 46 16 28 C 16 17 25 12 34 12 C 40 12 44 16 46 20 C 48 16 52 12 58 12 C 67 12 76 17 76 28 C 76 46 46 66 46 66 Z" fill="#FACC15" stroke="#0F172A" strokeWidth={2.2} strokeLinejoin="round" />
          <text x="46" y="46" textAnchor="middle" className="text-[20px] font-bold fill-slate-900">?</text>
          {/* Arrow */}
          <text x="172" y="34" textAnchor="middle" className="text-[14px] font-bold fill-slate-800">Làm tròn đến hàng chục triệu</text>
          <line x1="92" y1="45" x2="252" y2="45" stroke="#0F172A" strokeWidth={2.2} markerEnd="url(#arrBlk)" />
          {/* Cloud */}
          <rect x="268" y="18" width="146" height="46" rx="23" fill="#4ADE80" stroke="#15803D" strokeWidth={2} />
          <text x="341" y="47" textAnchor="middle" className="text-[19px] font-bold fill-slate-900 tabular-nums">500 000 000</text>
        </svg>
      );
      break;
    }

    case 'parrot-equation': {
      content = (
        <svg viewBox="0 0 380 76" width="370" height="76" className={SVG_BASE} role="img" aria-label="870 chia con vẹt cộng 21 108 bằng 21 111">
          <text x="64" y="46" textAnchor="middle" className="text-[22px] font-bold fill-slate-900 tabular-nums">870 :</text>
          {/* Cute green parrot icon */}
          <g transform="translate(96, 12)">
            <ellipse cx="22" cy="28" rx="14" ry="18" fill="#22C55E" stroke="#15803D" strokeWidth={1.8} />
            <circle cx="19" cy="14" r="10" fill="#4ADE80" stroke="#15803D" strokeWidth={1.8} />
            <polygon points="8,14 14,10 14,19" fill="#F59E0B" stroke="#B45309" strokeWidth={1.2} />
            <circle cx="18" cy="12" r="2.2" fill="#0F172A" />
            <path d="M 32 34 L 44 50 L 30 46 Z" fill="#16A34A" />
          </g>
          <text x="256" y="46" textAnchor="middle" className="text-[22px] font-bold fill-slate-900 tabular-nums">+ 21 108 = 21 111</text>
        </svg>
      );
      break;
    }

    case 'puzzle-nine-digits': {
      const piece1 = 'M 20 18 L 106 18 L 106 34 C 118 32 118 52 106 50 L 106 66 L 20 66 L 20 50 C 32 52 32 32 20 34 Z';
      const piece2 = 'M 146 18 L 232 18 L 232 66 L 146 66 L 146 50 C 158 52 158 32 146 34 Z';
      const piece3 = 'M 264 18 L 350 18 L 350 34 C 362 32 362 52 350 50 L 350 66 L 264 66 Z';
      content = (
        <svg viewBox="0 0 380 86" width="370" height="86" className={SVG_BASE} role="img" aria-label="Ba mảnh ghép chứa các số 147, 082 và 396">
          <path d={piece1} fill="#F3E8FF" stroke="#9333EA" strokeWidth={2} strokeLinejoin="round" />
          <text x="68" y="48" textAnchor="middle" className="text-[20px] font-bold fill-slate-900 tabular-nums">147</text>

          <path d={piece2} fill="#F3E8FF" stroke="#9333EA" strokeWidth={2} strokeLinejoin="round" />
          <text x="193" y="48" textAnchor="middle" className="text-[20px] font-bold fill-slate-900 tabular-nums">082</text>

          <path d={piece3} fill="#F3E8FF" stroke="#9333EA" strokeWidth={2} strokeLinejoin="round" />
          <text x="307" y="48" textAnchor="middle" className="text-[20px] font-bold fill-slate-900 tabular-nums">396</text>
        </svg>
      );
      break;
    }

    case 'star-equation': {
      content = (
        <svg viewBox="0 0 370 74" width="360" height="74" className={SVG_BASE} role="img" aria-label="807 502 trừ hình ngôi sao bằng 483 006">
          <text x="86" y="46" textAnchor="middle" className="text-[22px] font-bold fill-slate-900 tabular-nums">807 502 −</text>
          <polygon
            points="178,10 185,29 205,29 189,41 195,60 178,48 161,60 167,41 151,29 171,29"
            fill="#FACC15"
            stroke="#DC2626"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <text x="284" y="46" textAnchor="middle" className="text-[22px] font-bold fill-slate-900 tabular-nums">= 483 006</text>
        </svg>
      );
      break;
    }

    case 'balance-scale': {
      content = (
        <svg viewBox="0 0 420 140" width="410" height="140" className={SVG_BASE} role="img" aria-label="Cân thăng bằng: 3 bao gạo mỗi bao 125 kg cân bằng với 5 bao nho">
          {/* Scale base */}
          <polygon points="184,126 236,126 226,90 194,90" fill="#FB923C" stroke="#C2410C" strokeWidth={2} strokeLinejoin="round" />
          <circle cx="210" cy="108" r="10" fill="#FFFFFF" stroke="#C2410C" strokeWidth={1.8} />
          <line x1="210" y1="108" x2="210" y2="76" stroke="#1E3A8A" strokeWidth={3} strokeLinecap="round" />
          {/* Beam */}
          <line x1="40" y1="88" x2="380" y2="88" stroke="#9A3412" strokeWidth={4} strokeLinecap="round" />
          {/* Left pan (3 rice sacks, 125kg each) */}
          <path d="M 30 82 L 170 82 L 156 90 L 44 90 Z" fill="#CBD5E1" stroke="#475569" strokeWidth={1.6} />
          {[56, 100, 144].map((x, i) => (
            <g key={i}>
              <rect x={x - 18} y={34} width={36} height={46} rx={10} fill="#E7D5B8" stroke="#92400E" strokeWidth={1.8} />
              <path d={`M ${x - 12} 34 L ${x + 12} 34 L ${x + 16} 26 L ${x - 16} 26 Z`} fill="#D6BC96" stroke="#92400E" strokeWidth={1.5} />
              <text x={x} y={62} textAnchor="middle" className="text-[10px] font-bold fill-slate-900">125kg</text>
            </g>
          ))}
          {/* Right pan (5 grape sacks, ?kg each) */}
          <path d="M 250 82 L 390 82 L 376 90 L 264 90 Z" fill="#CBD5E1" stroke="#475569" strokeWidth={1.6} />
          {[268, 294, 320, 346, 372].map((x, i) => (
            <g key={i}>
              <rect x={x - 11} y={44} width={22} height={36} rx={6} fill="#D6A87C" stroke="#78350F" strokeWidth={1.5} />
              {/* Grapes on top */}
              <circle cx={x - 4} cy={40} r={4} fill="#7E22CE" />
              <circle cx={x + 4} cy={40} r={4} fill="#7E22CE" />
              <circle cx={x} cy={35} r={4} fill="#9333EA" />
              <circle cx={x + 6} cy={35} r={3} fill="#22C55E" />
            </g>
          ))}
          <rect x="298" y="54" width="44" height="20" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth={1.4} />
          <text x="320" y="68" textAnchor="middle" className="text-[12px] font-bold fill-blue-700">? kg</text>
        </svg>
      );
      break;
    }

    case 'bakery-items': {
      content = (
        <svg viewBox="0 0 320 105" width="310" height="105" className={SVG_BASE} role="img" aria-label="Bánh mì giá 12 000 đồng và que kem giá 10 000 đồng">
          {/* Bread */}
          <g transform="translate(20, 8)">
            <ellipse cx="60" cy="34" rx="40" ry="18" fill="#F59E0B" stroke="#B45309" strokeWidth={2} />
            <path d="M 40 24 L 48 36 M 56 21 L 64 35 M 72 24 L 78 36" stroke="#FEF3C7" strokeWidth={2.4} strokeLinecap="round" />
            <rect x="4" y="60" width="112" height="28" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.6} />
            <text x="60" y="79" textAnchor="middle" className="text-[14px] font-bold fill-slate-900">12 000 đồng</text>
          </g>
          {/* Ice cream */}
          <g transform="translate(180, 8)">
            <rect x="55" y="42" width="10" height="15" rx="3" fill="#D97706" />
            <path d="M 42 42 L 78 42 L 60 12 Z" fill="#F43F5E" stroke="#BE123C" strokeWidth={1.8} strokeLinejoin="round" />
            <path d="M 42 42 L 78 42 L 74 47 L 46 47 Z" fill="#22C55E" />
            <circle cx="56" cy="30" r="1.8" fill="#0F172A" />
            <circle cx="64" cy="34" r="1.8" fill="#0F172A" />
            <circle cx="60" cy="24" r="1.8" fill="#0F172A" />
            <rect x="4" y="60" width="112" height="28" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.6} />
            <text x="60" y="79" textAnchor="middle" className="text-[14px] font-bold fill-slate-900">10 000 đồng</text>
          </g>
        </svg>
      );
      break;
    }

    case 'trapezoid-perp': {
      // A(55,30), B(55,126), D(200,30), C(245,126) -> Wait: make BD ⊥ DC!
      // B=(55,126), D=(185,30) -> vector BD = (130, -96). Perp vector = (96, 130).
      // Scale to hit y=126 from D(185,30): dy = 96 -> dx = 96 * (96/130) = 70.9 -> C=(256, 126).
      content = (
        <svg viewBox="0 0 300 154" width="290" height="150" className={SVG_BASE} role="img" aria-label="Hình thang vuông ABCD có góc vuông tại A, B và góc BDC vuông">
          <polygon points="55,30 185,30 256,126 55,126" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth={2.2} strokeLinejoin="round" />
          <line x1="55" y1="126" x2="185" y2="30" stroke="#1E3A8A" strokeWidth={2.2} />
          {renderRightAngle(55, 30, 12, 12)}
          {renderRightAngle(55, 126, 12, -12)}
          {/* Right angle at D between DB and DC */}
          <path d="M 176 37 L 183 46 L 192 39" fill="none" stroke="#1E293B" strokeWidth={1.7} strokeLinejoin="round" />
          <text x="41" y="34" textAnchor="middle" className="text-[15px] font-bold fill-slate-900">A</text>
          <text x="41" y="132" textAnchor="middle" className="text-[15px] font-bold fill-slate-900">B</text>
          <text x="190" y="21" textAnchor="middle" className="text-[15px] font-bold fill-slate-900">D</text>
          <text x="270" y="132" textAnchor="middle" className="text-[15px] font-bold fill-slate-900">C</text>
        </svg>
      );
      break;
    }

    case 'trapezoid-parallel': {
      // A(95,28), B(225,28), C(225,134), D(165,134), E(35,134) -> AB = 130, ED = 130 -> AE || BD, BC ⊥ EC & AB
      content = (
        <svg viewBox="0 0 270 164" width="265" height="160" className={SVG_BASE} role="img" aria-label="Hình thang ABCE có AB song song EC, AE song song BD và góc C vuông">
          <polygon points="95,28 225,28 225,134 35,134" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth={2.2} strokeLinejoin="round" />
          <line x1="225" y1="28" x2="165" y2="134" stroke="#1E3A8A" strokeWidth={2.2} />
          {renderRightAngle(225, 134, -12, -12)}
          {[
            [95, 28, 'A', 83, 25],
            [225, 28, 'B', 240, 26],
            [225, 134, 'C', 240, 142],
            [165, 134, 'D', 165, 154],
            [35, 134, 'E', 28, 152],
          ].map(([cx, cy, label, lx, ly]) => (
            <g key={String(label)}>
              <circle cx={Number(cx)} cy={Number(cy)} r={3.5} fill="#DC2626" />
              <text x={Number(lx)} y={Number(ly)} textAnchor="middle" className="text-[15px] font-bold fill-slate-900">{label}</text>
            </g>
          ))}
        </svg>
      );
      break;
    }

    case 'three-line-pairs': {
      content = (
        <svg viewBox="0 0 380 124" width="375" height="124" className={SVG_BASE} role="img" aria-label="Hình 1 song song, Hình 2 cắt nhau không vuông góc, Hình 3 vuông góc">
          {/* Hình 1: Parallel */}
          <line x1="36" y1="90" x2="72" y2="18" stroke="#1E3A8A" strokeWidth={2.2} strokeLinecap="round" />
          <line x1="74" y1="90" x2="110" y2="18" stroke="#1E3A8A" strokeWidth={2.2} strokeLinecap="round" />
          <text x="72" y="114" textAnchor="middle" className="text-[13px] font-semibold fill-slate-700">Hình 1</text>

          {/* Hình 2: Intersecting non-perpendicular */}
          <line x1="176" y1="18" x2="188" y2="90" stroke="#1E3A8A" strokeWidth={2.2} strokeLinecap="round" />
          <line x1="154" y1="86" x2="216" y2="26" stroke="#1E3A8A" strokeWidth={2.2} strokeLinecap="round" />
          <text x="184" y="114" textAnchor="middle" className="text-[13px] font-semibold fill-slate-700">Hình 2</text>

          {/* Hình 3: Perpendicular */}
          <line x1="306" y1="16" x2="306" y2="92" stroke="#1E3A8A" strokeWidth={2.2} strokeLinecap="round" />
          <line x1="264" y1="54" x2="348" y2="54" stroke="#1E3A8A" strokeWidth={2.2} strokeLinecap="round" />
          <text x="306" y="114" textAnchor="middle" className="text-[13px] font-semibold fill-slate-700">Hình 3</text>
        </svg>
      );
      break;
    }

    case 'cut-corners-square': {
      const isPurple = diagram.variant === 'purple';
      const fill = isPurple ? '#DDD6FE' : '#FEF3C7';
      const stroke = isPurple ? '#5B21B6' : '#92400E';
      const dashStroke = isPurple ? '#7C3AED' : '#B45309';
      content = (
        <svg viewBox="0 0 180 176" width="175" height="170" className={SVG_BASE} role="img" aria-label="Miếng bìa hình vuông bị cắt bỏ 4 hình chữ nhật ở 4 góc">
          <rect x="26" y="16" width="128" height="128" fill={fill} stroke={stroke} strokeWidth={2} />
          {/* 4 corner cutouts */}
          <rect x="26" y="16" width="42" height="30" fill="#FFFFFF" stroke={dashStroke} strokeWidth={1.6} strokeDasharray="5 4" />
          <rect x="112" y="16" width="42" height="30" fill="#FFFFFF" stroke={dashStroke} strokeWidth={1.6} strokeDasharray="5 4" />
          <rect x="26" y="114" width="42" height="30" fill="#FFFFFF" stroke={dashStroke} strokeWidth={1.6} strokeDasharray="5 4" />
          <rect x="112" y="114" width="42" height="30" fill="#FFFFFF" stroke={dashStroke} strokeWidth={1.6} strokeDasharray="5 4" />
        </svg>
      );
      break;
    }

    case 'toy-food-shop': {
      const items = [
        { name: 'Gấu bông', price: '25 000', color: '#D97706', tag: 'Đồ chơi' },
        { name: 'Bóng rổ', price: '20 000', color: '#EA580C', tag: 'Đồ chơi' },
        { name: 'Đùi gà', price: '12 000', color: '#F59E0B', tag: 'Thực phẩm' },
        { name: 'Thịt', price: '15 000', color: '#DC2626', tag: 'Thực phẩm' },
        { name: 'Cá', price: '18 000', color: '#F97316', tag: 'Thực phẩm' },
      ];
      content = (
        <svg viewBox="0 0 460 118" width="450" height="118" className={SVG_BASE} role="img" aria-label="Gấu bông 25 000, Bóng 20 000, Đùi gà 12 000, Thịt 15 000, Cá 18 000">
          {items.map((item, i) => {
            const x = 10 + i * 90;
            return (
              <g key={item.name} transform={`translate(${x}, 6)`}>
                <rect x="2" y="2" width="76" height="62" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth={1.5} />
                {i === 0 && (
                  /* Teddy bear */
                  <g>
                    <circle cx="28" cy="18" r="7" fill="#B45309" />
                    <circle cx="52" cy="18" r="7" fill="#B45309" />
                    <circle cx="40" cy="28" r="14" fill="#D97706" />
                    <ellipse cx="40" cy="49" rx="13" ry="11" fill="#D97706" />
                    <circle cx="35" cy="26" r="2" fill="#0F172A" />
                    <circle cx="45" cy="26" r="2" fill="#0F172A" />
                    <ellipse cx="40" cy="31" rx="4" ry="3" fill="#FEF3C7" />
                  </g>
                )}
                {i === 1 && (
                  /* Basketball */
                  <g>
                    <circle cx="40" cy="33" r="18" fill="#EA580C" stroke="#9A3412" strokeWidth={1.6} />
                    <line x1="22" y1="33" x2="58" y2="33" stroke="#9A3412" strokeWidth={1.4} />
                    <line x1="40" y1="15" x2="40" y2="51" stroke="#9A3412" strokeWidth={1.4} />
                  </g>
                )}
                {i === 2 && (
                  /* Chicken drumstick */
                  <g>
                    <ellipse cx="32" cy="36" rx="15" ry="11" fill="#FDBA74" stroke="#C2410C" strokeWidth={1.6} />
                    <line x1="45" y1="31" x2="62" y2="23" stroke="#FEF3C7" strokeWidth={6} strokeLinecap="round" />
                    <circle cx="63" cy="21" r="3.5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth={1} />
                    <circle cx="64" cy="26" r="3.5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth={1} />
                  </g>
                )}
                {i === 3 && (
                  /* Steak meat */
                  <g>
                    <ellipse cx="40" cy="34" rx="22" ry="14" fill="#EF4444" stroke="#991B1B" strokeWidth={1.8} />
                    <path d="M 28 32 Q 40 26 52 34" fill="none" stroke="#FEE2E2" strokeWidth={3} strokeLinecap="round" />
                    <circle cx="32" cy="36" r="3.5" fill="#FEF2F2" />
                  </g>
                )}
                {i === 4 && (
                  /* Salmon slice */
                  <g>
                    <path d="M 20 40 Q 40 12 62 34 Q 44 52 20 40 Z" fill="#FB923C" stroke="#C2410C" strokeWidth={1.8} />
                    <path d="M 32 34 Q 40 26 48 34" fill="none" stroke="#FFEDD5" strokeWidth={2.5} />
                  </g>
                )}
                <rect x="4" y="70" width="72" height="24" rx="4" fill="#DBEAFE" stroke="#2563EB" strokeWidth={1.4} />
                <text x="40" y="86" textAnchor="middle" className="text-[12px] font-bold fill-slate-900 tabular-nums">{item.price}</text>
                <text x="40" y="107" textAnchor="middle" className="text-[11px] font-medium fill-slate-600">{item.name}</text>
              </g>
            );
          })}
        </svg>
      );
      break;
    }

    case 'rice-divide-9': {
      content = (
        <svg viewBox="0 0 380 128" width="370" height="128" className={SVG_BASE} role="img" aria-label="Bì gạo nặng 7 tạ 5 yến 6 kg chia đều thành 9 bao nhỏ">
          <defs>
            <marker id="arrOrg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#EA580C" />
            </marker>
          </defs>
          {/* Large sack */}
          <rect x="24" y="34" width="94" height="76" rx="18" fill="#D6BC96" stroke="#92400E" strokeWidth={2} />
          <ellipse cx="71" cy="34" rx="30" ry="10" fill="#FEF3C7" stroke="#92400E" strokeWidth={1.8} />
          <text x="71" y="78" textAnchor="middle" className="text-[12px] font-bold fill-slate-900">7 tạ 5 yến 6 kg</text>

          {/* Curved arrow */}
          <path d="M 122 36 Q 170 8 212 36" fill="none" stroke="#EA580C" strokeWidth={2.4} markerEnd="url(#arrOrg)" />

          {/* 9 small sacks (3 columns x 3 rows) */}
          {[0, 1, 2].map((col) =>
            [0, 1, 2].map((row) => (
              <g key={`${col}-${row}`}>
                <rect
                  x={216 + col * 48}
                  y={42 + row * 22}
                  width={40}
                  height={18}
                  rx={6}
                  fill="#FDBA74"
                  stroke="#C2410C"
                  strokeWidth={1.5}
                />
              </g>
            ))
          )}
          <text x="332" y="36" textAnchor="middle" className="text-[13px] font-bold fill-blue-700">? kg / bao</text>
          <text x="284" y="120" textAnchor="middle" className="text-[12px] font-semibold fill-slate-600">(9 bao nhỏ bằng nhau)</text>
        </svg>
      );
      break;
    }

    case 'green-square-frame': {
      content = (
        <svg viewBox="0 0 210 190" width="200" height="180" className={SVG_BASE} role="img" aria-label="Hình vuông lớn màu xanh có lề 2m xung quanh hình vuông nhỏ màu vàng">
          <defs>
            <marker id="arrRedSm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
            </marker>
          </defs>
          <rect x="28" y="14" width="154" height="154" fill="#86EFAC" stroke="#15803D" strokeWidth={2.2} />
          <rect x="64" y="50" width="82" height="82" fill="#FEF08A" stroke="#1E293B" strokeWidth={2} />
          {/* 4 margin arrows (2m) */}
          <line x1="105" y1="16" x2="105" y2="48" stroke="#DC2626" strokeWidth={1.6} markerStart="url(#arrRedSm)" markerEnd="url(#arrRedSm)" />
          <text x="122" y="38" className="text-[14px] italic font-bold fill-slate-900">2 m</text>

          <line x1="105" y1="134" x2="105" y2="166" stroke="#DC2626" strokeWidth={1.6} markerStart="url(#arrRedSm)" markerEnd="url(#arrRedSm)" />
          <text x="122" y="156" className="text-[14px] italic font-bold fill-slate-900">2 m</text>

          <line x1="30" y1="91" x2="62" y2="91" stroke="#DC2626" strokeWidth={1.6} markerStart="url(#arrRedSm)" markerEnd="url(#arrRedSm)" />
          <text x="46" y="110" textAnchor="middle" className="text-[14px] italic font-bold fill-slate-900">2 m</text>

          <line x1="148" y1="91" x2="180" y2="91" stroke="#DC2626" strokeWidth={1.6} markerStart="url(#arrRedSm)" markerEnd="url(#arrRedSm)" />
          <text x="164" y="110" textAnchor="middle" className="text-[14px] italic font-bold fill-slate-900">2 m</text>
        </svg>
      );
      break;
    }

    case 'rhombus-perp-diags': {
      content = (
        <svg viewBox="0 0 320 120" width="310" height="115" className={SVG_BASE} role="img" aria-label="Hình thoi có hai đường chéo vuông góc cắt nhau">
          <polygon points="160,16 296,60 160,104 24,60" fill="#F8FAFC" stroke="#1E293B" strokeWidth={2.2} strokeLinejoin="round" />
          <line x1="24" y1="60" x2="296" y2="60" stroke="#1E293B" strokeWidth={2} />
          <line x1="160" y1="16" x2="160" y2="104" stroke="#1E293B" strokeWidth={2} />
        </svg>
      );
      break;
    }

    case 'sacks-total-kg': {
      const drawRiceBag = (x: number, y: number, key: string) => (
        <g key={key} transform={`translate(${x}, ${y})`}>
          <rect x="0" y="10" width="38" height="40" rx="10" fill="#FDBA74" stroke="#9A3412" strokeWidth={1.7} />
          <ellipse cx="19" cy="10" rx="12" ry="4.5" fill="#FEF3C7" stroke="#9A3412" strokeWidth={1.4} />
        </g>
      );
      const drawVeggieBag = (x: number, y: number, key: string) => (
        <g key={key} transform={`translate(${x}, ${y})`}>
          <circle cx="12" cy="10" r="7" fill="#22C55E" />
          <circle cx="24" cy="10" r="7" fill="#16A34A" />
          <circle cx="18" cy="7" r="6" fill="#4ADE80" />
          <rect x="0" y="12" width="38" height="38" rx="10" fill="#B45309" stroke="#78350F" strokeWidth={1.7} />
        </g>
      );
      content = (
        <svg viewBox="0 0 400 164" width="390" height="164" className={SVG_BASE} role="img" aria-label="1 bao gạo là 1 tạ 2 yến, 1 bao rau là 5 yến 6 kg. Tính tổng 4 bao gạo và 1 bao rau">
          {/* Top legend */}
          {drawRiceBag(32, 6, 'leg-r')}
          <text x="122" y="38" textAnchor="middle" className="text-[14px] font-bold fill-slate-900">: 1 tạ 2 yến</text>

          {drawVeggieBag(210, 6, 'leg-v')}
          <text x="304" y="38" textAnchor="middle" className="text-[14px] font-bold fill-slate-900">: 5 yến 6 kg</text>

          {/* Bottom row: 4 rice + 1 veggie */}
          {[0, 1, 2, 3].map((i) => drawRiceBag(64 + i * 54, 72, `r-${i}`))}
          {drawVeggieBag(64 + 4 * 54, 72, 'v-0')}

          {/* Curved bracket */}
          <path d="M 60 128 Q 200 144 338 128" fill="none" stroke="#EA580C" strokeWidth={3} strokeLinecap="round" />
          <text x="200" y="156" textAnchor="middle" className="text-[16px] font-bold fill-blue-700">? kg</text>
        </svg>
      );
      break;
    }

    case 'rect-parallelogram-mbnd': {
      content = (
        <svg
          viewBox="0 0 380 176"
          width="360"
          height="168"
          className={SVG_BASE}
          role="img"
          aria-label="Hình chữ nhật ABCD có chiều rộng AD = 8 cm, điểm M trên cạnh AB với AM = 5 cm, điểm N trên cạnh DC tạo thành hình bình hành MBND"
        >
          {/* Base rectangle ABCD */}
          <rect
            x="64"
            y="40"
            width="252"
            height="96"
            fill="#F8FAFC"
            stroke="#1E293B"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {/* Shaded parallelogram MBND */}
          <polygon
            points="124,40 316,40 256,136 64,136"
            fill="#DBEAFE"
            fillOpacity={0.75}
            stroke="#1D4ED8"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {/* Right angle marks at A and C */}
          {renderRightAngle(64, 40, 10, 10)}
          {renderRightAngle(316, 136, -10, -10)}
          {/* Dimension indicator AM = 5 cm */}
          <line x1="64" y1="24" x2="124" y2="24" stroke="#64748B" strokeWidth={1.3} strokeDasharray="3 2" />
          <text x="94" y="18" textAnchor="middle" className="text-[12px] font-semibold fill-slate-700">
            5 cm
          </text>
          {/* Dimension indicator AD = 8 cm */}
          <text x="34" y="92" textAnchor="middle" className="text-[12px] font-semibold fill-slate-700">
            8 cm
          </text>
          {/* Vertex dots */}
          <circle cx="124" cy="40" r="3" fill="#1D4ED8" />
          <circle cx="256" cy="136" r="3" fill="#1D4ED8" />
          {/* Vertex labels */}
          <text x="54" y="34" textAnchor="end" className="text-[14px] italic font-bold fill-slate-900">
            A
          </text>
          <text x="128" y="32" textAnchor="start" className="text-[14px] italic font-bold fill-blue-800">
            M
          </text>
          <text x="324" y="34" textAnchor="start" className="text-[14px] italic font-bold fill-slate-900">
            B
          </text>
          <text x="324" y="150" textAnchor="start" className="text-[14px] italic font-bold fill-slate-900">
            C
          </text>
          <text x="256" y="156" textAnchor="middle" className="text-[14px] italic font-bold fill-blue-800">
            N
          </text>
          <text x="54" y="150" textAnchor="end" className="text-[14px] italic font-bold fill-slate-900">
            D
          </text>
        </svg>
      );
      break;
    }

    case 'rect-obtuse-geif': {
      content = (
        <svg
          viewBox="0 0 320 176"
          width="310"
          height="170"
          className={SVG_BASE}
          role="img"
          aria-label="Hình chữ nhật GHFJ có điểm E trên cạnh GH, điểm I trên cạnh GJ, nối các đoạn thẳng EI, EF và IF"
        >
          <rect
            x="48"
            y="30"
            width="224"
            height="118"
            fill="#F8FAFC"
            stroke="#0F172A"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {/* Segments EI, EF, IF */}
          <line x1="48" y1="74" x2="198" y2="30" stroke="#0F172A" strokeWidth={2} />
          <line x1="48" y1="74" x2="272" y2="148" stroke="#0F172A" strokeWidth={2} />
          <line x1="198" y1="30" x2="272" y2="148" stroke="#0F172A" strokeWidth={2} />
          {/* Vertices */}
          <circle cx="48" cy="74" r="3" fill="#0F172A" />
          <circle cx="198" cy="30" r="3" fill="#0F172A" />
          <text x="42" y="24" textAnchor="end" className="text-[14px] italic font-bold fill-slate-900">G</text>
          <text x="198" y="21" textAnchor="middle" className="text-[14px] italic font-bold fill-slate-900">I</text>
          <text x="278" y="24" textAnchor="start" className="text-[14px] italic font-bold fill-slate-900">J</text>
          <text x="36" y="79" textAnchor="end" className="text-[14px] italic font-bold fill-slate-900">E</text>
          <text x="42" y="164" textAnchor="end" className="text-[14px] italic font-bold fill-slate-900">H</text>
          <text x="278" y="164" textAnchor="start" className="text-[14px] italic font-bold fill-slate-900">F</text>
        </svg>
      );
      break;
    }

    case 'paper-144-64': {
      content = (
        <svg
          viewBox="0 0 380 120"
          width="360"
          height="114"
          className={SVG_BASE}
          role="img"
          aria-label="Tờ giấy hình chữ nhật gồm mảnh hình chữ nhật diện tích 144 cm² bên trái và mảnh hình vuông diện tích 64 cm² bên phải"
        >
          {/* Left rectangle: 144 cm² */}
          <rect x="28" y="18" width="224" height="84" fill="#C6E0B4" stroke="#0F172A" strokeWidth={2} />
          <text x="140" y="67" textAnchor="middle" className="text-[20px] font-bold fill-slate-900">
            144 cm²
          </text>
          {/* Right square: 64 cm² */}
          <rect x="252" y="18" width="84" height="84" fill="#DDD6FE" stroke="#0F172A" strokeWidth={2} />
          <text x="294" y="67" textAnchor="middle" className="text-[20px] font-bold fill-slate-900">
            64 cm²
          </text>
        </svg>
      );
      break;
    }

    case 'bee-even-paths': {
      const renderFlower = (cx: number, cy: number, petalColor: string, centerColor: string, label: string) => (
        <g key={label} transform={`translate(${cx}, ${cy})`}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-11"
              rx="4.8"
              ry="7.5"
              fill={petalColor}
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="6" fill={centerColor} />
        </g>
      );
      content = (
        <svg
          viewBox="0 0 430 190"
          width="415"
          height="184"
          className={SVG_BASE}
          role="img"
          aria-label="Con ong đi theo các nhánh số: nhánh trên 13 407 552 tách ra 2 408 160 đến hoa vàng và 10 987 453 đến hoa cam; nhánh dưới 8 182 707 tách ra 4 813 470 đến hoa xanh và 666 224 đến hoa tím"
        >
          {/* Road paths */}
          <path d="M 68 95 L 182 56 L 348 28" fill="none" stroke="#DCFCE7" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 182 56 L 348 80" fill="none" stroke="#DCFCE7" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 68 95 L 182 134 L 348 118" fill="none" stroke="#DCFCE7" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 182 134 L 348 166" fill="none" stroke="#DCFCE7" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />

          {/* Road borders */}
          <path d="M 68 95 L 182 56 L 348 28" fill="none" stroke="#86EFAC" strokeWidth={1.5} strokeDasharray="4 4" />
          <path d="M 182 56 L 348 80" fill="none" stroke="#86EFAC" strokeWidth={1.5} strokeDasharray="4 4" />
          <path d="M 68 95 L 182 134 L 348 118" fill="none" stroke="#86EFAC" strokeWidth={1.5} strokeDasharray="4 4" />
          <path d="M 182 134 L 348 166" fill="none" stroke="#86EFAC" strokeWidth={1.5} strokeDasharray="4 4" />

          {/* Bee on the left */}
          <g transform="translate(46, 95)">
            <ellipse cx="-8" cy="-12" rx="10" ry="6" fill="#BAE6FD" stroke="#0284C7" strokeWidth={1.2} transform="rotate(-25 -8 -12)" />
            <ellipse cx="6" cy="-12" rx="10" ry="6" fill="#BAE6FD" stroke="#0284C7" strokeWidth={1.2} transform="rotate(25 6 -12)" />
            <ellipse cx="0" cy="2" rx="16" ry="11" fill="#FACC15" stroke="#1E293B" strokeWidth={1.6} />
            <line x1="-6" y1="-8" x2="-6" y2="12" stroke="#1E293B" strokeWidth={3.5} />
            <line x1="2" y1="-9" x2="2" y2="13" stroke="#1E293B" strokeWidth={3.5} />
            <circle cx="10" cy="0" r="2.2" fill="#0F172A" />
          </g>

          {/* Path number labels */}
          <text x="128" y="68" textAnchor="middle" transform="rotate(-17 128 68)" className="text-[12px] font-bold fill-slate-900 font-mono">
            13 407 552
          </text>
          <text x="128" y="128" textAnchor="middle" transform="rotate(18 128 128)" className="text-[12px] font-bold fill-slate-900 font-mono">
            8 182 707
          </text>
          <text x="266" y="42" textAnchor="middle" transform="rotate(-9 266 42)" className="text-[12px] font-bold fill-slate-900 font-mono">
            2 408 160
          </text>
          <text x="266" y="75" textAnchor="middle" transform="rotate(8 266 75)" className="text-[12px] font-bold fill-slate-900 font-mono">
            10 987 453
          </text>
          <text x="266" y="128" textAnchor="middle" transform="rotate(-6 266 128)" className="text-[12px] font-bold fill-slate-900 font-mono">
            4 813 470
          </text>
          <text x="266" y="159" textAnchor="middle" transform="rotate(11 266 159)" className="text-[12px] font-bold fill-slate-900 font-mono">
            666 224
          </text>

          {/* 4 colored flowers */}
          {renderFlower(374, 28, '#FACC15', '#D97706', 'yellow')}
          {renderFlower(374, 78, '#F97316', '#9A3412', 'orange')}
          {renderFlower(374, 122, '#3B82F6', '#FDE047', 'blue')}
          {renderFlower(374, 166, '#A855F7', '#FDE047', 'purple')}
        </svg>
      );
      break;
    }

    case 'cubes-right-view-7': {
      // Oblique cabinet projection cubes: 4 rows front (d=0) to back (d=3) with right-side heights 1, 2, 1, 3 -> 7 squares
      const s = 30;
      const dx = 14;
      const dy = 11;
      const baseX = 56;
      const baseY = 142;

      const cubes: Array<[number, number, number]> = [
        // Back row d=3 (height 3 at c=2)
        [2, 3, 0],
        [2, 3, 1],
        [2, 3, 2],
        // Row d=2 (height 1)
        [0, 2, 0],
        [1, 2, 0],
        [2, 2, 0],
        // Row d=1 (height 2 at c=0, height 1 at c=1,2)
        [0, 1, 0],
        [0, 1, 1],
        [1, 1, 0],
        [2, 1, 0],
        // Front row d=0 (height 1 at c=0)
        [0, 0, 0],
      ];

      // Painter's sort: back to front (d desc), left to right (c asc), bottom to top (z asc)
      const sorted = [...cubes].sort((a, b) => b[1] - a[1] || a[0] - b[0] || a[2] - b[2]);

      content = (
        <svg
          viewBox="0 0 330 190"
          width="320"
          height="184"
          className={SVG_BASE}
          role="img"
          aria-label="Các khối lập phương màu xanh lá xếp chồng lên nhau với mũi tên nhìn từ phía bên phải"
        >
          {sorted.map(([c, d, z], idx) => {
            const x = baseX + c * s + d * dx;
            const y = baseY - z * s - d * dy;
            return (
              <g key={idx} stroke="#0F172A" strokeWidth={1.4} strokeLinejoin="round">
                {/* Front face */}
                <rect x={x} y={y} width={s} height={s} fill="#C5E0B4" />
                {/* Top face */}
                <polygon
                  points={`${x},${y} ${x + dx},${y - dy} ${x + s + dx},${y - dy} ${x + s},${y}`}
                  fill="#DCFCE7"
                />
                {/* Right face */}
                <polygon
                  points={`${x + s},${y} ${x + s + dx},${y - dy} ${x + s + dx},${y + s - dy} ${x + s},${y + s}`}
                  fill="#86EFAC"
                />
              </g>
            );
          })}

          {/* Viewing arrow from the right */}
          <g transform="translate(238, 92)">
            <polygon
              points="0,14 18,0 18,8 46,8 46,20 18,20 18,28"
              fill="#CBD5E1"
              stroke="#1E293B"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
          </g>
        </svg>
      );
      break;
    }

    case 'squares-lan-van-8': {
      const sz = 24;
      content = (
        <svg
          viewBox="0 0 390 104"
          width="380"
          height="100"
          className={SVG_BASE}
          role="img"
          aria-label="Hình Lan xếp gồm 1 hàng 8 ô vuông nhỏ, hình Vân xếp gồm 2 hàng mỗi hàng 4 ô vuông nhỏ"
        >
          {/* Lan: 1 x 8 */}
          <g transform="translate(18, 28)">
            {Array.from({ length: 8 }).map((_, i) => (
              <rect
                key={i}
                x={i * sz}
                y={0}
                width={sz}
                height={sz}
                fill="#E2F0D9"
                stroke="#0F172A"
                strokeWidth={1.6}
              />
            ))}
            <text x={4 * sz} y={sz + 24} textAnchor="middle" className="text-[14px] font-bold fill-slate-900">
              Lan
            </text>
          </g>

          {/* Vân: 2 x 4 */}
          <g transform="translate(260, 16)">
            {[0, 1].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={c * sz}
                  y={r * sz}
                  width={sz}
                  height={sz}
                  fill="#E2F0D9"
                  stroke="#0F172A"
                  strokeWidth={1.6}
                />
              ))
            )}
            <text x={2 * sz} y={2 * sz + 22} textAnchor="middle" className="text-[14px] font-bold fill-slate-900">
              Vân
            </text>
          </g>
        </svg>
      );
      break;
    }

    case 'square-diamond-eq': {
      const greenSq = (x: number, y: number, key: string) => (
        <rect key={key} x={x} y={y} width={22} height={22} rx={2} fill="#3F7E3D" />
      );
      const blueDia = (cx: number, cy: number, key: string) => (
        <polygon
          key={key}
          points={`${cx},${cy - 13} ${cx + 12},${cy} ${cx},${cy + 13} ${cx - 12},${cy}`}
          fill="#5B89C7"
        />
      );
      content = (
        <svg
          viewBox="0 0 380 140"
          width="360"
          height="134"
          className={SVG_BASE}
          role="img"
          aria-label="2 hình vuông xanh cộng 1 hình thoi xanh dương bằng 20; 3 hình vuông xanh cộng 2 hình thoi xanh dương bằng 34; hỏi 1 hình thoi xanh dương bằng bao nhiêu"
        >
          {/* Row 1: ■ + ■ + ◆ = 20 */}
          {greenSq(34, 14, 'r1s1')}
          <text x="69" y="32" textAnchor="middle" className="text-[20px] font-bold fill-slate-700">+</text>
          {greenSq(82, 14, 'r1s2')}
          <text x="117" y="32" textAnchor="middle" className="text-[20px] font-bold fill-slate-700">+</text>
          {blueDia(142, 25, 'r1d1')}
          <text x="172" y="32" textAnchor="middle" className="text-[20px] font-bold fill-slate-700">=</text>
          <text x="206" y="32" textAnchor="middle" className="text-[20px] font-bold fill-slate-800 font-mono">20</text>

          {/* Row 2: ■ + ■ + ■ + ◆ + ◆ = 34 */}
          {greenSq(34, 54, 'r2s1')}
          <text x="69" y="72" textAnchor="middle" className="text-[20px] font-bold fill-slate-700">+</text>
          {greenSq(82, 54, 'r2s2')}
          <text x="117" y="72" textAnchor="middle" className="text-[20px] font-bold fill-slate-700">+</text>
          {greenSq(130, 54, 'r2s3')}
          <text x="165" y="72" textAnchor="middle" className="text-[20px] font-bold fill-slate-700">+</text>
          {blueDia(190, 65, 'r2d1')}
          <text x="216" y="72" textAnchor="middle" className="text-[20px] font-bold fill-slate-700">+</text>
          {blueDia(242, 65, 'r2d2')}
          <text x="272" y="72" textAnchor="middle" className="text-[20px] font-bold fill-slate-700">=</text>
          <text x="306" y="72" textAnchor="middle" className="text-[20px] font-bold fill-slate-800 font-mono">34</text>

          {/* Divider */}
          <line x1="28" y1="90" x2="346" y2="90" stroke="#94A3B8" strokeWidth={1.6} />

          {/* Row 3: ◆ = ? */}
          {blueDia(152, 114, 'r3d1')}
          <text x="182" y="121" textAnchor="middle" className="text-[20px] font-bold fill-slate-700">=</text>
          <text x="208" y="121" textAnchor="middle" className="text-[22px] font-extrabold fill-blue-700">?</text>
        </svg>
      );
      break;
    }

    case 'mango-basket': {
      content = (
        <svg
          viewBox="0 0 260 144"
          width="245"
          height="136"
          className={SVG_BASE}
          role="img"
          aria-label="Một chiếc giỏ mây chỉ đựng các quả xoài màu vàng"
        >
          {/* Back rim of basket */}
          <ellipse cx="130" cy="76" rx="82" ry="18" fill="#B45309" stroke="#78350F" strokeWidth={2} />
          {/* 5 Yellow mangoes */}
          <g stroke="#92400E" strokeWidth={1.6}>
            {/* Mango 1 (back left) */}
            <path d="M 76 76 C 72 44, 96 26, 108 42 C 118 54, 110 78, 92 84 Z" fill="#FDE047" />
            {/* Mango 2 (back right) */}
            <path d="M 134 74 C 132 42, 160 22, 174 40 C 184 54, 172 78, 152 84 Z" fill="#FACC15" />
            <line x1="158" y1="28" x2="152" y2="16" stroke="#78350F" strokeWidth={2.5} strokeLinecap="round" />
            {/* Mango 3 (front left) */}
            <path d="M 60 80 C 56 54, 82 40, 102 58 C 116 70, 108 90, 82 90 Z" fill="#FACC15" />
            {/* Mango 4 (front center) */}
            <path d="M 100 84 C 96 54, 122 38, 142 54 C 156 66, 146 90, 120 92 Z" fill="#FDE047" />
            {/* Mango 5 (front right) */}
            <path d="M 136 86 C 142 62, 174 44, 196 58 C 206 68, 194 90, 162 92 Z" fill="#EAB308" />
          </g>
          {/* Basket body */}
          <path
            d="M 48 76 L 62 124 Q 130 140 198 124 L 212 76 Q 130 96 48 76 Z"
            fill="#D97706"
            stroke="#78350F"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {/* Woven texture lines */}
          <path d="M 55 96 Q 130 114 205 96" fill="none" stroke="#92400E" strokeWidth={1.4} />
          <path d="M 59 112 Q 130 128 201 112" fill="none" stroke="#92400E" strokeWidth={1.4} />
          {[80, 105, 130, 155, 180].map((vx) => (
            <line key={vx} x1={vx} y1="84" x2={vx} y2="128" stroke="#92400E" strokeWidth={1.2} />
          ))}
        </svg>
      );
      break;
    }

    case 'toy-ball-car-price': {
      content = (
        <svg
          viewBox="0 0 340 132"
          width="325"
          height="126"
          className={SVG_BASE}
          role="img"
          aria-label="Quả bóng giá 18 000 đồng và chiếc ô tô đồ chơi giá 25 000 đồng"
        >
          {/* Beach ball */}
          <g transform="translate(88, 48)">
            <circle cx="0" cy="0" r="34" fill="#FACC15" stroke="#1E293B" strokeWidth={2} />
            <path d="M 0 -34 A 34 34 0 0 1 34 0 L 0 0 Z" fill="#3B82F6" stroke="#1E293B" strokeWidth={1.4} />
            <path d="M -34 0 A 34 34 0 0 1 0 -34 L 0 0 Z" fill="#EF4444" stroke="#1E293B" strokeWidth={1.4} />
            <path d="M 0 0 L 34 0 A 34 34 0 0 1 0 34 Z" fill="#22C55E" stroke="#1E293B" strokeWidth={1.4} />
            <circle cx="0" cy="0" r="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth={1.5} />
          </g>
          <rect x="28" y="92" width="120" height="28" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth={1.6} />
          <text x="88" y="111" textAnchor="middle" className="text-[14px] font-bold fill-slate-900">
            18 000 đồng
          </text>

          {/* Red toy car */}
          <g transform="translate(242, 54)">
            {/* Car roof */}
            <path d="M -30 -2 L -18 -26 L 18 -26 L 34 -2 Z" fill="#DC2626" stroke="#1E293B" strokeWidth={2} strokeLinejoin="round" />
            {/* Windows */}
            <polygon points="-22,-4 -13,-21 -2,-21 -2,-4" fill="#BAE6FD" stroke="#1E293B" strokeWidth={1.3} />
            <polygon points="3,-4 3,-21 15,-21 25,-4" fill="#BAE6FD" stroke="#1E293B" strokeWidth={1.3} />
            {/* Car body */}
            <rect x="-46" y="-2" width="92" height="24" rx="8" fill="#EF4444" stroke="#1E293B" strokeWidth={2} />
            {/* Headlight */}
            <circle cx="-41" cy="8" r="4" fill="#FDE047" stroke="#1E293B" strokeWidth={1.2} />
            {/* Wheels */}
            <circle cx="-24" cy="22" r="11" fill="#1E293B" />
            <circle cx="-24" cy="22" r="5" fill="#FACC15" />
            <circle cx="24" cy="22" r="11" fill="#1E293B" />
            <circle cx="24" cy="22" r="5" fill="#FACC15" />
          </g>
          <rect x="182" y="92" width="120" height="28" rx="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.6} />
          <text x="242" y="111" textAnchor="middle" className="text-[14px] font-bold fill-slate-900">
            25 000 đồng
          </text>
        </svg>
      );
      break;
    }

    case 'four-clocks-straight-angle': {
      const hoursList = diagram.variant === 'm2' ? [6, 8, 2, 9] : [2, 6, 8, 9];
      const labels = ['A', 'B', 'C', 'D'];
      const centers = [60, 173, 286, 400];
      const cy = 54;
      const r = 44;

      content = (
        <svg
          viewBox="0 0 460 130"
          width="450"
          height="128"
          className={SVG_BASE}
          role="img"
          aria-label={`Bốn đồng hồ A, B, C, D chỉ lần lượt ${hoursList.map((h) => `${h} giờ`).join(', ')}`}
        >
          {hoursList.map((hour, idx) => {
            const cx = centers[idx];
            const hourAngleRad = ((hour * 30 - 90) * Math.PI) / 180;
            const hx = cx + Math.cos(hourAngleRad) * 20;
            const hy = cy + Math.sin(hourAngleRad) * 20;
            return (
              <g key={labels[idx]}>
                <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#334155" strokeWidth={2.4} />
                <circle cx={cx} cy={cy} r={r - 3} fill="none" stroke="#E2E8F0" strokeWidth={1} />
                {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, nIdx) => {
                  const rad = ((nIdx * 30 - 90) * Math.PI) / 180;
                  const tx = cx + Math.cos(rad) * 33;
                  const ty = cy + Math.sin(rad) * 33 + 3.5;
                  return (
                    <text
                      key={num}
                      x={tx}
                      y={ty}
                      textAnchor="middle"
                      className="text-[10px] font-semibold fill-slate-700"
                    >
                      {num}
                    </text>
                  );
                })}
                {/* Minute hand pointing at 12 */}
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx}
                  y2={cy - 26}
                  stroke="#334155"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
                {/* Hour hand */}
                <line
                  x1={cx}
                  y1={cy}
                  x2={hx}
                  y2={hy}
                  stroke="#991B1B"
                  strokeWidth={3.8}
                  strokeLinecap="round"
                />
                <circle cx={cx} cy={cy} r={3.2} fill="#1E293B" />
                <text
                  x={cx}
                  y={120}
                  textAnchor="middle"
                  className="text-[16px] font-extrabold fill-slate-900"
                >
                  {labels[idx]}
                </text>
              </g>
            );
          })}
        </svg>
      );
      break;
    }

    case 'fourteen-cups-row': {
      content = (
        <svg
          viewBox="0 0 462 64"
          width="454"
          height="62"
          className={SVG_BASE}
          role="img"
          aria-label="14 chiếc cốc đặt ngửa thành một hàng ngang từ trái sang phải"
        >
          {Array.from({ length: 14 }).map((_, i) => {
            const x = 10 + i * 32;
            return (
              <g key={i} transform={`translate(${x}, 10)`}>
                <path
                  d="M 1 6 L 5 40 Q 13 44 21 40 L 25 6 Z"
                  fill="#F0F9FF"
                  stroke="#475569"
                  strokeWidth={1.4}
                  strokeLinejoin="round"
                />
                <ellipse
                  cx="13"
                  cy="6"
                  rx="12"
                  ry="3.6"
                  fill="#E0F2FE"
                  stroke="#475569"
                  strokeWidth={1.4}
                />
                <line x1="6" y1="14" x2="8" y2="34" stroke="#BAE6FD" strokeWidth={1.5} strokeLinecap="round" />
              </g>
            );
          })}
        </svg>
      );
      break;
    }

    case 'cubes-left-view-6': {
      const s = 28;
      const dx = 14;
      const dy = 11;
      const baseX = 114;
      const baseY = 142;

      // 3 depth rows front (d=0) to back (d=2): max heights from left view are 2, 1, 3 -> 2 + 1 + 3 = 6 squares
      const cubes: Array<[number, number, number]> = [
        // Back row d=2: height 3 at c=2, height 1 at c=1
        [1, 2, 0],
        [2, 2, 0],
        [2, 2, 1],
        [2, 2, 2],
        // Middle row d=1: all height 1 (max height = 1)
        [0, 1, 0],
        [1, 1, 0],
        [2, 1, 0],
        [3, 1, 0],
        // Front row d=0: height 2 at c=0, height 1 at c=1,2 (max height = 2)
        [0, 0, 0],
        [0, 0, 1],
        [1, 0, 0],
        [2, 0, 0],
      ];

      const sorted = [...cubes].sort((a, b) => b[1] - a[1] || a[0] - b[0] || a[2] - b[2]);

      content = (
        <svg
          viewBox="0 0 320 186"
          width="310"
          height="180"
          className={SVG_BASE}
          role="img"
          aria-label="Các khối lập phương màu xanh lá xếp chồng lên nhau với mũi tên nhìn từ phía bên trái"
        >
          {/* Viewing arrow from the left */}
          <g transform="translate(24, 98)">
            <polygon
              points="0,8 28,8 28,0 46,14 28,28 28,20 0,20"
              fill="#CBD5E1"
              stroke="#1E293B"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
          </g>

          {sorted.map(([c, d, z], idx) => {
            const x = baseX + c * s + d * dx;
            const y = baseY - z * s - d * dy;
            return (
              <g key={idx} stroke="#0F172A" strokeWidth={1.4} strokeLinejoin="round">
                <rect x={x} y={y} width={s} height={s} fill="#C5E0B4" />
                <polygon
                  points={`${x},${y} ${x + dx},${y - dy} ${x + s + dx},${y - dy} ${x + s},${y}`}
                  fill="#DCFCE7"
                />
                <polygon
                  points={`${x + s},${y} ${x + s + dx},${y - dy} ${x + s + dx},${y + s - dy} ${x + s},${y + s}`}
                  fill="#86EFAC"
                />
              </g>
            );
          })}
        </svg>
      );
      break;
    }

    case 'pencil-cup-3-colors': {
      content = (
        <svg
          viewBox="0 0 210 156"
          width="200"
          height="150"
          className={SVG_BASE}
          role="img"
          aria-label="Hộp đựng 3 chiếc bút chì màu đỏ, xanh lá và vàng, không có bút màu hồng"
        >
          {/* Cup back rim */}
          <ellipse cx="105" cy="72" rx="40" ry="9" fill="#CBD5E1" stroke="#64748B" strokeWidth={1.5} />

          {/* Red pencil (left tilted) */}
          <g transform="translate(86, 76) rotate(-17)">
            <rect x="-5.5" y="-50" width="11" height="58" rx="1.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth={1.3} />
            <polygon points="-5.5,-50 5.5,-50 0,-66" fill="#FDE68A" stroke="#78350F" strokeWidth={1.2} />
            <polygon points="-2,-60 2,-60 0,-66" fill="#B91C1C" />
          </g>

          {/* Green pencil (center upright) */}
          <g transform="translate(105, 74)">
            <rect x="-5.5" y="-52" width="11" height="60" rx="1.5" fill="#16A34A" stroke="#14532D" strokeWidth={1.3} />
            <polygon points="-5.5,-52 5.5,-52 0,-68" fill="#FDE68A" stroke="#78350F" strokeWidth={1.2} />
            <polygon points="-2,-62 2,-62 0,-68" fill="#15803D" />
          </g>

          {/* Yellow pencil (right tilted) */}
          <g transform="translate(124, 76) rotate(17)">
            <rect x="-5.5" y="-50" width="11" height="58" rx="1.5" fill="#FACC15" stroke="#A16207" strokeWidth={1.3} />
            <polygon points="-5.5,-50 5.5,-50 0,-66" fill="#FEF3C7" stroke="#78350F" strokeWidth={1.2} />
            <polygon points="-2,-60 2,-60 0,-66" fill="#CA8A04" />
          </g>

          {/* Front translucent/pastel cup body */}
          <path
            d="M 65 72 L 71 136 Q 105 148 139 136 L 145 72 Q 105 83 65 72 Z"
            fill="#FEF9C3"
            fillOpacity={0.94}
            stroke="#94A3B8"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* Cute bear face emblem on cup */}
          <circle cx="96" cy="98" r="5" fill="#D97706" />
          <circle cx="114" cy="98" r="5" fill="#D97706" />
          <circle cx="105" cy="107" r="11" fill="#F59E0B" />
          <circle cx="101" cy="105" r="1.5" fill="#1E293B" />
          <circle cx="109" cy="105" r="1.5" fill="#1E293B" />
          <ellipse cx="105" cy="110" rx="4" ry="3" fill="#FEF3C7" />
          <circle cx="105" cy="109" r="1.4" fill="#1E293B" />
        </svg>
      );
      break;
    }

    case 'rect-abnm-mncd': {
      content = (
        <svg
          viewBox="0 0 320 156"
          width="308"
          height="150"
          className={SVG_BASE}
          role="img"
          aria-label="Hình chữ nhật ABCD có đoạn thẳng MN chia đôi thành hai hình chữ nhật ABNM và MNCD"
        >
          <rect
            x="56"
            y="26"
            width="208"
            height="104"
            fill="#F8FAFC"
            stroke="#0F172A"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <line x1="56" y1="78" x2="264" y2="78" stroke="#0F172A" strokeWidth={2} />
          <text x="46" y="24" textAnchor="end" className="text-[14px] font-bold fill-slate-900">A</text>
          <text x="274" y="24" textAnchor="start" className="text-[14px] font-bold fill-slate-900">B</text>
          <text x="44" y="83" textAnchor="end" className="text-[14px] font-bold fill-slate-900">M</text>
          <text x="276" y="83" textAnchor="start" className="text-[14px] font-bold fill-slate-900">N</text>
          <text x="46" y="142" textAnchor="end" className="text-[14px] font-bold fill-slate-900">D</text>
          <text x="274" y="142" textAnchor="start" className="text-[14px] font-bold fill-slate-900">C</text>
        </svg>
      );
      break;
    }

    case 'squares-hai-ha-12': {
      const sz = 24;
      content = (
        <svg
          viewBox="0 0 390 124"
          width="380"
          height="120"
          className={SVG_BASE}
          role="img"
          aria-label="Hình Hải xếp gồm 2 hàng 6 cột gồm 12 ô vuông nhỏ; hình Hà xếp gồm 3 hàng 4 cột gồm 12 ô vuông nhỏ"
        >
          {/* Hải: 2 x 6 */}
          <g transform="translate(24, 34)">
            {[0, 1].map((r) =>
              [0, 1, 2, 3, 4, 5].map((c) => (
                <rect
                  key={`hai-${r}-${c}`}
                  x={c * sz}
                  y={r * sz}
                  width={sz}
                  height={sz}
                  fill="#E2F0D9"
                  stroke="#0F172A"
                  strokeWidth={1.6}
                />
              ))
            )}
            <text x={3 * sz} y={2 * sz + 24} textAnchor="middle" className="text-[14px] font-bold fill-slate-900">
              Hải
            </text>
          </g>

          {/* Hà: 3 x 4 */}
          <g transform="translate(244, 16)">
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`ha-${r}-${c}`}
                  x={c * sz}
                  y={r * sz}
                  width={sz}
                  height={sz}
                  fill="#E2F0D9"
                  stroke="#0F172A"
                  strokeWidth={1.6}
                />
              ))
            )}
            <text x={2 * sz} y={3 * sz + 22} textAnchor="middle" className="text-[14px] font-bold fill-slate-900">
              Hà
            </text>
          </g>
        </svg>
      );
      break;
    }

    case 'rabbit-even-paths': {
      content = (
        <svg
          viewBox="0 0 440 198"
          width="425"
          height="192"
          className={SVG_BASE}
          role="img"
          aria-label="Bạn thỏ đi theo các nhánh số: nhánh trên 24 517 362 tách ra 18 630 244 đến cà rốt và 11 285 137 đến lá cây; nhánh dưới 8 246 820 tách ra 4 375 916 đến bắp ngô và 742 368 đến bí ngô"
        >
          {/* Road paths */}
          <path d="M 74 98 L 188 58 L 354 30" fill="none" stroke="#DCFCE7" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 188 58 L 354 80" fill="none" stroke="#DCFCE7" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 74 98 L 188 138 L 354 124" fill="none" stroke="#DCFCE7" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 188 138 L 354 170" fill="none" stroke="#DCFCE7" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />

          {/* Road borders */}
          <path d="M 74 98 L 188 58 L 354 30" fill="none" stroke="#86EFAC" strokeWidth={1.5} strokeDasharray="4 4" />
          <path d="M 188 58 L 354 80" fill="none" stroke="#86EFAC" strokeWidth={1.5} strokeDasharray="4 4" />
          <path d="M 74 98 L 188 138 L 354 124" fill="none" stroke="#86EFAC" strokeWidth={1.5} strokeDasharray="4 4" />
          <path d="M 188 138 L 354 170" fill="none" stroke="#86EFAC" strokeWidth={1.5} strokeDasharray="4 4" />

          {/* Cute white rabbit on left */}
          <g transform="translate(46, 102)">
            <ellipse cx="-7" cy="-26" rx="5.5" ry="16" fill="#FFFFFF" stroke="#64748B" strokeWidth={1.5} transform="rotate(-10 -7 -26)" />
            <ellipse cx="7" cy="-26" rx="5.5" ry="16" fill="#FFFFFF" stroke="#64748B" strokeWidth={1.5} transform="rotate(10 7 -26)" />
            <ellipse cx="-7" cy="-25" rx="2.6" ry="10" fill="#FBCFE8" transform="rotate(-10 -7 -25)" />
            <ellipse cx="7" cy="-25" rx="2.6" ry="10" fill="#FBCFE8" transform="rotate(10 7 -25)" />
            <ellipse cx="0" cy="14" rx="17" ry="15" fill="#FFFFFF" stroke="#64748B" strokeWidth={1.5} />
            <circle cx="0" cy="-4" r="14" fill="#FFFFFF" stroke="#64748B" strokeWidth={1.5} />
            <circle cx="-5" cy="-6" r="2" fill="#1E293B" />
            <circle cx="5" cy="-6" r="2" fill="#1E293B" />
            <circle cx="-9" cy="-1" r="2.6" fill="#FBCFE8" />
            <circle cx="9" cy="-1" r="2.6" fill="#FBCFE8" />
            <polygon points="-2.5,-2 2.5,-2 0,1" fill="#F43F5E" />
          </g>

          {/* Path number labels */}
          <text x="132" y="70" textAnchor="middle" transform="rotate(-17 132 70)" className="text-[12px] font-bold fill-slate-900 font-mono">
            24 517 362
          </text>
          <text x="132" y="131" textAnchor="middle" transform="rotate(18 132 131)" className="text-[12px] font-bold fill-slate-900 font-mono">
            8 246 820
          </text>
          <text x="272" y="44" textAnchor="middle" transform="rotate(-9 272 44)" className="text-[12px] font-bold fill-slate-900 font-mono">
            18 630 244
          </text>
          <text x="272" y="75" textAnchor="middle" transform="rotate(7 272 75)" className="text-[12px] font-bold fill-slate-900 font-mono">
            11 285 137
          </text>
          <text x="272" y="134" textAnchor="middle" transform="rotate(-5 272 134)" className="text-[12px] font-bold fill-slate-900 font-mono">
            4 375 916
          </text>
          <text x="272" y="164" textAnchor="middle" transform="rotate(11 272 164)" className="text-[12px] font-bold fill-slate-900 font-mono">
            742 368
          </text>

          {/* 1. Carrot (top) */}
          <g transform="translate(384, 30) rotate(-32)">
            <path d="M -18 0 L 12 -8 Q 16 0 12 8 Z" fill="#F97316" stroke="#C2410C" strokeWidth={1.4} />
            <path d="M 13 0 L 23 -6 M 13 0 L 24 0 M 13 0 L 22 6" stroke="#16A34A" strokeWidth={2.4} strokeLinecap="round" />
          </g>

          {/* 2. Green Leaf */}
          <g transform="translate(384, 80)">
            <path d="M -16 6 C -14 -12, 10 -16, 18 -6 C 14 12, -6 14, -16 6 Z" fill="#65A30D" stroke="#3F6212" strokeWidth={1.5} />
            <path d="M -16 6 L 14 -5" stroke="#ECFCCB" strokeWidth={1.4} />
          </g>

          {/* 3. Corn cob */}
          <g transform="translate(384, 124) rotate(-28)">
            <ellipse cx="0" cy="0" rx="16" ry="8" fill="#FACC15" stroke="#CA8A04" strokeWidth={1.4} />
            <path d="M -14 4 Q -4 14 10 8 Q -2 6 -14 4 Z" fill="#22C55E" stroke="#15803D" strokeWidth={1.2} />
            <path d="M -14 -4 Q -4 -14 10 -8 Q -2 -6 -14 -4 Z" fill="#4ADE80" stroke="#15803D" strokeWidth={1.2} />
          </g>

          {/* 4. Orange Pumpkin */}
          <g transform="translate(384, 170)">
            <ellipse cx="-8" cy="2" rx="10" ry="13" fill="#EA580C" stroke="#9A3412" strokeWidth={1.3} />
            <ellipse cx="8" cy="2" rx="10" ry="13" fill="#EA580C" stroke="#9A3412" strokeWidth={1.3} />
            <ellipse cx="0" cy="2" rx="9" ry="14" fill="#F97316" stroke="#9A3412" strokeWidth={1.3} />
            <path d="M 0 -12 Q 2 -18 6 -17" fill="none" stroke="#15803D" strokeWidth={2.5} strokeLinecap="round" />
          </g>
        </svg>
      );
      break;
    }

    case 'paper-60-25': {
      content = (
        <svg
          viewBox="0 0 380 120"
          width="360"
          height="114"
          className={SVG_BASE}
          role="img"
          aria-label="Tờ giấy hình chữ nhật gồm mảnh hình chữ nhật diện tích 60 cm² bên trái và mảnh hình vuông diện tích 25 cm² bên phải"
        >
          {/* Left rectangle: 60 cm² */}
          <rect x="28" y="18" width="212" height="84" fill="#C6E0B4" stroke="#0F172A" strokeWidth={2} />
          <text x="134" y="67" textAnchor="middle" className="text-[20px] font-bold fill-slate-900">
            60 cm²
          </text>
          {/* Right square: 25 cm² */}
          <rect x="240" y="18" width="84" height="84" fill="#DDD6FE" stroke="#0F172A" strokeWidth={2} />
          <text x="282" y="67" textAnchor="middle" className="text-[20px] font-bold fill-slate-900">
            25 cm²
          </text>
        </svg>
      );
      break;
    }

    default:
      return null;
  }

  return (
    <figure className="my-3 flex flex-col items-center justify-center rounded-xl bg-white border border-slate-200 px-3 py-4">
      {content}
      {diagram.caption && (
        <figcaption className="mt-2 text-xs text-slate-500 text-center">
          {diagram.caption}
        </figcaption>
      )}
    </figure>
  );
};
