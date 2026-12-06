/** The ball's curved seam, used quietly in hero areas. Decorative only. */
export function Seam({ className = "", animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg
      className={`seam ${animated ? "seam-animated" : ""} ${className}`}
      viewBox="0 0 900 700"
      aria-hidden="true"
      focusable="false"
    >
      <path className="base" d="M40 690 C 260 520, 380 300, 860 10" />
      <path d="M18 676 C 240 506, 360 286, 840 -4" />
      <path d="M62 704 C 282 534, 402 314, 882 24" />
    </svg>
  );
}
