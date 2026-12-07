import { getTemplatePedagogy } from './SimulationPedagogyData';
import { SIMULATION_TEMPLATES } from './SimulationRegistry';
import { SimulationRecord } from './types';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function slugifyVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'toan-lop-4';
}

/**
 * Generates a complete, single-file, zero-CDN offline HTML5 interactive simulation
 * strictly following the STEM HTML Simulation Skill (3_template.html architecture):
 * - <!DOCTYPE html>, lang="vi", UTF-8, viewport, zero external CDN/libs
 * - Exact CSS variables & 2-column responsive grid (.app, .stage, .side, .readout, table)
 * - IIFE + "use strict", fmt() returning "–" on non-finite values (zero NaN/Infinity)
 * - ResizeObserver reading clientWidth/clientHeight (never writing style.height)
 * - devicePixelRatio Canvas scaling + early return when W===0 || H===0
 * - Interactive sliders + exact controls + Data Recording Table + CSV export + Pedagogical Tabs
 */
export function buildStandaloneSimulationHtml(record: SimulationRecord): string {
  const meta = SIMULATION_TEMPLATES[record.templateId];
  const pedagogy = getTemplatePedagogy(record.templateId);
  const title = escapeHtml(record.title || meta?.title || 'Mô phỏng Toán Lớp 4');
  const safeJsonConfig = JSON.stringify({
    templateId: record.templateId,
    title: record.title,
    parameters: record.parameters,
    tableColumns: pedagogy.tableColumns,
  }).replace(/<\/script/gi, '<\\/script');

  const objectivesHtml = pedagogy.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join('');
  const stepsHtml = pedagogy.labSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('');
  const questionsHtml = pedagogy.discoveryQuestions
    .map(
      (q, i) => `
      <div class="q-item">
        <p><strong>Câu ${i + 1}:</strong> ${escapeHtml(q.question)}</p>
        <button type="button" class="secondary q-btn" data-hint="hint-${i}">Xem gợi ý</button>
        <p id="hint-${i}" class="hint-box" hidden>${escapeHtml(q.hint)}</p>
      </div>`
    )
    .join('');
  const assumptionsHtml = pedagogy.assumptions.map((a) => `<li>${escapeHtml(a)}</li>`).join('');
  const colsHtml = pedagogy.tableColumns.map((c) => `<th>${escapeHtml(c)}</th>`).join('');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} – Mô phỏng Toán Lớp 4</title>
