/**
 * File-backed stand-in for the database client. The site runs fully static:
 * every public read is answered from src/data/static-db.json and every write
 * is a silent no-op (logging) or reports that the feature is unavailable.
 */
import raw from "@/data/static-db.json";

type Row = Record<string, unknown>;
type Result = { data: unknown; error: { message: string } | null; count?: number | null };

const DB = raw as unknown as Record<string, Row[]>;

/** Foreign keys used by embedded selects such as products(name,slug). */
const RELATIONS: Record<string, { fk: string; many?: boolean; via?: string }> = {
  products: { fk: "product_id" },
  categories: { fk: "category_id" },
  vehicle_makes: { fk: "make_id" },
  vehicle_models: { fk: "model_id" },
  bundles: { fk: "bundle_id" },
  recommendation_tags: { fk: "tag_id" },
};

function splitTop(s: string): string[] {
  const out: string[] = [];
  let depth = 0, cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function project(table: string, row: Row, cols: string): Row {
  const parts = splitTop(cols || "*");
  if (parts.length === 1 && parts[0] === "*") return { ...row };
  const out: Row = {};
  for (const p of parts) {
    const m = /^(?:(\w+):)?(\w+)(?:!\w+)?\((.*)\)$/s.exec(p);
    if (m) {
      const alias = m[1] ?? m[2]!, rel = m[2]!, inner = m[3]!;
      const relRows = DB[rel] ?? [];
      const meta = RELATIONS[rel];
      if (meta && meta.fk in row) {
        const hit = relRows.find((r) => r["id"] === row[meta.fk]);
        out[alias] = hit ? project(rel, hit, inner) : null;
      } else {
        // reverse (one-to-many): child rows pointing back at this table
        const back = Object.entries(RELATIONS).find(([t]) => t === table)?.[1]?.fk;
        out[alias] = back ? relRows.filter((r) => r[back] === row["id"]).map((r) => project(rel, r, inner)) : [];
      }
    } else if (p === "*") Object.assign(out, row);
    else {
      const [name, alias] = p.includes(":") ? [p.split(":")[1]!, p.split(":")[0]!] : [p, p];
      out[alias.trim()] = row[name.trim()] ?? null;
    }
  }
  return out;
}

const cmp = (a: unknown, b: unknown) => (a == null && b == null ? 0 : a == null ? 1 : b == null ? -1 : (a as never) < (b as never) ? -1 : (a as never) > (b as never) ? 1 : 0);

function likeRe(p: string, ci: boolean) {
  const esc = p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".");
  return new RegExp(`^${esc}$`, ci ? "is" : "s");
}

class Query implements PromiseLike<Result> {
  private filters: ((r: Row) => boolean)[] = [];
  private orders: { col: string; asc: boolean }[] = [];
  private cols = "*";
  private lim: number | null = null;
  private from_ = 0;
  private mode: "many" | "single" | "maybe" = "many";
  private write = false;
  private head = false;
  private counting = false;
  constructor(private table: string) {}
  select(cols = "*", opts?: { count?: string; head?: boolean }) { this.cols = cols; this.head = !!opts?.head; this.counting = !!opts?.count; return this; }
  insert() { this.write = true; return this; }
  update() { this.write = true; return this; }
  upsert() { this.write = true; return this; }
  delete() { this.write = true; return this; }
  private f(fn: (r: Row) => boolean) { this.filters.push(fn); return this; }
  eq(c: string, v: unknown) { return this.f((r) => r[c] === v); }
  neq(c: string, v: unknown) { return this.f((r) => r[c] !== v); }
  gt(c: string, v: unknown) { return this.f((r) => cmp(r[c], v) > 0); }
  gte(c: string, v: unknown) { return this.f((r) => r[c] != null && cmp(r[c], v) >= 0); }
  lt(c: string, v: unknown) { return this.f((r) => r[c] != null && cmp(r[c], v) < 0); }
  lte(c: string, v: unknown) { return this.f((r) => r[c] != null && cmp(r[c], v) <= 0); }
  is(c: string, v: unknown) { return this.f((r) => (r[c] ?? null) === v); }
  in(c: string, vs: unknown[]) { return this.f((r) => vs.includes(r[c])); }
  contains(c: string, vs: unknown[]) { return this.f((r) => Array.isArray(r[c]) && vs.every((v) => (r[c] as unknown[]).includes(v))); }
  like(c: string, p: string) { const re = likeRe(p, false); return this.f((r) => re.test(String(r[c] ?? ""))); }
  ilike(c: string, p: string) { const re = likeRe(p, true); return this.f((r) => re.test(String(r[c] ?? ""))); }
  not(c: string, op: string, v: unknown) { return this.f((r) => (op === "is" ? (r[c] ?? null) !== v : r[c] !== v)); }
  or(expr: string) {
    const tests = expr.split(",").map((part) => {
      const [c, op, ...rest] = part.split(".");
      const v = rest.join(".");
      return (r: Row) => {
        const x = r[c!];
        if (op === "eq") return String(x) === v;
        if (op === "ilike") return likeRe(v, true).test(String(x ?? ""));
        if (op === "is") return (x ?? null) === (v === "null" ? null : v);
        return false;
      };
    });
    return this.f((r) => tests.some((t) => t(r)));
  }
  order(col: string, opts?: { ascending?: boolean }) { this.orders.push({ col, asc: opts?.ascending !== false }); return this; }
  limit(n: number) { this.lim = n; return this; }
  range(a: number, b: number) { this.from_ = a; this.lim = b - a + 1; return this; }
  single() { this.mode = "single"; return this; }
  maybeSingle() { this.mode = "maybe"; return this; }
  abortSignal() { return this; }
  private run(): Result {
    if (this.write) return { data: null, error: null };
    let rows = (DB[this.table] ?? []).filter((r) => this.filters.every((f) => f(r)));
    for (const o of [...this.orders].reverse()) rows = [...rows].sort((a, b) => (o.asc ? 1 : -1) * cmp(a[o.col], b[o.col]));
    const count = rows.length;
    rows = rows.slice(this.from_, this.lim == null ? undefined : this.from_ + this.lim);
    const data = rows.map((r) => project(this.table, r, this.cols));
    if (this.head) return { data: null, error: null, count };
    if (this.mode === "single") return data[0] ? { data: data[0], error: null } : { data: null, error: { message: "Row not found" } };
    if (this.mode === "maybe") return { data: data[0] ?? null, error: null };
    return { data, error: null, count: this.counting ? count : null };
  }
  then<A = Result, B = never>(ok?: ((v: Result) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return Promise.resolve(this.run()).then(ok, bad);
  }
}

const storage = {
  from: () => ({
    createSignedUrl: async () => ({ data: null, error: { message: "Storage is unavailable on the static site." } }),
    upload: async () => ({ data: null, error: { message: "Uploads are unavailable on the static site." } }),
    remove: async () => ({ data: null, error: null }),
    getPublicUrl: (p: string) => ({ data: { publicUrl: p } }),
  }),
};

export const staticDb = {
  from: (table: string) => new Query(table),
  rpc: async () => ({ data: null, error: { message: "Unavailable on the static site." } }),
  storage,
};

/** Typed as the real client so existing query code keeps compiling. */
export function staticClient<T>(): T {
  return staticDb as unknown as T;
}
