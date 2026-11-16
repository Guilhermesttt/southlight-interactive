"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import LogoMark from "@/components/brand/LogoMark";

type TransitionPhase = "entering" | "idle" | "leaving";

interface TransitionContextValue {
  navigateWithTransition: (href: string, label?: string) => void;
  isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigateWithTransition: () => {},
  isTransitioning: false,
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

const COLUMNS = 5;
const CURTAIN_EASE = "cubic-bezier(0.77, 0, 0.175, 1)";

export default function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<TransitionPhase>("entering");
  const [revealed, setRevealed] = useState(false);
  const [label, setLabel] = useState("CARREGANDO ARQUIVO // GUILTY");
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t1 = window.setTimeout(() => setRevealed(true), reduced ? 0 : 40);
    const t2 = window.setTimeout(() => setPhase("idle"), reduced ? 0 : 780);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const navigateWithTransition = useCallback(
    (href: string, nextLabel?: string) => {
      if (href === pathname) return;
      clearTimers();

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        router.push(href);
        return;
      }

      setLabel(
        nextLabel ??
          (href.includes("guilty")
            ? "CARREGANDO ARQUIVO // GUILTY"
            : "TRANSIÇÃO // SOUTHLIGHT"),
      );
      setRevealed(false);
      setPhase("leaving");

      // Support native View Transitions when available alongside the curtain
      const t = window.setTimeout(() => {
        const docWithTransition = document as Document & {
          startViewTransition?: (cb: () => void) => void;
        };
        if (typeof docWithTransition.startViewTransition === "function") {
          docWithTransition.startViewTransition(() => router.push(href));
        } else {
          router.push(href);
        }
      }, 620);

      timersRef.current.push(t);
    },
    [pathname, router],
  );

  return (
    <TransitionContext.Provider
      value={{
        navigateWithTransition,
        isTransitioning: phase === "leaving",
      }}
    >
      {children}

      {phase !== "idle" && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[200] grid grid-cols-5 ${
            phase === "entering" ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          {Array.from({ length: COLUMNS }).map((_, index) => {
            const isUp = phase === "entering" && revealed;
            return (
              <div
                key={index}
                className="relative h-full w-full bg-[#0A0A0A] border-r border-[#536878]/25 last:border-r-0"
                style={{
                  transform: isUp ? "translateY(-102%)" : "translateY(0%)",
                  transitionProperty: "transform",
                  transitionDuration: "560ms",
                  transitionDelay: `${index * 45}ms`,
                  transitionTimingFunction: CURTAIN_EASE,
                }}
              >
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#536878]/20 to-transparent" />
              </div>
            );
          })}

          <div
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center transition-opacity duration-300"
            style={{
              opacity: phase === "leaving" ? 1 : revealed ? 0 : 1,
            }}
          >
            <div className="rounded-2xl border border-[#536878]/35 bg-[#0A0A0A]/90 px-6 py-5 shadow-2xl backdrop-blur-md flex flex-col items-center gap-3">
              <LogoMark size={52} className="text-[#E5E4E2]" />
              <span
                className="text-[11px] uppercase tracking-[0.26em] text-[#E5E4E2]/85"
                style={{ fontFamily: "var(--font-helvetica)" }}
              >
                {label}
              </span>
            </div>
          </div>
        </div>
      )}
    </TransitionContext.Provider>
  );
}
