// Server-only: neighbourhood data per listing, computed once and stored in listing_insights.
// Nearest places: computed locally in the database from the `pois` table (OpenStreetMap, imported once — see pois.server.ts).
// Commute: Google Routes computeRoutes (TRANSIT, field mask routes.duration only). Google is used for nothing else.

export const CAMPUS_LOC = {
  tower: { lat: 40.4777, lng: -3.6886 },
  molina: { lat: 40.4389, lng: -3.6858 },
} as const;

type LatLng = { lat: number; lng: number };
export type Place = { name: string; walk_min: number; lat: number; lng: number } | null;
type Kind = "metro" | "bus" | "gym" | "supermarket";

const RADIUS = 2000;

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

const walkMin = (m: number) => Math.max(1, Math.round((m * 1.3) / 80));

/** Nearest POI of each kind within 2 km (bounding-box prefilter + haversine, in SQL). */
export async function nearestPlaces(p: LatLng): Promise<Record<Kind, Place>> {
  const sb = await admin();
  const { data, error } = await sb.rpc("nearest_pois", { _lat: p.lat, _lng: p.lng, _radius: RADIUS });
  if (error) throw new Error(`nearest_pois: ${error.message}`);
  const out: Record<Kind, Place> = { metro: null, bus: null, gym: null, supermarket: null };
  for (const r of data ?? []) out[r.kind as Kind] = { name: r.name, walk_min: walkMin(r.dist_m), lat: r.lat, lng: r.lng };
  return out;
}

/** Next weekday 08:30 in Europe/Madrid, as an ISO instant. */
export function nextWeekday830Madrid(now = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" });
  for (let i = 1; i <= 7; i++) {
    const d = new Date(now.getTime() + i * 86400_000);
    const parts = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, x.value]));
    if (parts["weekday"] === "Sat" || parts["weekday"] === "Sun") continue;
    const y = +parts["year"]!, m = +parts["month"]!, day = +parts["day"]!;
    // Find the UTC instant whose Madrid wall time is 08:30.
    const guess = Date.UTC(y, m - 1, day, 8, 30);
    const madrid = new Date(new Date(guess).toLocaleString("en-US", { timeZone: "Europe/Madrid" }));
    const utc = new Date(new Date(guess).toLocaleString("en-US", { timeZone: "UTC" }));
    return new Date(guess - (madrid.getTime() - utc.getTime())).toISOString();
  }
  return new Date(now.getTime() + 86400_000).toISOString();
}

