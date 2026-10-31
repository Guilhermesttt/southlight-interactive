"use client";

import { useEffect } from "react";

export default function AmbientGlitchEffect() {
  useEffect(() => {
    const onScare = () => {
      const grain = document.querySelector(".grain");
      if (!grain) return;
      grain.classList.add("is-scared");
      const t = window.setTimeout(() => {
        grain.classList.remove("is-scared");
      }, 380);
      return () => window.clearTimeout(t);
    };

    window.addEventListener("ambient-scare", onScare);
    return () => window.removeEventListener("ambient-scare", onScare);
  }, []);

  return null;
}

