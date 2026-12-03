"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  busy,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  busy?: boolean;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[color-mix(in_srgb,var(--ink)_35%,transparent)]" />
        <Dialog.Content className="fixed inset-x-3 bottom-3 z-50 rounded-[var(--radius-md)] bg-paper-raised p-6 shadow-[var(--shadow)] md:inset-auto md:left-1/2 md:top-1/2 md:w-[min(32rem,calc(100%-2rem))] md:-translate-x-1/2 md:-translate-y-1/2">
          <Dialog.Title className="font-display text-3xl leading-tight">{title}</Dialog.Title>
          <Dialog.Description className="mt-3 text-base leading-7 text-ink-soft">{description}</Dialog.Description>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Dialog.Close className="inline-flex min-h-[var(--touch)] items-center justify-center rounded-full border border-line px-5">
              Go back
            </Dialog.Close>
            <button
              type="button"
              className="inline-flex min-h-[var(--touch)] items-center justify-center rounded-full bg-accent px-5 text-accent-ink disabled:opacity-50"
              onClick={onConfirm}
              disabled={busy}
            >
              {busy ? "Locking…" : confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
