"use client";

import * as React from "react";
import { REALIZATIONS, Realization } from "../../data/realizations";
import { getProjectWarpCardDataUrl } from "../../utils/galleryTextures";
import GlassFolder, {
  FolderArt,
  FolderFile,
} from "./glass-folder-cards";

/**
 * HelixRibbonHero — Section 2 (Kenneth KPANOU)
 *
 * Preserves the signature "SALUT, MOI C'EST KENNETH" editorial split transition
 * on the mint-to-studio-forest canvas, while replacing the spinning 3D helix
 * with 3 aligned frosted-glass folders pulled upward into focus:
 *   1. Réalisations
 *   2. Domaines techniques
 *   3. Hackathons & expériences
 */

export interface HelixRibbonHeroProps {
  id?: string;
  height?: string;
  screens?: number;
  greeting?: string;
  name?: string;
  portrait?: string;
  portraitAlt?: string;
  count?: string;
  bio?: string;
  scrollHint?: string;
  autoPlay?: boolean;
  fontHref?: string | null;
  className?: string;
}

type ArchiveCategory = "realisations" | "domaines-techniques" | "experiences";

interface ArchiveDetailItem {
  id: string;
  category: ArchiveCategory;
  categoryLabel: string;
  title: string;
  subtitle: string;
  meta: string;
  summary: string;
  description: string;
  highlights: { label: string; value: string }[];
  image?: string;
  videoUrl?: string;
  href?: string;
  hrefLabel?: string;
}

// #region motion
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const seg = (p: number, a: number, b: number) =>
  clamp01((p - a) / (b - a));
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

export const PHASE = {
  bio: [0, 0.08],
  split: [0.08, 0.44],
  folders: [0.16, 0.58],
  folderStagger: 0.035,
  calmOut: [0.06, 0.24],
  calmIn: [0.28, 0.5],
};

export function headline(p: number) {
  const t = easeInOut(seg(p, PHASE.split[0], PHASE.split[1]));
  return { l1: t, l2: -t, gone: t >= 1 };
}

export function folderRise(p: number, index: number) {
  const start = PHASE.folders[0] + index * PHASE.folderStagger;
  const end = Math.min(0.95, PHASE.folders[1] + index * PHASE.folderStagger);
  return easeOut(seg(p, start, end));
}

export const AUTO = { play: 6500, hold: 3000, rewind: 2600, rest: 1600 };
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

function realizationToDetail(r: Realization): ArchiveDetailItem {
  return {
    id: `real-${r.slug}`,
    category: "realisations",
    categoryLabel: `RÉALISATION N° ${r.indexLabel}`,
    title: r.title,
    subtitle: r.role,
    meta: `${r.category} · ${r.year} · ${r.stackLabel}`,
    summary: r.summary,
    description: r.description,
    highlights: [
      { label: "Focus technique", value: `${r.focusTag} — ${r.focusLabel}` },
      { label: "Axes majeurs", value: r.focusOptions.join(" · ") },
      { label: "Livrables", value: r.deliveryOptions.join(" · ") },
    ],
    videoUrl: r.videoUrl,
    href: r.repoUrl,
    hrefLabel: "Voir le dépôt GitHub",
  };
}

