"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "./providers";
import type { AdvancedSettings } from "@/lib/types";

function ZoneSlider({
  label,
  desc,
  value,
  onChange,
  disabled,
}: {
  label: string;
  desc: string;
  value: number;
  onChange: (v: number) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-28 shrink-0">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-[11px] text-muted">{desc}</div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 disabled:opacity-50"
      />
      <span className="text-sm text-muted tabular-nums w-10 text-right">
        {value}
      </span>
    </div>
  );
}

function Toggle({
  label,
  desc,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex items-center gap-3 py-1">
      <div className="flex-1">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-[11px] text-muted leading-snug">{desc}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={[
          "relative w-11 h-6 rounded-full transition-colors shrink-0 disabled:opacity-50",
          checked ? "bg-accent" : "bg-border-strong",
        ].join(" ")}
      >
        <span
          className={[
            "absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-5" : "translate-x-0",
          ].join(" ")}
        />
      </button>
    </div>
  );
}

export function AdvancedPanel() {
  const { advanced, setAdvanced, progress } = useApp();
  const [open, setOpen] = useState(false);
  const disabled = progress.active;

  const set = <K extends keyof AdvancedSettings>(
    key: K,
    v: AdvancedSettings[K]
  ) => setAdvanced({ [key]: v } as Partial<AdvancedSettings>);

  return (
    <div className="max-w-2xl mx-auto w-full rounded-3xl bg-card border border-border shadow-[var(--shadow)] overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left"
        aria-expanded={open}
      >
        <div>
          <div className="text-sm font-semibold">고급 보정 (Advanced)</div>
          <div className="text-xs text-muted">
            밝은 영역 / 중간 톤 / 어두운 영역 개별 보정 · 피부톤 보호
          </div>
        </div>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          className="text-muted"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-1 space-y-5">
              {/* 영역별 강도 */}
              <div className="space-y-3.5">
                <ZoneSlider
                  label="Highlights"
                  desc="밝은 영역"
                  value={advanced.highlights}
                  onChange={(v) => set("highlights", v)}
                  disabled={disabled}
                />
                <ZoneSlider
                  label="Midtones"
                  desc="중간 톤"
                  value={advanced.midtones}
                  onChange={(v) => set("midtones", v)}
                  disabled={disabled}
                />
                <ZoneSlider
                  label="Shadows"
                  desc="어두운 영역"
                  value={advanced.shadows}
                  onChange={(v) => set("shadows", v)}
                  disabled={disabled}
                />
              </div>

              <div className="h-px bg-border" />

              {/* 피부톤 옵션 */}
              <div className="space-y-1">
                <Toggle
                  label="Skin Protection"
                  desc="피부톤 보호 · 사람 피부색이 과하게 변하지 않도록"
                  checked={advanced.skinProtect}
                  onChange={(v) => set("skinProtect", v)}
                  disabled={disabled}
                />
                <Toggle
                  label="Face Priority"
                  desc="인물 우선 · 배경보다 얼굴 색감을 자연스럽게 유지"
                  checked={advanced.facePriority}
                  onChange={(v) => set("facePriority", v)}
                  disabled={disabled}
                />
                <Toggle
                  label="Adaptive Skin Tone"
                  desc="적응형 · 밝은/어두운 피부 각각의 명도·채도를 유지하며 색감 적용"
                  checked={advanced.adaptiveSkin}
                  onChange={(v) => set("adaptiveSkin", v)}
                  disabled={disabled}
                />
              </div>

              <p className="text-[11px] text-muted leading-relaxed">
                다양한 피부색을 가진 사람들이 함께 있어도 한 사람 기준으로
                획일적으로 보정하지 않습니다. 얼굴·피부 감지는 픽셀 색상 기반
                스킨 추정으로 동작합니다.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
