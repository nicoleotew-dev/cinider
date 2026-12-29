import { createFileRoute } from "@tanstack/react-router";
import App from "@/App";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Cinider – Stream Movies, TV, Live & Music Free" },
      { name: "description", content: "Stream trending movies, TV shows, anime, music and live TV channels free on Cinider. No subscription, no sign-up." },
    ],
  }),
  component: App,
});