"use client";

import { ease, gsap } from "./gsap-config";

/**
 * Standard section entrance. Elements opt in through data attributes:
 *
 *  data-reveal="label"  technical index fades in first
 *  .line-inner          headline lines rise from their clipping masks
 *  data-reveal="fade"   copy enters with a small vertical offset
 *  data-reveal="rule"   thin dividers draw horizontally
 *  data-reveal="image"  media frames open through a clip-path
 */
export function revealSection(scope: HTMLElement, start = "top 72%") {
  const q = gsap.utils.selector(scope);
  const tl = gsap.timeline({
    scrollTrigger: { trigger: scope, start, once: true },
  });

  const label = q("[data-reveal='label']");
  const lines = q(".line-inner");
  const fades = q("[data-reveal='fade']");
  const rules = q("[data-reveal='rule']");
  const images = q("[data-reveal='image']");

  if (label.length)
    tl.fromTo(label, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5 });
  if (lines.length)
    tl.fromTo(
      lines,
      { y: 0, yPercent: 112 },
      { y: 0, yPercent: 0, duration: 1.05, ease: ease.reveal, stagger: 0.09 },
      label.length ? "-=0.2" : 0,
    );
  if (fades.length)
    tl.fromTo(
      fades,
      { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 },
      "-=0.7",
    );
  if (rules.length)
    tl.fromTo(
      rules,
      { scaleX: 0 },
      { scaleX: 1, duration: 1.2, ease: ease.expo, transformOrigin: "left center" },
      "<",
    );
  if (images.length)
    tl.fromTo(
      images,
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: ease.expo, stagger: 0.12 },
      "<0.1",
    );

  return tl;
}

/** Slow vertical drift for supporting imagery. Kept deliberately small. */
export function parallax(target: Element, trigger: Element, distance = 8) {
  return gsap.fromTo(
    target,
    { yPercent: -distance / 2 },
    {
      yPercent: distance / 2,
      ease: "none",
      scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true },
    },
  );
}
