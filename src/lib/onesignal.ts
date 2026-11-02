// OneSignal Web Push integration (v16 SDK).
// The App ID is a public identifier shipped to every browser — not a secret.
// Set it here once your OneSignal app is created.
export const ONESIGNAL_APP_ID = "f82bd73a-5306-410c-abbe-a85904d08f22";

const SDK_URL = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";

declare global {
  interface Window {
    OneSignalDeferred?: Array<(OneSignal: OneSignalApi) => void>;
    OneSignal?: OneSignalApi;
  }
}

interface OneSignalApi {
  init(options: {
    appId: string;
    allowLocalhostAsSecureOrigin?: boolean;
    notifyButton?: { enable: boolean };
  }): Promise<void>;
  Slidedown: { promptPush(): Promise<void> };
  Notifications: {
    permission: boolean;
    addEventListener(event: string, listener: (value: unknown) => void): void;
  };
  User: {
    PushSubscription: {
      id?: string | null;
      optedIn: boolean;
    };
  };
  login(externalId: string): Promise<void>;
  logout(): Promise<void>;
}

let initPromise: Promise<OneSignalApi | null> | null = null;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

export function isPushConfigured(): boolean {
  return ONESIGNAL_APP_ID.length > 0;
}

function loadSdk(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.OneSignal) {
      resolve();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${SDK_URL}"]`,
    );
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () =>
        reject(new Error("OneSignal SDK failed to load")),
      );
      return;
    }
    const script = document.createElement("script");
    script.src = SDK_URL;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("OneSignal SDK failed to load"));
    document.head.appendChild(script);
  });
}

/** Loads and initialises OneSignal once. Returns null when not configured. */
export function initOneSignal(): Promise<OneSignalApi | null> {
  if (!isBrowser() || !isPushConfigured()) return Promise.resolve(null);
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    return Promise.resolve(null);
  }
  if (!initPromise) {
    initPromise = (async () => {
      window.OneSignalDeferred = window.OneSignalDeferred ?? [];
      await loadSdk();
      const OneSignal = window.OneSignal;
      if (!OneSignal) return null;
      await OneSignal.init({
        appId: ONESIGNAL_APP_ID,
        allowLocalhostAsSecureOrigin: true,
      });
      return OneSignal;
    })().catch((error) => {
      console.error("OneSignal init failed", error);
      return null;
    });
  }
  return initPromise;
}

/** Shows the native notification permission prompt. */
export async function promptForPush(): Promise<boolean> {
  const OneSignal = await initOneSignal();
  if (!OneSignal) return false;
  await OneSignal.Slidedown.promptPush();
  return OneSignal.Notifications.permission;
}

/** True when this browser is subscribed to push. */
export async function isPushSubscribed(): Promise<boolean> {
  const OneSignal = await initOneSignal();
  if (!OneSignal) return false;
  return OneSignal.Notifications.permission && OneSignal.User.PushSubscription.optedIn;
}
