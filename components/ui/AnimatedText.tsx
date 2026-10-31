import { createElement, type ReactNode } from "react";

type Props = {
  as?: "h1" | "h2" | "h3" | "p";
  /** One entry per visual line. Each line rises from its own clipping mask. */
  lines: ReactNode[];
  className?: string;
  id?: string;
};

/**
 * Headline split into explicit, art-directed lines. The animation itself is
 * driven by the parent section's GSAP timeline targeting `.line-inner`.
 */
export default function AnimatedText({ as = "h2", lines, className, id }: Props) {
  return createElement(
    as,
    { className, id },
    lines.map((line, i) => (
      <span className="line-mask" key={i}>
        <span className="line-inner">{line}</span>
      </span>
    )),
  );
}
