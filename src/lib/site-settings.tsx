import { createContext, useContext, type ReactNode } from "react";

export type SiteSettingsMap = Record<string, string>;

const Ctx = createContext<SiteSettingsMap>({});

export function SiteSettingsProvider({ value, children }: { value: SiteSettingsMap; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Site-wide settings managed in /admin/settings (logo, contact, etc.). */
export function useSiteSettings(): SiteSettingsMap {
  return useContext(Ctx);
}
