"use client";

import * as React from "react";
import gsap from "gsap";
import atelierDeskImage from "../../assets/images/studio_drawer_contents_1796674456718.jpg";
import { REALIZATIONS } from "../../data/realizations";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "../../data/socials";
import { SocialBrandIcon } from "../SocialBrandIcon";

/* Synapse Folio — Kenneth KPANOU edition.
   Preserves the live 4-agent GSAP crew self-assembly, draggable atelier board,
   pointer-reactive globe & eye, snapping grid/dot matrix, and §01–§03 showcase,
   restyled scrupulously to Hero 1's Studio Forest (#0b2f20), Warm Archival Paper (#f4f1ea),
   Charcoal Ink (#0d0f0e), Sage Mint (#cfeee0), and 'Anton' / 'Inter Tight' / 'Caveat Brush'. */

export type SynapseSlot = "star" | "links" | "eye" | "coral";
export type SynapseToken = string | { slot: SynapseSlot } | { box: string };
export type SynapseProject = {
  title: string;
  kind: string;
  year: string;
  blurb: string;
  href: string;
  video?: string;
  tag: string;
};
export type SynapseClient = { name: string; work: string; year: string };
export type SynapseAgent = { name: string; color: string };

export type SynapseFolioTemplateProps = {
  /** Height of the main board band. A definite length, never a percentage. */
  height?: string;
  brand?: string;
  scriptTag?: string;
  lead?: SynapseToken[];
  body?: SynapseToken[];
  note?: string;
  noteTag?: string;
  essentially?: string;
  projects?: SynapseProject[];
  clients?: SynapseClient[];
  closing?: string;
  email?: string;
  city?: string;
  timeZone?: string;
  agents?: SynapseAgent[];
  /** Play the self-assembly intro when entering viewport. The nav button replays it anytime. */
  playIntro?: boolean;
  showFooter?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

const DEFAULT_LEAD: SynapseToken[] = [
  "Je conçois",
  { slot: "star" },
  "des interfaces qui lient",
  { box: "design & ingénierie" },
  "produit.",
  { slot: "links" },
];

const DEFAULT_BODY: SynapseToken[] = [
  "Des plateformes SaaS aux expériences 3D, chaque projet",
  { slot: "eye" },
  "allie précision technique",
  { slot: "coral" },
  "et sens du détail.",
];

const DEFAULT_PROJECTS: SynapseProject[] = REALIZATIONS.slice(0, 3).map((r) => ({
  title: r.title,
  kind: `${r.category} · ${r.stackLabel}`,
  year: r.year,
  blurb: r.summary,
  href: r.repoUrl,
  video: r.videoUrl,
  tag: `${r.slug}-${r.indexLabel}.mp4`,
}));

const DEFAULT_CLIENTS: SynapseClient[] = [
  {
    name: "Marsal Smart Technologies",
    work: "Refonte B2B/B2C, carrousel 3D & catalogue 28 produits",
    year: "2026",
  },
  {
    name: "Orca Deco Bénin",
    work: "Catalogue mobilier multi-critères & RDV showroom",
    year: "2026",
  },
  {
    name: "DevConnect West Africa",
    work: "Architecture communautaire React & Supabase RLS",
    year: "2026",
  },
  {
    name: "IconLabs Studio",
    work: "Direction artistique web & scénographie interactive 3D",
    year: "2026",
  },
  {
    name: "PayFlow Bénin",
    work: "Passerelle Mobile Money & webhooks HMAC réconciliés",
    year: "2025",
  },
];

const DEFAULT_AGENTS: SynapseAgent[] = [
  { name: "Scout", color: "#1a5a40" },
  { name: "Weaver", color: "#0d0f0e" },
  { name: "Pilot", color: "#267353" },
  { name: "Relay", color: "#11402c" },
];

const SLOT_LABEL: Record<SynapseSlot, string> = {
  star: "etoile.svg",
  links: "liens.svg",
  eye: "regard.svg",
  coral: "trame.svg",
};

const useIso =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

// #region choreography
export function travel(d: number): number {
  return 0.24 + 0.14 * Math.log2(1 + Math.max(0, d) / 60);
}

export function chooseHand(
  hands: { x: number; y: number; t: number }[],
  p: { x: number; y: number },
  ready: number
): number {
  let best = 0;
  let bestT = Infinity;
  for (let i = 0; i < hands.length; i++) {
    const h = hands[i];
    const arrive = Math.max(
      h.t + travel(Math.hypot(p.x - h.x, p.y - h.y)),
      ready
    );
    if (arrive < bestT - 1e-6) {
      best = i;
      bestT = arrive;
    }
  }
  return best;
}

export function wordTime(word: string): number {
  return 0.045 + 0.013 * Math.min(14, word.length);
}

export function exitPoint(
  p: { x: number; y: number },
  w: number,
  h: number
): { x: number; y: number } {
  const d = [p.x, w - p.x, p.y, h - p.y];
  const m = d.indexOf(Math.min(...d));
  if (m === 0) return { x: -70, y: p.y };
  if (m === 1) return { x: w + 70, y: p.y };
  if (m === 2) return { x: p.x, y: -70 };
  return { x: p.x, y: h + 70 };
}

export function crewSize(width: number, full: number): number {
  if (width < 720) return Math.min(full, 3);
  return full;
}

export function wander(seed: number): { x: number; y: number } {
  const s = Math.sin(seed * 12.9898) * 43758.5453;
  const t = Math.sin(seed * 78.233) * 12345.6789;
  return {
    x: (s - Math.floor(s) - 0.5) * 48,
    y: (t - Math.floor(t) - 0.5) * 34,
  };
}

export function snapCell(
  x: number,
  y: number,
  size: number,
  cols: number,
  rows: number
): { x: number; y: number } | null {
  if (size <= 0 || x < 0 || y < 0) return null;
  const c = Math.floor(x / size);
  const r = Math.floor(y / size);
  if (c >= cols || r >= rows) return null;
  return { x: c * size, y: r * size };
}

export function meridians(a: number, r: number, n: number): number[] {
  const out: number[] = [];
  for (let k = 0; k < n; k++)
    out.push(Math.abs(Math.cos(a + (k * Math.PI) / n)) * r);
  return out;
}
// #endregion

type Pt = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };
type Tool = "arrow" | "text" | "cross" | "grab";
type Hand = {
  el: HTMLElement;
  g: HTMLElement;
  key: HTMLElement;
  frm: HTMLElement;
  badge: HTMLElement;
  x: number;
  y: number;
  t: number;
  tool: Tool;
  i: number;
  idle: number;
};
type Job = { ready?: number; who?: number };

