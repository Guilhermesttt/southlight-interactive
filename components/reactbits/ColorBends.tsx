"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  createShaderProgram,
  FULLSCREEN_VERTEX_300,
  parseHexRgb,
} from "./shaderUtils";
import "./ColorBends.css";

export interface ColorBendsProps {
  colors?: [string, string, string, string];
  speed?: number;
  scale?: number;
  warpStrength?: number;
  mouseInfluence?: number;
  noise?: number;
  opacity?: number;
  className?: string;
  style?: CSSProperties;
}

const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform float uScale;
uniform float uWarpStrength;
uniform float uMouseInfluence;
uniform float uNoise;
uniform float uOpacity;
uniform vec2 uMouse;
uniform vec3 uColor0;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;

out vec4 fragColor;

vec2 rotate2D(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c) * p;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = ((gl_FragCoord.xy / max(uResolution, vec2(1.0))) - 0.5) * uScale * aspect;

  vec2 mouseDelta = (uMouse - 0.5) * uMouseInfluence;
  p += mouseDelta * 0.45;
  p = rotate2D(p, uTime * 0.08 + length(mouseDelta) * 0.35);

  for (int i = 0; i < 4; i++) {
    float fi = float(i + 1);
    p.x += (0.28 * uWarpStrength / fi) * sin(p.y * (1.8 * fi) + uTime * 0.55 + fi);
    p.y += (0.28 * uWarpStrength / fi) * cos(p.x * (1.6 * fi) - uTime * 0.48 + fi * 1.3);
  }

  float w1 = 0.5 + 0.5 * sin(p.x * 2.4 + p.y * 1.3 + uTime * 0.3);
  float w2 = 0.5 + 0.5 * cos(p.y * 2.7 - p.x * 1.4 - uTime * 0.25);
  float w3 = smoothstep(0.15, 0.9, sin((p.x + p.y) * 2.2) * 0.5 + 0.5);

  vec3 col = mix(uColor0, uColor1, w1);
  col = mix(col, uColor2, w2 * 0.72);
  col = mix(col, uColor3, pow(w3 * w1, 2.0) * 0.45);

  float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * uNoise;
  col = clamp(col + dither, 0.0, 1.0);

  fragColor = vec4(col * uOpacity, uOpacity);
}`;

const ColorBends = ({
  colors = ["#0A0A0A", "#536878", "#1b2630", "#E5E4E2"],
  speed = 0.35,
  scale = 1.1,
  warpStrength = 1.15,
  mouseInfluence = 0.3,
  noise = 0.04,
  opacity = 1,
  className = "",
  style,
}: ColorBendsProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [generation, setGeneration] = useState(0);

  const settingsRef = useRef({
    colors: colors.map(parseHexRgb) as [
      [number, number, number],
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ],
    speed,
    scale,
    warpStrength,
    mouseInfluence,
    noise,
    opacity,
  });

  useEffect(() => {
    settingsRef.current = {
      colors: colors.map(parseHexRgb) as [
        [number, number, number],
        [number, number, number],
        [number, number, number],
        [number, number, number],
      ],
      speed,
      scale,
      warpStrength,
      mouseInfluence,
      noise,
      opacity,
    };
  }, [colors, speed, scale, warpStrength, mouseInfluence, noise, opacity]);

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

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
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

      const lerp = 1 - Math.exp(-dt * 5.0);
      mouse.x += (mouse.tx - mouse.x) * lerp;
      mouse.y += (mouse.ty - mouse.y) * lerp;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(compiled.program);
      gl.bindVertexArray(vao);

      const u = compiled.uniforms;
      gl.uniform2f(u.uResolution, canvas.width, canvas.height);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uScale, s.scale);
      gl.uniform1f(u.uWarpStrength, s.warpStrength);
      gl.uniform1f(u.uMouseInfluence, s.mouseInfluence);
      gl.uniform1f(u.uNoise, s.noise);
      gl.uniform1f(u.uOpacity, s.opacity);
      gl.uniform2f(u.uMouse, mouse.x, 1.0 - mouse.y);
      gl.uniform3fv(u.uColor0, s.colors[0]);
      gl.uniform3fv(u.uColor1, s.colors[1]);
      gl.uniform3fv(u.uColor2, s.colors[2]);
      gl.uniform3fv(u.uColor3, s.colors[3]);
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
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      mouse.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      mouse.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      if (reduced) wake();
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
      className={`color-bends-container${className ? ` ${className}` : ""}`}
      style={style}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="color-bends-canvas" />
    </div>
  );
};

export default ColorBends;
