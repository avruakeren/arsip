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
}: {
  value: string;
  label?: string;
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
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="label-mono text-muted">{label}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 border border-line px-2 py-1 label-mono text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
        >
          {copied ? (
            <Check size={12} weight="bold" aria-hidden />
          ) : (
            <Copy size={12} weight="bold" aria-hidden />
          )}
          {copied ? "Tersalin" : "Salin"}
        </button>
      </div>
      <p className="mt-1.5 border border-line bg-paper px-3 py-2 font-mono text-[11px] leading-relaxed text-ink-soft">
        {value.length > 24 ? (
          <>
            <span className="block">{value.slice(0, 20)}</span>
            <span className="block">{value.slice(20)}</span>
          </>
        ) : (
          value
        )}
      </p>
      <p aria-live="polite" className="sr-only">
        {copied ? `${label} tersalin ke papan klip.` : ""}
        {failed ? "Gagal menyalin. Salin manual dari teks di atas." : ""}
      </p>
      {failed ? (
        <p className="mt-1.5 text-xs text-warn">
          Peramban menolak akses papan klip. Salin manual dari teks di atas.
        </p>
      ) : null}
    </div>
  );
}
