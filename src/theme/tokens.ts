/**
 * FORECAST visual system. Swap fonts or the highlight here; components read CSS variables.
 *
 * Helvetica Now Display is licensed and is not shipped. `--font-display` is Archivo
 * (heavy + italic) as the free stand-in. IBM Plex Mono is `--font-mono`.
 * Yellow `#F4DA01` is the most frequent pixel in the brand-board tagline banner.
 */
export const tokens = {
  name: "FORECAST",
  tagline: "A daily bet on what's next.",
  color: {
    ink: "#111111",
    inkSoft: "#3C3C3C",
    bone: "#FFFFF6",
    paper: "#FFFFF6",
    paperRaised: "#FFFFFF",
    line: "#E4E4D6",
    cobalt: "#2A5CE6",
    sky: "#5B83EB",
    mist: "#8EAAF0",
    highlight: "#F4DA01",
    accent: "#2A5CE6",
    accentPressed: "#1C46C0",
    accentInk: "#FFFFFF",
    danger: "#8E2F2A",
    dangerSoft: "#F8E7E4",
    good: "#145C38",
    goodSoft: "#E5F3EB",
    warning: "#111111",
    warningSoft: "#F4DA01",
  },
  font: {
    display: 'Archivo, "Helvetica Now Display", "Arial Narrow", Impact, sans-serif',
    sans: 'Archivo, "Helvetica Now Display", Helvetica, Arial, sans-serif',
    mono: '"IBM Plex Mono", ui-monospace, monospace',
  },
  radius: { sm: "10px", md: "18px", lg: "28px", pill: "999px" },
  touch: "44px",
  shadow: "0 1px 0 rgba(17,17,17,0.06), 0 16px 40px rgba(42,92,230,0.08)",
} as const;

export function tokensToCss(): string {
  const c = tokens.color;
  return `:root{
    --ink:${c.ink};
    --ink-soft:${c.inkSoft};
    --bone:${c.bone};
    --paper:${c.paper};
    --paper-raised:${c.paperRaised};
    --line:${c.line};
    --cobalt:${c.cobalt};
    --sky:${c.sky};
    --mist:${c.mist};
    --highlight:${c.highlight};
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
    --font-display-stack:${tokens.font.display};
    --font-mono-stack:${tokens.font.mono};
  }`;
}
