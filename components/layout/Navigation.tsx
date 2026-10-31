"use client";

import { navItems, type SectionId } from "@/lib/site-config";
import { useAudio } from "@/components/audio/AudioManager";
import { useLanguage } from "@/context/LanguageContext";
import { scrollToSection } from "@/components/motion/SmoothScroll";

export default function Navigation({ active }: { active: SectionId }) {
  const { play } = useAudio();
  const { t } = useLanguage();

  const labels: Record<string, string> = {
    studio: t.nav.studio,
    project: t.nav.project,
    philosophy: t.nav.philosophy,
    soundtrack: t.nav.soundtrack,
    contact: t.nav.contact,
  };

  return (
    <nav aria-label="Primary">
      <ul className="nav" role="list" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {navItems.map((item, i) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="nav__link"
              aria-current={active === item.id ? "true" : undefined}
              onPointerEnter={() => play("nav")}
              onClick={(e) => {
                e.preventDefault();
                play("camNoise");
                scrollToSection(item.id);
              }}
            >
              <span className="nav__index" aria-hidden="true">
                0{i + 1}
              </span>
              {labels[item.id] || item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
