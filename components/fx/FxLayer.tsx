"use client";

import { useEffect } from "react";
import { useAudioOptional } from "@/components/audio/AudioManager";
import { startGlitchDirector } from "@/lib/glitch";

/**
 * Page-level atmosphere: film grain, the glitch director (when the wordmark
 * and the whole screen glitch) and UI sound cues (hover tick, press thud).
 * Mount once per page; the glitch itself is performed by <ScreenGlitch>.
 */
export default function FxLayer({
  grain = true,
  uiSounds = true,
}: {
  grain?: boolean;
  uiSounds?: boolean;
}) {
  const audio = useAudioOptional();
  const play = audio?.play;
  const setSection = audio?.setSection;

  useEffect(() => {
    setSection?.("top");
  }, [setSection]);

  useEffect(() => startGlitchDirector(), []);

  useEffect(() => {
    if (!uiSounds || !play) return;
    let last: Element | null = null;
    const target = (e: Event) => (e.target as Element | null)?.closest?.("a[href], button") ?? null;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = target(e);
      if (el && el !== last) play("hover");
      last = el;
    };
    const click = (e: MouseEvent) => {
      if (target(e)) play("press");
    };
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("click", click, { passive: true });
    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("click", click);
    };
  }, [play, uiSounds]);

  return grain ? <div className="grain" aria-hidden="true" /> : null;
}
