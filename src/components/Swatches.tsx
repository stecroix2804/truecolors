// The seasonal colour strip used as the brand's visual signature.
// The watercolour shades of the logo
export const SEASON_COLORS = ["#e3b5b0", "#e9d5c2", "#9c9a8a", "#6b7589", "#cfb4c2", "#c3b0a4"];

export default function Swatches() {
  return (
    <div className="swatches" aria-hidden>
      {SEASON_COLORS.map((c) => <span key={c} style={{ background: c }} />)}
    </div>
  );
}
