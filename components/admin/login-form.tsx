"use client";

import { useActionState } from "react";
import { SignIn, WarningCircle } from "@phosphor-icons/react";
import { signInAction } from "@/lib/admin/actions";
import { signInLocalAction } from "@/lib/admin/local-actions";
import { initialSaveState } from "@/lib/admin/shared";
import { Field, inputClass } from "./fields";

export function LoginForm({
  variant = "supabase",
}: {
  variant?: "supabase" | "local";
}) {
  const [state, formAction, pending] = useActionState(
    variant === "local" ? signInLocalAction : signInAction,
    initialSaveState,
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-[#6b2b2b] bg-[#1c1012] px-3 py-2.5 text-sm text-[#ffb4b4]"
        >
          <WarningCircle size={16} weight="bold" aria-hidden className="mt-0.5" />
          <p>{state.message}</p>
        </div>
      ) : null}

      {variant === "local" ? (
        <Field label="Password admin lokal" htmlFor="password" required>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={inputClass}
          />
        </Field>
      ) : (
        <>
          <Field label="Email" htmlFor="email" required>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className={inputClass}
            />
          </Field>

          <Field label="Password" htmlFor="password" required>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className={inputClass}
            />
          </Field>
        </>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-accent text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-deep active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
      >
        <SignIn size={15} weight="bold" aria-hidden />
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
