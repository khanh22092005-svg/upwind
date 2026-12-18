#!/usr/bin/env node
// 4:5 Portrait Carousel (1080x1350) for Threads, Instagram & Facebook.
// Impeccable craft: NO GRADIENTS, flat editorial discipline, clean typography (Lora + Be Vietnam Pro),
// 1 teacher (1 giảng viên), updated user CTA.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { ROOT_DIR, OUT_DIR, ensureDir } from "./lib/common.mjs";
import { icon, UI_ICONS as UI } from "./lib/icons.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const CW = 1080;
const CH = 1350;

const FONT_LINK = `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,600;0,700;1,500;1,600&family=Be+Vietnam+Pro:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
`;

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${CW}px; height: ${CH}px; overflow: hidden; }

body {
  font-family: "Be Vietnam Pro", sans-serif;
  color: #0b2545;
  background-color: #f8fafc;
  position: relative;
  display: flex;
  flex-direction: column;
}

/* Subtle architectural grid - NO GRADIENTS */
body::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(0, 75, 155, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(0, 75, 155, 0.04) 1px, transparent 1px);
  background-size: 50px 50px;
  pointer-events: none;
}

/* Header */
header {
  position: absolute;
  top: 48px;
  left: 64px;
  right: 64px;
  display: flex;
  align-items: center;
  gap: 18px;
  z-index: 10;
}
header img { width: 68px; height: 68px; }
header .brand { font-family: "Lora", serif; font-weight: 700; font-size: 32px; color: #004b9b; letter-spacing: -0.3px; }
header .series { font-size: 19px; font-weight: 700; color: #486581; text-transform: uppercase; letter-spacing: 2px; }
header .chip {
  margin-left: auto;
  background: #004b9b;
  color: #fff;
  font-weight: 800;
  font-size: 24px;
  padding: 8px 22px;
  border-radius: 999px;
}

/* Main Content Area */
main {
  position: absolute;
  top: 136px;
  left: 64px;
  right: 64px;
  height: 1050px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  z-index: 5;
}

/* Bottom Bar */
.bottom-bar {
  position: absolute;
  left: 64px;
  right: 64px;
  bottom: 34px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 10;
}

.dots-pill {
  font-size: 26px;
  font-weight: 800;
  color: #004b9b;
  background: #fff;
  border: 2px solid #cfe9f7;
  border-radius: 999px;
  padding: 6px 20px;
}

.swipe-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 26px;
  font-weight: 800;
  color: #fff;
  background: #f2711c;
  border-radius: 999px;
  padding: 10px 24px;
}

/* Typography Hierarchy */
.tag {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  font-weight: 800;
  color: #fff;
  background: #004b9b;
  border-radius: 12px;
  padding: 6px 18px;
  align-self: flex-start;
  margin-bottom: 14px;
  letter-spacing: 0.5px;
}
.tag.orange { background: #f2711c; }

.h1 {
  font-family: "Lora", serif;
  font-size: 64px;
  font-weight: 700;
  line-height: 1.14;
  letter-spacing: -1.2px;
  color: #0a1c2e;
  margin-bottom: 18px;
}
.h1 span {
  color: #004b9b;
  text-decoration: underline;
  text-decoration-color: #ffd166;
  text-underline-offset: 10px;
}

.h2 {
  font-family: "Lora", serif;
  font-size: 50px;
  font-weight: 700;
  line-height: 1.18;
  letter-spacing: -0.8px;
  color: #0a1c2e;
  margin-bottom: 20px;
}

/* Balanced Cards */
.card-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.card {
  background: #ffffff;
  border: 2px solid #d9e2ec;
  border-radius: 20px;
  padding: 22px 26px;
}
.card.bad {
  border-color: #fecdca;
  background: #fffbfa;
}
.card.good {
  border-color: #bbf7d0;
  background: #f6fef9;
}
.card.highlight {
  border-color: #6ac5e8;
  background: #f0f8fd;
}

.card-label {
  font-size: 23px;
  font-weight: 800;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.card-label.bad { color: #b42318; }
.card-label.good { color: #166534; }
.card-label.blue { color: #004b9b; }

.card-text {
  font-size: 30px;
  font-weight: 600;
  line-height: 1.4;
  color: #102a43;
}
.card-text b, .card-text strong {
  color: #0a1c2e;
  font-weight: 800;
}
.card-text mark {
  background: #ffe08a;
  color: #0a1c2e;
  padding: 1px 8px;
  border-radius: 6px;
  font-weight: 800;
}

/* Exam Paper Snippet */
.exam-snippet {
  background: #ffffff;
  border: 2px dashed #9fb3c8;
  border-radius: 18px;
  padding: 20px 24px;
}
.snippet-label {
  font-size: 17px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #004b9b;
  margin-bottom: 8px;
}
.snippet-quote {
  font-family: "Lora", serif;
  font-size: 27px;
  line-height: 1.45;
  color: #102a43;
}
.snippet-verdict {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1.5px solid #e3f1fa;
  font-size: 26px;
  font-weight: 700;
  color: #334e68;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.badge-ans {
  background: #b42318;
  color: #fff;
  font-size: 21px;
  font-weight: 800;
  padding: 3px 14px;
  border-radius: 8px;
}
.badge-ans.blue { background: #004b9b; }

/* Scale Spectrum (Slide 3) */
.scale-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 10px 0 16px;
}
.scale-row {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #fff;
  border: 2px solid #cfe9f7;
  border-radius: 16px;
  padding: 14px 20px;
}
.scale-row.active {
  border-color: #f2711c;
  background: #fff9f5;
}
.scale-tag {
  font-size: 21px;
  font-weight: 800;
  color: #fff;
  background: #004b9b;
  border-radius: 8px;
  padding: 6px 14px;
  white-space: nowrap;
}
.scale-row.active .scale-tag {
  background: #f2711c;
}
.scale-info {
  font-size: 26px;
  font-weight: 600;
  color: #102a43;
}
.scale-info b { font-weight: 800; }

/* Error Log List (Slide 7) */
.log-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.log-item {
  background: #ffffff;
  border: 2px solid #d9e2ec;
  border-radius: 18px;
  padding: 18px 22px;
  display: grid;
  grid-template-columns: 80px 1fr;
  gap: 16px;
  align-items: center;
}
.log-id {
  font-family: "Lora", serif;
  font-size: 30px;
  font-weight: 700;
  color: #004b9b;
  background: #edf6fc;
  border-radius: 12px;
  padding: 10px 0;
  text-align: center;
}
.log-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.log-ans {
  font-size: 21px;
  font-weight: 800;
}
.log-ans .wrong { color: #b42318; text-decoration: line-through; }
.log-ans .right { color: #004b9b; margin-left: 8px; }
.log-diag {
  font-size: 25px;
  font-weight: 600;
  color: #243b53;
  line-height: 1.35;
}

/* ========================================================
   SLIDE 8: EDITORIAL NOTE (1 GIẢNG VIÊN + LỚP NHÓM NHỎ)
   ======================================================== */
.editorial-note-card {
  background: #ffffff;
  border: 2px solid #004b9b;
  border-radius: 24px;
  padding: 34px 38px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.note-lead {
  font-family: "Lora", serif;
  font-size: 40px;
  font-weight: 700;
  line-height: 1.25;
  color: #0a1c2e;
}

.note-lead em {
  font-style: italic;
  color: #004b9b;
}

.note-points {
  display: flex;
  flex-direction: column;
  gap: 14px;
  border-top: 1.5px solid #e3f1fa;
  border-bottom: 1.5px solid #e3f1fa;
  padding: 18px 0;
}

.note-item {
  display: flex;
  align-items: baseline;
  gap: 12px;
  font-size: 26px;
  font-weight: 500;
  line-height: 1.45;
  color: #243b53;
}

.note-bullet {
  color: #004b9b;
  font-weight: 800;
  font-size: 24px;
}

.note-item strong {
  color: #0a1c2e;
  font-weight: 800;
}

.action-row {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: stretch;
}

.action-pill {
  background: #004b9b;
  color: #ffffff;
  font-size: 26px;
  font-weight: 800;
  padding: 16px 28px;
  border-radius: 999px;
  text-align: center;
  letter-spacing: 0.3px;
}

.action-sub {
  font-size: 22px;
  font-weight: 600;
  color: #486581;
  text-align: center;
}
.action-sub b {
  color: #004b9b;
}
`;

function renderPage(logo, bodyHtml, slideNum, totalSlides, swipeText = "Vuốt tiếp") {
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  ${FONT_LINK}
  <style>${CSS}</style>
</head>
<body>
  <header>
    <img src="${logo}" alt="UpWind">
    <div>
      <div class="brand">UpWind</div>
      <div class="series">IELTS &amp; Self Study</div>
    </div>
    <div class="chip">Band 4.0 → 5.5</div>
  </header>

  <main>
    ${bodyHtml}
  </main>

  <div class="bottom-bar">
    <div class="dots-pill">${slideNum}/${totalSlides}</div>
    ${swipeText ? `<div class="swipe-pill">${swipeText} ${icon(UI.swipe, 26, 2.6)}</div>` : ""}
  </div>
</body>
</html>`;
}

const SLIDES = [
  // Slide 1: Cover
  {
    swipe: "Xem 5 bẫy",
    html: `
      <div class="tag orange">${icon(UI.challenge, 26)} IELTS READING · TƯ DUY</div>
      <h1 class="h1">
        5 lỗi tư duy logic khiến điểm kẹt ở <span>band 4.0</span>
      </h1>
      <div class="card highlight" style="margin-top: 10px; padding: 26px 30px;">
        <div class="card-text" style="font-size: 33px; line-height: 1.45;">
          Đa phần bạn nghĩ mình kẹt vì <b>thiếu từ vựng</b>? Nhưng ngay cả khi tra hết từng chữ, bạn vẫn làm sai <b>50% số câu</b>!
        </div>
      </div>
      <div class="card" style="margin-top: 16px; padding: 22px 28px;">
        <div class="card-text" style="font-size: 29px; color: #004b9b; line-height: 1.4;">
          💡 Đề thi IELTS không đo vốn từ đơn thuần.<br>Đề thi đo <b>thao tác phản xạ của não bộ</b>.
        </div>
      </div>
    `
  },

  // Slide 2: Lỗi 1 - Bẫy trùng mặt chữ
  {
    swipe: "Lỗi 02 / 05",
    html: `
      <div class="tag">${icon(UI.trap, 26)} BẪY 01 / 05</div>
      <h2 class="h2">Bẫy trùng từ mặt chữ</h2>
      
      <div class="card-stack">
        <div class="card bad">
          <div class="card-label bad">❌ Phản xạ 4.0:</div>
          <div class="card-text">Thấy từ trong câu hỏi giống hệt một từ ở đoạn văn là vội vàng chọn luôn.</div>
        </div>

        <div class="card good">
          <div class="card-label good">✅ Tư duy 5.5+:</div>
          <div class="card-text">Từ vựng giống 100% thường là <b>bẫy lạc hướng</b> (Distractor). Đáp án đúng <u>luôn được paraphrase</u>!</div>
        </div>

        <div class="exam-snippet">
          <div class="snippet-label">Ví dụ đề thi</div>
          <div class="snippet-quote">
            Bài đọc: “...the annual marathon was <mark>called off</mark>.”<br>
            Câu hỏi: “The marathon took place.”
          </div>
          <div class="snippet-verdict">
            <span class="badge-ans">Đáp án: FALSE</span>
            <span>called off = bị hủy, ngược hoàn toàn với took place!</span>
          </div>
        </div>
      </div>
    `
  },

  // Slide 3: Lỗi 2 - Đánh đồng mức độ
  {
    swipe: "Lỗi 03 / 05",
    html: `
      <div class="tag">${icon(UI.toolkit, 26)} BẪY 02 / 05</div>
      <h2 class="h2">Đánh đồng mức độ &amp; số lượng</h2>

      <div class="scale-stack">
        <div class="scale-row">
          <div class="scale-tag">CẤP 1</div>
          <div class="scale-info"><b>May / Tend to:</b> Có thể, mang tính phỏng đoán</div>
        </div>
        <div class="scale-row">
          <div class="scale-tag">CẤP 2</div>
          <div class="scale-info"><b>Often / Likely:</b> Phổ biến, khả năng cao</div>
        </div>
        <div class="scale-row active">
          <div class="scale-tag">CẤP 3</div>
          <div class="scale-info"><b>All / Certain:</b> Khẳng định chắc chắn 100%</div>
        </div>
      </div>

      <div class="card bad">
        <div class="card-text" style="font-size: 28px;">
          ❌ Coi <i>“nhiều người nghĩ vậy”</i> giống như <i>“chắc chắn 100%”</i> $\rightarrow$ Trượt 1 nấc thang đo là logic đảo ngược sang <b>FALSE</b>!
        </div>
      </div>

      <div class="exam-snippet" style="margin-top: 10px;">
        <div class="snippet-quote" style="font-size: 25px;">
          Bài: “Many think solar <mark>may</mark> dominate.” ➜ Đề: “Scientists are <mark>certain</mark>...” $\rightarrow$ <b>FALSE</b>
        </div>
      </div>
    `
  },

  // Slide 4: Lỗi 3 - Suy diễn kiến thức ngoài đời
  {
    swipe: "Lỗi 04 / 05",
    html: `
      <div class="tag">${icon(UI.literal, 26)} BẪY 03 / 05</div>
      <h2 class="h2">Suy diễn theo đời thực</h2>

      <div class="card-stack">
        <div class="card bad">
          <div class="card-label bad">❌ Logic ngoài đời:</div>
          <div class="card-text">Ăn nhiều rau củ giúp tim mạch khỏe mạnh hơn là điều hiển nhiên ai cũng biết.</div>
        </div>

        <div class="card good">
          <div class="card-label good">✅ Luật bài thi IELTS:</div>
          <div class="card-text">Bài đọc chỉ nói giảm béo phì, <u>không nhắc tới tim</u> $\rightarrow$ Bắt buộc chọn <b>NOT GIVEN</b>!</div>
        </div>

        <div class="card highlight">
          <div class="card-label blue">📌 Quy tắc vàng UpWind:</div>
          <div class="card-text" style="font-size: 28px;">
            Thứ gì ngoài đời đúng như chân lý nhưng <b>không in trên mặt giấy</b> thì trong phòng thi nó không tồn tại!
          </div>
        </div>
      </div>
    `
  },

  // Slide 5: Lỗi 4 - Nhầm lẫn quan hệ Nhân - Quả
  {
    swipe: "Lỗi 05 / 05",
    html: `
      <div class="tag">${icon(UI.trap, 26)} BẪY 04 / 05</div>
      <h2 class="h2">Nhầm “Đi cùng” thành “Gây ra”</h2>

      <div class="card-stack">
        <div class="card bad">
          <div class="card-label bad">❌ Ảo giác tư duy:</div>
          <div class="card-text">Thấy hai sự việc nằm chung một câu liền mặc định việc này là nguyên nhân của việc kia.</div>
        </div>

        <div class="exam-snippet">
          <div class="snippet-label">Bẫy đề thi kinh điển</div>
          <div class="snippet-quote">
            Bài đọc: “<mark>During</mark> the crisis, university enrollment also increased.”<br>
            Câu hỏi: “The crisis <u>caused</u> more enrollment.”
          </div>
          <div class="snippet-verdict">
            <span class="badge-ans blue">Đáp án: NOT GIVEN</span>
            <span>“During” chỉ trùng thời điểm, không chứng minh nhân quả!</span>
          </div>
        </div>

        <div class="card good">
          <div class="card-text" style="font-size: 27px;">
            💡 Muốn chọn Nguyên nhân, bắt buộc phải có từ nối: <b>lead to, trigger, result from, because</b>.
          </div>
        </div>
      </div>
    `
  },

  // Slide 6: Lỗi 5 - Dịch từng chữ làm tràn bộ nhớ
  {
    swipe: "Cách tự sửa",
    html: `
      <div class="tag">${icon(UI.story, 26)} BẪY 05 / 05</div>
      <h2 class="h2">Dịch từng chữ làm quá tải não</h2>

      <div class="card-stack">
        <div class="card bad">
          <div class="card-label bad">❌ Đọc dịch từ trái sang phải:</div>
          <div class="card-text">Gặp từ lạ là đứng hình; đọc xong đuôi câu thì quên mất đầu câu nói gì!</div>
        </div>

        <div class="card good">
          <div class="card-label good">✅ Kỹ năng “Gọt củ cải” (Tách xương câu):</div>
          <div class="card-text">Chỉ trích xuất đúng 3 thành phần chính: <b>[Ai] + [Làm gì] + [Cái gì]</b> trong 5 giây đầu!</div>
        </div>

        <div class="exam-snippet">
          <div class="snippet-label">Ví dụ câu 3 dòng phức tạp</div>
          <div class="snippet-quote" style="font-size: 25px; color: #829ab1;">
            The unexpected <b style="color:#004b9b; background:#ffd166; padding:2px 6px; border-radius:4px;">discovery of tools</b> in caves <b style="color:#004b9b; background:#ffd166; padding:2px 6px; border-radius:4px;">challenged</b> accepted <b style="color:#004b9b; background:#ffd166; padding:2px 6px; border-radius:4px;">timelines</b>.
          </div>
          <div class="snippet-verdict" style="color: #004b9b;">
            <span class="badge-ans blue">Bộ xương câu</span>
            <span>Discovery challenged timelines (Phát hiện mới đảo lộn dòng thời gian).</span>
          </div>
        </div>
      </div>
    `
  },

  // Slide 7: Mẫu Error Log chẩn đoán tư duy
  {
    swipe: "Lời nhắn cuối",
    html: `
      <div class="tag orange">${icon(UI.save, 26)} PHƯƠNG PHÁP TỰ HỌC</div>
      <h2 class="h2" style="font-size: 44px; margin-bottom: 16px;">
        Đừng chỉ đếm đúng/sai.<br>Hãy ghi lại bệnh tư duy!
      </h2>

      <div class="log-list">
        <div class="log-item">
          <div class="log-id">Q04</div>
          <div class="log-body">
            <div class="log-ans"><span class="wrong">TRUE</span> ➔ <span class="right">NOT GIVEN</span></div>
            <div class="log-diag">Suy diễn theo đời thực (bài không hề nhắc tới tim).</div>
          </div>
        </div>

        <div class="log-item">
          <div class="log-id">Q09</div>
          <div class="log-body">
            <div class="log-ans"><span class="wrong">B</span> ➔ <span class="right">D</span></div>
            <div class="log-diag">Bị hút vào từ copy nguyên xi (Word-matching trap).</div>
          </div>
        </div>

        <div class="log-item">
          <div class="log-id">Q14</div>
          <div class="log-body">
            <div class="log-ans"><span class="wrong">TRUE</span> ➔ <span class="right">FALSE</span></div>
            <div class="log-diag">Bỏ qua từ chỉ mức độ (“many” bị tráo thành “certain”).</div>
          </div>
        </div>
      </div>

      <div class="card highlight" style="margin-top: 16px; padding: 18px 24px;">
        <div class="card-text" style="font-size: 28px; color: #004b9b; text-align: center;">
          “Sửa được tư duy logic thì đề nào bạn cũng tự xử lý được!”
        </div>
      </div>
    `
  },

  // Slide 8: Lời nhắn cuối (1 GIẢNG VIÊN + LỚP NHÓM NHỎ)
  {
    swipe: "",
    html: `
      <div class="tag">${icon(UI.literal, 26)} LỜI NHẮN TỪ UPWIND</div>
      
      <div class="editorial-note-card">
        <h2 class="note-lead">
          Meeting 1-1 miễn phí: <em>Thi thử &amp; tư vấn</em> cùng giảng viên
        </h2>

        <div class="note-points">
          <div class="note-item">
            <span class="note-bullet">✦</span>
            <span><strong>Thi thử &amp; tư vấn 1-1:</strong> Trực tiếp cùng giảng viên UpWind để mổ xẻ điểm nghẽn bài làm của bạn.</span>
          </div>
          <div class="note-item">
            <span class="note-bullet">✦</span>
            <span><strong>Dành cho bạn muốn tìm hiểu lớp nhóm nhỏ:</strong> Lớp IELTS online 4.0 → 5.5+ với tối đa đúng 8 học viên.</span>
          </div>
          <div class="note-item">
            <span class="note-bullet">✦</span>
            <span><strong>Hoàn toàn miễn phí:</strong> Buổi test chẩn đoán để xét sự phù hợp, không chèo kéo hay ép sale.</span>
          </div>
        </div>

        <div class="action-row">
          <div class="action-pill">
            Inbox cho tụi mình để book lịch hẹn nhé!
          </div>
          <div class="action-sub">
            Tìm hiểu thêm về lớp học tại: <b>upwind.asia/ielts-foundation</b>
          </div>
        </div>
      </div>

      <div style="margin-top: 22px; text-align: center; font-size: 22px; font-weight: 700; color: #627d98;">
        UpWind - IELTS &amp; Self Study · Lấy điểm thật, học cách tự đi
      </div>
    `
  }
];

async function main() {
  const dir = path.join(OUT_DIR, "carousel", "reading-5-loi-tu-duy-4x5");
  ensureDir(dir);

  console.log(`Generating redesigned 4:5 carousel (${CW}x${CH}) with 1 teacher CTA to: ${dir}`);

  const logoFile = path.join(ROOT_DIR, "../../public/favicon.svg");
  const logo = "data:image/svg+xml;base64," + fs.readFileSync(logoFile).toString("base64");

  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ viewport: { width: CW, height: CH } });
    const total = SLIDES.length;

    for (let i = 0; i < total; i++) {
      const s = SLIDES[i];
      const html = renderPage(logo, s.html, i + 1, total, s.swipe);
      await page.setContent(html, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);

      // Check overflow
      const overflow = await page.evaluate(() => {
        const m = document.querySelector("main");
        return m.scrollHeight > m.clientHeight + 4 || m.scrollWidth > m.clientWidth + 4;
      });
      if (overflow) {
        console.warn(`  ! Slide ${i + 1} overflows main area in 4:5!`);
      }

      const outName = `${String(i + 1).padStart(2, "0")}.png`;
      const outPath = path.join(dir, outName);
      await page.screenshot({ path: outPath });
      console.log(`  ✓ Rendered slide ${outName} (1080x1350, 4:5)`);
    }

    const captionContent = `--- [POST 1: BÀI ĐĂNG CHÍNH ĐÍNH KÈM ẢNH] ---

Đừng vội nghĩ mình dốt tiếng Anh chỉ vì bài Reading gạch đỏ chi chít.

Cảm giác cày mãi không lên band dễ làm mình hoài nghi bản thân ghê gớm. Nhưng thật ra bạn không thiếu từ đâu, chỉ là não đang xử lý đề theo logic đời thường — thứ mà đề IELTS rất thích gài bẫy.

Vuốt ảnh để gỡ 5 nếp tư duy này nhé 🧵👇


--- [POST 2: THREAD NỐI TIẾP / REPLY BÌNH LUẬN] ---

Tụi mình đang mở meeting 1-1 miễn phí thi thử và tư vấn 1-1 với giảng viên cho các bạn muốn tìm hiểu về lớp IELTS nhóm nhỏ của tụi mình.

Inbox cho tụi mình để book lịch và tìm hiểu thêm nha:
Tìm hiểu thêm về lớp học tại: https://upwind.asia/ielts-foundation/
`;

    fs.writeFileSync(path.join(dir, "caption.txt"), captionContent, "utf8");
    console.log(`✓ Wrote caption.txt`);
    console.log(`\n🎉 Success! All 8 slides rendered cleanly into ${path.relative(ROOT_DIR, dir)}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("Error generating carousel:", err);
  process.exit(1);
});
