"use client";

import { navItems, siteConfig } from "@/lib/site-config";
import LogoMark, { Wordmark } from "@/components/brand/LogoMark";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import UnicornCanvas from "@/components/motion/UnicornCanvas";
import { useAudio } from "@/components/audio/AudioManager";

export default function Footer() {
  const { contactEmail, socials, established, tagline } = siteConfig;
  const { play } = useAudio();
  const sting = () => play("sting");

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
            <LogoMark size={40} />
            <Wordmark />
          </span>
          <p className="footer__closing">The signal ends here.</p>
        </div>

        <nav className="footer__col" aria-label="Footer">
          <p className="technical-label">Index</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sting();
                scrollToSection(item.id);
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="footer__col">
          <p className="technical-label">Contact</p>
          {contactEmail ? (
            <a href={`mailto:${contactEmail}`} onClick={sting}>{contactEmail}</a>
          ) : (
            <span className="technical-label">To be announced</span>
          )}
        </div>

        <div className="footer__col">
          <p className="technical-label">Follow</p>
          {socials.length ? (
            socials.map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="noreferrer" onClick={sting}>
                {s.label}
              </a>
            ))
          ) : (
            <span className="technical-label">Channels soon</span>
          )}
        </div>

        <div className="footer__end">
          <p className="technical-label">
            © {established} SouthLight Interactive · {tagline}
          </p>
          <p className="technical-label">Light is not your ally.</p>
        </div>
      </div>
    </footer>
  );
}
