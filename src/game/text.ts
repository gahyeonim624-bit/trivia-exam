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

export function isCorrect(input: string, q: Question): boolean {
  const answer = normalize(input);
  if (!answer) return false;
  return q.answers.some((c) => normalize(c) === answer);
}
