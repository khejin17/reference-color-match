import JSZip from "jszip";

export async function makeZip(
  items: { name: string; blob: Blob }[]
): Promise<Blob> {
  const zip = new JSZip();
  const used = new Set<string>();
  for (const it of items) {
    // 파일명 중복 방지
    let name = it.name;
    let i = 2;
    while (used.has(name)) {
      const dot = it.name.lastIndexOf(".");
      name =
        dot > 0
          ? `${it.name.slice(0, dot)}(${i})${it.name.slice(dot)}`
          : `${it.name}(${i})`;
      i++;
    }
    used.add(name);
    zip.file(name, it.blob);
  }
  return zip.generateAsync({ type: "blob" });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
