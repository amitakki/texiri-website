"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import { Turnstile } from "@/components/Turnstile";

/** `turnstileSiteKey` is the Vercel variable only (see verifyTurnstile's `envOnly`), never the admin setting. */
export function LoginForm({ turnstileSiteKey }: { turnstileSiteKey: string | null }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, null);
  return (
    <form action={action} className="mt-8 flex flex-col gap-4">
      <label htmlFor="admin-password" className="flex flex-col gap-1 font-bold">
        Password
        <input id="admin-password" name="password" type="password" required autoComplete="current-password"
          aria-invalid={state?.error ? true : undefined} aria-describedby={state?.error ? "login-error" : undefined}
          className="min-h-12 border-2 border-ink px-3 font-normal" />
      </label>
      <Turnstile resetKey={state} siteKey={turnstileSiteKey} />
      {state?.error && <p id="login-error" role="alert" className="m-0 border-l-4 border-accent-700 bg-accent-100 px-3 py-2">{state.error}</p>}
      <button type="submit" disabled={pending} className="min-h-12 self-start bg-accent px-5 font-extrabold text-ink disabled:opacity-50">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
