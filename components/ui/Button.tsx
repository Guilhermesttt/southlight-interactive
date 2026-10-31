"use client";

import { animated, useSpring } from "@react-spring/web";
import { forwardRef, type ReactNode } from "react";
import { useAudio } from "@/components/audio/AudioManager";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Props = {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "line" | "solid";
  arrow?: "down" | "right";
  cursor?: string;
  magnetic?: boolean;
  disabled?: boolean;
  "aria-haspopup"?: "dialog";
  "aria-expanded"?: boolean;
};

const STRENGTH = 0.22;
const MAX_SHIFT = 10;

/**
 * React Spring owns this element's transform (magnetic offset + hover/press
 * scale). Parents animating with GSAP must target a wrapper, not the button.
 */
const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, Props>(function Button(
  { children, onClick, href, variant = "line", arrow, cursor, magnetic = true, disabled, ...aria },
  ref,
) {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const { play } = useAudio();
  const live = magnetic && fine && !reduced && !disabled;

  const [style, api] = useSpring(() => ({
    x: 0,
    y: 0,
    scale: 1,
    config: { tension: 260, friction: 22 },
  }));

  const handlers = live
    ? {
        onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
          const r = e.currentTarget.getBoundingClientRect();
          const clamp = (v: number) => Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, v));
          api.start({
            x: clamp((e.clientX - (r.left + r.width / 2)) * STRENGTH),
            y: clamp((e.clientY - (r.top + r.height / 2)) * STRENGTH),
          });
        },
        onPointerEnter: () => {
          api.start({ scale: 1.025 });
          play("hover");
        },
        onPointerLeave: () => api.start({ x: 0, y: 0, scale: 1 }),
        onPointerDown: () => api.start({ scale: 0.97 }),
        onPointerUp: () => api.start({ scale: 1.025 }),
      }
    : {};

  const className = `btn${variant === "solid" ? " btn--solid" : ""}`;
  const content = (
    <>
      <span className="btn__indicator" aria-hidden="true" />
      <span>{children}</span>
      {arrow && (
        <span className={`btn__arrow btn__arrow--${arrow}`} aria-hidden="true">
          {arrow === "down" ? "↓" : "→"}
        </span>
      )}
    </>
  );

  const shared = {
    className,
    style,
    "data-cursor": cursor,
    ...handlers,
  };

  const handleClick = () => {
    if (disabled) {
      play("denied");
      return;
    }
    play("press");
    onClick?.();
  };

  if (href) {
    return (
      <animated.a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        onClick={handleClick}
        aria-disabled={disabled || undefined}
        {...shared}
      >
        {content}
      </animated.a>
    );
  }

  return (
    <animated.button
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      onClick={handleClick}
      // aria-disabled keeps it focusable and clickable, so it can answer
      // with the "access denied" cue instead of silently ignoring input.
      aria-disabled={disabled || undefined}
      {...aria}
      {...shared}
    >
      {content}
    </animated.button>
  );
});

export default Button;
