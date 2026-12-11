"use client";

import * as React from "react";
import gsap from "gsap";

export type AssemblyAgent = {
  name: string;
  color: string;
  ink?: string;
};

export const LIGHT_PAPER_AGENTS: AssemblyAgent[] = [
  { name: "Scout", color: "#0b2f20", ink: "#f4f1ea" },
  { name: "Weaver", color: "#1a5a40", ink: "#f4f1ea" },
  { name: "Pilot", color: "#b4462f", ink: "#f4f1ea" },
  { name: "Relay", color: "#2c6e52", ink: "#f4f1ea" },
];

export const DARK_FOREST_AGENTS: AssemblyAgent[] = [
  { name: "Scout", color: "#52b287", ink: "#0b2f20" },
  { name: "Weaver", color: "#b4462f", ink: "#f4f1ea" },
  { name: "Pilot", color: "#cfeee0", ink: "#0b2f20" },
  { name: "Relay", color: "#227350", ink: "#f4f1ea" },
];

export type Pt = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Tool = "arrow" | "text" | "cross" | "grab";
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
export type Job = { ready?: number; who?: number };

export function travel(d: number): number {
  return 0.2 + 0.11 * Math.log2(1 + Math.max(0, d) / 70);
}

export function chooseHand(
  hands: { x: number; y: number; t: number }[],
  p: Pt,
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
  return 0.032 + 0.008 * Math.min(12, word.length);
}

export function exitPoint(p: Pt, w: number, h: number): Pt {
  const d = [p.x, w - p.x, p.y, h - p.y];
  const m = d.indexOf(Math.min(...d));
  if (m === 0) return { x: -72, y: p.y };
  if (m === 1) return { x: w + 72, y: p.y };
  if (m === 2) return { x: p.x, y: -72 };
  return { x: p.x, y: h + 72 };
}

export function crewSize(width: number, full: number): number {
  if (width < 720) return Math.min(full, 3);
  return full;
}

export function wander(seed: number): Pt {
  const s = Math.sin(seed * 12.9898) * 43758.5453;
  const t = Math.sin(seed * 78.233) * 12345.6789;
  return {
    x: (s - Math.floor(s) - 0.5) * 42,
    y: (t - Math.floor(t) - 0.5) * 28,
  };
}

export function boxOf(el: Element, stage: HTMLElement): Box {
  const sr = stage.getBoundingClientRect();
  const er = el.getBoundingClientRect();
  return {
    x: er.left - sr.left,
    y: er.top - sr.top,
    w: er.width,
    h: er.height,
  };
}

