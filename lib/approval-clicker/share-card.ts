import { toPng } from "html-to-image";

/**
 * DOM 노드 → PNG Blob 변환.
 * 한국어 폰트는 inline style로 명시해야 캡처 시 깨지지 않음 (learnings 참조).
 */
export async function cardToBlob(node: HTMLElement): Promise<Blob> {
  const dataUrl = await toPng(node, {
    quality: 1,
    pixelRatio: 2,
    style: {
      fontFamily: "'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif",
    },
  });
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function downloadCardAsPng(node: HTMLElement, filename = "결재클릭커-회장달성.png"): Promise<void> {
  const blob = await cardToBlob(node);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function copyCardToClipboard(node: HTMLElement): Promise<void> {
  const blob = await cardToBlob(node);
  try {
    await navigator.clipboard.write([
      new ClipboardItem({ "image/png": blob }),
    ]);
  } catch {
    // Safari / 비HTTPS fallback: PNG 다운로드 안내는 호출 측에서 처리
    throw new Error("clipboard-unsupported");
  }
}
