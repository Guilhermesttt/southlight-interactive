/**
 * Glitch bus. Anything can ask for a glitch; <ScreenGlitch> performs it and
 * <GlitchLogo> reacts. Levels:
 *   1 — the DISTIMIA wordmark tears, the screen only twitches.
 *   2 — the whole screen distorts and freezes for a beat.
 *   3 — a long break: heavy tear, stuck frames, cracked glass.
 * Rate limits keep it safe: never a screen-level event more than once every
 * 12s, and nothing at all with prefers-reduced-motion.
 */

export type GlitchLevel = 1 | 2 | 3;
export type GlitchEvent = { level: GlitchLevel; silent: boolean };

const listeners = new Set<(e: GlitchEvent) => void>();
let lastScreen = 0;
let lastLogo = 0;

export function onGlitch(cb: (e: GlitchEvent) => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function fireGlitch(level: GlitchLevel = 1, opts: { silent?: boolean; force?: boolean } = {}) {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (document.visibilityState !== "visible") return false;
  const now = performance.now();

  let lv = level;
  if (lv >= 2) {
    if (!opts.force && now - lastScreen < 12000) lv = 1;
    else lastScreen = now;
  }
  if (lv === 1) {
    if (!opts.force && now - lastLogo < 2500) return false;
    lastLogo = now;
  }
  listeners.forEach((cb) => cb({ level: lv, silent: Boolean(opts.silent) }));
  return true;
}

/**
 * Decides when the page glitches: often while the logo is on screen, rarely
 * (and only as a full-screen event) when it is not. Returns a cleanup.
 */
export function startGlitchDirector() {
  let timer = 0;
  let stopped = false;

  const logoVisible = () =>
    Array.from(document.querySelectorAll(".glogo")).some((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
    });

  const schedule = () => {
    const delay = logoVisible() ? 5500 + Math.random() * 4500 : 26000 + Math.random() * 22000;
    timer = window.setTimeout(() => {
      if (stopped) return;
      if (logoVisible()) fireGlitch(Math.random() < 0.68 ? 1 : 2);
      else fireGlitch(2);
      schedule();
    }, delay);
  };
  schedule();

  const onOver = (e: PointerEvent) => {
    if ((e.target as Element | null)?.closest?.(".glogo")) fireGlitch(1);
  };
  const onScare = () => fireGlitch(2, { silent: true, force: true });
  document.addEventListener("pointerover", onOver, { passive: true });
  window.addEventListener("ambient-scare", onScare);

  return () => {
    stopped = true;
    window.clearTimeout(timer);
    document.removeEventListener("pointerover", onOver);
    window.removeEventListener("ambient-scare", onScare);
  };
}
