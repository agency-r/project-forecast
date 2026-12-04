import { tokens } from "@/theme/tokens";

/** Bold italic F monogram. Variants match the brand board. */
export function Mark({
  className = "h-9 w-9",
  variant = "ink",
}: {
  className?: string;
  variant?: "ink" | "cobalt" | "white" | "icon";
}) {
  if (variant === "icon") {
    return (
      <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill={tokens.color.ink} />
        <text
          x="12"
          y="50"
          fill={tokens.color.bone}
          fontFamily="Arial, Helvetica, sans-serif"
          fontStyle="italic"
          fontWeight="800"
          fontSize="52"
        >
          F
        </text>
        <rect x="46" y="8" width="10" height="10" rx="2" fill={tokens.color.cobalt} />
      </svg>
    );
  }
  const fill = variant === "cobalt" ? tokens.color.cobalt : variant === "white" ? tokens.color.bone : tokens.color.ink;
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <text
        x="6"
        y="54"
        fill={fill}
        fontFamily="Arial, Helvetica, sans-serif"
        fontStyle="italic"
        fontWeight="800"
        fontSize="62"
      >
        F
      </text>
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`wordmark inline-flex items-start leading-none ${className}`}>
      FORECAST
      <sup className="ml-0.5 font-mono text-[0.35em] not-italic font-medium tracking-normal">TM</sup>
    </span>
  );
}

export function PixelArrow({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M4 16h4v4h4v-4h4v-4h4V8h-4V4h-4v4H8v4H4v4z" />
    </svg>
  );
}

export function Burst({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M11 1h2v6h-2zM11 17h2v6h-2zM1 11h6v2H1zM17 11h6v2h-6zM4.2 5.6l1.4-1.4 4.2 4.2-1.4 1.4zM14.2 15.6l1.4-1.4 4.2 4.2-1.4 1.4zM18.4 4.2l1.4 1.4-4.2 4.2-1.4-1.4zM8.4 14.2l1.4 1.4-4.2 4.2-1.4-1.4z" />
    </svg>
  );
}

export function WireGlobe({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <ellipse cx="12" cy="12" rx="4" ry="8" />
      <path d="M4 12h16M6 8h12M6 16h12" />
    </svg>
  );
}

export function StatusChip({ kind }: { kind: "open" | "closing" | "locked" }) {
  const label = kind === "open" ? "Open" : kind === "closing" ? "Closing Soon" : "Locked";
  const dot = kind === "open" ? "bg-cobalt" : kind === "closing" ? "bg-ink-soft" : "bg-highlight";
  return (
    <span className="inline-flex min-h-8 items-center gap-2 rounded-full bg-[#EFEFE8] px-3 font-mono text-xs text-ink">
      <span className={`h-2.5 w-2.5 rounded-full ${dot}`} aria-hidden />
      {label}
    </span>
  );
}
