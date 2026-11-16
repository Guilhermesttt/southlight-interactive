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

let modalLocked = false;

export function lockScroll(locked: boolean) {
  modalLocked = locked;
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

const stopEvent = (e: Event) => e.preventDefault();

/** Briefly freezes scrolling (screen glitch). Never un-freezes a modal's lock. */
export function holdScroll(held: boolean) {
  if (held) {
    lenis?.stop();
    window.addEventListener("wheel", stopEvent, { passive: false });
    window.addEventListener("touchmove", stopEvent, { passive: false });
  } else {
    window.removeEventListener("wheel", stopEvent);
    window.removeEventListener("touchmove", stopEvent);
    if (!modalLocked) lenis?.start();
  }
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
