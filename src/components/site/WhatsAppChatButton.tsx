import { trackWhatsAppClick } from "@/lib/whatsapp-track";
import { useRouterState } from "@tanstack/react-router";

const WHATSAPP_NUMBER = "2348167386753";
const SUPPORT_MESSAGE = "Hello CarAccessories.ng, I need help with my order / enquiry.";

export function WhatsAppChatButton() {
  const path = useRouterState({ select: s => s.location.pathname });
  if (path.startsWith("/product/")) return null;
  // Model pages: hidden on phones so it never covers the category tiles.
  const modelPage = /^\/[a-z0-9-]+-accessories$/.test(path);
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(SUPPORT_MESSAGE)}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppClick({ source: "floating_button", label: "Chat on WhatsApp" })}
      aria-label="Chat with us on WhatsApp"
      className={`${modelPage ? "max-md:hidden " : ""}sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 mx-4 my-3 inline-flex w-fit self-end items-center gap-2 rounded-full bg-success px-4 py-3 text-sm font-semibold text-success-foreground shadow-card-hover transition-transform hover:scale-105 md:fixed md:bottom-6 md:right-6 md:m-0`}
    >
      <span>Chat on WhatsApp</span>
    </a>
  );
}
