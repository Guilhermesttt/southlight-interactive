"use client";

import Taped from "@/components/fx/Tape";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { directorVideo } from "@/lib/devlog";

/**
 * Director talk. The frame opens as it scrolls into view (scrubbed clip-path),
 * the YouTube player only loads on click (no third-party request before that).
 */
export default function DirectorVideoSection() {
  const root = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(false);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".st-video__frame",
        { clipPath: "inset(14% 18% 14% 18%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "none",
          scrollTrigger: { trigger: ".st-video__frame", start: "top 90%", end: "top 20%", scrub: 0.7 },
        },
      );
      gsap.fromTo(
        ".st-video__poster",
        { scale: 1.25 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: ".st-video__frame", start: "top 90%", end: "top 20%", scrub: 0.7 },
        },
      );
    },
    { scope: root },
  );

  return (
    <section id="diretor" ref={root} className="st-section" tabIndex={-1}>
      <div className="wrap">
        <div className="st-head">
          <h2>Palavra do diretor</h2>
          <a
            className="mono st-link"
            href={directorVideo.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Canal do Dev Hito ↗
          </a>
        </div>
        <p className="st-video__lead">
          {directorVideo.director} conta como nasceu o survival horror com cara de PS2 que deu origem ao
          estúdio.
        </p>
      </div>

      <Taped
        tapes={[
          { at: "top", x: 14, src: "t19", tilt: -6, size: 150 },
          { at: "top", x: 86, src: "t05", tilt: 7, size: 150 },
        ]}
      >
      <div className="st-video__frame" data-cursor={playing ? undefined : "Assistir"}>
        {playing ? (
          <iframe
            className="st-video__iframe"
            src={`https://www.youtube-nocookie.com/embed/${directorVideo.youtubeId}?autoplay=1&rel=0`}
            title={directorVideo.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="st-video__play"
            onClick={() => setPlaying(true)}
            aria-label={`Assistir: ${directorVideo.title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="st-video__poster"
              src="/assets/images/devlog/the-beginning-poster.webp"
              alt=""
            />
            <span className="st-video__cta">
              <span className="st-video__icon" aria-hidden="true">
                ▶
              </span>
              <span className="mono">Assistir · YouTube</span>
            </span>
          </button>
        )}
      </div>
      </Taped>
    </section>
  );
}
