// 이미지 디코딩/캔버스 유틸 — 해상도·비율을 그대로 유지한다.

export const ACCEPT_JPEG = "image/jpeg";

export function isJpeg(file: File): boolean {
  return (
    file.type === "image/jpeg" ||
    /\.jpe?g$/i.test(file.name)
  );
}

// EXIF Orientation을 픽셀에 반영해 디코딩 (결과는 표시 방향과 일치)
export async function decode(file: File): Promise<ImageBitmap> {
  return createImageBitmap(file, { imageOrientation: "from-image" });
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

// 원본 해상도 그대로 캔버스에 그린다.
export function fullCanvas(bitmap: ImageBitmap): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = makeCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0);
  return { canvas, ctx };
}

// 분석 전용: 통계 계산용으로 축소한 픽셀 데이터 (품질엔 영향 없음)
export function analysisData(bitmap: ImageBitmap, maxDim = 480): ImageData {
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

export function canvasToJpeg(
  canvas: HTMLCanvasElement,
  quality = 0.95
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("JPEG 인코딩 실패"))),
      "image/jpeg",
      quality
    );
  });
}

export function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function editName(name: string): string {
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  return `${base}_edit.jpg`;
}
