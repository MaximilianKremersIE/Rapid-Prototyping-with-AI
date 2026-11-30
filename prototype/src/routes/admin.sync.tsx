import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { adminComputeInsights, adminRefreshPois, adminStatus, adminSync } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/sync")({
  head: () => ({
    meta: [
      { title: "Sync admin — LookaHome" },
      { name: "description", content: "Internal idealista sync status." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Sync admin — LookaHome" },
      { property: "og:description", content: "Internal idealista sync status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminSync,
});

type Status = Awaited<ReturnType<typeof adminStatus>>;
const KEY = "lookahome-admin-pass";

function AdminSync() {
  const statusFn = useServerFn(adminStatus);
  const syncFn = useServerFn(adminSync);
  const insFn = useServerFn(adminComputeInsights);
  const poisFn = useServerFn(adminRefreshPois);
  const [pass, setPass] = useState("");
  const [status, setStatus] = useState<Status | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const load = async (p: string) => {
    setErr(null);
    try {
      const st = await statusFn({ data: { pass: p } });
      setStatus(st);
      try {
        sessionStorage.setItem(KEY, p);
      } catch {
        /* ignore */
      }
    } catch (e) {
      setStatus(null);
      setErr(e instanceof Error ? e.message : "Error");
    }
  };

  useEffect(() => {
    try {
      const p = sessionStorage.getItem(KEY);
      if (p) {
        setPass(p);
        void load(p);
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = async () => {
    if (!confirm("Run an idealista sync now? This uses up to 7 of the monthly requests (1 token + 6 pages).")) return;
    setBusy(true);
    setResult(null);
    try {
      const r = await syncFn({ data: { pass } });
      setResult(JSON.stringify(r, null, 2));
      await load(pass);
    } catch (e) {
      setResult(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  };

  const computeIns = async () => {
    setBusy(true);
    setResult(null);
    try {
      setResult(JSON.stringify(await insFn({ data: { pass } }), null, 2));
    } catch (e) {
      setResult(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  };

  // One Overpass request per kind, ~10 s apart, each its own server call (stays under the gateway timeout).
  const refreshPois = async () => {
    setBusy(true);
    const out: unknown[] = [];
    try {
      const kinds = ["metro", "bus", "gym", "supermarket"] as const;
      for (let i = 0; i < kinds.length; i++) {
        if (i > 0) await new Promise((r) => setTimeout(r, 10_000));
        setResult(`Importing ${kinds[i]}…\n` + JSON.stringify(out, null, 2));
        out.push(await poisFn({ data: { pass, kind: kinds[i] } }));
      }
      setResult(JSON.stringify(out, null, 2));
    } catch (e) {
      setResult(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  };

  const last = status?.logs[0];

  return (
    <section className="px-6 pb-28 pt-40 md:px-10">
      <div className="mx-auto max-w-3xl">
        <p className="label">Internal</p>
        <h1 className="mt-4 font-serif text-4xl text-foreground">idealista sync</h1>

        {!status ? (
          <form
            className="mt-10 flex gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void load(pass);
            }}
          >
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder="Passcode"
              className="flex-1 border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
            <button className="btn-outline">Enter</button>
          </form>
        ) : (
          <div className="mt-10 space-y-10">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="border border-border p-6">
                <p className="label">Requests this month ({status.month})</p>
                <p className="mt-3 font-serif text-4xl text-foreground">
                  {status.used} <span className="text-lg text-muted-foreground">/ {status.cap}</span>
                </p>
              </div>
              <div className="border border-border p-6">
                <p className="label">Active listings</p>
                <p className="mt-3 font-serif text-4xl text-foreground">{status.active}</p>
              </div>
            </div>

            <div className="border border-border p-6 text-sm">
              <p className="label mb-4">Last sync</p>
              {last ? (
                <dl className="grid grid-cols-2 gap-y-2 text-muted-foreground">
                  <dt>Started</dt><dd className="text-foreground">{new Date(last.started_at).toLocaleString()}</dd>
                  <dt>Finished</dt><dd className="text-foreground">{last.finished_at ? new Date(last.finished_at).toLocaleString() : "running…"}</dd>
                  <dt>Trigger</dt><dd className="text-foreground">{last.trigger}</dd>
                  <dt>Result</dt><dd className="text-foreground">{last.success ? "Success" : "Failed"}</dd>
                  <dt>Requests used</dt><dd className="text-foreground">{last.requests_used}</dd>
                  <dt>Found / new / inactive</dt><dd className="text-foreground">{last.listings_found ?? "—"} / {last.listings_new ?? "—"} / {last.listings_inactive ?? "—"}</dd>
                  {last.error && (<><dt>Error</dt><dd className="break-words text-foreground">{last.error}</dd></>)}
                </dl>
              ) : (
                <p className="text-muted-foreground">No sync has run yet.</p>
              )}
            </div>

            <button onClick={refresh} disabled={busy || status.used >= status.cap} className="btn-solid disabled:opacity-40">
              {busy ? "Working…" : "Refresh now"}
            </button>
            <button onClick={computeIns} disabled={busy} className="btn-outline ml-3 disabled:opacity-40">
              Compute neighbourhood data (up to 40)
            </button>
            <button onClick={refreshPois} disabled={busy} className="btn-outline ml-3 disabled:opacity-40">
              Refresh places (OpenStreetMap)
            </button>
            {result && <pre className="overflow-auto border border-border p-4 text-xs text-muted-foreground">{result}</pre>}
          </div>
        )}
        {err && <p className="mt-6 text-sm text-muted-foreground">{err}</p>}
      </div>
    </section>
  );
}
