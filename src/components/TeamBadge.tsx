import { Crest } from "./Crest";
import type { Opponent } from "@/content/types";

export function ClubBadge({ size }: { size?: number }) {
  return (
    <span className="badge badge-crest" style={size ? { width: size, height: size } : undefined}>
      <Crest size={size ?? 80} decorative />
    </span>
  );
}

export function OpponentBadge({ opponent, size }: { opponent: Opponent; size?: number }) {
  const abbr =
    opponent.abbreviation ??
    opponent.name
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 3)
      .toUpperCase();
  return (
    <span className="badge" style={size ? { width: size, height: size } : undefined} aria-hidden="true">
      {abbr}
    </span>
  );
}
