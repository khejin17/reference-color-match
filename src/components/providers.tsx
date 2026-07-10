"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { analyzeZones, applyMatchZones } from "@/lib/color";
import {
  ACCEPT_JPEG,
  analysisData,
  canvasToJpeg,
  decode,
  editName,
  fullCanvas,
  isJpeg,
  uid,
} from "@/lib/image";
import { preserveExif } from "@/lib/exif";
import { makeZip, downloadBlob } from "@/lib/zip";
import {
  DEFAULT_ADVANCED,
  type AdvancedSettings,
  type AfterItem,
  type BeforeItem,
  type Progress,
  type ReferenceItem,
} from "@/lib/types";

// ============================================================
// Theme
// ============================================================
type Theme = "light" | "dark";
interface ThemeCtx {
  theme: Theme;
  toggle: () => void;
}
const ThemeContext = createContext<ThemeCtx | null>(null);
export function useTheme() {
  const c = useContext(ThemeContext);
  if (!c) throw new Error("useTheme must be used within Providers");
  return c;
}

// ============================================================
// App state
// ============================================================
interface AppCtx {
  reference: ReferenceItem | null;
  before: BeforeItem[];
  after: AfterItem[];
  strength: number;
  advanced: AdvancedSettings;
  progress: Progress;
  error: string | null;
  canProcess: boolean;
  setStrength: (v: number) => void;
  setAdvanced: (patch: Partial<AdvancedSettings>) => void;
  setReference: (files: FileList | File[]) => void;
  addBefore: (files: FileList | File[]) => void;
  removeBefore: (id: string) => void;
  clearReference: () => void;
  clearAll: () => void;
  process: () => Promise<void>;
  downloadAll: () => Promise<void>;
  downloadOne: (item: AfterItem) => void;
  dismissError: () => void;
}
const AppContext = createContext<AppCtx | null>(null);
export function useApp() {
  const c = useContext(AppContext);
  if (!c) throw new Error("useApp must be used within Providers");
  return c;
}

export const ACCEPT = ACCEPT_JPEG;

const IDLE: Progress = { active: false, phase: "idle", label: "", value: 0 };
const nextTick = () => new Promise((r) => setTimeout(r, 0));

