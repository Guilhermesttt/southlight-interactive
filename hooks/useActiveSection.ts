"use client";

import { useEffect, useState } from "react";
import type { SectionId } from "@/lib/site-config";

const IDS: SectionId[] = ["top", "studio", "project", "philosophy", "soundtrack", "contact"];

/** The section currently crossing the middle band of the viewport. */
export function useActiveSection() {
  const [active, setActive] = useState<SectionId>("top");

  useEffect(() => {
    const els = IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return active;
}
