"use client";

import { scrollToSection } from "@/components/motion/SmoothScroll";

export default function ScrollIndicator() {
  return (
    <button
      type="button"
      className="scroll-cue"
      onClick={() => scrollToSection("studio")}
      data-cursor="DESCEND"
    >
      <span className="scroll-cue__track" aria-hidden="true" />
      <span className="technical-label technical-label--bright">Scroll to explore</span>
    </button>
  );
}
