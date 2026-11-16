"use client";

import { useEffect, useState } from "react";
import { animated, useTransition } from "@react-spring/web";
import { scrollToSection, lockScroll } from "@/components/motion/SmoothScroll";
import { navLinks, studio } from "@/lib/studio-content";
import LogoMark from "@/components/brand/LogoMark";
import { useCurtain } from "./Curtain";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const { go } = useCurtain();

  const sheet = useTransition(open, {
    from: { y: 100 },
    enter: { y: 0 },
    leave: { y: 100 },
    config: { tension: 220, friction: 28 },
  });

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const ids = navLinks.map((l) => l.id);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    window.setTimeout(() => scrollToSection(id), open ? 250 : 0);
  };

  return (
    <>
      <header className="st-nav">
        <div className="st-nav__bar">
          <a href="#top" className="st-nav__brand" onClick={jump("top")} aria-label={`${studio.name} — início`}>
            <LogoMark size={22} />
            SouthLight
          </a>
          <ul className="st-nav__links">
            {navLinks.map((l) => (
              <li key={l.id}>
                <a
                  className="st-link"
                  href={`#${l.id}`}
                  aria-current={active === l.id}
                  onClick={jump(l.id)}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="st-nav__burger"
            aria-expanded={open}
            aria-controls="st-sheet"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Fechar" : "Menu"}
          </button>
        </div>
      </header>

      {sheet((s, show) =>
        show ? (
          <animated.nav
            id="st-sheet"
            className="st-sheet"
            aria-label="Navegação principal"
            style={{ transform: s.y.to((v) => `translate3d(0, ${v}%, 0)`) }}
          >
            {navLinks.map((l) => (
              <a key={l.id} href={`#${l.id}`} onClick={jump(l.id)}>
                {l.label}
              </a>
            ))}
            <a
              href="/guilty"
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                go("/guilty");
              }}
            >
              Guilty ↗
            </a>
          </animated.nav>
        ) : null,
      )}
    </>
  );
}
