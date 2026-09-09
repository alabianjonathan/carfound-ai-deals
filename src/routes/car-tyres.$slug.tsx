import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/car-tyres/$slug")({
  component: () => <Outlet />,
});
