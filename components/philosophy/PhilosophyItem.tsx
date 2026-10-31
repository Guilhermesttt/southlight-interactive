"use client";

import { useAudio } from "@/components/audio/AudioManager";
import AmbientVideo from "@/components/motion/AmbientVideo";
import Media from "@/components/ui/Media";
import SpotlightCard from "@/components/reactbits/SpotlightCard";

export type DnaItem = {
  num: string;
  title: string;
  quote: string;
  plate: "room" | "story" | "sound";
  asset: string;
  tag: string;
  /** Optional studio footage that replaces the placeholder plate. */
  video?: { src: string; poster: string };
};

export default function PhilosophyItem({ item }: { item: DnaItem }) {
  const { play } = useAudio();

  return (
    <article className="dna" onPointerEnter={() => play("hover")} aria-labelledby={`dna-${item.num}`}>
      <SpotlightCard
        className="dna__spot"
        spotlightColor="rgba(168, 185, 187, 0.16)"
        intensity={0.8}
        spotlightSize={340}
        softness={0.7}
        borderGlow={0.35}
      >
      <div className="dna__head">
        <span className="dna__num" aria-hidden="true">
          {item.num}
        </span>
        <span className="dna__indicator" aria-hidden="true" />
      </div>

      <Media
        className="dna__media"
        plate={item.plate}
        asset={item.video ? undefined : item.asset}
        label={item.tag}
      >
        {item.video && <AmbientVideo {...item.video} className="media__video" />}
      </Media>

      <div className="dna__text">
        <p className="technical-label">
          {item.num} — {item.tag}
        </p>
        <h3 id={`dna-${item.num}`} className="h3" style={{ margin: 0 }}>
          {item.title}
        </h3>
        <p className="dna__quote">“{item.quote}”</p>
      </div>
      </SpotlightCard>
    </article>
  );
}
