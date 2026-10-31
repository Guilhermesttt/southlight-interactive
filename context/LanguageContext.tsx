"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Language = "pt" | "en";

export interface Translations {
  nav: {
    studio: string;
    project: string;
    philosophy: string;
    soundtrack: string;
    contact: string;
    menuBtn: string;
    skipLink: string;
    ariaBackToTop: string;
  };
  preloader: {
    archiveSub: string;
    soundWarning: string;
    enterWithSound: string;
    enterSilent: string;
    initializing: string;
    tapeRolling: string;
    ready: string;
  };
  hero: {
    eyebrow: string;
    title1: string;
    title2: string;
    title3: string;
    tagline: string;
    exploreBtn: string;
    scrollHint: string;
  };
  studio: {
    label: string;
    meta: string;
    title1: string;
    title2: string;
    title3: string;
    body: string;
    pillars: string[];
    caption1: string;
    caption2: string;
    figureLabel: string;
  };
  project: {
    label: string;
    meta: string;
    title: string;
    status: string;
    tagline: string;
    desc: string;
    keyMechanics: string;
    mechanics: { title: string; desc: string }[];
    devlogTitle: string;
    devlogSub: string;
    directorBadge: string;
    directorDesc: string;
    watchDirector: string;
    closeModal: string;
    openDevlog: string;
  };
  devlogEntries: Record<
    string,
    {
      title: string;
      tag: string;
    }
  >;
  philosophy: {
    label: string;
    meta: string;
    title: string;
    items: {
      index: string;
      title: string;
      desc: string;
    }[];
  };
  soundtrack: {
    label: string;
    meta: string;
    trackTitle: string;
    album: string;
    play: string;
    pause: string;
    desc: string;
  };
  contact: {
    label: string;
    meta: string;
    title1: string;
    title2: string;
    title3: string;
    body: string;
    sendSignal: string;
    copied: string;
    inquiries: string;
  };
  footer: {
    tagline: string;
    rights: string;
    soundEnabled: string;
    soundMuted: string;
    builtFor: string;
  };
}