function boxOf(el: HTMLElement, stage: HTMLElement): Box {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== stage) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function director(
  tl: gsap.core.Timeline,
  stage: HTMLElement,
  handEls: HTMLElement[],
  frames: HTMLElement[],
  viewH: number
) {
  const B = (el: HTMLElement) => boxOf(el, stage);
  const W = stage.offsetWidth;
  const starts: Pt[] = [
    { x: -60, y: viewH * 0.32 },
    { x: W + 60, y: viewH * 0.72 },
    { x: W * 0.3, y: viewH + 60 },
    { x: W * 0.7, y: -60 },
  ];
  const hands: Hand[] = handEls.map((el, i) => {
    const p = starts[i % starts.length];
    gsap.set(el, { x: p.x, y: p.y, opacity: 1 });
    return {
      el,
      g: el.querySelector(".sy-hg") as HTMLElement,
      key: el.querySelector(".sy-key") as HTMLElement,
      frm: frames[i],
      badge: frames[i].querySelector("b") as HTMLElement,
      x: p.x,
      y: p.y,
      t: 0,
      tool: "arrow" as Tool,
      i,
      idle: 0,
    };
  });

  const tool = (h: Hand, t: Tool, at: number) => {
    if (h.tool === t) return;
    tl.set(h.el, { attr: { "data-tool": t } }, Math.max(0, at));
    h.tool = t;
  };

  const click = (h: Hand, at: number) => {
    tl.to(
      h.g,
      { scale: 0.8, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.out" },
      at
    );
  };

  const key = (h: Hand, label: string, at: number) => {
    tl.call(
      () => {
        h.key.textContent = label;
      },
      [],
      at
    );
    tl.fromTo(
      h.key,
      { opacity: 0, y: 4 },
      { opacity: 1, y: 0, duration: 0.14, ease: "power2.out", immediateRender: false },
      at
    );
    tl.to(h.key, { opacity: 0, duration: 0.2 }, at + 0.55);
  };

  const walk = (h: Hand, p: Pt, at: number, dur?: number) => {
    const gap = at - h.t;
    if (gap > 0.9) {
      const w = wander(h.i * 31 + ++h.idle);
      tl.to(
        h.el,
        {
          x: h.x + w.x,
          y: h.y + w.y,
          duration: Math.min(gap - 0.15, 1.1),
          ease: "sine.inOut",
        },
        h.t + 0.05
      );
      h.x += w.x;
      h.y += w.y;
    }
    const d = dur ?? travel(Math.hypot(p.x - h.x, p.y - h.y));
    tl.to(h.el, { x: p.x, duration: d, ease: "power2.inOut" }, at);
    tl.to(h.el, { y: p.y, duration: d, ease: "power1.inOut" }, at);
    h.x = p.x;
    h.y = p.y;
    h.t = at + d;
    return h.t;
  };

  const glide = (h: Hand, p: Pt, at: number, d: number, ease: string) => {
    tl.to(h.el, { x: p.x, y: p.y, duration: d, ease }, at);
    h.x = p.x;
    h.y = p.y;
    h.t = at + d;
  };

  const begin = (p: Pt, o: Job = {}) => {
    const ready = o.ready ?? 0;
    const h =
      hands[
        o.who !== undefined ? o.who % hands.length : chooseHand(hands, p, ready)
      ];
    const tr = travel(Math.hypot(p.x - h.x, p.y - h.y));
    const leave = Math.max(h.t, ready - tr);
    const at = walk(h, p, leave, tr);
    return { h, at };
  };

  const write = (units: HTMLElement[], o: Job = {}) => {
    if (!units.length) return o.ready ?? 0;
    gsap.set(units, { opacity: 0 });
    const b0 = B(units[0]);
    const { h, at } = begin({ x: b0.x, y: b0.y + b0.h * 0.55 }, o);
    tool(h, "text", at - 0.12);
    click(h, at);
    let t = at + 0.08;
    for (const u of units) {
      const b = B(u);
      const d = wordTime(u.textContent || "xxxx");
      tl.to(
        h.el,
        { x: b.x + b.w, y: b.y + b.h * 0.55, duration: d, ease: "none" },
        t
      );
      tl.fromTo(
        u,
        { opacity: 0, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.16,
          ease: "power2.out",
          immediateRender: false,
        },
        t
      );
      h.x = b.x + b.w;
      h.y = b.y + b.h * 0.55;
      t += d;
    }
    h.t = t + 0.05;
    return h.t;
  };

  const paste = (
    el: HTMLElement,
    from: Pt,
    o: Job & { ghost?: HTMLElement | null } = {}
  ) => {
    const b = B(el);
    const sel = (el.querySelector(".sy-sel") as HTMLElement) || el;
    const off = { x: from.x * b.w, y: from.y * b.h };
    const hold = { x: b.x + b.w * 0.5, y: b.y + b.h * 0.42 };
    gsap.set(el, { x: off.x, y: off.y, opacity: 0, scale: 0.94 });
    const { h, at } = begin({ x: hold.x + off.x, y: hold.y + off.y }, o);
    tool(h, "grab", at - 0.1);
    tl.to(
      el,
      { opacity: 1, scale: 1, duration: 0.2, ease: "power2.out" },
      at - 0.12
    );
    click(h, at);
    tl.set(sel, { attr: { "data-on": "1" } }, at);
    const d = Math.min(0.85, travel(Math.hypot(off.x, off.y)) * 1.05 + 0.08);
    const go = at + 0.32;
    tl.to(el, { x: 0, y: 0, duration: d, ease: "power3.inOut" }, go);
    glide(h, hold, go, d, "power3.inOut");
    click(h, go + d);
    key(h, "⌘V", go + d);
    if (o.ghost) tl.to(o.ghost, { opacity: 0, duration: 0.15 }, go + d);
    tl.set(sel, { attr: { "data-on": "0" } }, go + d + 0.4);
    h.t = go + d + 0.14;
    return h.t;
  };

  const sizeFrame = (
    h: Hand,
    w1: number,
    h1: number,
    at: number,
    d: number
  ) => {
    const f = h.frm;
    const st = { w: 0, h: 0 };
    const paint = () => {
      f.style.width = st.w + "px";
      f.style.height = st.h + "px";
      h.badge.textContent = Math.round(st.w) + " × " + Math.round(st.h);
    };
    tl.to(
      st,
      { w: w1, h: h1, duration: d, ease: "power2.inOut", onUpdate: paint, onStart: paint },
      at
    );
  };

  const marquee = (el: HTMLElement, o: Job = {}) => {
    const b = B(el);
    gsap.set(el, { clipPath: "inset(0% 100% 100% 0%)" });
    const { h, at } = begin({ x: b.x, y: b.y }, o);
    tool(h, "cross", at - 0.12);
    click(h, at);
    const d = 0.38 + 0.1 * Math.log2(1 + (b.w + b.h) / 120);
    tl.set(h.frm, { x: b.x, y: b.y, opacity: 1 }, at + 0.02);
    sizeFrame(h, b.w, b.h, at + 0.06, d);
    tl.to(
      el,
      { clipPath: "inset(0% 0% 0% 0%)", duration: d, ease: "power2.inOut" },
      at + 0.06
    );
    glide(h, { x: b.x + b.w, y: b.y + b.h }, at + 0.06, d, "power2.inOut");
    tl.to(h.frm, { opacity: 0, duration: 0.18 }, at + 0.06 + d + 0.1);
    h.t += 0.1;
    return h.t;
  };

  const pen = (el: HTMLElement, o: Job = {}) => {
    const b = B(el);
    gsap.set(el, { scaleX: 0, transformOrigin: "0% 50%" });
    const { h, at } = begin({ x: b.x, y: b.y + b.h / 2 }, o);
    tool(h, "cross", at - 0.12);
    click(h, at);
    const d = 0.32 + 0.1 * Math.log2(1 + b.w / 40);
    tl.to(el, { scaleX: 1, duration: d, ease: "power1.inOut" }, at + 0.06);
    glide(
      h,
      { x: b.x + b.w, y: b.y + b.h / 2 },
      at + 0.06,
      d,
      "power1.inOut"
    );
    click(h, h.t);
    h.t += 0.08;
    return h.t;
  };

  const disc = (el: HTMLElement, o: Job = {}) => {
    const b = B(el);
    const c = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    gsap.set(el, { clipPath: "circle(0% at 50% 50%)" });
    const { h, at } = begin(c, o);
    tool(h, "cross", at - 0.12);
    click(h, at);
    tl.to(
      el,
      { clipPath: "circle(71% at 50% 50%)", duration: 0.75, ease: "power2.inOut" },
      at + 0.06
    );
    glide(
      h,
      { x: c.x + b.w * 0.36, y: c.y + b.h * 0.36 },
      at + 0.06,
      0.75,
      "power2.inOut"
    );
    h.t += 0.08;
    return h.t;
  };

  const leave = (after: number) => {
    let end = after;
    for (const h of hands) {
      tool(h, "arrow", Math.max(h.t, after - 0.2));
      const p = exitPoint({ x: h.x, y: h.y }, W, viewH);
      const at = Math.max(h.t, after) + 0.05 + h.i * 0.08;
      const d = travel(Math.hypot(p.x - h.x, p.y - h.y));
      tl.to(h.el, { x: p.x, y: p.y, duration: d, ease: "power2.in" }, at);
      end = Math.max(end, at + d);
    }
    return end;
  };

  return { B, hands, write, paste, marquee, pen, disc, leave };
}

function buildIntro(hero: HTMLElement, viewH: number) {
  const tl = gsap.timeline({ paused: true });
  const all = Array.from(hero.querySelectorAll(".sy-hand")) as HTMLElement[];
  const frames = Array.from(hero.querySelectorAll(".sy-frm")) as HTMLElement[];
  const n = crewSize(hero.offsetWidth, all.length);
  const D = director(tl, hero, all.slice(0, n), frames, viewH);
  const q = (s: string) => hero.querySelector(s) as HTMLElement | null;
  const seen = (el: HTMLElement | null): el is HTMLElement =>
    !!el && D.B(el).y + 24 < viewH;
  const units = (s: string) =>
    (
      Array.from(
        hero.querySelectorAll(s + " .sy-w, " + s + " .sy-ghost")
      ) as HTMLElement[]
    ).filter(seen);
  const ico = (k: SynapseSlot) => q('.sy-slot[data-slot="' + k + '"] .sy-obj');
  const ghost = (k: SynapseSlot) =>
    q('.sy-slot[data-slot="' + k + '"] .sy-ghost');

  gsap.set(Array.from(hero.querySelectorAll(".sy-ghost")), { opacity: 1 });

  const run = (el: HTMLElement | null, f: (el: HTMLElement) => number) =>
    seen(el) ? f(el) : 0;

  const end1 = D.write(units(".sy-p1"), { who: 0, ready: 0.2 });
  const end2 = D.write(units(".sy-p2"), { who: 0, ready: end1 + 0.12 });
  run(q(".sy-gridpanel"), (el) => D.marquee(el, { ready: 0.25 }));
  run(q(".sy-note"), (el) =>
    D.paste(el, { x: 0.15, y: -1.25 }, { ready: 0.45 })
  );
  const handDone = run(q(".sy-handobj"), (el) =>
    D.paste(el, { x: -0.55, y: 0.35 }, { ready: 0.7 })
  );
  run(q(".sy-photo"), (el) =>
    D.paste(el, { x: 0.25, y: 0.75 }, { ready: 1.0 })
  );
  run(q(".sy-wire"), (el) => D.pen(el, { ready: handDone + 0.05 }));
  run(q(".sy-globe"), (el) => D.disc(el, { ready: 1.5 }));
  for (const k of ["star", "links"] as SynapseSlot[]) {
    run(ico(k), (el) =>
      D.paste(
        el,
        { x: k === "star" ? -0.6 : 0.9, y: -1.35 },
        { ready: end1 - (k === "star" ? 0.3 : 0), ghost: ghost(k) }
      )
    );
  }
  const armDone = run(q(".sy-armobj"), (el) =>
    D.paste(el, { x: 0.55, y: -0.9 }, { ready: 2.4 })
  );
  const arrow = q(".sy-arrow");
  if (armDone && arrow) {
    gsap.set(arrow, { opacity: 0, x: -8 });
    tl.to(arrow, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, armDone);
  }
  run(q(".sy-bustobj"), (el) =>
    D.paste(el, { x: 0.7, y: 0.5 }, { ready: 2.8 })
  );
  for (const k of ["eye", "coral"] as SynapseSlot[]) {
    run(ico(k), (el) =>
      D.paste(
        el,
        { x: k === "eye" ? 0.6 : -1.2, y: 1.7 },
        { ready: end2 - (k === "eye" ? 0.5 : 0.1), ghost: ghost(k) }
      )
    );
  }
  run(q(".sy-chipsobj"), (el) => D.paste(el, { x: -0.4, y: 1.1 }, { ready: end2 }));
  const essDone = run(q(".sy-ess"), (el) => D.marquee(el, { ready: end2 - 0.2 }));

  for (const s of [".sy-p1", ".sy-p2"]) {
    for (const el of Array.from(
      hero.querySelectorAll(s + " .sy-ghost")
    ) as HTMLElement[]) {
      if (!seen(el)) gsap.set(el, { opacity: 0 });
    }
  }
  const after = Math.max(tl.duration(), end2, essDone) + 0.15;
  D.leave(after);
  return tl;
}

type CSSVars = React.CSSProperties & Record<string, string | number>;

function Icon({ k }: { k: SynapseSlot }) {
  if (k === "star") {
    return (
      <svg viewBox="0 0 52 44" aria-hidden="true">
        <path
          d="M22 4c1.6 10.4 4.6 13.4 15 15-10.4 1.6-13.4 4.6-15 15-1.6-10.4-4.6-13.4-15-15 10.4-1.6 13.4-4.6 15-15z"
          fill="currentColor"
        />
        <path
          d="M40 22c.9 5.6 2.4 7.1 8 8-5.6.9-7.1 2.4-8 8-.9-5.6-2.4-7.1-8-8 5.6-.9 7.1-2.4 8-8z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (k === "links") {
    return (
      <svg viewBox="0 0 64 40" aria-hidden="true">
        {[
          ["4", "-16", "21"],
          ["26", "14", "43"],
        ].map(([x, r, c]) => (
          <g key={x} transform={"rotate(" + r + " " + c + " 20)"}>
            <rect
              x={x}
              y="9"
              width="34"
              height="22"
              rx="11"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
            />
            <rect
              x={x}
              y="9"
              width="34"
              height="22"
              rx="11"
              fill="none"
              stroke="var(--bg)"
              strokeWidth="1.6"
            />
          </g>
        ))}
      </svg>
    );
  }
  if (k === "eye") {
    return (
      <svg viewBox="0 0 84 40" aria-hidden="true">
        <path
          d="M3 20C16 5 68 5 81 20 68 35 16 35 3 20z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <ellipse
          cx="42"
          cy="20"
          rx="26"
          ry="11"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <g className="sy-pupil">
          <ellipse
            cx="42"
            cy="20"
            rx="14"
            ry="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="42" cy="20" r="5.5" fill="currentColor" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 60 48" aria-hidden="true">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M30 44V26M30 26c-4-7-12-9-19-14M30 26c5-8 13-11 20-16M18 18c-3-4-2-9 1-13M24 21c0-6 2-12 6-16M40 19c1-5 5-9 10-12M30 33c-6-1-11 2-17 4M30 33c7-1 13 2 18 5" />
        <circle cx="11" cy="12" r="2.2" fill="currentColor" />
        <circle cx="19" cy="5" r="2.2" fill="currentColor" />
        <circle cx="30" cy="5" r="2.4" fill="currentColor" />
        <circle cx="50" cy="7" r="2.2" fill="currentColor" />
        <circle cx="48" cy="38" r="2.2" fill="currentColor" />
        <circle cx="13" cy="37" r="2.2" fill="currentColor" />
      </g>
    </svg>
  );
}

function Words({ tokens }: { tokens: SynapseToken[] }) {
  const out: React.ReactNode[] = [];
  tokens.forEach((t, i) => {
    if (typeof t === "string") {
      t.split(/\s+/)
        .filter(Boolean)
        .forEach((w, j) => {
          out.push(
            <span key={i + "-" + j} className="sy-w">
              {w}
            </span>,
            " "
          );
        });
    } else if ("box" in t) {
      out.push(
        <span key={i} className="sy-w sy-box">
          {t.box}
        </span>,
        " "
      );
    } else {
      out.push(
        <span key={i} className="sy-slot" data-slot={t.slot}>
          <i className="sy-ghost" aria-hidden="true" />
          <span className="sy-obj" data-label={SLOT_LABEL[t.slot]}>
            <span className="sy-sel">
              <span className="sy-ico">
                <Icon k={t.slot} />
              </span>
              <b className="sy-tag" aria-hidden="true">
                {SLOT_LABEL[t.slot]}
              </b>
            </span>
          </span>
        </span>,
        " "
      );
    }
  });
  return <>{out}</>;
}

const GLYPHS = (
  <>
    <svg className="sy-gl sy-gl-arrow" width="22" height="22" viewBox="0 0 22 22">
      <path
        d="M1.6 1.6v15.6l4.3-4.1 3.1 6.6 2.9-1.3-3-6.5h6.1z"
        fill="var(--c)"
        stroke="#f4f1ea"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
    <svg className="sy-gl sy-gl-text" width="14" height="24" viewBox="0 0 14 24">
      <path
        d="M2.5 2h3.5M8 2h3.5M7 2.5v19M2.5 22h3.5M8 22h3.5"
        fill="none"
        stroke="#f4f1ea"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M2.5 2h3.5M8 2h3.5M7 2.5v19M2.5 22h3.5M8 22h3.5"
        fill="none"
        stroke="var(--c)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
    <svg className="sy-gl sy-gl-cross" width="24" height="24" viewBox="0 0 24 24">
      <path d="M12 1v22M1 12h22" stroke="#f4f1ea" strokeWidth="4" />
      <path d="M12 1v22M1 12h22" stroke="var(--c)" strokeWidth="1.6" />
    </svg>
    <svg className="sy-gl sy-gl-grab" width="24" height="24" viewBox="0 0 24 24">
      <path
        d="M12 1.5l3.2 3.6h-2.1v5.8h5.8V8.8l3.6 3.2-3.6 3.2v-2.1h-5.8v5.8h2.1L12 22.5l-3.2-3.6h2.1v-5.8H5.1v2.1L1.5 12l3.6-3.2v2.1h5.8V5.1H8.8z"
        fill="var(--c)"
        stroke="#f4f1ea"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  </>
);

function Hands({ agents }: { agents: SynapseAgent[] }) {
  return (
    <div className="sy-hands" aria-hidden="true">
      {agents.map((a, i) => (
        <div
          key={"f" + i}
          className="sy-frm"
          style={{ "--c": a.color } as CSSVars}
        >
          <b />
        </div>
      ))}
      {agents.map((a, i) => (
        <div
          key={"h" + i}
          className="sy-hand"
          data-tool="arrow"
          style={{ "--c": a.color } as CSSVars}
        >
          <div className="sy-hg">{GLYPHS}</div>
          <span className="sy-name">{a.name}</span>
          <span className="sy-key" />
        </div>
      ))}
    </div>
  );
}

function Obj({
  className,
  label,
  depth = 0,
  drag = true,
  children,
}: {
  className: string;
  label: string;
  depth?: number;
  drag?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={"sy-obj " + className}>
      <div
        className="sy-sel"
        data-drag={drag ? "" : undefined}
        title={drag ? "Glisser (double-clic pour réinitialiser)" : undefined}
      >
        <div className="sy-par" style={{ "--d": depth } as CSSVars}>
          {children}
        </div>
        <b className="sy-tag" aria-hidden="true">
          {label}
        </b>
      </div>
    </div>
  );
}

function ArmSchematicSvg() {
  return (
    <svg
      viewBox="0 0 240 124"
      className="sy-arm-svg"
      aria-hidden="true"
    >
      <rect
        x="48"
        y="8"
        width="184"
        height="108"
        rx="4"
        fill="#f4f1ea"
        stroke="#0d0f0e"
        strokeWidth="2"
      />
      <line x1="60" y1="26" x2="220" y2="26" stroke="#11402c" strokeWidth="1.4" strokeDasharray="3 3" />
      <rect x="64" y="38" width="96" height="58" rx="2" fill="#0b2f20" />
      <path d="M84 56l20 12-20 12V56z" fill="#cfeee0" />
      <rect x="172" y="38" width="46" height="24" rx="2" fill="#e7e2d7" stroke="#0d0f0e" strokeWidth="1.2" />
      <rect x="172" y="70" width="46" height="26" rx="2" fill="#cfeee0" stroke="#0d0f0e" strokeWidth="1.2" />
      <path
        d="M8 62h54M52 50l14 12-14 12"
        fill="none"
        stroke="#cfeee0"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="58" cy="18" r="3" fill="#11402c" />
      <circle cx="222" cy="106" r="3" fill="#11402c" />
    </svg>
  );
}

function BustMarkSvg() {
  return (
    <svg
      viewBox="0 0 120 124"
      className="sy-bust-svg"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="60,8 106,32 106,84 60,114 14,84 14,32" fill="rgba(207,238,224,0.08)" />
        <polyline points="14,32 60,58 106,32" />
        <line x1="60" y1="58" x2="60" y2="114" />
        <circle cx="60" cy="48" r="14" stroke="#f4f1ea" />
        <path d="M36 88c4-14 14-22 24-22s20 8 24 22" stroke="#cfeee0" />
      </g>
    </svg>
  );
}

function DraftingCaliperSvg() {
  return (
    <svg viewBox="0 0 562 231" className="sy-hand-vec" aria-hidden="true">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect
          x="150"
          y="36"
          width="380"
          height="156"
          rx="4"
          fill="rgba(17, 64, 44, 0.72)"
          stroke="#cfeee0"
          strokeWidth="2.4"
        />
        <line x1="150" y1="70" x2="530" y2="70" stroke="rgba(207,238,224,0.4)" strokeWidth="1.5" strokeDasharray="5 5" />
        <circle cx="172" cy="53" r="4.5" fill="#cfeee0" />
        <circle cx="190" cy="53" r="4.5" fill="#f4f1ea" />
        <circle cx="208" cy="53" r="4.5" fill="rgba(207,238,224,0.45)" />
        <path
          d="M194 114L238 92L238 168L194 144Z"
          fill="#f4f1ea"
          stroke="#0d0f0e"
          strokeWidth="2"
        />
        <path
          d="M272 104h120M272 128h210M272 152h164"
          stroke="#f4f1ea"
          strokeWidth="6"
        />
        <path
          d="M272 128h118"
          stroke="#cfeee0"
          strokeWidth="6"
        />
        <path
          d="M72 115h78"
          stroke="#cfeee0"
          strokeWidth="3"
          strokeDasharray="6 6"
        />
        <circle cx="64" cy="115" r="10" fill="#f4f1ea" stroke="#0d0f0e" strokeWidth="2.4" />
      </g>
    </svg>
  );
}

function Globe() {
  return (
    <svg viewBox="0 0 100 100" className="sy-globe-svg" aria-hidden="true">
      <circle cx="50" cy="50" r="46" />
      {[-30, -15, 0, 15, 30].map((y) => (
        <ellipse
          key={y}
          cx="50"
          cy={50 + y}
          rx={Math.sqrt(46 * 46 - y * y)}
          ry={Math.max(1.5, 7 - Math.abs(y) / 6)}
        />
      ))}
      {[0, 1, 2, 3].map((k) => (
        <ellipse
          key={"m" + k}
          className="sy-mer"
          cx="50"
          cy="50"
          rx={meridians(0.35, 46, 4)[k]}
          ry="46"
        />
      ))}
    </svg>
  );
}

function clock(timeZone: string) {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone,
    }).format(new Date());
  } catch {
    return "";
  }
}

