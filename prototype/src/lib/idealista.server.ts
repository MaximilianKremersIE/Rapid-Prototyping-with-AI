// Server-only: idealista sync. Never import from client code.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const MONTHLY_CAP = 80;
// One centre: the midpoint between IE Tower (40.4777,-3.6886) and María de Molina (40.4389,-3.6858).
const CENTER = "40.4583,-3.6872";
const RADIUS = 15000;
const MIN_PRICE = 500;
const MAX_PRICE = 4000;

// Whole homes only — no request is ever spent on shared rooms.
type Search = { numPage: number };

const SEARCHES: Search[] = [1, 2, 3, 4, 5, 6].map((numPage) => ({ numPage }));
// Reduced test run: token + up to 4 searches (≤5 requests).
export const TEST_SEARCHES: Search[] = [1, 2, 3, 4].map((numPage) => ({ numPage }));

class QuotaError extends Error {}

export { classifyFeel } from "./feel";
import { classifyFeel } from "./feel";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Per-run request counter (never module-level, so concurrent workers can't share it). */
type Run = { used: number; cap: number; lastCall: number };

async function reserve(run: Run) {
  if (run.used >= run.cap) throw new QuotaError(`Per-run limit of ${run.cap} idealista requests reached — sync aborted.`);
  const wait = run.lastCall + 1200 - Date.now();
  if (wait > 0) await sleep(wait);
  const { data, error } = await supabaseAdmin.rpc("reserve_idealista_request", { _cap: MONTHLY_CAP });
  if (error) throw new Error("Quota check failed: " + error.message);
  if ((data as number) < 0) throw new QuotaError(`Monthly cap of ${MONTHLY_CAP} idealista requests reached — sync aborted.`);
  run.used++;
  run.lastCall = Date.now();
}

async function getToken(run: Run): Promise<string> {
  const { data } = await supabaseAdmin.from("idealista_token").select("access_token, expires_at").eq("id", 1).maybeSingle();
  if (data && new Date(data.expires_at).getTime() - Date.now() > 5 * 60_000) return data.access_token;

  const key = process.env["IDEALISTA_API_KEY"];
  const secret = process.env["IDEALISTA_SECRET"];
  if (!key || !secret) throw new Error("IDEALISTA_API_KEY / IDEALISTA_SECRET are not set.");
  await reserve(run);
  const basic = btoa(`${encodeURIComponent(key)}:${encodeURIComponent(secret)}`);
  const res = await fetch("https://api.idealista.com/oauth/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
    },
    body: "grant_type=client_credentials&scope=read",
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Token request failed (${res.status}): ${text.slice(0, 300)}`);
  const j = JSON.parse(text) as { access_token: string; expires_in: number };
  await supabaseAdmin.from("idealista_token").upsert({
    id: 1,
    access_token: j.access_token,
    expires_at: new Date(Date.now() + j.expires_in * 1000).toISOString(),
  });
  return j.access_token;
}

type El = Record<string, unknown> & { propertyCode: string };

async function search(run: Run, token: string, s: Search): Promise<El[]> {
  await reserve(run);
  const fd = new FormData();
  const params: Record<string, string> = {
    operation: "rent",
    propertyType: "homes",
    center: CENTER,
    distance: String(RADIUS),
    maxItems: "50",
    numPage: String(s.numPage),
    minPrice: String(MIN_PRICE),
    maxPrice: String(MAX_PRICE),
    order: "publicationDate",
    sort: "desc",
    locale: "en",
  };
  Object.entries(params).forEach(([k, v]) => fd.append(k, v));
  const res = await fetch("https://api.idealista.com/3.5/es/search", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: fd,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Search failed (${res.status}) for ${JSON.stringify(params)}: ${text.slice(0, 300)}`);
  const j = JSON.parse(text) as { elementList?: El[] };
  return j.elementList ?? [];
}

const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && v !== "" && !isNaN(+v) ? +v : null);
const str = (v: unknown) => (v == null ? null : String(v));
const bool = (v: unknown) => (typeof v === "boolean" ? v : null);

const apiFeature = (has: boolean | null) => ({ has: !!has, source: has == null ? "none" : "idealista" });

