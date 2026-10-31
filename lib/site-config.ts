/**
 * Central site configuration.
 *
 * Values marked `null` have not been supplied by the studio yet. The UI
 * hides or softens anything that depends on them instead of inventing data.
 */
export const siteConfig = {
  name: "SouthLight Interactive",
  tagline: "Stories worth surviving.",
  established: 2026,

  /** Studio contact address. Set this once the studio provides one. */
  contactEmail: null as string | null,

  /** Social profiles. Add entries as `{ label, href }` once supplied. */
  socials: [] as { label: string; href: string }[],

  /**
   * Published Unicorn Studio scenes (design "SouthLight — Hero Atmosphere").
   * Only one is ever on screen: the hero at the top, the signal at the end.
   */
  /**
   * Unicorn Studio shaders. Off while the account is on the free plan, whose
   * embeds carry a watermark; every slot shows its static CSS fallback and
   * shader-only showcases are hidden. Set to true after upgrading the plan.
   */
  unicornEnabled: false,
  unicornSdkVersion: "2.4.3",
  /** "Terminal Code Scroll" remix — loading screen. */
  loadingScene: {
    projectId: "FOQdzTCeRCkSYfr9e4Xc",
  },
  /** "Scene 7" remix — light beam in the dark, hero background. */
  heroScene: {
    projectId: "g8uUYg8PDEvpPAMHP9hy",
  },
  /** "Space for Mind" remix — studio section image. */
  studioScene: {
    projectId: "9UeOTdH4k8f7rkuJxA1X",
  },
  /** "Voxel Cube Stack" remix — Guilty project stage. */
  projectScene: {
    projectId: "mtMVefBeh8HHZ8p3wW9J",
  },
  /** "X-Ray Gallery" remix — studio scene renders, project archive. */
  galleryScene: {
    projectId: "pUDsFzBhfC3xcav2pwDG",
  },
  /** "Logo Sequence" remix — emblem lens reveal, footer. */
  logoScene: {
    projectId: "1cMsMz5098rhT2phyK2y",
  },
  /** "SouthLight — Hero Atmosphere" / Frosty Gradient remix — contact. */
  signalScene: {
    projectId: "Cmc1fkH2FZ0dYjNld0rC",
  },
} as const;

export const navItems = [
  { id: "studio", label: "Studio" },
  { id: "project", label: "Projects" },
  { id: "philosophy", label: "Philosophy" },
  { id: "soundtrack", label: "Soundtrack" },
  { id: "contact", label: "Contact" },
] as const;

/** Studio footage that stands in for the paid shader scenes. */
export const ambientVideos = {
  noise: { src: "/assets/video/ambient/noise.mp4", poster: "/assets/images/noise-poster.webp" },
  atmosphere: { src: "/assets/video/ambient/atmosphere.mp4", poster: "/assets/images/atmosphere-poster.webp" },
  environment: { src: "/assets/video/ambient/environment.mp4", poster: "/assets/images/environment-poster.webp" },
  hero: { src: "/assets/video/ambient/hero-video.mp4", poster: "/assets/images/noise-poster.webp" },
  abstractFog: { src: "/assets/video/ambient/abstract-fog.mp4", poster: "/assets/images/atmosphere-poster.webp" },
  abstractBg: { src: "/assets/video/ambient/abstract-bg.mp4", poster: "/assets/images/environment-poster.webp" },
};

/** Guilty's main theme, presented in its own listening section. */
export const soundtrack = {
  title: "Main Menu Theme",
  from: "Guilty — Original Soundtrack",
  length: "1:18",
  src: "/assets/audio/music/guilty-main-menu.mp3",
};

export type SectionId = "top" | (typeof navItems)[number]["id"];
