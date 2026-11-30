import { useSyncExternalStore } from "react";
import type { Listing } from "@/data/listings";
import { fetchListingPreview, fetchListings, type GoneListing } from "./listings.functions";
import { actions, getState, subscribe } from "./store";

type State = { listings: Listing[]; gone: GoneListing[]; lastSync: string; loading: boolean; live: boolean; error: boolean };
let state: State = { listings: [], gone: [], lastSync: "", loading: true, live: false, error: false };
const subs = new Set<() => void>();
/** "anon" | user id | null (nothing loaded yet) */
let loadedFor: string | null = null;
let watching = false;

let index = new Map<string, Listing>();
let version = 0;
function reindex() {
  index = new Map(state.listings.map((l) => [l.id, l]));
  version++;
}
reindex();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  if (next.listings) reindex();
  subs.forEach((f) => f());
}

function load() {
  if (typeof window === "undefined") return;
  const s = getState();
  if (!s.authReady) return;
  const who = s.user?.id ?? "anon";
  if (loadedFor === who) return;
  loadedFor = who;
  set({ loading: true, error: false });
  const req = s.user ? fetchListings() : fetchListingPreview();
  req
    .then((r) => {
      if (loadedFor !== who) return;
      if (s.user) {
        actions.setViews(r.views);
        actions.setGone(r.gone.map((g) => g.id));
      }
      set({ gone: r.gone, listings: r.listings, lastSync: r.lastSync ?? state.lastSync, loading: false, live: true, error: false });
    })
    .catch((e) => {
      console.error("[LookaHome] Could not load listings", e);
      if (loadedFor !== who) return;
      set({ loading: false, error: true });
    });
}

export function loadListings() {
  if (typeof window === "undefined") return;
  if (!watching) {
    watching = true;
    subscribe(load);
  }
  load();
}

/** Re-fetch (e.g. after a plan change, so entitlements update). */
export function reloadListings() {
  loadedFor = null;
  load();
}

/** Merge the full data of a listing the server just unlocked. */
export function mergeListing(l: Listing) {
  set({ listings: state.listings.some((x) => x.id === l.id) ? state.listings.map((x) => (x.id === l.id ? l : x)) : [...state.listings, l] });
}

export function getListing(id: string) {
  return index.get(id);
}

/** Changes whenever the listing data changes (used as a memo dependency). */
export function useListingsVersion() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => version,
    () => 0,
  );
}

export function getListings() {
  return state.listings;
}

const SSR: State = { listings: [], gone: [], lastSync: "", loading: true, live: false, error: false };
export function useListings(): State {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      loadListings();
      return () => subs.delete(cb);
    },
    () => state,
    () => SSR,
  );
}

export function formatSyncDate(iso: string, lang: "en" | "es") {
  if (!iso) return "—";
  const d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
  return d.toLocaleDateString(lang === "es" ? "es-ES" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** idealista thumbnails are ~150px; try the larger detail rendition of the same image. */
export function largerPhoto(url: string) {
  return url.replace(/\/blur\/[^/]+\//, "/blur/WEB_DETAIL-L-L/");
}