const translations: Record<Language, Translations> = {
  pt: {
    nav: {
      studio: "Estúdio",
      project: "Projetos",
      philosophy: "Filosofia",
      soundtrack: "Trilha Sonora",
      contact: "Contato",
      menuBtn: "Menu",
      skipLink: "Pular para o conteúdo",
      ariaBackToTop: "SouthLight Interactive — voltar ao topo",
    },
    preloader: {
      archiveSub: "ARQUIVO SENSORIAL E INTERATIVO",
      soundWarning: "Esta experiência contém áudio procedural dinâmico e atmosfera espacial. Recomendamos utilizar fones de ouvido.",
      enterWithSound: "ENTRAR COM SOM",
      enterSilent: "ENTRAR EM SILÊNCIO",
      initializing: "INICIALIZANDO SINAL...",
      tapeRolling: "CALIBRANDO SENSORES ANALÓGICOS",
      ready: "TRANSMISSÃO PRONTA",
    },
    hero: {
      eyebrow: "ESTÚDIO INDEPENDENTE DE JOGOS · EST. 2026",
      title1: "Histórias",
      title2: "que valem",
      title3: "sobreviver.",
      tagline: "Terror atmosférico, narrativa psicológica e universos sombrios forjados com identidade analógica autoral.",
      exploreBtn: "EXPLORAR GUILTY",
      scrollHint: "ROLE PARA DESCOBRIR",
    },
    studio: {
      label: "O Estúdio",
      meta: "Por trás da escuridão",
      title1: "Acreditamos",
      title2: "no poder",
      title3: "da imersão.",
      body: "A SouthLight Interactive é um estúdio independente focado em criar experiências interativas perturbadoras e memoráveis através de narrativa profunda, atmosfera tangível e design de som imersivo.",
      pillars: ["Narrativa", "Atmosfera", "Design Sonoro"],
      caption1: "A luz não é",
      caption2: "sua aliada.",
      figureLabel: "Estudo de ambiente",
    },
    project: {
      label: "Projeto em Destaque",
      meta: "Em desenvolvimento ativo",
      title: "GUILTY",
      status: "SURVIVAL HORROR · EM ANDAMENTO",
      tagline: "Um survival horror psicológico claustrofóbico ambientado na decadência de um hospital abandonado.",
      desc: "Confinado nos corredores silenciosos de um complexo médico abandonado, sua sobrevivência não depende de armas poderosas, mas de vigilância meticulosa, gestão de recursos escassos e resistência emocional contra o desconhecido.",
      keyMechanics: "MECÂNICAS CHAVE",
      mechanics: [
        {
          title: "Sanidade Psicológica",
          desc: "Alucinações visuais e auditivas se mesclam à realidade conforme a tensão aumenta.",
        },
        {
          title: "Recursos Escassos",
          desc: "Cada bateria para a lanterna, curativo ou munição carrega o peso de uma escolha de vida ou morte.",
        },
        {
          title: "Áudio Diegético Espacial",
          desc: "O som é sua melhor ferramenta de detecção e, simultaneamente, seu maior perigo.",
        },
      ],
      devlogTitle: "ARQUIVO DE DESENVOLVIMENTO",
      devlogSub: "Registros de gameplay capturados direto do motor de jogo e estudos de mecânica em progresso.",
      directorBadge: "PALAVRA DO DIRETOR",
      directorDesc: "DevHito apresenta os conceitos, inspirações nos clássicos de PS2 e a filosofia por trás de Guilty.",
      watchDirector: "ASSISTIR AO VÍDEO DO DIRETOR",
      closeModal: "FECHAR",
      openDevlog: "REPRODUZIR REGISTRO",
    },
    devlogEntries: {
      "the-beginning": { title: "O Começo", tag: "Blockout de abertura" },
      "character-study-01": { title: "Estudo de Personagem 01", tag: "Personagem · WIP" },
      "weapon-pickup": { title: "Coleta de Armas", tag: "Sistema de jogabilidade" },
      "note-system": { title: "Sistema de Notas", tag: "Sistema narrativo" },
      "character-study-02": { title: "Estudo de Personagem 02", tag: "Personagem · WIP" },
      "explosive-barrels": { title: "Barris Explosivos", tag: "Física & Efeitos" },
      "ground-particles": { title: "Partículas de Solo", tag: "Efeitos atmosféricos" },
      "movement-system": { title: "Sistema de Movimentação", tag: "Protótipo inicial" },
    },
    philosophy: {
      label: "Filosofia",
      meta: "Nossos princípios",
      title: "Princípios forjados no desconhecido.",
      items: [
        {
          index: "01",
          title: "ATMOSFERA ANTES DE JUMPSCARES",
          desc: "O terror genuíno reside no medo do que pode estar logo à frente, na expectativa sufocante, e não no susto passageiro de meio segundo.",
        },
        {
          index: "02",
          title: "INTERFACES TÁTEIS & DIEGÉTICAS",
          desc: "Evitamos menus artificiais que quebram o transe. Relógios de pulso, lanternas com desgaste físico e notas em papel integram a narrativa diretamente ao mundo.",
        },
        {
          index: "03",
          title: "O SOM COMO ENTIDADE VIVA",
          desc: "O silêncio absoluto é pesado. Os ruídos de fundo narram o passado do ambiente. Na SouthLight, o áudio é protagonista.",
        },
      ],
    },
    soundtrack: {
      label: "Trilha Sonora",
      meta: "Composição original",
      trackTitle: "Tema do Menu Principal",
      album: "Guilty — Trilha Sonora Original",
      play: "REPRODUZIR ÁUDIO",
      pause: "PAUSAR",
      desc: "Composta especificamente para assentar uma tensão lenta e fúnebre antes mesmo do jogador dar os primeiros passos nos corredores.",
    },
    contact: {
      label: "Contato",
      meta: "Fale com o estúdio",
      title1: "Vamos criar",
      title2: "pesadelos",
      title3: "juntos.",
      body: "Para propostas de publicação, contatos com a imprensa, parcerias artísticas ou consultas sobre a trilha sonora, fale diretamente com nossa equipe.",
      sendSignal: "ENVIAR SINAL",
      copied: "E-mail copiado para a área de transferência!",
      inquiries: "COMUNICAÇÃO DIRETA",
    },
    footer: {
      tagline: "Histórias que valem a pena sobreviver.",
      rights: "Todos os direitos reservados.",
      soundEnabled: "SINAL DE ÁUDIO ATIVO",
      soundMuted: "SINAL MUTADO",
      builtFor: "Experiência Web Imersiva",
    },
  },
  en: {
    nav: {
      studio: "Studio",
      project: "Projects",
      philosophy: "Philosophy",
      soundtrack: "Soundtrack",
      contact: "Contact",
      menuBtn: "Menu",
      skipLink: "Skip to content",
      ariaBackToTop: "SouthLight Interactive — back to top",
    },
    preloader: {
      archiveSub: "SENSORIAL INTERACTIVE ARCHIVE",
      soundWarning: "This experience features spatial procedural audio and atmospheric design. Headphones are recommended.",
      enterWithSound: "ENTER WITH SOUND",
      enterSilent: "ENTER IN SILENCE",
      initializing: "INITIALIZING SIGNAL...",
      tapeRolling: "CALIBRATING ANALOG SENSORS",
      ready: "TRANSMISSION READY",
    },
    hero: {
      eyebrow: "INDEPENDENT GAME STUDIO · EST. 2026",
      title1: "Stories",
      title2: "worth",
      title3: "surviving.",
      tagline: "Atmospheric horror, psychological narrative, and dark original worlds built with distinct analog identity.",
      exploreBtn: "EXPLORE GUILTY",
      scrollHint: "SCROLL TO DISCOVER",
    },
    studio: {
      label: "The Studio",
      meta: "Behind the darkness",
      title1: "We believe",
      title2: "in the power",
      title3: "of immersion.",
      body: "SouthLight Interactive is an independent game studio focused on creating unforgettable interactive experiences through compelling storytelling, palpable atmosphere, and immersive sound design.",
      pillars: ["Storytelling", "Atmosphere", "Sound"],
      caption1: "Light is not",
      caption2: "your ally.",
      figureLabel: "Environment study",
    },
    project: {
      label: "Featured Project",
      meta: "In active development",
      title: "GUILTY",
      status: "SURVIVAL HORROR · IN ACTIVE DEVELOPMENT",
      tagline: "A claustrophobic psychological survival horror set in the desolation of an abandoned hospital.",
      desc: "Trapped in the decaying corridors of an isolated medical complex, survival is not measured in firepower, but in sharp attention, scarce resource management, and emotional endurance against the unseen.",
      keyMechanics: "KEY MECHANICS",
      mechanics: [
        {
          title: "Psychological Sanity",
          desc: "Visual distortions and shifting whispers warp your perception of what is real.",
        },
        {
          title: "Limited Resources",
          desc: "Every flashlight battery, bandage, and bullet carries decisive life-or-death weight.",
        },
        {
          title: "Diegetic Spatial Audio",
          desc: "Sound is your primary detection tool and simultaneously your greatest hazard.",
        },
      ],
      devlogTitle: "DEVELOPMENT ARCHIVE",
      devlogSub: "Direct engine captures, mechanical tests, and work-in-progress logs.",
      directorBadge: "DIRECTOR TALK",
      directorDesc: "DevHito walks through the vision, inspirations, and PS2 survival horror aesthetics behind Guilty.",
      watchDirector: "WATCH DIRECTOR TALK",
      closeModal: "CLOSE",
      openDevlog: "PLAY LOG",
    },
    devlogEntries: {
      "the-beginning": { title: "The Beginning", tag: "Opening blockout" },
      "character-study-01": { title: "Character study 01", tag: "Character · WIP" },
      "weapon-pickup": { title: "Weapon pick-up", tag: "Gameplay system" },
      "note-system": { title: "Note system", tag: "Narrative system" },
      "character-study-02": { title: "Character study 02", tag: "Character · WIP" },
      "explosive-barrels": { title: "Explosive barrels", tag: "Physics & FX" },
      "ground-particles": { title: "Ground particles", tag: "Atmosphere FX" },
      "movement-system": { title: "Movement system", tag: "Early prototype" },
    },
    philosophy: {
      label: "Philosophy",
      meta: "Core beliefs",
      title: "Principles forged in isolation.",
      items: [
        {
          index: "01",
          title: "ATMOSPHERE OVER JUMPSCARES",
          desc: "True terror is the dread of what is about to happen, not what surprises you for half a second.",
        },
        {
          index: "02",
          title: "TACTILE & DIEGETIC INTERFACES",
          desc: "We minimize HUDs and artificial overlays. Information lives inside the physical world.",
        },
        {
          index: "03",
          title: "AUDIO AS AN ENVIRONMENT",
          desc: "Silence is heavy. Echoes tell secrets. Audio in SouthLight games is an active character.",
        },
      ],
    },
    soundtrack: {
      label: "Soundtrack",
      meta: "Original composition",
      trackTitle: "Main Menu Theme",
      album: "Guilty — Original Soundtrack",
      play: "PLAY AUDIO",
      pause: "PAUSE",
      desc: "Composed specifically to set the psychological tension before stepping into the dark.",
    },
    contact: {
      label: "Contact",
      meta: "Reach into the dark",
      title1: "Let's build",
      title2: "nightmares",
      title3: "together.",
      body: "For publishing inquiries, press, collaborations, or soundtrack questions, reach out directly to our team.",
      sendSignal: "SEND SIGNAL",
      copied: "Email copied to clipboard!",
      inquiries: "DIRECT TRANSMISSION",
    },
    footer: {
      tagline: "Stories worth surviving.",
      rights: "All rights reserved.",
      soundEnabled: "AUDIO SIGNAL ACTIVE",
      soundMuted: "SIGNAL MUTED",
      builtFor: "Atmospheric Web Experience",
    },
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Default to PT as requested by the studio
  const [language, setLanguageState] = useState<Language>("pt");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("southlight_lang") as Language | null;
      if (saved === "pt" || saved === "en") {
        setLanguageState(saved);
      } else {
        // Detect browser language if not saved
        const navLang = navigator.language.toLowerCase();
        if (navLang.startsWith("pt")) {
          setLanguageState("pt");
        } else {
          setLanguageState("pt"); // Keep PT default as requested
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("southlight_lang", lang);
    } catch {
      // ignore
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === "pt" ? "en" : "pt");
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t: translations[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

