import type { Metadata } from "next";
import FxLayer from "@/components/fx/FxLayer";
import CustomCursor from "@/components/motion/CustomCursor";
import SmoothScroll from "@/components/motion/SmoothScroll";
import Curtain from "@/components/studio-site/Curtain";
import Featured from "@/components/studio-site/Featured";
import DirectorVideoSection from "@/components/studio-site/DirectorVideoSection";
import Footer from "@/components/studio-site/Footer";
import Games from "@/components/studio-site/Games";
import Hero from "@/components/studio-site/Hero";
import Nav from "@/components/studio-site/Nav";
import Principles from "@/components/studio-site/Principles";
import Statement from "@/components/studio-site/Statement";
import Team from "@/components/studio-site/Team";
import "./studio.css";

export const metadata: Metadata = {
  title: "SouthLight Interactive — Estúdio independente de terror",
  description:
    "Estúdio independente de terror focado em experiências psicológicas e de sobrevivência em primeira pessoa. Distimia em produção; Guilty em arquivo.",
};

export default function HomePage() {
  return (
    <Curtain>
      <div className="st">
        <a className="skip-link" href="#estudio">
          Pular para o conteúdo
        </a>
        <SmoothScroll />
        <Nav />
        <main>
          <Hero />
          <Featured />
          <Statement />
          <Games />
          <DirectorVideoSection />
          <Principles />
          <Team />
        </main>
        <Footer />
        <FxLayer />
        <CustomCursor />
      </div>
    </Curtain>
  );
}
