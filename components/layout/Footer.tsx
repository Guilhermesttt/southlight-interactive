"use client";

import Link from "next/link";
import { useCurtain } from "@/components/studio-site/Curtain";
import { navItems, siteConfig } from "@/lib/site-config";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import UnicornCanvas from "@/components/motion/UnicornCanvas";
import { useAudio } from "@/components/audio/AudioManager";
import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { go } = useCurtain();
  const { contactEmail, socials, established } = siteConfig;
  const { play } = useAudio();
  const { t, language } = useLanguage();
  const clickSound = () => play("gameStart");

  const navLabels: Record<string, string> = {
    studio: t.nav.studio,
    project: t.nav.project,
    philosophy: t.nav.philosophy,
    soundtrack: t.nav.soundtrack,
    contact: t.nav.contact,
  };

  return (
    <footer className="footer">
      {siteConfig.unicornEnabled && (
      <div className="container">
        <div className="footer__sequence media" aria-hidden="true">
          <div className="media__plate plate--signal" />
          <UnicornCanvas
            projectId={siteConfig.logoScene.projectId}
            containerId="logo-unicorn-scene"
            className="media__scene"
            altText="The SouthLight emblem as a glass lens over the studio name"
            lazyLoad
            dpi={1}
          />
        </div>
      </div>
      )}
      <div className="container grid-12 footer__grid">
        <div className="footer__brand">
          <span className="brand-link">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/brand/distimia-logo.svg" alt="Distimia" width={1675} height={592} style={{ height: 40, width: "auto" }} />
            <Link className="technical-label" href="/" style={{ marginLeft: 16 }} onClick={(e) => { e.preventDefault(); go("/"); }}>
              SouthLight Interactive
            </Link>
          </span>
          <p className="footer__closing">
            {language === "pt" ? "O sinal termina aqui." : "The signal ends here."}
          </p>
        </div>

        <nav className="footer__col" aria-label="Footer">
          <p className="technical-label">{language === "pt" ? "Índice" : "Index"}</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                clickSound();
                scrollToSection(item.id);
              }}
            >
              {navLabels[item.id] || item.label}
            </button>
          ))}
        </nav>

        <div className="footer__col">
          <p className="technical-label">{t.nav.contact}</p>
          {contactEmail ? (
            <a href={`mailto:${contactEmail}`} onClick={clickSound}>{contactEmail}</a>
          ) : (
            <span className="technical-label">
              {language === "pt" ? "Em breve" : "To be announced"}
            </span>
          )}
        </div>

        <div className="footer__col">
          <p className="technical-label">{language === "pt" ? "Redes" : "Follow"}</p>
          {socials.length ? (
            socials.map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="noreferrer" onClick={clickSound}>
                {s.label}
              </a>
            ))
          ) : (
            <span className="technical-label">
              {language === "pt" ? "Canais em breve" : "Channels soon"}
            </span>
          )}
        </div>

        <div className="footer__end">
          <p className="technical-label">
            © {established} SouthLight Interactive · {t.footer.tagline}
          </p>
          <p className="technical-label">
            {language === "pt" ? "A luz não é sua aliada." : "Light is not your ally."}
          </p>
        </div>
      </div>
    </footer>
  );
}
