import { createFileRoute } from "@tanstack/react-router";
import LaGrada from "@/components/grada/LaGrada";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "La Grada · CanteraOS" },
      { name: "description", content: "La app de CanteraOS para familias y jugadores de fútbol base." },
    ],
  }),
  component: LaGrada,
});
