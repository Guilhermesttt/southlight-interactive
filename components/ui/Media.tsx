type Props = {
  plate: "corridor" | "window" | "transmission" | "room" | "story" | "sound" | "signal";
  /** File the studio should supply for this slot (see docs/ASSET_LICENSES.md). */
  asset?: string;
  label: string;
  className?: string;
  reveal?: boolean;
  children?: React.ReactNode;
};

/**
 * Art-directed placeholder frame. Until studio photography exists, each slot
 * renders a CSS light composition and names the asset it is waiting for, so
 * nothing is passed off as real footage or gameplay.
 */
export default function Media({ plate, asset, label, className = "", reveal = true, children }: Props) {
  return (
    <figure
      className={`media ${className}`}
      data-reveal={reveal ? "image" : undefined}
      role="img"
      aria-label={asset ? `${label} — placeholder until studio imagery is supplied` : label}
      style={{ margin: 0 }}
    >
      <div className={`media__plate plate--${plate}`} data-parallax />
      <div className="media__shade" />
      <span className="media__corner media__corner--tl" aria-hidden="true" />
      <span className="media__corner media__corner--tr" aria-hidden="true" />
      <span className="media__corner media__corner--br" aria-hidden="true" />
      <figcaption className="media__tag" aria-hidden="true">
        <span className="technical-label technical-label--bright">{label}</span>
        {asset && <span className="technical-label">Asset pending · {asset}</span>}
      </figcaption>
      {children}
    </figure>
  );
}
