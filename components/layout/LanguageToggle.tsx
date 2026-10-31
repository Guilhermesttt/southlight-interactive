"use client";

import { useLanguage } from "@/context/LanguageContext";
import { useAudio } from "@/components/audio/AudioManager";

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const { play } = useAudio();

  const handleSelect = (lang: "pt" | "en") => {
    if (language !== lang) {
      play("nav");
      setLanguage(lang);
    }
  };

  return (
    <div className="lang-toggle" role="group" aria-label="Language selection">
      <button
        type="button"
        className={`lang-toggle__btn ${language === "pt" ? "is-active" : ""}`}
        onClick={() => handleSelect("pt")}
        aria-pressed={language === "pt"}
        data-cursor="PT"
      >
        PT
      </button>
      <span className="lang-toggle__sep" aria-hidden="true">/</span>
      <button
        type="button"
        className={`lang-toggle__btn ${language === "en" ? "is-active" : ""}`}
        onClick={() => handleSelect("en")}
        aria-pressed={language === "en"}
        data-cursor="EN"
      >
        EN
      </button>
    </div>
  );
}

