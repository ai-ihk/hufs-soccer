import type { MetadataRoute } from "next";
import { live } from "@/lib/tournament";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: live.title,
    short_name: live.name,
    description: `${live.title} 경기 일정, 결과, 대진표`,
    lang: "ko",
    start_url: "/",
    display: "standalone",
    background_color: "#002d56",
    theme_color: "#002d56",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
