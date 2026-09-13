import { useState } from "react";
import { cn } from "@/lib/utils";
import { trackWhatsAppClick } from "@/lib/whatsapp-track";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface WhatsAppCheckoutButtonProps {
  href: string;
  children?: React.ReactNode;
  className?: string;
  /** Where the button sits, e.g. "product_page" or "cart". */
  source?: string;
}

export function WhatsAppCheckoutButton({ href, children, className, source = "checkout_button" }: WhatsAppCheckoutButtonProps) {
  const [open, setOpen] = useState(false);

  const handleProceed = () => {
    trackWhatsAppClick({ source, label: "WhatsApp checkout confirmed" });
    window.open(href, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <button
          type="button"
          onClick={() => trackWhatsAppClick({ source, label: "WhatsApp checkout opened" })}
          aria-label="Buy now via WhatsApp"
          className={cn(
            "group relative inline-flex min-h-14 flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl border-b-4 border-[#128C7E] bg-[#25D366] px-5 py-3 text-white shadow-[0_10px_20px_-5px_rgba(37,211,102,0.4)] transition-all duration-300 hover:bg-[#20bd5a] hover:shadow-[0_15px_25px_-5px_rgba(37,211,102,0.5)] active:scale-[0.98]",
            className,
          )}
        >
          <svg className="size-5 shrink-0 fill-current sm:size-6" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.94 3.659 1.437 5.634 1.437h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.415-8.412" />
          </svg>
          <span className="text-sm font-extrabold uppercase leading-none tracking-tight sm:text-base">{children ?? "BUY NOW"}</span>
          <span className="absolute -right-1.5 -top-1.5 flex size-7 items-center justify-center rounded-full border-2 border-white bg-primary text-primary-foreground shadow-lg transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
            <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </span>
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>All orders are handled by Carfanzy Accessories</AlertDialogTitle>
          <AlertDialogDescription>
            CarAccessories.ng is a brand of Carfanzy Accessories. Proceed to WhatsApp to confirm product availability, pricing, delivery details, and payment options before we finalize your order.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleProceed}
            className="bg-[#25D366] text-white hover:bg-[#20bd5a]"
          >
            Proceed to WhatsApp
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
