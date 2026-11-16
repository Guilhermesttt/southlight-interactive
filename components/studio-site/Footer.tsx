"use client";

import CobWeb from "@/components/fx/CobWeb";
import Crack from "@/components/fx/Crack";
import { games, navLinks, studio } from "@/lib/studio-content";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import { useCurtain } from "./Curtain";

export default function Footer() {
  const { go } = useCurtain();

  return (
    <footer className="st-footer" id="contato" tabIndex={-1}>
      <CobWeb corner="tr" src="w113" opacity={0.3} width="min(44vw, 560px)" />
      <Crack side="l" top="64%" />
      <div className="wrap">
        <p className="mono" style={{ marginBottom: 24 }}>
          Jogo atual
        </p>
        <h2 className="st-footer__big">
          <a
            href="/distimia"
            data-cursor="Abrir"
            onClick={(e) => {
              e.preventDefault();
              go("/distimia");
            }}
          >
            Distimia <span className="st-arrow">↗</span>
          </a>
        </h2>
      </div>

      <div className="wrap">
        <div className="st-footer__cols">
          <div>
            <span className="mono">Navegação</span>
            <ul>
              {navLinks.map((l) => (
                <li key={l.id}>
                  <a
                    className="st-link"
                    href={`#${l.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(l.id);
                    }}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="mono">Jogos</span>
            <ul>
              {games.map((g) => (
                <li key={g.title}>
                  {g.title} <span style={{ color: "var(--st-mute)" }}>· {g.status}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="mono">Estúdio</span>
            <ul>
              <li>{studio.name}</li>
              <li style={{ color: "var(--st-mute)" }}>Terror independente · Est. {studio.est}</li>
            </ul>
          </div>
        </div>
        <div className="st-footer__legal mono">
          <span>© {studio.est} {studio.name}</span>
          <span>Todos os direitos reservados</span>
        </div>
      </div>
    </footer>
  );
}
