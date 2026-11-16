"use client";

import { useAudioOptional } from "@/components/audio/AudioManager";

/** Compact sound switch for the studio and game navs. */
export default function SoundToggle() {
  const audio = useAudioOptional();
  if (!audio) return null;
  const { enabled, toggle } = audio;
  return (
    <button
      type="button"
      className="fx-sound"
      aria-pressed={enabled}
      onClick={toggle}
      data-cursor={enabled ? "Mudo" : "Ouvir"}
    >
      <span className="fx-sound__bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span>Som {enabled ? "on" : "off"}</span>
    </button>
  );
}
