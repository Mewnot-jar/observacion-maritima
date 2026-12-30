import type { MetadataRoute } from "next";

// Next lo publica como /manifest.webmanifest y agrega el enlace solo
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ike-Mar",
    short_name: "Ike-Mar", // el nombre bajo el ícono en la pantalla de inicio
    description: "Avistamientos de fauna marina y costera en Iquique",
    start_url: "/",
    display: "standalone", // se abre sin la barra del navegador
    background_color: "#F4F7F6", // pantalla de carga al abrir la app
    theme_color: "#19344F",
    lang: "es",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}