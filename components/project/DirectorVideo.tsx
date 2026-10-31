"use client";

import { useState } from "react";
import { directorVideo } from "@/lib/devlog";
import { useAudio } from "@/components/audio/AudioManager";

/**
 * Click-to-load YouTube embed. Nothing from YouTube loads (no iframe, no
 * cookies) until the visitor asks for it; then the privacy-enhanced
 * youtube-nocookie domain is used.
 */
export default function DirectorVideo() {
  const [playing, setPlaying] = useState(false);
  const { play, duck } = useAudio();
  const { youtubeId, title, director, channelUrl } = directorVideo;

  return (
    <div className="director">
      <div className="director__copy">
        <p className="technical-label technical-label--bright" data-reveal="label">
          <span className="dot" aria-hidden="true" />
          Transmission / From the director
        </p>
        <h3 className="director__name" data-reveal="fade">
          {director}
        </h3>
        <p className="technical-label" data-reveal="fade">
          Lead director, Guilty
        </p>
        <p className="body" data-reveal="fade" style={{ margin: 0 }}>
          The director talks about Guilty, its PS2-era survival horror roots and building it as an
          independent studio in Brazil. In Portuguese.
        </p>
        <a
          className="director__channel technical-label"
          href={channelUrl}
          target="_blank"
          rel="noreferrer"
          data-reveal="fade"
          onClick={() => play("sting")}
        >
          Channel ↗
        </a>
      </div>

      <div className="director__frame" data-reveal="image">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="director__facade"
            data-cursor="PLAY"
            aria-label={`Play video: ${title}`}
            onClick={() => {
              play("sting");
              duck(true);
              setPlaying(true);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`} alt="" loading="lazy" />
            <span className="devlog-card__shade" aria-hidden="true" />
            <span className="director__play" aria-hidden="true">
              ▶
            </span>
            <span className="director__title">“{title}”</span>
          </button>
        )}
      </div>
    </div>
  );
}
