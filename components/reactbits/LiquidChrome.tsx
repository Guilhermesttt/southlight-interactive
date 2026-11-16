"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createShaderProgram, FULLSCREEN_VERTEX_300 } from "./shaderUtils";
import "./LiquidChrome.css";

export interface LiquidChromeProps {
  baseColor?: [number, number, number];
  accentColor?: [number, number, number];
  highlightColor?: [number, number, number];
  speed?: number;
  amplitude?: number;
  frequencyX?: number;
  frequencyY?: number;
  interactive?: boolean;
  opacity?: number;
  className?: string;
  style?: CSSProperties;
}

const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uBaseColor;
uniform vec3 uAccentColor;
uniform vec3 uHighlightColor;
uniform float uAmplitude;
uniform float uFrequencyX;
uniform float uFrequencyY;
uniform vec2 uMouse;
uniform float uMouseActive;
uniform float uOpacity;
uniform vec3 uRipple;

out vec4 fragColor;

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 uv = (gl_FragCoord.xy / max(uResolution, vec2(1.0)) - 0.5) * 2.0 * aspect;

  vec2 mouseVec = (uMouse - 0.5) * 2.0 * aspect;
  vec2 diff = uv - mouseVec;
  float dist = length(diff);
  float wave = sin(dist * 10.0 - uTime * 3.2) * exp(-dist * 2.4) * uMouseActive * 0.14;
  uv += normalize(diff + 1e-4) * wave;

  if (uRipple.z > 0.0) {
    vec2 rVec = (uRipple.xy - 0.5) * 2.0 * aspect;
    float rDist = length(uv - rVec);
    float ring = sin(rDist * 14.0 - uRipple.z * 8.0) * exp(-rDist * 2.5) * exp(-uRipple.z * 1.4);
    uv += normalize(uv - rVec + 1e-4) * ring * 0.2;
  }

  for (float i = 1.0; i < 8.0; i++) {
    uv.x += (uAmplitude / i) * cos(i * uFrequencyX * uv.y + uTime + uMouse.x * 1.4);
    uv.y += (uAmplitude / i) * sin(i * uFrequencyY * uv.x + uTime * 0.9 + uMouse.y * 1.4);
  }

  float foldA = clamp(0.5 + 0.5 * sin(uv.x * 1.65 + uv.y * 1.25), 0.0, 1.0);
  float foldB = clamp(0.5 + 0.5 * cos(uv.y * 2.1 - uv.x * 1.35 + 0.8), 0.0, 1.0);
  float spec = pow(foldA * foldB, 2.2);

  vec3 col = mix(uBaseColor, uAccentColor, smoothstep(0.15, 0.85, foldA));
  col = mix(col, uHighlightColor, smoothstep(0.25, 0.95, spec));

  fragColor = vec4(col * uOpacity, uOpacity);
}`;

const LiquidChrome = ({
  baseColor = [0.04, 0.04, 0.045],
  accentColor = [0.325, 0.408, 0.471],
  highlightColor = [0.898, 0.894, 0.886],
  speed = 0.25,
  amplitude = 0.4,
  frequencyX = 2.6,
  frequencyY = 2.2,
  interactive = true,
  opacity = 1,
  className = "",
  style,
}: LiquidChromeProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [generation, setGeneration] = useState(0);

  const settingsRef = useRef({
    baseColor,
    accentColor,
    highlightColor,
    speed,
    amplitude,
    frequencyX,
    frequencyY,
    interactive,
    opacity,
  });

  useEffect(() => {
    settingsRef.current = {
      baseColor,
      accentColor,
      highlightColor,
      speed,
      amplitude,
      frequencyX,
      frequencyY,
      interactive,
      opacity,
    };
  }, [
    baseColor,
    accentColor,
    highlightColor,
    speed,
    amplitude,
    frequencyX,
    frequencyY,
    interactive,
    opacity,
  ]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    const compiled = gl
      ? createShaderProgram(gl, FULLSCREEN_VERTEX_300, FRAGMENT)
      : null;
    if (!gl || !compiled) return;

    const vao = gl.createVertexArray();
    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: 0 };
    const ripple = { x: 0.5, y: 0.5, age: 0 };
    let time = 0;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    let pageVisible = document.visibilityState !== "hidden";
    let lost = false;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    const draw = (now: number) => {
      raf = 0;
      if (lost) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      const s = settingsRef.current;
      time += dt * s.speed * (reduced ? 0.15 : 1);

      const lerp = 1 - Math.exp(-dt * 6);
      mouse.x += (mouse.tx - mouse.x) * lerp;
      mouse.y += (mouse.ty - mouse.y) * lerp;

      if (ripple.age > 0) {
        ripple.age += dt;
        if (ripple.age > 2.2) ripple.age = 0;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(compiled.program);
      gl.bindVertexArray(vao);

      const u = compiled.uniforms;
      gl.uniform2f(u.uResolution, canvas.width, canvas.height);
      gl.uniform1f(u.uTime, time);
      gl.uniform3fv(u.uBaseColor, s.baseColor);
      gl.uniform3fv(u.uAccentColor, s.accentColor);
      gl.uniform3fv(u.uHighlightColor, s.highlightColor);
      gl.uniform1f(u.uAmplitude, s.amplitude);
      gl.uniform1f(u.uFrequencyX, s.frequencyX);
      gl.uniform1f(u.uFrequencyY, s.frequencyY);
      gl.uniform2f(u.uMouse, mouse.x, 1.0 - mouse.y);
      gl.uniform1f(u.uMouseActive, s.interactive ? mouse.active : 0);
      gl.uniform1f(u.uOpacity, s.opacity);
      gl.uniform3f(u.uRipple, ripple.x, 1.0 - ripple.y, ripple.age);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (!reduced && visible && pageVisible) {
        raf = requestAnimationFrame(draw);
      }
    };

    const wake = () => {
      if (raf || lost || !visible || !pageVisible) return;
      last = performance.now();
      raf = requestAnimationFrame(draw);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!settingsRef.current.interactive) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      mouse.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      mouse.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      mouse.active = inside ? 1 : 0.25;
      if (reduced) wake();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!settingsRef.current.interactive || reduced) return;
      const rect = container.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        return;
      }
      ripple.x = (e.clientX - rect.left) / Math.max(1, rect.width);
      ripple.y = (e.clientY - rect.top) / Math.max(1, rect.height);
      ripple.age = 0.001;
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onRestored = () => setGeneration((v) => v + 1);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      wake();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) wake();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    intersectionObserver.observe(container);

    const onVisibility = () => {
      pageVisible = document.visibilityState !== "hidden";
      if (pageVisible) wake();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    resize();
    wake();

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (!gl.isContextLost()) {
        gl.deleteVertexArray(vao);
        gl.deleteProgram(compiled.program);
      }
    };
  }, [generation]);

  return (
    <div
      ref={containerRef}
      className={`liquid-chrome-container${className ? ` ${className}` : ""}`}
      style={style}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="liquid-chrome-canvas" />
    </div>
  );
};

export default LiquidChrome;
