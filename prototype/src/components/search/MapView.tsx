/// <reference types="google.maps" />
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { Listing } from "@/data/listings";
import { CAMPUS_LOC, loadLib, MAP_ID, pinEl } from "@/lib/maps";
import type { SearchDict } from "@/i18n/search";
import { describeListing, RankBadge } from "./ResultCard";

type Item = { l: Listing; rank: number | null };

/** Shared options: dark scheme (cloud map id) — styles are ignored when a mapId is set. */
export function baseMapOptions(center: google.maps.LatLngLiteral, zoom: number): google.maps.MapOptions {
  return {
    center,
    zoom,
    mapId: MAP_ID,
    colorScheme: "DARK" as google.maps.ColorScheme,
    clickableIcons: false,
    disableDefaultUI: true,
    zoomControl: true,
    backgroundColor: "#141414",
  };
}

export function addCampusMarkers(map: google.maps.Map, s: SearchDict, Marker: typeof google.maps.marker.AdvancedMarkerElement) {
  (["tower", "molina"] as const).forEach((k) => {
    new Marker({ map, position: CAMPUS_LOC[k], title: s.campus[k], zIndex: 1000, content: pinEl("map-campus", s.campus[k]) });
  });
}

/** Created once and kept mounted; markers are updated in place. */
export function MapView({ items, s, visible }: { items: Item[]; s: SearchDict; visible: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const markerCls = useRef<typeof google.maps.marker.AdvancedMarkerElement | null>(null);
  const markers = useRef(new Map<string, google.maps.marker.AdvancedMarkerElement>());
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<Item | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // Load lazily the first time the map becomes visible, then never again.
  useEffect(() => {
    if (!visible || map.current) return;
    let cancelled = false;
    (async () => {
      try {
        const [{ Map }, { AdvancedMarkerElement }] = await Promise.all([
          loadLib("maps") as Promise<google.maps.MapsLibrary>,
          loadLib("marker") as Promise<google.maps.MarkerLibrary>,
        ]);
        if (cancelled || !el.current || map.current) return;
        map.current = new Map(el.current, baseMapOptions({ lat: 40.445, lng: -3.69 }, 13));
        markerCls.current = AdvancedMarkerElement;
        addCampusMarkers(map.current, s, AdvancedMarkerElement);
        setReady(true);
      } catch (e) {
        console.error("[LookaHome] Maps JavaScript API failed to load", e);
        setError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  useEffect(() => {
    const M = markerCls.current;
    if (!ready || !map.current || !M) return;
    const keep = new Set<string>();
    for (const it of items) {
      const { lat, lng } = it.l;
      if (lat == null || lng == null) continue;
      keep.add(it.l.id);
      const label = `€${it.l.price.toLocaleString("en")}`;
      const existing = markers.current.get(it.l.id);
      if (existing) {
        const pos = existing.position as google.maps.LatLngLiteral | null;
        if (!pos || pos.lat !== lat || pos.lng !== lng) existing.position = { lat, lng };
        const c = existing.content as HTMLElement;
        if (c.textContent !== label) c.textContent = label;
        continue;
      }
      const content = pinEl("map-pill", label);
      const m = new M({ map: map.current, position: { lat, lng }, content, gmpClickable: true });
      const id = it.l.id;
      m.addListener("click", () => {
        const cur = itemsRef.current.find((x) => x.l.id === id);
        if (cur) setSelected(cur);
      });
      markers.current.set(id, m);
    }
    for (const [id, m] of markers.current) {
      if (!keep.has(id)) {
        m.map = null;
        markers.current.delete(id);
      }
    }
  }, [ready, items]);

  return (
    <div className="relative h-[70vh] min-h-[480px] overflow-hidden border border-border bg-card">
      <div ref={el} className="absolute inset-0" />
      {visible && !ready && !error && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="label animate-pulse">{s.mapLoading}</p>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
          <p className="text-sm text-muted-foreground">{s.mapError}</p>
        </div>
      )}
      {selected && (
        <div className="absolute bottom-4 left-4 right-4 max-w-sm border border-border bg-background/95 p-5 backdrop-blur-xl sm:right-auto">
          <button type="button" aria-label="Close" onClick={() => setSelected(null)} className="absolute right-3 top-3 text-muted-foreground hover:text-foreground">
            <X size={16} />
          </button>
          <p className="label">{selected.l.area}</p>
          <p className="mt-2 text-sm text-foreground">{selected.l.showAddress === false ? s.approx : selected.l.address}</p>
          <p className="mt-2 font-serif text-2xl text-foreground">
            €{selected.l.price.toLocaleString("en")}
            <span className="font-sans text-xs text-muted-foreground">{s.perMonth}</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{describeListing(selected.l, s)}</p>
          <div className="mt-4 flex items-center justify-between">
            {selected.rank != null ? <RankBadge rank={selected.rank} s={s} /> : <span />}
            <Link to="/listing/$id" params={{ id: selected.l.id }} className="btn-outline !px-4 !py-2 text-[11px]">
              {s.view}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
