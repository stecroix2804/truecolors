import type { MetadataRoute } from "next";

// Lets Katerina add her management area to the iPhone/iPad home screen (Share > Add to Home Screen).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "True Colors – Espace Katerina",
    short_name: "True Colors",
    start_url: "/admin",
    display: "standalone",
    background_color: "#f7efeb",
    theme_color: "#18263f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
