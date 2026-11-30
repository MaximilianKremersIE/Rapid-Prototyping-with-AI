/* eslint-disable @typescript-eslint/no-explicit-any */
import { useSyncExternalStore } from "react";
import type { Criteria } from "./match";
import { supabase } from "@/integrations/supabase/client";
import { track } from "./entitlements.functions";
import { premiumActive } from "./plan";

export type Priority = "price" | "commute" | "area" | "space";
export type Answers = Criteria & {
  rank: Priority[];
  notes: string;
  surprise: boolean;
  done: boolean;
};
export type Plan = "free" | "premium";
export type Profile = {
  first_name: string;
  campus: "tower" | "molina" | "both" | null;
  programme: string | null;
  arrival_date: string | null;
  stay_months: number | null;
  preferred_language: "en" | "es";
  plan_ticks: Record<string, boolean>;
  privacy_ack_at: string | null;
  privacy_version: string | null;
  consent_ai_notes_at: string | null;
  plan_source: string | null;
  consent_email_reminders: boolean;
  consent_email_reminders_at: string | null;
  fast_track_started_at: string | null;
  created_at: string;
};
type User = { id: string; email: string | null };
type State = {
  answers: Answers | null;
  favs: string[];
  views: string[];
  /** Favourited homes that are no longer listed (don't count toward the free limit). */
  gone: string[];
  plan: Plan;
  upgradeOpen: boolean;
  limit: null | "views" | "favs";
  user: User | null;
  profile: Profile | null;
  authReady: boolean;
  accountReady: boolean;
};

export const FREE_VIEWS = 3;
export const isUuid = (x: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
/** Favourites that count toward the free limit (still-listed homes only). */
export const activeFavCount = (s: { favs: string[]; gone: string[] }) => s.favs.filter((f) => !s.gone.includes(f)).length;
export const FREE_FAVS = 5;
const KEY = "lookahome-state-v1";

const initial: State = {
  answers: null,
  favs: [],
  views: [],
  gone: [],
  plan: "free",
  upgradeOpen: false,
  limit: null,
  user: null,
  profile: null,
  authReady: false,
  accountReady: false,
};
let state: State = initial;
let loaded = false;
const listeners = new Set<() => void>();

function readLocal(): Partial<State> | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return {
      answers: p.answers ?? null,
      favs: Array.isArray(p.favs) ? p.favs.filter((x: unknown) => typeof x === "string" && isUuid(x)) : [],
      views: [],
      plan: "free",
    };
  } catch {
    return null;
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  const l = readLocal();
  if (l) state = { ...initial, ...l };
}

function set(p: Partial<State>) {
  load();
  state = { ...state, ...p };
  if (!state.user) {
    try {
      const { answers, favs, views, plan } = state;
      localStorage.setItem(KEY, JSON.stringify({ answers, favs, views, plan }));
    } catch {
      /* ignore */
    }
  }
  listeners.forEach((l) => l());
}

export function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getState() {
  load();
  return state;
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => sel(getState()),
    () => sel(initial),
  );
}

/** true once the client store has been read (avoids acting on the SSR default). */
export function useHydratedStore() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => true,
    () => false,
  );
}

/* ---------------- account sync ---------------- */

const logErr = (where: string, e: { message: string } | null) => e && console.error(`[LookaHome] ${where}:`, e.message);

let answersTimer: ReturnType<typeof setTimeout> | undefined;
function pushAnswers(a: Answers | null) {
  const u = state.user;
  if (!u) return;
  clearTimeout(answersTimer);
  answersTimer = setTimeout(async () => {
    const patch: Record<string, any> = { answers: a };
    if (a) {
      patch["arrival_date"] = a.moveIn || null;
      patch["stay_months"] = a.months;
      patch["campus"] = a.campus;
    }
    const { error } = await supabase.from("profiles").update(patch as never).eq("user_id", u.id);
    logErr("save answers", error);
  }, 500);
}

let loadingFor: string | null = null;
async function loadAccount(user: User) {
  if (loadingFor === user.id) return;
  loadingFor = user.id;
  const local = readLocal();
  const [{ data: prof, error: pe }, { data: favs }] = await Promise.all([
    supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
    supabase.from("favourites").select("listing_id, created_at").eq("user_id", user.id).order("created_at"),
  ]);
  logErr("load profile", pe);
  let profile = prof;
  if (!profile) {
    const { data } = await supabase.from("profiles").insert({ user_id: user.id }).select("*").single();
    profile = data;
  }
  let answers = (profile?.answers as Answers | null) ?? null;
  let favList = (favs ?? []).map((f) => f.listing_id).filter((x): x is string => !!x);
  const plan: Plan = premiumActive(profile) ? "premium" : "free";

  // First sign-in on this device: move everything from the browser into the account.
  if (local && profile) {
    const la = local.answers ?? null;
    if (la && (!answers || (la.done && !answers.done))) answers = la;
    const newFavs = (local.favs ?? []).filter((f) => isUuid(f) && !favList.includes(f));
    if (newFavs.length) {
      const { error } = await supabase.from("favourites").insert(newFavs.map((listing_id) => ({ user_id: user.id, listing_id }) as never));
      logErr("migrate favourites", error);
      favList = [...favList, ...newFavs];
    }
    // Views and plan are never migrated from the browser: both are decided on the server.
    const patch: Record<string, any> = {};
    if (answers) {
      patch["answers"] = answers;
      patch["arrival_date"] = answers.moveIn || profile.arrival_date;
      patch["stay_months"] = answers.months ?? profile.stay_months;
      patch["campus"] = answers.campus ?? profile.campus;
    }
    if (Object.keys(patch).length) {
      const { data: up, error } = await supabase.from("profiles").update(patch as never).eq("user_id", user.id).select("*").single();
      logErr("migrate profile", error);
      if (up) profile = up;
    }
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }
  if (state.user?.id !== user.id) return;
  set({
    answers,
    favs: favList,
    plan,
    profile: (profile as unknown as Profile) ?? null,
    accountReady: true,
  });
  loadingFor = null;
}

