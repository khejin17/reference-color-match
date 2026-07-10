"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "./providers";
import { SparkleIcon } from "./icons";

const STEPS: { key: string; label: string }[] = [
  { key: "analyzing-ref", label: "Reference 분석" },
  { key: "extracting", label: "색감 추출" },
  { key: "processing", label: "사진 보정" },
  { key: "done", label: "완료" },
];

function stepIndex(phase: string): number {
  return STEPS.findIndex((s) => s.key === phase);
}

export function ProgressOverlay() {
  const { progress } = useApp();
  const active = progress.active;
  const current = stepIndex(progress.phase);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="fixed inset-0 z-40 grid place-items-center p-6 bg-black/45 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full max-w-sm rounded-3xl bg-card border border-border shadow-[var(--shadow-lg)] p-7 text-center"
            initial={{ scale: 0.94, y: 14 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 14 }}
            transition={{ type: "spring", stiffness: 250, damping: 24 }}
          >
            <motion.span
              className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-accent/12 text-accent mb-4"
              animate={{ rotate: progress.phase === "done" ? 0 : [0, 8, -8, 0] }}
              transition={{
                repeat: progress.phase === "done" ? 0 : Infinity,
                duration: 1.6,
              }}
            >
              <SparkleIcon className="w-7 h-7" />
            </motion.span>

            <h3 className="text-base font-semibold">{progress.label}</h3>
            <p className="text-xs text-muted mt-1">
              레퍼런스 색감을 분석해 적용하고 있습니다
            </p>

            {/* progress bar */}
            <div className="mt-5 h-2 rounded-full bg-border overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-accent"
                animate={{ width: `${progress.value}%` }}
                transition={{ ease: "easeOut", duration: 0.4 }}
              />
            </div>
            <div className="mt-1 text-[11px] text-muted tabular-nums text-right">
              {progress.value}%
            </div>

            {/* steps */}
            <ul className="mt-5 space-y-1.5 text-left">
              {STEPS.map((s, i) => {
                const done = i < current || progress.phase === "done";
                const now = i === current && progress.phase !== "done";
                return (
                  <li
                    key={s.key}
                    className="flex items-center gap-2.5 text-sm"
                  >
                    <span
                      className={[
                        "grid place-items-center w-5 h-5 rounded-full text-[11px] font-bold shrink-0 transition-colors",
                        done
                          ? "bg-emerald-500 text-white"
                          : now
                          ? "bg-accent text-accent-fg"
                          : "bg-border text-muted",
                      ].join(" ")}
                    >
                      {done ? "✓" : i + 1}
                    </span>
                    <span
                      className={
                        done || now ? "text-fg" : "text-muted"
                      }
                    >
                      {s.label}
                    </span>
                    {now && (
                      <motion.span
                        className="ml-auto flex gap-0.5"
                        aria-hidden
                      >
                        {[0, 1, 2].map((d) => (
                          <motion.span
                            key={d}
                            className="w-1 h-1 rounded-full bg-accent"
                            animate={{ opacity: [0.2, 1, 0.2] }}
                            transition={{
                              repeat: Infinity,
                              duration: 1,
                              delay: d * 0.2,
                            }}
                          />
                        ))}
                      </motion.span>
                    )}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