async function transitMinutes(from: LatLng, to: LatLng, key: string, departureTime: string): Promise<number | null> {
  const res = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": "routes.duration" },
    body: JSON.stringify({
      origin: { location: { latLng: { latitude: from.lat, longitude: from.lng } } },
      destination: { location: { latLng: { latitude: to.lat, longitude: to.lng } } },
      travelMode: "TRANSIT",
      departureTime,
    }),
  });
  if (!res.ok) throw new Error(`Routes ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = (await res.json()) as { routes?: { duration?: string }[] };
  const dur = j.routes?.[0]?.duration;
  if (!dur) return null; // nothing found is a real, stored result
  return Math.max(1, Math.round(parseFloat(dur) / 60));
}

type Target = { property_code: string; lat: number; lng: number };

/** Id of the latest successful full sync (test runs only as a fallback). */
async function latestSyncId(): Promise<number | null> {
  const sb = await admin();
  const { data: full } = await sb.from("sync_log").select("id").eq("success", true).neq("trigger", "test").order("id", { ascending: false }).limit(1).maybeSingle();
  if (full?.id != null) return full.id as number;
  const { data: any } = await sb.from("sync_log").select("id").eq("success", true).order("id", { ascending: false }).limit(1).maybeSingle();
  return (any?.id as number | undefined) ?? null;
}

/**
 * Active listings seen in the latest successful sync, with coordinates, that have no insights,
 * moved, or still lack commute data (when a key exists). Listings not seen in that sync are skipped —
 * they go inactive at the next sync, so no calls are spent on them.
 */
export async function pendingInsights(limit: number): Promise<{ targets: Target[]; skippedStale: number }> {
  const sb = await admin();
  const syncId = await latestSyncId();
  const [{ data: rows }, { data: ins }] = await Promise.all([
    sb.from("listings").select("property_code,lat,lng,last_seen_sync").eq("active", true).not("lat", "is", null).not("lng", "is", null).order("last_seen", { ascending: false }).limit(2000),
    sb.from("listing_insights").select("property_code,lat,lng,commute_done").limit(5000),
  ]);
  const have = new Map((ins ?? []).map((r) => [r.property_code, r]));
  const hasKey = !!process.env["GOOGLE_MAPS_SERVER_KEY"];
  const targets: Target[] = [];
  let skippedStale = 0;
  for (const r of rows ?? []) {
    const h = have.get(r.property_code);
    const moved = h && (Math.abs((h.lat ?? 0) - r.lat!) > 1e-5 || Math.abs((h.lng ?? 0) - r.lng!) > 1e-5);
    if (h && !moved && !(hasKey && !h.commute_done)) continue;
    if (syncId != null && r.last_seen_sync !== syncId) {
      skippedStale++;
      continue;
    }
    if (targets.length < limit) targets.push({ property_code: r.property_code, lat: r.lat!, lng: r.lng! });
  }
  return { targets, skippedStale };
}

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 500);

/** Default sized so one admin click finishes well under the 90 s gateway limit. */
export async function computeInsights(limit: number, budgetMs = 70_000) {
  const sb = await admin();
  const key = process.env["GOOGLE_MAPS_SERVER_KEY"];
  if (!key) console.warn("[insights] GOOGLE_MAPS_SERVER_KEY is not set — skipping the Google Routes commute.");
  const firstErrors: { places?: string; routes?: string; db?: string } = {};
  const { count: poiCount } = await sb.from("pois").select("id", { count: "exact", head: true });
  if (!poiCount) {
    // Without POIs we'd store "nothing nearby" for every home — skip entirely until places are imported.
    firstErrors.places = "The places table is empty — run \"Refresh places (OpenStreetMap)\" first.";
    const after = await pendingInsights(5000);
    return { processed: 0, errors: 0, remaining: after.targets.length, skippedNotInLatestSync: after.skippedStale, googleKey: !!key, firstErrors };
  }
  const { targets } = await pendingInsights(limit);
  const started = Date.now();
  const departure = nextWeekday830Madrid();
  let done = 0;
  let errors = 0;
  for (const t of targets) {
    if (Date.now() - started > budgetMs) break;
    const p = { lat: t.lat, lng: t.lng };
    let places: Record<Kind, Place> | null = null;
    try {
      places = await nearestPlaces(p);
    } catch (e) {
      console.error("[insights] nearest places failed", t.property_code, msg(e));
      firstErrors.places ??= msg(e);
    }
    if (!places) {
      errors++;
      continue;
    }
    let tower: number | null = null;
    let molina: number | null = null;
    let commuteDone = false;
    if (key) {
      try {
        [tower, molina] = await Promise.all([transitMinutes(p, CAMPUS_LOC.tower, key, departure), transitMinutes(p, CAMPUS_LOC.molina, key, departure)]);
        commuteDone = true;
      } catch (e) {
        console.error("[insights] Routes failed", t.property_code, msg(e));
        firstErrors.routes ??= msg(e);
      }
    }
    const { data: prev } = await sb.from("listing_insights").select("*").eq("property_code", t.property_code).maybeSingle();
    const row = {
      property_code: t.property_code,
      metro: places.metro,
      bus: places.bus,
      gym: places.gym,
      supermarket: places.supermarket,
      commute_tower_min: commuteDone ? tower : prev?.commute_tower_min ?? null,
      commute_molina_min: commuteDone ? molina : prev?.commute_molina_min ?? null,
      commute_done: commuteDone || (prev?.commute_done ?? false),
      lat: t.lat,
      lng: t.lng,
      computed_at: new Date().toISOString(),
    };
    const { error } = await sb.from("listing_insights").upsert(row, { onConflict: "property_code" });
    if (error) {
      console.error("[insights] upsert", error.message);
      firstErrors.db ??= error.message;
      errors++;
    } else done++;
  }
  const after = await pendingInsights(5000);
  return {
    processed: done,
    errors,
    remaining: after.targets.length,
    skippedNotInLatestSync: after.skippedStale,
    googleKey: !!key,
    firstErrors,
  };
}
