export type MsKey = "compare" | "shortlist" | "viewings" | "sign" | "arrive";
export type MsStatus = "done" | "now" | "upcoming" | "overdue";
export type Milestone = { key: MsKey; date: Date; status: MsStatus; auto?: boolean | undefined; fast?: boolean | undefined };

const DAY = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
export const daysBetween = (a: Date, b: Date) => Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY);

/**
 * Fast track: dates are anchored to `fastStart` (stored on the profile the first time fast track applies),
 * so deadlines don't slide on every visit. Order is always shortlist → viewings → sign.
 */
export function buildPlan(
  arrival: string | null | undefined,
  ticks: Record<string, boolean>,
  favCount: number,
  fastStart: string | null | undefined = null,
  now = new Date(),
) {
  if (!arrival) return null;
  const A = startOfDay(new Date(arrival + "T12:00:00"));
  if (isNaN(A.getTime())) return null;
  const today = startOfDay(now);
  const signDate = addDays(A, -21);
  const startD = fastStart ? startOfDay(new Date(fastStart)) : null;
  const fast = (!!startD && !isNaN(startD.getTime()) && startD.getTime() > signDate.getTime()) || today.getTime() > signDate.getTime();
  const isDone = (k: MsKey) => (k === "shortlist" && favCount >= 3) || !!ticks[k] || (k === "arrive" && today >= A);

  let raw: { key: MsKey; date: Date; end: Date; auto?: boolean }[];
  if (!fast) {
    const d = { compare: addDays(A, -56), shortlist: addDays(A, -42), viewings: addDays(A, -35), sign: signDate };
    raw = [
      { key: "compare", date: d.compare, end: d.shortlist },
      { key: "shortlist", date: d.shortlist, end: d.viewings, auto: true },
      { key: "viewings", date: d.viewings, end: d.sign },
      { key: "sign", date: d.sign, end: d.sign },
      { key: "arrive", date: A, end: A },
    ];
  } else {
    const base = startD && !isNaN(startD.getTime()) ? startD : today;
    const cap = (d: Date) => (d > A ? A : d);
    const slEnd = cap(addDays(base, 4));
    const vwEnd = cap(addDays(base, 9));
    const sg = cap(addDays(base, 12));
    raw = [
      { key: "shortlist", date: base, end: slEnd, auto: true },
      { key: "viewings", date: slEnd, end: vwEnd },
      { key: "sign", date: sg, end: sg },
      { key: "arrive", date: A, end: A },
    ];
  }
  const ms: Milestone[] = raw.map((r) => {
    let status: MsStatus;
    if (isDone(r.key)) status = "done";
    else if (r.key !== "arrive" && today > r.end) status = "overdue";
    else if (today >= r.date) status = "now";
    else status = "upcoming";
    return { key: r.key, date: r.date, status, auto: r.auto, fast };
  });
  // The first unfinished milestone is always the current one.
  const cur = ms.find((m) => m.status !== "done");
  if (cur && cur.status === "upcoming") cur.status = "now";
  return {
    milestones: ms,
    current: cur?.key ?? null,
    fast,
    today,
    arrival: A,
    signDate,
    daysToSign: daysBetween(today, signDate),
  };
}
