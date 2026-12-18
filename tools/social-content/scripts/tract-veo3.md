# Veo 3 Prompt Pack: Học Từ Từ Gốc — TRACT (UpWind Design System Edition)

> **Design System Source:** UpWind Design System (`https://claude.ai/artifact/PjeHaua7DZGMU2VGmf56aR` / [`src/intensive/index.css`](../../src/intensive/index.css) & [`src/intensive/ui.tsx`](../../src/intensive/ui.tsx))  
> **Format:** 9:16 Vertical (`1080×1920`), 8 seconds per clip (10 clips = 80s visual track)  
> **Official Brand Mark:** Circular blue ring (`#004B9B`), one right-triangle sail on left of vertical mast (`#004B9B`), two curved waves underneath (upper wave `#004B9B`, lower wave `#6AC5E8`), paired with **`UpWind`** set in **Lora** serif (`600`)  
> **Theme Palette (OKLCH → Hex):**
> - **Canvas / Surfaces:** Pure White `#FFFFFF` (`--uw-white`) + Soft Sky Tint `#EEF6FC` (`--uw-blue-100`, `oklch(0.96 0.022 235)`) + Hairline Border `#DCE7F0` (`--uw-line`)
> - **Brand Blues:** Deep Navy `#003371` (`--uw-blue-900`) · Primary Sail Blue `#004B9B` (`--uw-blue-700`) · Ocean Accent `#2581C4` (`--uw-blue-500`) · Sky Wave `#6AC5E8` (`--uw-blue-400`)
> - **Typography:** Editorial Serif **Lora** (`600–700`) for headlines/wordmark + Rounded Sans **Nunito** (`600–800`) for UI pills, stickers & body
> - **Word-Root Morpheme Colors:** Prefix = Warm Orange `#F2711C` (`--pre`) · Root = Primary Sail Blue `#004B9B` (`--root`) · Suffix = Emerald `#1A9C5B` (`--suf`)

---

## ⚠️ Important: How to Feed This into Veo 3 (And Keep the Exact Logo & Theme)

1. **You cannot upload the `.md` file directly to Veo 3.** Veo 3 (in Google Flow, Gemini, or Vertex AI) takes **one prompt at a time** and generates an **8-second clip** per prompt.
2. **How to keep the exact UpWind Logo & Design System:** Text prompts alone will *hallucinate* logos and fonts. Use one of these two workflows in **Google Flow (Veo 3)**:
   - **Workflow 1 (Recommended — "Ingredients to Video" / "Frames to Video" in Flow):** Upload `public/favicon.svg` (rasterized to PNG) or a rendered slide from `out/tract/s02-root.png` as your **Ingredient / Reference Image** alongside each prompt below. Veo 3 will lock onto the exact UpWind sailboat ring logo, `#EEF6FC` sky-tint surface, and `#004B9B` / `#6AC5E8` wave palette.
   - **Workflow 2 (Hybrid Overlay):** Generate the 3D/2.5D animations in the center of a clean `#EEF6FC` / `#FFFFFF` canvas using the prompts below, then let [`make-video.mjs`](../make-video.mjs) + [`lib/template.mjs`](../lib/template.mjs) wrap them with the pixel-perfect SVG UpWind header, wave footer, `Hải Đăng` voiceover, and karaoke subtitles.

---

## Copy-Paste Veo 3 Prompts (10 Clips × 8s)

### Scene 1 — The Disruption Hook (0:00 – 0:08)
*Matches: "Tại sao cày hàng trăm từ vựng IELTS mà cứ học trước quên sau? Chỉ cần nắm đúng một sợi dây..."*

```text
Vertical 9:16 editorial 3D illustration in the UpWind Design System aesthetic: airy pure white (#FFFFFF) and pale sky-blue (#EEF6FC) studio environment with subtle drifting ocean-wave lines (#6AC5E8) at the bottom and clean top header space. Centered in frame, a young Vietnamese student sits at a minimalist light-oak desk overwhelmed by a chaotic cloud of white paper vocabulary cards with pale blue borders (#DCE7F0). Suddenly, a sleek deep-blue braided sailing rope (#004B9B) shoots across the frame, pulls taut—SNAP!—and aligns all the scattered cards into one glowing, organized constellation line. Smooth cubic-bezier motion, soft coastal daylight, 4K, 60fps.
Audio: A tired sigh, fluttering paper cards, the taut creak and crisp SNAP of a nautical sailing rope, and an uplifting acoustic lo-fi beat dropping in.
```

