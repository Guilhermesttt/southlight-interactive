"use client";

import { useRef, type ReactNode } from "react";
import { animated, useSpring } from "@react-spring/web";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Pulls its child a few pixels toward the pointer (React Spring). */
export default function Magnetic({ children, strength = 0.25 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const [s, api] = useSpring(() => ({ x: 0, y: 0, config: { tension: 260, friction: 18 } }));
  const on = fine && !reduced;

  return (
    <animated.span
      ref={ref}
      style={{ display: "inline-block", x: s.x, y: s.y }}
      onPointerMove={
        on
          ? (e) => {
              const r = ref.current!.getBoundingClientRect();
              api.start({
                x: (e.clientX - (r.left + r.width / 2)) * strength,
                y: (e.clientY - (r.top + r.height / 2)) * strength,
              });
            }
          : undefined
      }
      onPointerLeave={on ? () => api.start({ x: 0, y: 0 }) : undefined}
    >
      {children}
    </animated.span>
  );
}
