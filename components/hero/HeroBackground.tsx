"use client";

import { useEffect } from "react";
import { completeTask } from "@/lib/intro";
import { ambientVideos, siteConfig } from "@/lib/site-config";
import UnicornCanvas from "@/components/motion/UnicornCanvas";
import LightRays from "@/components/reactbits/LightRays";
import AmbientVideo from "@/components/motion/AmbientVideo";

const markSceneLoaded = () => completeTask("scene");

/**
 * Hero atmosphere. React Bits' LightRays casts a cold beam from above that
 * leans toward the cursor; the static CSS beam sits underneath as the
 * fallback. Unicorn is used instead only when its plan allows unbranded embeds.
 */
export default function HeroBackground() {
  // The rays draw immediately, so the loader's "environment" step is done.
  useEffect(() => {
    if (!siteConfig.unicornEnabled) markSceneLoaded();
  }, []);

  return (
    <>
      <div className="hero__fallback" aria-hidden="true" />
      <AmbientVideo
        src={ambientVideos.hero.src}
        poster={ambientVideos.hero.poster}
        className="hero__video-layer"
        eager
      />
      {siteConfig.unicornEnabled ? (
        <UnicornCanvas
          projectId={siteConfig.heroScene.projectId}
          containerId="hero-unicorn-scene"
          className="hero__scene"
          altText="A single beam of cold light cutting through darkness"
          onSettled={markSceneLoaded}
        />
      ) : (
          <LightRays
            className="hero__rays"
            raysOrigin="top-center"
            raysColor="#c9d4d6"
            raysSpeed={0.55}
            lightSpread={0.85}
            rayLength={1.7}
            rayDensity={0.9}
            glow={0.6}
            haze={0.5}
            intensity={1}
            saturation={0.4}
            followMouse
            mouseInfluence={0.08}
            cursorShadow={false}
            clickPulse={false}
            noiseAmount={0.12}
            distortion={0.04}
            maxDevicePixelRatio={1.25}
          />
      )}
      {/* Keeps the beam below the headline's contrast threshold. */}
      <div className="hero__scene-dim" aria-hidden="true" />
    </>
  );
}
