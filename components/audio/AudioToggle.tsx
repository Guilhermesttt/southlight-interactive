"use client";

import { useId } from "react";
import { useAudio } from "./AudioManager";

export default function AudioToggle() {
  const { enabled, volume, toggle, setVolume } = useAudio();
  const volumeId = useId();

  return (
    <div className="audio">
      <button
        type="button"
        className="audio__toggle"
        aria-pressed={enabled}
        onClick={toggle}
        data-cursor={enabled ? "MUTE" : "LISTEN"}
      >
        <span className="wave" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
        <span>
          <span className="audio__label-full">Sound / </span>
          <span className="audio__state">{enabled ? "On" : "Off"}</span>
        </span>
        <span className="sr-only">{enabled ? "— turn ambient sound off" : "— turn ambient sound on"}</span>
      </button>

      <div className="audio__volume" data-enabled={enabled}>
        <label htmlFor={volumeId} className="technical-label">
          Vol
        </label>
        <input
          id={volumeId}
          className="range"
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(volume * 100)}
          disabled={!enabled}
          aria-valuetext={`${Math.round(volume * 100)} percent`}
          onChange={(e) => setVolume(Number(e.target.value) / 100)}
          style={{ "--fill": `${volume * 100}%` } as React.CSSProperties}
        />
      </div>
    </div>
  );
}
