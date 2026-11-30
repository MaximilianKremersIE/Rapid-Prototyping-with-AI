// Fair-price & warning-sign computation. Runs on the server inside fetchListings,
// over the active idealista listings, so it always reflects the latest sync.
export type FairLevel = "fair" | "good" | "above" | "wellBelow";
export type Fair = { level: FairLevel; typical: number; n: number; diff: number };
export type Flag = { k: "price"; pct: number } | { k: "photos"; n: number } | { k: "phrase"; phrase: string };

type Row = {
  id: string;
  type: "room" | "flat";
  price: number;
  size: number;
  numPhotos?: number | undefined;
  description?: string | undefined;
  neighborhood?: string | null;
  district?: string | null;
  municipality?: string | null;
};

const MIN_N = 5;
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const RISK = [
  "western union", "moneygram", "pay before viewing", "payment before viewing", "deposit before", "pago por adelantado",
  "transferencia antes", "i am abroad", "i'm abroad", "i am out of the country", "i'm out of the country",
  "estoy en el extranjero", "keys by post", "send the keys", "send you the keys", "enviar las llaves", "envio las llaves",
  "airbnb will handle", "only by email", "only by whatsapp", "solo por email", "solo por whatsapp", "solo por correo",
];

export function computeFair(rows: Row[]) {
  const groups = new Map<string, number[]>();
  const add = (k: string, v: number) => {
    const g = groups.get(k);
    if (g) g.push(v);
    else groups.set(k, [v]);
  };
  const keys = (r: Row) => {
    const levels = r.type === "flat" ? [r.neighborhood, r.district, r.municipality] : [r.neighborhood, r.district];
    return levels.map((x, i) => (x ? `${r.type}|${i}|${norm(x)}` : null));
  };
  const metric = (r: Row) => (r.type === "flat" ? (r.size > 0 ? r.price / r.size : null) : r.price);
  for (const r of rows) {
    const v = metric(r);
    if (v == null) continue;
    keys(r).forEach((k) => k && add(k, v));
  }
  const out = new Map<string, { fair: Fair | undefined; flags: Flag[] }>();
  for (const r of rows) {
    const flags: Flag[] = [];
    let fair: Fair | undefined;
    const v = metric(r);
    if (v != null) {
      for (const k of keys(r)) {
        const all = k ? groups.get(k) : undefined;
        if (!all) continue;
        // Exclude the listing itself from its own comparison median.
        const self = all.indexOf(v);
        const g = self >= 0 ? [...all.slice(0, self), ...all.slice(self + 1)] : all;
        if (g.length < MIN_N) continue;
        const med = median(g);
        const typical = Math.round(r.type === "flat" ? med * r.size : med);
        const ratio = r.price / typical - 1;
        const level: FairLevel = ratio > 0.1 ? "above" : ratio >= -0.1 ? "fair" : ratio >= -0.3 ? "good" : "wellBelow";
        fair = { level, typical, n: g.length, diff: Math.round(r.price - typical) };
        if (ratio < -0.35) flags.push({ k: "price", pct: Math.round(-ratio * 100) });
        break;
      }
    }
    if (r.numPhotos != null && r.numPhotos < 3) flags.push({ k: "photos", n: r.numPhotos });
    if (r.description) {
      const d = norm(r.description);
      const hit = RISK.find((p) => d.includes(p));
      if (hit) flags.push({ k: "phrase", phrase: hit });
    }
    out.set(r.id, { fair, flags });
  }
  return out;
}
