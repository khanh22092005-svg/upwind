// Turns one root family into an ordered list of scenes: { kind, say, hold, html }.
// `say` is the narration; {{...}} marks English, voiced by the English voice (see make-video.mjs).
// Narration is written so English always sits at a clean boundary ("Vì vậy, {{erupt}} nghĩa là ..."),
// never glued mid-syllable, so the spliced audio sounds natural.
import { COLORS, KIND_VI, esc, plain, coloredWord, highlight, blank } from "./common.mjs";
import { offerSay, offerHtml } from "./offer.mjs";
import { icon, UI_ICONS as UI } from "./icons.mjs";
import { animEmoji } from "./emoji.mjs";

const POS_VI = { "n.": "danh từ", "v.": "động từ", "adj.": "tính từ", "adv.": "trạng từ" };
export const posVi = (pos) => pos.split("/").map((p) => POS_VI[p.trim()] ?? p.trim()).join(" và ");
// Force colour (emoji) presentation, e.g. 🎶 otherwise renders as a grey text glyph.
export const emo = (e) => (e.includes("️") ? e : e + "️");
const mainRoot = (f) => f.root.split("/")[0].trim();
const clean = (t) => t.replace(/[()]/g, "");

/** First sense of a meaning, for spoken lines ("chiết xuất, trích ra; đoạn trích" -> "chiết xuất"). */
export const shortMeaning = (m) => m.split(/[;,(]/)[0].trim();
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** Escape text but allow <b>...</b> tags for keyword emphasis in story cards. */
const escAllowB = (s = "") =>
  esc(s).replace(/&lt;b&gt;(.*?)&lt;\/b&gt;/g, "<b>$1</b>");

function splitSay(w) {
  if (w.split_say) return w.split_say;
  if (w.literal) {
    const pre = w.parts.find((p) => p.k === "pre");
    const root = w.parts.find((p) => p.k === "root");
    const suf = w.parts.filter((p) => p.k === "suf");
    const note = (p) => (p.note ? `, ${p.note},` : "");
    return pre
      ? `Tiền tố {{${clean(pre.t)}}}${note(pre)} nghĩa là ${pre.vi}. Ghép với gốc {{${clean(root.t)}}} là ${root.vi}, ta có {{${w.word}}}. Nghĩa đen là ${w.literal}.`
      : `Gốc {{${clean(root.t)}}} là ${root.vi}. Thêm hậu tố {{${suf[0].t}}}, chỉ ${suf[0].vi}, ta có {{${w.word}}}. Nghĩa đen là ${w.literal}.`;
  }
  const pre = w.parts.find((p) => p.k === "pre");
  const root = w.parts.find((p) => p.k === "root");
  const suf = w.parts.filter((p) => p.k === "suf");
  const s = pre
    ? `{{${clean(pre.t)}}} là tiền tố, nghĩa là ${pre.vi}. {{${clean(root.t)}}} là gốc từ, nghĩa là ${root.vi}.`
    : `{{${clean(root.t)}}} là gốc từ, nghĩa là ${root.vi}. Thêm hậu tố {{${suf[0].t}}}, chỉ ${suf[0].vi}.`;
  return `${s} Hãy tưởng tượng: ${w.story}.`;
}

function meaningSay(w) {
  if (w.meaning_say) return w.meaning_say;
  let s = `${w.literal ? `${cap(w.story)}. ` : ""}Vì vậy, {{${w.word}}} nghĩa là ${w.meaning}.`;
  for (const r of (w.related ?? []).slice(0, 2)) s += ` {{${r.w}}} là ${posVi(r.pos)}, nghĩa là ${r.vi}.`;
  if (w.trap) s += ` ${w.trap}`;
  return s;
}

/* ---------- visual blocks ---------- */

export function partsBlocks(w, animate = true) {
  const n = w.parts.length;
  const a = (cls) => (animate ? cls : "");
  return `<div class="parts">${w.parts
    .map((p, i) => {
      const dir = i === 0 && n > 1 ? "a-left" : i === n - 1 ? "a-right" : "a-drop";
      return `<div class="part">
        <div class="tile ${a(dir)}" style="--c:${COLORS[p.k]};--i:${i * 2}">${esc(p.t)}</div>
        <div class="kind ${a("a-up")}" style="--i:${i * 2 + 3}">${KIND_VI[p.k]}</div>
        <div class="gloss ${a("a-up")}" style="--i:${i * 2 + 4}">${esc(p.vi ?? "")}</div>
      </div>`;
    })
    .join(`<div class="plus ${a("a-pop")}" style="--i:2">+</div>`)}</div>`;
}

/** The word assembled from its parts: each part slides in from its side and snaps together. */
function mergedWord(w) {
  const n = w.parts.length;
  return w.parts
    .map((p, i) => {
      const dx = n === 1 ? 0 : Math.round(((i - (n - 1) / 2) / ((n - 1) / 2)) * 220);
      return `<span class="a-merge" style="color:${COLORS[p.k]};--dx:${dx}px">${esc(p.t)}</span>`;
    })
    .join("");
}

/** Sentence revealed word by word; the target word's highlight pops a beat later. */
function wordByWord(sentence, word) {
  return highlight(sentence, word)
    .split(/(<mark>.*?<\/mark>|\s+)/)
    .filter((t) => t && !/^\s+$/.test(t))
    .map((t, i, all) => {
      let inner = t.startsWith("<mark>") ? t.replace("<mark>", `<mark class="a-pop" style="--i:${i};--d:300ms">`) : t;
      if (i === 0) inner = "“" + inner;
      if (i === all.length - 1) inner += "”";
      return `<span class="a-word" style="--i:${i}">${inner}</span>`;
    })
    .join(" ");
}

/** Progress dots for the 7-chapter daily story arc. */
function chapterBar(w, idx, total) {
  const dots = Array.from({ length: total }, (_, k) =>
    `<span class="s-cdot ${k < idx ? "done" : k === idx ? "now" : ""}"></span>`
  ).join("");
  return `<div class="s-chap-bar a-up">
    <div class="s-chap-badge">${esc(w.chapter ?? `Tình huống ${idx + 1}/${total}`)}</div>
    <div class="s-chap-dots">${dots}</div>
  </div>`;
}

/** Build the new storytelling scenes when `f.story_mode` is true. */
function buildStoryScenes(f, opts = {}) {
  const words = f.words.slice(opts.from ?? 0, (opts.from ?? 0) + (opts.max ?? f.words.length));
  const total = words.length;
  const root = mainRoot(f);
  const scenes = [];
  const forms = words.flatMap((w) => [w.word, ...(w.related ?? []).map((r) => r.w)]);
  const nForms = forms.length;

  // 1A. Disruption Pain Hook (0:00 - 0:09)
  scenes.push({
    kind: "pain",
    say: f.pain_say,
    hold: 0.25,
    html: `<div class="s-pain">
      <div class="s-pain-tag a-stamp">${icon(UI.trap, 38, 2.2)} NỖI ĐAU CỦA 90% NGƯỜI HỌC</div>
      <div class="s-pain-h1 a-slam" style="--d:150ms">Tại sao cày cả trăm từ…<br>mà cứ <em>học trước quên sau</em>?</div>
      <div class="a-drop" style="--d:350ms">${animEmoji({ anim: "1f635_200d_1f4ab", emoji: "😵‍💫" }, 165)}</div>
      <div class="s-vs-grid">
        <div class="s-vs-box bad a-left" style="--d:550ms">
          <div class="s-vs-ico">✕</div>
          <div>
            <div class="s-vs-lbl">Cách học vẹt cũ</div>
            <div class="s-vs-txt">Nhồi từng chữ rời rạc → <b>Não từ chối ghi nhớ!</b></div>
          </div>
        </div>
        <div class="s-vs-box good a-right" style="--d:950ms">
          <div class="s-vs-ico">✓</div>
          <div>
            <div class="s-vs-lbl">Giải mã gốc từ Latin</div>
            <div class="s-vs-txt">Nắm đúng <b>1 sợi dây</b> → Lôi ra cả chùm <b>${nForms} từ</b> nhẹ tênh!</div>
          </div>
        </div>
      </div>
    </div>`,
  });

  // 1B. The "One String = 12 Words" Promise (0:09 - 0:18)
  const mainSet = new Set(words.map((w) => w.word));
  const ropeChips = forms
    .map((x, i) => `<span class="s-rchip ${mainSet.has(x) ? "main" : ""} a-pop" style="--i:${i};--d:450ms">${esc(x)}</span>`)
    .join("");
  scenes.push({
    kind: "hook",
    say: f.hook_say,
    hold: 0.25,
    nForms,
    html: `<div class="s-key">
      <div class="s-key-kicker a-stamp">${icon(UI.literal, 38, 2.2)} CHIẾC CHÌA KHÓA VẠN NĂNG</div>
      <div class="s-key-big a-slam" style="--d:150ms">1 sợi dây <span>${esc(root)}</span></div>
      <div class="s-key-sub a-pop" style="--d:350ms">= Mở khóa trọn bộ ${nForms} từ IELTS</div>
      <div class="s-rope-web a-up" style="--d:500ms">
        <div class="s-rope-title">Chùm từ vựng cùng chung 1 sợi dây</div>
        <div class="s-rope-chips">${ropeChips}</div>
      </div>
      <div class="s-key-tease a-stamp" style="--d:1700ms">${icon(UI.challenge, 42)} Xem đến cuối: thử thách phản xạ</div>
    </div>`,
  });

  // 2. Master Root + 1-Day Story Journey Map (0:18 - 0:30)
  const daySteps = words
    .map((w, i) => `<div class="s-day-step a-up" style="--i:${i};--d:650ms"><span>${esc(w.step_label ?? w.chapter ?? `#${i + 1}`)}</span><b>${esc(w.word)}</b></div>`)
    .join("");
  scenes.push({
    kind: "root",
    say: f.root_say,
    hold: 0.3,
    html: `<div class="s-root">
      <div class="s-root-top a-drop">
        <div>${animEmoji(f, 185)}</div>
        <div class="s-root-info">
          <div class="s-root-origin">${esc(f.origin)}</div>
          <div class="s-root-word">${esc(f.root)}</div>
          <div class="s-root-core a-pop" style="--d:350ms">= ${esc(f.core.toUpperCase())}</div>
        </div>
      </div>
      <div class="s-day-map a-up" style="--d:500ms">
        <div class="s-day-head">${icon(UI.story, 34, 2.2)} 1 Ngày Của Bạn = Trò Chơi Kéo Co Với Thế Giới</div>
        <div class="s-day-grid">${daySteps}</div>
      </div>
    </div>`,
  });

  // 3. Each word in 2 dynamic storytelling beats:
  //    Beat A (story-birth): Real-life story scene + prefix/root formula -> literal meaning
  //    Beat B (word-mastery): Merged word + senses/family + IELTS example in action
  words.forEach((w, i) => {
    const fparts = w.parts
      .map((p, k) => {
        const dir = k === 0 && w.parts.length > 1 ? "a-left" : "a-right";
        return `<div class="s-fpart ${dir}" style="--c:${COLORS[p.k]};--d:${550 + k * 200}ms">
          <div class="s-fpart-t">${esc(p.t)}</div>
          <div class="s-fpart-k">${KIND_VI[p.k]}</div>
          <div class="s-fpart-v">${esc(p.vi ?? "")}</div>
        </div>`;
      })
      .join(`<div class="s-fplus a-pop" style="--d:700ms">+</div>`);

    scenes.push({
      kind: "story",
      say: splitSay(w),
      hold: 0.25,
      html: `<div class="s-birth">
        ${chapterBar(w, i, total)}
        <div class="s-scene-box a-up" style="--d:150ms">
          <div class="s-scene-emo a-drop" style="--d:300ms">${animEmoji(w.anim ? w : f, 165)}</div>
          <div class="s-scene-body">
            <div class="s-scene-lbl">Câu chuyện #${i + 1}</div>
            <div class="s-scene-txt">${escAllowB(w.scene ?? w.story)}</div>
          </div>
        </div>
        <div class="s-formula-card a-up" style="--d:450ms">
          <div class="s-fparts">${fparts}</div>
          <div class="s-flit a-pop" style="--d:950ms">
            <span>Nghĩa đen</span> ${esc(w.literal ?? w.story)} ➔ ${esc(shortMeaning(w.meaning).toUpperCase())}
          </div>
        </div>
      </div>`,
    });

    const senseItems = (w.senses ?? []).map(
      (s, k) => `<div class="s-msense ${k % 2 ? "alt" : ""} a-up" style="--i:${k};--d:450ms"><b>${esc(s.tag)}</b> <span>${esc(s.desc)}</span></div>`
    );
    const relItems = (w.related ?? []).map(
      (r, k) => `<div class="s-msense ${k % 2 ? "alt" : ""} a-up" style="--i:${k + senseItems.length};--d:450ms"><b>${esc(r.w)} (${esc(r.pos)})</b> <span>= ${esc(r.vi)}</span></div>`
    );
    const allCards = [...senseItems, ...relItems].slice(0, 3).join("");

    scenes.push({
      kind: "mastery",
      say: `${meaningSay(w)} {{${w.example}}} ${w.example_vi}`,
      hold: 0.35,
      html: `<div class="s-mastery">
        ${chapterBar(w, i, total)}
        <div class="s-mhead a-up" style="--d:100ms">
          <div class="s-mword">${mergedWord(w)}</div>
          <div class="s-mmeta">${esc(w.ipa)} · <i>${esc(posVi(w.pos))}</i></div>
          <div><span class="s-mmean a-sweep" style="--d:350ms">= ${esc(w.meaning)}</span></div>
        </div>
        ${allCards ? `<div class="s-msenses">${allCards}</div>` : ""}
        <div class="s-mex a-up" style="--d:750ms">
          <div class="s-mex-lbl">Ứng dụng IELTS · ${esc(w.word)}</div>
          <div class="s-mex-en">${wordByWord(w.example, w.word)}</div>
          <div class="s-mex-vi a-up" style="--d:1200ms">${esc(w.example_vi)}</div>
        </div>
      </div>`,
    });
  });

  // 4. Mindmap Tug-of-War Recap
  const mapRows = words
    .map(
      (w, k) => `<div class="s-map-row a-left" style="--i:${k}">
        <span class="s-map-dir">${esc(w.dir_label ?? w.literal ?? "")}</span>
        <span class="s-map-w">${coloredWord(w)}</span>
        <span class="s-map-m">${esc(w.meaning)}</span>
      </div>`
    )
    .join("");
  scenes.push({
    kind: "recap",
    say: f.recap_say,
    hold: 1.8,
    html: `<div class="s-map">
      <div class="s-map-head a-up">
        <div class="s-map-title">Sơ đồ gốc <span>${esc(f.root)}</span> = ${esc(f.core)}</div>
        <div class="s-map-save a-pop" style="--d:400ms">${icon(UI.save, 30, 2.2)} Chụp màn hình</div>
      </div>
      <div class="s-map-grid">${mapRows}</div>
    </div>`,
  });

  // 5. Interactive Quiz
  const q = words[(opts.quizIndex ?? words.length - 1) % words.length];
  const others = words.filter((w) => w !== q).slice(0, 2);
  const options = [q, ...others].sort((a, b) => a.word.localeCompare(b.word));
  scenes.push({
    kind: "quiz",
    say: f.quiz_say ?? "Thử thách đây! Điền từ nào vào chỗ trống? Bình luận A, B hay C nhé!",
    hold: 1.8,
    quizAnswer: `${String.fromCharCode(65 + options.indexOf(q))}. ${q.word}`,
    quiz: { sentence: blank(q.example, q.word), options: options.map((o) => o.word) },
    html: `<div class="quiz">
      <div class="label a-stamp">${icon(UI.challenge, 40)} Thử thách phản xạ</div>
      <div class="en a-up" style="--d:200ms">“${esc(blank(q.example, q.word))}”</div>
      <div class="opts">${options.map((o, i) => `<div class="opt a-pop" style="--i:${i};--d:500ms"><b>${"ABC"[i]}</b> ${esc(o.word)}</div>`).join("")}</div>
      <div class="hint a-shake" style="--d:1000ms">${icon(UI.comment, 46)} Bình luận đáp án của bạn</div>
    </div>`,
  });

  // 6. CTA + Next Family Teaser
  const next = opts.next;
  const nw = next ? next.words.slice(0, 3) : [];
  const teaseHtml = next
    ? `<div class="nextroot a-slam" style="--d:350ms;color:${COLORS.root}">${esc(next.root)} ${animEmoji(next, 120)}</div>
      <div class="nextcore a-wipe" style="--d:650ms">= ${esc(next.core)}</div>
      <div class="nextwords">${nw.map((w, k) => `<span class="cw a-pop" style="--i:${k};--d:850ms">${esc(w.word)}</span>`).join("")}<span class="cw a-pop" style="--i:3;--d:850ms">…</span></div>`
    : "";
  scenes.push({
    kind: "cta",
    say: f.cta_say ?? offerSay(),
    hold: 0.8,
    html: `<div class="cta">
      ${teaseHtml ? `<div><span class="nexttag a-stamp" style="--d:200ms">TẬP SAU ${icon(UI.next, 44, 2.4)}</span></div>${teaseHtml}` : ""}
      ${offerHtml(1100)}
    </div>`,
  });

  return { scenes, words, quizAnswer: scenes.find((s) => s.kind === "quiz").quizAnswer };
}

export function buildScenes(f, opts = {}) {
  if (f.story_mode) return buildStoryScenes(f, opts);

  const words = f.words.slice(opts.from ?? 0, (opts.from ?? 0) + (opts.max ?? f.words.length));
  const total = words.length;
  const root = mainRoot(f);
  const scenes = [];
  const counter = (n) => `<div class="counter a-pop">${n}/${total}</div>`;

  // Every form counts: main words + their related forms (what the word wall shows).
  const forms = words.flatMap((w) => [w.word, ...(w.related ?? []).map((r) => r.w)]);
  const nForms = forms.length;

  // 0. Duo opener: two words of the family, two different meanings, one question ("Tại sao A…, còn B…?").
  const duo = (f.duo ?? []).map((x) => f.words.find((w) => w.word === x)).filter(Boolean);
  if (duo.length === 2) {
    const [a, b] = duo;
    const row = (w, k) => `<div class="duorow ${k ? "a-right" : "a-left"}" style="--d:${k * 900}ms">
        <div class="dword">${coloredWord(w)}</div>
        <div class="dmean a-sweep" style="--d:${k * 900 + 450}ms">= ${esc(shortMeaning(w.meaning))}</div></div>`;
    scenes.push({
      kind: "duo",
      say: f.duo_say ?? `Tại sao {{${a.word}}} nghĩa là ${shortMeaning(a.meaning)}, còn {{${b.word}}} lại nghĩa là ${shortMeaning(b.meaning)}?`,
      hold: 0.3,
      html: `<div class="duo">
        <div class="tag a-stamp">${icon(UI.challenge, 44)} TẠI SAO?</div>
        ${row(a, 0)}
        <div class="vs a-pop" style="--d:700ms">còn</div>
        ${row(b, 1)}
        <div class="qmark a-slam" style="--d:2000ms">?</div>
      </div>`,
    });
  }

  // 0b. Bait (only when there is no duo)
  if (f.bait && duo.length !== 2) {
    scenes.push({
      kind: "bait",
      say: `Ít ai biết: ${f.bait.say}`,
      hold: 0.2,
      html: `<div class="bait">
        <div class="tag a-stamp">${icon(UI.literal, 44)} ÍT AI BIẾT</div>
        <div class="bword a-slam" style="--d:150ms">${esc(f.bait.word)}</div>
        <div class="nl a-up" style="--d:500ms">nghĩa đen là...</div>
        <div class="a-pop" style="--d:900ms"><span class="lit a-sweep a-shake" style="--d:1100ms">${esc(f.bait.literal)}</span></div>
        <div class="a-pop" style="--d:1250ms">${animEmoji(f, 230)}</div>
      </div>`,
    });
  }

  // 1. Hook: "1 gốc = N từ" + the full word wall + tease of the end-of-video challenge
  const cloud = forms.map((x, i) => `<span class="cw a-pop" style="--i:${i};--d:700ms">${esc(x)}</span>`).join("");
  scenes.push({
    kind: "hook",
    say: f.hook_say ? f.hook_say : duo.length === 2
      ? `Chỉ trong một video, bạn nhớ luôn ${nForms} từ sau đây. Xem hết video, có thử thách cho bạn đấy!`
      : `${f.hook} Chỉ một gốc từ, bạn nhớ luôn ${nForms} từ. Xem hết video, có thử thách cho bạn đấy!`,
    nForms,
    html: `<div class="hook">
      <div class="big1 a-slam">1 gốc <span style="color:${COLORS.root}">${esc(root)}</span></div>
      <div class="big2 a-pop" style="--d:350ms">= ${nForms} từ</div>
      ${duo.length === 2 ? "" : `<div class="q a-up" style="--d:550ms">${esc(plain(f.hook))}</div>`}
      <div class="cloud">${cloud}</div>
      <div class="tease a-stamp" style="--d:2000ms">${icon(UI.challenge, 44)} Xem hết: thử thách cuối video</div>
    </div>`,
  });

  // 2. The root itself
  scenes.push({
    kind: "root",
    say: f.root_say ?? `Tất cả đều có chung một gốc từ: {{${f.say_root ?? root}}}. {{${f.origin.replace(/^(Latin|Greek)\s*/, "")}}} trong tiếng ${/^Greek/.test(f.origin) ? "Hy Lạp" : "La-tinh"}, nghĩa cốt lõi là ${f.core}. Hãy tưởng tượng ${f.image}.`,
    html: `<div class="rootcard">
      <div class="a-drop">${animEmoji(f, 250)}</div>
      <div class="rootword a-slam" style="color:${COLORS.root};--d:200ms">${esc(f.root)}</div>
      <div class="origin a-up" style="--d:500ms">${esc(f.origin)}</div>
      <div class="core a-wipe" style="--d:650ms">= ${esc(f.core)}</div>
      <div class="image a-up" style="--d:900ms">${esc(f.image)}</div>
    </div>`,
  });

  // 3. Each word: split -> meaning -> example
  words.forEach((w, i) => {
    const n = i + 1;
    scenes.push({
      kind: "split",
      say: splitSay(w),
      html: `${counter(n)}<div class="split">
        ${partsBlocks(w)}
        <div class="a-drop" style="--d:700ms">${animEmoji(w.anim ? w : f, 260)}</div>
        ${w.literal
          ? `<div class="literal a-up" style="--d:900ms"><span class="lbl">Nghĩa đen</span> <span class="a-sweep" style="--d:1200ms">${esc(w.literal)}</span></div>`
          : `<div class="story a-up" style="--d:900ms">${esc(w.story)}</div>`}
      </div>`,
    });
    const rel = (w.related ?? [])
      .map((r, k) => `<div class="rel a-up" style="--i:${k};--d:800ms"><b>${esc(r.w)}</b> <i>${esc(r.pos)}</i> ${esc(r.vi)}</div>`)
      .join("");
    scenes.push({
      kind: "meaning",
      say: meaningSay(w),
      html: `${counter(n)}<div class="meaning">
        <div class="word">${mergedWord(w)}</div>
        <div class="ipa a-up" style="--d:350ms">${esc(w.ipa)} · <i>${esc(w.pos)}</i></div>
        ${w.literal ? `<div class="bridge a-up" style="--d:400ms">${esc(cap(w.story))}</div>` : ""}
        <div class="a-pop" style="--d:450ms"><span class="mean a-sweep" style="--d:700ms">${esc(w.meaning)}</span></div>
        ${rel ? `<div class="rels">${rel}</div>` : ""}
        ${w.trap ? `<div class="trap a-shake" style="--d:1100ms">${icon(UI.trap, 44)} ${esc(plain(w.trap))}</div>` : ""}
      </div>`,
    });
    scenes.push({
      kind: "example",
      say: w.example_say ?? `{{${w.example}}} ${w.example_vi}`,
      hold: 0.7,
      caption: w.example_vi,
      html: `${counter(n)}<div class="example">
        <div class="label a-up">Ví dụ · ${esc(w.word)}</div>
        <div class="en">${wordByWord(w.example, w.word)}</div>
        <div class="vi a-up" style="--d:1400ms">${esc(w.example_vi)}</div>
      </div>`,
    });
  });

  // 4. Recap table
  scenes.push({
    kind: "recap",
    say: f.recap_say ?? `Ôn lại nhanh ${total} từ chính nhé. Chụp màn hình lại để học!`,
    hold: 2.5,
    html: `<div class="recap"><div class="title a-up">Gốc <span style="color:${COLORS.root}">${esc(f.root)}</span> = ${esc(f.core)}</div>
      <div class="rows">${words
        .map((w, k) => `<div class="row a-left" style="--i:${k}"><span class="w">${coloredWord(w)}</span><span class="p">${esc(w.pos)}</span><span>${esc(w.meaning)}</span></div>`)
        .join("")}</div></div>`,
  });

  // 5. Quiz (answer goes in the pinned comment, which drives comments)
  const q = words[(opts.quizIndex ?? words.length - 1) % words.length];
  const others = words.filter((w) => w !== q).slice(0, 2);
  const options = [q, ...others].sort((a, b) => a.word.localeCompare(b.word));
  scenes.push({
    kind: "quiz",
    say: f.quiz_say ?? "Thử thách đây! Điền từ nào vào chỗ trống? Bình luận A, B hay C nhé!",
    hold: 2.5,
    quizAnswer: `${String.fromCharCode(65 + options.indexOf(q))}. ${q.word}`,
    quiz: { sentence: blank(q.example, q.word), options: options.map((o) => o.word) },
    html: `<div class="quiz">
      <div class="label a-stamp">${icon(UI.challenge, 40)} Thử thách</div>
      <div class="en a-up" style="--d:200ms">“${esc(blank(q.example, q.word))}”</div>
      <div class="opts">${options.map((o, i) => `<div class="opt a-pop" style="--i:${i};--d:500ms"><b>${"ABC"[i]}</b> ${esc(o.word)}</div>`).join("")}</div>
      <div class="hint a-shake" style="--d:1000ms">${icon(UI.comment, 46)} Bình luận đáp án của bạn</div>
    </div>`,
  });

  // 6. CTA: tease the next video (next family, or the next part), then ask for the follow
  const next = opts.next;
  const nextPart = opts.part?.hasNext;
  let teaseSay, teaseHtml;
  if (nextPart) {
    const nw = f.words.slice((opts.from ?? 0) + total, (opts.from ?? 0) + total + 3);
    teaseSay = `Phần ${opts.part.n + 1} có thêm ${nw.length} từ nữa cùng gốc này. ${offerSay()}`;
    teaseHtml = `<div class="nextroot a-slam" style="--d:350ms;color:${COLORS.root}">Phần ${opts.part.n + 1}</div>
      <div class="nextwords">${nw.map((w, k) => `<span class="cw a-pop" style="--i:${k};--d:800ms">${esc(w.word)}</span>`).join("")}</div>`;
  } else if (next) {
    const nr = mainRoot(next);
    const nw = next.words.slice(0, 3);
    teaseSay = `Tập sau: gốc từ mang nghĩa ${next.core}, thêm ${next.words.reduce((n, w) => n + 1 + (w.related?.length ?? 0), 0)} từ mới. ${offerSay()}`;
    teaseHtml = `<div class="nextroot a-slam" style="--d:350ms;color:${COLORS.root}">${esc(next.root)} ${animEmoji(next, 120)}</div>
      <div class="nextcore a-wipe" style="--d:650ms">= ${esc(next.core)}</div>
      <div class="nextwords">${nw.map((w, k) => `<span class="cw a-pop" style="--i:${k};--d:850ms">${esc(w.word)}</span>`).join("")}<span class="cw a-pop" style="--i:3;--d:850ms">…</span></div>`;
  } else {
    teaseSay = offerSay();
    teaseHtml = "";
  }
  scenes.push({
    kind: "cta",
    say: f.cta_say ?? teaseSay,
    hold: 1,
    html: `<div class="cta">
      ${teaseHtml ? `<div><span class="nexttag a-stamp" style="--d:200ms">${nextPart ? "PHẦN SAU" : "TẬP SAU"} ${icon(UI.next, 44, 2.4)}</span></div>${teaseHtml}` : ""}
      ${offerHtml(1300)}
    </div>`,
  });

  return { scenes, words, quizAnswer: scenes.find((s) => s.kind === "quiz").quizAnswer };
}
