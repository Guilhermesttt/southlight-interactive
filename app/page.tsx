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
import SoundtrackSection from "@/components/soundtrack/SoundtrackSection";
import StudioSection from "@/components/studio/StudioSection";
import AmbientGlitchEffect from "@/components/motion/AmbientGlitchEffect";

export default function Home() {
  return (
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
          <SoundtrackSection />
          <ContactSection />
        </main>
        <Footer />
        <CustomCursor />
        <AmbientGlitchEffect />
        <div className="grain" aria-hidden="true" />
      </AudioManager>
    </LanguageProvider>
  );
}
