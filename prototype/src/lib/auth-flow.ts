import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { lovable } from "@/integrations/lovable";
import { safeRedirect } from "@/components/account";
import { useStore } from "@/lib/store";

export const REDIRECT_KEY = "lookahome-after-signin";

export function useAfterSignIn(redirect: string | undefined) {
  const user = useStore((s) => s.user);
  const nav = useNavigate();
  useEffect(() => {
    if (!user) return;
    let dest = redirect;
    try {
      dest = dest ?? sessionStorage.getItem(REDIRECT_KEY) ?? undefined;
      sessionStorage.removeItem(REDIRECT_KEY);
    } catch {
      /* ignore */
    }
    nav({ to: safeRedirect(dest), replace: true });
  }, [user, redirect, nav]);
}

export async function googleSignIn(redirect: string | undefined) {
  try {
    sessionStorage.setItem(REDIRECT_KEY, safeRedirect(redirect));
  } catch {
    /* ignore */
  }
  return lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/signin` });
}
