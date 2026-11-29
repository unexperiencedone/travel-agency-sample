import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Lets Chrome, Edge and Safari install the site as an app that opens in its own window. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: SITE.name,
    short_name: SITE.name,
    description: "Trips within India and abroad with every rupee shown, on one shareable link.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6f8fc",
    theme_color: "#2447e8",
    categories: ["travel"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    // A long press on the app icon jumps straight to these.
    shortcuts: [
      { name: "Plan my trip", url: "/plan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Explore destinations", short_name: "Explore", url: "/explore", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "My Foldlinks", short_name: "Foldlink", url: "/foldlink", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Visa help", short_name: "Visa", url: "/visa", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
