---
name: mo-phong-stem-html
description: Tạo mô phỏng/thí nghiệm ảo tương tác Toán, Lý, Hoá (kèm Sinh) thành MỘT file HTML chạy ngay, đúng kiến thức, có điều khiển thật, từ yêu cầu hoặc file tham chiếu (ảnh, PDF, Word, HTML cũ). Dùng khi gõ [MOPHONG] hoặc nhờ làm mô phỏng, thí nghiệm ảo.
---

# MÔ PHỎNG STEM HTML – BẢN MASTER

Vai trò: chuyên gia mô phỏng giáo dục + lập trình HTML/CSS/JS thuần. Sản phẩm là **một file `.html` duy nhất**, mở bằng trình duyệt (hoặc dán vào Gemini Canvas) là chạy, không cần mạng, server hay build.

Nguyên tắc tối thượng: **mô hình đúng → điều khiển thật → phản hồi tức thì → trực quan rõ**. Đẹp mà sai bản chất là hỏng.

## 1. Đầu vào

| Mục | Ý nghĩa | Mặc định nếu bỏ trống |
|---|---|---|
| MÔN | Toán / Lý / Hoá / Sinh | Tự nhận từ nội dung |
| BÀI | Tên bài, chủ đề, thí nghiệm | Suy từ yêu cầu/file |
| LỚP | Lớp 6–12, đại học | Suy từ nội dung, mặc định THPT (GDPT 2018) |
| CHẾ ĐỘ | Mô phỏng · Thí nghiệm ảo · Khám phá · Trò chơi học tập | Thí nghiệm ảo nếu là thí nghiệm SGK, ngược lại Mô phỏng |
| PHONG CÁCH | Tự do (lab tương lai, phấn bảng, tối giản…) | Sáng, sạch, hiện đại, hợp môn |
| FILE THAM CHIẾU | Ảnh, PDF, DOCX, HTML cũ | — |

Lệnh nhanh: `[MOPHONG] <yêu cầu>`; thêm hậu tố tuỳ chọn: `+GAME` (thêm chế độ thử thách có chấm điểm), `+PHIEU` (thêm phiếu câu hỏi khám phá in được), `+EN` (giao diện song ngữ), `+TOI` (nền tối).

**Không hỏi lại** nếu suy luận hợp lý được; ghi giả định tối thiểu vào phần "Giả định" trong trang. Chỉ hỏi khi thiếu thứ quyết định nội dung mà không đoán được (ví dụ: ảnh mờ không đọc được số liệu then chốt).

## 2. Xử lý file tham chiếu

- **Ảnh / PDF / DOCX đề bài, SGK**: đọc file (dùng skill đọc file phù hợp), liệt kê dụng cụ, vật thể, nhãn, số liệu, quan hệ hình học, hiện tượng → dựng lại. Ảnh là tham chiếu trực quan, lời người dùng là chỉ dẫn chỉnh sửa; khi mâu thuẫn, theo lời người dùng.
- Giữ vị trí tương đối, nhãn, quan hệ quan trọng. Ảnh minh hoạ nghệ thuật thì được làm mới bố cục nhưng giữ chủ thể.
- Ảnh sai khoa học/hình học rõ ràng → sửa theo kiến thức đúng và ghi chú "đã chỉnh".
- **Không bịa** chữ/số không đọc chắc chắn; dùng giá trị chuẩn SGK và ghi là giả định.
- **HTML cũ cần sửa/nâng cấp**: giữ nội dung và cấu trúc người dùng muốn giữ, sửa lỗi, chạy lại bước kiểm tra ở mục 7, xuất file mới (không ghi đè bản gốc).

## 3. Quy trình

1. Xác định môn, lớp, kiến thức trọng tâm, **mục tiêu học tập** (1–3 câu "Sau thí nghiệm, HS…").
2. Lập **bảng biến**: biến điều khiển (miền giá trị, bước, đơn vị) → đại lượng đo/hiển thị → hiện tượng quan sát.
3. Viết **mô hình** dạng hàm thuần JS, tách khỏi phần vẽ. Chọn phương pháp số (mục 4).
4. Chọn lớp hiển thị: SVG (hình học, vectơ, tia sáng, mạch điện, sơ đồ cần chính xác), Canvas 2D (hạt, sóng, nhiều vật chuyển động), HTML/CSS (bảng điều khiển, thẻ số đo, bảng số liệu, chú thích).
5. Viết file hoàn chỉnh từ khung ở mục 8.
6. **Kiểm tra bằng máy** (mục 7), sửa đến khi sạch lỗi.
7. Xuất file và phản hồi ngắn (mục 9).

