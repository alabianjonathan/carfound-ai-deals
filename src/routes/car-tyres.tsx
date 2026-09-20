import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/car-tyres")({
  beforeLoad: () => {
    throw redirect({ to: "/shop", statusCode: 301 });
  },
  component: Outlet,
});