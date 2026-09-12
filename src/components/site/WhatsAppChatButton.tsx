import { trackWhatsAppClick } from "@/lib/whatsapp-track";

const WHATSAPP_NUMBER = "2348167386753";
const SUPPORT_MESSAGE = "Hello CarAccessories.ng, I need help with my order / enquiry.";

export function WhatsAppChatButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(SUPPORT_MESSAGE)}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppClick({ source: "floating_button", label: "Chat on WhatsApp" })}
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-20 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold tracking-tight text-white shadow-[0_8px_24px_-4px_rgba(37,211,102,0.45)] transition-all duration-300 hover:scale-105 hover:shadow-[0_12px_32px_-4px_rgba(37,211,102,0.55)] active:scale-95 md:bottom-6 md:right-6"
    >
      <span>Chat on WhatsApp</span>
    </a>
  );
}
