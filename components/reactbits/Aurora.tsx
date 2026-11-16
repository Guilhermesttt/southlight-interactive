"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  createShaderProgram,
  FULLSCREEN_VERTEX_300,
  parseHexRgb,
} from "./shaderUtils";
import "./Aurora.css";

export interface AuroraProps {
  colorStops?: [string, string, string];
  amplitude?: number;
  blend?: number;
  speed?: number;
  mouseReact?: boolean;
  mouseInfluence?: number;
  opacity?: number;
  className?: string;
  style?: CSSProperties;
}

const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform float uAmplitude;
uniform float uBlend;
uniform float uOpacity;
uniform vec2 uMouse;
uniform float uMouseInfluence;
uniform vec3 uColor0;
uniform vec3 uColor1;
uniform vec3 uColor2;

out vec4 fragColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);

  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
  );
  vec3 m = max(
    0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
    0.0
  );
  m = m * m;
  m = m * m;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

vec3 sampleRamp(float factor) {
  float t = clamp(factor, 0.0, 1.0);
  if (t < 0.5) {
    return mix(uColor0, uColor1, smoothstep(0.0, 0.5, t));
  }
  return mix(uColor1, uColor2, smoothstep(0.5, 1.0, t));
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
  vec2 mouseOffset = (uMouse - 0.5) * uMouseInfluence;

  float drift = uTime * 0.11;
  float bandA = snoise(vec2(uv.x * 1.85 + drift + mouseOffset.x * 0.8, uv.y * 0.45 - drift * 0.35));
  float bandB = snoise(vec2(uv.x * 3.1 - drift * 0.55, uv.y * 0.85 + drift * 0.25 + mouseOffset.y * 0.5));
  float n = bandA * 0.65 + bandB * 0.35;

  float h1 = exp(n * 0.46 * uAmplitude);
  float curtain = uv.y - h1 * 0.58 + 0.28 + mouseOffset.y * 0.32;
  float intensity = smoothstep(0.18 - uBlend * 0.35, 0.72 + uBlend * 0.35, 1.0 - abs(curtain));

  float secondCurtain = uv.y - 0.62 + n * 0.22 * uAmplitude - mouseOffset.y * 0.2;
  float secondIntensity = smoothstep(0.05, 0.65, 1.0 - abs(secondCurtain)) * 0.65;

  float combined = clamp(intensity * 0.82 + secondIntensity * 0.55, 0.0, 1.0);
  vec3 rampColor = sampleRamp(clamp(uv.x * 0.82 + n * 0.22 + mouseOffset.x * 0.35, 0.0, 1.0));

  float grain = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.015;
  vec3 col = clamp(rampColor * (0.45 + combined * 0.85) + grain, 0.0, 1.0);
  float alpha = clamp(combined * uOpacity, 0.0, 1.0);

  fragColor = vec4(col * alpha, alpha);
}`;

const Aurora = ({
  colorStops = ["#0A0A0A", "#536878", "#E5E4E2"],
  amplitude = 1.0,
  blend = 0.55,
  speed = 0.6,
  mouseReact = true,
  mouseInfluence = 0.25,
  opacity = 1,
  className = "",
  style,
}: AuroraProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [generation, setGeneration] = useState(0);

  const settingsRef = useRef({
    targetColors: colorStops.map(parseHexRgb) as [
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ],
    amplitude,
    blend,
    speed,
    mouseReact,
    mouseInfluence,
    opacity,
  });

  useEffect(() => {
    settingsRef.current = {
      targetColors: colorStops.map(parseHexRgb) as [
        [number, number, number],
        [number, number, number],
        [number, number, number],
      ],
      amplitude,
      blend,
      speed,
      mouseReact,
      mouseInfluence,
      opacity,
    };
  }, [
    colorStops,
    amplitude,
    blend,
    speed,
    mouseReact,
    mouseInfluence,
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
    const compiled = gl ? createShaderProgram(gl, FULLSCREEN_VERTEX_300, FRAGMENT) : null;
    if (!gl || !compiled) return;

    const vao = gl.createVertexArray();
    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const currentColors: [
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ] = [
      [...settingsRef.current.targetColors[0]],
      [...settingsRef.current.targetColors[1]],
      [...settingsRef.current.targetColors[2]],
    ];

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

      const lerpFactor = 1 - Math.exp(-dt * 5.5);
      mouse.x += (mouse.tx - mouse.x) * lerpFactor;
      mouse.y += (mouse.ty - mouse.y) * lerpFactor;

      const colorLerp = 1 - Math.exp(-dt * 4.0);
      for (let c = 0; c < 3; c++) {
        for (let k = 0; k < 3; k++) {
          currentColors[c][k] +=
            (s.targetColors[c][k] - currentColors[c][k]) * colorLerp;
        }
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(compiled.program);
      gl.bindVertexArray(vao);

      const u = compiled.uniforms;
      gl.uniform2f(u.uResolution, canvas.width, canvas.height);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uAmplitude, s.amplitude);
      gl.uniform1f(u.uBlend, s.blend);
      gl.uniform1f(u.uOpacity, s.opacity);
      gl.uniform2f(u.uMouse, mouse.x, 1.0 - mouse.y);
      gl.uniform1f(u.uMouseInfluence, s.mouseReact ? s.mouseInfluence : 0);
      gl.uniform3fv(u.uColor0, currentColors[0]);
      gl.uniform3fv(u.uColor1, currentColors[1]);
      gl.uniform3fv(u.uColor2, currentColors[2]);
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
      if (!settingsRef.current.mouseReact) return;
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
      className={`aurora-container${className ? ` ${className}` : ""}`}
      style={style}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="aurora-canvas" />
    </div>
  );
};

export default Aurora;
