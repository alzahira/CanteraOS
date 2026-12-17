import { createFileRoute } from "@tanstack/react-router";
import { CanteraApp } from "@/features/cantera/cantera-app";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CanteraOS · El Banquillo y El Despacho" },
      { name: "description", content: "Gestiona las convocatorias, la asistencia, las alineaciones y las cuotas de CD Encinar en CanteraOS." },
      { property: "og:title", content: "CanteraOS · Tu club, en equipo" },
      { property: "og:description", content: "El Banquillo y El Despacho: el día a día del fútbol base en un mismo lugar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CanteraApp,
});
