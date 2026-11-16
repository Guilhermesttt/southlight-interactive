"use client";

import CobWeb from "@/components/fx/CobWeb";
import { useState } from "react";
import { animated, useSpring } from "@react-spring/web";
import { team } from "@/lib/studio-content";
import { useMeasure } from "./useMeasure";

function Member({
  m,
  open,
  onToggle,
  id,
}: {
  m: (typeof team)[number];
  open: boolean;
  onToggle: () => void;
  id: string;
}) {
  const [ref, height] = useMeasure<HTMLParagraphElement>();
  const s = useSpring({ h: open ? height : 0, o: open ? 1 : 0, config: { tension: 240, friction: 28 } });

  return (
    <li className="st-member">
      <button
        type="button"
        className="st-member__btn"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
      >
        <span className="st-member__name">{m.name}</span>
        <span className="mono">{m.role}</span>
        <span className="st-member__icon" aria-hidden="true">
          {open ? "−" : "+"}
        </span>
      </button>
      <animated.div
        id={id}
        className="st-member__body"
        role="region"
        aria-label={m.name}
        style={{ height: s.h, opacity: s.o }}
        inert={!open}
      >
        <p ref={ref}>{m.text}</p>
      </animated.div>
    </li>
  );
}

export default function Team() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="equipe" className="st-section" tabIndex={-1}>
      <CobWeb corner="bl" src="w110" opacity={0.3} />
      <div className="wrap">
        <div className="st-head">
          <h2>Equipe</h2>
          <span className="mono">{String(team.length).padStart(2, "0")} pessoas</span>
        </div>
        <ul className="st-team">
          {team.map((m, i) => (
            <Member
              key={m.name}
              m={m}
              id={`st-member-${i}`}
              open={open === i}
              onToggle={() => setOpen(open === i ? null : i)}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
