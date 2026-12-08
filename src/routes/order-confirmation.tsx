import { createFileRoute, redirect } from '@tanstack/react-router';

// Orders are sent straight to WhatsApp now; old confirmation links go to the cart.
export const Route = createFileRoute('/order-confirmation')({
  beforeLoad: () => { throw redirect({ to: '/cart', statusCode: 301 }); },
});
