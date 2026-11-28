import { useEffect, useState } from "react";
/** Re-render at the confirmed deadline even if a shopper leaves this page open. */
export function useSaleExpiry(end?: string | null) {
  const [, refresh] = useState(0);
  useEffect(() => {
    if (!end) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const remaining = Date.parse(end) - Date.now();
      if (remaining <= 0) { refresh(v => v + 1); return; }
      timer = setTimeout(schedule, Math.min(remaining + 1, 2147483647));
    };
    schedule();
    return () => clearTimeout(timer);
  }, [end]);
}