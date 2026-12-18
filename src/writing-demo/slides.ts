// Small builders for OpenMAIC slide JSON (@openmaic/dsl), in UpWind colours.
// The canvas is 1000 × 562.5 units; @openmaic/renderer scales it to the screen.
import type { PPTElement, PPTShapeElement, PPTTextElement, Slide } from "@openmaic/dsl";

export const W = 1000;
export const H = 562.5;

export const C = {
  ink: "#1f2a3d",
  ink2: "#4a5568",
  blue: "#004b9b",
  sky: "#6ac5e8",
  skyLight: "#eaf6fc",
  orange: "#f2711c",
  orangeLight: "#fff1e6",
  green: "#1a9c5b",
  greenLight: "#e8f6ee",
  red: "#c2410c",
  redLight: "#fdecea",
  yellow: "#ffd166",
  yellowLight: "#fff3b0",
  line: "#d5e3ef",
  white: "#ffffff",
};

const SANS = "Nunito";
const SERIF = "Lora";

/** Rounded rectangle path in PPTist's 200×200 viewBox. */
function roundRect(w: number, h: number, r = 14): string {
  // Radius in viewBox units, kept round whatever the box's aspect ratio.
  const rx = Math.min(100, (r / w) * 200);
  const ry = Math.min(100, (r / h) * 200);
  return `M ${rx} 0 L ${200 - rx} 0 Q 200 0 200 ${ry} L 200 ${200 - ry} Q 200 200 ${200 - rx} 200 L ${rx} 200 Q 0 200 0 ${200 - ry} L 0 ${ry} Q 0 0 ${rx} 0 Z`;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Inline markup for text: **bold**, ==highlight==, _english italic_ . */
export function rich(s: string, color = C.ink): string {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, `<strong>$1</strong>`)
    .replace(/==(.+?)==/g, `<span style="background-color:${C.yellowLight};color:${color}">$1</span>`)
    .replace(/__(.+?)__/g, `<em>$1</em>`);
}

function para(text: string, size: number, color: string, opts: { bold?: boolean; align?: string; font?: string } = {}) {
  const style = [
    `font-size:${size}px`,
    `color:${color}`,
    opts.font ? `font-family:${opts.font}` : "",
    opts.align ? `text-align:${opts.align}` : "",
  ]
    .filter(Boolean)
    .join(";");
  return text
    .split("\n")
    .map((line) => `<p style="${style}">${opts.bold ? "<strong>" : ""}${rich(line, color)}${opts.bold ? "</strong>" : ""}</p>`)
    .join("");
}

type Box = { left: number; top: number; width: number; height: number };

export function text(
  id: string,
  box: Box,
  body: string,
  o: { size?: number; color?: string; bold?: boolean; align?: "left" | "center" | "right"; serif?: boolean; vAlign?: "top" | "middle" | "bottom"; lineHeight?: number } = {},
): PPTTextElement {
  return {
    type: "text",
    id,
    ...box,
    rotate: 0,
    content: para(body, o.size ?? 22, o.color ?? C.ink, { bold: o.bold, align: o.align, font: o.serif ? SERIF : undefined }),
    defaultFontName: o.serif ? SERIF : SANS,
    defaultColor: o.color ?? C.ink,
    lineHeight: o.lineHeight ?? 1.35,
    vAlign: o.vAlign,
  };
}

/** A rounded card, with optional text inside. */
export function card(
  id: string,
  box: Box,
  o: { fill?: string; border?: string; body?: string; size?: number; color?: string; bold?: boolean; align?: "left" | "center"; radius?: number } = {},
): PPTShapeElement {
  return {
    type: "shape",
    id,
    ...box,
    rotate: 0,
    viewBox: [200, 200],
    path: roundRect(box.width, box.height, o.radius ?? 16),
    fixedRatio: false,
    fill: o.fill ?? C.white,
    outline: o.border ? { style: "solid", width: 2, color: o.border } : undefined,
    text: o.body
      ? {
          content: para(o.body, o.size ?? 20, o.color ?? C.ink, { bold: o.bold, align: o.align ?? "left" }),
          defaultFontName: SANS,
          defaultColor: o.color ?? C.ink,
          align: "middle",
          lineHeight: 1.35,
        }
      : undefined,
  };
}

/** A pill label ("Band 5", "Rõ quan điểm"). */
export function pill(id: string, left: number, top: number, label: string, fill: string, color = C.white, width?: number): PPTShapeElement {
  const w = width ?? Math.round(label.length * 9.5 + 34);
  return card(id, { left, top, width: w, height: 34 }, { fill, body: label, size: 16, color, bold: true, align: "center", radius: 17 });
}

/** The slide frame: white page, title, thin sky wave at the bottom, small UpWind tag. */
export function slide(id: string, title: string, elements: PPTElement[], o: { kicker?: string } = {}): Slide {
  const frame: PPTElement[] = [
    {
      type: "shape",
      id: `${id}-wave`,
      left: 0,
      top: H - 40,
      width: W,
      height: 40,
      rotate: 0,
      viewBox: [200, 200],
      path: "M 0 80 Q 50 20 100 80 T 200 80 L 200 200 L 0 200 Z",
      fixedRatio: false,
      fill: C.skyLight,
    },
    text(`${id}-brand`, { left: 800, top: H - 34, width: 180, height: 26 }, "UpWind · IELTS Writing", { size: 13, color: C.blue, bold: true, align: "right" }),
  ];
  if (o.kicker) frame.push(text(`${id}-kicker`, { left: 48, top: 26, width: 700, height: 26 }, o.kicker.toUpperCase(), { size: 14, color: C.orange, bold: true }));
  frame.push(text(`${id}-title`, { left: 48, top: o.kicker ? 50 : 34, width: 904, height: 56 }, title, { size: 34, color: C.blue, serif: true, bold: true }));
  return {
    id,
    viewportSize: W,
    viewportRatio: H / W,
    theme: { backgroundColor: C.white, themeColors: [C.blue, C.sky, C.orange, C.green], fontColor: C.ink, fontName: SANS },
    background: { type: "solid", color: C.white },
    elements: [...frame, ...elements],
  };
}
