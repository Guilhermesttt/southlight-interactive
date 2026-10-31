"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "@/lib/animations/gsap-config";
import { completedCount, completeTask, isTaskDone, LOAD_TASKS, startIntro, subscribeTasks } from "@/lib/intro";
import { ambientVideos, siteConfig } from "@/lib/site-config";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { useAudio } from "@/components/audio/AudioManager";
import LogoMark from "@/components/brand/LogoMark";
import { lockScroll } from "./SmoothScroll";
import AmbientVideo from "./AmbientVideo";
import UnicornCanvas from "./UnicornCanvas";

const TASK_LABELS = ["Typography", "Assets", "Environment"];
/** Long enough to read as a deliberate opening, not a flash. */
const MIN_VISIBLE_MS = 1800;
/** Never hold visitors hostage to a slow network. */
const MAX_WAIT_MS = 9000;
/** How long the 8-bit signal plays over the code before the screen collapses. */
const TAPE_HOLD_MS = 1600;

type Phase = "loading" | "gate" | "exiting" | "gone";

/**
 * Full-screen loading screen. Progress reflects real work only (fonts,
 * window load, hero scene). Sound starts here: if the browser allows
 * autoplay it begins at once; otherwise the "Enter" gate provides the
 * interaction browsers require, with an option to enter in silence.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const autoplayed = useRef(false);
  const { tryAutoplay, enable, loaderTape } = useAudio();
  const count = useSyncExternalStore(subscribeTasks, completedCount, () => 0);
  const total = LOAD_TASKS.length;

  // Report real loading work, and try to start sound straight away.
  useEffect(() => {
    lockScroll(true);
    document.fonts.ready.then(() => completeTask("fonts"));
    if (document.readyState === "complete") completeTask("assets");
    else window.addEventListener("load", () => completeTask("assets"), { once: true });

    tryAutoplay().then((ok) => {
      autoplayed.current = ok;
      if (ok) loaderTape(true);
    });
  }, [tryAutoplay, loaderTape]);

  const exit = useCallback(() => {
    setPhase("exiting");
    loaderTape(false);
    const el = root.current;
    const finish = () => {
      lockScroll(false);
      setPhase("gone");
      startIntro();
    };
    if (!el || prefersReducedMotion()) {
      gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: finish });
      return;
    }
    const tl = gsap.timeline({ onComplete: finish });
    tl.to(el.querySelector(".preloader__ui"), { autoAlpha: 0, y: -12, duration: 0.5, ease: "power2.in" })
      // Brief analog collapse, like a CRT losing the signal.
      .to(el.querySelector(".preloader__screen"), { scaleY: 0.004, duration: 0.45, ease: "power4.in" }, "-=0.1")
      .to(el.querySelector(".preloader__screen"), { scaleX: 0, duration: 0.25, ease: "power3.in" })
      .to(el, { autoAlpha: 0, duration: 0.6, ease: "power2.out" }, "-=0.05");
  }, [loaderTape]);

  // When loading is done: exit if sound already runs, otherwise open the gate.
  useEffect(() => {
    if (phase !== "loading") return;
    const started = performance.now();
    let settled = false;
    const ready = () => {
      if (settled) return;
      settled = true;
      if (autoplayed.current) window.setTimeout(exit, TAPE_HOLD_MS);
      else setPhase("gate");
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
  }, [phase, total, exit]);

  useEffect(() => {
    if (phase === "gate") enterRef.current?.focus();
  }, [phase]);

  const enterWithSound = async () => {
    setPhase("exiting");
    await enable();
    loaderTape(true);
    window.setTimeout(exit, TAPE_HOLD_MS);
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

      <div className="preloader__ui container">
        <div className="preloader__brand">
          <LogoMark size={44} />
          <p className="technical-label technical-label--bright">SouthLight Interactive</p>
        </div>

        {phase === "gate" && (
          <div className="preloader__gate">
            <p className="technical-label">Signal established. Best experienced with sound.</p>
            <div className="preloader__gate-actions">
              <button ref={enterRef} type="button" className="btn btn--solid" onClick={enterWithSound}>
                <span className="btn__indicator" aria-hidden="true" />
                <span>Enter with sound</span>
              </button>
              <button type="button" className="btn" onClick={exit}>
                <span className="btn__indicator" aria-hidden="true" />
                <span>Enter in silence</span>
              </button>
            </div>
          </div>
        )}

        <div className="preloader__status">
          <p className="technical-label technical-label--bright">
            <span className="dot dot--pulse" aria-hidden="true" />
            {phase === "loading" ? "Establishing signal" : "Signal ready"}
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
