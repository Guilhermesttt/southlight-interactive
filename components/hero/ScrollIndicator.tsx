"use client";

import { scrollToSection } from "@/components/motion/SmoothScroll";
import { useAudio } from "@/components/audio/AudioManager";

export default function ScrollIndicator({ label = "Scroll to explore" }: { label?: string }) {
  const { play } = useAudio();

  return (
    <button
      type="button"
      className="scroll-cue"
      onClick={() => {
        play("shutter");
        scrollToSection("studio");
      }}
      data-cursor="DESCEND"
    >
      <span className="scroll-cue__track" aria-hidden="true" />
      <span className="technical-label technical-label--bright">{label}</span>
    </button>
  );
}
