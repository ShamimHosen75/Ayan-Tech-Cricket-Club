import Image from "next/image";
import Link from "next/link";
import type { Player } from "@/content/types";
import { Crest } from "./Crest";

export function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** Photo, or the branded crest fallback when no photo is supplied. */
export function PlayerPhoto({ player, sizes, priority }: { player: Player; sizes: string; priority?: boolean }) {
  return player.photo ? (
    <Image className="photo" src={player.photo.src} alt={player.photo.alt} width={player.photo.width} height={player.photo.height} sizes={sizes} priority={priority} />
  ) : (
    <Crest size={160} decorative className="fallback" />
  );
}

export function PlayerCard({ player }: { player: Player }) {
  return (
    <Link href={`/squad/${player.slug}`} className="card player">
      <div className="ph">
        <PlayerPhoto player={player} sizes="(max-width: 760px) 50vw, 300px" />
        {player.jerseyNumber !== undefined && (
          <span className="jn" aria-label={`Shirt number ${player.jerseyNumber}`}>{player.jerseyNumber}</span>
        )}
        {!player.photo && <span className="initials" aria-hidden="true">{initials(player.name)}</span>}
      </div>
      <div className="player-info">
        <b>{player.name}</b>
        <span className="role">{player.role}</span>
      </div>
    </Link>
  );
}
