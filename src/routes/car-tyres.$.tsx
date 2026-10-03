import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/car-tyres/$")({
  beforeLoad: () => {
    throw new Response("Gone", { status: 410, statusText: "Gone" });
  },
  component: () => null,
});
