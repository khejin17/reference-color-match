"use client";

import { useApp } from "./providers";
import { Dropzone } from "./Dropzone";
import { CloseIcon, ImageIcon } from "./icons";

export function ReferencePanel() {
  const { reference, setReference, clearReference } = useApp();

  return (
    <section className="flex flex-col gap-3">
      <PanelHeading step={1} title="Reference" desc="기준 사진 · 1장" />
      <div className="rounded-3xl bg-card border border-border shadow-[var(--shadow)] p-4 flex-1 flex flex-col">
        {!reference ? (
          <Dropzone
            onFiles={setReference}
            title="레퍼런스 선택"
            hint="JPG · 드래그하거나 클릭"
            icon={<ImageIcon className="w-7 h-7" />}
          />
        ) : (
          <div className="relative group">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-black/5 dark:bg-white/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={reference.url}
                alt={reference.name}
                className="absolute inset-0 w-full h-full object-contain"
              />
            </div>
            <button
              onClick={clearReference}
              aria-label="레퍼런스 제거"
              className="absolute top-2 right-2 grid place-items-center w-8 h-8 rounded-full bg-black/55 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
            <p className="mt-2 text-xs text-muted truncate">{reference.name}</p>
          </div>
        )}
        {reference && (
          <div className="mt-3">
            <Dropzone
              compact
              onFiles={setReference}
              title="레퍼런스 변경"
              hint="다른 JPG로 교체"
              icon={<ImageIcon className="w-6 h-6" />}
            />
          </div>
        )}
      </div>
    </section>
  );
}

export function PanelHeading({
  step,
  title,
  desc,
}: {
  step: number;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-center gap-2 px-1">
      <span className="grid place-items-center w-5 h-5 rounded-full bg-accent/12 text-accent text-[11px] font-bold">
        {step}
      </span>
      <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
      <span className="text-xs text-muted">· {desc}</span>
    </div>
  );
}
