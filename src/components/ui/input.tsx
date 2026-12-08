import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "min-h-[var(--touch)] w-full min-w-0 max-w-full rounded-[var(--radius-md)] border border-line bg-paper-raised px-4 text-base text-ink placeholder:text-ink-soft",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full rounded-[var(--radius-md)] border border-line bg-paper-raised px-4 py-3 text-base text-ink placeholder:text-ink-soft",
        className,
      )}
      {...props}
    />
  );
}
