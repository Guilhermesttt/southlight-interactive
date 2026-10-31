"use client";

import { animated, to, useTransition } from "@react-spring/web";
import { useDialog } from "@/hooks/useDialog";
import { useModalCues } from "@/hooks/useModalCues";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Props = { open: boolean; onClose: () => void };

const SPEC = [
  ["Genre", "Survival horror"],
  ["Status", "In development"],
  ["Title", "Guilty"],
  ["Platforms", "To be announced"],
];

/**
 * Project information panel. The game has no dedicated page yet, so the CTA
 * opens this overlay instead of linking anywhere that does not exist.
 * Lifecycle (blur + small rise, origin-aware) is owned by useTransition.
 */
export default function ProjectOverlay({ open, onClose }: Props) {
  const reduced = useReducedMotion();
  const panelRef = useDialog(open, onClose);
  useModalCues(open);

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
            aria-label="Close project details"
            tabIndex={-1}
            onClick={onClose}
            style={{ opacity: style.opacity }}
          />
          <animated.div
            ref={panelRef}
            className="dialog__panel"
            style={{
              opacity: style.opacity,
              transform: to([style.y, style.scale], (y, s) => `translateY(${y}px) scale(${s})`),
              filter: style.blur.to((b) => `blur(${b}px)`),
            }}
          >
            <div className="dialog__head">
              <p className="technical-label technical-label--bright">
                <span className="dot dot--pulse" aria-hidden="true" />
                Transmission / Guilty
              </p>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
                ✕
              </button>
            </div>
            <div className="dialog__body">
              <h3 id="project-dialog-title" className="section-title" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
                <span className="serif">Guilty</span>
              </h3>
              <p className="body" style={{ margin: 0, maxWidth: "52ch" }}>
                Guilty is SouthLight&apos;s first game: an original survival horror experience shaped
                by atmosphere, emotion and the constant cost of moving forward. Platforms and first
                images will be revealed when the time is right.
              </p>
              <dl className="spec">
                {SPEC.map(([k, v]) => (
                  <div key={k}>
                    <dt className="technical-label">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="technical-label">Signal will resume. Stay close to the light — or don&apos;t.</p>
            </div>
          </animated.div>
        </div>
      ),
  );
}
