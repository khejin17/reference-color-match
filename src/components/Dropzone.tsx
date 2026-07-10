"use client";

import { useCallback, useRef, useState } from "react";
import { ACCEPT } from "./providers";

interface Props {
  multiple?: boolean;
  onFiles: (files: FileList | File[]) => void;
  title: string;
  hint: string;
  icon: React.ReactNode;
  compact?: boolean;
}

export function Dropzone({
  multiple = false,
  onFiles,
  title,
  hint,
  icon,
  compact = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [hot, setHot] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setHot(false);
      if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files);
    },
    [onFiles]
  );

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setHot(true);
      }}
      onDragLeave={() => setHot(false)}
      onDrop={handleDrop}
      className={[
        "w-full rounded-2xl border-2 border-dashed transition-all duration-200 text-center",
        compact ? "py-6 px-4" : "py-9 px-4",
        hot
          ? "border-accent bg-accent/5 scale-[1.01]"
          : "border-border-strong hover:border-accent/60 hover:bg-accent/[0.03]",
      ].join(" ")}
    >
      <div className="flex flex-col items-center gap-2 text-muted">
        <span
          className={[
            "grid place-items-center rounded-full transition-colors",
            compact ? "w-9 h-9" : "w-11 h-11",
            hot ? "text-accent" : "text-muted",
          ].join(" ")}
        >
          {icon}
        </span>
        <div className="text-sm font-medium text-fg">{title}</div>
        <div className="text-xs text-muted">{hint}</div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple={multiple}
        hidden
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </button>
  );
}
