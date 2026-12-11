import React, { useEffect } from 'react';
import { Trash2, X, ArrowRight } from 'lucide-react';
import { Realization } from '../data/realizations';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../data/socials';
import { SocialBrandIcon } from './SocialBrandIcon';

export interface SavedSelectionItem {
  key: string;
  project: Realization;
  focus: string;
  scope: string;
  delivery: string;
  priorityCount: number;
  addedAt: number;
}

interface SelectionDrawerProps {
  open: boolean;
  items: SavedSelectionItem[];
  posterUrls: Record<string, string>;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onOpenProject: (project: Realization) => void;
}

export const SelectionDrawer: React.FC<SelectionDrawerProps> = ({
  open,
  items,
  posterUrls,
  onClose,
  onUpdateQty,
  onRemove,
  onOpenProject,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const totalRefs = items.reduce((acc, item) => acc + item.priorityCount, 0);

  return (
    <>
      <div
        className={`g-drawer-backdrop ${open ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside
        className={`g-drawer ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Votre sélection de réalisations"
        aria-hidden={!open}
      >
        <div className="g-drawer-head">
          <h2>VOTRE SÉLECTION</h2>
          <button
            type="button"
            className="g-drawer-close"
            onClick={onClose}
            aria-label="Fermer la sélection"
          >
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        <div className="g-drawer-body">
          {items.length === 0 ? (
            <div className="g-drawer-empty">
              <p>AUCUN PROJET SÉLECTIONNÉ</p>
              <span>
                Explorez une réalisation dans la grille pour l’ajouter à votre dossier.
              </span>
            </div>
          ) : (
            <ul className="g-drawer-list">
              {items.map((item) => (
                <li key={item.key} className="g-drawer-item">
                  <button
                    type="button"
                    className="g-drawer-thumb"
                    onClick={() => {
                      onClose();
                      onOpenProject(item.project);
                    }}
                    aria-label={`Ouvrir ${item.project.title}`}
                  >
                    <img
                      src={posterUrls[item.project.slug] || ''}
                      alt={item.project.title}
                    />
                  </button>
                  <div className="g-drawer-meta">
                    <div className="g-drawer-title">{item.project.title}</div>
                    <div className="g-drawer-role">{item.project.role}</div>
                    <div className="g-drawer-spec">
                      {item.focus} · {item.delivery}
                    </div>
                    <div className="g-drawer-controls">
                      <div className="g-qty-stepper" aria-label="Priorité du projet">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="Diminuer"
                        >
                          −
                        </button>
                        <span>{item.priorityCount}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="Augmenter"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="g-drawer-trash"
                        onClick={() => onRemove(item.key)}
                        aria-label={`Retirer ${item.project.title}`}
                      >
                        <Trash2 size={15} strokeWidth={1.6} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="g-drawer-foot">
          <div className="g-drawer-subtotal">
            <span>Références retenues</span>
            <strong>{totalRefs}</strong>
          </div>
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
              `Prise de contact — Sélection portfolio (${items
                .map((i) => i.project.title)
                .join(', ') || 'Projet'})`
            )}`}
            className="g-drawer-cta"
          >
            <span>DISCUTER DE CES PROJETS</span>
            <ArrowRight size={17} strokeWidth={1.8} />
          </a>

          <div className="g-drawer-socials" aria-label="Réseaux et contact direct">
            <span className="g-drawer-socials-label">CONTACTEZ-MOI DIRECTEMENT</span>
            <div className="g-drawer-socials-row">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target={s.external ? '_blank' : undefined}
                  rel={s.external ? 'noopener noreferrer' : undefined}
                  className="g-drawer-social-btn"
                  title={`${s.name} — ${s.handle}`}
                  aria-label={`${s.name} (${s.handle})`}
                >
                  <SocialBrandIcon id={s.id} size={20} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
