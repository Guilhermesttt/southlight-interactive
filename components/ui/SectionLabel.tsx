"use client";

import Shuffle from "@/components/reactbits/Shuffle";

type Props = {
  index: string;
  label: string;
  meta?: string;
};

export default function SectionLabel({ index, label, meta }: Props) {
  return (
    <div className="section-head" data-reveal="label">
      <p className="technical-label technical-label--bright">
        <span className="dot" aria-hidden="true" />
        <Shuffle
          text={`${index} / ${label}`}
          tag="span"
          className="shuffle-label"
          textAlign="left"
          shuffleDirection="right"
          duration={0.4}
          stagger={0.025}
          shuffleTimes={2}
          scrambleCharset="▓▒░/#01"
          triggerOnHover
        />
      </p>
      {meta && (
        <p className="technical-label" aria-hidden="true">
          {meta}
        </p>
      )}
    </div>
  );
}
