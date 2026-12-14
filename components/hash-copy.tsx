"use client";

import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Lanjut ke fallback di bawah.
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function HashCopy({
  value,
  label = "SHA-1",
  className = "",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  async function copy() {
    const ok = await writeClipboard(value);
    if (ok) {
      setCopied(true);
      setFailed(false);
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      setFailed(true);
      window.setTimeout(() => setFailed(false), 2400);
    }
  }

  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-3">
        <span className="caps text-muted">{label}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-2 underline decoration-1 underline-offset-4 transition-colors hover:text-accent-deep"
        >
          {copied ? (
            <Check size={12} weight="bold" aria-hidden />
          ) : (
            <Copy size={12} weight="bold" aria-hidden />
          )}
          {copied ? "Tersalin" : "Salin"}
        </button>
      </div>
      <p className="mt-2 break-all font-mono text-[11px] leading-relaxed text-ink-2">
        {value}
      </p>
      <p aria-live="polite" className="sr-only">
        {copied ? `${label} tersalin ke papan klip.` : ""}
        {failed ? "Gagal menyalin. Salin manual dari teks di atas." : ""}
      </p>
      {failed ? (
        <p className="mt-2 text-xs text-accent-deep">
          Peramban menolak akses papan klip. Salin manual dari teks di atas.
        </p>
      ) : null}
    </div>
  );
}
