import { createFileRoute, redirect } from "@tanstack/react-router";

// The static site has no accounts; old sign-in links go to the homepage.
export const Route = createFileRoute("/auth")({
  beforeLoad: () => { throw redirect({ to: "/", statusCode: 301 }); },
});
