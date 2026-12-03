"use client";

import * as Slider from "@radix-ui/react-slider";

export function ProbabilitySlider({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <Slider.Root
      className="relative flex h-11 w-full touch-none select-none items-center"
      min={5}
      max={95}
      step={1}
      value={[value]}
      disabled={disabled}
      onValueChange={(next) => onChange(next[0] ?? 50)}
      aria-label="Chance of YES"
      aria-valuetext={`${value} percent chance of YES`}
    >
      <Slider.Track className="relative h-2 grow rounded-full bg-line">
        <Slider.Range className="absolute h-full rounded-full bg-accent" />
      </Slider.Track>
      <Slider.Thumb className="block size-11 rounded-full border-2 border-accent bg-paper-raised shadow-[var(--shadow)]" />
    </Slider.Root>
  );
}
