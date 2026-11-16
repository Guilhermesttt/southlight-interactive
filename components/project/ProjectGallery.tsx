"use client";

import Taped from "@/components/fx/Tape";
import { animated, useSpring } from "@react-spring/web";
import { useCallback, useEffect, useRef, useState } from "react";
import { devlog, type DevlogEntry } from "@/lib/devlog";
import { siteConfig } from "@/lib/site-config";
import { useAudio } from "@/components/audio/AudioManager";
import UnicornCanvas from "@/components/motion/UnicornCanvas";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useLanguage } from "@/context/LanguageContext";
import GlareHover from "@/components/reactbits/GlareHover";
import DevlogPlayer from "./DevlogPlayer";

/**
 * Guilty devlog carousel. React Spring owns the track transform; supports
 * mouse drag, touch swipe, arrow keys and previous/next controls. The
 * active clip plays a short muted loop; selecting it opens the full video.
 */
export default function ProjectGallery() {
  const reduced = useReducedMotion();
  const { play } = useAudio();
  const { t } = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startX: number; startOffset: number; moved: boolean } | null>(null);
  /** Set when a drag ends, so the click that follows it is ignored. */
  const justDragged = useRef(false);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(false);
  const [open, setOpen] = useState<DevlogEntry | null>(null);
  const count = devlog.length;

  const [{ x }, api] = useSpring(() => ({ x: 0, config: { tension: 200, friction: 30 } }));

  const offsetFor = useCallback((i: number) => {
    const slide = track.current?.children[i] as HTMLElement | undefined;
    return slide ? -slide.offsetLeft : 0;
  }, []);

  const goTo = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(count - 1, i));
      setIndex(next);
      api.start({ x: offsetFor(next), immediate: reduced });
    },
    [api, count, offsetFor, reduced],
  );

  useEffect(() => {
    const onResize = () => api.start({ x: offsetFor(index), immediate: true });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [api, index, offsetFor]);

  // Only loop previews while the carousel is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { startX: e.clientX, startOffset: x.get(), moved: false };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.startX;
    if (!drag.current.moved && Math.abs(dx) > 6) {
      drag.current.moved = true;
      viewport.current?.setPointerCapture(e.pointerId);
    }
    if (!drag.current.moved) return;
    const min = offsetFor(count - 1);
    let target = drag.current.startOffset + dx;
    if (target > 0) target *= 0.35;
    if (target < min) target = min + (target - min) * 0.35;
    api.start({ x: target, immediate: true });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const state = drag.current;
    drag.current = null;
    setDragging(false);
    if (!state?.moved) return;
    justDragged.current = true;
    window.setTimeout(() => (justDragged.current = false), 0);
    const dx = e.clientX - state.startX;
    const width = (track.current?.children[0] as HTMLElement | undefined)?.offsetWidth ?? 600;
    const threshold = Math.min(120, width * 0.18);
    if (dx < -threshold) goTo(index + 1);
    else if (dx > threshold) goTo(index - 1);
    else goTo(index);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: count - 1 };
    if (e.key in keys) {
      e.preventDefault();
      goTo(keys[e.key]);
    }
  };

  const step = (dir: 1 | -1) => {
    play("shutter");
    goTo(index + dir);
  };

  const select = (i: number) => {
    if (i !== index) {
      goTo(i);
      return;
    }
    setOpen(devlog[i]);
  };

  const closePlayer = useCallback(() => setOpen(null), []);

  return (
    <div ref={root} className="gallery" aria-roledescription="carousel" aria-label="Guilty development log">
      <div className="gallery__head">
        <div>
          <p className="technical-label technical-label--bright" data-reveal="label">
            <span className="dot" aria-hidden="true" />
            {t.project.devlogTitle}
          </p>
          <p className="body" data-reveal="fade" style={{ margin: "8px 0 0" }}>
            {t.project.devlogSub}
          </p>
        </div>
        <div className="gallery__controls" data-reveal="fade">
          <span className="technical-label" aria-live="polite" style={{ marginRight: 12 }}>
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <button type="button" className="icon-btn" onClick={() => step(-1)} disabled={index === 0} aria-label="Previous entry">
            ←
          </button>
          <button type="button" className="icon-btn" onClick={() => step(1)} disabled={index === count - 1} aria-label="Next entry">
            →
          </button>
        </div>
      </div>

      <Taped tapes={[{ at: "tl", src: "t05", tilt: -4 }, { at: "br", src: "t19", tilt: 3 }]}>
      <div
        ref={viewport}
        className="gallery__viewport"
        role="group"
        aria-label="Devlog entries — use left and right arrow keys to browse"
        data-dragging={dragging}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <animated.div ref={track} className="gallery__track" style={{ x }}>
          {devlog.map((entry, i) => {
            const active = i === index;
            return (
              <div
                key={entry.id}
                className="gallery__slide devlog-card"
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${entry.title}`}
                aria-current={active}
              >
                <button
                  type="button"
                  className="devlog-card__hit"
                  data-cursor={active ? (entry.kind === "video" ? "PLAY" : "VIEW") : "NEXT"}
                  aria-label={active ? `${entry.kind === "video" ? "Play" : "View"} ${entry.title}` : `Show ${entry.title}`}
                  onClick={() => {
                    // A drag that ends over a card is not a click.
                    if (!justDragged.current) select(i);
                  }}
                  tabIndex={active ? 0 : -1}
                >
                  {entry.kind === "video" ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="devlog-card__poster" src={entry.poster} alt="" loading="lazy" draggable={false} />
                      {active && inView && !reduced && (
                        <video
                          className="devlog-card__preview"
                          src={entry.preview}
                          muted
                          loop
                          autoPlay
                          playsInline
                          preload="none"
                          aria-hidden="true"
                        />
                      )}
                      <span className="devlog-card__play" aria-hidden="true">
                        ▶
                      </span>
                    </>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="devlog-card__poster devlog-card__poster--still" src={entry.src} alt="" loading="lazy" draggable={false} />
                  )}
                  <span className="devlog-card__shade" aria-hidden="true" />
                  <GlareHover
                    className="devlog-card__glare"
                    width="100%"
                    height="100%"
                    background="transparent"
                    borderColor="transparent"
                    borderRadius="0"
                    glareColor="#dfe6e8"
                    glareOpacity={0.18}
                    glareAngle={-35}
                    glareSize={220}
                  />
                  <span className="devlog-card__meta">
                    <span className="technical-label technical-label--bright">
                      {t.devlogEntries[entry.id]?.title || entry.title}
                    </span>
                    <span className="technical-label">
                      {t.devlogEntries[entry.id]?.tag || entry.tag}
                      {entry.kind === "video" && ` · ${entry.duration}`}
                    </span>
                  </span>
                </button>
              </div>
            );
          })}
        </animated.div>
      </div>
      </Taped>

      <div className="gallery__progress" aria-hidden="true">
        {devlog.map((s, i) => (
          <span key={s.id} data-active={i === index} />
        ))}
      </div>

      {siteConfig.unicornEnabled && (
      <figure className="gallery__studies media" data-reveal="image" aria-label="Visual studies from SouthLight's own scenes" style={{ margin: 0 }}>
        <div className="media__plate plate--signal" />
        <UnicornCanvas
          projectId={siteConfig.galleryScene.projectId}
          containerId="gallery-unicorn-scene"
          className="media__scene"
          altText="Floating frames of SouthLight scene studies, revealed in x-ray where they overlap"
          lazyLoad
          dpi={1}
        />
        <figcaption className="media__tag" aria-hidden="true">
          <span className="technical-label technical-label--bright">Visual studies</span>
          <span className="technical-label">Studio scene renders · not gameplay</span>
        </figcaption>
      </figure>
      )}

      <DevlogPlayer entry={open} onClose={closePlayer} />
    </div>
  );
}