const TECHNICAL_DOMAINS_ITEMS: ArchiveDetailItem[] = [
  {
    id: "tech-frontend-ts",
    category: "domaines-techniques",
    categoryLabel: "DOMAINE TECHNIQUE · INGÉNIERIE",
    title: "TypeScript & Architecture UI",
    subtitle: "Typage strict, Design Systems & composants réutilisables",
    meta: "PRATIQUE TECHNIQUE",
    summary:
      "Conception d'interfaces typées bout-en-bout, schémas de validation et composants réutilisables.",
    description:
      "Validation pratique autour de l'architecture React 19 + TypeScript strict : inférence avancée, contrats d'API front/back, tokens CSS sémantiques et structuration de Design Systems maintenables en équipe.",
    highlights: [
      { label: "Pratique", value: "TypeScript · Types utilitaires · Schémas" },
      { label: "Interface", value: "Design tokens · Composants réutilisables" },
      { label: "Application", value: "Portfolio, interfaces et composants UI" },
    ],
  },
  {
    id: "tech-react-motion",
    category: "domaines-techniques",
    categoryLabel: "DOMAINE TECHNIQUE · MOTION & RENDU",
    title: "React & Motion Web",
    subtitle: "Web Animations API, Scroll-Driven Choreography & Performance",
    meta: "PRATIQUE TECHNIQUE",
    summary:
      "Animations au défilement avec Web Animations API, GSAP et éléments de rendu Canvas/Three.js.",
    description:
      "Mise en scène d'interactions au défilement, utilisation de requestAnimationFrame et prise en compte de prefers-reduced-motion.",
    highlights: [
      { label: "Outils", value: "WAAPI · GSAP · Three.js" },
      { label: "Rendu", value: "Transforms CSS · requestAnimationFrame" },
      { label: "Application", value: "Animations web et visualisation Canvas" },
    ],
  },
  {
    id: "tech-a11y-web",
    category: "domaines-techniques",
    categoryLabel: "DOMAINE TECHNIQUE · QUALITÉ WEB",
    title: "Accessibilité web & navigation clavier",
    subtitle: "Sémantique HTML, focus visible & gestion des modales",
    meta: "PRATIQUE TECHNIQUE",
    summary:
      "Pratiques d'accessibilité appliquées aux composants : sémantique HTML, états de focus et interactions clavier.",
    description:
      "Travail sur la sémantique HTML, les libellés ARIA, les états de focus et la restitution du focus lors des interactions et ouvertures de modales. Les niveaux de conformité restent à auditer.",
    highlights: [
      { label: "Repères", value: "Sémantique HTML · Attributs ARIA" },
      { label: "Interactions", value: "Navigation clavier · Focus visible" },
      { label: "Application", value: "Composants et interfaces interactives" },
    ],
  },
  {
    id: "tech-pg-supabase",
    category: "domaines-techniques",
    categoryLabel: "DOMAINE TECHNIQUE · BACKEND & DATA",
    title: "PostgreSQL, RLS & Architectures Full-Stack",
    subtitle: "Modélisation relationnelle, sécurité par lignes & APIs Node.js",
    meta: "PRATIQUE TECHNIQUE",
    summary:
      "Conception de schémas PostgreSQL/Drizzle sécurisés par Row-Level Security et webhooks idempotents.",
    description:
      "Structuration de bases relationnelles fiables avec politiques RLS granulaires sous Supabase, requêtes typées via Drizzle ORM, et sécurisation d'échanges transactionnels (HMAC, Magic Links).",
    highlights: [
      { label: "Stack", value: "PostgreSQL · Supabase RLS · Drizzle ORM · Node.js" },
      { label: "Sécurité", value: "Politiques d'accès par rôle & auditabilité" },
      { label: "Application", value: "DevConnect, EduBridge Campus, PayFlow Bénin" },
    ],
  },
];

const HACKATHON_EXPERIENCE_ITEMS: ArchiveDetailItem[] = [
  {
    id: "experience-epitnet-2026",
    category: "experiences",
    categoryLabel: "HACKATHON · EPITNET 2026",
    title: "Générateur de sites web par IA",
    subtitle: "Participant · Hackathon EPITNET 2026",
    meta: "ITNET Technologies · 3 journées · 2026",
    summary:
      "Prototype de génération de sites web à partir d'un formulaire, d'un modèle et de contenus personnalisés.",
    description:
      "Le projet associait un orchestrateur NestJS à l'API Gemini pour traiter le formulaire client, sélectionner un modèle et injecter les contenus et couleurs. L'interface React / Next.js comprenait un éditeur de code Monaco et un parcours de déploiement en un clic.",
    highlights: [
      { label: "Rôle", value: "Participant · Hackathon EPITNET 2026" },
      { label: "Architecture", value: "NestJS · API Gemini · React / Next.js" },
      { label: "Fonctionnalités", value: "Sélection de modèle · Injection de contenu · Éditeur Monaco · Déploiement" },
    ],
  },
  {
    id: "experience-cadev-devconnect-2026",
    category: "experiences",
    categoryLabel: "CONCOURS · CADEV 2026",
    title: "Devconnect",
    subtitle: "Chef d'équipe · Équipe 7",
    meta: "Coupe d'Afrique des Développeurs · Systalink · 2026",
    summary:
      "Projet web présenté et soumis dans le cadre de la Coupe d'Afrique des Développeurs 2026.",
    description:
      "Kenneth a représenté l'Équipe 7 en qualité de chef d'équipe. Le projet Devconnect a été soumis à la CADEV 2026, organisée par Systalink. Cette fiche décrit la participation et le rôle documentés, sans revendiquer de classement ou de prix.",
    highlights: [
      { label: "Rôle", value: "Chef d'équipe" },
      { label: "Équipe", value: "Équipe 7" },
      { label: "Projet", value: "Devconnect · Projet soumis à la CADEV 2026" },
    ],
  },
];

