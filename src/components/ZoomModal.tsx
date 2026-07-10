"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "./providers";
import { CloseIcon, DownloadIcon } from "./icons";
import type { AfterItem } from "@/lib/types";

export function ZoomModal({
  item,
  onClose,
}: {
  item: AfterItem;
  onClose: () => void;
}) {
  const { downloadOne } = useApp();
  const [pos, setPos] = useState(50); // 0=Before, 100=After
  const areaRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const move = useCallback((clientX: number) => {
    const el = areaRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const p = ((clientX - r.left) / r.width) * 100;
    setPos(Math.max(0, Math.min(100, p)));
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => dragging.current && move(e.clientX);
    const onUp = () => (dragging.current = false);
    const onTouch = (e: TouchEvent) =>
      dragging.current && e.touches[0] && move(e.touches[0].clientX);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onTouch);
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onUp);
    };
  }, [move]);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 grid place-items-center p-4 sm:p-8 bg-black/70 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="relative w-full max-w-4xl rounded-3xl bg-card border border-border shadow-[var(--shadow-lg)] overflow-hidden"
          initial={{ scale: 0.96, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.96, y: 12 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-5 py-3 border-b border-border">
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{item.name}</p>
              <p className="text-xs text-muted">
                {item.width}×{item.height} · Before / After 비교
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => downloadOne(item)}
                className="flex items-center gap-1.5 h-9 px-3 rounded-full bg-accent text-accent-fg text-sm font-medium hover:bg-accent-hover transition-colors"
              >
                <DownloadIcon className="w-4 h-4" /> 저장
              </button>
              <button
                onClick={onClose}
                aria-label="닫기"
                className="grid place-items-center w-9 h-9 rounded-full border border-border hover:bg-bg transition-colors"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={areaRef}
            className="relative select-none bg-black/5 dark:bg-white/5"
            style={{ maxHeight: "70vh" }}
          >
            {/* After (전체) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.url}
              alt="after"
              className="block w-full max-h-[70vh] object-contain pointer-events-none"
              draggable={false}
            />
            {/* Before (좌측만 노출) */}
            <div
              className="absolute inset-0 overflow-hidden pointer-events-none"
              style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.beforeUrl}
                alt="before"
                className="block w-full max-h-[70vh] object-contain"
                draggable={false}
              />
            </div>

            {/* 라벨 */}
            <span className="absolute top-3 left-3 text-[11px] font-semibold px-2 py-1 rounded-full bg-black/60 text-white">
              Before
            </span>
            <span className="absolute top-3 right-3 text-[11px] font-semibold px-2 py-1 rounded-full bg-accent text-accent-fg">
              After
            </span>

            {/* 핸들 */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.2)]"
              style={{ left: `${pos}%` }}
            >
              <button
                onMouseDown={() => (dragging.current = true)}
                onTouchStart={() => (dragging.current = true)}
                aria-label="비교 슬라이더"
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center w-9 h-9 rounded-full bg-white text-black shadow-lg cursor-ew-resize"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                  <path d="M8 7l-4 5 4 5zM16 7l4 5-4 5z" />
                </svg>
              </button>
            </div>
          </div>

          <div className="px-5 py-3 border-t border-border">
            <input
              type="range"
              min={0}
              max={100}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              className="w-full"
              aria-label="Before After 비교 위치"
            />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
