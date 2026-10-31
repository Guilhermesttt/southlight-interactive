"use client";

import { animated, to, useTransition } from "@react-spring/web";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { DevlogEntry } from "@/lib/devlog";
import { useAudio } from "@/components/audio/AudioManager";
import { useDialog } from "@/hooks/useDialog";
import { useModalCues } from "@/hooks/useModalCues";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useLanguage } from "@/context/LanguageContext";

type Props = {
  entry: DevlogEntry | null;
  onClose: () => void;
};

/**
 * Full-screen viewer for a devlog clip or still. The site ambience ducks
 * while a clip plays with its own sound, and comes back when it stops.
 */
export default function DevlogPlayer({ entry, onClose }: Props) {
  const reduced = useReducedMotion();
  const { duck } = useAudio();
  const { t, language } = useLanguage();
  const panelRef = useDialog(!!entry, onClose);
  // Devlog clips get the camera-winding cues; stills keep the generic modal pair.
  const isVideo = entry?.kind === "video";
  useModalCues(
    !!entry,
    isVideo ? "devlogOpen" : "modalOpen",
    isVideo ? "devlogClose" : "modalClose",
  );
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!entry) duck(false, "devlog");
  }, [entry, duck]);

  const transitions = useTransition(entry, {
    keys: (e) => e?.id ?? "none",
    from: { opacity: 0, y: 16, blur: 10 },
    enter: { opacity: 1, y: 0, blur: 0 },
    leave: { opacity: 0, y: 8, blur: 6 },
    config: { tension: 260, friction: 32 },
    immediate: reduced,
  });

  // Portalled to <body> so no transformed ancestor can trap the fixed layer.
  if (typeof document === "undefined") return null;
  return createPortal(
    transitions(
    (style, item) =>
      item && (
        <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="devlog-title">
          <animated.button
            type="button"
            className="dialog__backdrop"
            aria-label="Close"
            tabIndex={-1}
            onClick={onClose}
            style={{ opacity: style.opacity }}
          />
          <animated.div
            ref={panelRef}
            className="dialog__panel devlog-player"
            data-lenis-prevent
            style={{
              opacity: style.opacity,
              transform: to([style.y], (y) => `translateY(${y}px)`),
              filter: style.blur.to((b) => `blur(${b}px)`),
            }}
          >
            <div className="dialog__head">
              <p className="technical-label technical-label--bright" id="devlog-title">
                <span className="dot dot--pulse" aria-hidden="true" />
                Guilty / Devlog / {t.devlogEntries[item.id]?.title || item.title}
              </p>
              <button type="button" className="icon-btn" onClick={onClose} aria-label={t.project.closeModal}>
                ✕
              </button>
            </div>

            <div className="devlog-player__media">
              {item.kind === "video" ? (
                <video
                  ref={videoRef}
                  src={item.src}
                  poster={item.poster}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  onPlay={() => duck(true, "devlog")}
                  onPause={() => duck(false, "devlog")}
                  onEnded={() => duck(false, "devlog")}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.src} alt={`${t.devlogEntries[item.id]?.title || item.title} — character work in progress for Guilty`} />
              )}
            </div>

            <div className="devlog-player__foot">
              <p className="technical-label">{t.devlogEntries[item.id]?.tag || item.tag}</p>
              <p className="technical-label">
                {language === "pt"
                  ? "Em desenvolvimento — não representa o produto final"
                  : "In development — does not represent the final game"}
              </p>
            </div>
          </animated.div>
        </div>
      ),
    ),
    document.body,
  );
}