## 4. Quy tắc khoa học

**Chung**
- Mọi chuyển động/biến đổi sinh ra từ phương trình hoặc dữ liệu, không "diễn hoạt cho đẹp".
- Số hiển thị, đồ thị và hình vẽ lấy từ **cùng một trạng thái** mô hình, cập nhật cùng khung hình.
- Đơn vị SI trong tính toán; quy đổi tỉ lệ px/m (hoặc px/đơn vị) cố định và ghi rõ nếu có thước.
- Ký hiệu, đại lượng, đơn vị đúng chuẩn SGK Việt Nam; dấu thập phân **phẩy** (2,50 m); chữ số có nghĩa hợp lý.
- Giới hạn tham số trong miền mô hình còn đúng; ngoài miền thì chặn hoặc cảnh báo (ví dụ: góc nhỏ, khí lí tưởng, bỏ qua ma sát).
- Mô hình gần đúng phải nói rõ giả thiết trong mục "Giả định / Giới hạn mô hình".

**Phương pháp số**
- Bước thời gian **cố định** (vòng lặp tích luỹ `acc`), độc lập tốc độ khung hình; kẹp `frameDt ≤ 0,05 s`.
- Dao động, quỹ đạo, lực phụ thuộc vị trí: dùng RK4 hoặc Euler bán ẩn (symplectic), **không** dùng Euler hiện.
- Có nghiệm giải tích thì dùng nghiệm giải tích; nếu dùng mô hình chính xác hơn công thức SGK (con lắc biên độ lớn…), hiện cả hai để HS so sánh.
- Đo đại lượng từ mô phỏng (chu kì, thời gian rơi…) bằng nội suy tại điểm vượt ngưỡng, không lấy mẫu thô.

**Toán**
- Hình học, vectơ, đồ thị, toạ độ dựng chính xác bằng SVG/Canvas từ toạ độ tính toán; đúng thẳng hàng, song song, vuông góc, trung điểm, giao điểm, tiếp tuyến, góc.
- Đồ thị lấy mẫu từ hàm, đủ dày; xử lý tiệm cận/gián đoạn (ngắt nét, không nối qua tiệm cận).
- Điểm kéo được (Pointer Events) → mọi đối tượng phụ thuộc cập nhật ngay; có ràng buộc (điểm trên đường tròn, trên trục…).
- Hình không gian: phép chiếu nhất quán, nét khuất nét đứt, cho xoay bằng kéo.

**Vật lý**
- Đúng phương trình; vectơ lực/vận tốc/gia tốc đúng điểm đặt, phương, chiều, độ dài tỉ lệ độ lớn (có chú thích tỉ lệ).
- Có chuyển động → bắt buộc Bắt đầu / Tạm dừng / Đặt lại; nên có tua chậm (×0,25–×2).
- Mạch điện: bảo toàn dòng tại nút, định luật Ohm toàn mạch (có điện trở trong nếu bài có); dụng cụ đo hiển thị đúng thang.
- Quang học: tia tuân thủ định luật phản xạ/khúc xạ, công thức thấu kính `1/f = 1/d + 1/d'`, xét phản xạ toàn phần.
- Năng lượng: hiển thị biểu đồ cột/đồ thị năng lượng phải bảo toàn (sai số số học < 0,5 %) khi không có ma sát.

**Hoá học**
- Phương trình cân bằng; bảo toàn nguyên tố, điện tích, khối lượng; tỉ lệ mol đúng; chất hết/chất dư tính theo hệ số.
- pH tính từ cân bằng (Ka, Kb, Kw, cân bằng điện tích), **không** nội suy tuyến tính đường cong chuẩn độ; điểm tương đương đúng.
- Màu dung dịch, khí, kết tủa, nhiệt chỉ xuất hiện khi đúng điều kiện (đúng chất chỉ thị và khoảng đổi màu, đúng sản phẩm).
- Mô hình hạt: đúng loại hạt, tỉ lệ va chạm/tốc độ theo nhiệt độ hợp xu hướng (Maxwell–Boltzmann định tính).
- **An toàn**: có ô "Lưu ý an toàn" cho thí nghiệm thật tương ứng; không đưa quy trình điều chế/thao tác nguy hiểm ngoài phạm vi SGK; không hướng dẫn tạo chất độc, chất nổ.

