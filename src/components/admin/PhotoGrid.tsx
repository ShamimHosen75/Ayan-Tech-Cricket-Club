"use client";

import Image from "next/image";
import { deletePhoto } from "@/app/admin/actions";
import { ConfirmButton } from "./FormBits";

export type AdminPhoto = { id: string; kind: "match" | "story"; title: string; caption: string | null; date: string | null; src: string; width: number; height: number; alt: string };

export function PhotoGrid({ photos }: { photos: AdminPhoto[] }) {
  return (
    <ul className="ad-photos">
      {photos.map((p) => (
        <li key={p.id} className="ad-photo">
          <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(max-width: 700px) 50vw, 240px" />
          <div className="ad-photo-meta">
            <span className={`ad-pill ad-pill-${p.kind}`}>{p.kind === "story" ? "Story" : "Match"}</span>
            <b>{p.title}</b>
            {p.date && <small>{p.date}</small>}
            <ConfirmButton onConfirm={() => deletePhoto(p.id)} />
          </div>
        </li>
      ))}
    </ul>
  );
}
