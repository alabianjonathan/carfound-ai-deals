import { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { afterInteraction } from "@/lib/mobile-prompts";
import {
  initOneSignal,
  isPushConfigured,
  isPushSubscribed,
  promptForPush,
} from "@/lib/onesignal";

const DISMISSED_KEY = "caraccessories-push-dismissed";

/**
 * Floating opt-in prompt for OneSignal web push notifications.
 * Renders nothing until a OneSignal App ID is configured, the browser
 * supports push, and the visitor has neither subscribed nor dismissed it.
 */
export function PushOptIn() {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isPushConfigured()) return;
    let cancelled = false;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISSED_KEY) === "1";
    } catch {
      /* Storage can be unavailable in private browsing. */
    }
    if (dismissed) return;
    const cancelDelay = afterInteraction(() => { void (async () => {
      const OneSignal = await initOneSignal();
      if (!OneSignal || cancelled) return;
      const subscribed = await isPushSubscribed();
      if (!cancelled && !subscribed) setVisible(true);
    })(); });
    return () => {
      cancelled = true;
      cancelDelay();
    };
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      /* Dismiss for this visit if storage is unavailable. */
    }
  };

  const subscribe = async () => {
    setBusy(true);
    try {
      const granted = await promptForPush();
      if (granted) setVisible(false);
    } finally {
      setBusy(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="mx-3 my-4 md:mx-auto md:max-w-sm">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-lg">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Bell className="h-4 w-4" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">
              Get deal alerts on your phone
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Be first to know about new stock, price drops and restocks for your car.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Button size="sm" onClick={subscribe} disabled={busy}>
                {busy ? "One moment…" : "Turn on notifications"}
              </Button>
              <Button size="sm" variant="ghost" onClick={dismiss}>
                Not now
              </Button>
            </div>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss notifications prompt"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
