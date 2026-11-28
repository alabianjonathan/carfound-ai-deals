import { PAGE_CONTENT_DATES } from "./page-content-dates";

export function lastmodDate(timestamp: string | null | undefined): string | undefined {
  if (!timestamp) return undefined;
  const parsed = new Date(timestamp);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString().slice(0, 10);
}

export function pageContentDate(path: string, recordedTimestamp?: string | null): string | undefined {
  const dates = [PAGE_CONTENT_DATES[path], lastmodDate(recordedTimestamp)].filter((value): value is string => !!value);
  return dates.sort().at(-1);
}

/** Paginate public sources to exhaustion, propagating failures instead of returning partial XML. */
export async function collectSitemapPages<T>(readPage: (offset: number, size: number) => Promise<T[]>, size = 200): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; ; offset += size) {
    const page = await readPage(offset, size);
    rows.push(...page);
    if (page.length < size) return rows;
  }
}