"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAudio } from "@/components/audio/AudioManager";
import AudioToggle from "@/components/audio/AudioToggle";
import LogoMark, { Wordmark } from "@/components/brand/LogoMark";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import { useActiveSection } from "@/hooks/useActiveSection";
import MobileMenu from "./MobileMenu";
import Navigation from "./Navigation";

export default function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const active = useActiveSection();
  const { setSection } = useAudio();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setSection(active), [active, setSection]);

  // Scroll state is written straight to data attributes: no re-renders.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    let last = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      el.dataset.scrolled = String(y > 40);
      const goingDown = y > last + 4;
      const goingUp = y < last - 4;
      if (goingDown && y > window.innerHeight * 0.8) el.dataset.hidden = "true";
      else if (goingUp || y < 80) el.dataset.hidden = "false";
      last = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <>
      <header
        ref={headerRef}
        className="site-header"
        // Reveal the header if keyboard focus lands inside it while hidden.
        onFocus={(e) => (e.currentTarget.dataset.hidden = "false")}
      >
        <div className="site-header__inner container" data-intro="header">
          <a
            href="#top"
            className="brand-link"
            aria-label="SouthLight Interactive — back to top"
            data-cursor="TOP"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("top");
            }}
          >
            <LogoMark size={28} />
            <Wordmark />
          </a>

          <Navigation active={active} />

          <div className="header-tools">
            <AudioToggle />
            <button
              type="button"
              className="menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              Menu
              <span className="menu-btn__bars" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} active={active} />
    </>
  );
}
