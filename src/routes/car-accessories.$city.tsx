import { createFileRoute, redirect } from "@tanstack/react-router";

/** Old city URL — permanently moved to /delivery/{city}. */
export const Route = createFileRoute("/car-accessories/$city")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/delivery/$city", params: { city: params.city }, statusCode: 301 });
  },
});
