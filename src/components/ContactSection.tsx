import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../data/socials';
import { SocialBrandIcon } from './SocialBrandIcon';

export const ContactSection: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback if clipboard permission is blocked
      setCopied(false);
    }
  };

  return (
    <section
      id="contact-section"
      className="g-contact"
      aria-label="Contact et réseaux sociaux de Kenneth KPANOU"
    >
      <div className="g-contact-inner">
        <div className="g-contact-top">
          <div className="g-contact-heading">
            <div className="g-contact-kicker">PRISE DE CONTACT · COTONOU &amp; REMOTE</div>
            <h2>TRAVAILLONS ENSEMBLE</h2>
            <p>
              Un projet web, une architecture produit ou une collaboration studio ?
              Choisissez directement votre canal préféré ci-dessous pour me joindre en un clic.
            </p>
          </div>

          <div className="g-contact-actions">
            <button
              type="button"
              className="g-contact-copy"
              onClick={handleCopyEmail}
              aria-label="Copier l'adresse email"
            >
              {copied ? <Check size={15} strokeWidth={2} /> : <Copy size={15} strokeWidth={1.7} />}
              <span>{copied ? 'EMAIL COPIÉ' : CONTACT_EMAIL}</span>
            </button>

            <div className="g-contact-jumps">
              <button
                type="button"
                onClick={() => {
                  const nav = (window as unknown as { __PORTFOLIO_NAV__?: { toGallery: () => void } })
                    .__PORTFOLIO_NAV__;
                  nav?.toGallery();
                }}
              >
                ↑ Projets
              </button>
              <button
                type="button"
                onClick={() => {
                  const nav = (window as unknown as { __PORTFOLIO_NAV__?: { toHero: () => void } })
                    .__PORTFOLIO_NAV__;
                  nav?.toHero();
                }}
              >
                ↑ Studio
              </button>
            </div>
          </div>
        </div>

        <div className="g-social-grid">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              className="g-social-card"
              aria-label={`${item.name} — ${item.handle}`}
            >
              <div className="g-social-card-head">
                <span className="g-social-logo-wrap">
                  <SocialBrandIcon id={item.id} size={28} />
                </span>
                <ArrowUpRight size={16} strokeWidth={1.7} className="g-social-arrow" />
              </div>

              <div className="g-social-card-body">
                <div className="g-social-name">{item.name}</div>
                <div className="g-social-handle">{item.handle}</div>
                <div className="g-social-desc">{item.description}</div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
