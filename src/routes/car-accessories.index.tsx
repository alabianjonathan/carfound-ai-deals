import { createFileRoute, redirect } from "@tanstack/react-router";

/** Old delivery-city hub URL — permanently moved to /delivery. */
export const Route = createFileRoute("/car-accessories/")({
  beforeLoad: () => {
    throw redirect({ to: "/delivery", statusCode: 301 });
  },
});
