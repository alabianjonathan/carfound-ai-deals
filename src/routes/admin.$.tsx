import { createFileRoute, redirect } from "@tanstack/react-router";

// Admin was removed when the site went static.
export const Route = createFileRoute("/admin/$")({
  beforeLoad: () => { throw redirect({ to: "/", statusCode: 301 }); },
});
