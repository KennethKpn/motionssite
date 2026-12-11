"use client";

import * as React from "react";
import { REALIZATIONS } from "../../data/realizations";
import { getProjectWarpCardDataUrl } from "../../utils/galleryTextures";

/**
 * HelixRibbonHero — Kenneth KPANOU portfolio edition.
 *
 * Placed directly after #hero-section, extending its bottom sage-mint glow into
 * a continuous mint-to-studio-forest field inspired by the studio palette.
 * Scrolling pulls the two Anton headline lines apart while a 3D helix ribbon of
 * 12 project & studio plates rises and spins past, then lands the first 6 projects
 * into a Warm Archival Paper grid.
 */

export type HelixProject = {
  /** Screenshot or rendered 3:2 card, about 3:2 aspect ratio. */
  src: string;
  /** Caption under the card in the closing grid. */
  title: string;
  /** Optional category / year subtitle. */
  meta?: string;
  /** Optional project URL when clicked after landing. */
  href?: string;
};

export interface HelixRibbonHeroProps {
  id?: string;
  /** Stage height. Must be a definite length. */
  height?: string;
  /** Screen heights of scroll the story takes. */
  screens?: number;
  /** First line of the headline. */
  greeting?: string;
  /** Second line, set under the first. */
  name?: string;
  portrait?: string;
  portraitAlt?: string;
  /** Up to twelve ride the ribbon; the first six fill the closing grid. */
  projects?: HelixProject[];
  /** Small label beside the headline. */
  count?: string;
  bio?: string;
  scrollHint?: string;
  autoPlay?: boolean;
  /** Optional Google Fonts stylesheet, or null when fonts are bundled locally. */
  fontHref?: string | null;
  className?: string;
}

// #region motion
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** 0 before a, 1 after b, linear between. */
export const seg = (p: number, a: number, b: number) =>
  clamp01((p - a) / (b - a));
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

/** Scroll windows of the story, 0 to 1 over the pin. */
export const PHASE = {
  bio: [0, 0.06],
  split: [0.08, 0.36],
  helix: [0.02, 0.62],
  grid: [0.53, 0.63],
  gridStagger: 0.026,
  gridScroll: [0.8, 1],
  /** reduced motion: fades in place instead */
  calmOut: [0.04, 0.2],
  calmIn: [0.42, 0.58],
};

/** Cards per helix turn, and the turn's rise in card heights. */
export const HELIX = {
  perTurn: 7,
  slices: 4,
  pitch: 1.34,
  tiltZ: -17,
  tiltX: -9,
};

/** Headline lines slide apart: line one right, line two left, by this fraction of the width. */
export function headline(p: number) {
  const t = easeInOut(seg(p, PHASE.split[0], PHASE.split[1]));
  return { l1: t, l2: -t, gone: t >= 1 };
}

/** Where the ribbon is: rise 0 = hidden below, 1 = gone above; spin in radians. */
export function helix(p: number) {
  const t = seg(p, PHASE.helix[0], PHASE.helix[1]);
  return {
    rise: easeSine(t) * 0.35 + t * 0.65,
    spin: -0.85 * Math.PI + t * 2.1 * Math.PI,
    t,
  };
}

/** Landing progress of grid card i. */
export function gridCard(p: number, i: number) {
  const a = PHASE.grid[0] + i * PHASE.gridStagger;
  return easeOut(seg(p, a, a + (PHASE.grid[1] - PHASE.grid[0])));
}

export function gridScroll(p: number) {
  return easeInOut(seg(p, PHASE.gridScroll[0], PHASE.gridScroll[1]));
}

/** Autoplay: play forward, hold on the grid, rewind, rest on the hero, repeat. */
export const AUTO = { play: 10000, hold: 2400, rewind: 3400, rest: 1600 };
export function autoProgress(ms: number) {
  const cycle = AUTO.play + AUTO.hold + AUTO.rewind + AUTO.rest;
  const m = ((ms % cycle) + cycle) % cycle;
  if (m < AUTO.play) return easeSine(m / AUTO.play);
  if (m < AUTO.play + AUTO.hold) return 1;
  if (m < AUTO.play + AUTO.hold + AUTO.rewind)
    return 1 - easeSine((m - AUTO.play - AUTO.hold) / AUTO.rewind);
  return 0;
}
// #endregion

