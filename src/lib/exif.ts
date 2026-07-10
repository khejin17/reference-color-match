// 원본 JPG의 EXIF 메타데이터를 보정 결과 JPG로 복사한다.
// (촬영 정보·날짜·GPS 등 유지. 단, Orientation은 픽셀에 이미 반영했으므로 1로 정규화.)
import piexif from "piexifjs";

function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result as string);
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(blob);
  });
}

function dataURLToBlob(dataURL: string): Blob {
  const [head, b64] = dataURL.split(",");
  const mime = head.match(/:(.*?);/)?.[1] || "image/jpeg";
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

export async function preserveExif(
  originalFile: File,
  outputBlob: Blob
): Promise<Blob> {
  try {
    const origURL = await blobToDataURL(originalFile);
    const outURL = await blobToDataURL(outputBlob);

    const exifObj = piexif.load(origURL);
    // 픽셀을 표시 방향으로 이미 구웠으니 회전 태그는 1(정방향)로.
    if (exifObj["0th"]) {
      exifObj["0th"][piexif.ImageIFD.Orientation] = 1;
    }
    const exifStr = piexif.dump(exifObj);
    const merged = piexif.insert(exifStr, outURL);
    return dataURLToBlob(merged);
  } catch {
    // EXIF가 없거나 파싱 실패 시 원본 결과 그대로 반환
    return outputBlob;
  }
}