---

### Scene 2 — The Master Key: Root `TRACT` = KÉO (0:08 – 0:16)
*Matches: "Sợi dây bí mật hôm nay có tên là TRACT (Latin trahere) — nghĩa cốt lõi vỏn vẹn một chữ: KÉO."*

```text
Vertical 9:16 clean editorial 3D motion design in the UpWind Design System palette: soft sky-tint background (#EEF6FC), white floating card with rounded 28px corners and soft navy drop shadow, and gentle dual-wave lines (#004B9B and #6AC5E8) at the bottom. In the center, bold serif letters "TRACT" in deep sail blue (#004B9B) lock into place attached to a nautical braided rope. A friendly stylized character braces their feet and pulls the rope in a tug-of-war pose, while crisp pill-shaped sticker badges in warm orange (#F2711C) and emerald green (#1A9C5B) orbit smoothly around the rope. Clean top and bottom safe zones, 4K, 60fps.
Audio: A clean wooden-and-metallic click as the letters lock in, the taut whoosh of a nautical rope being pulled, and a warm gentle chime.
```

---

### Scene 3 — Word 1: `ATTRACT` = Kéo về phía mình (0:16 – 0:24)
*Matches: "at- (về phía mình) + tract (kéo) = attract (thu hút)"*

```text
Vertical 9:16 stylized 3D editorial animation in the UpWind Design System theme: bright airy white and pale sky-blue (#EEF6FC) background with subtle wind-gust doodle lines in sky blue (#6AC5E8). In the center frame, a charming morning bakery window displays warm golden baguettes. A glowing warm-orange pill badge "at-" (#F2711C) and deep-blue rope badge "tract" (#004B9B) snap together at the top of the scene, sending out a gentle magnetic ribbon of golden aroma that pulls a smiling student toward the bakery counter. Clean top and bottom margins, 4K, 60fps.
Audio: Gentle morning breeze, warm crusty bread crackle, a soft magnetic chime as the two badges snap together, and light cheerful footsteps.
```

---

### Scene 4 — Word 2: `DISTRACT` = Kéo sự chú ý ra xa (0:24 – 0:32)
*Matches: "dis- (ra xa) + tract (kéo) = distract (làm xao nhãng)"*

```text
Vertical 9:16 stylized 3D editorial animation in the UpWind Design System aesthetic: clean white card surface (#FFFFFF) framed by pale sky-blue (#EEF6FC) and subtle sky-blue wave accents (#6AC5E8). Centered in frame, the student sits reading an open book with deep-blue serif headings. Beside the book, a smartphone pops up with a floating pill sticker. An orange prefix tile "dis-" (#F2711C) and deep-blue root rope "tract" (#004B9B) click together, and a playful blue-and-orange rope physically tugs the student's gaze away from the book toward the phone. Clean top and bottom safe zones, 4K, 60fps.
Audio: A quiet page turn, a crisp modern notification "TING!", a playful elastic rope tug sound, and a soft whoosh.
```

---

### Scene 5 — Word 3: `EXTRACT` = Kéo từ sâu ra ngoài (0:32 – 0:40)
*Matches: "ex- (ra ngoài) + tract (kéo) = extract (chiết xuất / trích xuất)"*

```text
Vertical 9:16 split-card 3D editorial animation in the UpWind Design System style: two rounded 28px white cards stacked in the center over a pale sky-blue (#EEF6FC) canvas. Top card: a clean glass botanical flask where a deep-blue rope pulls a glowing drop of essential oil upward out of fresh lemongrass. Bottom card: an IELTS Reading passage where an orange pill "ex-" (#F2711C) and deep-blue rope "tract" (#004B9B) lift one highlighted sky-blue key sentence (#6AC5E8) cleanly out of the paragraph. Clean top and bottom safe zones, 4K, 60fps.
Audio: Soft glass bubbling, a crisp UI pill click, and a satisfying upward pop sound as the highlighted sentence lifts out of the page.
```

---

### Scene 6 — Word 4: `CONTRACT` = Kéo lại cùng nhau (0:40 – 0:48)
*Matches: "con- (cùng nhau) + tract (kéo) = contract (bản hợp đồng / co thắt / nhiễm bệnh)"*

