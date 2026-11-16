"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ChromeMark from "@/components/brand/ChromeMark";
import { useAudioOptional } from "@/components/audio/AudioManager";
import { lockScroll } from "@/components/motion/SmoothScroll";
import { markEntryReady } from "@/lib/entry";
import { fireGlitch } from "@/lib/glitch";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

const SRC = "/assets/audio/sfx/intro-southlight.mp3";

/**
 * When each word lands, in ms after the sting starts. The file is one hit
 * (0.06s), a noise sweep that settles by ~1.1s and a long tail, so the three
 * beats are placed on the hit, the middle of the sweep and the settle.
 * Edit here to retune against the audio.
 */
const BEATS = [60, 560, 1080] as const;
/**
 * Visuals run this far ahead of the audio clock: the speakers lag the element's
 * currentTime (output latency) and a frame plus a React render lag the visuals,
 * so a beat read exactly on time lands late to the ear.
 */
const LEAD_MS = 140;
/** Time the finished lockup holds before the intro lets go. */
const HOLD_MS = 3300;
const FADE_MS = 900;

type Phase = "gate" | "play" | "out" | "done";

/**
 * The company's front door. Every full page load, refresh included: choose to
 * enter with or without sound, then the sting plays and the lockup builds beat
 * by beat: South, Light, then Interactive with the mark. Silent entry runs the
 * same timeline. Client-side navigation between pages does not repeat it (the
 * layout, and this component, stay mounted).
 */
export default function Intro() {
  const audio = useAudioOptional();
  const [phase, setPhase] = useState<Phase>("gate");
  const [beat, setBeat] = useState(0);
  const clip = useRef<HTMLAudioElement | null>(null);
  const timers = useRef<number[]>([]);
  const raf = useRef(0);
  const startBtn = useRef<HTMLButtonElement>(null);
  const phaseRef = useRef<Phase>("gate");

  const go = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const finish = useCallback(() => {
    const html = document.documentElement;
    // The page's own arrival curtain already ran behind the intro: drop it.
    document.querySelectorAll<HTMLElement>(".st-load").forEach((el) => (el.style.display = "none"));
    html.classList.remove("sl-pending");
    html.classList.add("sl-seen");
    lockScroll(false);
    markEntryReady();
    go("done");
  }, [go]);

  useEffect(() => {
    const html = document.documentElement;
    if (html.classList.contains("sl-seen")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      go("done");
      markEntryReady();
      return;
    }
    lockScroll(true);
    const a = new Audio(SRC);
    a.preload = "auto";
    clip.current = a;
    startBtn.current?.focus();
    const pending = timers.current;
    return () => {
      pending.forEach((t) => window.clearTimeout(t));
      window.clearInterval(raf.current);
      a.pause();
      lockScroll(false);
    };
  }, [go]);

  /**
   * Drives the lockup from one clock: the audio element's own currentTime when
   * the sting is really playing (so a late start or a stall can't desync it),
   * a performance clock for silent entry or when playback never began.
   */
  const run = useCallback(() => {
    if (phaseRef.current !== "gate") return;
    go("play");
    const reduced = prefersReducedMotion();
    const a = clip.current;
    const t0 = performance.now();
    let fired = 0;
    let leaving = false;
    const tick = () => {
      const audible = !!a && !a.paused && a.currentTime > 0;
      const now = (audible ? a.currentTime * 1000 : performance.now() - t0) + LEAD_MS;
      while (fired < BEATS.length && now >= BEATS[fired]) {
        fired += 1;
        setBeat(fired);
        if (!reduced) fireGlitch(1, { silent: true, force: true });
      }
      if (!leaving && now >= HOLD_MS) {
        leaving = true;
        window.clearInterval(raf.current);
        go("out");
        markEntryReady();
        timers.current.push(window.setTimeout(finish, FADE_MS));
      }
    };
    // A short interval, not rAF: it keeps running in a backgrounded tab.
    raf.current = window.setInterval(tick, 16);
    tick();
  }, [finish, go]);

  const enter = useCallback(
    (withSound: boolean) => {
      if (phaseRef.current !== "gate") return;
      if (!withSound) {
        run();
        return;
      }
      void audio?.enable().catch(() => {});
      const a = clip.current;
      if (!a) {
        run();
        return;
      }
      a.currentTime = 0;
      a.volume = 0.9;
      a.addEventListener("playing", run, { once: true });
      a.play().catch(run);
      // Never wait on the audio element to start the lockup.
      timers.current.push(window.setTimeout(run, 700));
    },
    [audio, run],
  );

  // Click or key during the build: skip to the end once the lockup is whole.
  useEffect(() => {
    if (phase !== "play") return;
    const skip = () => {
      if (beat < 3) return;
      window.clearInterval(raf.current);
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      go("out");
      markEntryReady();
      timers.current.push(window.setTimeout(finish, FADE_MS));
    };
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    return () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, [phase, beat, finish, go]);

  if (phase === "done") return null;

  return (
    <div
      className="sl-intro"
      data-phase={phase}
      role={phase === "gate" ? "dialog" : "status"}
      aria-modal={phase === "gate" ? true : undefined}
      aria-label="SouthLight Interactive"
    >
      {phase === "gate" ? (
        <div className="sl-intro__gate">
          <ChromeMark className="sl-intro__gate-mark" />
          <p className="sl-intro__gate-text">SouthLight Interactive</p>
          <div className="sl-intro__actions">
            <button ref={startBtn} type="button" className="sl-intro__btn sl-intro__btn--solid" onClick={() => enter(true)}>
              Entrar com som
            </button>
            <button type="button" className="sl-intro__btn" onClick={() => enter(false)}>
              Entrar sem som
            </button>
          </div>
          <p className="sl-intro__hint">Feito para ser ouvido. Recomendamos fones.</p>
        </div>
      ) : (
        <div className="sl-intro__lockup" aria-hidden="true">
          <span className="sl-intro__mark" data-on={beat >= 3}>
            <ChromeMark />
          </span>
          <span className="sl-intro__word">
            <span className="sl-intro__part" data-on={beat >= 1}>
              South
            </span>
            <span className="sl-intro__part sl-intro__part--light" data-on={beat >= 2}>
              Light
            </span>
          </span>
          <span className="sl-intro__sub" data-on={beat >= 3}>
            Interactive
          </span>
        </div>
      )}
    </div>
  );
}
