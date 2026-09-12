import { useServerFn } from "@tanstack/react-start";
import { logWhatsAppClick } from "@/lib/whatsapp.functions";

const WHATSAPP_NUMBER = "2348167386753";
const SUPPORT_MESSAGE = "Hello CarAccessories.ng, I need help with my order / enquiry.";

export function WhatsAppChatButton() {
  const log = useServerFn(logWhatsAppClick);

  const track = () => {
    try {
      const path = window.location.pathname;
      const product = path.startsWith("/product/") ? path.split("/")[2] : undefined;
      void log({
        data: {
          source: "floating_button",
          page_path: path,
          product_slug: product,
          label: "Chat with us",
          referrer: document.referrer || undefined,
        },
      });
    } catch {
      /* tracking must never block the chat */
    }
  };

  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(SUPPORT_MESSAGE)}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={track}
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-20 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold tracking-tight text-white shadow-[0_8px_24px_-4px_rgba(37,211,102,0.45)] transition-all duration-300 hover:scale-105 hover:shadow-[0_12px_32px_-4px_rgba(37,211,102,0.55)] active:scale-95 md:bottom-6 md:right-6"
    >
      <span>Chat on WhatsApp</span>
    </a>
  );
}
