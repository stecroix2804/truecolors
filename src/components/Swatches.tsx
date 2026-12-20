// The seasonal colour strip used as the brand's visual signature.
export const SEASON_COLORS = ["#f2c6b4", "#e8a5a0", "#c96f6a", "#8f3f53", "#6b3a5b", "#4b4f7a", "#5f8a8b", "#9bb08a", "#d4a85a", "#b9774a"];

export default function Swatches() {
  return (
    <div className="swatches" aria-hidden>
      {SEASON_COLORS.map((c) => <span key={c} style={{ background: c }} />)}
    </div>
  );
}
