import { createFileRoute } from "@tanstack/react-router";
import App from "@/App";

// Every Cinider route is rendered by the app's own client router, so all
// unmatched paths mount the same app and it resolves the screen itself.
export const Route = createFileRoute("/$")({
  ssr: false,
  component: App,
});