export function createSectionDirector(
  tl: gsap.core.Timeline,
  stage: HTMLElement,
  handEls: HTMLElement[],
  frames: HTMLElement[]
) {
  const pinned = new Map<Element, Box>();
  const pin = (...els: (Element | null | undefined)[]) => {
    for (const el of els) {
      if (el && !pinned.has(el)) pinned.set(el, boxOf(el, stage));
    }
  };
  const B = (el: Element) => pinned.get(el) ?? boxOf(el, stage);
  const W = stage.offsetWidth;
  const H = stage.offsetHeight;
  const starts: Pt[] = [
    { x: -64, y: H * 0.24 },
    { x: W + 64, y: H * 0.62 },
    { x: W * 0.32, y: H + 64 },
    { x: W * 0.72, y: -64 },
  ];
  const hands: Hand[] = handEls.map((el, i) => {
    const p = starts[i % starts.length];
    gsap.set(el, { x: p.x, y: p.y, opacity: 1 });
    return {
      el,
      g: el.querySelector(".ab-hg") as HTMLElement,
      key: el.querySelector(".ab-key") as HTMLElement,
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
      { scale: 0.8, duration: 0.065, yoyo: true, repeat: 1, ease: "power1.out" },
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
      {
        opacity: 1,
        y: 0,
        duration: 0.14,
        ease: "power2.out",
        immediateRender: false,
      },
      at
    );
    tl.to(h.key, { opacity: 0, duration: 0.18 }, at + 0.5);
  };

  const walk = (h: Hand, p: Pt, at: number, dur?: number) => {
    const gap = at - h.t;
    if (gap > 0.8) {
      const w = wander(h.i * 31 + ++h.idle);
      tl.to(
        h.el,
        {
          x: h.x + w.x,
          y: h.y + w.y,
          duration: Math.min(gap - 0.12, 0.9),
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
        o.who !== undefined
          ? o.who % hands.length
          : chooseHand(hands, p, ready)
      ];
    const tr = travel(Math.hypot(p.x - h.x, p.y - h.y));
    const leaveAt = Math.max(h.t, ready - tr);
    const at = walk(h, p, leaveAt, tr);
    return { h, at };
  };

  /** I-beam types words one by one along a paragraph. */
  const write = (units: HTMLElement[], o: Job = {}) => {
    if (!units.length) return o.ready ?? 0;
    const boxes = units.map((u) => B(u));
    gsap.set(units, { opacity: 0 });
    const b0 = boxes[0];
    const { h, at } = begin({ x: b0.x, y: b0.y + b0.h * 0.55 }, o);
    tool(h, "text", Math.max(0, at - 0.1));
    click(h, at);
    let t = at + 0.06;
    for (let idx = 0; idx < units.length; idx++) {
      const u = units[idx];
      const b = boxes[idx];
      const d = wordTime(u.textContent || "xxxx");
      tl.to(
        h.el,
        { x: b.x + b.w, y: b.y + b.h * 0.55, duration: d, ease: "none" },
        t
      );
      tl.fromTo(
        u,
        { opacity: 0, y: 5 },
        {
          opacity: 1,
          y: 0,
          duration: 0.14,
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

  /** Picks up an element with selection frame + file label, moves it to slot, and pastes with ⌘V. */
  const paste = (
    el: HTMLElement,
    from: Pt,
    o: Job & { tag?: string } = {}
  ) => {
    const b = B(el);
    const sel = (el.querySelector(".ab-sel") as HTMLElement) || el;
    const off = { x: from.x * b.w, y: from.y * b.h };
    const hold = { x: b.x + b.w * 0.5, y: b.y + b.h * 0.44 };
    gsap.set(el, { x: off.x, y: off.y, opacity: 0, scale: 0.94 });
    const { h, at } = begin({ x: hold.x + off.x, y: hold.y + off.y }, o);
    tool(h, "grab", Math.max(0, at - 0.1));
    tl.to(
      el,
      { opacity: 1, scale: 1, duration: 0.18, ease: "power2.out" },
      Math.max(0, at - 0.1)
    );
    click(h, at);
    tl.set(sel, { attr: { "data-on": "1" } }, at);
    const d = Math.min(
      0.72,
      travel(Math.hypot(off.x, off.y)) * 0.95 + 0.06
    );
    const go = at + 0.24;
    tl.to(el, { x: 0, y: 0, duration: d, ease: "power3.inOut" }, go);
    glide(h, hold, go, d, "power3.inOut");
    click(h, go + d);
    key(h, o.tag || "⌘V", go + d);
    tl.set(sel, { attr: { "data-on": "0" } }, go + d + 0.36);
    h.t = go + d + 0.12;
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
      {
        w: w1,
        h: h1,
        duration: d,
        ease: "power2.inOut",
        onUpdate: paint,
        onStart: paint,
      },
      at
    );
  };

  /** Crosshair marquee drags a live W × H selection frame to reveal a larger panel/form/list. */
  const marquee = (el: HTMLElement, o: Job = {}) => {
    const b = B(el);
    gsap.set(el, { clipPath: "inset(0% 100% 100% 0%)" });
    const { h, at } = begin({ x: b.x, y: b.y }, o);
    tool(h, "cross", Math.max(0, at - 0.1));
    click(h, at);
    const d = 0.36 + 0.09 * Math.log2(1 + (b.w + b.h) / 140);
    tl.set(h.frm, { x: b.x, y: b.y, opacity: 1 }, at + 0.02);
    sizeFrame(h, b.w, b.h, at + 0.05, d);
    tl.to(
      el,
      { clipPath: "inset(0% 0% 0% 0%)", duration: d, ease: "power2.inOut" },
      at + 0.05
    );
    glide(h, { x: b.x + b.w, y: b.y + b.h }, at + 0.05, d, "power2.inOut");
    tl.to(h.frm, { opacity: 0, duration: 0.16 }, at + 0.05 + d + 0.08);
    h.t += 0.08;
    return h.t;
  };

  /** Crosshair nib sweeps across an SVG stroke or container while drawing paths in. */
  const penStroke = (
    host: Element,
    paths: Element[],
    o: Job & { duration?: number } = {}
  ) => {
    const b = B(host);
    if (!paths.length) return o.ready ?? 0;
    gsap.set(paths, { strokeDashoffset: 1 });
    const { h, at } = begin({ x: b.x, y: b.y + b.h * 0.5 }, o);
    tool(h, "cross", Math.max(0, at - 0.1));
    click(h, at);
    const d = o.duration ?? Math.min(0.65, 0.28 + 0.08 * Math.log2(1 + b.w / 50));
    tl.to(
      paths,
      {
        strokeDashoffset: 0,
        duration: d,
        ease: "power1.inOut",
        stagger: 0.04,
      },
      at + 0.04
    );
    glide(
      h,
      { x: b.x + b.w, y: b.y + b.h * 0.5 },
      at + 0.04,
      d,
      "power1.inOut"
    );
    click(h, h.t);
    h.t += 0.06;
    return h.t;
  };

  /** Sweeps handwritten or text block left-to-right behind the nib. */
  const sweep = (el: HTMLElement, o: Job = {}) => {
    const b = B(el);
    gsap.set(el, { clipPath: "inset(-35% 100% -35% -6%)" });
    const { h, at } = begin({ x: b.x, y: b.y + b.h * 0.55 }, o);
    tool(h, "text", Math.max(0, at - 0.1));
    const d = 0.28 + 0.08 * Math.log2(1 + b.w / 60);
    tl.to(
      el,
      {
        clipPath: "inset(-35% -14% -35% -6%)",
        duration: d,
        ease: "power1.inOut",
      },
      at + 0.04
    );
    glide(
      h,
      { x: b.x + b.w, y: b.y + b.h * 0.55 },
      at + 0.04,
      d,
      "power1.inOut"
    );
    h.t += 0.05;
    return h.t;
  };

  const leave = (after: number) => {
    let end = after;
    for (const h of hands) {
      tool(h, "arrow", Math.max(h.t, after - 0.15));
      const p = exitPoint({ x: h.x, y: h.y }, W, H);
      const at = Math.max(h.t, after) + 0.04 + h.i * 0.06;
      const d = travel(Math.hypot(p.x - h.x, p.y - h.y));
      tl.to(h.el, { x: p.x, y: p.y, duration: d, ease: "power2.in" }, at);
      end = Math.max(end, at + d);
    }
    return end;
  };

  return {
    B,
    pin,
    hands,
    begin,
    tool,
    click,
    glide,
    write,
    paste,
    marquee,
    penStroke,
    sweep,
    leave,
  };
}

/** Splits plain string into word spans (.ab-w) so Scout's I-beam can type them word-by-word. */
export function AssemblyWords({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="ab-w">{w}</span>
          {i < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </>
  );
}

const GLYPHS = (
  <>
    <svg className="ab-gl ab-gl-arrow" width="22" height="22" viewBox="0 0 22 22">
      <path
        d="M1.6 1.6v15.6l4.3-4.1 3.1 6.6 2.9-1.3-3-6.5h6.1z"
        fill="var(--c)"
        stroke="#fff"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
    <svg className="ab-gl ab-gl-text" width="14" height="24" viewBox="0 0 14 24">
      <path
        d="M2.5 2h3.5M8 2h3.5M7 2.5v19M2.5 22h3.5M8 22h3.5"
        fill="none"
        stroke="#fff"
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
    <svg className="ab-gl ab-gl-cross" width="24" height="24" viewBox="0 0 24 24">
      <path d="M12 1v22M1 12h22" stroke="#fff" strokeWidth="4" />
      <path d="M12 1v22M1 12h22" stroke="var(--c)" strokeWidth="1.6" />
    </svg>
    <svg className="ab-gl ab-gl-grab" width="24" height="24" viewBox="0 0 24 24">
      <path
        d="M12 1.5l3.2 3.6h-2.1v5.8h5.8V8.8l3.6 3.2-3.6 3.2v-2.1h-5.8v5.8h2.1L12 22.5l-3.2-3.6h2.1v-5.8H5.1v2.1L1.5 12l3.6-3.2v2.1h5.8V5.1H8.8z"
        fill="var(--c)"
        stroke="#fff"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  </>
);

type CSSVars = React.CSSProperties & Record<string, string | number>;

export function AgentCursorLayer({ agents }: { agents: AssemblyAgent[] }) {
  return (
    <div className="ab-hands" aria-hidden="true">
      {agents.map((a, i) => (
        <div
          key={"f" + i}
          className="ab-frm"
          style={{ "--c": a.color, "--ink": a.ink || "#fff" } as CSSVars}
        >
          <b />
        </div>
      ))}
      {agents.map((a, i) => (
        <div
          key={"h" + i}
          className="ab-hand"
          data-tool="arrow"
          style={{ "--c": a.color, "--ink": a.ink || "#fff" } as CSSVars}
        >
          <div className="ab-hg">{GLYPHS}</div>
          <span className="ab-name">{a.name}</span>
          <span className="ab-key" />
        </div>
      ))}
    </div>
  );
}

export const ASSEMBLY_CSS = `
.ab-stage{position:relative}
.ab-pending [data-ab]{visibility:hidden}
.ab-w{display:inline}
.ab-sel{position:relative;display:block;outline:1.5px solid transparent;outline-offset:5px;transition:outline-color .18s}
.ab-sel[data-on='1']{outline-color:var(--ab-sel-c,#1a5a40)}
.ab-tag{position:absolute;left:-4px;bottom:calc(100% + 9px);z-index:20;font:500 10px/1 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.04em;text-transform:none;background:var(--ab-tag-bg,#0b2f20);color:var(--ab-tag-fg,#f4f1ea);padding:4px 7px;border-radius:2px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .18s;box-shadow:0 4px 12px rgba(0,0,0,.18)}
.ab-sel[data-on='1']>.ab-tag{opacity:1}
.ab-hands{position:absolute;inset:0;z-index:40;pointer-events:none;overflow:hidden}
.ab-hand{position:absolute;left:0;top:0;transform:translate(-220px,-220px);opacity:0;will-change:transform}
.ab-hg{position:relative;transform-origin:2px 2px}
.ab-gl{position:absolute;left:0;top:0;display:none;overflow:visible}
.ab-hand[data-tool=arrow] .ab-gl-arrow{display:block}
.ab-hand[data-tool=text] .ab-gl-text{display:block;left:-7px;top:-12px}
.ab-hand[data-tool=cross] .ab-gl-cross{display:block;left:-12px;top:-12px}
.ab-hand[data-tool=grab] .ab-gl-grab{display:block;left:-12px;top:-12px}
.ab-name{position:absolute;left:15px;top:19px;background:var(--c);color:var(--ink,#fff);font:500 10.5px/1 'IBM Plex Mono',ui-monospace,monospace;padding:4px 7px;border-radius:2px;white-space:nowrap;box-shadow:0 0 0 1px rgba(255,255,255,.72),0 6px 14px rgba(0,0,0,.18)}
.ab-key{position:absolute;left:16px;top:-24px;background:#f4f1ea;color:#0b2f20;border:1px solid #0b2f20;font:600 10.5px/1 'IBM Plex Mono',ui-monospace,monospace;padding:3px 6px;border-radius:2px;opacity:0;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,.16)}
.ab-frm{position:absolute;left:0;top:0;border:1.5px solid var(--c);opacity:0;pointer-events:none}
.ab-frm b{position:absolute;left:-1px;top:calc(100% + 5px);background:var(--c);color:var(--ink,#fff);font:500 10px/1 'IBM Plex Mono',ui-monospace,monospace;padding:3px 6px;border-radius:2px;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,.16)}
.ab-ctrl{display:inline-flex;align-items:center;gap:10px;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:10.5px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;opacity:.72;transition:opacity .2s}
.ab-ctrl:hover{opacity:1}
.ab-ctrl-btn{background:none;border:0;padding:0;margin:0;cursor:pointer;color:inherit;font:inherit;letter-spacing:inherit;text-transform:inherit;text-decoration:underline;text-underline-offset:4px;text-decoration-style:dotted}
@media (prefers-reduced-motion:reduce){.ab-hands{display:none}.ab-pending [data-ab]{visibility:visible}}
`;

export type AssemblyPhase = "idle" | "intro" | "done";

const useIso =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function useSectionAssembly(
  sectionRef: React.RefObject<HTMLElement | null>,
  build: (
    section: HTMLElement,
    director: ReturnType<typeof createSectionDirector>,
    tl: gsap.core.Timeline
  ) => number,
  deps: React.DependencyList = []
) {
  const tlRef = React.useRef<gsap.core.Timeline | null>(null);
  const hasPlayedRef = React.useRef(false);
  const [run, setRun] = React.useState(0);
  const [phase, setPhase] = React.useState<AssemblyPhase>("idle");

  // Trigger on scroll into view the first time
  React.useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sec.classList.remove("ab-pending");
      hasPlayedRef.current = true;
      setPhase("done");
      return;
    }

    const r = sec.getBoundingClientRect();
    // If user jumped directly past this section above viewport, leave it built
    if (r.bottom < 0) {
      sec.classList.remove("ab-pending");
      hasPlayedRef.current = true;
      setPhase("done");
      return;
    }

    if (!hasPlayedRef.current) {
      sec.classList.add("ab-pending");
    }

    const triggerNow = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      setRun((c) => c + 1);
    };

    if (r.top < window.innerHeight * 0.88 && r.bottom > 0) {
      triggerNow();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            triggerNow();
            io.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(sec);
    return () => io.disconnect();
  }, [sectionRef]);

  useIso(() => {
    const sec = sectionRef.current;
    if (!sec || run === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sec.classList.remove("ab-pending");
      setPhase("done");
      return;
    }

    let dead = false;
    let started = false;
    let ctx: gsap.Context | null = null;
    sec.classList.add("ab-pending");

    const finish = () => {
      if (dead) return;
      ctx?.revert();
      tlRef.current = null;
      sec.classList.remove("ab-pending");
      sec.removeAttribute("data-ab-phase");
      for (const sel of Array.from(sec.querySelectorAll(".ab-sel"))) {
        sel.removeAttribute("data-on");
      }
      setPhase("done");
    };

    const start = () => {
      if (dead || started) return;
      started = true;
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ paused: true });
        const allHands = Array.from(
          sec.querySelectorAll(":scope > .ab-hands > .ab-hand")
        ) as HTMLElement[];
        const allFrames = Array.from(
          sec.querySelectorAll(":scope > .ab-hands > .ab-frm")
        ) as HTMLElement[];
        const n = crewSize(sec.offsetWidth, allHands.length);
        const dir = createSectionDirector(
          tl,
          sec,
          allHands.slice(0, n),
          allFrames.slice(0, n)
        );
        const lastEnd = build(sec, dir, tl);
        const after = Math.max(tl.duration(), lastEnd) + 0.12;
        dir.leave(after);
        tl.eventCallback("onComplete", finish);
        tlRef.current = tl;
      }, sec);

      sec.classList.remove("ab-pending");
      sec.setAttribute("data-ab-phase", "intro");
      setPhase("intro");
      tlRef.current?.play();
    };

    const fonts = document.fonts;
    const ready = fonts?.ready ? fonts.ready.catch(() => null) : Promise.resolve(null);
    const timer = window.setTimeout(start, 600);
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
      sec.classList.remove("ab-pending");
      sec.removeAttribute("data-ab-phase");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, ...deps]);

  const replayOrSkip = React.useCallback(() => {
    if (phase === "intro" && tlRef.current) {
      tlRef.current.progress(1);
      return;
    }
    hasPlayedRef.current = true;
    setRun((c) => c + 1);
  }, [phase]);

  return { phase, replayOrSkip };
}
