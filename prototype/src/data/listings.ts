export type Feel = "lively" | "quiet" | "student" | "upscale" | "outer";

type Base = {
  id: string;
  address: string;
  area: string;
  price: number;
  sizeM2: number | null;
  baths: number | null;
  feel: Feel;
  features?: import("@/lib/features").Features | undefined;
  /** Neighbourhood data computed on the server; undefined = not computed yet. */
  insights?: ServerInsights | undefined;
  // Present on live idealista listings (from the database)
  lat?: number | undefined;
  lng?: number | undefined;
  thumbnail?: string | undefined;
  numPhotos?: number | undefined;
  url?: string | undefined;
  showAddress?: boolean | undefined;
  floor?: string | undefined;
  exterior?: boolean | undefined;
  hasLift?: boolean | undefined;
  description?: string | undefined;
  fair?: import("@/lib/fair").Fair | undefined;
  flags?: import("@/lib/fair").Flag[] | undefined;
  /** Full data (exact location, photo, link) is included only when true. */
  entitled?: boolean | undefined;
};
export type Nearby = { name: string; walkMin: number; loc?: { lat: number; lng: number } } | null;
export type Commute = { minutes: number } | null;
export type ServerInsights = {
  metro: Nearby;
  bus: Nearby;
  gym: Nearby;
  supermarket: Nearby;
  /** undefined = commute not computed yet */
  commute?: { tower: Commute; molina: Commute } | undefined;
};
export type RoomListing = Base & { type: "room"; flatRooms: number };
export type FlatListing = Base & { type: "flat"; bedrooms: number };
export type Listing = RoomListing | FlatListing;

export const LISTINGS_SOURCE = "idealista";

const PHOTOS = [
  "photo-1502672260266-1c1ef2d93688",
  "photo-1522708323590-d24dbb6b0267",
  "photo-1560448204-e02f11c3d0e2",
  "photo-1493809842364-78817add7ffb",
  "photo-1505691938895-1758d7feb511",
  "photo-1484154218962-a197022b5858",
  "photo-1586023492125-27b2c045efd7",
  "photo-1600210492486-724fe5c67fb0",
  "photo-1554995207-c18c203602cb",
  "photo-1618221195710-dd6b41faaea6",
  "photo-1616594039964-ae9021a400a0",
];

export function illustrativePhoto(id: string) {
  const n = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
  return `https://images.unsplash.com/${PHOTOS[Math.abs(n) % PHOTOS.length]}?auto=format&fit=crop&w=900&q=70`;
}
