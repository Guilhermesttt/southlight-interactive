import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Serif, Inter, Space_Grotesk } from "next/font/google";
import AudioManager from "@/components/audio/AudioManager";
import Intro from "@/components/fx/Intro";
import ScreenGlitch from "@/components/fx/ScreenGlitch";
import "./globals.css";
import "./fx.css";

const space = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SouthLight Interactive — Independent Game Studio",
  description:
    "SouthLight Interactive is an independent game studio. Stories driven by atmosphere, emotion and survival.",
  openGraph: {
    title: "SouthLight Interactive",
    description: "Stories worth surviving. An independent game studio.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#08090B",
  colorScheme: "dark",
};

// Runs before paint: flags JS + motion so intro elements start hidden
// instead of flashing visible and then jumping into their animation.
const motionFlag = `(function(){var d=document.documentElement;d.classList.add('js');d.classList.add('sl-pending');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion');})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${space.variable} ${instrument.variable} ${plexMono.variable} ${inter.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
        <noscript>
          <style>{".preloader,.sl-intro{display:none!important}"}</style>
        </noscript>
      </head>
      <body>
        <AudioManager>
          {children}
          <ScreenGlitch />
          <Intro />
        </AudioManager>
      </body>
    </html>
  );
}
