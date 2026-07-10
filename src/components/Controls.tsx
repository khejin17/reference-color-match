"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "./providers";
import { StrengthSlider } from "./StrengthSlider";
import { DownloadIcon, SparkleIcon } from "./icons";

export function Controls() {
  const {
    canProcess,
    process,
    after,
    downloadAll,
    progress,
    reference,
    before,
    error,
    dismissError,
    clearAll,
  } = useApp();

  const hint = !reference
    ? "레퍼런스 사진을 업로드해주세요"
    : before.length === 0
    ? "보정할 사진을 추가해주세요"
    : null;

  return (
    <div className="flex flex-col items-center gap-4">
      <StrengthSlider />

      <button
        onClick={process}
        disabled={!canProcess}
        className={[
          "group relative flex items-center gap-2.5 px-9 py-3.5 rounded-full text-base font-semibold transition-all",
          canProcess
            ? "bg-accent text-accent-fg hover:bg-accent-hover shadow-[0_8px_24px_var(--ring)] hover:-translate-y-0.5 active:translate-y-0"
            : "bg-border text-muted cursor-not-allowed",
        ].join(" ")}
      >
        <SparkleIcon className="w-5 h-5" />
        {progress.active ? "보정 중…" : "보정하기"}
      </button>

      {hint && <p className="text-xs text-muted">{hint}</p>}

      <AnimatePresence>
        {after.length > 0 && !progress.active && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex items-center gap-3"
          >
            <button
              onClick={downloadAll}
              className="flex items-center gap-2 h-11 px-6 rounded-full bg-fg text-bg font-medium hover:opacity-90 transition-opacity"
            >
              <DownloadIcon className="w-[18px] h-[18px]" />
              전체 다운로드 (ZIP · {after.length}장)
            </button>
            <button
              onClick={clearAll}
              className="h-11 px-4 rounded-full border border-border text-muted hover:text-fg hover:bg-card transition-colors text-sm"
            >
              초기화
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm border border-red-500/20"
          >
            <span>{error}</span>
            <button
              onClick={dismissError}
              className="text-xs underline underline-offset-2 opacity-80 hover:opacity-100"
            >
              닫기
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
