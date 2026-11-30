import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Lockout: 5 wrong passcodes in 15 minutes per client (hashed IP), plus a looser global backstop
// of 50 so many IPs together cannot brute-force it, without one person locking the owner out.
async function checkPass(pass: string) {
  const expected = process.env["ADMIN_PASSCODE"];
  if (!expected) throw new Error("ADMIN_PASSCODE is not set.");
  const { safeEqual, assertNotLocked, recordFailure, clientSubject } = await import("./secure.server");
  const subject = await clientSubject();
  await assertNotLocked("admin", subject, 5, 15);
  await assertNotLocked("admin", "global", 50, 15);
  if (!safeEqual(pass, expected)) {
    await recordFailure("admin", subject);
    await recordFailure("admin", "global");
    throw new Error("Wrong passcode");
  }
}

const Input = z.object({ pass: z.string().min(1).max(200) });

export const adminStatus = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }) => {
    await checkPass(data.pass);
    const { syncStatus } = await import("./idealista.server");
    return JSON.parse(JSON.stringify(await syncStatus())) as {
      month: string;
      used: number;
      cap: number;
      active: number;
      logs: { id: number; started_at: string; finished_at: string | null; requests_used: number; listings_found: number | null; listings_new: number | null; listings_inactive: number | null; success: boolean; error: string | null; trigger: string | null }[];
    };
  });

export const adminSync = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }) => {
    await checkPass(data.pass);
    const { runSync } = await import("./idealista.server");
    return runSync("manual");
  });

export const adminComputeInsights = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }) => {
    await checkPass(data.pass);
    const { computeInsights } = await import("./insights.server");
    return computeInsights(40, 70_000);
  });

/** Imports one kind of OpenStreetMap place per call, so each request stays under the gateway timeout. */
export const adminRefreshPois = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.extend({ kind: z.enum(["metro", "bus", "gym", "supermarket"]) }).parse(d))
  .handler(async ({ data }) => {
    await checkPass(data.pass);
    const { importKindSafe } = await import("./pois.server");
    return importKindSafe(data.kind);
  });