const FOLDER_RECIPES: {
  technicalDomains: {
    art: Parameters<typeof GlassFolder>[0]["art"];
    files: FolderFile[];
  };
  experiences: {
    art: Parameters<typeof GlassFolder>[0]["art"];
    files: FolderFile[];
  };
} = {
  technicalDomains: {
    art: {
      style: "marble",
      colors: [
        "#07150f",
        "#12402d",
        "#3c7257",
        "#1c1614",
        "#8f3825",
        "#d86c52",
        "#f4f1ea",
      ],
      scale: 0.68,
      warp: 3.1,
      angle: -0.45,
      gloss: 0.45,
      veins: 0.48,
    },
    files: [
      {
        id: "tech-pg-supabase",
        name: "PostgreSQL & RLS",
        meta: "PostgreSQL",
        art: "dusk",
      },
      {
        id: "tech-a11y-web",
        name: "Accessibilité web",
        meta: "Clavier & sémantique",
      },
      {
        id: "tech-react-motion",
        name: "React & Motion Web",
        meta: "Motion Web",
        art: "glacier",
      },
      {
        id: "tech-frontend-ts",
        name: "TypeScript & UI Sys.",
        meta: "TypeScript",
        art: "aurora",
      },
    ],
  },
  experiences: {
    art: {
      style: "streak",
      colors: [
        "#10151c",
        "#26344b",
        "#55718e",
        "#543c2c",
        "#b56f3f",
        "#e6b86a",
        "#f4e5c7",
      ],
      scale: 0.72,
      warp: 1.8,
      angle: -0.34,
      gloss: 0.3,
      veins: 0.12,
    },
    files: [
      {
        id: "experience-epitnet-2026",
        name: "EPITNET · Générateur IA",
        meta: "Hackathon · 2026",
        art: "aurora",
      },
      {
        id: "experience-cadev-devconnect-2026",
        name: "CADEV · Devconnect",
        meta: "Chef d'équipe · Équipe 7",
        art: "dusk",
      },
    ],
  },
};

