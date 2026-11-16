"use client";

import { animated, useTransition } from "@react-spring/web";
import { navItems, siteConfig, type SectionId } from "@/lib/site-config";
import { useDialog } from "@/hooks/useDialog";
import { useModalCues } from "@/hooks/useModalCues";
import { useAudio } from "@/components/audio/AudioManager";
import { useLanguage } from "@/context/LanguageContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import AudioToggle from "@/components/audio/AudioToggle";
import LanguageToggle from "@/components/layout/LanguageToggle";

type Props = {
  open: boolean;
  onClose: () => void;
  active: SectionId;
};

/**
 * Full-screen editorial menu. React Spring's useTransition owns the
 * overlay lifecycle (mount → enter → leave → unmount).
 */
export default function MobileMenu({ open, onClose, active }: Props) {
  const reduced = useReducedMotion();
  const panelRef = useDialog(open, onClose);
  const { play } = useAudio();
  const { t } = useLanguage();
  useModalCues(open);

  const labels: Record<string, string> = {
    studio: t.nav.studio,
    project: t.nav.project,
    philosophy: t.nav.philosophy,
    soundtrack: t.nav.soundtrack,
    contact: t.nav.contact,
  };

  const transitions = useTransition(open, {
    from: { opacity: 0, blur: 8, y: 24 },
    enter: { opacity: 1, blur: 0, y: 0 },
    leave: { opacity: 0, blur: 6, y: 12 },
    config: { tension: 240, friction: 30 },
    immediate: reduced,
  });

  const go = (id: string) => {
    play("camNoise");
    onClose();
    // Wait for the scroll lock to release before scrolling.
    requestAnimationFrame(() => scrollToSection(id));
  };

  return transitions(
    (style, isOpen) =>
      isOpen && (
        <animated.div
          ref={panelRef}
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          id="mobile-menu"
          data-lenis-prevent
          style={{ opacity: style.opacity }}
        >
          <div className="overlay__top container">
            <span className="brand-link">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/brand/distimia-logo.svg" alt="Distimia" width={1675} height={592} style={{ height: 22, width: "auto" }} />
            </span>
            <button type="button" className="menu-btn" onClick={onClose} style={{ display: "inline-flex" }}>
              {t.project.closeModal || "Close"}
              <span aria-hidden="true">✕</span>
            </button>
          </div>

          <nav className="mobile-nav container" aria-label="Mobile">
            {navItems.map((item, i) => (
              <animated.a
                key={item.id}
                href={`#${item.id}`}
                className="mobile-nav__link"
                aria-current={active === item.id ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(item.id);
                }}
                style={{
                  opacity: style.opacity,
                  transform: style.y.to((y) => `translateY(${y * (1 + i * 0.5)}px)`),
                  filter: style.blur.to((b) => `blur(${b}px)`),
                }}
              >
                <span className="mobile-nav__num">0{i + 1}</span>
                <span className="mobile-nav__label">{labels[item.id] || item.label}</span>
              </animated.a>
            ))}
          </nav>

          <div className="overlay__foot container">
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <LanguageToggle />
              <AudioToggle />
            </div>
            <p className="technical-label">Est. {siteConfig.established}</p>
          </div>
        </animated.div>
      ),
  );
}
