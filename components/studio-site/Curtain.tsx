"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import LogoMark from "@/components/brand/LogoMark";
import { fireGlitch } from "@/lib/glitch";
import { useSfx } from "@/components/fx/useSfx";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

type Ctx = { go: (href: string) => void };
/** True once any Curtain has mounted in this tab (client navigations reuse it). */
let booted = false;

const COLS = 5;
const CurtainContext = createContext<Ctx>({ go: () => {} });
export const useCurtain = () => useContext(CurtainContext);

/** What shows on the black: the destination's own mark. */
function Emblem({ path, variant }: { path: string; variant: string }) {
  if (path.startsWith("/distimia")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={`st-em st-em--h ${variant}`}
        src="/assets/brand/distimia-logo.svg"
        alt=""
        width={1675}
        height={592}
        style={{ height: "clamp(56px, 9vw, 96px)", width: "auto" }}
      />
    );
  }
  if (path.startsWith("/guilty")) {
    return <span className={`st-em st-em--h st-em--word ${variant}`}>Guilty</span>;
  }
  return <LogoMark size={76} className={`st-em st-em--v ${variant}`} />;
}

/**
 * Page transitions. Leaving: five black columns sweep up with the
 * destination's emblem. Arriving: the emblem holds, then the columns lift
 * away. The arrival layer is pure CSS so a slow hydration can never leave
 * the page covered.
 */
export default function Curtain({ children, arrival = true }: { children: ReactNode; arrival?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [target, setTarget] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const [again] = useState(() => booted);
  const play = useSfx();

  useEffect(() => {
    booted = true;
    // Back/forward cache or same-route return: reset.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTarget(null);
  }, [pathname]);

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const go = useCallback(
    (href: string) => {
      if (href === pathname || target) return;
      if (prefersReducedMotion()) {
        router.push(href);
        return;
      }
      play("transition");
      fireGlitch(2, { silent: true, force: true });
      setTarget(href);
      timer.current = window.setTimeout(() => router.push(href), 950);
    },
    [pathname, router, target, play],
  );

  const cols = Array.from({ length: COLS }, (_, i) => i);

  return (
    <CurtainContext.Provider value={{ go }}>
      {children}

      {arrival && (
        <div className={`st-load ${again ? "st-load--again" : "st-load--first"}`} aria-hidden="true">
          {cols.map((i) => (
            <span key={i} className="st-load__col" style={{ ["--i" as string]: i }} />
          ))}
          <div className="st-load__em">
            <Emblem path={pathname} variant={again ? "st-em--still" : ""} />
          </div>
        </div>
      )}

      <div className="st-curtain" data-on={target ? "true" : "false"} aria-hidden="true">
        {cols.map((i) => (
          <span key={i} className="st-curtain__col" style={{ ["--i" as string]: i }} />
        ))}
        <div className="st-curtain__em">
          <Emblem path={target ?? "/"} variant="st-em--still" />
        </div>
      </div>
    </CurtainContext.Provider>
  );
}
