"use client";

import { animated, to, useTransition } from "@react-spring/web";
import { useDialog } from "@/hooks/useDialog";
import { useModalCues } from "@/hooks/useModalCues";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useLanguage } from "@/context/LanguageContext";

type Props = { open: boolean; onClose: () => void };

/**
 * Project information panel. The game has no dedicated page yet, so the CTA
 * opens this overlay instead of linking anywhere that does not exist.
 * Lifecycle (blur + small rise, origin-aware) is owned by useTransition.
 */
export default function ProjectOverlay({ open, onClose }: Props) {
  const reduced = useReducedMotion();
  const panelRef = useDialog(open, onClose);
  const { t, language } = useLanguage();
  useModalCues(open);

  const spec = language === "pt"
    ? [
        ["Gênero", "Survival Horror Psicológico"],
        ["Status", "Em desenvolvimento ativo"],
        ["Título", "Guilty"],
        ["Plataformas", "A serem anunciadas"],
      ]
    : [
        ["Genre", "Psychological Survival Horror"],
        ["Status", "In active development"],
        ["Title", "Guilty"],
        ["Platforms", "To be announced"],
      ];

  const transitions = useTransition(open, {
    from: { opacity: 0, y: 18, blur: 10, scale: 0.985 },
    enter: { opacity: 1, y: 0, blur: 0, scale: 1 },
    leave: { opacity: 0, y: 8, blur: 6, scale: 0.99 },
    config: { tension: 260, friction: 32 },
    immediate: reduced,
  });

  return transitions(
    (style, isOpen) =>
      isOpen && (
        <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title">
          <animated.button
            type="button"
            className="dialog__backdrop"
            aria-label={t.project.closeModal}
            tabIndex={-1}
            onClick={onClose}
            style={{ opacity: style.opacity }}
          />
          <animated.div
            ref={panelRef}
            className="dialog__panel"
            data-lenis-prevent
            style={{
              opacity: style.opacity,
              transform: to([style.y, style.scale], (y, s) => `translateY(${y}px) scale(${s})`),
              filter: style.blur.to((b) => `blur(${b}px)`),
            }}
          >
            <div className="dialog__head">
              <p className="technical-label technical-label--bright">
                <span className="dot dot--pulse" aria-hidden="true" />
                {t.project.status}
              </p>
              <button type="button" className="icon-btn" onClick={onClose} aria-label={t.project.closeModal}>
                ✕
              </button>
            </div>
            <div className="dialog__body">
              <h3 id="project-dialog-title" className="section-title" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
                <span className="serif">Guilty</span>
              </h3>
              <p className="body" style={{ margin: 0, maxWidth: "52ch" }}>
                {t.project.desc}
              </p>

              <div style={{ marginTop: "1.5rem" }}>
                <p className="technical-label technical-label--bright">{t.project.keyMechanics}</p>
                <div style={{ display: "grid", gap: "1rem", marginTop: "0.5rem" }}>
                  {t.project.mechanics.map((m) => (
                    <div key={m.title} style={{ borderLeft: "2px solid rgba(231,232,228,0.2)", paddingLeft: "1rem" }}>
                      <p className="technical-label" style={{ color: "var(--chrome)", margin: 0 }}>{m.title}</p>
                      <p className="body" style={{ fontSize: "0.9rem", margin: 0, opacity: 0.8 }}>{m.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <dl className="spec" style={{ marginTop: "1.5rem" }}>
                {spec.map(([k, v]) => (
                  <div key={k}>
                    <dt className="technical-label">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="technical-label">{language === "pt" ? "O sinal continuará. Fique perto da luz — ou não." : "Signal will resume. Stay close to the light — or don't."}</p>
            </div>
          </animated.div>
        </div>
      ),
  );
}
