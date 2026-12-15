import glyphs from 'virtual:glyphs';

/** 화면에서 쓰는 글꼴과 굵기 (index.html 의 Google Fonts 링크와 맞출 것) */
export const SERIF_BLACK = '900 16px "Noto Serif KR"';
export const SERIF_BOLD = '700 16px "Noto Serif KR"';
export const PEN = '400 16px "Nanum Pen Script"';
const FACES = [SERIF_BLACK, SERIF_BOLD, '400 16px "Noto Serif KR"', '400 16px "Noto Sans KR"', '700 16px "Noto Sans KR"', PEN];

async function withTimeout(p: Promise<unknown>, ms: number): Promise<void> {
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, ms));
  await Promise.race([p.then(() => undefined, () => undefined), timeout]);
}

/**
 * 화면 글자(문제 은행 제외)의 웹폰트 조각을 미리 받는다.
 * 느린 네트워크에서 화면이 오래 비지 않도록 timeoutMs 가 지나면 그냥 진행한다.
 */
export async function preloadFonts(timeoutMs = 3000): Promise<void> {
  if (!('fonts' in document)) return;
  await withTimeout(Promise.all(FACES.map((f) => document.fonts.load(f, glyphs))), timeoutMs);
}

/** 곧 보여줄 문제·정답 글자의 웹폰트 조각을 미리 받는다 */
export async function preloadText(parts: [face: string, text: string][], timeoutMs = 1500): Promise<void> {
  if (!('fonts' in document)) return;
  await withTimeout(Promise.all(parts.map(([f, t]) => document.fonts.load(f, t))), timeoutMs);
}
