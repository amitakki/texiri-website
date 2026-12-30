"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import { Turnstile } from "@/components/Turnstile";
import { field, Note, primaryButton } from "./styles";

/** `turnstileSiteKey` is the Vercel variable only (see verifyTurnstile's `envOnly`), never the admin setting. */
export function LoginForm({ turnstileSiteKey }: { turnstileSiteKey: string | null }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, null);
  return (
    <form action={action} className="mt-8 flex flex-col gap-4">
      <label htmlFor="admin-password" className="flex flex-col gap-1 font-bold">
        Password
        <input id="admin-password" name="password" type="password" required autoComplete="current-password"
          aria-invalid={state?.error ? true : undefined} aria-describedby={state?.error ? "login-error" : undefined}
          className={field} />
      </label>
      <Turnstile resetKey={state} siteKey={turnstileSiteKey} />
      {state?.error && <div id="login-error"><Note role="alert" tone="error">{state.error}</Note></div>}
      <button type="submit" disabled={pending} className={`${primaryButton} self-start`}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
