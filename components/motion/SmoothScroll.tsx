"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/animations/gsap-config";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { prefersReducedMotion, useReducedMotion } from "@/hooks/useReducedMotion";

let lenis: Lenis | null = null;

/** Accessible in-page navigation: scrolls, then moves focus to the target. */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const focus = () => el.focus({ preventScroll: true });

  if (lenis) {
    lenis.scrollTo(el, { duration: 1.4, onComplete: focus });
  } else {
    el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    focus();
  }
  // The site is a single page: never write section hashes into the URL.
}

export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/**
 * One Lenis instance, driven by GSAP's ticker so ScrollTrigger and smooth
 * scrolling share a single animation loop. Desktop pointers only; touch
 * devices and reduced-motion users keep native scrolling.
 */
export default function SmoothScroll() {
  const reduced = useReducedMotion();
  const fine = useFinePointer();

  // Old bookmarks may still carry #section; normalise back to the clean URL.
  useEffect(() => {
    const strip = () => {
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    };
    strip();
    window.addEventListener("hashchange", strip);
    return () => window.removeEventListener("hashchange", strip);
  }, []);

  useEffect(() => {
    if (reduced || !fine) return;

    const instance = new Lenis({ lerp: 0.11, wheelMultiplier: 0.9 });
    lenis = instance;
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis = null;
    };
  }, [reduced, fine]);

  return null;
}
