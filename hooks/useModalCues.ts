"use client";

import { useEffect, useRef } from "react";
import { useAudio } from "@/components/audio/AudioManager";
import type { UiSound } from "@/lib/audio/audio-engine";

/**
 * "modalOpen" (night vision / camera engage) when a modal opens, "modalClose"
 * (camera stop) when it closes. Callers can swap in their own cue pair.
 */
export function useModalCues(open: boolean, openCue: UiSound = "modalOpen", closeCue: UiSound = "modalClose") {
  const { play } = useAudio();
  const wasOpen = useRef(false);
  // Remember the close cue from the opening render: by the time the modal
  // closes its props (e.g. the entry) are already null.
  const closeCueRef = useRef<UiSound>(closeCue);

  useEffect(() => {
    if (open && !wasOpen.current) {
      closeCueRef.current = closeCue;
      play(openCue);
    } else if (!open && wasOpen.current) play(closeCueRef.current);
    wasOpen.current = open;
  }, [open, openCue, closeCue, play]);
}
