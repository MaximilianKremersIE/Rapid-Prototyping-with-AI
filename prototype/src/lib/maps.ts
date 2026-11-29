/// <reference types="google.maps" />
// Browser side: Maps JavaScript API only (map tiles + advanced markers + Street View).
// Neighbourhood data and commutes are computed on the server (src/lib/insights.server.ts)
// and arrive with the listing card data.
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import type { Commute, Nearby } from "@/data/listings";
import { getListing, useListingsVersion } from "./listings-source";

export type { Commute, Nearby };

// SECURITY: the key is read from the environment only. The Lovable export had a hard-coded
// fallback key here; it was removed before the first commit and that key must be rotated.
export const GOOGLE_MAPS_KEY: string = (import.meta.env["VITE_GOOGLE_MAPS_KEY"] as string | undefined) ?? "";
/** Advanced markers need a map id; DEMO_MAP_ID works without cloud styling. */
export const MAP_ID: string = (import.meta.env["VITE_GOOGLE_MAP_ID"] as string | undefined) || "DEMO_MAP_ID";

let configured = false;
export function loadLib<T extends keyof google.maps.ImportLibraryMap>(name: T) {
  if (!configured) {
    setOptions({ key: GOOGLE_MAPS_KEY, v: "weekly", libraries: ["marker"] });
    configured = true;
  }
  return importLibrary(name);
}

export type LatLng = { lat: number; lng: number };
export type Insights = {
  loc?: LatLng | null;
  commute?: { tower: Commute; molina: Commute } | undefined;
  metro?: Nearby;
  bus?: Nearby;
  gym?: Nearby;
  supermarket?: Nearby;
};

/** Hard-coded campus coordinates (no geocoding). */
export const CAMPUS_LOC = {
  tower: { lat: 40.4777, lng: -3.6886 },
  molina: { lat: 40.4389, lng: -3.6858 },
} as const;

export function getInsights(id: string): Insights | undefined {
  const l = getListing(id);
  if (!l) return undefined;
  const loc = l.lat != null && l.lng != null ? { lat: l.lat, lng: l.lng } : null;
  return l.insights ? { loc, ...l.insights } : { loc };
}

export function useInsightsVersion() {
  return useListingsVersion();
}

/** Small DOM pin for AdvancedMarkerElement. */
export function pinEl(className: string, text?: string) {
  const d = document.createElement("div");
  d.className = className;
  if (text) d.textContent = text;
  return d;
}