<style>
:root{--bg:#f4f6fb;--panel:#fff;--ink:#1d2433;--muted:#5b6478;--accent:#2563eb;--accent2:#e11d48;--line:#dde3ee;--ok:#059669;--radius:14px}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Segoe UI",Roboto,"Noto Sans",Arial,sans-serif;background:var(--bg);color:var(--ink);line-height:1.5}
header{padding:14px 20px;background:var(--panel);border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;gap:6px 16px;align-items:baseline;justify-content:space-between}
header h1{font-size:1.2rem;font-weight:800}
header .tag{font-size:.85rem;color:var(--muted)}
.app{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;padding:16px;max-width:1380px;margin:auto}
.card{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:14px}
.stage{position:relative;height:min(72vh,580px);min-height:380px;padding:0;overflow:hidden}
.stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:var(--radius);background:#fbfcff;touch-action:none}
.side{display:flex;flex-direction:column;gap:12px}
.ctrl{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;margin-bottom:10px}
.ctrl label{font-size:.88rem;font-weight:600}
.ctrl output{font-variant-numeric:tabular-nums;font-weight:700;color:var(--accent)}
.ctrl input[type=range]{grid-column:1/-1;width:100%;accent-color:var(--accent)}
.btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
button{border:0;border-radius:10px;padding:8px 13px;font:inherit;font-size:.86rem;font-weight:700;cursor:pointer;background:var(--accent);color:#fff}
button.secondary{background:#e7ecf6;color:var(--ink)}
button:focus-visible,input:focus-visible{outline:3px solid #93c5fd;outline-offset:2px}
.readout{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.readout div{background:#f1f5ff;border-radius:10px;padding:8px 10px}
.readout small{display:block;color:var(--muted);font-size:.76rem}
.readout b{font-variant-numeric:tabular-nums;font-size:.95rem}
h2{font-size:.96rem;margin-bottom:8px;font-weight:800}
table{width:100%;border-collapse:collapse;font-size:.82rem;margin-top:8px}
th,td{border:1px solid var(--line);padding:5px 6px;text-align:center;font-variant-numeric:tabular-nums}
th{background:#f8fafc}
.tabs{max-width:1380px;margin:0 auto 20px;padding:0 16px}
.tab-bar{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.tab-bar button[aria-selected="true"]{background:var(--ink);color:#fff}
.tab-panel ul,.tab-panel ol{padding-left:20px;display:grid;gap:6px;font-size:.9rem}
.q-item{padding:10px 0;border-bottom:1px solid var(--line)}
.q-item:last-child{border-bottom:0}
.q-btn{margin-top:6px;padding:5px 10px;font-size:.8rem}
.hint-box{margin-top:6px;padding:8px 10px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;color:#065f46;font-size:.86rem}
footer{text-align:center;font-size:.8rem;color:var(--muted);padding:12px 16px 24px}
@media (max-width:900px){.app{grid-template-columns:1fr}.stage{height:58vh;min-height:320px}}
</style>
</head>
<body>
<header>
  <h1>${title}</h1>
  <span class="tag">Toán Lớp 4 · GDPT 2018 · Thí nghiệm ảo offline</span>
</header>

<main class="app">
  <section class="card stage" id="stage">
    <canvas id="cv" aria-label="Khu vực mô phỏng tương tác ${title}"></canvas>
  </section>

  <aside class="side">
    <div class="card">
      <h2>Điều khiển thí nghiệm</h2>
      <div class="ctrl"><label id="lblA" for="inA">Thông số A</label><output id="outA">–</output>
        <input type="range" id="inA" min="1" max="100" step="1" value="50"></div>
      <div class="ctrl"><label id="lblB" for="inB">Thông số B</label><output id="outB">–</output>
        <input type="range" id="inB" min="1" max="100" step="1" value="20"></div>
      <div class="btns">
        <button type="button" id="btnRun">▶ Chạy minh họa</button>
        <button type="button" id="btnReset" class="secondary">↺ Đặt lại</button>
        <button type="button" id="btnRec" class="secondary">＋ Ghi số liệu</button>
      </div>
    </div>

    <div class="card">
      <h2>Số đo đồng bộ</h2>
      <div class="readout">
        <div><small id="m1L">Đại lượng 1</small><b id="m1V">–</b></div>
        <div><small id="m2L">Đại lượng 2</small><b id="m2V">–</b></div>
        <div><small id="m3L">Đại lượng 3</small><b id="m3V">–</b></div>
        <div><small id="m4L">Đại lượng 4</small><b id="m4V">–</b></div>
      </div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <h2 style="margin:0">Bảng ghi số liệu</h2>
        <button type="button" id="btnCsv" class="secondary" style="padding:5px 10px;font-size:.78rem">⬇ Xuất CSV</button>
      </div>
      <table>
        <thead><tr>${colsHtml}</tr></thead>
        <tbody id="tb"></tbody>
      </table>
    </div>
  </aside>
</main>

<section class="tabs">
  <div class="card">
    <div class="tab-bar" role="tablist">
      <button type="button" role="tab" aria-selected="true" data-tab="panel-goal">Mục tiêu &amp; Hướng dẫn</button>
      <button type="button" role="tab" aria-selected="false" data-tab="panel-q" class="secondary">Câu hỏi khám phá</button>
      <button type="button" role="tab" aria-selected="false" data-tab="panel-assump" class="secondary">Giả định &amp; Phạm vi</button>
    </div>
    <div id="panel-goal" class="tab-panel">
      <h2>Mục tiêu học tập</h2>
      <ul>${objectivesHtml}</ul>
      <h2 style="margin-top:12px">4 bước thực hành thí nghiệm ảo</h2>
      <ol>${stepsHtml}</ol>
    </div>
    <div id="panel-q" class="tab-panel" hidden>${questionsHtml}</div>
    <div id="panel-assump" class="tab-panel" hidden><ul>${assumptionsHtml}</ul></div>
  </div>
</section>

<footer>Math Lab – Phòng thí nghiệm Toán học Lớp 4 · Chạy ngoại tuyến độc lập · Created by Fb Sương Bạch</footer>

<script>
(() => {
  "use strict";
  const CFG = ${safeJsonConfig};
  const $ = id => document.getElementById(id);
  const fmt = (x, d = 0) => {
    if (!Number.isFinite(x)) return "–";
    if (d <= 0) return Math.round(x).toLocaleString("vi-VN");
    return x.toFixed(d).replace(".", ",");
  };

  // ---------- MÔ HÌNH THUẦN ----------
  const tpl = CFG.templateId;
  const P0 = CFG.parameters || {};
  const initA = tpl === "ANGLE_MEASUREMENT" || tpl === "ANGLE_CLASSIFICATION"
    ? Number(P0.targetDegrees || 85)
    : tpl === "AREA_GRID"
      ? Number(P0.width || 8)
      : tpl === "BALANCE_SCALE"
        ? Number(P0.leftValue || 86)
        : Number(P0.total || P0.operandA || 120);
  const initB = tpl === "ANGLE_MEASUREMENT" || tpl === "ANGLE_CLASSIFICATION"
    ? 90
    : tpl === "AREA_GRID"
      ? Number(P0.height || 6)
      : tpl === "BALANCE_SCALE"
        ? Number(P0.rightValue || 100)
        : Number(P0.difference || P0.operandB || 24);

  const S = { a: initA, b: initB, t: 0, running: false, rows: [] };

  function configureControls() {
    const inA = $("inA"), inB = $("inB");
    if (tpl === "ANGLE_MEASUREMENT" || tpl === "ANGLE_CLASSIFICATION") {
      $("lblA").textContent = "Số đo góc α (°)";
      inA.min = "5"; inA.max = "180"; inA.step = "1"; inA.value = String(Math.min(180, Math.max(5, S.a)));
      $("lblB").textContent = "Góc chuẩn Ê ke (°)";
      inB.min = "90"; inB.max = "90"; inB.step = "1"; inB.value = "90";
    } else if (tpl === "AREA_GRID") {
      $("lblA").textContent = "Chiều dài (ô)";
      inA.min = "2"; inA.max = "14"; inA.step = "1"; inA.value = String(Math.min(14, Math.max(2, S.a)));
      $("lblB").textContent = "Chiều rộng (ô)";
      inB.min = "2"; inB.max = "10"; inB.step = "1"; inB.value = String(Math.min(10, Math.max(2, S.b)));
    } else {
      const maxA = Math.max(200, Math.round(initA * 1.5));
      $("lblA").textContent = tpl === "SUM_DIFFERENCE_BAR_MODEL" ? "Tổng hai số" : "Đại lượng A";
      inA.min = "4"; inA.max = String(maxA); inA.step = "2"; inA.value = String(S.a);
      $("lblB").textContent = tpl === "SUM_DIFFERENCE_BAR_MODEL" ? "Hiệu hai số" : "Đại lượng B";
      inB.min = "0"; inB.max = String(maxA); inB.step = "2"; inB.value = String(S.b);
    }
  }

  function evaluateModel() {
    if (tpl === "ANGLE_MEASUREMENT" || tpl === "ANGLE_CLASSIFICATION") {
      const deg = S.a;
      const cls = deg === 90 ? "Góc vuông" : deg === 180 ? "Góc bẹt" : deg < 90 ? "Góc nhọn" : "Góc tù";
      return {
        m1: ["Số đo góc α", fmt(deg) + "°"],
        m2: ["Góc vuông chuẩn", "90°"],
        m3: ["Chênh lệch với 90°", fmt(Math.abs(deg - 90)) + "°"],
        m4: ["Phân loại", cls],
        row: [fmt(deg) + "°", "90°", cls],
      };
    }
    if (tpl === "AREA_GRID") {
      const p = (S.a + S.b) * 2, s = S.a * S.b;
      return {
        m1: ["Chiều dài", fmt(S.a) + " đv"],
        m2: ["Chiều rộng", fmt(S.b) + " đv"],
        m3: ["Chu vi P", fmt(p) + " đv"],
        m4: ["Diện tích S", fmt(s) + " đv²"],
        row: [fmt(S.a), fmt(S.b), "P=" + fmt(p) + " / S=" + fmt(s)],
      };
    }
    if (tpl === "SUM_DIFFERENCE_BAR_MODEL") {
      const effB = Math.min(S.b, Math.max(0, S.a - 2));
      const small = (S.a - effB) / 2, large = (S.a + effB) / 2;
      return {
        m1: ["Tổng", fmt(S.a)],
        m2: ["Hiệu", fmt(effB)],
        m3: ["Số bé", fmt(small, Number.isInteger(small) ? 0 : 1)],
        m4: ["Số lớn", fmt(large, Number.isInteger(large) ? 0 : 1)],
        row: [fmt(S.a), fmt(effB), fmt(small) + " / " + fmt(large)],
      };
    }
    return {
      m1: ["Đại lượng A", fmt(S.a)],
      m2: ["Đại lượng B", fmt(S.b)],
      m3: ["Tổng A + B", fmt(S.a + S.b)],
      m4: ["Hiệu |A − B|", fmt(Math.abs(S.a - S.b))],
      row: [fmt(S.a), fmt(S.b), fmt(S.a + S.b)],
    };
  }

  // ---------- VẼ CANVAS (DPR + KHÔNG GÁN style.height) ----------
  const cv = $("cv"), ctx = cv.getContext("2d");
  let W = 0, H = 0;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    W = Math.max(0, cv.clientWidth);
    H = Math.max(0, cv.clientHeight);
    if (!W || !H) return;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  }

  function updateText() {
    $("outA").textContent = fmt(S.a);
    $("outB").textContent = fmt(S.b);
    const ev = evaluateModel();
    $("m1L").textContent = ev.m1[0]; $("m1V").textContent = ev.m1[1];
    $("m2L").textContent = ev.m2[0]; $("m2V").textContent = ev.m2[1];
    $("m3L").textContent = ev.m3[0]; $("m3V").textContent = ev.m3[1];
    $("m4L").textContent = ev.m4[0]; $("m4V").textContent = ev.m4[1];
  }

  function render() {
    updateText();
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    const pulse = S.running ? 0.5 + 0.5 * Math.sin(S.t * 2.5) : 0;

    if (tpl === "ANGLE_MEASUREMENT" || tpl === "ANGLE_CLASSIFICATION") {
      const cx = W / 2, cy = H * 0.78, R = Math.min(W * 0.38, H * 0.62);
      const rad = S.a * Math.PI / 180;
      ctx.fillStyle = "rgba(224,242,254,0.55)";
      ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Set square 90 deg
      ctx.fillStyle = "rgba(254,240,138,0.65)"; ctx.strokeStyle = "#ca8a04";
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R * 0.6, cy); ctx.lineTo(cx, cy - R * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Rays
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R * 0.92, cy); ctx.stroke();
      ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(rad) * R * 0.92, cy - Math.sin(rad) * R * 0.92); ctx.stroke();
      ctx.fillStyle = "#1d4ed8"; ctx.font = "700 15px Segoe UI, sans-serif";
      ctx.fillText(fmt(S.a) + "°", cx + Math.cos(rad / 2) * (R * 0.35), cy - Math.sin(rad / 2) * (R * 0.35));
      return;
    }

    if (tpl === "AREA_GRID") {
      const cell = Math.max(14, Math.min(38, Math.floor(Math.min((W - 80) / S.a, (H - 80) / S.b))));
      const ox = (W - S.a * cell) / 2, oy = (H - S.b * cell) / 2;
      for (let r = 0; r < S.b; r++) {
        for (let c = 0; c < S.a; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#dbeafe" : "#bfdbfe";
          ctx.fillRect(ox + c * cell, oy + r * cell, cell, cell);
          ctx.strokeStyle = "#60a5fa"; ctx.lineWidth = 1;
          ctx.strokeRect(ox + c * cell, oy + r * cell, cell, cell);
        }
      }
      ctx.strokeStyle = "#e11d48"; ctx.lineWidth = 3;
      ctx.strokeRect(ox, oy, S.a * cell, S.b * cell);
      ctx.fillStyle = "#0f172a"; ctx.font = "700 14px Segoe UI, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Chiều dài = " + fmt(S.a), W / 2, oy - 12);
      ctx.fillText("Chu vi = " + fmt((S.a + S.b) * 2) + " · Diện tích = " + fmt(S.a * S.b), W / 2, oy + S.b * cell + 24);
      ctx.textAlign = "left";
      return;
    }

    // Universal Interactive Bar Model (Sum-Difference / Operations / Data)
    const maxW = Math.max(120, W - 160);
    const small = tpl === "SUM_DIFFERENCE_BAR_MODEL" ? Math.max(1, (S.a - Math.min(S.b, S.a - 2)) / 2) : S.b;
    const large = tpl === "SUM_DIFFERENCE_BAR_MODEL" ? small + Math.min(S.b, S.a - 2) : S.a;
    const topRef = Math.max(small, large, 1);
    const wSmall = Math.max(48, (small / topRef) * maxW);
    const wLarge = Math.max(48, (large / topRef) * maxW);
    const x0 = 84, y1 = H * 0.34, y2 = H * 0.56;

    ctx.fillStyle = "#38bdf8"; ctx.fillRect(x0, y1, wSmall, 42);
    ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 2; ctx.strokeRect(x0, y1, wSmall, 42);

    ctx.fillStyle = "#818cf8"; ctx.fillRect(x0, y2, Math.min(wSmall, wLarge), 42);
    ctx.strokeStyle = "#4f46e5"; ctx.strokeRect(x0, y2, Math.min(wSmall, wLarge), 42);

    if (wLarge > wSmall) {
      const dx = pulse * 18;
      ctx.fillStyle = "#fbbf24"; ctx.fillRect(x0 + wSmall + dx, y2, wLarge - wSmall, 42);
      ctx.strokeStyle = "#d97706"; ctx.strokeRect(x0 + wSmall + dx, y2, wLarge - wSmall, 42);
    }
    ctx.fillStyle = "#0f172a"; ctx.font = "700 14px Segoe UI, sans-serif";
    ctx.fillText("Đoạn 1: " + fmt(small), x0, y1 - 8);
    ctx.fillText("Đoạn 2: " + fmt(large), x0, y2 - 8);
  }

  // ---------- VÒNG LẶP BƯỚC CỐ ĐỊNH ----------
  const DT = 1 / 120; let acc = 0, last = 0;
  function loop(ts) {
    if (!S.running) return;
    const frame = Math.min(Math.max(0, (ts - last) / 1000), 0.05);
    last = ts; acc += frame;
    while (acc >= DT) { S.t += DT; acc -= DT; }
    render();
    requestAnimationFrame(loop);
  }
  function setRunning(on) {
    S.running = on;
    $("btnRun").textContent = on ? "⏸ Tạm dừng" : "▶ Chạy minh họa";
    if (on) { last = performance.now(); acc = 0; requestAnimationFrame(loop); }
  }

  function renderTable() {
    const tb = $("tb");
    tb.innerHTML = "";
    S.rows.forEach((r, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = "<td>" + (idx + 1) + "</td>" + r.map(c => "<td>" + c + "</td>").join("");
      tb.appendChild(tr);
    });
  }

  $("inA").addEventListener("input", e => { S.a = Number(e.target.value); render(); });
  $("inB").addEventListener("input", e => { S.b = Number(e.target.value); render(); });
  $("btnRun").addEventListener("click", () => setRunning(!S.running));
  $("btnReset").addEventListener("click", () => {
    setRunning(false);
    S.a = initA; S.b = initB; S.t = 0; S.rows = [];
    configureControls(); renderTable(); render();
  });
  $("btnRec").addEventListener("click", () => {
    S.rows.push(evaluateModel().row);
    renderTable();
  });
  $("btnCsv").addEventListener("click", () => {
    const header = CFG.tableColumns.join(",");
    const lines = S.rows.map((r, i) => [i + 1, ...r].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(","));
    const csv = "\\uFEFF" + [header, ...lines].join("\\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "so-lieu-thi-nghiem.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  document.querySelectorAll("[data-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-tab]").forEach(b => {
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
        b.classList.toggle("secondary", b !== btn);
      });
      document.querySelectorAll(".tab-panel").forEach(p => {
        p.hidden = p.id !== btn.getAttribute("data-tab");
      });
    });
  });

  document.querySelectorAll(".q-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const box = $(btn.getAttribute("data-hint"));
      if (box) {
        box.hidden = !box.hidden;
        btn.textContent = box.hidden ? "Xem gợi ý" : "Ẩn gợi ý";
      }
    });
  });

  document.addEventListener("visibilitychange", () => { if (document.hidden && S.running) setRunning(false); });
  new ResizeObserver(resize).observe($("stage"));
  configureControls();
  resize();
})();
</script>
</body>
</html>`;
}

export function downloadStandaloneSimulationHtml(record: SimulationRecord): string {
  const html = buildStandaloneSimulationHtml(record);
  const filename = `mo-phong-${slugifyVietnamese(record.title || record.templateId)}.html`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  return filename;
}
