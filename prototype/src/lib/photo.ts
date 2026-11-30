// Only real listing photos are shown. A home without one (e.g. locked on the free plan) gets no
// stand-in photo: in user test PT1 a student picked a "visual favourite" from a card photo.
import type { Listing } from "@/data/listings";

export function largerPhoto(url: string) {
  return url.replace(/\/blur\/[^/]+\//, "/blur/WEB_DETAIL-L-L/");
}

export function photoSrc(l: Listing): string | null {
  return l.thumbnail ? largerPhoto(l.thumbnail) : null;
}
