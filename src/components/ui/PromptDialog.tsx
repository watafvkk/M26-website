"use client";

import { useEffect, useRef, useState } from "react";

interface PromptDialogProps {
  open: boolean;
  title: string;
  message: string;
  label?: string;
  type?: "text" | "password";
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: (value: string) => void;
  onCancel: () => void;
}

export function PromptDialog({
  open,
  title,
  message,
  label = "Nilai",
  type = "text",
  confirmLabel = "Simpan",
  cancelLabel = "Batal",
  onConfirm,
  onCancel,
}: PromptDialogProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setValue("");
      return;
    }
    inputRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onConfirm(value);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Tutup dialog"
        onClick={onCancel}
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-md border border-border bg-white p-6 shadow-xl"
      >
        <h2 className="font-display text-lg font-bold uppercase">{title}</h2>
        <p className="mt-2 text-sm text-muted">{message}</p>
        <label className="mt-4 block text-sm">
          <span className="text-xs font-semibold text-muted uppercase">{label}</span>
          <input
            ref={inputRef}
            required
            type={type}
            minLength={type === "password" ? 6 : undefined}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="border border-border px-4 py-2 text-xs font-bold uppercase hover:border-brand"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            className="bg-brand px-4 py-2 text-xs font-bold text-white uppercase hover:bg-brand-dark"
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
