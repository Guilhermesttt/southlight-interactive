"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type UnicornScene = {
  destroy: () => void;
  setVariable?: (name: string, value: number) => unknown;
};

declare global {
  interface Window {
    UnicornStudio?: {
      isInitialized?: boolean;
      addScene?: (opts: Record<string, unknown>) => Promise<UnicornScene>;
    };
  }
}

export type UnicornCanvasHandle = {
  setVariables: (vars: Record<string, number>) => void;
};

const SDK_SRC = `https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v${siteConfig.unicornSdkVersion}/dist/unicornStudio.umd.js`;

let sdkPromise: Promise<void> | null = null;
function loadSdk() {
  if (window.UnicornStudio?.addScene) return Promise.resolve();
  sdkPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SDK_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      sdkPromise = null;
      reject(new Error("Unicorn Studio SDK failed to load"));
    };
    document.head.appendChild(s);
  });
  return sdkPromise;
}

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Props = {
  projectId: string;
  /** Element id the SDK mounts into; must be unique on the page. */
  containerId: string;
  className?: string;
  altText: string;
  /** Defer resource creation until the scene nears the viewport. */
  lazyLoad?: boolean;
  dpi?: number;
  /** Called once the scene renders, fails, or is skipped (fallback shown). */
  onSettled?: () => void;
};

/**
 * Isolated Unicorn Studio canvas. The SDK owns its renderer and render loop
 * and stops drawing while off-screen; React only mounts/destroys it and GSAP
 * may drive its published variables. Callers paint a static fallback
 * underneath, which is all that shows on touch/small screens, reduced
 * motion, Save-Data, or without WebGL.
 */
const UnicornCanvas = forwardRef<UnicornCanvasHandle, Props>(function UnicornCanvas(
  { projectId, containerId, className, altText, lazyLoad = false, dpi = 1.25, onSettled },
  ref,
) {
  const settledRef = useRef(onSettled);
  useEffect(() => {
    settledRef.current = onSettled;
  }, [onSettled]);

  const reduced = useReducedMotion();
  const compact = useMediaQuery("(max-width: 768px), (pointer: coarse)");
  const sceneRef = useRef<UnicornScene | null>(null);
  const [ready, setReady] = useState(false);
  const enabled = siteConfig.unicornEnabled && !reduced && !compact;

  useImperativeHandle(ref, () => ({
    setVariables(vars) {
      const scene = sceneRef.current;
      if (!scene?.setVariable) return;
      for (const [k, v] of Object.entries(vars)) scene.setVariable(k, v);
    },
  }));

  useEffect(() => {
    const settle = () => settledRef.current?.();
    if (!enabled) {
      settle();
      return;
    }
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || !supportsWebGL()) {
      settle();
      return;
    }

    let cancelled = false;
    loadSdk()
      .then(() =>
        window.UnicornStudio!.addScene!({
          elementId: containerId,
          projectId,
          scale: 1,
          dpi,
          fps: 60,
          lazyLoad,
          altText,
          ariaLabel: "Decorative atmospheric background",
        }),
      )
      .then((scene) => {
        if (cancelled) {
          scene.destroy();
          return;
        }
        sceneRef.current = scene;
        setReady(true);
        settle();
      })
      .catch(() => {
        // The static fallback stays visible.
        settle();
      });

    return () => {
      cancelled = true;
      sceneRef.current?.destroy();
      sceneRef.current = null;
      setReady(false);
    };
  }, [enabled, projectId, containerId, lazyLoad, dpi, altText]);

  if (!enabled) return null;
  return <div id={containerId} className={className} data-ready={ready} aria-hidden="true" />;
});

export default UnicornCanvas;