export default function SynapseFolioTemplate({
  height = "100svh",
  brand = "KENNETH KPN",
  scriptTag = "Craft & Code",
  lead = DEFAULT_LEAD,
  body = DEFAULT_BODY,
  note = "Développeur Full-Stack & Designer UI/UX à Cotonou",
  noteTag = "Craft & Code",
  essentially = "Mon approche réunit architecture React & TypeScript rigoureuse, direction artistique soignée et animations fluides pour transformer des produits complexes en interfaces évidentes.",
  projects = DEFAULT_PROJECTS,
  clients = DEFAULT_CLIENTS,
  closing = "Un projet ambitieux qui mérite une interface d'exception ?",
  email = CONTACT_EMAIL,
  city = "COTONOU",
  timeZone = "Africa/Porto-Novo",
  agents = DEFAULT_AGENTS,
  playIntro = true,
  showFooter = false,
  className,
  style,
}: SynapseFolioTemplateProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const heroRef = React.useRef<HTMLElement | null>(null);
  const tlRef = React.useRef<gsap.core.Timeline | null>(null);
  const [run, setRun] = React.useState(0);
  const [phase, setPhase] = React.useState<"idle" | "intro" | "done">("idle");
  const [dots, setDots] = React.useState(false);
  const [time, setTime] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  // Trigger the crew self-assembly automatically when the visitor scrolls into #gallery-section
  // (or immediately if already visible), plus on every manual replay click.
  React.useEffect(() => {
    const hero = heroRef.current;
    if (!hero || !playIntro) return;
    if (run > 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRun(1);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(hero);
    return () => io.disconnect();
  }, [playIntro, run]);

  useIso(() => {
    const hero = heroRef.current;
    if (!hero || !run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let dead = false;
    let ctx: gsap.Context | null = null;
    hero.classList.add("sy-pending");
    for (const el of Array.from(
      hero.querySelectorAll("[data-drag]")
    ) as HTMLElement[]) {
      el.style.translate = "";
      delete el.dataset.off;
    }
    const finish = () => {
      if (dead) return;
      ctx?.revert();
      tlRef.current = null;
      hero.removeAttribute("data-phase");
      setPhase("done");
    };
    const start = () => {
      if (dead) return;
      ctx = gsap.context(() => {
        const tl = buildIntro(
          hero,
          Math.max(hero.offsetHeight, window.innerHeight)
        );
        tl.eventCallback("onComplete", finish);
        tlRef.current = tl;
      }, hero);
      hero.classList.remove("sy-pending");
      hero.setAttribute("data-phase", "intro");
      setPhase("intro");
      tlRef.current?.play();
    };
    const fonts = document.fonts;
    const ready = fonts
      ? Promise.all([
          fonts.load("400 40px Anton"),
          fonts.load("500 14px 'Inter Tight'"),
        ]).catch(() => null)
      : Promise.resolve(null);
    const timer = window.setTimeout(start, 900);
    ready.then(() => {
      window.clearTimeout(timer);
      start();
    });
    const onResize = () => tlRef.current?.progress(1);
    window.addEventListener("resize", onResize);
    return () => {
      dead = true;
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      tlRef.current?.kill();
      tlRef.current = null;
      ctx?.revert();
      hero.classList.remove("sy-pending");
      hero.removeAttribute("data-phase");
    };
  }, [run]);

  React.useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const grid = hero.querySelector(".sy-grid") as HTMLElement | null;
    const cell = hero.querySelector(".sy-cell") as HTMLElement | null;
    const pupils = Array.from(hero.querySelectorAll(".sy-pupil")) as SVGGElement[];
    const mers = Array.from(hero.querySelectorAll(".sy-mer")) as SVGEllipseElement[];
    let raf = 0;
    let px = -1e4;
    let py = -1e4;
    let mx = 0;
    const paint = () => {
      raf = 0;
      const r = hero.getBoundingClientRect();
      mx = Math.max(-1, Math.min(1, ((px - r.left) / r.width) * 2 - 1));
      const my = Math.max(
        -1,
        Math.min(1, ((py - r.top) / Math.min(r.height, window.innerHeight)) * 2 - 1)
      );
      if (!reduce) {
        hero.style.setProperty("--mx", mx.toFixed(3));
        hero.style.setProperty("--my", my.toFixed(3));
      }
      if (grid && cell) {
        const g = grid.getBoundingClientRect();
        const size = g.width / 12;
        const c = snapCell(
          px - g.left,
          py - g.top,
          size,
          12,
          Math.round(g.height / size)
        );
        if (c) {
          cell.style.width = cell.style.height = size + "px";
          cell.style.transform = "translate(" + c.x + "px," + c.y + "px)";
          cell.style.opacity = "1";
        } else cell.style.opacity = "0";
      }
      for (const p of pupils) {
        const svg = p.ownerSVGElement;
        if (!svg) continue;
        const b = svg.getBoundingClientRect();
        const dx = px - (b.left + b.width / 2);
        const dy = py - (b.top + b.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const k = reduce ? 0 : Math.min(1, d / 240);
        p.setAttribute(
          "transform",
          "translate(" +
            ((dx / d) * 9 * k).toFixed(2) +
            " " +
            ((dy / d) * 4 * k).toFixed(2) +
            ")"
        );
      }
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      if (cell) cell.style.opacity = "0";
    };

    let drag: {
      el: HTMLElement;
      sx: number;
      sy: number;
      ox: number;
      oy: number;
    } | null = null;
    const onDown = (e: PointerEvent) => {
      if (!fine || e.button !== 0 || hero.getAttribute("data-phase") === "intro")
        return;
      const el = (e.target as Element).closest("[data-drag]") as HTMLElement | null;
      if (!el) return;
      e.preventDefault();
      const [ox, oy] = (el.dataset.off || "0,0").split(",").map(Number);
      drag = { el, sx: e.clientX, sy: e.clientY, ox, oy };
      el.setPointerCapture(e.pointerId);
      el.setAttribute("data-dragging", "");
    };
    const onDrag = (e: PointerEvent) => {
      if (!drag) return;
      const x = Math.round(drag.ox + e.clientX - drag.sx);
      const y = Math.round(drag.oy + e.clientY - drag.sy);
      drag.el.style.translate = x + "px " + y + "px";
      drag.el.dataset.off = x + "," + y;
    };
    const onUp = () => {
      if (!drag) return;
      drag.el.removeAttribute("data-dragging");
      drag = null;
    };
    const onDbl = (e: MouseEvent) => {
      const el = (e.target as Element).closest("[data-drag]") as HTMLElement | null;
      if (!el) return;
      el.style.translate = "";
      delete el.dataset.off;
    };

    let spin = 0;
    let a = 0.35;
    let last = 0;
    let onScreen = true;
    const io = new IntersectionObserver((es) => {
      onScreen = es[0].isIntersecting;
      if (onScreen && !spin && !reduce) spin = requestAnimationFrame(turn);
    });
    const turn = (t: number) => {
      spin = 0;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      a += dt * (0.45 + mx * 0.9);
      const rx = meridians(a, 46, mers.length);
      mers.forEach((m, i) => m.setAttribute("rx", rx[i].toFixed(2)));
      if (onScreen) spin = requestAnimationFrame(turn);
      else last = 0;
    };
    io.observe(hero);

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    hero.addEventListener("pointerdown", onDown);
    hero.addEventListener("pointermove", onDrag);
    hero.addEventListener("pointerup", onUp);
    hero.addEventListener("pointercancel", onUp);
    hero.addEventListener("dblclick", onDbl);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(spin);
      io.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      hero.removeEventListener("pointerdown", onDown);
      hero.removeEventListener("pointermove", onDrag);
      hero.removeEventListener("pointerup", onUp);
      hero.removeEventListener("pointercancel", onUp);
      hero.removeEventListener("dblclick", onDbl);
    };
  }, []);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.classList.add("sy-js");
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    for (const el of Array.from(root.querySelectorAll("[data-rv]"))) io.observe(el);
    const tick = () => setTime(clock(timeZone));
    tick();
    const id = window.setInterval(tick, 20000);
    return () => {
      io.disconnect();
      window.clearInterval(id);
    };
  }, [timeZone]);

  const replay = () => {
    if (phase === "intro" && tlRef.current) {
      tlRef.current.progress(1);
      return;
    }
    setRun((r) => (r === 0 ? 1 : r + 1));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
      return;
    } catch {
      // Fallback for sandboxed iframes where navigator.clipboard is restricted
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
        return;
      }
    } catch {
      // Final fallback opens mail client
    }
    window.location.href = "mailto:" + email;
  };

  return (
    <div
      id="gallery-section"
      ref={rootRef}
      className={"sy-root" + (className ? " " + className : "")}
      style={style}
    >
      <style>{CSS}</style>
      <section
        ref={heroRef}
        className="sy-hero"
        style={{ minHeight: height }}
        aria-label="Présentation interactive et réalisations — Kenneth KPANOU"
      >
        <i className="sy-guide" aria-hidden="true" />
        <header className="sy-nav">
          <a
            className="sy-brand"
            href="#hero-section"
            onClick={(e) => {
              const nav = (
                window as unknown as {
                  __PORTFOLIO_NAV__?: { toHero: () => void };
                }
              ).__PORTFOLIO_NAV__;
              if (nav?.toHero) {
                e.preventDefault();
                nav.toHero();
              }
            }}
          >
            <span className="sy-brand-word">{brand}</span>
            <span className="sy-brand-script">{scriptTag}</span>
          </a>
          <button
            type="button"
            className="sy-replay"
            onClick={replay}
            aria-label={
              phase === "intro" ? "Passer l'assemblage" : "Rejouer l'assemblage"
            }
          >
            <span>{phase === "intro" ? "Passer" : "Rejouer"}</span>
            <span className="sy-rp-w"> l&apos;intro</span>
          </button>
          <p className="sy-time">
            <span>Heure locale</span>
            <span>
              {city} · {time || "--:--"}
            </span>
          </p>
        </header>

        <div className="sy-main sy-cols">
          <div className="sy-copy">
            <div className="sy-stmt">
              <h2 className="sy-h sy-p1">
                <Words tokens={lead} />
              </h2>
              <div className="sy-p2row">
                <p className="sy-h sy-p2">
                  <Words tokens={body} />
                </p>
                <div className="sy-pair" aria-hidden="true">
                  <Obj className="sy-armobj" label="ui-système.svg" depth={6}>
                    <span className="sy-armbox">
                      <ArmSchematicSvg />
                    </span>
                  </Obj>
                  <svg className="sy-arrow" viewBox="0 0 24 12" aria-hidden="true">
                    <path
                      d="M1 6h20M16 1.5 21 6l-5 4.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                  </svg>
                  <Obj className="sy-bustobj" label="atelier.svg" depth={10}>
                    <BustMarkSvg />
                  </Obj>
                </div>
              </div>
            </div>
            <div className="sy-foot">
              <Obj className="sy-chipsobj" label="trame.papier" drag={false}>
                <button
                  type="button"
                  className="sy-toggle"
                  aria-pressed={dots}
                  onClick={() => setDots((d) => !d)}
                  aria-label="Basculer le tableau entre grille et papier pointillé"
                >
                  <span className="sy-tg-a">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <ellipse cx="12" cy="12" rx="4" ry="9" />
                      <path d="M3 12h18M5 7.5h14M5 16.5h14" />
                    </svg>
                  </span>
                  <span className="sy-tg-b" aria-hidden="true" />
                </button>
              </Obj>
              <div className="sy-obj sy-ess">
                <p className="sy-ess-h">
                  En résumé
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M8 1.5a2.6 2.6 0 0 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM8 9.3a2.6 2.6 0 0 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM1.5 8a2.6 2.6 0 0 1 5.2 0 2.6 2.6 0 0 1-5.2 0zM9.3 8a2.6 2.6 0 0 1 5.2 0 2.6 2.6 0 0 1-5.2 0z"
                      fill="currentColor"
                    />
                  </svg>
                </p>
                <p className="sy-ess-p">{essentially}</p>
                <i className="sy-ess-x" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="sy-boardwrap">
            <div
              className="sy-board"
              data-paper={dots ? "dots" : "grid"}
              aria-hidden="true"
            >
              <div className="sy-obj sy-gridpanel">
                <div className="sy-grid">
                  <i className="sy-cell" />
                </div>
              </div>
              <Obj className="sy-note" label="note.md" depth={4}>
                <div className="sy-notecard">
                  <span className="sy-bars">
                    <i />
                    <i />
                    <i />
                    <i />
                    <b />
                  </span>
                  <span className="sy-note-t">{note}</span>
                  <span className="sy-note-t">
                    &mdash; une pratique <em>{noteTag}</em> vivante.
                  </span>
                </div>
              </Obj>
              <Obj className="sy-handobj" label="atelier-outil.svg" depth={12}>
                <DraftingCaliperSvg />
                <svg className="sy-gizmo" viewBox="0 0 562 231" aria-hidden="true">
                  <path d="M58 14C10 58 8 150 52 214" />
                  <path d="M47 8l13 4-6 12M44 220l10-6-2-13" />
                  <path d="M140 118h26M153 105v26M326 34h22M337 23v22" />
                </svg>
              </Obj>
              <div className="sy-obj sy-wire">
                <i />
              </div>
              <Obj className="sy-photo" label="atelier.jpg" depth={7}>
                <div className="sy-win">
                  <span className="sy-winbar">
                    <i />
                  </span>
                  <img
                    src={atelierDeskImage}
                    alt="Table d'atelier — esquisses, plume et compas"
                    width={740}
                    height={484}
                    loading="eager"
                    draggable={false}
                  />
                </div>
              </Obj>
              <div className="sy-obj sy-globe">
                <div className="sy-par" style={{ "--d": 5 } as CSSVars}>
                  <Globe />
                </div>
              </div>
            </div>
          </div>
        </div>
        <Hands agents={agents} />
      </section>

      <section className="sy-sec sy-cols" aria-labelledby="sy-work-h">
        <header className="sy-label" data-rv="">
          <span>&sect;01</span>
          <span className="sy-sec-script">Sélection</span>
          <h2 id="sy-work-h">Réalisations phares</h2>
          <p>
            Trois plateformes récentes conçues de la direction artistique jusqu&apos;à la mise en production.
          </p>
        </header>
        <div className="sy-cards">
          {projects.map((p, i) => (
            <a
              key={p.title}
              className="sy-card"
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              data-rv=""
              style={{ "--i": i } as CSSVars}
            >
              <span className="sy-cimg">
                {p.video ? (
                  <video
                    src={p.video}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label={p.title}
                  />
                ) : null}
                <b className="sy-tag" aria-hidden="true">
                  {p.tag}
                </b>
              </span>
              <span className="sy-cmeta">
                <span>{"0" + (i + 1)}</span>
                <span>{p.year}</span>
              </span>
              <span className="sy-ctitle">{p.title}</span>
              <span className="sy-ckind">{p.kind}</span>
              <span className="sy-cblurb">{p.blurb}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="sy-sec sy-cols" aria-labelledby="sy-cl-h">
        <header className="sy-label" data-rv="">
          <span>&sect;02</span>
          <span className="sy-sec-script">Expérience</span>
          <h2 id="sy-cl-h">Parcours &amp; Projets</h2>
          <p>
            Entreprises, studios et initiatives avec lesquels j&apos;ai conçu des produits numériques.
          </p>
        </header>
        <ul className="sy-rows">
          {clients.map((c, i) => (
            <li
              key={c.name}
              className="sy-row"
              data-rv=""
              style={{ "--i": i } as CSSVars}
            >
              <span className="sy-rname">{c.name}</span>
              <span className="sy-rwork">{c.work}</span>
              <span className="sy-ryear">{c.year}</span>
            </li>
          ))}
        </ul>
      </section>

      <section
        id="contact-section"
        className="sy-sec sy-cols sy-contact"
        aria-labelledby="sy-ct-h"
      >
        <header className="sy-label" data-rv="">
          <span>&sect;03</span>
          <span className="sy-sec-script">Parlons-en</span>
          <h2>Contact</h2>
          <p>Disponible pour des collaborations, missions freelance et refontes produit. Réponse sous 24 h.</p>
        </header>
        <div className="sy-ct">
          <p id="sy-ct-h" className="sy-closing" data-rv="">
            {closing}
          </p>
          <div className="sy-ct-actions" data-rv="">
            <a className="sy-mail" href={"mailto:" + email}>
              {email}
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M4 12 12 4M5.5 4H12v6.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </a>
            <button
              type="button"
              className="sy-copy-btn"
              onClick={handleCopyEmail}
            >
              {copied ? "Email copié ✓" : "Copier l'email"}
            </button>
          </div>

          <div className="sy-socials" data-rv="">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="sy-social-ticket"
              >
                <span className="sy-social-ico">
                  <SocialBrandIcon id={item.id} size={22} />
                </span>
                <span className="sy-social-text">
                  <strong>{item.name}</strong>
                  <span>{item.handle}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {showFooter && (
        <footer className="sy-footer">
          <span>&copy; {new Date().getFullYear()} Kenneth KPANOU</span>
          <span>
            {brand} &middot; {city}
          </span>
          <button
            type="button"
            onClick={() =>
              rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            Haut de page &uarr;
          </button>
        </footer>
      )}
    </div>
  );
}

const DISPLAY = "'Anton', sans-serif";
const BODY = "'Inter Tight', sans-serif";
const SCRIPT = "'Caveat Brush', cursive";
const EASE = "cubic-bezier(.2,.7,.2,1)";

const CSS =
  ".sy-root{--bg:#0b2f20;--green-800:#11402c;--green-700:#1a5a40;--ink:#f4f1ea;--ink-muted:rgba(244,241,234,0.78);--deep:#cfeee0;--mint:#cfeee0;--mint-mid:#9ed8bd;--soft:rgba(207,238,224,0.14);--line:rgba(207,238,224,0.22);--line2:rgba(207,238,224,0.38);--paper:#f4f1ea;--paper-alt:#e7e2d7;--ink-dark:#0d0f0e;--ink-dark-70:rgba(13,15,14,0.72);--g:clamp(18px,2.5vw,38px);--gap:clamp(22px,4vw,68px);--fs:clamp(28px,min(3.55vw,5.6vh),60px);--mx:0;--my:0;" +
  "position:relative;width:100%;background:radial-gradient(ellipse 75% 42% at 50% 8%,rgba(26,90,64,0.52) 0%,rgba(17,64,44,0.92) 52%,#0b2f20 100%);background-color:#0b2f20;color:var(--ink);font-family:" +
  BODY +
  ";-webkit-font-smoothing:antialiased;border-top:1.5px dotted rgba(207,238,224,0.28);overflow-x:clip}" +
  ".sy-root *,.sy-root *::before,.sy-root *::after{box-sizing:border-box}" +
  ".sy-root :where(a,button){color:inherit;font:inherit;text-decoration:none;background:none;border:0;padding:0;margin:0;cursor:pointer}" +
  ".sy-root :where(h1,h2,p,ul,li){margin:0;padding:0;list-style:none;font:inherit}" +
  ".sy-root img,.sy-root video{max-width:none;display:block}" +
  ".sy-root :where(a,button):focus-visible{outline:2px solid var(--mint);outline-offset:3px}" +
  // hero frame
  ".sy-hero{position:relative;display:flex;flex-direction:column;overflow:clip}" +
  ".sy-cols{display:grid;grid-template-columns:minmax(0,30fr) minmax(0,70fr);column-gap:var(--gap)}" +
  ".sy-guide{position:absolute;top:0;bottom:0;left:calc(var(--g) + (100% - 2 * var(--g) - var(--gap)) * .3 + var(--gap) / 2);width:1px;border-left:1.5px dotted var(--line);pointer-events:none}" +
  ".sy-nav{position:relative;z-index:5;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:var(--g) var(--g) 0;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase}" +
  ".sy-brand{display:inline-flex;align-items:baseline;gap:12px;justify-self:start}" +
  ".sy-brand-word{font-family:" +
  DISPLAY +
  ";font-size:22px;letter-spacing:.02em;line-height:1;color:var(--paper)}" +
  ".sy-brand-script{font-family:" +
  SCRIPT +
  ";font-size:20px;line-height:1;color:var(--mint);text-transform:none;letter-spacing:0;transform:rotate(-2deg)}" +
  ".sy-replay{justify-self:center;background:var(--paper);color:var(--ink-dark);font-family:" +
  BODY +
  ";font-weight:700;font-size:12px;letter-spacing:.04em;text-transform:uppercase;padding:7px 14px;border-radius:0;box-shadow:0 3px 0 rgba(0,0,0,.24),0 6px 14px rgba(0,0,0,.18);transition:transform .22s " +
  EASE +
  ",background-color .22s,color .22s}" +
  ".sy-time{justify-self:end;display:flex;flex-direction:column;align-items:flex-end;line-height:1.35;font-variant-numeric:tabular-nums}" +
  ".sy-time span:first-child{color:var(--mint);opacity:.78;font-size:10px;letter-spacing:.12em}" +
  ".sy-time span:last-child{font-weight:700;color:var(--paper)}" +
  ".sy-main{flex:1;padding:clamp(18px,3.2vh,38px) var(--g) 0;align-items:stretch}" +
  ".sy-boardwrap{grid-column:1;grid-row:1;container-type:inline-size;position:relative}" +
  ".sy-copy{grid-column:2;grid-row:1;display:flex;flex-direction:column;gap:clamp(20px,3vh,36px);padding-top:clamp(22px,6vh,82px);min-width:0}" +
  ".sy-stmt{display:flex;flex-direction:column;gap:clamp(14px,2.4vh,28px);margin-bottom:auto}" +
  // statement
  ".sy-h{position:relative;font-family:" +
  BODY +
  ";font-weight:500;font-size:var(--fs);line-height:1.14;letter-spacing:-.025em;color:var(--paper)}" +
  ".sy-w{display:inline}" +
  ".sy-box{border:1.5px solid var(--mint-mid);background:rgba(207,238,224,0.09);color:var(--mint);border-radius:3px;padding:.01em .16em;-webkit-box-decoration-break:clone;box-decoration-break:clone}" +
  ".sy-slot{position:relative;display:inline-block;vertical-align:-.1em;height:.9em;margin:0 .06em}" +
  ".sy-slot[data-slot=star]{width:1.08em}.sy-slot[data-slot=links]{width:1.3em}.sy-slot[data-slot=eye]{width:1.72em}.sy-slot[data-slot=coral]{width:1.16em}" +
  ".sy-ghost{position:absolute;inset:0;border:1.5px dashed var(--line2);border-radius:.1em;opacity:0}" +
  ".sy-slot .sy-obj,.sy-slot .sy-sel,.sy-ico{position:absolute;inset:0;display:block}" +
  ".sy-ico{color:var(--mint)}.sy-ico svg{width:100%;height:100%;display:block;overflow:visible}" +
  ".sy-pupil{transition:transform .25s " +
  EASE +
  "}" +
  ".sy-p2row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.42fr);column-gap:clamp(16px,2vw,40px);align-items:center}" +
  ".sy-pair{position:relative;display:grid;grid-template-columns:minmax(0,1.5fr) 18px minmax(0,1fr);align-items:center;gap:8px;color:var(--mint)}" +
  ".sy-arrow{width:18px;height:9px}" +
  ".sy-armbox{position:relative;display:block;width:100%}" +
  ".sy-arm-svg,.sy-bust-svg{width:100%;height:auto;display:block}" +
  // objects
  ".sy-obj{position:relative}" +
  ".sy-sel{position:relative;display:block;outline:1.5px solid transparent;outline-offset:5px;transition:outline-color .2s}" +
  ".sy-sel[data-on='1']{outline-color:var(--mint)}" +
  ".sy-sel[data-dragging]{cursor:grabbing;z-index:6}" +
  ".sy-par{transform:translate3d(calc(var(--mx) * var(--d,0) * 1px),calc(var(--my) * var(--d,0) * 1px),0);transition:transform .6s " +
  EASE +
  "}" +
  ".sy-tag{position:absolute;left:-6px;bottom:calc(100% + 9px);z-index:4;font:700 10px/1 " +
  BODY +
  ";letter-spacing:.06em;text-transform:uppercase;background:var(--paper);color:var(--ink-dark);padding:4px 7px;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.22);opacity:0;pointer-events:none;transition:opacity .2s}" +
  ".sy-sel[data-on='1']>.sy-tag{opacity:1}" +
  // board
  ".sy-board{position:relative;height:153cqw}" +
  ".sy-board .sy-obj{position:absolute}" +
  ".sy-gridpanel{left:0;top:9cqw;width:100cqw;height:91.67cqw}" +
  ".sy-grid{position:absolute;inset:0;border:1px solid var(--line2);background:rgba(11,47,32,0.42);background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:8.333cqw 8.333cqw;background-position:-1px -1px;transition:background-size .5s " +
  EASE +
  "}" +
  ".sy-board[data-paper=dots] .sy-grid{background-image:radial-gradient(circle,var(--line2) 1.3px,transparent 1.8px);background-size:4.1667cqw 4.1667cqw;background-position:0 0}" +
  ".sy-cell{position:absolute;left:0;top:0;background:var(--soft);border:1px solid var(--mint-mid);opacity:0;transition:opacity .2s,transform .12s linear;pointer-events:none}" +
  ".sy-note{left:20cqw;top:0;width:58cqw;z-index:5}" +
  ".sy-notecard{position:relative;display:flex;flex-direction:column;gap:2.2cqw;padding:2.8cqw 3.2cqw 3.4cqw;background:var(--paper);color:var(--ink-dark);border-radius:3px;font-size:clamp(9px,2.7cqw,12px);font-weight:600;line-height:1.38;letter-spacing:.02em;text-transform:uppercase;box-shadow:0 16px 34px rgba(0,0,0,0.3)}" +
  ".sy-notecard::before,.sy-notecard::after{content:'';position:absolute;width:6px;height:6px;border-radius:50%;background:var(--green-800)}" +
  ".sy-notecard::before{top:6px;left:6px}.sy-notecard::after{bottom:6px;right:6px}" +
  ".sy-notecard em{font-style:normal;background:var(--bg);color:var(--mint);border-radius:2px;padding:1px 5px;font-family:" +
  SCRIPT +
  ";font-size:1.25em;text-transform:none;letter-spacing:0}" +
  ".sy-bars{display:flex;gap:1.6cqw;align-items:center}" +
  ".sy-bars i{flex:1;height:3cqw;border:1px solid var(--ink-dark);background:linear-gradient(90deg,var(--green-800) 55%,transparent 0)}" +
  ".sy-bars i:nth-child(2){background:linear-gradient(90deg,var(--green-800) 30%,transparent 0)}.sy-bars i:nth-child(3){background:linear-gradient(90deg,var(--green-800) 80%,transparent 0)}.sy-bars i:nth-child(4){background:linear-gradient(90deg,var(--green-800) 45%,transparent 0)}" +
  ".sy-bars b{width:3.4cqw;height:3.4cqw;border-radius:50%;background:var(--green-700);margin-left:1.6cqw}" +
  ".sy-handobj{left:0;top:40cqw;width:87cqw;z-index:3}" +
  ".sy-hand-vec{width:100%;height:auto;display:block}" +
  ".sy-gizmo{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:var(--mint);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;overflow:visible;pointer-events:none}" +
  ".sy-wire{left:87cqw;top:45.6cqw;width:calc(12cqw + var(--gap) / 2);height:1.5px;z-index:2;background:var(--mint-mid)}" +
  ".sy-wire i{position:absolute;right:-.5cqw;top:-1.6cqw;width:3.2cqw;height:3.2cqw;border:1.5px solid var(--mint);background:var(--bg)}" +
  ".sy-wire i::after{content:'';position:absolute;inset:25%;background:var(--mint)}" +
  ".sy-photo{left:44cqw;top:70cqw;width:56cqw;z-index:4}" +
  ".sy-win{border:1px solid var(--ink-dark);background:var(--paper);padding:1.4cqw;border-radius:3px;box-shadow:0 18px 36px rgba(0,0,0,.32)}" +
  ".sy-winbar{position:relative;display:block;height:3cqw;border-bottom:1.5px dotted rgba(13,15,14,0.28);margin-bottom:1.2cqw}" +
  ".sy-winbar i{position:absolute;right:0;top:.3cqw;width:2.2cqw;height:2.2cqw;border:1.5px solid var(--green-800);background:var(--mint)}" +
  ".sy-win img{width:100%;height:auto;aspect-ratio:740/484;object-fit:cover;border-radius:2px}" +
  ".sy-globe{left:8cqw;top:118cqw;width:34cqw;aspect-ratio:1}" +
  ".sy-globe-svg{width:100%;height:100%;display:block;fill:none;stroke:var(--mint);stroke-width:.95;overflow:visible}" +
  // foot row of the hero
  ".sy-foot{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;padding-bottom:var(--g)}" +
  ".sy-toggle{display:flex;align-items:stretch;height:32px;border:1.5px solid var(--mint-mid);border-radius:2px;overflow:hidden;background:var(--paper);box-shadow:0 3px 0 rgba(0,0,0,.22)}" +
  ".sy-toggle>span{display:grid;place-items:center;width:46px;transition:background .3s,color .3s}" +
  ".sy-tg-a{background:var(--green-800);color:var(--mint)}" +
  ".sy-tg-a svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.4}" +
  ".sy-tg-b{background-image:repeating-conic-gradient(var(--green-800) 0 25%,transparent 0 50%);background-size:6px 6px;margin:5px;border-radius:1px}" +
  ".sy-toggle[aria-pressed=true] .sy-tg-a{background:transparent;color:var(--ink-dark)}" +
  ".sy-toggle[aria-pressed=true] .sy-tg-b{outline:5px solid var(--green-800)}" +
  ".sy-ess{position:relative;width:clamp(260px,27vw,410px);background:var(--paper);color:var(--ink-dark);border-radius:3px;padding:15px 18px 16px;box-shadow:0 18px 36px rgba(0,0,0,.28)}" +
  ".sy-ess-h{display:flex;align-items:center;gap:6px;font-family:" +
  DISPLAY +
  ";font-weight:400;font-size:18px;letter-spacing:.01em;text-transform:uppercase;margin-bottom:6px;color:var(--ink-dark)}" +
  ".sy-ess-h svg{width:13px;height:13px;color:var(--green-700)}" +
  ".sy-ess-p{font-size:12.5px;line-height:1.52;color:var(--ink-dark-70);font-weight:500}" +
  ".sy-ess-x{position:absolute;right:8px;top:8px;width:8px;height:8px;border-radius:50%;background:var(--green-800)}" +
  // agent cursors
  ".sy-hands{position:absolute;inset:0;z-index:30;pointer-events:none;overflow:hidden}" +
  ".sy-hand{position:absolute;left:0;top:0;transform:translate(-200px,-200px);opacity:0}" +
  ".sy-hg{position:relative;transform-origin:2px 2px}" +
  ".sy-gl{position:absolute;left:0;top:0;display:none;overflow:visible}" +
  ".sy-hand[data-tool=arrow] .sy-gl-arrow{display:block}" +
  ".sy-hand[data-tool=text] .sy-gl-text{display:block;left:-7px;top:-12px}" +
  ".sy-hand[data-tool=cross] .sy-gl-cross{display:block;left:-12px;top:-12px}" +
  ".sy-hand[data-tool=grab] .sy-gl-grab{display:block;left:-12px;top:-12px}" +
  ".sy-name{position:absolute;left:15px;top:19px;background:var(--c);color:var(--paper);font:700 11px/1 " +
  BODY +
  ";letter-spacing:.03em;padding:4px 8px;border-radius:2px;white-space:nowrap;box-shadow:0 0 0 1px rgba(244,241,234,.75)}" +
  ".sy-key{position:absolute;left:16px;top:-24px;background:var(--paper);color:var(--ink-dark);border:1px solid var(--ink-dark);font:700 11px/1 " +
  BODY +
  ";padding:3px 6px;border-radius:2px;opacity:0;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.2)}" +
  ".sy-frm{position:absolute;left:0;top:0;border:1.5px solid var(--mint);opacity:0;pointer-events:none}" +
  ".sy-frm b{position:absolute;left:-1px;top:calc(100% + 5px);background:var(--paper);color:var(--ink-dark);font:700 10px/1 " +
  BODY +
  ";padding:3px 6px;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.22)}" +
  ".sy-pending .sy-copy,.sy-pending .sy-board{visibility:hidden}" +
  // sections
  ".sy-sec{position:relative;padding:clamp(68px,10vh,120px) var(--g);border-top:1.5px dotted var(--line)}" +
  ".sy-label{display:flex;flex-direction:column;gap:8px;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;align-self:start;color:var(--mint)}" +
  ".sy-sec-script{font-family:" +
  SCRIPT +
  ";font-size:24px;line-height:1;text-transform:none;letter-spacing:0;color:var(--mint);transform:rotate(-2deg);transform-origin:left center;margin-top:4px}" +
  ".sy-label h2{font-family:" +
  DISPLAY +
  ";font-weight:400;font-size:clamp(32px,3vw,46px);letter-spacing:-.015em;text-transform:uppercase;line-height:.96;color:var(--paper)}" +
  ".sy-label p{max-width:30ch;color:var(--ink-muted);text-transform:none;letter-spacing:0;font-size:14.5px;line-height:1.55;margin-top:6px}" +
  ".sy-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(18px,2vw,28px)}" +
  ".sy-card{display:flex;flex-direction:column;gap:10px;min-width:0;padding:14px 14px 18px;background:var(--paper);color:var(--ink-dark);border-radius:3px;box-shadow:0 18px 38px rgba(0,0,0,.28);transition:transform .28s " +
  EASE +
  ",box-shadow .28s ease}" +
  ".sy-cimg{position:relative;display:block;background:var(--bg);border-radius:2px;overflow:hidden;outline:1px solid transparent;outline-offset:4px;transition:outline-color .2s}" +
  ".sy-cimg video{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;clip-path:inset(0 0 0 0);transition:clip-path .9s " +
  EASE +
  " calc(var(--i,0) * .12s),filter .4s}" +
  ".sy-cmeta{display:flex;justify-content:space-between;font-size:11px;font-weight:700;letter-spacing:.08em;font-variant-numeric:tabular-nums;color:var(--green-700);margin-top:6px;padding-top:10px;border-top:1.5px dotted rgba(13,15,14,0.26)}" +
  ".sy-ctitle{font-family:" +
  DISPLAY +
  ";font-weight:400;font-size:clamp(24px,2vw,30px);letter-spacing:-.01em;text-transform:uppercase;line-height:1;color:var(--ink-dark)}" +
  ".sy-ckind{font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--green-700)}" +
  ".sy-cblurb{font-size:14px;line-height:1.48;color:var(--ink-dark-70)}" +
  ".sy-rows{border-top:1.5px dotted var(--line2)}" +
  ".sy-row{position:relative;display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr) auto;align-items:baseline;gap:16px;padding:22px 10px;border-bottom:1.5px dotted var(--line2)}" +
  ".sy-row::before{content:'';position:absolute;inset:0;background:rgba(207,238,224,0.1);transform:scaleX(0);transform-origin:0 50%;transition:transform .5s " +
  EASE +
  ";z-index:0}" +
  ".sy-row>span{position:relative;z-index:1}" +
  ".sy-rname{font-family:" +
  DISPLAY +
  ";font-weight:400;font-size:clamp(26px,2.4vw,38px);letter-spacing:-.01em;text-transform:uppercase;line-height:1.02;color:var(--paper)}" +
  ".sy-rwork{font-size:13.5px;font-weight:500;color:var(--ink-muted)}" +
  ".sy-ryear{font-size:12px;font-weight:700;letter-spacing:.08em;font-variant-numeric:tabular-nums;color:var(--mint)}" +
  ".sy-ct{display:flex;flex-direction:column;gap:clamp(22px,3.6vh,38px)}" +
  ".sy-closing{font-family:" +
  DISPLAY +
  ";font-weight:400;font-size:clamp(38px,5.2vw,84px);line-height:.94;letter-spacing:-.015em;text-transform:uppercase;max-width:14ch;color:var(--paper)}" +
  ".sy-ct-actions{display:flex;flex-wrap:wrap;align-items:center;gap:16px 22px}" +
  ".sy-mail{display:inline-flex;align-items:center;gap:10px;font-family:" +
  BODY +
  ";font-weight:600;font-size:clamp(18px,1.9vw,26px);letter-spacing:-.01em;color:var(--mint);border-bottom:1.5px solid var(--mint-mid);padding-bottom:4px;overflow-wrap:anywhere}" +
  ".sy-mail svg{width:.8em;height:.8em;flex:none;transition:transform .3s " +
  EASE +
  "}" +
  ".sy-copy-btn{height:38px;padding:0 18px;background:var(--paper);color:var(--ink-dark);font-family:" +
  BODY +
  ";font-weight:700;font-size:12.5px;letter-spacing:.04em;text-transform:uppercase;border-radius:0;box-shadow:0 3px 0 rgba(0,0,0,.22);transition:transform .22s " +
  EASE +
  "}" +
  ".sy-socials{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding-top:10px}" +
  ".sy-social-ticket{position:relative;display:flex;align-items:center;gap:12px;padding:14px 16px;background:var(--paper);color:var(--ink-dark);border-radius:3px;box-shadow:0 12px 28px rgba(0,0,0,.22);transition:transform .22s " +
  EASE +
  ",box-shadow .22s ease}" +
  ".sy-social-ticket::before{content:'';position:absolute;top:6px;right:6px;width:6px;height:6px;border-radius:50%;background:var(--green-800)}" +
  ".sy-social-ico{width:38px;height:38px;flex-shrink:0;background:#faf8f3;border:1px solid rgba(13,15,14,0.14);border-radius:2px;display:grid;place-items:center}" +
  ".sy-social-text{min-width:0;display:flex;flex-direction:column;gap:2px}" +
  ".sy-social-text strong{font-family:" +
  DISPLAY +
  ";font-weight:400;font-size:16px;line-height:1.05;text-transform:uppercase;color:var(--ink-dark)}" +
  ".sy-social-text span{font-size:12px;font-weight:600;color:var(--green-700);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
  ".sy-footer{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:20px var(--g) var(--g);border-top:1.5px dotted var(--line);font-size:11px;letter-spacing:.06em;text-transform:uppercase}" +
  ".sy-footer>button{margin-left:auto}" +
  // scroll reveals
  ".sy-js [data-rv]{opacity:0;transform:translateY(22px);transition:opacity .8s " +
  EASE +
  " calc(var(--i,0) * .12s),transform .8s " +
  EASE +
  " calc(var(--i,0) * .12s)}" +
  ".sy-js [data-rv][data-in]{opacity:1;transform:translateY(0)}" +
  ".sy-js .sy-card[data-rv] .sy-cimg video{clip-path:inset(0 0 100% 0)}" +
  ".sy-js .sy-card[data-rv][data-in] .sy-cimg video{clip-path:inset(0 0 0 0)}" +
  ".sy-js .sy-row[data-rv]{transform:none}" +
  ".sy-js .sy-row[data-rv]::after{content:'';position:absolute;left:0;right:0;bottom:-1px;height:1px;background:var(--mint-mid);transform:scaleX(0);transform-origin:0 50%;transition:transform 1s " +
  EASE +
  " calc(var(--i,0) * .15s + .2s)}" +
  ".sy-js .sy-row[data-rv][data-in]::after{transform:scaleX(1)}" +
  "@media (hover:hover) and (pointer:fine){" +
  ".sy-sel[data-drag]{cursor:grab}" +
  ".sy-sel:hover{outline-color:var(--mint)}" +
  ".sy-sel:hover>.sy-tag{opacity:1}" +
  ".sy-replay:hover{transform:translateY(-2px) rotate(-1.5deg)}" +
  ".sy-copy-btn:hover{transform:translateY(-2px) rotate(-1.5deg)}" +
  ".sy-card:hover{transform:translateY(-4px);box-shadow:0 24px 44px rgba(0,0,0,.36)}" +
  ".sy-card:hover .sy-cimg .sy-tag{opacity:1}" +
  ".sy-social-ticket:hover{transform:translateY(-3px) rotate(-0.6deg);box-shadow:0 18px 36px rgba(0,0,0,.3)}" +
  ".sy-row:hover::before{transform:scaleX(1)}" +
  ".sy-mail:hover svg{transform:translate(3px,-3px)}" +
  "}" +
  "@media (max-width:960px){" +
  ".sy-socials{grid-template-columns:repeat(2,minmax(0,1fr))}" +
  "}" +
  "@media (max-width:820px){" +
  ".sy-root{--fs:clamp(26px,7.2vw,42px)}" +
  ".sy-cols{grid-template-columns:minmax(0,1fr);row-gap:28px}" +
  ".sy-guide{display:none}" +
  ".sy-boardwrap,.sy-copy{grid-column:1}" +
  ".sy-copy{grid-row:1;padding-top:12px}" +
  ".sy-boardwrap{grid-row:2;margin-bottom:var(--g)}" +
  ".sy-p2row{grid-template-columns:minmax(0,1fr);row-gap:22px}" +
  ".sy-pair{max-width:420px}" +
  ".sy-foot{margin-top:8px;padding-bottom:0;flex-direction:column;align-items:flex-start}" +
  ".sy-ess{width:100%;max-width:440px}" +
  ".sy-wire{width:10cqw}" +
  ".sy-time span:first-child{display:none}" +
  ".sy-nav{column-gap:10px}" +
  ".sy-brand-script{display:none}" +
  ".sy-cards{grid-template-columns:minmax(0,1fr)}" +
  ".sy-row{grid-template-columns:minmax(0,1fr) auto}.sy-rwork{grid-column:1 / -1;grid-row:2}" +
  ".sy-socials{grid-template-columns:minmax(0,1fr)}" +
  "}" +
  "@media (max-width:420px){.sy-rp-w{display:none}}" +
  "@media (prefers-reduced-motion:reduce){" +
  ".sy-par,.sy-pupil{transition:none;transform:none}" +
  ".sy-js [data-rv],.sy-js [data-rv][data-in]{opacity:1;transform:none;transition:none}" +
  ".sy-js .sy-card[data-rv] .sy-cimg video{clip-path:none;transition:none}" +
  ".sy-js .sy-row[data-rv]::after{transform:scaleX(1);transition:none}" +
  ".sy-grid,.sy-cell,.sy-row::before{transition:none}" +
  "}";
