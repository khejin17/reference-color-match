import type { ZoneStats } from "./color";

export interface ReferenceItem {
  id: string;
  file: File;
  url: string;
  name: string;
  stats: ZoneStats | null;
}

export interface AdvancedSettings {
  shadows: number; // 0~100
  midtones: number; // 0~100
  highlights: number; // 0~100
  skinProtect: boolean;
  facePriority: boolean;
  adaptiveSkin: boolean;
}

export const DEFAULT_ADVANCED: AdvancedSettings = {
  shadows: 100,
  midtones: 100,
  highlights: 100,
  skinProtect: true,
  facePriority: true,
  adaptiveSkin: true,
};

export interface BeforeItem {
  id: string;
  file: File;
  url: string;
  name: string;
  width: number;
  height: number;
}

export interface AfterItem {
  id: string;
  beforeId: string;
  name: string; // 원본이름_edit.jpg
  url: string; // 보정 결과 objectURL
  beforeUrl: string; // 비교용 원본 objectURL
  blob: Blob;
  width: number;
  height: number;
}

export type Phase =
  | "idle"
  | "analyzing-ref"
  | "extracting"
  | "processing"
  | "done";

export interface Progress {
  active: boolean;
  phase: Phase;
  label: string;
  value: number; // 0~100
}
