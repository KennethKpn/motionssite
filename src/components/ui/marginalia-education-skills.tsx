"use client";

import * as React from "react";
import gsap from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import {
  ASSEMBLY_CSS,
  AgentCursorLayer,
  AssemblyWords,
  LIGHT_PAPER_AGENTS,
  useSectionAssembly,
} from "../../utils/sectionAssembly";

/* Sections 3 (Formation / Education) & 4 (Compétences / Skills) issues du template Marginalia,
   adaptées fidèlement à la charte graphique studio de Kenneth KPANOU
   (#f4f1ea Warm Archival Paper, #0d0f0e Charcoal Ink, #1a5a40 Studio Emerald Pen, #0b2f20 Studio Forest). */

if (typeof window !== "undefined") {
  gsap.registerPlugin(MorphSVGPlugin);
}

const useIso =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export type MgnEducation = {
  title: string;
  place?: string;
  period?: string;
  circled?: boolean;
};

export type MgnLanguage = {
  name: string;
  level: string;
  value: number;
};

export type MgnTool = {
  name: string;
  mark: string;
  bg: string;
  fg: string;
  note?: string;
};

export interface MarginaliaEducationSkillsProps {
  educationIntro?: string;
  education?: MgnEducation[];
  cvUrl?: string | null;
  cvTag?: string;
  cvNote?: string;
  languagesTitle?: string;
  languages?: MgnLanguage[];
  tools?: MgnTool[];
  toolNote?: string;
  skillsIntro?: string;
  skillsMoreNote?: string;
  skills?: string[];
  books?: { title: string; color: string }[];
  booksNote?: string;
  height?: string;
  colors?: {
    paper?: string;
    night?: string;
    ink?: string;
    pen?: string;
  };
  className?: string;
}

/* ------------------------------------------------------------------ pen & QR math */

type Pt = [number, number];

function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v));
}

function rand(seed: number): () => number {
  let s = (Math.floor(seed * 9973) ^ 0x9e3779b9) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function r1(n: number): string {
  return (Math.round(n * 10) / 10).toString();
}

function smoothPath(pts: Pt[]): string {
  if (pts.length < 2) return "";
  let d = "M" + r1(pts[0][0]) + " " + r1(pts[0][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d +=
      "C" +
      r1(c1[0]) +
      " " +
      r1(c1[1]) +
      " " +
      r1(c2[0]) +
      " " +
      r1(c2[1]) +
      " " +
      r1(p2[0]) +
      " " +
      r1(p2[1]);
  }
  return d;
}

function ovalPath(w: number, h: number, seed: number): string {
  const R = rand(seed);
  const cx = w / 2;
  const cy = h / 2;
  const rx = Math.max(4, w / 2 - 3);
  const ry = Math.max(4, h / 2 - 3);
  const start = -2.5 + R() * 0.6;
  const sweep = Math.PI * 2 * (1.1 + R() * 0.08);
  const n = 30;
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = start + sweep * t;
    const k = 1.04 - 0.09 * t + (R() - 0.5) * 0.03;
    pts.push([
      cx + Math.cos(a) * rx * k,
      cy + Math.sin(a) * ry * k + (t - 0.5) * 2,
    ]);
  }
  return smoothPath(pts);
}

function underlinePath(w: number, h: number, seed: number): string {
  const R = rand(seed);
  const y = h - 4;
  const pts: Pt[] = [];
  const n = 8;
  for (let i = 0; i <= n; i++) {
    pts.push([
      2 + ((w - 4) * i) / n,
      y + Math.sin(i * 1.3 + R() * 2) * 1.4 - i * 0.25,
    ]);
  }
  const back = 0.35 + R() * 0.25;
  const end = pts[pts.length - 1];
  return (
    smoothPath(pts) +
    "Q" +
    r1(end[0] + 3) +
    " " +
    r1(end[1] + 1.5) +
    " " +
    r1(end[0] - 6) +
    " " +
    r1(y + 2.6) +
    "L" +
    r1(w * (1 - back)) +
    " " +
    r1(y + 3.2 + R())
  );
}

function boxPath(w: number, h: number, seed: number): string {
  const R = rand(seed);
  const j = () => (R() - 0.5) * 4;
  const o = 6;
  return (
    "M" +
    r1(-o + j()) +
    " " +
    r1(2 + j()) +
    "L" +
    r1(w + o + j()) +
    " " +
    r1(j()) +
    "M" +
    r1(w - 2 + j()) +
    " " +
    r1(-o + j()) +
    "L" +
    r1(w + j()) +
    " " +
    r1(h + o + j()) +
    "M" +
    r1(w + o + j()) +
    " " +
    r1(h - 2 + j()) +
    "L" +
    r1(-o + j()) +
    " " +
    r1(h + j()) +
    "M" +
    r1(2 + j()) +
    " " +
    r1(h + o + j()) +
    "L" +
    r1(j()) +
    " " +
    r1(-o + j())
  );
}

function arrowPaths(
  a: Pt,
  b: Pt,
  bend: number,
  head = 9
): { shaft: string; head: string } {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const c: Pt = [
    (a[0] + b[0]) / 2 - (dy / len) * len * bend,
    (a[1] + b[1]) / 2 + (dx / len) * len * bend,
  ];
  const shaft =
    "M" +
    r1(a[0]) +
    " " +
    r1(a[1]) +
    "Q" +
    r1(c[0]) +
    " " +
    r1(c[1]) +
    " " +
    r1(b[0]) +
    " " +
    r1(b[1]);
  const ang = Math.atan2(b[1] - c[1], b[0] - c[0]);
  const s = 0.5;
  const h1: Pt = [
    b[0] - Math.cos(ang - s) * head,
    b[1] - Math.sin(ang - s) * head,
  ];
  const h2: Pt = [
    b[0] - Math.cos(ang + s) * head,
    b[1] - Math.sin(ang + s) * head,
  ];
  return {
    shaft,
    head:
      "M" +
      r1(h1[0]) +
      " " +
      r1(h1[1]) +
      "L" +
      r1(b[0]) +
      " " +
      r1(b[1]) +
      "L" +
      r1(h2[0]) +
      " " +
      r1(h2[1]),
  };
}

function underlineMorph(
  w: number,
  seed: number
): { from: string; to: string } {
  const R = rand(seed);
  const n = 14;
  const zig: Pt[] = [];
  const swoosh: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    zig.push([
      4 + (w - 8) * t,
      12 + (i % 2 ? -7 : 7) * (0.6 + R() * 0.5),
    ]);
    swoosh.push([
      4 + (w - 8) * t,
      15 - Math.sin(t * Math.PI) * 6 - t * 4,
    ]);
  }
  return { from: smoothPath(zig), to: smoothPath(swoosh) };
}