function buildArchivePlateDataUrl(
  indexLabel: string,
  title: string,
  subtitle: string,
  accentHex: string
): string {
  if (typeof document === "undefined") return "";
  const c = document.createElement("canvas");
  c.width = 720;
  c.height = 480;
  const ctx = c.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(0, 0, 720, 480);

  ctx.strokeStyle = "rgba(11, 47, 32, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 36; x < 720; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 480);
    ctx.stroke();
  }
  for (let y = 36; y < 480; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(720, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#0b2f20";
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText(`ARCHIVES STUDIO · N° ${indexLabel}`, 44, 58);

  ctx.fillStyle = accentHex;
  ctx.fillRect(44, 82, 632, 2);

  ctx.fillStyle = "#0d0f0e";
  ctx.font = '400 68px "Anton", sans-serif';
  ctx.fillText(title.toUpperCase(), 44, 240, 620);

  ctx.fillStyle = "#1a5a40";
  ctx.font = '600 22px "Inter Tight", sans-serif';
  ctx.fillText(subtitle, 44, 294, 620);

  ctx.fillStyle = "#0b2f20";
  ctx.fillRect(44, 386, 210, 42);
  ctx.fillStyle = "#f4f1ea";
  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillText("KENNETH KPN · COTONOU", 60, 412);

  return c.toDataURL("image/png");
}

function buildPortfolioHelixProjects(): HelixProject[] {
  const fromRealizations: HelixProject[] = REALIZATIONS.map((r) => ({
    src: getProjectWarpCardDataUrl(r),
    title: r.title,
    meta: `${r.indexLabel} · ${r.year}`,
    href: r.repoUrl,
  }));

  const archiveExtras: HelixProject[] = [
    {
      src: buildArchivePlateDataUrl(
        "10",
        "Direction Artistique",
        "Identités éditoriales, motion WAAPI & typographie",
        "#1a5a40"
      ),
      title: "DIRECTION ARTISTIQUE",
      meta: "10 · STUDIO",
    },
    {
      src: buildArchivePlateDataUrl(
        "11",
        "Scénographie 3D",
        "WebGL, Three.js & transitions pilotées au scroll",
        "#0b2f20"
      ),
      title: "SCÉNOGRAPHIE 3D",
      meta: "11 · WEBGL",
    },
    {
      src: buildArchivePlateDataUrl(
        "12",
        "Systèmes Produits",
        "Design Engineering React, TypeScript & Accessibilité",
        "#b4462f"
      ),
      title: "SYSTÈMES PRODUITS",
      meta: "12 · DESIGN SYS",
    },
  ];

  return [...fromRealizations, ...archiveExtras].slice(0, 12);
}

const CSS = [
  ".hrh-root{position:relative;width:100%;isolation:isolate;overflow-x:clip;border-top:1.5px dotted rgba(11,47,32,0.18)}",
  ".hrh-root img{max-width:none;display:block}",
  ".hrh-stage{position:sticky;top:0;overflow:hidden;color:#f4f1ea;--hrh-g:clamp(18px,2.5vw,38px);font-family:'Inter Tight',ui-sans-serif,system-ui,sans-serif;" +
    "background:radial-gradient(ellipse 78% 48% at 50% 48%,rgba(8,38,25,0.46) 0%,rgba(11,47,32,0) 74%)," +
    "linear-gradient(180deg,#eefaf4 0%,#c7efdc 7%,#52b287 16%,#1a6646 27%,#124e35 55%,#0b2f20 86%,#0b2f20 100%)}",
  ".hrh-view{position:absolute;inset:0;perspective-origin:50% 50%}",
  ".hrh-scene{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}",
  ".hrh-screw,.hrh-group{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d}",
  ".hrh-slice{position:absolute;left:0;top:0;transform-origin:0 0;background-repeat:no-repeat;backface-visibility:hidden;box-shadow:inset 0 0 0 1px rgba(244,241,234,0.22)}",
  ".hrh-line{position:absolute;left:0;top:0;white-space:nowrap;font-family:'Anton',Impact,'Arial Narrow',sans-serif;font-weight:400;line-height:1;letter-spacing:-0.005em;text-transform:uppercase;color:#f4f1ea;text-shadow:0 14px 36px rgba(4,22,14,0.35),0 2px 10px rgba(6,32,20,0.4)}",
  ".hrh-ch{display:inline-block}",
  ".hrh-port{position:absolute;left:0;top:0;overflow:hidden;border-radius:3px;border:1.5px solid rgba(207,238,224,0.5);background:radial-gradient(circle at 50% 32%,#1d6c4b 0%,#0b2f20 100%);box-shadow:0 20px 44px rgba(4,20,13,0.34)}",
  ".hrh-root:not([data-ready=true]) .hrh-view,.hrh-root:not([data-ready=true]) .hrh-count,.hrh-root:not([data-ready=true]) .hrh-fade{visibility:hidden}",
  ".hrh-root[data-ready=true] .hrh-ch{animation:hrh-rise .7s cubic-bezier(.2,.75,.2,1) both}",
  ".hrh-root[data-ready=true] .hrh-port{animation:hrh-port .8s cubic-bezier(.2,.75,.2,1) .32s both}",
  ".hrh-port img{width:100%;height:100%;object-fit:cover;object-position:50% 8%;transform:scale(1.85);transform-origin:50% 10%}",
  ".hrh-root[data-ready=true] .hrh-fade{animation:hrh-fade .7s ease-out .55s both}",
  ".hrh-foot{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding:var(--hrh-g);border-top:1.5px dotted rgba(207,238,224,0.2)}",
  ".hrh-bio{margin:0;max-width:30em;font-size:clamp(14px,1.25vw,18px);font-weight:500;line-height:1.35;letter-spacing:-0.01em;color:rgba(244,241,234,0.92)}",
  ".hrh-hint{font-family:'IBM Plex Mono',monospace;font-size:12px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;line-height:1;white-space:nowrap;color:#cfeee0}",
  ".hrh-count{position:absolute;left:0;top:0;z-index:3;font-family:'IBM Plex Mono',monospace;font-size:12.5px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;line-height:1;white-space:nowrap;color:#cfeee0}",
  ".hrh-grid{position:absolute;inset:0;z-index:5;pointer-events:none}",
  ".hrh-card{position:absolute;left:0;top:0;opacity:0;background:#f4f1ea;color:#0d0f0e;border-radius:3px;box-shadow:0 18px 38px rgba(4,20,13,0.3);display:flex;flex-direction:column;text-decoration:none}",
  ".hrh-card-img{position:relative;overflow:hidden;background:#e7e2d7;border-radius:2px}",
  ".hrh-card-img img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}",
  ".hrh-cap{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding-top:9px;margin-top:8px;border-top:1.5px dotted rgba(13,15,14,0.24);font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;line-height:1.1;color:#0d0f0e}",
  ".hrh-cap span:last-child{font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:500;color:#1a5a40;flex-shrink:0}",
  "@keyframes hrh-rise{from{transform:translateY(60%);filter:blur(12px);opacity:0}60%{opacity:1}to{transform:none;filter:blur(0);opacity:1}}",
  "@keyframes hrh-port{from{clip-path:inset(0 0 100% 0);filter:blur(8px)}to{clip-path:inset(0 0 0 0);filter:blur(0)}}",
  "@keyframes hrh-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}",
  "@media (prefers-reduced-motion:reduce){.hrh-root[data-ready=true] .hrh-ch,.hrh-root[data-ready=true] .hrh-port,.hrh-root[data-ready=true] .hrh-fade{animation:none}}",
].join("\n");

const px = (v: number) => v.toFixed(2) + "px";

function prefersReduced() {
  return (
    typeof window !== "undefined" &&
    !!window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function handleHashScroll(
  e: React.MouseEvent<HTMLAnchorElement>,
  href: string
) {
  if (!href.startsWith("#")) return;
  const target = document.querySelector(href);
  if (target) {
    e.preventDefault();
    target.scrollIntoView({
      behavior: prefersReduced() ? "auto" : "smooth",
      block: "start",
    });
  }
}

export default function HelixRibbonHero({
  id = "helix-section",
  height = "100svh",
  screens = 5,
  greeting = "Salut, moi c'est",
  name = "Kenneth",
  portrait = "/assets/personalized/hero-cutout.png",
  portraitAlt = "Portrait de Kenneth KPANOU",
  projects: projectsProp,
  count = "( 12 créations )",
  bio = "Kenneth KPANOU conçoit des interfaces, architectures full-stack et expériences 3D pour Marsal Technologies, OrcaDeco et DevConnect.",
  scrollHint = "Faites défiler ↓",
  autoPlay = false,
  fontHref = null,
  className,
}: HelixRibbonHeroProps) {
  const rootRef = React.useRef<HTMLElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const viewRef = React.useRef<HTMLDivElement | null>(null);
  const groupRef = React.useRef<HTMLDivElement | null>(null);
  const screwRef = React.useRef<HTMLDivElement | null>(null);
  const l1Ref = React.useRef<HTMLDivElement | null>(null);
  const l2Ref = React.useRef<HTMLDivElement | null>(null);
  const portRef = React.useRef<HTMLDivElement | null>(null);
  const countRef = React.useRef<HTMLDivElement | null>(null);
  const footRef = React.useRef<HTMLDivElement | null>(null);
  const gridRef = React.useRef<HTMLDivElement | null>(null);

  const [generatedProjects, setGeneratedProjects] = React.useState<
    HelixProject[]
  >([]);

  React.useEffect(() => {
    if (projectsProp && projectsProp.length > 0) return;
    setGeneratedProjects(buildPortfolioHelixProjects());
  }, [projectsProp]);

  const projects =
    projectsProp && projectsProp.length > 0 ? projectsProp : generatedProjects;

  const ribbon = React.useMemo(
    () => projects.slice(0, 12).reverse(),
    [projects]
  );
  const tiles = React.useMemo(() => projects.slice(0, 6), [projects]);

  const [ready, setReady] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    setReduced(prefersReduced());
    let live = true;
    const go = () => live && setReady(true);
    const fonts = typeof document !== "undefined" ? document.fonts : undefined;
    const t = window.setTimeout(go, 2500);
    if (fonts) {
      Promise.all([
        fonts.load("400 100px Anton"),
        fonts.load("700 13px 'Inter Tight'"),
      ])
        .catch(() => undefined)
        .then(go);
    } else go();
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, []);

  React.useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const view = viewRef.current;
    const group = groupRef.current;
    const screw = screwRef.current;
    const l1 = l1Ref.current;
    const l2 = l2Ref.current;
    const port = portRef.current;
    const countEl = countRef.current;
    const foot = footRef.current;
    const grid = gridRef.current;
    if (
      !ready ||
      !root ||
      !stage ||
      !view ||
      !group ||
      !screw ||
      !l1 ||
      !l2 ||
      !port ||
      !countEl ||
      !foot ||
      !grid ||
      ribbon.length === 0
    )
      return;

    const slices = Array.from(screw.children) as HTMLDivElement[];
    const cards = Array.from(grid.children) as HTMLElement[];
    const n = ribbon.length;
    const S = HELIX.slices;

    const L = {
      W: 0,
      H: 0,
      R: 0,
      cw: 0,
      ch: 0,
      pitch: 0,
      dTheta: 0,
      persp: 0,
      zHead: 0,
      l1x: 0,
      l2x: 0,
      cols: 3,
      slot: [] as { x: number; y: number }[],
      tw: 0,
      th: 0,
      pad: 8,
      gridH: 0,
      top: 0,
      g: 0,
    };

    const layout = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      if (!W || !H) return;
      L.W = W;
      L.H = H;
      const mobile = W < 720;
      const g = parseFloat(getComputedStyle(foot).paddingLeft) || 24;
      L.g = g;
      L.pad = mobile ? 6 : 9;

      // helix
      const U = Math.max(Math.min(W, H * 1.6), H * 0.62);
      L.cw = U * 0.4;
      L.ch = L.cw / 1.5;
      L.dTheta = (Math.PI * 2) / HELIX.perTurn;
      L.R = L.cw / L.dTheta;
      L.pitch = L.ch * HELIX.pitch;
      L.persp = U * 1.05;
      view.style.perspective = px(L.persp);
      const sw = 2 * L.R * Math.sin(L.dTheta / S / 2);
      const dy = (L.pitch * (L.dTheta / S)) / (Math.PI * 2);
      const skew = (Math.atan2(dy, sw) * 180) / Math.PI;

      for (let k = 0; k < slices.length; k++) {
        const back = k % 2;
        const i = Math.floor(k / (2 * S));
        const j = Math.floor(k / 2) % S;
        const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S);
        const y = -(L.pitch * a) / (Math.PI * 2);
        const el = slices[k];
        el.style.width = px(sw + 2);
        el.style.height = px(L.ch);
        el.style.backgroundSize = px(sw * S) + " " + px(L.ch);
        el.style.backgroundPosition =
          px(1 - (back ? S - 1 - j : j) * sw) + " 0px";
        el.style.transform =
          "rotateY(" +
          ((a * 180) / Math.PI).toFixed(3) +
          "deg) translate3d(" +
          px(-sw / 2 - 1) +
          "," +
          px(y - L.ch / 2 + dy / 2) +
          "," +
          px(L.R) +
          ") skewY(" +
          (-skew).toFixed(3) +
          "deg)" +
          (back ? " translateX(" + px(sw + 2) + ") rotateY(180deg)" : "");
      }

      // headline fitted inside perspective space
      L.zHead = -L.R * 0.45;
      const s = L.persp / (L.persp - L.zHead);
      l1.style.fontSize = "100px";
      l2.style.fontSize = "100px";
      const w1 = l1.offsetWidth;
      const w2 = l2.offsetWidth;
      const cap = 0.86;
      const base = 0.925;
      const lead1 = l1.querySelector("[data-lead]") as HTMLElement | null;
      const o2 = lead1 ? lead1.offsetWidth / 100 : 0.5;
      const pw = cap * 0.8;
      const gap = 0.06;
      const lg = cap * 0.1;
      const bw = Math.max(w1 / 100 + gap + pw, o2 + w2 / 100);
      const bh = cap * 2 + lg;
      const f = Math.min(
        ((mobile ? 0.9 : 0.8) * W) / bw,
        ((mobile ? 0.36 : 0.47) * H) / bh
      );
      const capH = cap * f;
      const left = -(bw * f) / 2 + (mobile ? 0 : W * 0.015);
      const topY = H * (mobile ? -0.06 : -0.04) - (bh * f) / 2;
      const place = (el: HTMLElement, x: number, capTop: number) => {
        el.style.fontSize = px(f / s);
        el.dataset.x = String(x / s);
        el.dataset.y = String((capTop - base * f + capH) / s);
      };
      place(l1, left, topY);
      place(l2, left + o2 * f, topY + capH + lg * f);
      L.l1x = left;
      L.l2x = left + o2 * f;
      port.style.width = px((pw * f) / s);
      port.style.height = px(capH / s);
      port.dataset.x = String((left + (w1 / 100 + gap) * f) / s);
      port.dataset.y = String(topY / s);

      const ch = countEl.offsetHeight;
      const baseline2 = topY + capH * 2 + lg * f;
      if (mobile) {
        countEl.style.left = px(W / 2 + left);
        countEl.style.top = px(H / 2 + baseline2 + 22);
      } else {
        countEl.style.left = px(W / 2 + left);
        countEl.style.top = px(H / 2 + baseline2 - ch);
      }

      // closing grid
      const cols = mobile ? 2 : 3;
      const gx = mobile ? 12 : Math.round(g * 0.72);
      const gy = mobile ? 16 : Math.round(g * 0.78);
      L.cols = cols;
      L.tw = (W - 2 * g - (cols - 1) * gx) / cols;
      const innerW = Math.max(40, L.tw - L.pad * 2);
      L.th = innerW / 1.5;
      const capRow = 34;
      const cardTotalH = L.th + L.pad * 2 + capRow;
      const rows = Math.ceil(tiles.length / cols);
      L.gridH = rows * cardTotalH + (rows - 1) * gy;
      L.top = mobile ? 16 : g * 0.75;
      L.slot = tiles.map((_, i) => ({
        x: g + (i % cols) * (L.tw + gx),
        y: Math.floor(i / cols) * (cardTotalH + gy),
      }));
      cards.forEach((c) => {
        const img = c.firstElementChild as HTMLElement;
        img.style.width = px(innerW);
        img.style.height = px(L.th);
        c.style.width = px(L.tw);
        c.style.padding = `${L.pad}px ${L.pad}px ${L.pad + 2}px`;
      });
      draw(true);
    };

    let cur = 0;
    let goal = 0;
    const shade = new Float32Array(slices.length).fill(-1);
    const draw = (force?: boolean) => {
      const p = cur;
      const { W, H } = L;
      if (!W) return;
      const calm = reduced;

      // headline + chrome
      const hd = headline(p);
      const out = calm ? 1 - seg(p, PHASE.calmOut[0], PHASE.calmOut[1]) : 1;
      const shift = W * 0.95;
      const z = L.zHead;
      const s = L.persp / (L.persp - z);
      const setHead = (el: HTMLElement, dx: number) => {
        const x = Number(el.dataset.x) + dx / s;
        const y = Number(el.dataset.y);
        el.style.transform =
          "translate3d(" + px(x) + "," + px(y) + "," + px(z) + ")";
        el.style.opacity = calm ? String(out) : hd.gone ? "0" : "1";
      };
      setHead(l1, calm ? 0 : hd.l1 * shift);
      setHead(port, calm ? 0 : hd.l1 * shift);
      setHead(l2, calm ? 0 : hd.l2 * shift);

      const bioT = calm ? 1 - out : seg(p, PHASE.bio[0], PHASE.bio[1]);
      foot.style.opacity = String(1 - bioT);
      foot.style.transform = "translateY(" + px(bioT * 40) + ")";

      const cT = calm ? 1 - out : seg(p, PHASE.split[0], PHASE.split[0] + 0.08);
      countEl.style.opacity = String(1 - cT);
      countEl.style.transform = "translateX(" + px(-cT * 30) + ")";

      // helix
      const hx = helix(p);
      if (calm || hx.t <= 0 || hx.t >= 1) {
        group.style.visibility = "hidden";
      } else {
        group.style.visibility = "visible";
        const span = (L.pitch * ((n - 1) * L.dTheta)) / (Math.PI * 2);
        const reach = H / 2 + span / 2 + L.ch * 1.6;
        const rise = reach - hx.rise * 2 * reach;
        const phi = hx.spin;
        const screwY = -(L.pitch * phi) / (Math.PI * 2);
        const centre = -(span / 2) + screwY;
        group.style.transform =
          "translate3d(" +
          px(-W * 0.04) +
          "," +
          px(rise - centre) +
          "," +
          px(-L.R) +
          ") rotateZ(" +
          HELIX.tiltZ +
          "deg) rotateX(" +
          HELIX.tiltX +
          "deg)";
        screw.style.transform =
          "rotateY(" +
          ((phi * 180) / Math.PI).toFixed(3) +
          "deg) translateY(" +
          px(screwY) +
          ")";
        for (let k = 0; k < slices.length; k++) {
          const i = Math.floor(k / (2 * S));
          const j = Math.floor(k / 2) % S;
          const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S) + phi;
          const c = k % 2 ? -Math.cos(a) : Math.cos(a);
          if (c < -0.05) continue;
          const b = 0.72 + 0.28 * Math.max(0, c);
          if (force || Math.abs(b - shade[k]) > 0.015) {
            shade[k] = b;
            slices[k].style.filter = "brightness(" + b.toFixed(3) + ")";
          }
        }
      }

      // grid
      const scrollY = gridScroll(p);
      const avail = H - L.top - L.g;
      const landY = H * 0.36;
      const endY =
        L.gridH <= avail ? L.top + (avail - L.gridH) / 2 : H - L.g - L.gridH;
      const baseY = landY + (endY - landY) * scrollY;
      for (let i = 0; i < cards.length; i++) {
        const el = cards[i];
        const slot = L.slot[i];
        const t = calm
          ? seg(p, PHASE.calmIn[0], PHASE.calmIn[1])
          : gridCard(p, i);
        if (t <= 0) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }
        el.style.pointerEvents = t > 0.9 ? "auto" : "none";
        const img = el.firstElementChild as HTMLElement;
        const cap = el.lastElementChild as HTMLElement;
        const innerW = Math.max(40, L.tw - L.pad * 2);
        if (calm) {
          el.style.opacity = String(t);
          el.style.transform =
            "translate(" + px(slot.x) + "," + px(baseY + slot.y) + ")";
          img.style.width = px(innerW);
          img.style.height = px(L.th);
          cap.style.opacity = "1";
          continue;
        }
        const k = 1 - t;
        const grow = 1 + 0.4 * k;
        const w = L.tw * grow;
        const curImgW = Math.max(40, w - L.pad * 2 * grow);
        const curImgH = curImgW / 1.5;
        const row = Math.floor(i / L.cols);
        const col = i % L.cols;
        const sx = slot.x - (w - L.tw) / 2;
        const sy = baseY + slot.y;
        let fromX = sx;
        let fromY = sy;
        if (row > 0) fromY = H + curImgH * 0.15;
        else if (col === 0) fromX = -w * 1.05;
        else if (col === L.cols - 1) fromX = W + w * 0.05;
        else fromY = -curImgH * 1.15;
        const x = sx + (fromX - sx) * k;
        const y = sy + (fromY - sy) * k;
        img.style.width = px(curImgW);
        img.style.height = px(curImgH);
        el.style.width = px(w);
        el.style.opacity = String(Math.min(1, t * 3));
        img.style.filter = k > 0.01 ? "blur(" + (k * 7).toFixed(2) + "px)" : "";
        el.style.transform =
          "translate(" +
          px(x) +
          "," +
          px(y) +
          ") perspective(" +
          px(L.persp) +
          ") rotateX(" +
          (k * 16).toFixed(2) +
          "deg)";
        cap.style.opacity = String(seg(t, 0.8, 1));
      }
    };

    const target = () => {
      const r = root.getBoundingClientRect();
      const run = r.height - stage.offsetHeight;
      return run > 0 ? clamp01(-r.top / run) : 0;
    };

    let auto = autoPlay && !reduced && target() < 0.002;
    let autoT0 = -1;
    const INTRO = 1400;
    const stop = () => {
      if (!auto) return;
      auto = false;
      goal = target();
    };
    let raf = 0;
    let last = performance.now();
    const start = last;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (auto) {
        if (now - start > INTRO) {
          if (autoT0 < 0) autoT0 = now;
          goal = autoProgress(now - autoT0);
        } else goal = 0;
      } else goal = target();
      if (reduced) cur = goal;
      else {
        const k = 1 - Math.exp(-dt / (auto ? 40 : 110));
        cur += (goal - cur) * k;
        if (Math.abs(goal - cur) < 0.00005) cur = goal;
      }
      draw();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    let visible = true;
    const io = new IntersectionObserver((es) => {
      visible = es[es.length - 1].isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(root);
    const onUser = () => stop();
    const onScroll = () => {
      if (auto && Math.abs(target() - 0) > 0.002) stop();
    };
    window.addEventListener("wheel", onUser, { passive: true });
    window.addEventListener("touchstart", onUser, { passive: true });
    window.addEventListener("keydown", onUser);
    window.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(() => layout());
    ro.observe(stage);
    layout();
    cur = auto ? 0 : target();
    draw(true);
    root.setAttribute("data-ready", "true");
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("wheel", onUser);
      window.removeEventListener("touchstart", onUser);
      window.removeEventListener("keydown", onUser);
      window.removeEventListener("scroll", onScroll);
    };
  }, [ready, reduced, autoPlay, greeting, name, ribbon.length, tiles.length]);

  const letters = (text: string, delay0: number) =>
    Array.from(text).map((c, i) => (
      <span
        key={i}
        className="hrh-ch"
        style={{ animationDelay: delay0 + i * 0.045 + "s" }}
      >
        {c === " " ? (
          <span style={{ display: "inline-block", width: "0.14em" }} />
        ) : (
          c
        )}
      </span>
    ));

  const firstWord = greeting.split(" ")[0];
  const restWords = greeting.slice(firstWord.length);

  return (
    <section
      id={id}
      ref={rootRef}
      className={"hrh-root" + (className ? " " + className : "")}
      style={{
        height: "calc(" + height + " * " + (screens + 1) + ")",
      }}
      aria-label={greeting + " " + name}
    >
      {fontHref && <link rel="stylesheet" href={fontHref} />}
      <style>{CSS}</style>
      <div
        ref={stageRef}
        className="hrh-stage"
        style={{ height, width: "100%" }}
      >
        <div ref={viewRef} className="hrh-view">
          <div className="hrh-scene">
            <h1
              ref={l1Ref}
              className="hrh-line"
              style={{ margin: 0 }}
              aria-label={greeting + " " + name}
            >
              <span data-lead="" style={{ display: "inline-block" }}>
                {letters(firstWord + " ", 0.08)}
              </span>
              {letters(
                restWords.trimStart(),
                0.08 + (firstWord.length + 1) * 0.045
              )}
            </h1>
            <div ref={portRef} className="hrh-port">
              <img
                src={portrait}
                alt={portraitAlt}
                width={480}
                height={600}
                style={{ maxWidth: "none" }}
                draggable={false}
              />
            </div>
            <div ref={l2Ref} className="hrh-line" aria-hidden="true">
              {letters(name, 0.3)}
            </div>
            <div
              ref={groupRef}
              className="hrh-group"
              aria-hidden="true"
              style={{ visibility: "hidden" }}
            >
              <div ref={screwRef} className="hrh-screw">
                {ribbon.flatMap((pr, i) =>
                  Array.from({ length: HELIX.slices * 2 }, (_, j) => (
                    <div
                      key={i + "-" + j}
                      className="hrh-slice"
                      style={{
                        backgroundImage: "url(" + JSON.stringify(pr.src) + ")",
                      }}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <div ref={countRef} className="hrh-count">
          <span className="hrh-fade" style={{ display: "block" }}>
            {count}
          </span>
        </div>

        <div ref={gridRef} className="hrh-grid">
          {tiles.map((pr, i) => (
            <a
              key={pr.title + i}
              className="hrh-card"
              href={pr.href || "#education-section"}
              target={pr.href?.startsWith("http") ? "_blank" : undefined}
              rel={
                pr.href?.startsWith("http") ? "noopener noreferrer" : undefined
              }
              onClick={
                !pr.href?.startsWith("http")
                  ? (e) => handleHashScroll(e, "#education-section")
                  : undefined
              }
            >
              <div className="hrh-card-img">
                <img
                  src={pr.src}
                  alt={pr.title}
                  width={720}
                  height={480}
                  style={{ maxWidth: "none" }}
                  loading="lazy"
                  draggable={false}
                />
              </div>
              <div className="hrh-cap" style={{ opacity: 0 }}>
                <span>{pr.title}</span>
                <span>
                  {i + 1}/{tiles.length}
                </span>
              </div>
            </a>
          ))}
        </div>

        <div ref={footRef} className="hrh-foot">
          <p className="hrh-bio hrh-fade">{bio}</p>
          <span className="hrh-hint hrh-fade">{scrollHint}</span>
        </div>
      </div>
    </section>
  );
}
