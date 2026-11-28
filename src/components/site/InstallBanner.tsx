import { useEffect, useState } from "react";
import { Smartphone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackInstallEvent } from "@/lib/install-track";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { INSTALL_DISMISSED_KEY, INSTALL_CART_KEY, installBannerEligible, recordVisit } from "@/lib/mobile-prompts";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISSED_KEY = INSTALL_DISMISSED_KEY;

export function InstallBanner() {
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [instructions, setInstructions] = useState(false);

  const platform = ios ? "ios" : typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent) ? "android" : "other";

  useEffect(() => {
    if (visible) trackInstallEvent("shown", platform);
  }, [visible, platform]);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)");
    const standalone = window.matchMedia("(display-mode: standalone)");
    const appleStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIos(/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    let dismissed = false;
    let visits = 0;
    let cartAdded = false;
    let dismissedAt: number | null = null;
    try {
      visits = recordVisit();
      cartAdded = sessionStorage.getItem(INSTALL_CART_KEY) === "1";
      const stored = localStorage.getItem(DISMISSED_KEY);
      // Migrate the old permanent flag into a fresh 30-day suppression.
      if (stored === "1") localStorage.setItem(DISMISSED_KEY, String(Date.now()));
      dismissedAt = stored ? (stored === "1" ? Date.now() : Number(stored)) : null;
    } catch { /* Don't interrupt shopping when storage is unavailable. */ }
    const update = () => {
      try { const stored = localStorage.getItem(DISMISSED_KEY); dismissedAt = stored ? Number(stored) : null; } catch { /* Retain the current dismissal state. */ }
      const show = mobile.matches && !standalone.matches && !appleStandalone && !dismissed && installBannerEligible(visits, cartAdded, dismissedAt);
      setVisible(show);
      if (!show) setInstructions(false);
    };
    const beforeInstall = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const installed = () => { trackInstallEvent("installed", /iPad|iPhone|iPod/.test(navigator.userAgent) ? "ios" : /Android/i.test(navigator.userAgent) ? "android" : "other"); dismissed = true; setVisible(false); setInstructions(false); setPrompt(null); };
    const added = () => { cartAdded = true; update(); };
    const closed = () => { dismissed = true; update(); };
    update();
    mobile.addEventListener("change", update);
    standalone.addEventListener("change", update);
    window.addEventListener("beforeinstallprompt", beforeInstall);
    window.addEventListener("appinstalled", installed);
    window.addEventListener("caraccessories:cart-added", added);
    window.addEventListener("caraccessories:install-dismissed", closed);
    return () => {
      mobile.removeEventListener("change", update);
      standalone.removeEventListener("change", update);
      window.removeEventListener("beforeinstallprompt", beforeInstall);
      window.removeEventListener("appinstalled", installed);
      window.removeEventListener("caraccessories:cart-added", added);
      window.removeEventListener("caraccessories:install-dismissed", closed);
    };
  }, []);

  const dismiss = () => {
    trackInstallEvent("dismissed", platform);
    setVisible(false);
    try { localStorage.setItem(DISMISSED_KEY, String(Date.now())); } catch { /* Dismiss for this visit if storage is unavailable. */ }
    window.dispatchEvent(new Event("caraccessories:install-dismissed"));
  };

  const install = async () => {
    trackInstallEvent("install_click", platform);
    if (!prompt) { setInstructions(true); trackInstallEvent("instructions_shown", platform); return; }
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      trackInstallEvent(choice.outcome === "accepted" ? "prompt_accepted" : "prompt_declined", platform);
      if (choice.outcome === "accepted") setVisible(false);
    } catch {
      setInstructions(true);
      trackInstallEvent("instructions_shown", platform);
    } finally {
      setPrompt(null);
    }
  };

  if (!visible) return null;

  return (
    <>
      <aside aria-label="Install CarAccessories.ng" className="border-b border-primary/15 bg-primary-soft md:hidden">
        <div className="container-page flex items-center gap-2 py-3">
          <img src="/icons/app-192.png" alt="" width={40} height={40} className="size-10 shrink-0 rounded-md object-contain" />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold leading-4 text-foreground"><span className="block whitespace-nowrap">CarAccessories.ng</span><span className="block text-xs">on your phone</span></p>
            <p className="text-xs leading-4 text-muted-foreground">Your car. Your style. One tap away.</p>
          </div>
          <Button size="sm" onClick={() => void install()}><Smartphone />Install</Button>
          <Button variant="ghost" size="icon" className="size-8 shrink-0" aria-label="Dismiss install banner" title="Dismiss install banner" onClick={dismiss}><X /></Button>
        </div>
      </aside>
      <Dialog open={instructions} onOpenChange={setInstructions}>
        <DialogContent className="max-w-[calc(100%-2rem)] rounded-lg md:hidden">
          <DialogHeader>
            <DialogTitle>Add CarAccessories.ng to your phone</DialogTitle>
            <DialogDescription>{ios ? "Open this site in Safari to add it to your Home Screen." : "Open this site in Chrome to install it from the browser menu."}</DialogDescription>
          </DialogHeader>
          <ol className="list-decimal space-y-3 pl-5 text-sm text-foreground">
            {ios ? <><li>Tap Safari’s Share button.</li><li>Choose <strong>Add to Home Screen</strong> (you may need to scroll).</li><li>Keep <strong>Open as Web App</strong> enabled if shown, then tap <strong>Add</strong>.</li></> : <><li>Tap Chrome’s three-dot menu.</li><li>Choose <strong>Add to Home screen</strong> or <strong>Install app</strong>.</li><li>Confirm <strong>Install</strong> or <strong>Add</strong>.</li></>}
          </ol>
          <Button onClick={() => setInstructions(false)}>Done</Button>
        </DialogContent>
      </Dialog>
    </>
  );
}