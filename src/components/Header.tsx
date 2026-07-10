"use client";

import { useTheme } from "./providers";
import { MoonIcon, SparkleIcon, SunIcon } from "./icons";

export function Header() {
  const { theme, toggle } = useTheme();
  return (
    <header className="w-full border-b border-border/70 bg-bg/80 backdrop-blur-xl sticky top-0 z-30">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-accent text-accent-fg shadow-sm">
            <SparkleIcon className="w-5 h-5" />
          </span>
          <div className="leading-tight">
            <div className="font-semibold text-[15px] tracking-tight">
              Reference Match AI
            </div>
            <div className="text-[11px] text-muted -mt-0.5">
              Reference Color Match
            </div>
          </div>
        </div>

        <button
          onClick={toggle}
          aria-label="테마 전환"
          className="grid place-items-center w-9 h-9 rounded-full border border-border text-fg hover:bg-card transition-colors"
        >
          {theme === "dark" ? (
            <SunIcon className="w-[18px] h-[18px]" />
          ) : (
            <MoonIcon className="w-[18px] h-[18px]" />
          )}
        </button>
      </div>
    </header>
  );
}
