import type { Question } from './types';

const CHOSEONG = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];

export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\s\-.,'’ʻ`·・‐–—()]/g, '');
}

export function toChoseong(s: string): string {
  return Array.from(s)
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 0xac00 && code <= 0xd7a3) {
        return CHOSEONG[Math.floor((code - 0xac00) / 588)];
      }
      return ch;
    })
    .join('');
}

/** 첫 글자는 그대로, 나머지는 초성으로 (예: 캔버라 → 캔ㅂㄹ) */
export function firstLetterHint(s: string): string {
  const [first, ...rest] = Array.from(s);
  return (first ?? '') + toChoseong(rest.join(''));
}

/** 대표 정답 (초성 힌트·정답 공개에 사용) */
export function mainAnswer(q: Question): string {
  return q.answers[0];
}

// 중성 인덱스: ㅐ1→ㅔ5, ㅒ3→ㅖ7, ㅙ10·ㅚ11→ㅞ15 (발음이 거의 같아 자주 헷갈리는 모음)
const VOWEL_FOLD: Record<number, number> = { 1: 5, 3: 7, 10: 15, 11: 15 };

/** 채점용 비교 키: normalize + 헷갈리는 모음을 하나로 */
export function foldAnswer(s: string): string {
  return Array.from(normalize(s))
    .map((ch) => {
      const code = ch.charCodeAt(0) - 0xac00;
      if (code < 0 || code > 11171) return ch;
      const jung = Math.floor(code / 28) % 21;
      const to = VOWEL_FOLD[jung];
      if (to === undefined) return ch;
      return String.fromCharCode(0xac00 + code + (to - jung) * 28);
    })
    .join('');
}

export function isCorrect(input: string, q: Question): boolean {
  const answer = foldAnswer(input);
  if (!answer) return false;
  return q.answers.some((c) => foldAnswer(c) === answer);
}
