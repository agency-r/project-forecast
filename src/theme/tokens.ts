/**
 * Replaceable visual system for Project Forecast.
 * Change the accent (and only the accent) to rebrand. Ink and paper stay neutral.
 */
export const tokens = {
  color: {
    ink: "#1C1915",
    inkSoft: "#5E584E",
    paper: "#F4F0E6",
    paperRaised: "#FBF8F1",
    line: "#E4DCCE",
    accent: "#2C5BFF",
    accentPressed: "#1E46D6",
    accentInk: "#F5F7FF",
    danger: "#8E2F2A",
    dangerSoft: "#F8E7E4",
    good: "#1E6B45",
    goodSoft: "#E5F3EB",
    warning: "#8A5A12",
    warningSoft: "#F8EEDD",
  },
  radius: { sm: "10px", md: "18px", lg: "28px" },
  touch: "44px",
  shadow: "0 1px 0 rgba(28,25,21,0.05), 0 18px 50px rgba(28,25,21,0.06)",
} as const;

export function tokensToCss(): string {
  const c = tokens.color;
  return `:root{
    --ink:${c.ink};
    --ink-soft:${c.inkSoft};
    --paper:${c.paper};
    --paper-raised:${c.paperRaised};
    --line:${c.line};
    --accent:${c.accent};
    --accent-pressed:${c.accentPressed};
    --accent-ink:${c.accentInk};
    --danger:${c.danger};
    --danger-soft:${c.dangerSoft};
    --good:${c.good};
    --good-soft:${c.goodSoft};
    --warning:${c.warning};
    --warning-soft:${c.warningSoft};
    --touch:${tokens.touch};
    --radius-md:${tokens.radius.md};
    --shadow:${tokens.shadow};
  }`;
}
