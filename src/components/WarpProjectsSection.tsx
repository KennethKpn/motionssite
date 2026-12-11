import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FolderOpen } from "lucide-react";
import { REALIZATIONS, Realization } from "../data/realizations";
import {
  getProjectPosterDataUrl,
  getProjectWarpCardDataUrl,
} from "../utils/galleryTextures";
import { WarpGrid, WarpItem } from "./ui/warp-grid";
import { ProjectDetailOverlay } from "./ProjectDetailOverlay";
import { ProjectListOverlay } from "./ProjectListOverlay";
import { SavedSelectionItem, SelectionDrawer } from "./SelectionDrawer";

function Rise({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        animation: `rh-rise 1.1s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s both`,
      }}
    >
      <style>{`@keyframes rh-rise { from { opacity: 0; transform: translateY(28px); } } @media (prefers-reduced-motion: reduce) { @keyframes rh-rise { from { opacity: 0; } } }`}</style>
      {children}
    </div>
  );
}

export const WarpProjectsSection: React.FC = () => {
  const [detailProject, setDetailProject] = useState<Realization | null>(null);
  const [flyerSourceRect, setFlyerSourceRect] = useState<DOMRect | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [savedItems, setSavedItems] = useState<SavedSelectionItem[]>([]);

  // Initial synchronous data URLs so the grid has zero empty image frames on first paint
  const initialPosterUrls = useMemo(() => {
    const map: Record<string, string> = {};
    if (typeof document !== "undefined") {
      for (const item of REALIZATIONS) {
        map[item.slug] = getProjectPosterDataUrl(item);
      }
    }
    return map;
  }, []);

  const initialWarpUrls = useMemo(() => {
    const map: Record<string, string> = {};
    if (typeof document !== "undefined") {
      for (const item of REALIZATIONS) {
        map[item.slug] = getProjectWarpCardDataUrl(item);
      }
    }
    return map;
  }, []);

  const [posterUrls, setPosterUrls] =
    useState<Record<string, string>>(initialPosterUrls);
  const [warpUrls, setWarpUrls] =
    useState<Record<string, string>>(initialWarpUrls);

  // Batch-capture authentic preview frames from video recordings (Marsal, OrcaDeco, DevConnect)
  useEffect(() => {
    let cancelled = false;
    const videoProjects = REALIZATIONS.filter((p) => Boolean(p.videoUrl));
    if (videoProjects.length === 0) return;

    const videos: HTMLVideoElement[] = [];

    const captureOne = (project: Realization) =>
      new Promise<{ slug: string; poster: string; warp: string } | null>(
        (resolve) => {
          const vid = document.createElement("video");
          vid.muted = true;
          vid.playsInline = true;
          vid.preload = "auto";
          vid.crossOrigin = "anonymous";
          vid.src = project.videoUrl!;
          videos.push(vid);

          let done = false;
          const finish = (val: { slug: string; poster: string; warp: string } | null) => {
            if (done) return;
            done = true;
            resolve(val);
          };

          const timer = window.setTimeout(() => finish(null), 9000);

          const snapshot = () => {
            if (cancelled) {
              window.clearTimeout(timer);
              finish(null);
              return;
            }
            if (vid.readyState >= 2 && vid.videoWidth > 0) {
              window.clearTimeout(timer);
              requestAnimationFrame(() => {
                if (cancelled) {
                  finish(null);
                  return;
                }
                const poster = getProjectPosterDataUrl(project, vid);
                const warp = getProjectWarpCardDataUrl(project, vid);
                finish({ slug: project.slug, poster, warp });
              });
            }
          };

          vid.addEventListener("loadeddata", snapshot, { once: true });
          vid.addEventListener("canplay", snapshot, { once: true });
          vid.addEventListener("error", () => {
            window.clearTimeout(timer);
            finish(null);
          });
          vid.load();
        },
      );

    Promise.all(videoProjects.map(captureOne)).then((results) => {
      if (cancelled) return;
      const posterUpdates: Record<string, string> = {};
      const warpUpdates: Record<string, string> = {};
      let hasUpdates = false;

      for (const res of results) {
        if (res) {
          hasUpdates = true;
          posterUpdates[res.slug] = res.poster;
          warpUpdates[res.slug] = res.warp;
        }
      }

      if (hasUpdates) {
        setPosterUrls((prev) => ({ ...prev, ...posterUpdates }));
        setWarpUrls((prev) => ({ ...prev, ...warpUpdates }));
      }
    });

    return () => {
      cancelled = true;
      videos.forEach((v) => {
        v.removeAttribute("src");
        v.load();
      });
    };
  }, []);

  // Lock body scroll only while modal overlays or drawer are open
  useEffect(() => {
    const isOverlay = detailProject !== null || listOpen || drawerOpen;
    const prevOverflow = document.body.style.overflow;
    if (isOverlay) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [detailProject, listOpen, drawerOpen]);

  // Global keyboard shortcuts (Cmd/Ctrl+K for full list & Esc to close list)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setDetailProject(null);
        setDrawerOpen(false);
        setListOpen((prev) => !prev);
      } else if (e.key === "Escape" && listOpen && !detailProject && !drawerOpen) {
        setListOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [listOpen, detailProject, drawerOpen]);

  const handleOpenProject = useCallback(
    (project: Realization, sourceRect: DOMRect) => {
      setFlyerSourceRect(sourceRect);
      setDetailProject(project);
    },
    [],
  );

  const handleOpenQuickProject = useCallback((slug: string) => {
    const project = REALIZATIONS.find((p) => p.slug === slug);
    if (!project) return;
    setListOpen(false);
    setFlyerSourceRect(null);
    setDetailProject(project);
  }, []);

  const handleAddSelection = useCallback(
    (
      project: Realization,
      focus: string,
      scope: string,
      delivery: string,
      qty: number,
    ) => {
      const key = `${project.slug}::${focus}::${scope}::${delivery}`;
      setSavedItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, priorityCount: item.priorityCount + qty }
              : item,
          );
        }
        return [
          ...prev,
          {
            key,
            project,
            focus,
            scope,
            delivery,
            priorityCount: qty,
            addedAt: Date.now(),
          },
        ];
      });
      setDetailProject(null);
      setDrawerOpen(true);
    },
    [],
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setSavedItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, priorityCount: item.priorityCount + delta }
            : item,
        )
        .filter((item) => item.priorityCount > 0),
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setSavedItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const warpItems: WarpItem[] = useMemo(
    () =>
      REALIZATIONS.map((project) => ({
        src: warpUrls[project.slug] || "",
        alt: `${project.title} — ${project.role}`,
        title: project.title,
        meta: `${project.category} · ${project.stackLabel} · ${project.year}`,
        onSelect: (rect) => handleOpenProject(project, rect),
      })),
    [warpUrls, handleOpenProject],
  );

  const totalSaved = savedItems.reduce(
    (acc, item) => acc + item.priorityCount,
    0,
  );
  const isOverlayOpen = detailProject !== null || listOpen;

  return (
    <section
      id="gallery-section"
      className={`relative bg-[#eceef5] text-[#101018] ${isOverlayOpen ? "is-overlay" : ""}`}
      aria-label="Réalisations sélectionnées de Kenneth KPANOU"
    >
      {/* Clean 3-zone top bar */}
      <header className="relative z-30 flex items-center justify-between gap-8 border-b border-[#101018]/10 bg-[#eceef5]/90 px-[4vw] py-4 backdrop-blur-md">
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            className="whitespace-nowrap shrink-0 text-[15px] font-semibold tracking-tight text-[#101018] cursor-pointer"
            onClick={() => {
              setDetailProject(null);
              setListOpen(false);
              setDrawerOpen(false);
            }}
          >
            KENNETH KPN
          </button>
          <button
            type="button"
            className="whitespace-nowrap shrink-0 border border-[#101018]/25 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#101018]/80 transition-colors hover:bg-[#101018] hover:text-white cursor-pointer"
            onClick={() => {
              const nav = (
                window as unknown as {
                  __PORTFOLIO_NAV__?: { toHero: () => void };
                }
              ).__PORTFOLIO_NAV__;
              nav?.toHero();
            }}
          >
            ← Studio
          </button>
        </div>

        <nav
          className="hidden md:flex items-center gap-6 text-[14px] font-medium text-[#101018]/70"
          aria-label="Navigation réalisations"
        >
          <button
            type="button"
            onClick={() => {
              setListOpen(false);
              setDetailProject(null);
            }}
            className="whitespace-nowrap shrink-0 text-[#101018] underline decoration-[#101018]/40 underline-offset-4 cursor-pointer"
          >
            Projets
          </button>
          <button
            type="button"
            onClick={() => handleOpenQuickProject("marsal")}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#101018] cursor-pointer"
          >
            Marsal
          </button>
          <button
            type="button"
            onClick={() => handleOpenQuickProject("orcadeco")}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#101018] cursor-pointer"
          >
            OrcaDeco
          </button>
          <button
            type="button"
            onClick={() => handleOpenQuickProject("devconnect")}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#101018] cursor-pointer"
          >
            DevConnect
          </button>
          <a
            href="https://github.com/KennethKpn"
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#101018]"
          >
            GitHub
          </a>
          <button
            type="button"
            onClick={() => {
              const nav = (
                window as unknown as {
                  __PORTFOLIO_NAV__?: { toContact: () => void };
                }
              ).__PORTFOLIO_NAV__;
              if (nav?.toContact) {
                nav.toContact();
              } else {
                document
                  .getElementById("contact-section")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#101018] cursor-pointer"
          >
            Contact
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-[#101018] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#2c2c3a] cursor-pointer"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Ouvrir votre sélection (${totalSaved})`}
          >
            <FolderOpen size={15} strokeWidth={1.8} />
            <span>Sélection ({totalSaved})</span>
          </button>
        </div>
      </header>

      {/* Main WebGL WarpGrid showcase matching prompt architecture */}
      <main
        className="min-h-svh bg-[#eceef5] px-[4vw] pb-[14vh] text-[#101018]"
        style={{ fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
      >
        <header className="flex min-h-[44svh] items-end pt-[11vh] pb-[6vh]">
          <Rise className="flex items-stretch gap-[0.12em] text-[clamp(4.5rem,17vw,16rem)] leading-[0.8] font-medium tracking-[-0.05em]">
            <h1 className="pb-[0.2em]">Projets</h1>
            <div className="flex flex-col justify-between pt-[0.04em] pb-[1.05em] text-[0.2em] leading-none tracking-[-0.02em] tabular-nums">
              <span>{warpItems.length}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="h-[0.9em] w-[0.9em]"
              >
                <path
                  d="M4 4l12 12M16 6v10H6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
            </div>
          </Rise>
        </header>

        <WarpGrid items={warpItems} warp={1} aspect={3 / 2} />

        <div className="relative z-10 mt-[16vh] flex flex-wrap items-end justify-between gap-6 border-t border-[#101018]/12 pt-10">
          <p className="text-[clamp(2.25rem,6vw,5.5rem)] leading-[0.95] font-medium tracking-[-0.04em]">
            Explorer la suite.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setListOpen(true)}
              className="rounded-full border border-[#101018]/25 bg-white px-6 py-3 text-[15px] font-medium text-[#101018] transition-[background-color,transform] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:bg-[#101018]/5 active:scale-[0.97] cursor-pointer"
            >
              Catalogue complet ({REALIZATIONS.length})
            </button>
            <a
              href="https://github.com/KennethKpn?tab=repositories"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#101018] px-6 py-3 text-[15px] font-medium text-white transition-[background-color,transform] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:bg-[#2c2c3a] active:scale-[0.97]"
            >
              Voir tous les projets
            </a>
          </div>
        </div>
      </main>

      {/* Preserved Full Catalogue Search Overlay */}
      <ProjectListOverlay
        open={listOpen}
        projects={REALIZATIONS}
        posterUrls={posterUrls}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectProject={handleOpenProject}
        onBackToGallery={() => setListOpen(false)}
      />

      {/* Preserved Interactive Case Study Detail Overlay */}
      <ProjectDetailOverlay
        project={detailProject}
        allProjects={REALIZATIONS}
        posterUrls={posterUrls}
        flyerSourceRect={flyerSourceRect}
        isSaved={savedItems.some((item) => item.project.id === detailProject?.id)}
        onAddSelection={handleAddSelection}
        onOpenRelated={handleOpenProject}
        onClose={() => setDetailProject(null)}
      />

      {/* Preserved Saved Selection Drawer with direct social channels */}
      <SelectionDrawer
        open={drawerOpen}
        items={savedItems}
        posterUrls={posterUrls}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onOpenProject={(proj) => {
          setDrawerOpen(false);
          setFlyerSourceRect(null);
          setDetailProject(proj);
        }}
      />
    </section>
  );
};
