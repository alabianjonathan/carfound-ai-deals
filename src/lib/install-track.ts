export const INSTALL_EVENTS = ["shown", "dismissed", "install_click", "prompt_accepted", "prompt_declined", "instructions_shown", "installed"] as const;
export type InstallEvent = (typeof INSTALL_EVENTS)[number];

/** Records an install-banner event. Fire-and-forget; never blocks the banner. */
export function trackInstallEvent(event: InstallEvent, platform: "ios" | "android" | "other") {
  if (typeof window === "undefined") return;
  try {
    if (event === "shown") {
      // Count one view per browsing session, not every page change.
      try {
        if (sessionStorage.getItem("ca-install-shown") === "1") return;
        sessionStorage.setItem("ca-install-shown", "1");
      } catch { /* still record */ }
    }
    const payload = JSON.stringify({ event, platform, page_path: window.location.pathname });
    const url = "/api/public/install-event";
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url, new Blob([payload], { type: "application/json" }));
      return;
    }
    void fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true });
  } catch { /* tracking must never break the banner */ }
}