function handLine(
  x1: number,
  x2: number,
  y: number,
  seed: number
): string {
  const R = rand(seed);
  const n = Math.max(2, Math.round((x2 - x1) / 22));
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    pts.push([x1 + ((x2 - x1) * i) / n, y + (R() - 0.5) * 3]);
  }
  return smoothPath(pts);
}

function isLight(hex: string): boolean {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const h =
    m[1].length === 3
      ? m[1]
          .split("")
          .map((c) => c + c)
          .join("")
      : m[1];
  const v = parseInt(h, 16);
  const lum =
    (0.299 * ((v >> 16) & 255) +
      0.587 * ((v >> 8) & 255) +
      0.114 * (v & 255)) /
    255;
  return lum > 0.62;
}

// QR code: byte mode, error level M, versions 1–6
const QR_EXP: number[] = [];
const QR_LOG: number[] = [];
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    QR_EXP[i] = x;
    QR_LOG[x] = i;
    x <<= 1;
    if (x & 256) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) QR_EXP[i] = QR_EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  return a && b ? QR_EXP[QR_LOG[a] + QR_LOG[b]] : 0;
}

function rsRemainder(data: number[], n: number): number[] {
  let gen = [1];
  for (let i = 0; i < n; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], QR_EXP[i]);
    }
    gen = next;
  }
  const res = new Array(n).fill(0);
  for (const d of data) {
    const f = d ^ res[0];
    res.shift();
    res.push(0);
    for (let j = 0; j < n; j++) res[j] ^= gfMul(gen[j + 1], f);
  }
  return res;
}

function utf8(s: string): number[] {
  const out: number[] = [];
  for (const ch of s) {
    const c = ch.codePointAt(0) || 0;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000)
      out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else
      out.push(
        0xf0 | (c >> 18),
        0x80 | ((c >> 12) & 63),
        0x80 | ((c >> 6) & 63),
        0x80 | (c & 63)
      );
  }
  return out;
}

const QR_M = [
  [0, 0, 0],
  [16, 10, 1],
  [28, 16, 1],
  [44, 26, 1],
  [32, 18, 2],
  [43, 24, 2],
  [27, 16, 4],
];

function qrMask(m: number, x: number, y: number): boolean {
  switch (m) {
    case 0:
      return (x + y) % 2 === 0;
    case 1:
      return y % 2 === 0;
    case 2:
      return x % 3 === 0;
    case 3:
      return (x + y) % 3 === 0;
    case 4:
      return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5:
      return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6:
      return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default:
      return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
}

function qrPenalty(g: boolean[][]): number {
  const n = g.length;
  let p = 0;
  let dark = 0;
  for (let a = 0; a < n; a++) {
    for (const horiz of [true, false]) {
      let run = 1;
      for (let b = 1; b <= n; b++) {
        const same =
          b < n && (horiz ? g[a][b] === g[a][b - 1] : g[b][a] === g[b - 1][a]);
        if (same) run++;
        else {
          if (run >= 5) p += run - 2;
          run = 1;
        }
      }
      for (let b = 0; b + 10 < n; b++) {
        let s = "";
        for (let k = 0; k < 11; k++)
          s += (horiz ? g[a][b + k] : g[b + k][a]) ? "1" : "0";
        if (s === "10111010000" || s === "00001011101") p += 40;
      }
    }
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (g[y][x]) dark++;
      if (
        x < n - 1 &&
        y < n - 1 &&
        g[y][x] === g[y][x + 1] &&
        g[y][x] === g[y + 1][x] &&
        g[y][x] === g[y + 1][x + 1]
      ) {
        p += 3;
      }
    }
  }
  p += Math.floor(Math.abs((dark * 20) / (n * n) - 10)) * 10;
  return p;
}

