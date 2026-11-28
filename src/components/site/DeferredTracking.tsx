import { useEffect } from "react";
import { afterInteraction } from "@/lib/mobile-prompts";

export function DeferredTracking() {
  useEffect(() => afterInteraction(() => {
    if (document.querySelector("script[data-caraccessories-gtm]")) return;
    const w = window as Window & { dataLayer?: Record<string, unknown>[] };
    (w.dataLayer ??= []).push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-NDCV8S4J";
    script.defer = true;
    script.dataset['caraccessoriesGtm'] = "true";
    document.head.appendChild(script);
  }), []);
  return null;
}