async function upsertBatch(els: El[], logId: number) {
  if (!els.length) return { found: 0, fresh: 0 };
  const codes = els.map((el) => String(el["propertyCode"]));
  const { data: existing } = await supabaseAdmin.from("listings").select("property_code").in("property_code", codes);
  const existingSet = new Set((existing ?? []).map((r) => r.property_code));
  const now = new Date().toISOString();
  const rows = els.map((el) => {
    const parking = el["parkingSpace"] as { hasParkingSpace?: boolean } | undefined;
    return {
      property_code: String(el["propertyCode"]),
      type: "flat",
      price: num(el["price"])!,
      size_m2: num(el["size"]) || null,
      bedrooms: num(el["rooms"]),
      baths: num(el["bathrooms"]) || null,
      floor: str(el["floor"]),
      exterior: bool(el["exterior"]),
      has_lift: bool(el["hasLift"]),
      status: str(el["status"]),
      lat: num(el["latitude"]),
      lng: num(el["longitude"]),
      address: str(el["address"]),
      show_address: bool(el["showAddress"]) ?? true,
      district: str(el["district"]),
      neighborhood: str(el["neighborhood"]),
      municipality: str(el["municipality"]),
      thumbnail: str(el["thumbnail"]),
      num_photos: num(el["numPhotos"]),
      url: str(el["url"]),
      price_by_area: num(el["priceByArea"]),
      description: str(el["description"]),
      // idealista-only fields; description keywords are added by refresh_listing_features below.
      features: {
        parking: apiFeature(parking ? !!parking.hasParkingSpace : null),
        video: apiFeature(bool(el["hasVideo"])),
        tour3d: apiFeature(bool(el["has3DTour"])),
        floorPlan: apiFeature(bool(el["hasPlan"])),
      },
      feel: classifyFeel(str(el["neighborhood"]), str(el["district"]), str(el["municipality"])),
      last_seen: now,
      last_seen_sync: logId,
      active: true,
      source: "idealista",
    };
  });
  const { error } = await supabaseAdmin.from("listings").upsert(rows, { onConflict: "property_code" });
  if (error) throw new Error("Upsert failed: " + error.message);
  const { error: fe } = await supabaseAdmin.rpc("refresh_listing_features", { _codes: codes });
  if (fe) console.error("[sync-idealista] features", fe.message);
  return { found: rows.length, fresh: rows.filter((r) => !existingSet.has(r.property_code)).length };
}

export async function runSync(trigger: string, opts: { maxRequests?: number; test?: boolean } = {}) {
  // One sync at a time (applies to the admin button and the weekly hook).
  const { data: running } = await supabaseAdmin
    .from("sync_log")
    .select("id")
    .is("finished_at", null)
    .gte("started_at", new Date(Date.now() - 15 * 60_000).toISOString())
    .limit(1);
  if (running?.length) return { ok: false as const, error: "A sync is already running. Try again in a few minutes." };
  const run: Run = { used: 0, cap: opts.maxRequests ?? Infinity, lastCall: 0 };
  const searches = opts.test ? TEST_SEARCHES : SEARCHES;
  const { data: log } = await supabaseAdmin.from("sync_log").insert({ trigger }).select("id").single();
  const logId = log!.id as number;
  let found = 0;
  let fresh = 0;
  try {
    const token = await getToken(run);
    const seen = new Set<string>();
    for (const s of searches) {
      const els = await search(run, token, s);
      if (opts.test && els[0]) console.log("[sync-idealista] sample element", JSON.stringify(els[0]).slice(0, 1500));
      const batch = els.filter((el) => {
        const code = String(el["propertyCode"]);
        if (seen.has(code)) return false;
        const price = num(el["price"]);
        if (!price || price <= 0) return false; // never store price 0
        seen.add(code);
        return true;
      });
      // Upsert after EACH search so a later failure never discards requests already paid for.
      const r = await upsertBatch(batch, logId);
      found += r.found;
      fresh += r.fresh;
      if (els.length < 50) break; // last page reached
    }

    // Inactivate listings not seen in the last 2 successful syncs (this one + the previous success).
    const { data: prevOk } = await supabaseAdmin
      .from("sync_log")
      .select("id")
      .eq("success", true)
      .neq("trigger", "test")
      .order("id", { ascending: false })
      .limit(1);
    let inactive = 0;
    const cutoff = opts.test ? undefined : prevOk?.[0]?.id;
    if (cutoff != null) {
      const { data: gone } = await supabaseAdmin
        .from("listings")
        .update({ active: false })
        .eq("active", true)
        .or(`last_seen_sync.lt.${cutoff},last_seen_sync.is.null`)
        .select("property_code");
      inactive = gone?.length ?? 0;
    }

    const result = {
      finished_at: new Date().toISOString(),
      requests_used: run.used,
      listings_found: found,
      listings_new: fresh,
      listings_inactive: inactive,
      success: true,
    };
    await supabaseAdmin.from("sync_log").update(result).eq("id", logId);
    let insights: Awaited<ReturnType<typeof import("./insights.server").computeInsights>> | null = null;
    // Refresh OpenStreetMap places when older than 30 days; never breaks the sync.
    let pois: string | null = null;
    try {
      const { refreshPoisIfStale } = await import("./pois.server");
      pois = JSON.stringify(await refreshPoisIfStale(30));
    } catch (e) {
      console.error("[sync-idealista] pois", e);
    }
    try {
      const { computeInsights } = await import("./insights.server");
      insights = await computeInsights(150, 180_000);
    } catch (e) {
      console.error("[sync-idealista] insights", e);
    }
    return { ok: true as const, ...result, pois, insights };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[sync-idealista]", msg);
    await supabaseAdmin
      .from("sync_log")
      .update({ finished_at: new Date().toISOString(), requests_used: run.used, error: msg, success: false })
      .eq("id", logId);
    return { ok: false as const, error: msg, requests_used: run.used };
  }
}

export async function syncStatus() {
  const month = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit" })
    .format(new Date())
    .slice(0, 7);
  const [{ data: usage }, { data: logs }, { count }] = await Promise.all([
    supabaseAdmin.from("api_usage").select("requests_count").eq("month", month).maybeSingle(),
    supabaseAdmin.from("sync_log").select("*").order("id", { ascending: false }).limit(5),
    supabaseAdmin.from("listings").select("property_code", { count: "exact", head: true }).eq("active", true),
  ]);
  return { month, used: usage?.requests_count ?? 0, cap: MONTHLY_CAP, logs: logs ?? [], active: count ?? 0 };
}
