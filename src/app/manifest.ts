import type { MetadataRoute } from "next";

// Lets Katerina add her management area to the iPhone/iPad home screen (Share > Add to Home Screen).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "True Colors – Espace Katerina",
    short_name: "True Colors",
    start_url: "/admin",
    display: "standalone",
    background_color: "#faf6f1",
    theme_color: "#4f2944",
  };
}