function qrMatrix(text: string): boolean[][] | null {
  const bytes = utf8(text);
  let ver = 1;
  while (ver <= 6 && 12 + bytes.length * 8 > QR_M[ver][0] * QR_M[ver][2] * 8)
    ver++;
  if (ver > 6) return null;
  const [per, ecn, blocks] = QR_M[ver];
  const cap = per * blocks;
  const bits: number[] = [];
  const put = (v: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((v >>> i) & 1);
  };
  put(4, 4);
  put(bytes.length, 8);
  for (const b of bytes) put(b, 8);
  put(0, Math.min(4, cap * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  }
  for (let pad = 0xec; data.length < cap; pad ^= 0xec ^ 0x11) data.push(pad);
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  for (let b = 0; b < blocks; b++) {
    const chunk = data.slice(b * per, (b + 1) * per);
    dataBlocks.push(chunk);
    ecBlocks.push(rsRemainder(chunk, ecn));
  }
  const stream: number[] = [];
  for (let i = 0; i < per; i++)
    for (const blk of dataBlocks) stream.push(blk[i]);
  for (let i = 0; i < ecn; i++)
    for (const blk of ecBlocks) stream.push(blk[i]);

  const size = 17 + ver * 4;
  const mods: boolean[][] = [];
  const fn: boolean[][] = [];
  for (let y = 0; y < size; y++) {
    mods.push(new Array(size).fill(false));
    fn.push(new Array(size).fill(false));
  }
  const set = (x: number, y: number, v: boolean) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    mods[y][x] = v;
    fn[y][x] = true;
  };
  for (const [fx, fy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        set(fx + dx, fy + dy, d !== 2 && d !== 4);
      }
    }
  }
  for (let i = 8; i < size - 8; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  if (ver > 1) {
    const c = size - 7;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        set(c + dx, c + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
  }
  const drawFormat = (mask: number) => {
    const d = mask;
    let rem = d;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const f = ((d << 10) | rem) ^ 0x5412;
    const bit = (i: number) => ((f >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
  };
  drawFormat(0);
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
        if (!fn[y][x] && i < stream.length * 8) {
          mods[y][x] = ((stream[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
          i++;
        }
      }
    }
  }
  let best: boolean[][] = mods;
  let bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    drawFormat(m);
    const g = mods.map((row, y) =>
      row.map((v, x) => (fn[y][x] ? v : v !== qrMask(m, x, y)))
    );
    const score = qrPenalty(g);
    if (score < bestScore) {
      bestScore = score;
      best = g;
    }
  }
  return best;
}

/* ------------------------------------------------------------------ defaults */

const DEFAULTS = {
  educationIntro:
    "Basé à Cotonou, j'allie ingénierie full-stack et direction artistique interactive — avec une approche orientée architecture produit, performance et accessibilité.",
  education: [
    {
      title: "Ingénierie Full-Stack & Architecture Web",
      place: "React · Next.js · TanStack Start · TypeScript",
      period: "2024 — 2026",
      circled: true,
    },
    {
      title: "Direction Artistique & Scénographie 3D",
      place: "Three.js · GSAP · Web Animations API",
      period: "2024 — 2026",
    },
    {
      title: "Design Systems & Accessibilité WCAG",
      place: "Tokens sémantiques, Figma & Tailwind CSS v4",
      period: "2023 — 2026",
      circled: true,
    },
    {
      title: "Systèmes Backend & Sécurité Applicative",
      place: "Node.js, PostgreSQL, Supabase RLS & Webhooks",
      period: "2022 — 2025",
    },
  ] as MgnEducation[],
  cvUrl: "https://github.com/KennethKpn",
  cvTag: "scanner",
  cvNote: "mon profil GitHub",
  languagesTitle: "Langues",
  languages: [
    { name: "Français", level: "natif", value: 1 },
    { name: "Anglais", level: "C1 · pro", value: 0.86 },
  ] as MgnLanguage[],
  tools: [
    {
      name: "Figma",
      mark: "figma",
      bg: "#1e1e1e",
      fg: "#ffffff",
      note: "design systems & prototypes interactifs",
    },
    {
      name: "React",
      mark: "Re",
      bg: "#0b2f20",
      fg: "#cfeee0",
      note: "architectures React 19 & hooks sur mesure",
    },
    {
      name: "TypeScript",
      mark: "TS",
      bg: "#1a5a40",
      fg: "#f4f1ea",
      note: "typage strict de bout en bout",
    },
    {
      name: "Next.js",
      mark: "Nx",
      bg: "#0d0f0e",
      fg: "#f4f1ea",
      note: "SSR, Drizzle ORM & performances web",
    },
    {
      name: "Three.js",
      mark: "3D",
      bg: "#b4462f",
      fg: "#f4f1ea",
      note: "scènes WebGL & transitions pilotées au scroll",
    },
  ] as MgnTool[],
  toolNote: "survoler un outil",
  skillsIntro:
    "Concevoir des interfaces qui marient rigueur d'ingénierie et sensibilité éditoriale, avec l'accessibilité et la fluidité comme point de départ.",
  skillsMoreNote: "et bien d'autres outils en studio",
  skills: [
    "Architecture React & TS",
    "Design Systems",
    "Scénographie 3D & WebGL",
    "Motion & GSAP",
    "UX Research",
    "Architecture d'Information",
    "Prototypage Haute Fidélité",
    "Next.js & TanStack SSR",
    "Accessibilité WCAG AA",
    "Supabase RLS & PostgreSQL",
    "APIs Node.js & Webhooks",
    "Intégration Responsive",
  ],
  books: [
    { title: "The Design of Everyday Things", color: "#b4462f" },
    { title: "Thinking in Systems", color: "#0b2f20" },
    { title: "Refactoring UI", color: "#d9a441" },
    { title: "Grid Systems", color: "#f4f1ea" },
    { title: "Inclusive Design Patterns", color: "#1a5a40" },
  ],
  booksNote: "mes lectures de référence",
};

/* ------------------------------------------------------------------ CSS */

const CSS =
  ASSEMBLY_CSS +
  `
.mgn-root{position:relative;container-type:inline-size;isolation:isolate;overflow-x:clip;background:var(--mgn-paper);color:var(--mgn-ink);font-family:var(--mgn-body);font-weight:400;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;border-top:1.5px dotted rgba(11,47,32,0.22);--ab-sel-c:#1a5a40;--ab-tag-bg:#0b2f20;--ab-tag-fg:#f4f1ea}
.mgn-root *,.mgn-root *::before,.mgn-root *::after{box-sizing:border-box}
.mgn-root :where(button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
.mgn-root :where(a){color:inherit;text-decoration:none}
.mgn-root :focus-visible{outline:2px dashed var(--mgn-pen);outline-offset:4px;border-radius:6px}

.mgn-display{font-family:var(--mgn-display);font-weight:400;line-height:.94;letter-spacing:-.012em}
.mgn-hand{font-family:var(--mgn-hand);color:var(--mgn-pen);font-weight:500;line-height:1.02}
.mgn-p{font-size:clamp(14px,1.08cqi,16px);line-height:1.68;color:var(--fg)}
.mgn-muted{color:var(--muted)}
.mgn-h2{font-size:clamp(54px,8.2cqi,138px);margin:0;color:var(--fg)}

.mgn-sheet{position:relative;isolation:isolate;display:flex;flex-direction:column;justify-content:center;min-height:var(--mgn-h);padding:clamp(76px,8cqi,124px) clamp(18px,5.2cqi,92px) clamp(64px,7cqi,108px);color:var(--fg);--fg:var(--mgn-ink);--muted:color-mix(in oklab,var(--mgn-ink) 64%,var(--mgn-paper));--rule:color-mix(in oklab,var(--mgn-ink) 18%,var(--mgn-paper));background:var(--mgn-paper);overflow-x:clip}
.mgn-sheet + .mgn-sheet{border-top:1.5px dotted color-mix(in oklab,var(--mgn-ink) 18%,transparent)}
.mgn-sheet>*:not(.ab-hands){width:100%}
.mgn-grain{position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.45;mix-blend-mode:multiply;background-image:radial-gradient(color-mix(in oklab,var(--mgn-ink) 9%,transparent) .6px,transparent .7px);background-size:5px 5px}

.mgn-kicker-row{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:10px;flex-wrap:wrap}
.mgn-kicker{font-family:'IBM Plex Mono',ui-monospace,SFMono-Regular,monospace;font-size:11.5px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;color:var(--mgn-pen)}

.mgn-mk{position:relative;display:inline-block;white-space:normal}
.mgn-mark{position:absolute;overflow:visible;pointer-events:none;fill:none;stroke:var(--mgn-pen);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.mgn-draw{stroke-dasharray:1;stroke-dashoffset:0}
.mgn-ink{fill:none;stroke:var(--mgn-pen);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.mgn-write{display:inline-block}
.mgn-note-swap{display:inline-block;animation:mgn-swap .45s cubic-bezier(.2,.8,.2,1)}
@keyframes mgn-swap{from{opacity:0;transform:translateY(8px) rotate(-1deg)}}

.mgn-split{display:inline}
.mgn-w{display:inline-block;white-space:nowrap}
.mgn-c{display:inline-block;overflow:hidden;padding:.06em .01em .12em;margin:-.06em -.01em -.12em}
.mgn-ci{display:inline-block;will-change:transform}

.mgn-hd{position:relative;display:inline-block}
.mgn-uline{display:block;width:min(72%,320px);height:auto;aspect-ratio:300/26;margin-top:.1em}
.mgn-uline path{fill:none;stroke:var(--mgn-pen);stroke-width:2.3;stroke-linecap:round}

/* Section 3 — Education / Formation */
.mgn-edu{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(32px,6cqi,110px);max-width:1460px;margin:0 auto;align-items:start}
.mgn-edu-intro{max-width:48ch;margin-top:clamp(14px,2cqi,26px)}
.mgn-edu-list{list-style:none;padding:0;margin:clamp(26px,3.4cqi,50px) 0 0;display:grid;gap:clamp(16px,1.8cqi,24px)}
.mgn-edu-list li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:baseline}
.mgn-edu-list li::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--fg);transform:translateY(-3px)}
.mgn-edu-t{font-weight:600;font-size:clamp(14.5px,1.2cqi,18px);color:var(--fg)}
.mgn-edu-s{font-size:clamp(12.5px,.98cqi,14px);color:var(--muted);margin-top:4px}
.mgn-qr-wrap{position:relative;display:grid;grid-template-columns:auto 1fr;gap:clamp(16px,2.4cqi,36px);align-items:center}
.mgn-qr{position:relative;display:block;width:clamp(124px,13cqi,188px);padding:11px;background:#fff;border:1px solid rgba(13,15,14,0.12);border-radius:10px;box-shadow:0 18px 40px -22px rgba(11,47,32,.35);transform:rotate(-2deg);transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.mgn-qr:hover{transform:rotate(0deg) scale(1.06)}
.mgn-qr svg{display:block;width:100%;height:auto}
.mgn-qr-tag{position:absolute;left:8px;top:-24px;font-family:var(--mgn-hand);font-size:19px;color:var(--mgn-pen)}
.mgn-cvnote{position:relative;font-size:clamp(24px,2.5cqi,36px);max-width:8em}
.mgn-cvnote svg{display:block;width:clamp(60px,6cqi,90px);height:auto;aspect-ratio:90/60;margin:0 0 6px -6px}
.mgn-langs{margin-top:clamp(40px,5cqi,76px)}
.mgn-langs h3{font-family:var(--mgn-display);font-weight:400;font-size:clamp(30px,3.6cqi,54px);margin:0 0 clamp(14px,1.8cqi,22px);color:var(--fg)}
.mgn-lang{display:grid;grid-template-columns:6.5em 4.8em minmax(0,1fr);align-items:center;gap:14px;padding:11px 0;border-top:1px solid var(--rule);font-size:clamp(13.5px,1.05cqi,15px)}
.mgn-lang b{font-weight:600}
.mgn-lang svg{width:100%;height:16px;overflow:visible}

/* Section 4 — Skills / Compétences */
.mgn-skills{max-width:1460px;margin:0 auto}
.mgn-skills-top{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:clamp(32px,6cqi,110px);align-items:end}
.mgn-tools{position:relative;display:flex;flex-wrap:wrap;gap:clamp(10px,1.2cqi,16px);margin-top:clamp(26px,3cqi,42px);padding:14px 18px;width:max-content;max-width:100%}
.mgn-tool{position:relative;width:clamp(48px,4.6cqi,64px);aspect-ratio:1;border-radius:24%;display:grid;place-items:center;font-weight:700;font-size:clamp(16px,1.6cqi,22px);letter-spacing:-.02em;box-shadow:0 10px 22px -14px rgba(11,47,32,.55);transition:transform .45s cubic-bezier(.2,.9,.2,1.3);font-family:var(--mgn-body)}
.mgn-tool:hover,.mgn-tool:focus-visible,.mgn-tool[data-on=true]{transform:translateY(-8px) rotate(-6deg) scale(1.08)}
.mgn-tool-note{min-height:2.2em;margin-top:8px;font-size:clamp(20px,2cqi,28px);padding-left:18px}
.mgn-books{position:relative;justify-self:center;width:min(100%,360px)}
.mgn-books>svg{display:block;width:100%;height:auto;overflow:visible}
.mgn-books-note{position:absolute;right:-4%;top:-6%;font-size:clamp(20px,2.1cqi,30px);transform:rotate(6deg);text-align:right;width:7.5em}
.mgn-skills-low{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:clamp(32px,6cqi,110px);margin-top:clamp(40px,5cqi,76px);align-items:start}
.mgn-skill-list{list-style:none;margin:0;padding:0;columns:2;column-gap:clamp(20px,3cqi,48px)}
.mgn-skill-list li{position:relative;padding:8px 0 8px 18px;break-inside:avoid;font-size:clamp(13.5px,1.1cqi,16px);font-weight:500;border-bottom:1px solid var(--rule);transition:color .3s,padding .3s}
.mgn-skill-list li::before{content:"";position:absolute;left:2px;top:50%;width:6px;height:6px;border-radius:50%;background:var(--fg);transform:translateY(-50%);transition:background .3s,transform .3s}
.mgn-skill-list li:hover{padding-left:24px;color:var(--mgn-pen)}
.mgn-skill-list li:hover::before{background:var(--mgn-pen);transform:translateY(-50%) scale(1.5)}
.mgn-more{display:flex;align-items:center;gap:14px;margin-top:clamp(26px,3cqi,40px);font-size:clamp(21px,2cqi,28px)}
.mgn-more svg{width:clamp(54px,5cqi,72px);height:auto;flex:none}

@container (max-width:860px){
  .mgn-edu,.mgn-skills-top,.mgn-skills-low{grid-template-columns:minmax(0,1fr)}
  .mgn-books{justify-self:start;width:min(82%,320px);margin-top:16px}
}
@container (max-width:520px){
  .mgn-skill-list{columns:1}
  .mgn-lang{grid-template-columns:5.5em 4.2em minmax(0,1fr)}
  .mgn-qr-wrap{grid-template-columns:minmax(0,1fr)}
}
@media (prefers-reduced-motion:reduce){
  .mgn-note-swap{animation:none}
  .mgn-tool,.mgn-qr,.mgn-skill-list li,.mgn-skill-list li::before{transition:none}
}
`;

/* ------------------------------------------------------------------ SVG primitives */

type MarkKind = "oval" | "under" | "box";

function PenMark({
  kind,
  seed = 1,
  padX = 10,
  padY = 6,
}: {
  kind: MarkKind;
  seed?: number;
  padX?: number;
  padY?: number;
}) {
  const ref = React.useRef<SVGSVGElement | null>(null);
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  useIso(() => {
    const host = ref.current && ref.current.parentElement;
    if (!host) return;
    const measure = () => {
      const w = host.offsetWidth;
      const h = host.offsetHeight;
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);
  const W = Math.max(1, box.w + padX * 2);
  const H = Math.max(1, box.h + padY * 2);
  const d =
    kind === "oval"
      ? ovalPath(W, H, seed)
      : kind === "under"
      ? underlinePath(W, H, seed)
      : boxPath(box.w, box.h, seed);
  const vb =
    kind === "box"
      ? -padX + " " + -padY + " " + W + " " + H
      : "0 0 " + W + " " + H;
  return (
    <svg
      ref={ref}
      className="mgn-mark"
      aria-hidden="true"
      viewBox={vb}
      style={{ left: -padX, top: -padY, width: W, height: H }}
    >
      <path className="mgn-draw" pathLength={1} d={d} />
    </svg>
  );
}

function Split({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <span className="mgn-split" aria-label={text} role="text">
      {words.map((w, wi) => (
        <React.Fragment key={wi}>
          <span className="mgn-w" aria-hidden="true">
            {Array.from(w).map((c, ci) => (
              <span key={ci} className="mgn-c">
                <span className="mgn-ci">{c}</span>
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </span>
  );
}

function Heading({
  text,
  seed,
  headingId,
}: {
  text: string;
  seed: number;
  headingId?: string;
}) {
  const m = React.useMemo(() => underlineMorph(300, seed), [seed]);
  return (
    <div className="mgn-hd">
      <h2 id={headingId} className="mgn-display mgn-h2">
        <Split text={text} />
      </h2>
      <svg className="mgn-uline" viewBox="0 0 300 26" aria-hidden="true">
        <path
          className="mgn-morph mgn-draw"
          pathLength={1}
          d={m.to}
          data-from={m.from}
          data-to={m.to}
        />
      </svg>
    </div>
  );
}

function Arrow({
  a,
  b,
  bend = 0.2,
  head = 9,
}: {
  a: Pt;
  b: Pt;
  bend?: number;
  head?: number;
}) {
  const p = arrowPaths(a, b, bend, head);
  return (
    <g>
      <path className="mgn-draw" pathLength={1} d={p.shaft} />
      <path className="mgn-draw" pathLength={1} d={p.head} />
    </g>
  );
}

const PENCIL_PATHS = [
  "M12 52l4-13 27-27 9 9-27 27z",
  "M16 39l9 9",
  "M38 17l9 9",
  "M12 52l9-4",
  "M5 58c10-3 20 2 30-1",
];

function PencilDoodle() {
  return (
    <svg viewBox="0 0 64 64" className="mgn-ink" aria-hidden="true">
      {PENCIL_PATHS.map((d, i) => (
        <path key={i} className="mgn-draw" pathLength={1} d={d} />
      ))}
    </svg>
  );
}

function FigmaMark() {
  return (
    <svg viewBox="0 0 38 57" width="44%" aria-hidden="true">
      <path d="M19 0H9.5a9.5 9.5 0 0 0 0 19H19z" fill="#f24e1e" />
      <path d="M19 0h9.5a9.5 9.5 0 0 1 0 19H19z" fill="#ff7262" />
      <path d="M9.5 19a9.5 9.5 0 0 0 0 19H19V19z" fill="#a259ff" />
      <circle cx="28.5" cy="28.5" r="9.5" fill="#1abcfe" />
      <path d="M9.5 38a9.5 9.5 0 1 0 9.5 9.5V38z" fill="#0acf83" />
    </svg>
  );
}

function QRCode({ text }: { text: string }) {
  const g = React.useMemo(() => qrMatrix(text), [text]);
  if (!g) return null;
  const n = g.length;
  let d = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (g[y][x]) d += "M" + x + " " + y + "h1v1h-1z";
    }
  }
  return (
    <svg
      viewBox={"-2 -2 " + (n + 4) + " " + (n + 4)}
      shapeRendering="crispEdges"
      role="img"
      aria-label={"QR code : " + text}
    >
      <path d={d} fill="#0d0f0e" />
    </svg>
  );
}

function BookStack({ books }: { books: { title: string; color: string }[] }) {
  const list = books.slice(0, 7);
  const R = rand(5);
  const bh = 30;
  const base = list.length * bh + 64;
  return (
    <svg viewBox={"0 0 260 " + (base + 6)} aria-hidden="true">
      <g className="mgn-ink">
        <path
          className="mgn-draw"
          pathLength={1}
          d={handLine(6, 254, base + 2, 3)}
        />
      </g>
      {list.map((b, i) => {
        const w = 168 + R() * 56;
        const x = (260 - w) / 2 + (R() - 0.5) * 22;
        const y = base - (i + 1) * bh;
        const rot = (R() - 0.5) * 5;
        const dark = !isLight(b.color);
        const title = b.title.toUpperCase();
        return (
          <g
            key={i}
            transform={
              "rotate(" +
              rot.toFixed(2) +
              " " +
              (x + w / 2).toFixed(1) +
              " " +
              (y + bh / 2).toFixed(1) +
              ")"
            }
          >
            <rect
              x={x}
              y={y}
              width={w}
              height={bh - 3}
              rx={3}
              fill={b.color}
              stroke="rgba(13,15,14,.28)"
              strokeWidth={0.7}
            />
            <rect
              x={x + 9}
              y={y}
              width={4}
              height={bh - 3}
              fill={dark ? "rgba(255,255,255,.22)" : "rgba(13,15,14,.12)"}
            />
            <rect
              x={x + w - 13}
              y={y}
              width={4}
              height={bh - 3}
              fill={dark ? "rgba(255,255,255,.22)" : "rgba(13,15,14,.12)"}
            />
            <text
              x={x + w / 2}
              y={y + bh / 2 + 2}
              textAnchor="middle"
              fontSize={9}
              fill={dark ? "#f4f1ea" : "#0d0f0e"}
              textLength={Math.min(w - 42, title.length * 6.2)}
              lengthAdjust="spacingAndGlyphs"
              style={{
                fontFamily: "var(--mgn-body)",
                fontWeight: 600,
                letterSpacing: ".06em",
              }}
            >
              {title}
            </text>
          </g>
        );
      })}
      <g
        className="mgn-ink"
        transform={"translate(104 " + (base - list.length * bh - 52) + ")"}
      >
        <path
          className="mgn-draw"
          pathLength={1}
          d="M10 22h30v10c0 8-6 13-15 13S10 40 10 32z"
        />
        <path
          className="mgn-draw"
          pathLength={1}
          d="M40 25c6 0 7 3 7 5s-2 6-7 6"
        />
        <path
          className="mgn-draw"
          pathLength={1}
          d="M19 16c-3-3 3-6 0-10M29 16c-3-3 3-6 0-10"
        />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ component */

export default function MarginaliaEducationSkills({
  educationIntro = DEFAULTS.educationIntro,
  education = DEFAULTS.education,
  cvUrl = DEFAULTS.cvUrl,
  cvTag = DEFAULTS.cvTag,
  cvNote = DEFAULTS.cvNote,
  languagesTitle = DEFAULTS.languagesTitle,
  languages = DEFAULTS.languages,
  tools = DEFAULTS.tools,
  toolNote = DEFAULTS.toolNote,
  skillsIntro = DEFAULTS.skillsIntro,
  skillsMoreNote = DEFAULTS.skillsMoreNote,
  skills = DEFAULTS.skills,
  books = DEFAULTS.books,
  booksNote = DEFAULTS.booksNote,
  height = "100svh",
  colors: colorsProp,
  className,
}: MarginaliaEducationSkillsProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const eduRef = React.useRef<HTMLElement | null>(null);
  const skillsRef = React.useRef<HTMLElement | null>(null);
  const [on, setOn] = React.useState(-1);

  const colors = {
    paper: "#f4f1ea",
    night: "#0b2f20",
    ink: "#0d0f0e",
    pen: "#1a5a40",
    ...colorsProp,
  };

  const note =
    on >= 0 && tools[on]
      ? tools[on].name + (tools[on].note ? " — " + tools[on].note : "")
      : toolNote;

  // Section 3 (Formation) live crew assembly
  const eduAssembly = useSectionAssembly(
    eduRef,
    (sec, D, tl) => {
      const q = (s: string) => sec.querySelector(s) as HTMLElement | null;
      const qa = (s: string) =>
        Array.from(sec.querySelectorAll(s)) as HTMLElement[];

      let tEnd = 0;

      // 1. Kicker & "Formation" heading + swoosh underline drawn by Pilot
      const kicker = q(".mgn-kicker");
      if (kicker) {
        tEnd = Math.max(tEnd, D.sweep(kicker, { who: 0, ready: 0.05 }));
      }
      const hdChars = qa(".mgn-hd .mgn-ci");
      if (hdChars.length) {
        gsap.set(hdChars, { yPercent: 118, rotate: 6 });
        tl.to(
          hdChars,
          {
            yPercent: 0,
            rotate: 0,
            duration: 0.75,
            ease: "expo.out",
            stagger: 0.025,
          },
          0.12
        );
      }
      const uline = q(".mgn-uline");
      const morphPath = sec.querySelector(".mgn-morph") as SVGPathElement | null;
      if (uline && morphPath && morphPath.dataset.from && morphPath.dataset.to) {
        gsap.set(morphPath, { attr: { d: morphPath.dataset.from } });
        const strokeEnd = D.penStroke(uline, [morphPath], {
          who: 2,
          ready: 0.25,
          duration: 0.52,
        });
        tl.to(
          morphPath,
          { morphSVG: morphPath.dataset.to, duration: 0.55, ease: "power2.inOut" },
          0.32
        );
        tEnd = Math.max(tEnd, strokeEnd);
      }

      // 2. Scout types educationIntro word-by-word with I-beam
      const introWords = qa(".mgn-edu-intro .ab-w");
      const introEnd = introWords.length
        ? D.write(introWords, { who: 0, ready: 0.35 })
        : 0.6;
      tEnd = Math.max(tEnd, introEnd);

      // 3. Weaver picks & pastes QR card with github.qr label + Relay draws arrow & label
      const qrBox = q(".mgn-qr-item");
      const qrTag = q(".mgn-qr-tag .mgn-write");
      if (qrBox) {
        D.pin(qrTag);
        const qrDone = D.paste(
          qrBox,
          { x: 0.55, y: -0.65 },
          { who: 1, ready: 0.32 }
        );
        tEnd = Math.max(tEnd, qrDone);
        if (qrTag) {
          tEnd = Math.max(tEnd, D.sweep(qrTag, { who: 1, ready: qrDone - 0.1 }));
        }
      }
      const cvArrowSvg = q(".mgn-cvnote svg");
      if (cvArrowSvg) {
        const paths = Array.from(cvArrowSvg.querySelectorAll(".mgn-draw"));
        tEnd = Math.max(
          tEnd,
          D.penStroke(cvArrowSvg, paths, { who: 3, ready: 0.72, duration: 0.42 })
        );
      }
      const cvNoteWrite = q(".mgn-cvnote .mgn-write");
      if (cvNoteWrite) {
        tEnd = Math.max(
          tEnd,
          D.sweep(cvNoteWrite, { who: 3, ready: 0.92 })
        );
      }

      // 4. Education items placed & emerald PenMark ovals drawn
      const eduItems = qa(".mgn-edu-list > li");
      eduItems.forEach((item, idx) => {
        const ovalSvg = item.querySelector(".mgn-mark");
        const ovalPathEl = item.querySelector(".mgn-mark .mgn-draw");
        D.pin(ovalSvg);
        if (ovalPathEl) gsap.set(ovalPathEl, { strokeDashoffset: 1 });
        const itemAt = 0.75 + idx * 0.24;
        const itemDone = D.paste(
          item,
          { x: -0.22, y: 0.28 },
          { who: (idx + 1) % 4, ready: itemAt }
        );
        tEnd = Math.max(tEnd, itemDone);
        if (ovalSvg && ovalPathEl) {
          tEnd = Math.max(
            tEnd,
            D.penStroke(ovalSvg, [ovalPathEl], {
              who: 2,
              ready: itemDone - 0.08,
              duration: 0.45,
            })
          );
        }
      });

      // 5. Languages heading + hand-drawn emerald progress bars
      const langTitle = q(".mgn-langs h3");
      if (langTitle) {
        tEnd = Math.max(tEnd, D.sweep(langTitle, { who: 1, ready: 1.25 }));
      }
      qa(".mgn-lang").forEach((row, idx) => {
        const label = row.querySelector("b") as HTMLElement | null;
        const level = row.querySelector(".mgn-muted") as HTMLElement | null;
        const svg = row.querySelector("svg");
        const drawPath = row.querySelector(".mgn-draw");
        if (label) {
          gsap.set(label, { opacity: 0, y: 8 });
          tl.to(
            label,
            { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" },
            1.35 + idx * 0.2
          );
        }
        if (level) {
          gsap.set(level, { opacity: 0, y: 8 });
          tl.to(
            level,
            { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" },
            1.4 + idx * 0.2
          );
        }
        if (svg && drawPath) {
          tEnd = Math.max(
            tEnd,
            D.penStroke(svg, [drawPath], {
              who: 2,
              ready: 1.42 + idx * 0.22,
              duration: 0.42,
            })
          );
        }
      });

      return tEnd;
    },
    [education.length, languages.length]
  );

  // Section 4 (Compétences) live crew assembly
  const skillsAssembly = useSectionAssembly(
    skillsRef,
    (sec, D, tl) => {
      const q = (s: string) => sec.querySelector(s) as HTMLElement | null;
      const qa = (s: string) =>
        Array.from(sec.querySelectorAll(s)) as HTMLElement[];

      let tEnd = 0;

      // 1. Kicker & "Compétences" heading + MorphSVG underline
      const kicker = q(".mgn-kicker");
      if (kicker) {
        tEnd = Math.max(tEnd, D.sweep(kicker, { who: 0, ready: 0.05 }));
      }
      const hdChars = qa(".mgn-hd .mgn-ci");
      if (hdChars.length) {
        gsap.set(hdChars, { yPercent: 118, rotate: 6 });
        tl.to(
          hdChars,
          {
            yPercent: 0,
            rotate: 0,
            duration: 0.75,
            ease: "expo.out",
            stagger: 0.025,
          },
          0.12
        );
      }
      const uline = q(".mgn-uline");
      const morphPath = sec.querySelector(".mgn-morph") as SVGPathElement | null;
      if (uline && morphPath && morphPath.dataset.from && morphPath.dataset.to) {
        gsap.set(morphPath, { attr: { d: morphPath.dataset.from } });
        const strokeEnd = D.penStroke(uline, [morphPath], {
          who: 2,
          ready: 0.24,
          duration: 0.5,
        });
        tl.to(
          morphPath,
          { morphSVG: morphPath.dataset.to, duration: 0.55, ease: "power2.inOut" },
          0.3
        );
        tEnd = Math.max(tEnd, strokeEnd);
      }

      // 2. BookStack marqueed in with live W x H badge + books note + arrow
      const booksBox = q(".mgn-books-marquee");
      if (booksBox) {
        const booksDone = D.marquee(booksBox, { who: 1, ready: 0.28 });
        tEnd = Math.max(tEnd, booksDone);
      }
      const booksNoteEl = q(".mgn-books-note .mgn-write");
      const booksArrowSvg = q(".mgn-books-note svg");
      if (booksNoteEl) {
        tEnd = Math.max(tEnd, D.sweep(booksNoteEl, { who: 3, ready: 0.82 }));
      }
      if (booksArrowSvg) {
        const paths = Array.from(booksArrowSvg.querySelectorAll(".mgn-draw"));
        tEnd = Math.max(
          tEnd,
          D.penStroke(booksArrowSvg, paths, {
            who: 3,
            ready: 0.98,
            duration: 0.4,
          })
        );
      }

      // 3. Tool tiles picked & pasted (⌘V) into the dock + PenMark oval loop
      const toolsMarkSvg = q(".mgn-tools > .mgn-mark");
      const toolsMarkPath = q(".mgn-tools > .mgn-mark .mgn-draw");
      if (toolsMarkPath) gsap.set(toolsMarkPath, { strokeDashoffset: 1 });

      const toolSlots = qa(".mgn-tool-slot");
      let lastToolDone = 0.5;
      const offsets = [
        { x: -0.7, y: -0.8 },
        { x: 0.45, y: -0.95 },
        { x: -0.35, y: 0.85 },
        { x: 0.65, y: 0.7 },
        { x: 0.9, y: -0.55 },
      ];
      toolSlots.forEach((slot, idx) => {
        const done = D.paste(slot, offsets[idx % offsets.length], {
          who: idx % 4,
          ready: 0.42 + idx * 0.14,
        });
        lastToolDone = Math.max(lastToolDone, done);
        tEnd = Math.max(tEnd, done);
      });
      if (toolsMarkSvg && toolsMarkPath) {
        tEnd = Math.max(
          tEnd,
          D.penStroke(toolsMarkSvg, [toolsMarkPath], {
            who: 2,
            ready: lastToolDone - 0.05,
            duration: 0.5,
          })
        );
      }
      const toolNoteEl = q(".mgn-tool-note");
      if (toolNoteEl) {
        tEnd = Math.max(
          tEnd,
          D.sweep(toolNoteEl, { who: 2, ready: lastToolDone + 0.12 })
        );
      }

      // 4. Scout types skillsIntro word-by-word
      const introWords = qa(".mgn-skills-intro .ab-w");
      const introDone = introWords.length
        ? D.write(introWords, { who: 0, ready: 1.05 })
        : 1.4;
      tEnd = Math.max(tEnd, introDone);

      // 5. Pencil doodle & handwritten note
      const pencilSvg = q(".mgn-more svg");
      if (pencilSvg) {
        const paths = Array.from(pencilSvg.querySelectorAll(".mgn-draw"));
        tEnd = Math.max(
          tEnd,
          D.penStroke(pencilSvg, paths, {
            who: 3,
            ready: introDone - 0.1,
            duration: 0.45,
          })
        );
      }
      const moreNote = q(".mgn-more .mgn-write");
      if (moreNote) {
        tEnd = Math.max(
          tEnd,
          D.sweep(moreNote, { who: 3, ready: introDone + 0.18 })
        );
      }

      // 6. Marquee drags live W x H frame across the 2-column skills list
      const skillPanel = q(".mgn-skill-marquee");
      if (skillPanel) {
        tEnd = Math.max(tEnd, D.marquee(skillPanel, { who: 1, ready: 1.25 }));
      }

      return tEnd;
    },
    [tools.length, skills.length, books.length]
  );

  const style = {
    "--mgn-paper": colors.paper,
    "--mgn-night": colors.night,
    "--mgn-ink": colors.ink,
    "--mgn-pen": colors.pen,
    "--mgn-h": height,
    "--mgn-display": "'DM Serif Display', 'Fraunces', Georgia, serif",
    "--mgn-hand": "'Caveat', 'Caveat Brush', cursive",
    "--mgn-body": "'Inter Tight', ui-sans-serif, system-ui, -apple-system, sans-serif",
  } as React.CSSProperties;

  return (
    <div
      ref={rootRef}
      className={"mgn-root" + (className ? " " + className : "")}
      style={style}
    >
      <style>{CSS}</style>

      {/* SECTION 3 : FORMATION & LANGUES */}
      <section
        id="education-section"
        ref={eduRef}
        className="mgn-sheet ab-stage"
        aria-labelledby="mgn-edu-heading"
      >
        <div className="mgn-grain" aria-hidden="true" />
        <div className="mgn-edu" data-ab="">
          <div>
            <div className="mgn-kicker-row">
              <div className="mgn-kicker">§03 · Parcours &amp; Langues</div>
              <div className="ab-ctrl" style={{ color: "var(--mgn-pen)" }}>
                <button
                  type="button"
                  className="ab-ctrl-btn"
                  onClick={eduAssembly.replayOrSkip}
                >
                  {eduAssembly.phase === "intro" ? "Passer" : "↻ Revoir"}
                </button>
              </div>
            </div>
            <Heading text="Formation" seed={11} headingId="mgn-edu-heading" />
            {educationIntro && (
              <p className="mgn-p mgn-edu-intro mgn-muted">
                <AssemblyWords text={educationIntro} />
              </p>
            )}
            <ul className="mgn-edu-list">
              {education.map((e, i) => (
                <li key={i}>
                  <div className="ab-sel">
                    <div className="mgn-edu-t">
                      {e.circled ? (
                        <span className="mgn-mk">
                          {e.title}
                          <PenMark
                            kind="oval"
                            seed={30 + i}
                            padX={12}
                            padY={7}
                          />
                        </span>
                      ) : (
                        e.title
                      )}
                    </div>
                    <div className="mgn-edu-s">
                      {[e.place, e.period].filter(Boolean).join(" · ")}
                    </div>
                    <b className="ab-tag" aria-hidden="true">
                      {"parcours-0" + (i + 1) + ".md"}
                    </b>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            {cvUrl && (
              <div className="mgn-qr-wrap">
                <div className="mgn-qr-item">
                  <div className="ab-sel">
                    <a
                      className="mgn-qr"
                      href={cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={"Ouvrir le lien : " + cvUrl}
                    >
                      <span className="mgn-qr-tag">
                        <span className="mgn-write">{cvTag}</span>
                      </span>
                      <QRCode text={cvUrl} />
                    </a>
                    <b className="ab-tag" aria-hidden="true">
                      github.qr
                    </b>
                  </div>
                </div>
                <div className="mgn-cvnote mgn-hand">
                  <svg
                    viewBox="0 0 90 60"
                    className="mgn-ink"
                    aria-hidden="true"
                  >
                    <Arrow a={[84, 50]} b={[10, 16]} bend={-0.3} head={9} />
                  </svg>
                  <span className="mgn-write">{cvNote}</span>
                </div>
              </div>
            )}

            {languages.length > 0 && (
              <div className="mgn-langs">
                <h3>{languagesTitle}</h3>
                {languages.map((l, i) => (
                  <div className="mgn-lang" key={i}>
                    <b>{l.name}</b>
                    <span className="mgn-muted">{l.level}</span>
                    <svg
                      viewBox="0 0 200 16"
                      preserveAspectRatio="none"
                      aria-label={
                        l.name +
                        " : " +
                        Math.round(clamp(l.value, 0, 1) * 100) +
                        "%"
                      }
                      role="img"
                    >
                      <path
                        d="M2 9H198"
                        style={{
                          stroke: "var(--rule)",
                          strokeWidth: 1.2,
                          fill: "none",
                        }}
                      />
                      <path
                        className="mgn-draw"
                        pathLength={1}
                        d={handLine(
                          2,
                          2 + 196 * clamp(l.value, 0.02, 1),
                          8.5,
                          40 + i
                        )}
                        style={{
                          stroke: "var(--mgn-pen)",
                          strokeWidth: 2.4,
                          fill: "none",
                          strokeLinecap: "round",
                        }}
                      />
                    </svg>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <AgentCursorLayer agents={LIGHT_PAPER_AGENTS} />
      </section>

      {/* SECTION 4 : OUTILS & COMPÉTENCES */}
      <section
        id="skills-section"
        ref={skillsRef}
        className="mgn-sheet ab-stage"
        aria-labelledby="mgn-skills-heading"
      >
        <div className="mgn-grain" aria-hidden="true" />
        <div className="mgn-skills" data-ab="">
          <div className="mgn-skills-top">
            <div>
              <div className="mgn-kicker-row">
                <div className="mgn-kicker">§04 · Outils &amp; Savoir-faire</div>
                <div className="ab-ctrl" style={{ color: "var(--mgn-pen)" }}>
                  <button
                    type="button"
                    className="ab-ctrl-btn"
                    onClick={skillsAssembly.replayOrSkip}
                  >
                    {skillsAssembly.phase === "intro" ? "Passer" : "↻ Revoir"}
                  </button>
                </div>
              </div>
              <Heading
                text="Compétences"
                seed={12}
                headingId="mgn-skills-heading"
              />
              <div
                className="mgn-tools"
                onPointerLeave={() => setOn(-1)}
              >
                {tools.map((t, i) => (
                  <div key={t.name} className="mgn-tool-slot">
                    <div className="ab-sel">
                      <button
                        type="button"
                        className="mgn-tool"
                        style={{ background: t.bg, color: t.fg }}
                        data-on={on === i}
                        aria-label={t.name}
                        onPointerEnter={() => setOn(i)}
                        onFocus={() => setOn(i)}
                        onBlur={() => setOn(-1)}
                        onClick={() => setOn(i)}
                      >
                        {t.mark === "figma" ? <FigmaMark /> : t.mark}
                      </button>
                      <b className="ab-tag" aria-hidden="true">
                        {t.name.toLowerCase().replace(/[^a-z0-9]/g, "") + ".app"}
                      </b>
                    </div>
                  </div>
                ))}
                <PenMark kind="oval" seed={13} padX={6} padY={6} />
              </div>
              <div className="mgn-tool-note mgn-hand" aria-live="polite">
                <span key={on} className="mgn-note-swap">
                  {note}
                </span>
              </div>
            </div>

            {books.length > 0 && (
              <div className="mgn-books">
                <div className="mgn-books-marquee">
                  <BookStack books={books} />
                </div>
                <div className="mgn-books-note mgn-hand">
                  <span className="mgn-write">{booksNote}</span>
                  <svg
                    viewBox="0 0 60 50"
                    className="mgn-ink"
                    aria-hidden="true"
                    style={{
                      display: "block",
                      width: 54,
                      height: 44,
                      marginLeft: "auto",
                    }}
                  >
                    <Arrow a={[44, 4]} b={[18, 44]} bend={-0.35} head={8} />
                  </svg>
                </div>
              </div>
            )}
          </div>

          <div className="mgn-skills-low">
            <div>
              <p className="mgn-p mgn-muted mgn-skills-intro">
                <AssemblyWords text={skillsIntro} />
              </p>
              <div className="mgn-more mgn-hand">
                <PencilDoodle />
                <span className="mgn-write">{skillsMoreNote}</span>
              </div>
            </div>

            <div className="mgn-skill-marquee">
              <ul className="mgn-skill-list">
                {skills.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <AgentCursorLayer agents={LIGHT_PAPER_AGENTS} />
      </section>
    </div>
  );
}
