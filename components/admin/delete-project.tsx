"use client";

import { useActionState, useState } from "react";
import { Trash, WarningCircle } from "@phosphor-icons/react";
import { deleteProjectAction } from "@/lib/admin/actions";
import { initialSaveState } from "@/lib/admin/shared";

export function DeleteProjectButton({ slug }: { slug: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(
    deleteProjectAction,
    initialSaveState,
  );

  if (!confirming) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-xs font-medium text-muted transition-colors hover:border-[#6b2b2b] hover:text-[#ff9b9b]"
        >
          <Trash size={13} aria-hidden />
          Hapus entri
        </button>
        {state.status === "error" ? (
          <p className="mt-1.5 text-xs text-[#ff9b9b]">{state.message}</p>
        ) : null}
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="slug" value={slug} />
      <span className="text-xs text-[#ff9b9b]">Hapus permanen?</span>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#6b2b2b] bg-[#1c1012] px-3 text-xs font-semibold text-[#ffb4b4] transition-colors hover:bg-[#251417] disabled:opacity-60"
      >
        <WarningCircle size={13} weight="bold" aria-hidden />
        {pending ? "Menghapus…" : "Ya, hapus"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="inline-flex h-9 items-center rounded-md border border-line px-3 text-xs text-ink-2 transition-colors hover:border-line-2 hover:text-ink"
      >
        Batal
      </button>
    </form>
  );
}
