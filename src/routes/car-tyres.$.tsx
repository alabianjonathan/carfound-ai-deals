import { createFileRoute } from "@tanstack/react-router";

const gone = () =>
  new Response("Gone", {
    status: 410,
    statusText: "Gone",
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });

export const Route = createFileRoute("/car-tyres/$")({
  server: {
    handlers: {
      GET: gone,
      HEAD: gone,
    },
  },
  component: () => null,
});