export function Providers({ children }: { children: React.ReactNode }) {
  // ---- theme ----
  const [theme, setTheme] = useState<Theme>("light");
  const themeReady = useRef(false);
  useEffect(() => {
    const stored = localStorage.getItem("rcm-theme") as Theme | null;
    const dark = stored
      ? stored === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(dark ? "dark" : "light");
    themeReady.current = true;
  }, []);
  // 테마 상태가 바뀌면 DOM 클래스/저장소에 반영 (side effect는 effect에서)
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    if (themeReady.current) localStorage.setItem("rcm-theme", theme);
  }, [theme]);
  const toggle = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  // ---- app ----
  const [reference, setRef] = useState<ReferenceItem | null>(null);
  const [before, setBefore] = useState<BeforeItem[]>([]);
  const [after, setAfter] = useState<AfterItem[]>([]);
  const [strength, setStrength] = useState(1);
  const [advanced, setAdvancedState] = useState<AdvancedSettings>(DEFAULT_ADVANCED);
  const setAdvanced = useCallback(
    (patch: Partial<AdvancedSettings>) =>
      setAdvancedState((prev) => ({ ...prev, ...patch })),
    []
  );
  const [progress, setProgress] = useState<Progress>(IDLE);
  const [error, setError] = useState<string | null>(null);
  const urls = useRef<Set<string>>(new Set());

  const track = (url: string) => {
    urls.current.add(url);
    return url;
  };
  useEffect(() => {
    return () => {
      urls.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const dismissError = useCallback(() => setError(null), []);

  const setReference = useCallback((files: FileList | File[]) => {
    const arr = Array.from(files);
    const jpg = arr.find(isJpeg);
    if (!jpg) {
      setError("레퍼런스는 JPG 파일만 업로드할 수 있습니다.");
      return;
    }
    setError(null);
    setRef((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      const url = track(URL.createObjectURL(jpg));
      return {
        id: uid(),
        file: jpg,
        url,
        name: jpg.name,
        stats: null,
      };
    });
    // 레퍼런스가 바뀌면 이전 결과 무효화
    setAfter([]);
  }, []);

  const clearReference = useCallback(() => {
    setRef((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
    setAfter([]);
  }, []);

  const addBefore = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files);
    const jpgs = arr.filter(isJpeg);
    const rejected = arr.length - jpgs.length;
    if (rejected > 0) {
      setError(`JPG가 아닌 파일 ${rejected}개는 제외했습니다.`);
    } else {
      setError(null);
    }
    const items: BeforeItem[] = [];
    for (const f of jpgs) {
      let w = 0,
        h = 0;
      try {
        const bmp = await decode(f);
        w = bmp.width;
        h = bmp.height;
        bmp.close?.();
      } catch {
        /* 크기 미상이면 0 */
      }
      items.push({
        id: uid(),
        file: f,
        url: track(URL.createObjectURL(f)),
        name: f.name,
        width: w,
        height: h,
      });
    }
    if (items.length) setBefore((prev) => [...prev, ...items]);
  }, []);

  const removeBefore = useCallback((id: string) => {
    setBefore((prev) => {
      const it = prev.find((b) => b.id === id);
      if (it) URL.revokeObjectURL(it.url);
      return prev.filter((b) => b.id !== id);
    });
    setAfter((prev) => prev.filter((a) => a.beforeId !== id));
  }, []);

  const clearAll = useCallback(() => {
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    urls.current.clear();
    setRef(null);
    setBefore([]);
    setAfter([]);
    setProgress(IDLE);
    setError(null);
  }, []);

  const canProcess = !!reference && before.length > 0 && !progress.active;

  const process = useCallback(async () => {
    if (!reference) {
      setError("먼저 레퍼런스 사진을 업로드해주세요.");
      return;
    }
    if (before.length === 0) {
      setError("보정할 사진을 한 장 이상 업로드해주세요.");
      return;
    }
    setError(null);
    setAfter([]);

    try {
      // 1) 레퍼런스 분석
      setProgress({
        active: true,
        phase: "analyzing-ref",
        label: "Reference 분석…",
        value: 6,
      });
      await nextTick();
      const refBmp = await decode(reference.file);
      const refStats = analyzeZones(analysisData(refBmp).data);
      refBmp.close?.();
      setRef((prev) => (prev ? { ...prev, stats: refStats } : prev));

      const opt = {
        strength,
        shadows: advanced.shadows / 100,
        midtones: advanced.midtones / 100,
        highlights: advanced.highlights / 100,
        skinProtect: advanced.skinProtect,
        facePriority: advanced.facePriority,
        adaptiveSkin: advanced.adaptiveSkin,
      };

      // 2) 색감 추출
      setProgress({
        active: true,
        phase: "extracting",
        label: "색감 추출…",
        value: 14,
      });
      await nextTick();

      // 3) 사진 보정
      const total = before.length;
      const results: AfterItem[] = [];
      for (let i = 0; i < total; i++) {
        const b = before[i];
        setProgress({
          active: true,
          phase: "processing",
          label: `사진 보정중… (${i + 1}/${total})`,
          value: 14 + Math.round(((i + 0.5) / total) * 82),
        });
        await nextTick();

        const bmp = await decode(b.file);
        const srcStats = analyzeZones(analysisData(bmp).data);
        const { canvas, ctx } = fullCanvas(bmp);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        applyMatchZones(imageData.data, srcStats, refStats, opt);
        ctx.putImageData(imageData, 0, 0);
        bmp.close?.();

        let blob = await canvasToJpeg(canvas, 0.95);
        blob = await preserveExif(b.file, blob);

        results.push({
          id: uid(),
          beforeId: b.id,
          name: editName(b.name),
          url: track(URL.createObjectURL(blob)),
          beforeUrl: b.url,
          blob,
          width: canvas.width,
          height: canvas.height,
        });
        setAfter([...results]);
        await nextTick();
      }

      setProgress({
        active: true,
        phase: "done",
        label: "완료",
        value: 100,
      });
      await new Promise((r) => setTimeout(r, 700));
      setProgress(IDLE);
    } catch (e) {
      console.error(e);
      setError("보정 중 오류가 발생했습니다. 파일을 확인하고 다시 시도해주세요.");
      setProgress(IDLE);
    }
  }, [reference, before, strength, advanced]);

  const downloadAll = useCallback(async () => {
    if (!after.length) return;
    const zip = await makeZip(after.map((a) => ({ name: a.name, blob: a.blob })));
    downloadBlob(zip, "reference-match_edited.zip");
  }, [after]);

  const downloadOne = useCallback((item: AfterItem) => {
    downloadBlob(item.blob, item.name);
  }, []);

  const themeValue = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  const appValue = useMemo<AppCtx>(
    () => ({
      reference,
      before,
      after,
      strength,
      advanced,
      progress,
      error,
      canProcess,
      setStrength,
      setAdvanced,
      setReference,
      addBefore,
      removeBefore,
      clearReference,
      clearAll,
      process,
      downloadAll,
      downloadOne,
      dismissError,
    }),
    [
      reference,
      before,
      after,
      strength,
      advanced,
      progress,
      error,
      canProcess,
      setAdvanced,
      setReference,
      addBefore,
      removeBefore,
      clearReference,
      clearAll,
      process,
      downloadAll,
      downloadOne,
      dismissError,
    ]
  );

  return (
    <ThemeContext.Provider value={themeValue}>
      <AppContext.Provider value={appValue}>{children}</AppContext.Provider>
    </ThemeContext.Provider>
  );
}
