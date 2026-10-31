"use client";

import { useEffect, useRef } from "react";
import { useAudio } from "@/components/audio/AudioManager";

/** "Appearance" when a modal opens, "denied" when it closes. */
export function useModalCues(open: boolean) {
  const { play } = useAudio();
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open && !wasOpen.current) play("appear");
    else if (!open && wasOpen.current) play("denied");
    wasOpen.current = open;
  }, [open, play]);
}
