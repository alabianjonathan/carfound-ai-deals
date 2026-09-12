/** Records a WhatsApp enquiry click. Fire-and-forget; never blocks the chat. */
export function trackWhatsAppClick(opts: { source: string; label?: string; productSlug?: string }) {
  if (typeof window === "undefined") return;
  try {
    const path = window.location.pathname;
    const product = opts.productSlug ?? (path.startsWith("/product/") ? path.split("/")[2] : undefined);
    const payload = JSON.stringify({
      source: opts.source,
      label: opts.label,
      page_path: path,
      product_slug: product,
      referrer: document.referrer || undefined,
    });
    const url = "/api/public/whatsapp-click";
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url, new Blob([payload], { type: "application/json" }));
      return;
    }
    void fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true });
  } catch {
    /* tracking must never break the chat link */
  }
}