const CSS = [
  ".hrh-root{position:relative;width:100%;isolation:isolate;overflow-x:clip;border-top:1.5px dotted rgba(11,47,32,0.18)}",
  ".hrh-root img{max-width:none;display:block}",
  ".hrh-stage{position:sticky;top:0;overflow:hidden;color:#f4f1ea;--hrh-g:clamp(18px,2.5vw,38px);font-family:'Inter Tight',ui-sans-serif,system-ui,sans-serif;" +
    "background:radial-gradient(ellipse 78% 48% at 50% 48%,rgba(8,38,25,0.46) 0%,rgba(11,47,32,0) 74%)," +
    "linear-gradient(180deg,#eefaf4 0%,#c7efdc 7%,#52b287 16%,#1a6646 27%,#124e35 55%,#0b2f20 86%,#0b2f20 100%)}",
  ".hrh-view{position:absolute;inset:0;perspective-origin:50% 50%;pointer-events:none;z-index:3}",
  ".hrh-scene{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}",
  ".hrh-line{position:absolute;left:0;top:0;white-space:nowrap;font-family:'Anton',Impact,'Arial Narrow',sans-serif;font-weight:400;line-height:1;letter-spacing:-0.005em;text-transform:uppercase;color:#f4f1ea;text-shadow:0 14px 36px rgba(4,22,14,0.35),0 2px 10px rgba(6,32,20,0.4)}",
  ".hrh-ch{display:inline-block}",
  ".hrh-port{position:absolute;left:0;top:0;overflow:hidden;border-radius:3px;border:1.5px solid rgba(207,238,224,0.5);background:radial-gradient(circle at 50% 32%,#1d6c4b 0%,#0b2f20 100%);box-shadow:0 20px 44px rgba(4,20,13,0.34)}",
  ".hrh-root:not([data-ready=true]) .hrh-view,.hrh-root:not([data-ready=true]) .hrh-count,.hrh-root:not([data-ready=true]) .hrh-fade{visibility:hidden}",
  ".hrh-root[data-ready=true] .hrh-ch{animation:hrh-rise .7s cubic-bezier(.2,.75,.2,1) both}",
  ".hrh-root[data-ready=true] .hrh-port{animation:hrh-port .8s cubic-bezier(.2,.75,.2,1) .32s both}",
  ".hrh-port img{width:100%;height:100%;object-fit:cover;object-position:50% 8%;transform:scale(1.85);transform-origin:50% 10%}",
  ".hrh-root[data-ready=true] .hrh-fade{animation:hrh-fade .7s ease-out .55s both}",
  ".hrh-foot{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding:var(--hrh-g);border-top:1.5px dotted rgba(207,238,224,0.2);pointer-events:none}",
  ".hrh-bio{margin:0;max-width:30em;font-size:clamp(14px,1.25vw,18px);font-weight:500;line-height:1.35;letter-spacing:-0.01em;color:rgba(244,241,234,0.92)}",
  ".hrh-hint{font-family:'IBM Plex Mono',monospace;font-size:12px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;line-height:1;white-space:nowrap;color:#cfeee0}",
  ".hrh-count{position:absolute;left:0;top:0;z-index:3;font-family:'IBM Plex Mono',monospace;font-size:12.5px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;line-height:1;white-space:nowrap;color:#cfeee0;pointer-events:none}",

  // Centered 3-folder layer pulled up smoothly when headline splits
  ".hrh-folders-layer{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(var(--hrh-g) + 8px) var(--hrh-g);overflow:visible}",
  ".hrh-folders-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:12px 24px;width:100%;max-width:1080px;margin-bottom:clamp(14px,2.4vh,28px);padding-bottom:12px;border-bottom:1.5px dotted rgba(207,238,224,0.22);will-change:transform,opacity}",
  ".hrh-folders-kicker{font-family:'IBM Plex Mono',monospace;font-size:11.5px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:#cfeee0}",
  ".hrh-folders-sub{font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:rgba(244,241,234,0.68)}",
  ".hrh-folders-row{display:flex;flex-direction:row;align-items:flex-end;justify-content:center;width:100%;overflow:visible}",
  ".hrh-folder-slot{position:relative;flex:0 0 auto;will-change:transform,opacity;display:flex;flex-direction:column;align-items:center}",
  ".hrh-folder-slot[data-active]{z-index:20}",
  ".hrh-folder-caption{margin-top:14px;display:flex;align-items:center;gap:8px;font-family:'IBM Plex Mono',monospace;font-size:10.5px;letter-spacing:.11em;text-transform:uppercase;color:rgba(207,238,224,0.74);text-align:center}",
  ".hrh-folder-dot{width:5px;height:5px;border-radius:1px;background:#52b287;flex:none}",
  ".hrh-folder-slot[data-accent=terracotta] .hrh-folder-dot{background:#e07a5f}",
  ".hrh-folder-slot[data-accent=amber] .hrh-folder-dot{background:#e9cf87}",
  "@media (max-width:759px){.hrh-folders-row{flex-wrap:wrap;gap:18px 20px}.hrh-folders-head{margin-bottom:10px;padding-bottom:8px}.hrh-folder-caption{margin-top:8px}}",

  // Archive detail modal
  ".hrh-modal-backdrop{position:fixed;inset:0;z-index:80;background:rgba(4,16,11,0.74);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:clamp(14px,3vw,32px);animation:hrh-modal-in .24s cubic-bezier(.2,.8,.2,1) both}",
  ".hrh-modal-card{position:relative;width:100%;max-width:780px;max-height:90svh;overflow-y:auto;background:#f4f1ea;color:#0d0f0e;border:1.5px solid rgba(11,47,32,0.22);border-radius:6px;box-shadow:0 30px 70px rgba(3,14,9,0.55);padding:clamp(20px,3vw,34px);font-family:'Inter Tight',ui-sans-serif,system-ui,sans-serif}",
  ".hrh-modal-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1.5px dotted rgba(11,47,32,0.24)}",
  ".hrh-modal-cat{font-family:'IBM Plex Mono',monospace;font-size:11.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#1a5a40}",
  ".hrh-modal-close{appearance:none;border:1.5px solid rgba(11,47,32,0.24);background:transparent;color:#0b2f20;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;padding:7px 12px;border-radius:3px;cursor:pointer;transition:background .2s ease,color .2s ease}",
  ".hrh-modal-close:hover{background:#0b2f20;color:#f4f1ea}",
  ".hrh-modal-title{margin:18px 0 6px;font-family:'Anton',Impact,sans-serif;font-size:clamp(30px,4.5vw,46px);font-weight:400;line-height:1.02;letter-spacing:-0.01em;text-transform:uppercase;color:#0b2f20}",
  ".hrh-modal-sub{margin:0;font-size:16px;font-weight:600;color:#2e3d35}",
  ".hrh-modal-meta{margin:8px 0 18px;font-family:'IBM Plex Mono',monospace;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:#b4462f}",
  ".hrh-modal-media{width:100%;aspect-ratio:16 / 9;background:#0b2f20;border-radius:4px;overflow:hidden;border:1.5px solid rgba(11,47,32,0.16);margin-bottom:18px}",
  ".hrh-modal-media video,.hrh-modal-media img{width:100%;height:100%;object-fit:cover;display:block}",
  ".hrh-modal-desc{margin:0 0 18px;font-size:15.5px;line-height:1.58;color:#1e2622}",
  ".hrh-modal-specs{border-top:1.5px dotted rgba(11,47,32,0.22);margin-bottom:20px}",
  ".hrh-modal-spec{display:grid;grid-template-columns:150px 1fr;gap:12px;padding:11px 0;border-bottom:1.5px dotted rgba(11,47,32,0.18);font-size:14px;line-height:1.4}",
  ".hrh-modal-spec-k{font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#1a5a40}",
  ".hrh-modal-spec-v{color:#0d0f0e;font-weight:500}",
  "@media (max-width:560px){.hrh-modal-spec{grid-template-columns:1fr;gap:4px}}",
  ".hrh-modal-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}",
  ".hrh-modal-nav{display:flex;gap:8px}",
  ".hrh-modal-btn{appearance:none;border:1.5px solid #0b2f20;background:transparent;color:#0b2f20;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;padding:9px 14px;border-radius:3px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px;transition:background .2s ease,color .2s ease}",
  ".hrh-modal-btn:hover{background:#0b2f20;color:#f4f1ea}",
  ".hrh-modal-btn--primary{background:#0b2f20;color:#f4f1ea}",
  ".hrh-modal-btn--primary:hover{background:#1a5a40;border-color:#1a5a40}",

  "@keyframes hrh-modal-in{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}",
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

export default function HelixRibbonHero({
  id = "helix-section",
  height = "100svh",
  screens = 2.4,
  greeting = "Salut, moi c'est",
  name = "Kenneth",
  portrait = "/assets/personalized/hero-cutout.png",
  portraitAlt = "Portrait de Kenneth KPANOU",
  count = "( 03 dossiers · archives )",
  bio = "Kenneth KPANOU conçoit des interfaces et des produits full-stack — explorez ses réalisations, ses domaines techniques et ses expériences collectives.",
  scrollHint = "Faites défiler ↓",
  autoPlay = false,
  fontHref = null,
  className,
}: HelixRibbonHeroProps) {
  const rootRef = React.useRef<HTMLElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const viewRef = React.useRef<HTMLDivElement | null>(null);
  const l1Ref = React.useRef<HTMLDivElement | null>(null);
  const l2Ref = React.useRef<HTMLDivElement | null>(null);
  const portRef = React.useRef<HTMLDivElement | null>(null);
  const countRef = React.useRef<HTMLDivElement | null>(null);
  const footRef = React.useRef<HTMLDivElement | null>(null);
  const foldersLayerRef = React.useRef<HTMLDivElement | null>(null);
  const foldersHeadRef = React.useRef<HTMLDivElement | null>(null);
  const modalRef = React.useRef<HTMLDivElement | null>(null);
  const modalReturnFocusRef = React.useRef<HTMLElement | null>(null);
  const folderSlot0Ref = React.useRef<HTMLDivElement | null>(null);
  const folderSlot1Ref = React.useRef<HTMLDivElement | null>(null);
  const folderSlot2Ref = React.useRef<HTMLDivElement | null>(null);

  const [ready, setReady] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const [folderWidth, setFolderWidth] = React.useState(296);
  const [folderGap, setFolderGap] = React.useState(32);
  const [activeFolder, setActiveFolder] = React.useState<number | null>(null);
  const [realizationDetails, setRealizationDetails] = React.useState<
    ArchiveDetailItem[]
  >([]);
  const [realizationFiles, setRealizationFiles] = React.useState<FolderFile[]>(
    []
  );
  const [modalState, setModalState] = React.useState<{
    category: ArchiveCategory;
    index: number;
  } | null>(null);

  // Build project folder sheets & modal items on client once canvas is available
  React.useEffect(() => {
    const details = REALIZATIONS.map(realizationToDetail);
    setRealizationDetails(details);
    // Display Kenneth's top 4 flagship projects inside the folder pocket (last = frontmost)
    const featured = [
      REALIZATIONS[3], // IconLabs Studio
      REALIZATIONS[2], // DevConnect
      REALIZATIONS[1], // OrcaDeco
      REALIZATIONS[0], // Marsal Technologies
    ].filter(Boolean);

    setRealizationFiles(
      featured.map((r) => ({
        id: `real-${r.slug}`,
        name: r.title,
        meta: `${r.indexLabel} · ${r.year}`,
        image: getProjectWarpCardDataUrl(r),
      }))
    );
  }, []);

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

  // Keep keyboard focus inside the archive dialog and return it to the
  // originating folder control when the dialog closes.
  const isModalOpen = modalState !== null;
  React.useEffect(() => {
    if (!isModalOpen) return;

    const dialog = modalRef.current;
    const selector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const getFocusableElements = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>(selector) ?? []).filter(
        (element) =>
          element.getClientRects().length > 0 &&
          !element.closest('[aria-hidden="true"]')
      );

    const focusFrame = window.requestAnimationFrame(() => {
      const first = getFocusableElements()[0];
      (first ?? dialog)?.focus();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setModalState(null);
        return;
      }
      if (e.key !== "Tab") return;

      const focusable = getFocusableElements();
      if (!focusable.length) {
        e.preventDefault();
        dialog?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !dialog?.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !dialog?.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", onKey);
      const returnTarget = modalReturnFocusRef.current;
      modalReturnFocusRef.current = null;
      if (returnTarget?.isConnected) returnTarget.focus();
    };
  }, [isModalOpen]);

  React.useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const view = viewRef.current;
    const l1 = l1Ref.current;
    const l2 = l2Ref.current;
    const port = portRef.current;
    const countEl = countRef.current;
    const foot = footRef.current;
    const foldersLayer = foldersLayerRef.current;
    const foldersHead = foldersHeadRef.current;
    const slots = [
      folderSlot0Ref.current,
      folderSlot1Ref.current,
      folderSlot2Ref.current,
    ];
    if (
      !ready ||
      !root ||
      !stage ||
      !view ||
      !l1 ||
      !l2 ||
      !port ||
      !countEl ||
      !foot ||
      !foldersLayer ||
      !foldersHead ||
      slots.some((s) => !s)
    )
      return;

    const L = {
      W: 0,
      H: 0,
      persp: 1000,
      zHead: -220,
      g: 24,
    };

    const layout = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      if (!W || !H) return;
      L.W = W;
      L.H = H;
      const mobile = W < 760;
      const g = parseFloat(getComputedStyle(foot).paddingLeft) || 24;
      L.g = g;

      // Perspective & headline sizing preserved from original Section 2
      const U = Math.max(Math.min(W, H * 1.6), H * 0.62);
      L.persp = U * 1.05;
      view.style.perspective = px(L.persp);
      const R = (U * 0.4) / ((Math.PI * 2) / 7);
      L.zHead = -R * 0.45;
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

      // On mobile, show two folders on the first row and center the third below.
      // On desktop, size all three to fit on one row without horizontal overflow.
      if (mobile) {
        const mobileGap = 18;
        const availableWidth = W - 2 * g;
        const mw = Math.max(124, Math.min(250, Math.floor((availableWidth - mobileGap) / 2)));
        setFolderWidth(mw);
        setFolderGap(mobileGap);
      } else {
        const rowGap = Math.round(Math.min(38, Math.max(16, W * 0.02)));
        const maxByWidth = Math.floor((W - 2 * g - rowGap * 2) / 3);
        const maxByHeight = Math.floor((H - 220) * 0.68);
        const fw = Math.max(172, Math.min(312, maxByWidth, maxByHeight));
        setFolderWidth(fw);
        setFolderGap(rowGap);
      }

      draw();
    };

    let cur = 0;
    let goal = 0;
    const draw = () => {
      const p = cur;
      const { W, H } = L;
      if (!W) return;
      const calm = reduced;

      // 1. Headline split animation (l1 + portrait -> right, l2 -> left)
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

      const cT = calm ? 1 - out : seg(p, PHASE.split[0], PHASE.split[0] + 0.09);
      countEl.style.opacity = String(1 - cT);
      countEl.style.transform = "translateX(" + px(-cT * 30) + ")";

      // 2. Pull the 3 folders smoothly upward into place as the headline exits
      const headT = calm
        ? seg(p, PHASE.calmIn[0], PHASE.calmIn[1])
        : folderRise(p, 0);
      foldersHead.style.opacity = String(clamp01((headT - 0.1) * 1.4));
      foldersHead.style.transform = calm
        ? "none"
        : "translate3d(0," + px((1 - headT) * 56) + ",0)";

      let anyActive = false;
      const travelY = Math.max(360, H * 0.68);
      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i];
        if (!slot) continue;
        const t = calm
          ? seg(p, PHASE.calmIn[0], PHASE.calmIn[1])
          : folderRise(p, i);
        if (t > 0.35) anyActive = true;
        if (calm) {
          slot.style.opacity = String(t);
          slot.style.transform = "none";
        } else {
          const k = 1 - t;
          const y = k * travelY;
          const scale = 0.92 + 0.08 * t;
          slot.style.opacity = String(clamp01(t * 1.55));
          slot.style.transform =
            "translate3d(0," +
            px(y) +
            ",0) scale(" +
            scale.toFixed(4) +
            ")";
        }
      }
      foldersLayer.style.pointerEvents = anyActive ? "auto" : "none";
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
    draw();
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
  }, [ready, reduced, autoPlay, greeting, name]);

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

  const openModalForId = (category: ArchiveCategory, id?: string, fallbackIdx = 0) => {
    if (
      !modalReturnFocusRef.current &&
      typeof document !== "undefined" &&
      document.activeElement instanceof HTMLElement
    ) {
      modalReturnFocusRef.current = document.activeElement;
    }
    const list =
      category === "realisations"
        ? realizationDetails
        : category === "domaines-techniques"
          ? TECHNICAL_DOMAINS_ITEMS
          : HACKATHON_EXPERIENCE_ITEMS;
    if (!list.length) return;
    const found = id ? list.findIndex((item) => item.id === id) : -1;
    setModalState({
      category,
      index: found >= 0 ? found : Math.min(fallbackIdx, list.length - 1),
    });
  };

  const activeList: ArchiveDetailItem[] = modalState
    ? modalState.category === "realisations"
      ? realizationDetails
      : modalState.category === "domaines-techniques"
        ? TECHNICAL_DOMAINS_ITEMS
        : HACKATHON_EXPERIENCE_ITEMS
    : [];
  const selectedItem =
    modalState && activeList.length
      ? activeList[modalState.index % activeList.length]
      : null;

  // Detail artwork is generated only when that project is opened, not for all
  // nine project records during initial mount.
  const activeItem = selectedItem
    ? selectedItem.category === "realisations" && !selectedItem.image
      ? {
          ...selectedItem,
          image:
            typeof document !== "undefined"
              ? getProjectWarpCardDataUrl(
                  REALIZATIONS.find((r) => `real-${r.slug}` === selectedItem.id) ??
                    REALIZATIONS[0]
                )
              : undefined,
        }
      : selectedItem
    : null;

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
        {/* Opening Headline View (splits horizontally on scroll) */}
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
          </div>
        </div>

        <div ref={countRef} className="hrh-count">
          <span className="hrh-fade" style={{ display: "block" }}>
            {count}
          </span>
        </div>

        {/* 2 Aligned Glass Folders Pulled Upward Into Focus */}
        <div
          ref={foldersLayerRef}
          className="hrh-folders-layer"
          style={{ pointerEvents: "none" }}
        >
          <div
            ref={foldersHeadRef}
            className="hrh-folders-head"
            style={{ opacity: 0 }}
          >
            <span className="hrh-folders-kicker">
              Archives Studio · 03 Dossiers classés
            </span>
            <span className="hrh-folders-sub">
              Survoler pour incliner · Cliquer sur un dossier pour ouvrir
            </span>
          </div>

          <div
            className="hrh-folders-row"
            style={{ gap: folderGap }}
          >
            {/* Dossier 1 : Réalisations */}
            <div
              ref={folderSlot0Ref}
              className="hrh-folder-slot"
              data-accent="emerald"
              data-active={activeFolder === 0 || undefined}
              style={{ opacity: 0 }}
            >
              <GlassFolder
                label="Réalisations"
                meta="9 projets présentés"
                tone="light"
                art="verdant"
                seed={7}
                width={folderWidth}
                appear={false}
                action="more"
                labelPlacement="bottom-left"
                open={activeFolder === 0}
                onOpenChange={(next) => setActiveFolder(next ? 0 : null)}
                files={realizationFiles}
                onFileSelect={(file, idx) =>
                  openModalForId("realisations", file.id, idx)
                }
                menu={[
                  {
                    label: "Parcourir les 9 projets présentés",
                    onSelect: () => openModalForId("realisations", "real-marsal"),
                  },
                  {
                    label: "Marsal Technologies",
                    onSelect: () => openModalForId("realisations", "real-marsal"),
                  },
                  {
                    label: "DevConnect Afrique",
                    onSelect: () => openModalForId("realisations", "real-devconnect"),
                  },
                ]}
              />
              <span className="hrh-folder-caption">
                <span className="hrh-folder-dot" aria-hidden="true" />
                01 · Sites, plateformes &amp; design systems
              </span>
            </div>

            {/* Dossier 2 : Domaines techniques */}
            <div
              ref={folderSlot1Ref}
              className="hrh-folder-slot"
              data-accent="terracotta"
              data-active={activeFolder === 1 || undefined}
              style={{ opacity: 0 }}
            >
              <GlassFolder
                label="Domaines techniques"
                meta="4 domaines"
                tone="dark"
                art={FOLDER_RECIPES.technicalDomains.art as FolderArt}
                seed={19}
                width={folderWidth}
                appear={false}
                action="more"
                labelPlacement="top-left"
                open={activeFolder === 1}
                onOpenChange={(next) => setActiveFolder(next ? 1 : null)}
                files={FOLDER_RECIPES.technicalDomains.files}
                onFileSelect={(file, idx) =>
                  openModalForId("domaines-techniques", file.id, idx)
                }
                menu={[
                  {
                    label: "Explorer les domaines",
                    onSelect: () =>
                      openModalForId("domaines-techniques", "tech-frontend-ts"),
                  },
                  {
                    label: "Focus accessibilité web",
                    onSelect: () =>
                      openModalForId("domaines-techniques", "tech-a11y-web"),
                  },
                ]}
              />
              <span className="hrh-folder-caption">
                <span className="hrh-folder-dot" aria-hidden="true" />
                02 · TypeScript, React, motion &amp; data
              </span>
            </div>

            {/* Dossier 3 : Hackathons & expériences */}
            <div
              ref={folderSlot2Ref}
              className="hrh-folder-slot"
              data-accent="amber"
              data-active={activeFolder === 2 || undefined}
              style={{ opacity: 0 }}
            >
              <GlassFolder
                label="Hackathons & expériences"
                meta="2 expériences documentées"
                tone="light"
                art={FOLDER_RECIPES.experiences.art as FolderArt}
                seed={31}
                width={folderWidth}
                appear={false}
                action="more"
                labelPlacement="bottom-left"
                open={activeFolder === 2}
                onOpenChange={(next) => setActiveFolder(next ? 2 : null)}
                files={FOLDER_RECIPES.experiences.files}
                onFileSelect={(file, idx) =>
                  openModalForId("experiences", file.id, idx)
                }
                menu={[
                  {
                    label: "Hackathon EPITNET 2026",
                    onSelect: () =>
                      openModalForId("experiences", "experience-epitnet-2026"),
                  },
                  {
                    label: "CADEV 2026 · Devconnect",
                    onSelect: () =>
                      openModalForId("experiences", "experience-cadev-devconnect-2026"),
                  },
                ]}
              />
              <span className="hrh-folder-caption">
                <span className="hrh-folder-dot" aria-hidden="true" />
                03 · Hackathons, concours &amp; projets d'équipe
              </span>
            </div>

          </div>
        </div>

        <div ref={footRef} className="hrh-foot">
          <p className="hrh-bio hrh-fade">{bio}</p>
          <span className="hrh-hint hrh-fade">{scrollHint}</span>
        </div>
      </div>

      {/* Archival Detail Preview Modal when selecting any sheet inside a folder */}
      {modalState && activeItem && (
        <div
          ref={modalRef}
          className="hrh-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hrh-modal-title"
          tabIndex={-1}
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalState(null);
          }}
        >
          <div className="hrh-modal-card">
            <div className="hrh-modal-top">
              <span className="hrh-modal-cat">
                {activeItem.categoryLabel} · {modalState.index + 1}/
                {activeList.length}
              </span>
              <button
                type="button"
                className="hrh-modal-close"
                onClick={() => setModalState(null)}
              >
                Fermer ✕
              </button>
            </div>

            <h2 id="hrh-modal-title" className="hrh-modal-title">
              {activeItem.title}
            </h2>
            <p className="hrh-modal-sub">{activeItem.subtitle}</p>
            <p className="hrh-modal-meta">{activeItem.meta}</p>

            {(activeItem.videoUrl || activeItem.image) && (
              <div className="hrh-modal-media">
                {activeItem.videoUrl ? (
                  <video
                    src={activeItem.videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                ) : (
                  <img src={activeItem.image} alt={activeItem.title} />
                )}
              </div>
            )}

            <p className="hrh-modal-desc">{activeItem.description}</p>

            <div className="hrh-modal-specs">
              {activeItem.highlights.map((row) => (
                <div key={row.label} className="hrh-modal-spec">
                  <span className="hrh-modal-spec-k">{row.label}</span>
                  <span className="hrh-modal-spec-v">{row.value}</span>
                </div>
              ))}
            </div>

            <div className="hrh-modal-foot">
              <div className="hrh-modal-nav">
                <button
                  type="button"
                  className="hrh-modal-btn"
                  onClick={() =>
                    setModalState((prev) =>
                      prev
                        ? {
                            ...prev,
                            index:
                              (prev.index - 1 + activeList.length) %
                              activeList.length,
                          }
                        : null
                    )
                  }
                >
                  ← Précédent
                </button>
                <button
                  type="button"
                  className="hrh-modal-btn"
                  onClick={() =>
                    setModalState((prev) =>
                      prev
                        ? {
                            ...prev,
                            index: (prev.index + 1) % activeList.length,
                          }
                        : null
                    )
                  }
                >
                  Suivant →
                </button>
              </div>

              {activeItem.href && (
                <a
                  href={activeItem.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hrh-modal-btn hrh-modal-btn--primary"
                >
                  {activeItem.hrefLabel || "Ouvrir"} ↗
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
