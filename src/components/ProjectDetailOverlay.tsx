import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bookmark, Box, ExternalLink, Film, Image as ImageIcon, Plus } from 'lucide-react';
import { Realization } from '../data/realizations';

interface ProjectDetailOverlayProps {
  project: Realization | null;
  allProjects: Realization[];
  posterUrls: Record<string, string>;
  flyerSourceRect: DOMRect | null;
  isSaved: boolean;
  onAddSelection: (
    project: Realization,
    focus: string,
    scope: string,
    delivery: string,
    qty: number
  ) => void;
  onOpenRelated: (project: Realization, sourceRect: DOMRect) => void;
  onClose: () => void;
}

export const ProjectDetailOverlay: React.FC<ProjectDetailOverlayProps> = ({
  project,
  allProjects,
  posterUrls,
  flyerSourceRect,
  isSaved,
  onAddSelection,
  onOpenRelated,
  onClose,
}) => {
  const pageRef = useRef<HTMLElement | null>(null);
  const artTargetRef = useRef<HTMLDivElement | null>(null);
  const flyerRef = useRef<HTMLDivElement | null>(null);

  const [selectedFocus, setSelectedFocus] = useState(0);
  const [selectedScope, setSelectedScope] = useState(0);
  const [selectedDelivery, setSelectedDelivery] = useState(0);
  const [frameStyle, setFrameStyle] = useState<'plain' | 'oak' | 'ink'>('oak');
  const [priorityQty, setPriorityQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<number | null>(0);
  const [mediaMode, setMediaMode] = useState<'video' | 'poster'>('video');
  const [artLanded, setArtLanded] = useState(false);
  const [detailsReady, setDetailsReady] = useState(false);

  useEffect(() => {
    if (!project) return;
    setSelectedFocus(0);
    setSelectedScope(0);
    setSelectedDelivery(0);
    setFrameStyle('oak');
    setPriorityQty(1);
    setOpenAccordion(0);
    setMediaMode(project.videoUrl ? 'video' : 'poster');

    if (pageRef.current) {
      pageRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (rm || !flyerSourceRect) {
      setArtLanded(true);
      setDetailsReady(true);
      return;
    }

    setArtLanded(false);
    setDetailsReady(false);

    let anim: Animation | null = null;
    const rafId = requestAnimationFrame(() => {
      const target = artTargetRef.current;
      const flyer = flyerRef.current;
      if (!target || !flyer) {
        setArtLanded(true);
        setDetailsReady(true);
        return;
      }

      const endRect = target.getBoundingClientRect();
      const dx = endRect.left - flyerSourceRect.left;
      const dy = endRect.top - flyerSourceRect.top;
      const sx = endRect.width / Math.max(1, flyerSourceRect.width);
      const sy = endRect.height / Math.max(1, flyerSourceRect.height);

      flyer.style.left = `${flyerSourceRect.left}px`;
      flyer.style.top = `${flyerSourceRect.top}px`;
      flyer.style.width = `${flyerSourceRect.width}px`;
      flyer.style.height = `${flyerSourceRect.height}px`;
      flyer.style.opacity = '1';

      anim = flyer.animate(
        [
          { transform: 'translate(0px, 0px) scale(1, 1)' },
          { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
        ],
        {
          duration: 300,
          easing: 'cubic-bezier(.25,.75,.25,1)',
          fill: 'forwards',
        }
      );

      anim.finished
        .then(() => {
          setArtLanded(true);
          if (flyer) flyer.style.opacity = '0';
        })
        .catch(() => {
          setArtLanded(true);
        });
    });

    const detailsTimer = window.setTimeout(() => {
      setDetailsReady(true);
    }, 320);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(detailsTimer);
      if (anim) anim.cancel();
    };
  }, [project, flyerSourceRect]);

  useEffect(() => {
    if (!project) return;

    const dialog = pageRef.current;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const getFocusableElements = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(focusableSelector) ?? []
      ).filter(
        (element) =>
          element.getClientRects().length > 0 &&
          !element.closest('[aria-hidden="true"]')
      );

    const focusFrame = window.requestAnimationFrame(() => {
      const first = getFocusableElements()[0];
      (first ?? dialog)?.focus();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key !== 'Tab') return;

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

    window.addEventListener('keydown', onKey);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('keydown', onKey);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [project, onClose]);

  if (!project) return null;

  const related = [1, 2, 3, 4].map(
    (offset) => allProjects[(project.id + offset) % allProjects.length]
  );

  const frameClass =
    frameStyle === 'oak'
      ? 'is-frame-oak'
      : frameStyle === 'ink'
        ? 'is-frame-ink'
        : 'is-frame-plain';

  return (
    <>
      <div
        ref={flyerRef}
        className="g-flyer"
        aria-hidden="true"
        style={{ opacity: 0 }}
      >
        <img src={posterUrls[project.slug] || ''} alt="" />
      </div>

      <section
        id="gallery-page"
        ref={pageRef}
        className="g-page is-open"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gallery-page-title"
        tabIndex={-1}
      >
        <div className="g-page-top-bar">
          <button
            type="button"
            className="g-page-back"
            onClick={onClose}
          >
            <ArrowLeft size={16} strokeWidth={1.8} />
            <span>Retour aux projets</span>
          </button>
          <span className="g-page-breadcrumb">
            RÉALISATION N° {project.indexLabel} · {project.year}
          </span>
        </div>

        <div className="g-page-grid">
          <div className="g-page-left">
            <div className="g-page-sticky">
              <div
                ref={artTargetRef}
                className={`g-page-artwork ${frameClass} ${artLanded ? 'is-landed' : ''}`}
              >
                {project.videoUrl && mediaMode === 'video' ? (
                  <div className="g-page-video-wrap">
                    <video
                      src={project.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      controls
                      aria-label={`Démo vidéo réelle de ${project.title}`}
                    />
                  </div>
                ) : (
                  <img
                    src={posterUrls[project.slug] || ''}
                    alt={`${project.title} — ${project.role}`}
                  />
                )}
              </div>

              <div className={`g-page-meta-row ${detailsReady ? 'is-visible' : ''}`}>
                <span>
                  {project.indexLabel} / {String(allProjects.length).padStart(2, '0')}
                </span>
                {project.videoUrl ? (
                  <div className="g-media-switch" role="group" aria-label="Mode d'aperçu">
                    <button
                      type="button"
                      className={mediaMode === 'video' ? 'is-active' : ''}
                      onClick={() => setMediaMode('video')}
                    >
                      <Film size={14} strokeWidth={1.7} />
                      <span>Démo Live</span>
                    </button>
                    <button
                      type="button"
                      className={mediaMode === 'poster' ? 'is-active' : ''}
                      onClick={() => setMediaMode('poster')}
                    >
                      <ImageIcon size={14} strokeWidth={1.7} />
                      <span>Affiche</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="g-room-btn"
                    onClick={onClose}
                  >
                    <Box size={15} strokeWidth={1.6} />
                    <span>Voir dans l’espace 3D</span>
                  </button>
                )}
                <button
                  type="button"
                  className={`g-bookmark-btn ${isSaved ? 'is-saved' : ''}`}
                  onClick={() =>
                    onAddSelection(
                      project,
                      project.focusOptions[selectedFocus],
                      project.scopeOptions[selectedScope],
                      project.deliveryOptions[selectedDelivery],
                      priorityQty
                    )
                  }
                  aria-label="Enregistrer dans la sélection"
                >
                  <Bookmark size={16} strokeWidth={1.7} fill={isSaved ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>
          </div>

          <div className={`g-page-right ${detailsReady ? 'is-visible' : ''}`}>
            <h1 id="gallery-page-title">{project.title}</h1>
            <div className="g-page-artist">{project.role}</div>
            <p className="g-page-desc">{project.description}</p>

            <div
              className="g-page-metric"
              aria-label={`Focus technique : ${project.focusTag} — ${project.focusLabel}`}
            >
              <strong>{project.focusTag}</strong>
              <span>{project.focusLabel}</span>
            </div>
            <div className="g-page-tax">
              Stack principale : {project.stackLabel} · Réalisé par Kenneth KPANOU ({project.year}).
            </div>

            <div className="g-opt-groups">
              <div className="g-opt-group">
                <div className="g-opt-label">
                  <span>AXE TECHNIQUE</span>
                  <em>{project.focusOptions[selectedFocus]}</em>
                </div>
                <div className="g-chip-row">
                  {project.focusOptions.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      className={`g-chip ${selectedFocus === idx ? 'is-selected' : ''}`}
                      onClick={() => setSelectedFocus(idx)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="g-opt-group">
                <div className="g-opt-label">
                  <span>PÉRIMÈTRE</span>
                  <em>{project.scopeOptions[selectedScope]}</em>
                </div>
                <div className="g-chip-row">
                  {project.scopeOptions.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      className={`g-chip ${selectedScope === idx ? 'is-selected' : ''}`}
                      onClick={() => setSelectedScope(idx)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="g-opt-group">
                <div className="g-opt-label">
                  <span>LIVRABLE</span>
                  <em>{project.deliveryOptions[selectedDelivery]}</em>
                </div>
                <div className="g-chip-row">
                  {project.deliveryOptions.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      className={`g-chip ${selectedDelivery === idx ? 'is-selected' : ''}`}
                      onClick={() => setSelectedDelivery(idx)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="g-opt-group">
                <div className="g-opt-label">
                  <span>PRÉSENTATION</span>
                  <em>
                    {frameStyle === 'plain'
                      ? 'Planche brute'
                      : frameStyle === 'oak'
                        ? 'Cadre Chêne Doré'
                        : 'Cadre Encre Sombre'}
                  </em>
                </div>
                <div className="g-frame-thumbs">
                  {(
                    [
                      { id: 'plain', label: 'Brut' },
                      { id: 'oak', label: 'Chêne' },
                      { id: 'ink', label: 'Encre' },
                    ] as const
                  ).map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      className={`g-frame-thumb ${frameStyle === fr.id ? 'is-selected' : ''}`}
                      onClick={() => setFrameStyle(fr.id)}
                    >
                      <span className={`g-frame-mini is-${fr.id}`}>
                        <img src={posterUrls[project.slug] || ''} alt="" />
                      </span>
                      <span className="g-frame-name">{fr.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="g-buy-row">
              <div className="g-qty-stepper is-large" aria-label="Niveau de priorité">
                <button
                  type="button"
                  onClick={() => setPriorityQty((q) => Math.max(1, q - 1))}
                  aria-label="Diminuer la priorité"
                >
                  −
                </button>
                <span>{priorityQty}</span>
                <button
                  type="button"
                  onClick={() => setPriorityQty((q) => Math.min(9, q + 1))}
                  aria-label="Augmenter la priorité"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="g-add-btn"
                onClick={() =>
                  onAddSelection(
                    project,
                    project.focusOptions[selectedFocus],
                    project.scopeOptions[selectedScope],
                    project.deliveryOptions[selectedDelivery],
                    priorityQty
                  )
                }
              >
                AJOUTER À MA SÉLECTION
              </button>
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="g-ext-link"
                aria-label={`Code ou profil GitHub pour ${project.title}`}
              >
                <ExternalLink size={17} strokeWidth={1.7} />
              </a>
            </div>

            <div className="g-accordions">
              {project.accordions.map((acc, idx) => {
                const isOpen = openAccordion === idx;
                return (
                  <div key={acc.title} className={`g-acc-row ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="g-acc-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenAccordion(isOpen ? null : idx)}
                    >
                      <span>{acc.title}</span>
                      <Plus size={16} strokeWidth={1.6} className="g-acc-plus" />
                    </button>
                    <div className="g-acc-body">
                      <div>
                        <p>{acc.content}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className={`g-collection-band ${detailsReady ? 'is-visible' : ''}`}>
          <div className="g-collection-inner">
            <h3>CONTINUER LA VISITE</h3>
            <div className="g-collection-row">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="g-rel-card"
                  onClick={(e) => {
                    const art = e.currentTarget.querySelector('.g-rel-art');
                    const rect = art
                      ? art.getBoundingClientRect()
                      : e.currentTarget.getBoundingClientRect();
                    onOpenRelated(item, rect);
                  }}
                >
                  <div className="g-rel-art">
                    <img src={posterUrls[item.slug] || ''} alt={item.title} />
                  </div>
                  <div className="g-rel-title">{item.title}</div>
                  <div className="g-rel-role">{item.role}</div>
                  <div className="g-rel-stack">
                    {item.year} · {item.stackLabel}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
