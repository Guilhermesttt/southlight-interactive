"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "@/lib/animations/gsap-config";
import { completedCount, completeTask, isTaskDone, LOAD_TASKS, resetIntro, startIntro, subscribeTasks } from "@/lib/intro";
import { ambientVideos, siteConfig } from "@/lib/site-config";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { useAudio } from "@/components/audio/AudioManager";
import { useLanguage } from "@/context/LanguageContext";
import { lockScroll } from "./SmoothScroll";
import AmbientVideo from "./AmbientVideo";
import UnicornCanvas from "./UnicornCanvas";

const TASK_LABELS = ["Typography", "Assets", "Environment"];
/** Long enough to read as a deliberate opening, not a flash. */
const MIN_VISIBLE_MS = 1800;
/** Never hold visitors hostage to a slow network. */
const MAX_WAIT_MS = 9000;
type Phase = "loading" | "gate" | "exiting" | "gone";

/** The home screen "adapts" from this glare, in coarse PS2-style steps. */
const GLARE = "brightness(2.6) contrast(1.6) saturate(0.15)";
const ADAPTED = "brightness(1) contrast(1) saturate(1)";
/** Cinematic 2.39:1 bars on a 16:9 viewport, each. */
const LETTERBOX = "12.5vh";

/**
 * Full-screen loading screen. Once you choose, the gate hands off to the
 * home screen with a survival-horror beat instead of a fade: the screen
 * glitches out, a flickering light finds a steel door, a latch clicks, the
 * door gives an inch, then a shove, then swings open and the light floods
 * in while the picture resolves in stepped PS2 frames under cinematic bars.
 * Any click or key press while it plays fast-forwards it.
 *
 * When loading finishes it always asks "enter with sound or in silence?".
 * Sound never starts on its own: browsers decide autoplay by how much you
 * have used the site (so localhost in dev usually allows it, a first-time
 * visitor never does), which made the question appear only sometimes.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const { enable, loaderTape, play } = useAudio();
  const { t } = useLanguage();
  const count = useSyncExternalStore(subscribeTasks, completedCount, () => 0);
  const total = LOAD_TASKS.length;

  // Report real loading work.
  useEffect(() => {
    resetIntro();
    lockScroll(true);
    document.fonts.ready.then(() => completeTask("fonts"));
    if (document.readyState === "complete") completeTask("assets");
    else window.addEventListener("load", () => completeTask("assets"), { once: true });
    return () => {
      lockScroll(false);
    };
  }, []);

  const exit = useCallback(
    (withSound: boolean) => {
      setPhase("exiting");
      loaderTape(false);
      const el = root.current;
      const hero = document.getElementById("top");

      let tl: ReturnType<typeof gsap.timeline> | null = null;
      const skip = () => tl?.timeScale(6);
      const finish = () => {
        window.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skip);
        if (hero) gsap.set(hero, { clearProps: "filter" });
        lockScroll(false);
        setPhase("gone");
        startIntro();
      };

      if (!el) {
        finish();
        return;
      }
      if (prefersReducedMotion()) {
        gsap.to(el, { autoAlpha: 0, duration: 0.25, ease: "power1.inOut", onComplete: finish });
        return;
      }

      const q = gsap.utils.selector(el);
      const ui = q(".preloader__ui");
      const screen = q(".preloader__screen");
      const door = q(".door");
      const left = q(".door__leaf--l");
      const right = q(".door__leaf--r");
      const cone = q(".door__cone");
      const light = q(".door__light");
      const flash = q(".preloader__flash");
      const bars = q(".letterbox");

      el.style.pointerEvents = "none";
      gsap.set(door, { visibility: "hidden", opacity: 0 });
      gsap.set([left, right], { xPercent: 0 });
      gsap.set(light, { width: 2, opacity: 0 });
      gsap.set([cone, flash], { opacity: 0 });
      gsap.set(bars, { height: 0 });
      if (hero) gsap.set(hero, { filter: GLARE });

      window.addEventListener("pointerdown", skip);
      window.addEventListener("keydown", skip);

      // Linear by default: each step picks its own feel, and the short
      // keyframe runs below give it the low-frame-rate PS2 stutter.
      tl = gsap.timeline({ onComplete: finish, defaults: { ease: "none" } });

      // 0.00 — the gate screen glitches and dies.
      tl.add(() => {
        if (withSound) play("homeEnter");
      }, 0)
        .to(
          ui,
          {
            keyframes: [
              { x: -7, duration: 0.04 },
              { x: 9, duration: 0.04 },
              { x: -4, duration: 0.03 },
              { x: 0, autoAlpha: 0, duration: 0.05 },
            ],
          },
          0,
        )
        .to(screen, { filter: "brightness(2.4) contrast(1.5)", duration: 0.16 }, 0)
        .set(screen, { autoAlpha: 0 }, 0.2)

        // 0.30 — a fluorescent tube stutters on and shows a steel door.
        .set(door, { visibility: "visible" }, 0.3)
        .to(
          door,
          {
            keyframes: [
              { opacity: 1, duration: 0.03 },
              { opacity: 0.1, duration: 0.05 },
              { opacity: 1, duration: 0.03 },
              { opacity: 0.35, duration: 0.07 },
              { opacity: 1, duration: 0.04 },
            ],
          },
          0.3,
        )
        .to(
          cone,
          {
            keyframes: [
              { opacity: 0.9, duration: 0.03 },
              { opacity: 0.1, duration: 0.05 },
              { opacity: 1, duration: 0.03 },
              { opacity: 0.3, duration: 0.07 },
              { opacity: 0.85, duration: 0.2 },
            ],
          },
          0.3,
        )
        // The frame tightens to a cinematic slit.
        .to(bars, { height: LETTERBOX, duration: 0.5, ease: "power2.out" }, 0.4)

        // 0.75 — a latch clicks; a hairline of light shows at the seam.
        .add(() => {
          if (withSound) play("shutter");
        }, 0.75)
        .to(light, { opacity: 0.9, duration: 0.1 }, 0.75)

        // 0.95 — the door gives an inch. The light flickers through the gap.
        .to(left, { xPercent: -3, duration: 0.22, ease: "power2.out" }, 0.95)
        .to(right, { xPercent: 3, duration: 0.22, ease: "power2.out" }, 0.95)
        .to(light, { width: "3vw", duration: 0.22, ease: "power2.out" }, 0.95)
        .to(
          light,
          {
            keyframes: [
              { opacity: 0.4, duration: 0.05 },
              { opacity: 1, duration: 0.04 },
              { opacity: 0.55, duration: 0.06 },
              { opacity: 1, duration: 0.05 },
            ],
          },
          1.2,
        )

        // 1.35 — a second, harder shove.
        .to(left, { xPercent: -16, duration: 0.28, ease: "power2.out" }, 1.35)
        .to(right, { xPercent: 16, duration: 0.28, ease: "power2.out" }, 1.35)
        .to(light, { width: "16vw", duration: 0.28, ease: "power2.out" }, 1.35)

        // 1.70 — it swings open. The home screen starts building behind it.
        .set(el, { backgroundColor: "transparent" }, 1.65)
        .add(() => startIntro(), 1.7)
        .to(left, { xPercent: -104, duration: 0.95, ease: "power3.inOut" }, 1.7)
        .to(right, { xPercent: 104, duration: 0.95, ease: "power3.inOut" }, 1.7)
        .to(light, { width: "140vw", duration: 0.9, ease: "power2.in" }, 1.7)

        // 1.85 — the light hits: boom, flash, and the picture resolves in
        // coarse steps, the way a PS2 scene settles after a cut.
        .add(() => {
          if (withSound) play("gameStart");
        }, 1.85)
        .fromTo(flash, { opacity: 0 }, { opacity: 0.9, duration: 0.06 }, 1.85)
        .to(flash, { opacity: 0, duration: 0.7, ease: "power2.out" }, 1.91)
        .to(light, { opacity: 0, duration: 0.6 }, 2.2)
        .to(cone, { opacity: 0, duration: 0.6 }, 2.2);
      if (hero) tl.to(hero, { filter: ADAPTED, duration: 1.1, ease: "steps(9)" }, 1.9);
      tl
        // The bars open last, as the headline lands.
        .to(bars, { height: 0, duration: 1.0, ease: "power3.inOut" }, 2.1)
        .to(door, { opacity: 0, duration: 0.3 }, 2.7)
        .to(el, { autoAlpha: 0, duration: 0.2 }, 3.1);
    },
    [loaderTape, play],
  );

  // When loading is done, open the sound gate.
  useEffect(() => {
    if (phase !== "loading") return;
    const started = performance.now();
    let settled = false;
    const ready = () => {
      if (settled) return;
      settled = true;
      setPhase("gate");
    };
    const check = () => {
      if (completedCount() < total) return;
      window.setTimeout(ready, Math.max(0, MIN_VISIBLE_MS - (performance.now() - started)));
    };
    const unsub = subscribeTasks(check);
    check();
    const failsafe = window.setTimeout(ready, MAX_WAIT_MS);
    return () => {
      unsub();
      window.clearTimeout(failsafe);
    };
  }, [phase, total]);

  useEffect(() => {
    if (phase === "gate") enterRef.current?.focus();
  }, [phase]);

  const enterWithSound = async () => {
    setPhase("exiting");
    // The engine only exists after enable(); the transition's cues follow it.
    await enable();
    exit(true);
  };

  const enterSilent = () => {
    setPhase("exiting");
    exit(false);
  };

  if (phase === "gone") return null;

  return (
    <div
      ref={root}
      className="preloader"
      role={phase === "gate" ? "dialog" : "status"}
      aria-live="polite"
      aria-label="Loading SouthLight Interactive"
      data-phase={phase}
    >
      <div className="preloader__screen" aria-hidden="true">
        <div className="preloader__fallback" />
        {!siteConfig.unicornEnabled && (
          <AmbientVideo src={ambientVideos.noise.src} poster={ambientVideos.noise.poster} className="preloader__noise" eager startAt={10} />
        )}
        <UnicornCanvas
          projectId={siteConfig.loadingScene.projectId}
          containerId="loading-unicorn-scene"
          className="hero__scene"
          altText="A curved terminal screen scrolling code"
          dpi={1}
        />
      </div>

      {/* Gate → home transition: steel door, light seam, flash, cinematic bars. */}
      <div className="door" aria-hidden="true">
        <span className="door__leaf door__leaf--l" />
        <span className="door__leaf door__leaf--r" />
        <span className="door__cone" />
        <span className="door__light" />
      </div>
      <span className="preloader__flash" aria-hidden="true" />
      <span className="letterbox letterbox--top" aria-hidden="true" />
      <span className="letterbox letterbox--bottom" aria-hidden="true" />

      <div className="preloader__ui container">
        <div className="preloader__brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/brand/distimia-logo.png" alt="Distimia" width={974} height={350} style={{ height: 44, width: "auto" }} />
          <p className="technical-label technical-label--bright">Distimia · SouthLight Interactive</p>
        </div>

        {phase === "gate" && (
          <div className="preloader__gate">
            <p className="technical-label">{t.preloader.soundWarning}</p>
            <div className="preloader__gate-actions">
              <button ref={enterRef} type="button" className="btn btn--solid" onClick={enterWithSound}>
                <span className="btn__indicator" aria-hidden="true" />
                <span>{t.preloader.enterWithSound}</span>
              </button>
              <button
                type="button"
                className="btn"
                onClick={enterSilent}
              >
                <span className="btn__indicator" aria-hidden="true" />
                <span>{t.preloader.enterSilent}</span>
              </button>
            </div>
          </div>
        )}

        <div className="preloader__status">
          <p className="technical-label technical-label--bright">
            <span className="dot dot--pulse" aria-hidden="true" />
            {phase === "loading" ? t.preloader.initializing : t.preloader.ready}
          </p>
          <div className="preloader__bar" aria-hidden="true">
            <span style={{ transform: `scaleX(${count / total})` }} />
          </div>
          <ul className="preloader__tasks">
            {TASK_LABELS.map((label, i) => (
              <li key={label} className="technical-label" data-done={count > 0 && isTaskDone(LOAD_TASKS[i])}>
                {String(i + 1).padStart(2, "0")} {label}
              </li>
            ))}
          </ul>
          <p className="sr-only">
            Loading {count} of {total}
          </p>
        </div>
      </div>
    </div>
  );
}