let authStarted = false;
export function startAuth() {
  if (authStarted || typeof window === "undefined") return;
  authStarted = true;
  load();
  const apply = (u: { id: string; email?: string | null } | null) => {
    if (u) {
      if (state.user?.id !== u.id) {
        state = { ...state, user: { id: u.id, email: u.email ?? null }, accountReady: false };
        set({ authReady: true });
        void loadAccount({ id: u.id, email: u.email ?? null });
      } else if (!state.authReady) set({ authReady: true });
    } else {
      const wasUser = !!state.user;
      loadingFor = null;
      if (wasUser) {
        state = { ...initial, authReady: true };
        loaded = true;
        listeners.forEach((l) => l());
      } else set({ authReady: true, accountReady: false });
    }
  };
  supabase.auth.getSession().then(({ data }) => apply(data.session?.user ?? null));
  supabase.auth.onAuthStateChange((_e, session) => apply(session?.user ?? null));
}

export function useAuth() {
  const user = useStore((s) => s.user);
  const ready = useStore((s) => s.authReady);
  const accountReady = useStore((s) => s.accountReady);
  const profile = useStore((s) => s.profile);
  return { user, ready, accountReady, profile };
}

export const actions = {
  setAnswers: (a: Answers | null) => {
    set({ answers: a });
    pushAnswers(a);
  },
  toggleFav(id: string): boolean {
    if (!isUuid(id)) return false;
    const s = getState();
    const u = s.user;
    if (s.favs.includes(id)) {
      set({ favs: s.favs.filter((x) => x !== id) });
      if (u) void supabase.from("favourites").delete().eq("user_id", u.id).eq("listing_id", id).then(({ error }) => logErr("unfavourite", error));
      return true;
    }
    if (s.plan === "free" && activeFavCount(s) >= FREE_FAVS) {
      set({ limit: "favs" });
      return false;
    }
    set({ favs: [...s.favs, id] });
    void track({ data: { name: "favourite_added", props: { id } } }).catch(() => {});
    if (u) void supabase.from("favourites").insert({ user_id: u.id, listing_id: id } as never).then(({ error }) => logErr("favourite", error));
    return true;
  },
  /** Viewed homes as reported by the server (public ids). */
  setViews(ids: string[]) {
    set({ views: ids.filter(isUuid) });
  },
  setGone(ids: string[]) {
    set({ gone: ids });
  },
  /** Mirror a view the server has recorded (openListing). */
  noteView(id: string) {
    if (!isUuid(id)) return;
    const s = getState();
    if (!s.views.includes(id)) set({ views: [...s.views, id] });
  },
  /** Re-read the profile (Retry when it failed to load). */
  reloadAccount() {
    const u = getState().user;
    if (!u) return;
    loadingFor = null;
    void loadAccount(u);
  },
  openUpgrade: () => set({ upgradeOpen: true, limit: null }),
  closeUpgrade: () => set({ upgradeOpen: false }),
  closeLimit: () => set({ limit: null }),
  /** Local mirror only — the plan itself is changed by server functions. */
  applyPlan: (plan: Plan, source: string | null = null) => {
    const s = getState();
    set({ plan, profile: s.profile ? { ...s.profile, plan_source: source } : s.profile });
  },
  async updateProfile(patch: Partial<Profile>) {
    const s = getState();
    if (!s.user || !s.profile) return;
    // A new arrival date restarts the fast-track anchor.
    if ("arrival_date" in patch && patch.arrival_date !== s.profile.arrival_date && !("fast_track_started_at" in patch)) patch = { ...patch, fast_track_started_at: null };
    const profile = { ...s.profile, ...patch };
    let answers = s.answers;
    if (answers && ("arrival_date" in patch || "stay_months" in patch || "campus" in patch)) {
      answers = {
        ...answers,
        moveIn: profile.arrival_date ?? "",
        months: profile.stay_months ?? answers.months,
        campus: profile.campus ?? answers.campus,
      };
    }
    set({ profile, answers });
    const { error } = await supabase
      .from("profiles")
      .update({ ...patch, ...(answers !== s.answers ? { answers } : {}) } as never)
      .eq("user_id", s.user.id);
    logErr("update profile", error);
    return error;
  },
};
