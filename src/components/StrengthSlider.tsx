"use client";

import { useApp } from "./providers";

export function StrengthSlider() {
  const { strength, setStrength, progress } = useApp();
  const pct = Math.round(strength * 100);
  return (
    <div className="w-full max-w-md mx-auto flex items-center gap-4">
      <label htmlFor="strength" className="text-sm font-medium whitespace-nowrap">
        보정 강도
      </label>
      <input
        id="strength"
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={strength}
        disabled={progress.active}
        onChange={(e) => setStrength(Number(e.target.value))}
        className="flex-1 disabled:opacity-50"
      />
      <span className="text-sm text-muted tabular-nums w-12 text-right">
        {pct}%
      </span>
    </div>
  );
}
