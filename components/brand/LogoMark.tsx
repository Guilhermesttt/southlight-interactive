import { MARK_PATH, MARK_VIEWBOX } from "./mark-path";

export { MARK_PATH, MARK_VIEWBOX };

type Props = {
  size?: number;
  className?: string;
  title?: string;
};

/** Primary flat mark. Uses currentColor, so it is white or black by context. */
export default function LogoMark({ size = 30, className, title }: Props) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d={MARK_PATH} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <span className="wordmark__south">SOUTH</span>
      <span className="wordmark__light">light</span>
      <span className="wordmark__interactive">interactive</span>
    </span>
  );
}
