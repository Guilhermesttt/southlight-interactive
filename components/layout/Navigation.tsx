"use client";

import { navItems, type SectionId } from "@/lib/site-config";
import { useAudio } from "@/components/audio/AudioManager";
import { scrollToSection } from "@/components/motion/SmoothScroll";

export default function Navigation({ active }: { active: SectionId }) {
  const { play } = useAudio();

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
                play("sting");
                scrollToSection(item.id);
              }}
            >
              <span className="nav__index" aria-hidden="true">
                0{i + 1}
              </span>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
