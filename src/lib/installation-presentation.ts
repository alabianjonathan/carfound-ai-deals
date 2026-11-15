import type { InstallationView } from "./installations";

export const INSTALLATIONS_PAGE_SIZE = 6;
export function visibleInstallations<T>(rows: T[], pages: number) {
  return rows.slice(0, Math.max(1, pages) * INSTALLATIONS_PAGE_SIZE);
}
export function installationHero(rows: InstallationView[]) {
  return rows.find(row => row.cover_image && row.cover_alt && row.category !== "Seat covers & floor mats")
    ?? rows.find(row => row.cover_image && row.cover_alt);
}