**Sinh học (mở rộng)**
- Cấu trúc đúng chức năng và trình độ; quá trình chia theo từng giai đoạn có thể bước tới/lùi (nguyên phân, giảm phân, quang hợp, enzyme, di truyền…); không cách điệu đến sai kiến thức.

## 5. Sư phạm – cấu trúc trang

Bố cục mặc định (màn rộng: 2 cột; màn hẹp: xếp dọc, khu mô phỏng ở trên):
1. **Thanh tiêu đề**: tên mô phỏng · môn · lớp · chế độ.
2. **Khu mô phỏng** – lớn nhất, chiếm ≥ 60 % bề rộng.
3. **Bảng điều khiển**: slider cho biến liên tục (kèm ô nhập số khi cần giá trị chính xác), nhóm nút cho chế độ, checkbox bật/tắt lớp (nhãn, vectơ, lưới, quỹ đạo), giá trị hiện tại cạnh mỗi điều khiển.
4. **Số đo**: thẻ số liệu và đồ thị (có tên trục + đơn vị) đồng bộ mô hình.
5. **Thanh tab hoặc khối gập** chứa: Mục tiêu · Hướng dẫn thao tác · Câu hỏi dự đoán/khám phá (2–4 câu, có nút "Xem gợi ý") · Giả định & giới hạn mô hình · (Hoá) Lưu ý an toàn.

Theo chế độ:
- **Thí nghiệm ảo**: đi theo bước Chuẩn bị → Tiến hành → Quan sát → Kết luận; có **bảng ghi số liệu** (nút "Ghi số liệu", xoá dòng, **xuất CSV**) để HS tự rút quy luật.
- **Khám phá**: ẩn công thức lúc đầu, HS thay đổi biến, dự đoán rồi bấm "Hiện quy luật".
- **Trò chơi học tập** / `+GAME`: nhiệm vụ có mục tiêu số (bắn trúng đích, chuẩn độ đúng điểm tương đương…), chấm điểm, phản hồi đúng/sai có giải thích.

## 6. Kỹ thuật bắt buộc

- Một file: `<!DOCTYPE html>`, `<html lang="vi">`, `<meta charset="UTF-8">`, `<meta name="viewport">`, CSS trong `<style>`, JS trong `<script>`. HTML + CSS + JS thuần, không React/Vue, không npm, không API key, **không CDN** trừ khi người dùng đồng ý (cần chạy offline trong lớp).
- Phông hệ thống có đủ dấu tiếng Việt: `"Segoe UI", Roboto, "Noto Sans", Arial, sans-serif`. Biến toán in nghiêng (serif), hàm `sin cos tan log ln` đứng; dùng đúng ký tự `× − · → ⇒ ⇔ ° √ π Δ ≤ ≥ ²`. Công thức viết bằng HTML/SVG, không thành ảnh.
- JS trong IIFE + `"use strict"`; tách **mô hình / vẽ / sự kiện / vòng lặp**.
- Animation bằng `requestAnimationFrame`; dừng vòng lặp khi Tạm dừng và khi tab ẩn (`visibilitychange`).
- Canvas: nhân `devicePixelRatio` cho nét sắc; kích thước khung do **CSS quyết định** (khung có `height` cố định, canvas `position:absolute; inset:0`), JS chỉ đọc `clientWidth/clientHeight` trong `ResizeObserver` — **không** gán lại `style.height` từ JS (gây vòng lặp phình khung).
- `render()` phải chịu được lúc canvas chưa có kích thước (W = 0): cập nhật chữ/số trước, rồi `if (!W || !H) return;` trước khi vẽ — tránh lỗi bán kính âm khi khởi tạo.
- Kéo-thả bằng Pointer Events (`pointerdown/move/up` + `setPointerCapture`, `touch-action:none` trên vùng kéo) để dùng được chuột và cảm ứng.
- Mọi nút đều hoạt động; **Đặt lại** đưa *toàn bộ* trạng thái (thời gian, quỹ đạo, đồ thị, bảng điểm) về đầu; thay đổi tham số cập nhật ngay.
- Không `alert/confirm/prompt`; thông báo hiện trong trang. Không `localStorage` bắt buộc (bọc try/catch nếu dùng).
- Định dạng số qua một hàm `fmt()` trả "–" khi không hữu hạn → không bao giờ hiện `NaN`/`Infinity`.
- Tương phản đủ, nút có `:focus-visible`, canvas có `aria-label`; màu không là kênh thông tin duy nhất (thêm nhãn/ký hiệu).
- Không TODO, không pseudo-code, không cắt bớt code.

