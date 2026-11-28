import { trackWhatsAppClick } from "@/lib/whatsapp-track";
import { useRouterState } from "@tanstack/react-router";

const WHATSAPP_NUMBER = "2348167386753";
const SUPPORT_MESSAGE = "Hello CarAccessories.ng, I need help with my order / enquiry.";

export function WhatsAppChatButton() {
  const productPage = useRouterState({ select: s => s.location.pathname.startsWith("/product/") });
  if (productPage) return null;
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(SUPPORT_MESSAGE)}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppClick({ source: "floating_button", label: "Chat on WhatsApp" })}
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-50 inline-flex items-center gap-2 rounded-full bg-success px-4 py-3 text-sm font-semibold text-success-foreground shadow-card-hover transition-transform hover:scale-105 md:bottom-6 md:right-6"
    >
      <span>Chat on WhatsApp</span>
    </a>
  );
}
