// Server-only: points of interest (metro, bus, gym, supermarket) downloaded ONCE from OpenStreetMap
// into the `pois` table; nearest places per home are then computed in the database (nearest_pois()).

export type Kind = "metro" | "bus" | "gym" | "supermarket";
export const KINDS: Kind[] = ["metro", "bus", "gym", "supermarket"];

// Search area plus margin.
const BBOX = "40.30,-3.90,40.62,-3.48"; // south,west,north,east

const OVERPASS_MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type OsmEl = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

const QUERIES: Record<Kind, string> = {
  metro: `node[railway=station](${BBOX});node[railway=halt](${BBOX});node[station=subway](${BBOX});`,
  bus: `node[highway=bus_stop](${BBOX});nwr[amenity=bus_station](${BBOX});`,
  gym: `nwr[leisure=fitness_centre](${BBOX});`,
  supermarket: `nwr[shop=supermarket](${BBOX});`,
};

/** Tries each mirror in order; on 429/504 backs off and retries that mirror once. */
export async function overpassFetch(q: string, timeoutMs = 200_000, backoffMs = 15_000): Promise<{ elements?: OsmEl[] }> {
  const errs: string[] = [];
  for (const url of OVERPASS_MIRRORS) {
    const host = new URL(url).host;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "LookaHome/1.0 (IE University research prototype)" },
          body: "data=" + encodeURIComponent(q),
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (res.ok) {
          const text = await res.text();
          try {
            return JSON.parse(text) as { elements?: OsmEl[] };
          } catch {
            errs.push(`${host}: invalid JSON (${text.slice(0, 80).replace(/\s+/g, " ")})`);
            break;
          }
        }
        const raw = (await res.text().catch(() => "")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
        errs.push(`${host}: HTTP ${res.status} ${(raw.match(/Error:.*/)?.[0] ?? raw).trim().slice(0, 140)}`);
        if ((res.status === 429 || res.status === 504) && attempt === 0) {
          await sleep(backoffMs);
          continue;
        }
        break;
      } catch (e) {
        errs.push(`${host}: ${e instanceof Error ? `${e.name} ${e.message}` : String(e)}`);
        break;
      }
    }
  }
  throw new Error(`Overpass (all mirrors failed) — ${errs.join(" | ")}`);
}

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

/** Downloads all POIs of one kind (one Overpass request) and replaces that kind in the table. */
async function importKind(kind: Kind, timeoutMs = 200_000, backoffMs = 15_000): Promise<number> {
  const sb = await admin();
  const j = await overpassFetch(`[out:json][timeout:180];(${QUERIES[kind]});out center tags;`, timeoutMs, backoffMs);
  const seen = new Set<string>();
  const now = new Date().toISOString();
  const rows: { kind: Kind; name: string; lat: number; lng: number; osm_id: string; updated_at: string }[] = [];
  for (const el of j.elements ?? []) {
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    const osm_id = `${el.type}/${el.id}`;
    if (lat == null || lng == null || seen.has(osm_id)) continue;
    seen.add(osm_id);
    const t = el.tags ?? {};
    rows.push({ kind, name: t["name"] ?? t["brand"] ?? "", lat, lng, osm_id, updated_at: now });
  }
  if (!rows.length) throw new Error(`Overpass returned no ${kind} elements`);
  for (let i = 0; i < rows.length; i += 1000) {
    const { error } = await sb.from("pois").upsert(rows.slice(i, i + 1000), { onConflict: "osm_id" });
    if (error) throw new Error(`pois upsert: ${error.message}`);
  }
  // Remove places of this kind that no longer exist in OSM.
  await sb.from("pois").delete().eq("kind", kind).lt("updated_at", now);
  return rows.length;
}

/** Single-kind import for the admin button (60 s Overpass timeout, short backoff). Never throws. */
export async function importKindSafe(kind: Kind) {
  try {
    return { kind, count: await importKind(kind, 60_000, 5_000) };
  } catch (e) {
    return { kind, error: (e instanceof Error ? e.message : String(e)).slice(0, 500) };
  }
}

/** One request per kind, ~10 s apart. Returns counts and per-kind errors (never throws). */
export async function importPois(spacingMs = 10_000) {
  const counts: Partial<Record<Kind, number>> = {};
  const errors: Partial<Record<Kind, string>> = {};
  for (let i = 0; i < KINDS.length; i++) {
    const k = KINDS[i]!;
    if (i > 0) await sleep(spacingMs);
    try {
      counts[k] = await importKind(k);
    } catch (e) {
      errors[k] = (e instanceof Error ? e.message : String(e)).slice(0, 500);
      console.error("[pois]", k, errors[k]);
    }
  }
  return { counts, errors };
}

/** Refresh POIs when the newest row is older than maxAgeDays (or the table is empty). Never throws. */
export async function refreshPoisIfStale(maxAgeDays = 30) {
  try {
    const sb = await admin();
    const { data } = await sb.from("pois").select("updated_at").order("updated_at", { ascending: false }).limit(1).maybeSingle();
    if (data && Date.now() - new Date(data.updated_at).getTime() < maxAgeDays * 86400_000) return { skipped: true as const };
    return { skipped: false as const, ...(await importPois()) };
  } catch (e) {
    console.error("[pois] refresh", e);
    return { skipped: false as const, error: e instanceof Error ? e.message : String(e) };
  }
}

export async function poiCounts() {
  const sb = await admin();
  const out: Partial<Record<Kind, number>> = {};
  for (const k of KINDS) {
    const { count } = await sb.from("pois").select("id", { count: "exact", head: true }).eq("kind", k);
    out[k] = count ?? 0;
  }
  return out;
}
