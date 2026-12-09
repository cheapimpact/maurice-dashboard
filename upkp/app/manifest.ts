import type { MetadataRoute } from "next";
import { hrefFor } from "@/config/menu";

export const dynamic = "force-static";

/** Lets "Add to Home Screen" install the app full screen, opening on Plan. Icons come from `npm run avatar`. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UPKP · Maurice",
    short_name: "UPKP",
    description: "UPKP exam prep: syllabus, timed tryouts and flashcards. Works offline.",
    start_url: `${hrefFor("study/plan")}/`,
    scope: "/",
    display: "standalone",
    background_color: "#f2f2f7",
    theme_color: "#f2f2f7",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
