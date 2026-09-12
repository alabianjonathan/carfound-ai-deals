import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "2348167386753";
const SUPPORT_MESSAGE = "Hello CarAccessories.ng, I need help with my order / enquiry.";

export function WhatsAppChatButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(SUPPORT_MESSAGE)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-20 right-4 z-50 inline-flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_-4px_rgba(37,211,102,0.45)] transition-all duration-300 hover:scale-110 hover:shadow-[0_12px_32px_-4px_rgba(37,211,102,0.55)] active:scale-95 md:bottom-6 md:right-6"
    >
      <MessageCircle className="size-7 fill-current" />
      <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
        1
      </span>
    </a>
  );
}