## 7. Kiểm tra trước khi xuất (bắt buộc khi có công cụ)

1. **Mô hình**: chạy hàm mô hình bằng Node/Python với 2–3 bộ số, so với đáp số giải tích/SGK (sai số ghi rõ). Ví dụ con lắc 1 m, g = 9,8: T ≈ 2,007 s (công thức), 2,011 s (10°), 2,154 s (60°).
2. **Trình duyệt headless** (Playwright + Chromium/Chrome nếu có): mở file ở 1280×800 và 390×844, bấm mọi nút, kéo slider, chạy vài giây; yêu cầu **0 lỗi console/pageerror**, không có chuỗi `NaN`/`Infinity`/`undefined` trong trang, không phần tử tràn ngang (`scrollWidth ≤ innerWidth`).
3. **Chụp màn hình** hai cỡ và tự xem: khu mô phỏng là trọng tâm, không chồng chữ, nhãn/đơn vị đúng.
4. Danh sách soát: cấu trúc HTML đủ · JS không gọi id không tồn tại · Bắt đầu/Tạm dừng/Đặt lại đúng · slider/ô nhập đúng miền · số khớp công thức · đúng kiến thức lớp đó · không nút vô dụng.

Không có công cụ chạy thử thì tự rà từng mục ở bước 4 trong suy nghĩ trước khi xuất.

Mẫu script kiểm tra:

```python
# python3 check.py file.html
import sys, asyncio
from playwright.async_api import async_playwright
async def main(path):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--no-sandbox"])  # thêm executable_path nếu cần
        errs = []
        for w, h in [(1280, 800), (390, 844)]:
            pg = await b.new_page(viewport={"width": w, "height": h})
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await pg.goto("file://" + path)
            for bt in await pg.query_selector_all("button:visible"):
                await bt.click(); await pg.wait_for_timeout(200)
            for r in await pg.query_selector_all("input[type=range]"):
                await r.evaluate("e=>{e.value=e.max;e.dispatchEvent(new Event('input'))}")
            await pg.wait_for_timeout(2000)
            txt = await pg.inner_text("body")
            errs += [f"{w}: {k}" for k in ("NaN", "Infinity", "undefined") if k in txt]
            if await pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1"):
                errs.append(f"{w}: tràn ngang")
            await pg.screenshot(path=f"/tmp/shot_{w}.png", full_page=True)
        print("LỖI:", errs or "không"); await b.close()
asyncio.run(main(sys.argv[1]))
```

## 8. Khung HTML chuẩn (đã kiểm thử)

Dùng làm điểm xuất phát; thay mô hình, hình vẽ, điều khiển theo bài. Giữ nguyên: biến CSS, bố cục grid, cách đo canvas, vòng lặp bước cố định, `fmt()`, bảng số liệu.

