export type MenuItem = { label: string; to: string };

export const DEFAULT_MENU: MenuItem[] = [
  { label: "Shop", to: "/shop" },
  { label: "Tyres", to: "/car-tyres" },
  { label: "By vehicle", to: "/vehicles" },
  { label: "Budget shopper", to: "/budget" },
  { label: "I just bought a car", to: "/new-car" },
];

/** Parse the `header_menu` site setting (JSON array). Falls back to defaults when empty/invalid. */
export function parseMenu(raw: string | undefined | null): MenuItem[] {
  if (!raw || !raw.trim()) return DEFAULT_MENU;
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return DEFAULT_MENU;
    const items = arr
      .map((x) => ({ label: String(x?.label ?? "").trim(), to: String(x?.to ?? "").trim() }))
      .filter((x) => x.label && x.to);
    return items;
  } catch {
    return DEFAULT_MENU;
  }
}
