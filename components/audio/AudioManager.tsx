"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { AudioEngine, UiSound } from "@/lib/audio/audio-engine";
import type { SectionId } from "@/lib/site-config";

type AudioContextValue = {
  enabled: boolean;
  volume: number;
  toggle: () => void;
  /** Turns sound on (idempotent). Must run inside a user gesture. */
  enable: () => Promise<void>;
  /** Starts sound only if the browser allows it without a gesture. */
  tryAutoplay: () => Promise<boolean>;
  setVolume: (v: number) => void;
  play: (sound: UiSound) => void;
  setSection: (id: SectionId) => void;
  duck: (on: boolean, source?: string) => void;
  loaderTape: (on: boolean) => void;
};

const Ctx = createContext<AudioContextValue | null>(null);

/**
 * Owns the single AudioEngine. The site tries to start sound as it opens;
 * browsers only allow that after an interaction, so the loading screen's
 * "Enter" gate provides it. Visitors can always enter in silence.
 */
export default function AudioManager({ children }: { children: React.ReactNode }) {
  const engine = useRef<AudioEngine | null>(null);
  const section = useRef<SectionId>("top");
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolumeState] = useState(0.6);
  const volumeRef = useRef(volume);

  const getEngine = useCallback(async () => {
    if (!engine.current) {
      const { AudioEngine } = await import("@/lib/audio/audio-engine");
      engine.current = new AudioEngine();
      engine.current.setVolume(volumeRef.current);
      engine.current.setSection(section.current);
    }
    return engine.current;
  }, []);

  const enable = useCallback(async () => {
    const e = await getEngine();
    await e.enable();
    setEnabled(true);
  }, [getEngine]);

  const tryAutoplay = useCallback(async () => {
    const e = await getEngine();
    if (!e.canAutoplay) return false;
    await e.enable();
    setEnabled(true);
    return true;
  }, [getEngine]);

  const toggle = useCallback(async () => {
    if (enabled) {
      engine.current?.disable();
      setEnabled(false);
      return;
    }
    await enable();
  }, [enabled, enable]);

  const setVolume = useCallback((v: number) => {
    volumeRef.current = v;
    setVolumeState(v);
    engine.current?.setVolume(v);
  }, []);

  const play = useCallback((sound: UiSound) => engine.current?.play(sound), []);

  const setSection = useCallback((id: SectionId) => {
    section.current = id;
    engine.current?.setSection(id);
  }, []);

  const duck = useCallback((on: boolean, source?: string) => engine.current?.duck(on, source), []);
  const loaderTape = useCallback((on: boolean) => engine.current?.loaderTape(on), []);

  useEffect(() => {
    // Warm the cue cache once the page is idle: decoding works while the
    // context is still suspended, so the first interaction is instant and
    // this never competes with the preloader's critical assets.
    const start = () => {
      void getEngine().then((e) => e.preload());
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(start, 2500);
    return () => window.clearTimeout(id);
  }, [getEngine]);

  useEffect(() => () => engine.current?.destroy(), []);

  const value = useMemo(
    () => ({ enabled, volume, toggle, enable, tryAutoplay, setVolume, play, setSection, duck, loaderTape }),
    [enabled, volume, toggle, enable, tryAutoplay, setVolume, play, setSection, duck, loaderTape],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAudio() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAudio must be used inside <AudioManager>");
  return ctx;
}

/** Like useAudio, but returns null outside an <AudioManager> instead of throwing. */
export function useAudioOptional() {
  return useContext(Ctx);
}