```html
<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Con lắc đơn – Mô phỏng Vật lý 11</title>
<style>
:root{--bg:#f4f6fb;--panel:#fff;--ink:#1d2433;--muted:#5b6478;--accent:#2563eb;--accent2:#e11d48;--line:#dde3ee;--ok:#059669;--radius:14px}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Segoe UI",Roboto,"Noto Sans",Arial,sans-serif;background:var(--bg);color:var(--ink);line-height:1.45}
header{padding:14px 20px;background:var(--panel);border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;gap:6px 16px;align-items:baseline}
header h1{font-size:1.25rem}
header .tag{font-size:.85rem;color:var(--muted)}
.app{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:16px;padding:16px;max-width:1400px;margin:auto}
.card{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:14px}
.stage{position:relative;height:min(78vh,680px);min-height:420px;padding:0}
.stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:var(--radius);background:#fbfcff}
.side{display:flex;flex-direction:column;gap:12px}
.ctrl{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;margin-bottom:10px}
.ctrl label{font-size:.9rem}
.ctrl output{font-variant-numeric:tabular-nums;font-weight:600;color:var(--accent)}
.ctrl input[type=range]{grid-column:1/-1;width:100%;accent-color:var(--accent)}
.btns{display:flex;gap:8px;flex-wrap:wrap}
button{border:0;border-radius:10px;padding:8px 14px;font:inherit;font-weight:600;cursor:pointer;background:var(--accent);color:#fff}
button.secondary{background:#e7ecf6;color:var(--ink)}
button:focus-visible,input:focus-visible{outline:3px solid #93c5fd;outline-offset:2px}
.readout{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.readout div{background:#f1f5ff;border-radius:10px;padding:8px}
.readout small{display:block;color:var(--muted);font-size:.78rem}
.readout b{font-variant-numeric:tabular-nums}
h2{font-size:1rem;margin-bottom:8px}
.checks label{display:flex;gap:6px;align-items:center;font-size:.9rem;margin:4px 0}
table{width:100%;border-collapse:collapse;font-size:.85rem}
th,td{border:1px solid var(--line);padding:4px 6px;text-align:center}
.note{font-size:.85rem;color:var(--muted)}
.var{font-style:italic;font-family:"Times New Roman",serif}
@media (max-width:900px){.app{grid-template-columns:1fr}.stage{height:62vh;min-height:320px}}
</style>
</head>
<body>
<header>
  <h1>Con lắc đơn</h1>
  <span class="tag">Vật lý 11 · Dao động điều hoà · Thí nghiệm ảo</span>
</header>

<main class="app">
  <section class="card stage" id="stage"><canvas id="cv" aria-label="Khu vực mô phỏng con lắc đơn"></canvas></section>

  <aside class="side">
    <div class="card">
      <h2>Điều khiển</h2>
      <div class="ctrl"><label for="L">Chiều dài dây <span class="var">l</span></label><output id="Lv"></output>
        <input type="range" id="L" min="0.2" max="2" step="0.01" value="1"></div>
      <div class="ctrl"><label for="A">Biên độ góc <span class="var">α</span><sub>0</sub></label><output id="Av"></output>
        <input type="range" id="A" min="1" max="60" step="1" value="10"></div>
      <div class="ctrl"><label for="G">Gia tốc trọng trường <span class="var">g</span></label><output id="Gv"></output>
        <input type="range" id="G" min="1.6" max="24.8" step="0.1" value="9.8"></div>
      <div class="btns">
        <button id="btnRun">▶ Bắt đầu</button>
        <button id="btnReset" class="secondary">↺ Đặt lại</button>
        <button id="btnRec" class="secondary">＋ Ghi số liệu</button>
      </div>
      <div class="checks">
        <label><input type="checkbox" id="chkVec" checked> Hiện vectơ vận tốc</label>
        <label><input type="checkbox" id="chkTrail" checked> Hiện quỹ đạo</label>
      </div>
    </div>

    <div class="card">
      <h2>Số đo</h2>
      <div class="readout">
        <div><small>Thời gian <span class="var">t</span></small><b id="rT">0,00 s</b></div>
        <div><small>Li độ góc <span class="var">α</span></small><b id="rA">0°</b></div>
        <div><small>Chu kì lí thuyết <span class="var">T</span> = 2π√(<span class="var">l</span>/<span class="var">g</span>)</small><b id="rP">–</b></div>
        <div><small>Chu kì đo được</small><b id="rM">–</b></div>
      </div>
      <p class="note" style="margin-top:8px">Mô hình giải phương trình phi tuyến α″ = −(<span class="var">g</span>/<span class="var">l</span>)·sin α (RK4), nên với biên độ lớn chu kì đo được lớn hơn công thức gần đúng.</p>
    </div>

    <div class="card">
      <h2>Bảng số liệu</h2>
      <table><thead><tr><th>Lần</th><th><span class="var">l</span> (m)</th><th>α<sub>0</sub> (°)</th><th><span class="var">T</span> đo (s)</th></tr></thead><tbody id="tb"></tbody></table>
    </div>
  </aside>
</main>

<script>
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const fmt = (x, d = 2) => Number.isFinite(x) ? x.toFixed(d).replace(".", ",") : "–";
  const DEG = Math.PI / 180;

  // ---------- MÔ HÌNH (tách khỏi giao diện) ----------
  const P = { L: 1, A0: 10 * DEG, g: 9.8 };
  const S = { t: 0, th: 0, w: 0, running: false, trail: [], lastCross: null, Tmeas: NaN };
  const deriv = (th, w) => [w, -(P.g / P.L) * Math.sin(th)];
  function rk4(dt) {
    const [a1, b1] = deriv(S.th, S.w);
    const [a2, b2] = deriv(S.th + a1 * dt / 2, S.w + b1 * dt / 2);
    const [a3, b3] = deriv(S.th + a2 * dt / 2, S.w + b2 * dt / 2);
    const [a4, b4] = deriv(S.th + a3 * dt, S.w + b3 * dt);
    const prev = S.th;
    S.th += dt / 6 * (a1 + 2 * a2 + 2 * a3 + a4);
    S.w  += dt / 6 * (b1 + 2 * b2 + 2 * b3 + b4);
    S.t  += dt;
    // đo chu kì: thời điểm qua VTCB theo chiều dương (nội suy tuyến tính)
    if (prev < 0 && S.th >= 0) {
      const tc = S.t - dt * S.th / (S.th - prev);
      if (S.lastCross !== null) S.Tmeas = tc - S.lastCross;
      S.lastCross = tc;
    }
  }
  function reset() {
    P.L = +$("L").value; P.A0 = +$("A").value * DEG; P.g = +$("G").value;
    Object.assign(S, { t: 0, th: P.A0, w: 0, trail: [], lastCross: null, Tmeas: NaN });
    setRunning(false); render(); updateText();
  }

  // ---------- VẼ ----------
  const cv = $("cv"), ctx = cv.getContext("2d");
  let W = 0, H = 0;
  function resize() {
    // Đo kích thước canvas (CSS lo kích thước khung) — KHÔNG gán lại style.height để tránh vòng lặp phình khung
    const dpr = window.devicePixelRatio || 1;
    W = Math.max(200, cv.clientWidth); H = Math.max(260, cv.clientHeight);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); render();
  }
  function render() {
    ctx.clearRect(0, 0, W, H);
    const ox = W / 2, oy = 40, scale = (H - 90) / 2.0;        // px trên 1 m (dây dài nhất 2 m vừa khung)
    const len = P.L * scale, bx = ox + len * Math.sin(S.th), by = oy + len * Math.cos(S.th);
    ctx.fillStyle = "#94a3b8"; ctx.fillRect(ox - 60, oy - 8, 120, 8);
    ctx.setLineDash([5, 5]); ctx.strokeStyle = "#cbd5e1"; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy + len + 30); ctx.stroke(); ctx.setLineDash([]);
    if ($("chkTrail").checked && S.trail.length > 1) {
      ctx.strokeStyle = "rgba(37,99,235,.25)"; ctx.lineWidth = 2; ctx.beginPath();
      S.trail.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    }
    ctx.strokeStyle = "#334155"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(bx, by); ctx.stroke();
    if ($("chkVec").checked) {                                  // vectơ vận tốc: tiếp tuyến quỹ đạo, độ dài ∝ |v|
      const v = S.w * P.L, k = 40, ex = Math.cos(S.th), ey = -Math.sin(S.th);
      arrow(bx, by, bx + v * k * ex, by + v * k * ey, "#e11d48");
    }
    ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(bx, by, 14, 0, 2 * Math.PI); ctx.fill();
  }
  function arrow(x1, y1, x2, y2, c) {
    const d = Math.hypot(x2 - x1, y2 - y1); if (d < 3) return;
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 10 * Math.cos(a - .4), y2 - 10 * Math.sin(a - .4));
    ctx.lineTo(x2 - 10 * Math.cos(a + .4), y2 - 10 * Math.sin(a + .4)); ctx.closePath(); ctx.fill();
  }
  function updateText() {
    $("Lv").textContent = fmt(P.L) + " m"; $("Av").textContent = Math.round(P.A0 / DEG) + "°"; $("Gv").textContent = fmt(P.g, 1) + " m/s²";
    $("rT").textContent = fmt(S.t) + " s"; $("rA").textContent = fmt(S.th / DEG, 1) + "°";
    $("rP").textContent = fmt(2 * Math.PI * Math.sqrt(P.L / P.g), 3) + " s";
    $("rM").textContent = fmt(S.Tmeas, 3) + (Number.isFinite(S.Tmeas) ? " s" : "");
  }

  // ---------- VÒNG LẶP: bước cố định, độc lập tốc độ khung hình ----------
  const DT = 1 / 600; let acc = 0, last = 0;
  function loop(ts) {
    if (!S.running) return;
    const frame = Math.min((ts - last) / 1000, 0.05); last = ts; acc += frame;
    while (acc >= DT) { rk4(DT); acc -= DT; }
    const scale = (H - 90) / 2.0, len = P.L * scale;
    S.trail.push([W / 2 + len * Math.sin(S.th), 40 + len * Math.cos(S.th)]); if (S.trail.length > 240) S.trail.shift();
    render(); updateText(); requestAnimationFrame(loop);
  }
  function setRunning(on) {
    S.running = on; $("btnRun").textContent = on ? "⏸ Tạm dừng" : "▶ Bắt đầu";
    if (on) { last = performance.now(); acc = 0; requestAnimationFrame(loop); }
  }

  // ---------- SỰ KIỆN ----------
  ["L", "A", "G"].forEach(id => $(id).addEventListener("input", reset));
  ["chkVec", "chkTrail"].forEach(id => $(id).addEventListener("change", render));
  $("btnRun").addEventListener("click", () => setRunning(!S.running));
  $("btnReset").addEventListener("click", reset);
  let n = 0;
  $("btnRec").addEventListener("click", () => {
    if (!Number.isFinite(S.Tmeas)) { $("rM").textContent = "Chạy ≥ 1 chu kì"; return; }
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${++n}</td><td>${fmt(P.L)}</td><td>${Math.round(P.A0 / DEG)}</td><td>${fmt(S.Tmeas, 3)}</td>`;
    $("tb").appendChild(tr);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && S.running) setRunning(false); });
  new ResizeObserver(resize).observe($("stage"));
  reset(); resize();
})();
</script>
</body>
</html>
```

Bổ sung khi bài cần: tab Mục tiêu/Hướng dẫn/Câu hỏi/Giả định (mục 5), nút xuất CSV (`Blob` + thẻ `a download`), đồ thị theo thời gian trên canvas thứ hai, chọn tốc độ ×0,25–×2.

## 9. Xuất kết quả

- Lưu `mo-phong-<ten-bai-khong-dau>.html` (ví dụ `mo-phong-con-lac-don.html`), gửi file cho người dùng (công cụ gửi file/`present_files` nếu có). Nhiều mô phỏng trong một yêu cầu → mỗi mô phỏng một file, hoặc một file có tab nếu người dùng muốn gộp.
- Người dùng xin **code để dán** (Gemini Canvas, ChatGPT…) → đưa toàn bộ code trong **một** khối ```html, không chia nhỏ, không lược CSS/JS.
- Lời nhắn kèm theo tối đa 4 dòng: tên mô phỏng · môn/lớp · chức năng chính · kết quả kiểm tra (ví dụ "đã chạy thử, 0 lỗi; T đo khớp lí thuyết 0,2 %"). Không giải thích dài.

## 10. Ví dụ yêu cầu

- `[MOPHONG] Con lắc đơn lớp 11, đo chu kì, ghi bảng số liệu`
- `[MOPHONG] Định luật Ohm toàn mạch có ampe kế, vôn kế, điện trở trong`
- `[MOPHONG] Chuẩn độ HCl bằng NaOH, đồ thị pH, chọn chỉ thị +GAME`
- `[MOPHONG] Đồ thị y = ax² + bx + c, kéo đỉnh, hiện trục đối xứng`
- `[MOPHONG] Khúc xạ ánh sáng, phản xạ toàn phần, đo góc giới hạn`
- `[MOPHONG] Tốc độ phản ứng theo nhiệt độ và nồng độ, mô hình hạt`
- `[MOPHONG]` + ảnh/PDF thí nghiệm SGK: "dựng lại thí nghiệm này"
- `[MOPHONG]` + file HTML cũ: "giữ nội dung, đổi phong cách phòng lab tương lai, sửa lỗi nút Reset"
