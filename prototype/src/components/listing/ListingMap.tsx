/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";
import { loadLib, pinEl, type Insights, type Nearby } from "@/lib/maps";
import { addCampusMarkers, baseMapOptions } from "@/components/search/MapView";
import type { SearchDict } from "@/i18n/search";

/** Created once per listing (keyed by listingId), not again whenever data arrives. */
export function ListingMap({ listingId, ins, s, price }: { listingId: string; ins: Insights | undefined; s: SearchDict; price: number }) {
  const el = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const builtFor = useRef<string | null>(null);
  const loc = ins?.loc;
  const ready = !!loc;

  useEffect(() => {
    if (!loc || !el.current || builtFor.current === listingId) return;
    builtFor.current = listingId;
    (async () => {
      try {
        const [{ Map }, { AdvancedMarkerElement: M }] = await Promise.all([
          loadLib("maps") as Promise<google.maps.MapsLibrary>,
          loadLib("marker") as Promise<google.maps.MarkerLibrary>,
        ]);
        if (!el.current) return;
        const map = new Map(el.current, baseMapOptions(loc, 14));
        const bounds = new google.maps.LatLngBounds();
        new M({ map, position: loc, zIndex: 2000, content: pinEl("map-home", `€${price.toLocaleString("en")}`) });
        bounds.extend(loc);
        const places: [string, Nearby | undefined][] = [
          [s.metroNear, ins?.metro],
          [s.busNear, ins?.bus],
          [s.gym, ins?.gym],
          [s.supermarket, ins?.supermarket],
        ];
        for (const [label, p] of places) {
          if (!p?.loc) continue;
          new M({ map, position: p.loc, title: `${label} · ${p.name}`, content: pinEl("map-dot") });
          bounds.extend(p.loc);
        }
        addCampusMarkers(map, s, M);
        bounds.extend({ lat: 40.4777, lng: -3.6886 });
        bounds.extend({ lat: 40.4389, lng: -3.6858 });
        map.fitBounds(bounds, 60);
      } catch (e) {
        console.error("[LookaHome] listing map failed", e);
        setError(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingId, ready]);

  return (
    <div className="relative h-[420px] overflow-hidden border border-border bg-card">
      <div ref={el} className="absolute inset-0" />
      {(!loc || error) && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="label animate-pulse">{error ? s.mapError : s.mapLoading}</p>
        </div>
      )}
    </div>
  );
}

/** Loaded only after the visitor clicks "Show street view". */
export function StreetView({ ins, caption, none, button }: { ins: Insights | undefined; caption: string; none: string; button: string }) {
  const el = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [missing, setMissing] = useState(false);
  const loc = ins?.loc;
  useEffect(() => {
    if (!open || !loc || !el.current) return;
    let cancelled = false;
    (async () => {
      try {
        const { StreetViewService, StreetViewPanorama } = (await loadLib("streetView")) as google.maps.StreetViewLibrary;
        const res = await new StreetViewService().getPanorama({ location: loc, radius: 80 });
        if (cancelled || !el.current || !res.data.location?.latLng) return;
        new StreetViewPanorama(el.current, {
          position: res.data.location.latLng,
          pov: { heading: 0, pitch: 0 },
          disableDefaultUI: true,
          panControl: true,
          zoomControl: true,
          motionTracking: false,
        });
      } catch {
        setMissing(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, loc?.lat, loc?.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <figure>
      <div className="relative h-[420px] overflow-hidden border border-border bg-card">
        <div ref={el} className="absolute inset-0" />
        {!open && (
          <div className="absolute inset-0 flex items-center justify-center">
            <button onClick={() => setOpen(true)} disabled={!loc} className="btn-outline disabled:opacity-40">
              {button}
            </button>
          </div>
        )}
        {missing && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
            <p className="text-sm text-muted-foreground">{none}</p>
          </div>
        )}
      </div>
      <figcaption className="mt-3 text-xs text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}
