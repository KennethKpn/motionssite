import React from 'react';
import { Realization } from '../data/realizations';

interface ProjectListOverlayProps {
  open: boolean;
  projects: Realization[];
  posterUrls: Record<string, string>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProject: (project: Realization, sourceRect: DOMRect) => void;
  onBackToGallery: () => void;
}

export const ProjectListOverlay: React.FC<ProjectListOverlayProps> = ({
  open,
  projects,
  posterUrls,
  searchQuery,
  onSearchChange,
  onSelectProject,
  onBackToGallery,
}) => {
  const q = searchQuery.trim().toLowerCase();
  const filtered = q
    ? projects.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.stackLabel.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q)
      )
    : projects;

  return (
    <section
      id="gallery-list"
      className={`g-list ${open ? 'is-open' : ''}`}
      aria-label="Catalogue complet des réalisations"
      aria-hidden={!open}
    >
      <div className="g-list-inner">
        <div className="g-list-header">
          <div>
            <div className="g-list-kicker">ARCHIVE · PORTRAIT &amp; PRODUITS</div>
            <h2>RÉALISATIONS — TOUS LES PROJETS</h2>
          </div>

          <div className="g-list-actions">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filtrer par nom, stack, rôle…"
              aria-label="Filtrer les réalisations"
              className="g-list-search"
            />
            <button
              type="button"
              onClick={onBackToGallery}
              className="g-list-back"
            >
              RETOUR AUX PROJETS
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="g-list-empty">
            <p>Aucune réalisation ne correspond à « {searchQuery} ».</p>
            <button type="button" onClick={() => onSearchChange('')}>
              Réinitialiser le filtre
            </button>
          </div>
        ) : (
          <div className="g-list-grid">
            {filtered.map((project) => (
              <article key={project.id} className="g-list-card">
                <button
                  type="button"
                  className="g-list-card-btn"
                  onClick={(e) => {
                    const imgBox = e.currentTarget.querySelector('.g-list-card-art');
                    const rect = imgBox
                      ? imgBox.getBoundingClientRect()
                      : e.currentTarget.getBoundingClientRect();
                    onSelectProject(project, rect);
                  }}
                >
                  <div className="g-list-card-art">
                    <img
                      src={posterUrls[project.slug] || ''}
                      alt={`${project.title} — ${project.role}`}
                    />
                  </div>
                  <div className="g-list-card-meta">
                    <div className="g-list-card-title">{project.title}</div>
                    <div className="g-list-card-role">{project.role}</div>
                    <div className="g-list-card-year">
                      {project.year} · {project.stackLabel}
                    </div>
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
