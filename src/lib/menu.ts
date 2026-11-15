export type MenuItem = { label: string; to: string };

export const DEFAULT_MENU: MenuItem[] = [
  { label: "Shop", to: "/shop" },
  { label: "Car Gifts", to: "/car-accessories-gifts" },
  { label: "Installations", to: "/installations" },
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
      .filter((x) => x.label && x.to && !x.to.startsWith("/car-tyres"));
    const withGifts = items.some(item => item.to.replace(/\/$/, '') === '/car-accessories-gifts') ? items : [items[0] ?? DEFAULT_MENU[0], { label: 'Car Gifts', to: '/car-accessories-gifts' }, ...items.slice(1)].filter((item): item is MenuItem => Boolean(item));
    return withGifts.some(item => item.to.replace(/\/$/, '') === '/installations') ? withGifts : [...withGifts, { label: "Installations", to: "/installations" }];
  } catch {
    return DEFAULT_MENU;
  }
}
