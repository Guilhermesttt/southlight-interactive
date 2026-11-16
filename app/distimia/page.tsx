import type { Metadata } from "next";
import AudioManager from "@/components/audio/AudioManager";
import { LanguageProvider } from "@/context/LanguageContext";
import ContactSection from "@/components/contact/ContactSection";
import Hero from "@/components/hero/Hero";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import CustomCursor from "@/components/motion/CustomCursor";
import Preloader from "@/components/motion/Preloader";
import SmoothScroll from "@/components/motion/SmoothScroll";
import PhilosophySection from "@/components/philosophy/PhilosophySection";
import ProjectSection from "@/components/project/ProjectSection";
import StudioSection from "@/components/studio/StudioSection";
import Curtain from "@/components/studio-site/Curtain";
import AmbientGlitchEffect from "@/components/motion/AmbientGlitchEffect";

import "../studio.css";

export const metadata: Metadata = {
  title: "Distimia — Terror atmosférico | SouthLight Interactive",
  description:
    "Distimia é um terror psicológico em primeira pessoa centrado em paranoia, deterioração da memória e áudio espacial. Em produção pela SouthLight Interactive.",
};

export default function DistimiaPage() {
  return (
    <Curtain arrival={false}>
    <LanguageProvider>
      <AudioManager>
        <a className="skip-link" href="#studio">
          Skip to content
        </a>
        <SmoothScroll />
        <Preloader />
        <Header />
        <main>
          <Hero />
          <StudioSection />
          <ProjectSection />
          <PhilosophySection />
          <ContactSection />
        </main>
        <Footer />
        <CustomCursor />
        <AmbientGlitchEffect />
        <div className="grain" aria-hidden="true" />
      </AudioManager>
    </LanguageProvider>
    </Curtain>
  );
}
