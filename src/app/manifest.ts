import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Abhishek Rana — Senior AI Frontend Engineer",
    short_name: "Abhishek Rana",
    description:
      "Abhishek Rana — Senior AI Frontend Engineer (Senior Software Engineer at BlinkRx). 8+ years building React, Next.js, real-time SSE + Redis, and AI web platforms.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f2ed",
    theme_color: "#f5f2ed",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/favicon.ico",
        sizes: "48x48 32x32 16x16",
        type: "image/x-icon",
      },
    ],
  };
}
