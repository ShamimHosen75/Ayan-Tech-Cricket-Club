import type { MetadataRoute } from "next";
import { club } from "@/content/club";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: club.name,
    short_name: club.shortName,
    start_url: "/",
    display: "browser",
    background_color: "#021028",
    theme_color: "#021028",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
