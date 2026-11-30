// Premium is one payment for 90 days of searching (decision 13, 2026-12-01).
// premium_until null = unlocked before the limit existed, so it does not expire.
export const PREMIUM_DAYS = 90;

export function premiumUntil(from: number = Date.now()): string {
  return new Date(from + PREMIUM_DAYS * 86_400_000).toISOString();
}

export function premiumActive(p: { plan?: string | null; premium_until?: string | null } | null | undefined, now: number = Date.now()): boolean {
  if (p?.plan !== "premium") return false;
  return !p.premium_until || Date.parse(p.premium_until) > now;
}
