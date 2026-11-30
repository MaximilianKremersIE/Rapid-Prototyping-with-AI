// Server-only: listing reads (admin client) with an in-memory cache keyed by the latest successful sync.
import type { Feel, Listing, ServerInsights } from "@/data/listings";
import type { Features } from "./features";
import { computeFair, type Fair, type Flag } from "./fair";

type Row = {
  property_code: string;
  public_id: string;
  features: Features | null;
  type: string;
  price: number;
  size_m2: number | null;
  bedrooms: number | null;
  baths: number | null;
  floor: string | null;
  exterior: boolean | null;
  has_lift: boolean | null;
  lat: number | null;
  lng: number | null;
  address: string | null;
  show_address: boolean | null;
  district: string | null;
  neighborhood: string | null;
  municipality: string | null;
  thumbnail: string | null;
  num_photos: number | null;
  url: string | null;
  ac_confirmed: boolean;
  description: string | null;
  feel: string;
  last_seen: string;
};
type Place = { name: string; walk_min: number; lat?: number; lng?: number } | null;
type InsRow = { metro: Place; bus: Place; gym: Place; supermarket: Place; commute_tower_min: number | null; commute_molina_min: number | null; commute_done: boolean };
type Base = { rows: Row[]; byPublic: Map<string, Row>; ins: Map<string, InsRow>; fair: Map<string, { fair?: Fair; flags: Flag[] }>; lastSync: string | null };

let cache: { key: string; base: Base } | null = null;

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

export async function getBase(): Promise<Base> {
  const sb = await admin();
  // Key = latest successful sync + latest insight write, so new listing_insights show up without a new sync (in every isolate).
  const [{ data: log }, { data: lastIns }] = await Promise.all([
    sb.from("sync_log").select("id").eq("success", true).order("id", { ascending: false }).limit(1).maybeSingle(),
    sb.from("listing_insights").select("computed_at").order("computed_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const key = `${log?.id ?? 0}|${lastIns?.computed_at ?? ""}`;
  if (cache && cache.key === key) return cache.base;
  const { data, error } = await sb
    .from("listings")
    .select(
      "property_code,public_id,features,type,price,size_m2,bedrooms,baths,floor,exterior,has_lift,lat,lng,address,show_address,district,neighborhood,municipality,thumbnail,num_photos,url,ac_confirmed,description,feel,last_seen",
    )
    .eq("active", true)
    .eq("type", "flat")
    .order("last_seen", { ascending: false })
    .limit(1000);
  if (error) {
    console.error("[listings]", error.message);
    return { rows: [], byPublic: new Map(), ins: new Map(), fair: new Map(), lastSync: null };
  }
  const rows = ((data ?? []) as Row[]).filter((r) => Number(r.price) > 0);
  const ins = new Map<string, InsRow>();
  const codes = rows.map((r) => r.property_code);
  for (let i = 0; i < codes.length; i += 300) {
    const { data: ir } = await sb
      .from("listing_insights")
      .select("property_code,metro,bus,gym,supermarket,commute_tower_min,commute_molina_min,commute_done")
      .in("property_code", codes.slice(i, i + 300));
    for (const r of ir ?? []) ins.set(r.property_code, r as unknown as InsRow);
  }
  let lastSync: string | null = null;
  for (const r of rows) if (!lastSync || r.last_seen > lastSync) lastSync = r.last_seen;
  const fair = computeFair(
    rows.map((r) => ({
      id: r.property_code,
      type: r.type === "room" ? ("room" as const) : ("flat" as const),
      price: Number(r.price),
      size: Number(r.size_m2 ?? 0),
      numPhotos: r.num_photos ?? undefined,
      description: r.description ?? undefined,
      neighborhood: r.neighborhood,
      district: r.district,
      municipality: r.municipality,
    })),
  ) as Base["fair"];
  const base = { rows, byPublic: new Map(rows.map((r) => [r.public_id, r])), ins, fair, lastSync };
  cache = { key, base };
  return base;
}

/** Minutes and names only; place coordinates only for entitled homes. undefined = not computed yet. */
function insightsOf(i: InsRow | undefined, entitled: boolean): ServerInsights | undefined {
  if (!i) return undefined;
  const pl = (p: Place) => (p ? { name: p.name, walkMin: p.walk_min, ...(entitled && p.lat != null && p.lng != null ? { loc: { lat: p.lat, lng: p.lng } } : {}) } : null);
  return {
    metro: pl(i.metro),
    bus: pl(i.bus),
    gym: pl(i.gym),
    supermarket: pl(i.supermarket),
    commute: i.commute_done
      ? {
          tower: i.commute_tower_min != null ? { minutes: i.commute_tower_min } : null,
          molina: i.commute_molina_min != null ? { minutes: i.commute_molina_min } : null,
        }
      : undefined,
  };
}

const round2 = (n: number | null) => (n == null ? undefined : Math.round(n * 100) / 100);
const areaOf = (r: Row) => [r.neighborhood, r.district ?? r.municipality].filter(Boolean).join(", ") || r.municipality || "Madrid";

/** Full data for entitled listings; card-only fields otherwise (no street, URL, photo, description or exact location). */
export function project(r: Row, b: Pick<Base, "fair" | "ins">, entitled: boolean): Listing {
  const fair = b.fair;
  const area = areaOf(r);
  const f = fair.get(r.property_code);
  const common = {
    id: r.public_id,
    area,
    price: Number(r.price),
    sizeM2: r.size_m2 ? Number(r.size_m2) : null,
    baths: r.baths ?? null,
    feel: (r.feel as Feel) ?? "quiet",
    features: r.features ?? undefined,
    insights: insightsOf(b.ins.get(r.property_code), entitled),
    floor: r.floor ?? undefined,
    exterior: r.exterior ?? undefined,
    hasLift: r.has_lift ?? undefined,
    fair: f?.fair,
    flags: f?.flags,
    entitled,
  };
  const extra = entitled
    ? {
        address: (r.address ?? area)
          .replace(/^(Room|Flat \/ apartment|Studio|Penthouse|Duplex|Detached house|Semi-detached house|Terraced house|Country house|House|Chalet) in /i, "")
          .replace(/, Madrid$/, ""),
        showAddress: r.show_address !== false,
        lat: r.lat ?? undefined,
        lng: r.lng ?? undefined,
        thumbnail: r.thumbnail ?? undefined,
        numPhotos: r.num_photos ?? undefined,
        url: r.url ?? undefined,
        description: r.description ?? undefined,
      }
    : { address: area, showAddress: false, lat: round2(r.lat), lng: round2(r.lng), numPhotos: r.num_photos ?? undefined };
  return { ...common, ...extra, type: "flat" as const, bedrooms: r.bedrooms ?? 0 };
}

export const FREE_VIEWS = 3;
