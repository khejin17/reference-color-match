"use client";

import { useApp } from "./providers";
import { Dropzone } from "./Dropzone";
import { PanelHeading } from "./ReferencePanel";
import { CloseIcon, PlusIcon } from "./icons";

export function BeforePanel() {
  const { before, addBefore, removeBefore } = useApp();

  return (
    <section className="flex flex-col gap-3">
      <PanelHeading
        step={2}
        title="Before"
        desc={before.length ? `${before.length}장` : "여러 장 · JPG"}
      />
      <div className="rounded-3xl bg-card border border-border shadow-[var(--shadow)] p-4 flex-1 flex flex-col">
        {before.length === 0 ? (
          <Dropzone
            multiple
            onFiles={addBefore}
            title="사진 추가"
            hint="JPG · 여러 장 드래그 가능"
            icon={<PlusIcon className="w-7 h-7" />}
          />
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2 max-h-[280px] overflow-y-auto pr-1">
              {before.map((b) => (
                <div key={b.id} className="relative group aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.url}
                    alt={b.name}
                    title={`${b.name}${b.width ? ` · ${b.width}×${b.height}` : ""}`}
                    className="w-full h-full object-cover rounded-xl border border-border"
                  />
                  <button
                    onClick={() => removeBefore(b.id)}
                    aria-label="사진 제거"
                    className="absolute top-1 right-1 grid place-items-center w-6 h-6 rounded-full bg-black/55 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <CloseIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <Dropzone
                compact
                multiple
                onFiles={addBefore}
                title="사진 추가"
                hint="JPG · 여러 장 가능"
                icon={<PlusIcon className="w-6 h-6" />}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
