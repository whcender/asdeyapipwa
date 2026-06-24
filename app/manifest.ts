import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Asde Takip",
    short_name: "Asde Takip",
    description: "İş, müşteri ve tahsilat takibi",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f8fb",
    theme_color: "#1677ff",
    orientation: "portrait",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }],
  };
}
