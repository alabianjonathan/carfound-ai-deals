export const INSTALL_DISMISSED_KEY = "caraccessories-install-dismissed";
export const INSTALL_VISITS_KEY = "caraccessories-install-visits";
export const INSTALL_VISIT_KEY = "caraccessories-install-visit";
export const INSTALL_CART_KEY = "caraccessories-install-cart";
export const DISMISSAL_MS = 30 * 24 * 60 * 60 * 1000;
export function installBannerEligible(visits: number, addedToCart: boolean, dismissedAt: number | null, now = Date.now()) {
  return (visits >= 2 || addedToCart) && (dismissedAt == null || now - dismissedAt >= DISMISSAL_MS);
}

/** Called from effects only. One start per browser tab session, never per route. */
export function recordVisit() {
  let visits = Number(localStorage.getItem(INSTALL_VISITS_KEY)) || 0;
  if (!sessionStorage.getItem(INSTALL_VISIT_KEY)) {
    visits += 1;
    localStorage.setItem(INSTALL_VISITS_KEY, String(visits));
    sessionStorage.setItem(INSTALL_VISIT_KEY, "1");
  }
  return visits;
}

/** Register from effects; loads once after a real interaction or the fallback delay. */
export function afterInteraction(callback: () => void, delay = 10_000) {
  let done = false;
  const events = ["pointerdown", "keydown", "touchstart"] as const;
  const clean = () => { clearTimeout(timer); events.forEach(e => window.removeEventListener(e, run)); };
  const run = () => { if (done) return; done = true; clean(); callback(); };
  const timer = window.setTimeout(run, delay);
  events.forEach(e => window.addEventListener(e, run, { passive: true }));
  return clean;
}