```text
Vertical 9:16 kinetic 3-card bento grid animation in the UpWind Design System palette (#FFFFFF cards, #DCE7F0 borders, #EEF6FC background, #004B9B deep sail blue, #F2711C warm orange). At the top of the center zone, an orange pill "con-" and blue pill "tract" snap together. Below, three rounded cards light up sequentially: Card 1 shows two hands pulling a blue rope together over a signed contract document; Card 2 shows an athlete's arm muscle flexing inward; Card 3 shows a tiny cartoon germ pulled toward a shield icon. Clean top and bottom margins, 4K, 60fps.
Audio: Three crisp, rhythmic UI card pops accompanied by a pen signature swoosh, a taut flex sound, and a quick micro-pop.
```

---

### Scene 7 — Word 5: `SUBTRACT` = Kéo bớt xuống dưới (0:48 – 0:56)
*Matches: "sub- (xuống dưới) + tract (kéo) = subtract (phép trừ)"*

```text
Vertical 9:16 stylized 3D editorial animation in the UpWind Design System aesthetic: airy white and pale sky-blue (#EEF6FC) studio space. Centered in frame on a clean white card, a neat stack of blue-and-green bills sits beside an orange prefix tile "sub-" (#F2711C) and deep-blue root tile "tract" (#004B9B). A smooth downward arrow attached to a blue sailing rope hooks onto the bottom portion of the stack and pulls it downward, leaving a clean minus badge "-" in sky blue (#6AC5E8). Clean top and bottom margins, 4K, 60fps.
Audio: A bright "ting-ting" chime, followed by a smooth downward sliding whoosh and crisp paper bills being pulled away.
```

---

### Scene 8 — Word 6: `RETRACT` = Kéo ngược trở lại (0:56 – 1:04)
*Matches: "re- (ngược trở lại) + tract (kéo) = retract (rút lại lời nói / thu hồi)"*

```text
Vertical 9:16 stylized 3D editorial animation in the UpWind Design System palette: pale sky-blue (#EEF6FC) background with clean white rounded cards. In the center of the frame, a newspaper card and a speech bubble float forward. Suddenly, an orange prefix pill "re-" (#F2711C) and deep-blue root rope "tract" (#004B9B) snap together, throwing a neat blue sailing rope loop around the speech bubble and newspaper and pulling them smoothly backward into a white folder stamped in deep navy (#003371). Clean top and bottom safe zones, 4K, 60fps.
Audio: A light gasp, a crisp rope loop throw, a smooth rewind zip sound, and a clean folder snap.
```

---

### Scene 9 — Word 7: `TRACTION` = Lực kéo bám đường / Đà tăng trưởng (1:04 – 1:12)
*Matches: "tract (kéo) + -ion (danh từ) = traction (lực bám đường / được ủng hộ)"*

```text
Vertical 9:16 stylized 3D editorial animation in the UpWind Design System theme: bright coastal sky-tint (#EEF6FC) background with deep blue (#004B9B) and emerald green (#1A9C5B) accents. Centered in frame, a deep-blue root tile "tract" (#004B9B) snaps together with an emerald-green suffix pill "-ion" (#1A9C5B). Below it, a clean 3D wheel grips firmly onto a wet navy road surface with glowing blue-and-green treads, propelling forward and transforming its path into a rising UpWind blue growth curve (#004B9B to #6AC5E8) with a tiny sailboat icon at the peak. Clean top and bottom safe zones, 4K, 60fps.
Audio: A firm rubber tire grip sound, a smooth forward acceleration whoosh, and a bright ascending chime.
```

---

### Scene 10 — Mindmap Recap & UpWind Ebook CTA (1:12 – 1:20)
*Matches: "1 gốc TRACT = KÉO cân trọn 7 từ + Bình luận GỐC TỪ nhận Ebook Học Từ, Từ Gốc"*

```text
Vertical 9:16 clean editorial 3D studio animation in the official UpWind Design System: pure white (#FFFFFF) and pale sky-blue (#EEF6FC) background with two gentle flowing ocean waves at the bottom (upper wave in deep sail blue #004B9B, lower wave in sky blue #6AC5E8). In the center, a circular deep-blue hub "TRACT = KÉO" connects 7 rounded white pill cards with orange prefixes (#F2711C), blue roots (#004B9B), and green suffixes (#1A9C5B). A subtle camera viewfinder flashes for a screenshot, then smoothly transitions to a 3D hardcover book titled "Học Từ, Từ Gốc" in Lora serif font with the circular UpWind sailboat-and-waves emblem on the cover. Clean top and bottom margins, 4K, 60fps.
Audio: A crisp camera shutter click, the warm rustle of turning book pages, and a calm, resolving acoustic chord with a gentle ocean breeze fade-out.
```
