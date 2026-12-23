import type { MetadataRoute } from "next";
import { live } from "@/lib/tournament";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${live.host} ${live.name}`,
    short_name: live.name,
    description: `${live.name} 일정과 결과`,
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
