"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface DecryptedTextProps {
  text: string;
  speed?: number;
  maxIterations?: number;
  sequential?: boolean;
  revealDirection?: "start" | "end" | "center";
  characters?: string;
  animateOn?: "view" | "hover" | "both";
  className?: string;
  encryptedClassName?: string;
  style?: CSSProperties;
}

const DEFAULT_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789//_#[]";

const DecryptedText = ({
  text,
  speed = 38,
  maxIterations = 10,
  sequential = true,
  revealDirection = "start",
  characters = DEFAULT_CHARS,
  animateOn = "both",
  className = "",
  encryptedClassName = "opacity-75 text-[#A6B7C5]",
  style,
}: DecryptedTextProps) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [displayText, setDisplayText] = useState(text);
  const [isScrambling, setIsScrambling] = useState(false);
  const timerRef = useRef<number | null>(null);
  const hasViewedRef = useRef(false);
  const reduced = useReducedMotion();

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const getNextRevealIndex = useCallback(
    (revealed: Set<number>, length: number): number => {
      if (revealDirection === "end") {
        for (let i = length - 1; i >= 0; i--) {
          if (!revealed.has(i)) return i;
        }
      } else if (revealDirection === "center") {
        const mid = Math.floor(length / 2);
        for (let offset = 0; offset <= mid; offset++) {
          const right = mid + offset;
          if (right < length && !revealed.has(right)) return right;
          const left = mid - offset;
          if (left >= 0 && !revealed.has(left)) return left;
        }
      } else {
        for (let i = 0; i < length; i++) {
          if (!revealed.has(i)) return i;
        }
      }
      return -1;
    },
    [revealDirection]
  );

  const runScramble = useCallback(() => {
    clearTimer();
    if (reduced || !text) {
      setDisplayText(text);
      setIsScrambling(false);
      return;
    }

    const revealed = new Set<number>();
    const nonSpaceCount = text.replace(/\s/g, "").length;
    let iteration = 0;

    setIsScrambling(true);

    timerRef.current = window.setInterval(() => {
      if (sequential) {
        if (revealed.size < text.length) {
          let nextIdx = getNextRevealIndex(revealed, text.length);
          while (nextIdx !== -1 && text[nextIdx] === " ") {
            revealed.add(nextIdx);
            nextIdx = getNextRevealIndex(revealed, text.length);
          }
          if (nextIdx !== -1) {
            revealed.add(nextIdx);
          }
        }
      } else {
        iteration += 1;
      }

      const scrambled = text
        .split("")
        .map((char, idx) => {
          if (char === " ") return " ";
          if (sequential ? revealed.has(idx) : iteration >= maxIterations) {
            return char;
          }
          return characters.charAt(Math.floor(Math.random() * characters.length));
        })
        .join("");

      setDisplayText(scrambled);

      const done = sequential
        ? revealed.size >= text.length || nonSpaceCount === 0
        : iteration >= maxIterations;

      if (done) {
        clearTimer();
        setDisplayText(text);
        setIsScrambling(false);
      }
    }, Math.max(18, speed));
  }, [
    text,
    speed,
    maxIterations,
    sequential,
    characters,
    reduced,
    clearTimer,
    getNextRevealIndex,
  ]);

  useEffect(() => {
    const startId = window.setTimeout(() => {
      if (reduced) {
        setDisplayText(text);
        setIsScrambling(false);
        return;
      }
      if (animateOn === "hover") {
        setDisplayText(text);
        setIsScrambling(false);
      } else if (hasViewedRef.current) {
        runScramble();
      }
    }, 0);

    return () => {
      window.clearTimeout(startId);
      clearTimer();
    };
  }, [text, animateOn, reduced, runScramble, clearTimer]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || (animateOn !== "view" && animateOn !== "both")) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasViewedRef.current) {
            hasViewedRef.current = true;
            runScramble();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimer();
    };
  }, [animateOn, runScramble, clearTimer]);

  const handlePointerEnter = () => {
    if (animateOn === "hover" || animateOn === "both") {
      runScramble();
    }
  };

  return (
    <span
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      className={`inline-block ${className}`}
      style={style}
    >
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className={isScrambling ? encryptedClassName : undefined}
      >
        {displayText}
      </span>
    </span>
  );
};

export default DecryptedText;
