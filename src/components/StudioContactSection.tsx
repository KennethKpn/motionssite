"use client";

import * as React from "react";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "../data/socials";
import type { PaperPlaneData } from "./ui/paper-plane";
import { SocialBrandIcon } from "./SocialBrandIcon";
import { PaperPlane } from "./ui/paper-plane";
import {
  ASSEMBLY_CSS,
  AgentCursorLayer,
  AssemblyWords,
  DARK_FOREST_AGENTS,
  useSectionAssembly,
} from "../utils/sectionAssembly";

export interface StudioContactSectionProps {
  closing?: string;
  email?: string;
}

export function StudioContactSection({
  closing = "Un projet ambitieux qui mérite une interface d'exception ?",
  email = CONTACT_EMAIL,
}: StudioContactSectionProps) {
  const rootRef = React.useRef<HTMLElement | null>(null);
  const [copied, setCopied] = React.useState(false);

  const contactAssembly = useSectionAssembly(
    rootRef,
    (sec, D) => {
      const q = (s: string) => sec.querySelector(s) as HTMLElement | null;
      const qa = (s: string) =>
        Array.from(sec.querySelectorAll(s)) as HTMLElement[];

      let tEnd = 0;

      // 1. Left label: §05, script, Contact heading, subtitle
      const kicker = q(".sc-kicker");
      if (kicker) {
        tEnd = Math.max(tEnd, D.sweep(kicker, { who: 0, ready: 0.04 }));
      }
      const scriptEl = q(".sc-script");
      if (scriptEl) {
        tEnd = Math.max(tEnd, D.sweep(scriptEl, { who: 2, ready: 0.14 }));
      }
      const labelH2 = q(".sc-label h2");
      if (labelH2) {
        tEnd = Math.max(tEnd, D.sweep(labelH2, { who: 0, ready: 0.22 }));
      }
      const labelSub = q(".sc-label p");
      if (labelSub) {
        tEnd = Math.max(tEnd, D.sweep(labelSub, { who: 2, ready: 0.34 }));
      }

      // 2. Social tickets grabbed & pasted (⌘V) into the vertical stack
      const ticketSlots = qa(".sc-social-slot");
      const offsets = [
        { x: -0.45, y: 0.25 },
        { x: -0.35, y: -0.45 },
        { x: 0.4, y: 0.35 },
        { x: -0.4, y: 0.5 },
      ];
      ticketSlots.forEach((slot, idx) => {
        const done = D.paste(slot, offsets[idx % offsets.length], {
          who: (idx + 1) % 4,
          ready: 0.36 + idx * 0.18,
        });
        tEnd = Math.max(tEnd, done);
      });

      // 3. Scout types the large Anton closing headline word-by-word with I-beam
      const closingWords = qa(".sc-closing .ab-w");
      const closingDone = closingWords.length
        ? D.write(closingWords, { who: 0, ready: 0.28 })
        : 0.7;
      tEnd = Math.max(tEnd, closingDone);

      // 4. Weaver/Pilot marquees the PaperPlane 3D letter form with live W × H frame
      const formPanel = q(".sc-ct-form-marquee");
      if (formPanel) {
        const formDone = D.marquee(formPanel, { who: 1, ready: 0.45 });
        tEnd = Math.max(tEnd, formDone);
      }

      // 5. Email link & copy button pasted (⌘V) + helper note swept
      const actionsBox = q(".sc-ct-actions-slot");
      if (actionsBox) {
        tEnd = Math.max(
          tEnd,
          D.paste(
            actionsBox,
            { x: -0.22, y: 0.6 },
            { who: 3, ready: Math.max(0.85, closingDone - 0.15) }
          )
        );
      }
      const noteEl = q(".sc-ct-note");
      if (noteEl) {
        tEnd = Math.max(
          tEnd,
          D.sweep(noteEl, { who: 0, ready: Math.max(1.05, closingDone + 0.08) })
        );
      }

      return tEnd;
    },
    []
  );

  const handlePaperPlaneSubmit = React.useCallback(
    async (data: PaperPlaneData) => {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!response.ok) {
        throw new Error(
          result?.error ||
            "Le service de contact est momentanément indisponible. Utilisez l'adresse e-mail affichée sur la page."
        );
      }
    },
    []
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
      return;
    } catch {
      // Fallback for sandboxed iframes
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
    <section
      id="contact-section"
      ref={rootRef}
      className="sc-root ab-stage"
      aria-labelledby="sc-ct-h"
    >
      <style>{CSS}</style>
      <div className="sc-cols" data-ab="">
        <div className="sc-ct-left">
          <header className="sc-label">
            <div className="sc-kicker-row">
              <span className="sc-kicker">&sect;05</span>
              <div className="ab-ctrl" style={{ color: "var(--mint)" }}>
                <button
                  type="button"
                  className="ab-ctrl-btn"
                  onClick={contactAssembly.replayOrSkip}
                >
                  {contactAssembly.phase === "intro" ? "Passer" : "↻ Revoir"}
                </button>
              </div>
            </div>
            <span className="sc-script">Parlons-en</span>
            <h2>Contact</h2>
            <p>
              Disponible pour des collaborations, missions freelance et refontes
              produit. Réponse sous 24 h.
            </p>
          </header>

          <div className="sc-socials">
            {SOCIAL_LINKS.map((item) => (
              <div key={item.id} className="sc-social-slot">
                <div className="ab-sel">
                  <a
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    className="sc-social-ticket"
                  >
                    <span className="sc-social-ico">
                      <SocialBrandIcon id={item.id} size={20} />
                    </span>
                    <span className="sc-social-text">
                      <strong>{item.name}</strong>
                      <span>{item.handle}</span>
                    </span>
                  </a>
                  <b className="ab-tag" aria-hidden="true">
                    {item.id + ".card"}
                  </b>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sc-ct">
          <div className="sc-ct-split">
            <div className="sc-ct-intro">
              <p id="sc-ct-h" className="sc-closing">
                <AssemblyWords text={closing} />
              </p>
              <div className="sc-ct-actions-slot">
                <div className="ab-sel">
                  <div className="sc-ct-actions">
                    <a className="sc-mail" href={"mailto:" + email}>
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
                      className="sc-copy-btn"
                      onClick={handleCopyEmail}
                    >
                      {copied ? "Email copié ✓" : "Copier l'email"}
                    </button>
                  </div>
                  <b className="ab-tag" aria-hidden="true">
                    contact.mailto
                  </b>
                </div>
              </div>
              <p className="sc-ct-note">
                Votre message est transmis directement depuis ce formulaire.
                Votre adresse e-mail sera utilisée uniquement pour vous répondre.
              </p>
            </div>

            <div className="sc-ct-form">
              <div className="sc-ct-form-marquee">
                <div className="ab-sel">
                  <PaperPlane
                    to="Kenneth"
                    accent="#b4462f"
                    watermark={false}
                    onSubmit={handlePaperPlaneSubmit}
                    sentTitle="Message transmis"
                    sentMessage="Merci pour votre message. Il a bien été transmis ; Kenneth pourra vous répondre à l'adresse indiquée."
                  />
                  <b className="ab-tag" aria-hidden="true">
                    avion-papier.form
                  </b>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <AgentCursorLayer agents={DARK_FOREST_AGENTS} />
    </section>
  );
}

const DISPLAY = "'Anton', sans-serif";
const BODY = "'Inter Tight', sans-serif";
const SCRIPT = "'Caveat Brush', cursive";
const EASE = "cubic-bezier(.2,.7,.2,1)";

const CSS =
  ASSEMBLY_CSS +
  "\n" +
  ".sc-root{--bg:#0b2f20;--green-800:#11402c;--green-700:#1a5a40;--paper:#f4f1ea;--ink-dark:#0d0f0e;--ink-muted:rgba(244,241,234,0.78);--mint:#cfeee0;--mint-mid:#9ed8bd;--g:clamp(18px,2.5vw,38px);--gap:clamp(22px,4vw,68px);--ab-sel-c:#52b287;--ab-tag-bg:#cfeee0;--ab-tag-fg:#0b2f20;" +
  "position:relative;width:100%;padding:clamp(76px,10vh,124px) var(--g) clamp(84px,11vh,136px);background:radial-gradient(ellipse 75% 42% at 50% 8%,rgba(26,90,64,0.52) 0%,rgba(17,64,44,0.94) 54%,#0b2f20 100%);background-color:#0b2f20;color:var(--paper);font-family:" +
  BODY +
  ";-webkit-font-smoothing:antialiased;border-top:1.5px dotted rgba(207,238,224,0.28);overflow-x:clip}" +
  ".sc-root *,.sc-root *::before,.sc-root *::after{box-sizing:border-box}" +
  ".sc-root :where(a,button){color:inherit;font:inherit;text-decoration:none;background:none;border:0;padding:0;margin:0;cursor:pointer}" +
  ".sc-root :where(h2,p){margin:0;padding:0;font:inherit}" +
  ".sc-root :where(a,button):focus-visible{outline:2px solid var(--mint);outline-offset:3px}" +
  ".sc-cols{display:grid;grid-template-columns:minmax(0,30fr) minmax(0,70fr);column-gap:var(--gap)}" +
  ".sc-ct-left{grid-column:1;display:flex;flex-direction:column;gap:clamp(22px,3vh,34px);align-items:stretch;min-width:0}" +
  ".sc-label{display:flex;flex-direction:column;gap:8px;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;align-self:start;color:var(--mint);width:100%}" +
  ".sc-kicker-row{display:flex;align-items:center;justify-content:space-between;gap:14px;width:100%}" +
  ".sc-script{font-family:" +
  SCRIPT +
  ";font-size:24px;line-height:1;text-transform:none;letter-spacing:0;color:var(--mint);transform:rotate(-2deg);transform-origin:left center;margin-top:4px}" +
  ".sc-label h2{font-family:" +
  DISPLAY +
  ";font-weight:400;font-size:clamp(34px,3.2vw,48px);letter-spacing:-.015em;text-transform:uppercase;line-height:.96;color:var(--paper)}" +
  ".sc-label p{max-width:30ch;color:var(--ink-muted);text-transform:none;letter-spacing:0;font-size:14.5px;line-height:1.55;margin-top:6px}" +
  ".sc-socials{display:flex;flex-direction:column;gap:10px;width:100%;max-width:340px}" +
  ".sc-social-slot{width:100%}" +
  ".sc-social-ticket{position:relative;display:flex;align-items:center;gap:12px;padding:11px 14px;background:var(--paper);color:var(--ink-dark);border-radius:3px;box-shadow:0 12px 28px rgba(0,0,0,.22);transition:transform .22s " +
  EASE +
  ",box-shadow .22s ease}" +
  ".sc-social-ticket::before{content:'';position:absolute;top:6px;right:6px;width:5px;height:5px;border-radius:50%;background:var(--green-800)}" +
  ".sc-social-ico{width:36px;height:36px;flex-shrink:0;background:#faf8f3;border:1px solid rgba(13,15,14,0.14);border-radius:2px;display:grid;place-items:center}" +
  ".sc-social-text{min-width:0;display:flex;flex-direction:column;gap:1px}" +
  ".sc-social-text strong{font-family:" +
  DISPLAY +
  ";font-weight:400;font-size:15px;line-height:1.05;text-transform:uppercase;color:var(--ink-dark)}" +
  ".sc-social-text span{font-size:12px;font-weight:600;color:var(--green-700);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
  ".sc-ct{grid-column:2;display:flex;flex-direction:column;justify-content:center;min-width:0}" +
  ".sc-ct-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,420px);gap:clamp(28px,3.6vw,56px);align-items:center}" +
  ".sc-ct-intro{display:flex;flex-direction:column;gap:clamp(18px,2.8vh,28px);min-width:0}" +
  ".sc-closing{font-family:" +
  DISPLAY +
  ";font-weight:400;font-size:clamp(34px,3.8vw,62px);line-height:.95;letter-spacing:-.015em;text-transform:uppercase;max-width:13ch;color:var(--paper)}" +
  ".sc-ct-actions-slot{align-self:flex-start;max-width:100%}" +
  ".sc-ct-actions{display:flex;flex-wrap:wrap;align-items:center;gap:14px 18px}" +
  ".sc-mail{display:inline-flex;align-items:center;gap:10px;font-family:" +
  BODY +
  ";font-weight:600;font-size:clamp(16px,1.45vw,21px);letter-spacing:-.01em;color:var(--mint);border-bottom:1.5px solid var(--mint-mid);padding-bottom:4px;overflow-wrap:anywhere}" +
  ".sc-mail svg{width:.8em;height:.8em;flex:none;transition:transform .3s " +
  EASE +
  "}" +
  ".sc-copy-btn{height:38px;padding:0 18px;background:var(--paper);color:var(--ink-dark);font-family:" +
  BODY +
  ";font-weight:700;font-size:12.5px;letter-spacing:.04em;text-transform:uppercase;border-radius:0;box-shadow:0 3px 0 rgba(0,0,0,.22);transition:transform .22s " +
  EASE +
  "}" +
  ".sc-ct-note{max-width:34ch;font-size:13.5px;line-height:1.55;color:var(--ink-muted);margin-top:4px}" +
  ".sc-ct-form{width:100%;max-width:420px;justify-self:end}" +
  ".sc-ct-form-marquee{width:100%}" +
  "@media (hover:hover) and (pointer:fine){" +
  ".sc-copy-btn:hover{transform:translateY(-2px) rotate(-1.5deg)}" +
  ".sc-social-ticket:hover{transform:translateX(4px);box-shadow:0 18px 36px rgba(0,0,0,.3)}" +
  ".sc-mail:hover svg{transform:translate(3px,-3px)}" +
  "}" +
  "@media (max-width:1160px){" +
  ".sc-ct-split{grid-template-columns:minmax(0,1fr);gap:28px}" +
  ".sc-ct-form{justify-self:start;max-width:440px}" +
  "}" +
  "@media (max-width:820px){" +
  ".sc-cols{grid-template-columns:minmax(0,1fr);row-gap:32px}" +
  ".sc-ct-left,.sc-ct{grid-column:1}" +
  ".sc-socials{max-width:none}" +
  ".sc-ct-form{max-width:440px}" +
  "}";

