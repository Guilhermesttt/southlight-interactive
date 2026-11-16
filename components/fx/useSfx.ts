"use client";

import { useAudioOptional } from "@/components/audio/AudioManager";
import type { UiSound } from "@/lib/audio/audio-engine";

const noop = () => {};

/** Fire-and-forget cue player. Silent when sound is off or no engine is mounted. */
export function useSfx(): (sound: UiSound) => void {
  const audio = useAudioOptional();
  return audio?.play ?? noop;
}
