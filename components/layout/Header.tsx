"use client";

import Link from "next/link";
import { useCurtain } from "@/components/studio-site/Curtain";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAudio } from "@/components/audio/AudioManager";
import AudioToggle from "@/components/audio/AudioToggle";
import LanguageToggle from "@/components/layout/LanguageToggle";
import { useLanguage } from "@/context/LanguageContext";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import { useActiveSection } from "@/hooks/useActiveSection";
import MobileMenu from "./MobileMenu";
import Navigation from "./Navigation";

export default function Header() {
  const { go } = useCurtain();
  const headerRef = useRef<HTMLElement>(null);
  const active = useActiveSection();
  const { setSection, play } = useAudio();
  const { t } = useLanguage();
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
          <span style={{ display: "inline-flex", alignItems: "center", gap: 18 }}>
          <a
            href="#top"
            className="brand-link"
            aria-label={t.nav.ariaBackToTop}
            data-cursor="TOP"
            onClick={(e) => {
              e.preventDefault();
              play("camNoise");
              scrollToSection("top");
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/brand/distimia-logo.svg" alt="Distimia" width={1675} height={592} style={{ height: 26, width: "auto" }} />
          </a>
          <Link className="technical-label" href="/" aria-label="Voltar ao estúdio SouthLight" data-cursor="STUDIO" onClick={(e) => { e.preventDefault(); go("/"); }}>
            ←<span className="back-text"> SouthLight</span>
          </Link>
          </span>

          <Navigation active={active} />

          <div className="header-tools">
            <LanguageToggle />
            <AudioToggle />
            <button
              type="button"
              className="menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              {t.nav.menuBtn}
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
