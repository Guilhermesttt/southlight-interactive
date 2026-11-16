"use client";

import Crack from "@/components/fx/Crack";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { revealSection } from "@/lib/animations/scroll-animations";
import { ambientVideos, siteConfig } from "@/lib/site-config";
import AmbientVideo from "@/components/motion/AmbientVideo";
import UnicornCanvas from "@/components/motion/UnicornCanvas";
import AnimatedText from "@/components/ui/AnimatedText";
import Button from "@/components/ui/Button";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";

export default function ContactSection() {
  const root = useRef<HTMLElement>(null);
  const { t, language } = useLanguage();
  const email = siteConfig.contactEmail;

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        revealSection(root.current!, "top 60%");
        gsap.fromTo(
          ".contact__light",
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 90%", end: "top 20%", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="contact" className="section contact" tabIndex={-1} aria-labelledby="contact-title">
      <Crack side="r" top="40%" />
      <div className="contact__light" aria-hidden="true">
        <div className="media__plate plate--signal" style={{ inset: 0 }} />
        {!siteConfig.unicornEnabled && (
          <AmbientVideo src={ambientVideos.noise.src} poster={ambientVideos.noise.poster} className="contact__noise" />
        )}
        <UnicornCanvas
          projectId={siteConfig.signalScene.projectId}
          containerId="signal-unicorn-scene"
          className="hero__scene"
          altText="Slow dark smoke crossed by faint signal lines"
          lazyLoad
          dpi={1}
        />
        <div className="hero__vignette" />
      </div>

      <div className="container contact__inner">
        <SectionLabel index="05" label={t.contact.label} meta={t.contact.meta} />
        <div className="rule" data-reveal="rule" />

        <AnimatedText
          id="contact-title"
          className="hero-title"
          lines={[
            t.contact.title1,
            t.contact.title2,
            <span key="u" className="serif">
              {t.contact.title3}
            </span>,
          ]}
        />

        <div className="contact__row">
          <p className="body" data-reveal="fade">
            {t.contact.body}
          </p>
          <div data-reveal="fade">
            {email ? (
              <Button href={`mailto:${email}`} arrow="right" cursor="WRITE">
                {t.contact.sendSignal}
              </Button>
            ) : (
              <>
                <Button arrow="right" disabled magnetic={false}>
                  {t.contact.sendSignal}
                </Button>
                <p className="technical-label contact__note">
                  {language === "pt" ? "Canal de comunicação em breve" : "Contact channel opening soon"}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
