"use client";

import { useState } from "react";
import { useApp } from "./providers";
import { PanelHeading } from "./ReferencePanel";
import { ZoomModal } from "./ZoomModal";
import { CheckIcon, DownloadIcon, ImageIcon, ZoomIcon } from "./icons";
import type { AfterItem } from "@/lib/types";

export function AfterPanel() {
  const { after, before, progress, downloadOne } = useApp();
  const [zoom, setZoom] = useState<AfterItem | null>(null);

  const pending =
    progress.active && progress.phase === "processing"
      ? Math.max(0, before.length - after.length)
      : 0;

  return (
    <section className="flex flex-col gap-3">
      <PanelHeading
        step={3}
        title="After"
        desc={after.length ? `${after.length}장 완료` : "보정 결과"}
      />
      <div className="rounded-3xl bg-card border border-border shadow-[var(--shadow)] p-4 flex-1 flex flex-col">
        {after.length === 0 && pending === 0 ? (
          <div className="flex-1 grid place-items-center rounded-2xl border-2 border-dashed border-border py-9 px-4">
            <div className="flex flex-col items-center gap-2 text-muted text-center">
              <ImageIcon className="w-8 h-8 opacity-60" />
              <p className="text-sm">보정이 끝나면 여기에 표시됩니다</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 max-h-[320px] overflow-y-auto pr-1">
            {after.map((a) => (
              <div key={a.id} className="relative group aspect-square">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.url}
                  alt={a.name}
                  className="w-full h-full object-cover rounded-xl border border-border"
                />
                <span className="absolute top-1 left-1 grid place-items-center w-5 h-5 rounded-full bg-emerald-500 text-white shadow">
                  <CheckIcon className="w-3 h-3" strokeWidth={3} />
                </span>
                <div className="absolute inset-0 rounded-xl bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => setZoom(a)}
                    aria-label="확대 · 비교"
                    className="grid place-items-center w-9 h-9 rounded-full bg-white/95 text-black hover:scale-105 transition-transform"
                  >
                    <ZoomIcon className="w-[18px] h-[18px]" />
                  </button>
                  <button
                    onClick={() => downloadOne(a)}
                    aria-label="개별 다운로드"
                    className="grid place-items-center w-9 h-9 rounded-full bg-white/95 text-black hover:scale-105 transition-transform"
                  >
                    <DownloadIcon className="w-[18px] h-[18px]" />
                  </button>
                </div>
              </div>
            ))}
            {Array.from({ length: pending }).map((_, i) => (
              <div
                key={`p-${i}`}
                className="aspect-square rounded-xl border border-border bg-black/[0.03] dark:bg-white/[0.03] animate-pulse"
              />
            ))}
          </div>
        )}
      </div>

      {zoom && <ZoomModal item={zoom} onClose={() => setZoom(null)} />}
    </section>
  );
}
