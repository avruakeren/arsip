import type { ReactNode } from "react";

export const inputClass =
  "h-10 w-full rounded-md border border-line bg-paper px-3 text-sm text-ink placeholder:text-muted/60 transition-colors hover:border-line-2 focus:border-accent focus:outline-none";

export const textareaClass =
  "min-h-24 w-full rounded-md border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-ink placeholder:text-muted/60 transition-colors hover:border-line-2 focus:border-accent focus:outline-none";

export const selectClass =
  "h-10 w-full rounded-md border border-line bg-paper px-2.5 text-sm text-ink transition-colors hover:border-line-2 focus:border-accent focus:outline-none";

export const hintClass = "mt-1.5 text-xs leading-relaxed text-muted";
export const errorClass = "mt-1.5 text-xs leading-relaxed text-[#ff9b9b]";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className = "",
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-[12px] font-medium text-ink-2"
      >
        {label}
        {required ? <span className="ml-1 text-accent">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className={errorClass}>{error}</p>
      ) : hint ? (
        <p className={hintClass}>{hint}</p>
      ) : null}
    </div>
  );
}

export function CheckboxField({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 rounded-md border border-line bg-paper px-3 py-2.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 size-4 shrink-0 accent-[#cabaff]"
      />
      <span>
        <span className="block text-[12px] font-medium text-ink-2">{label}</span>
        {hint ? (
          <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
            {hint}
          </span>
        ) : null}
      </span>
    </label>
  );
}
