import { describe, expect, it } from 'vitest';
import { firstLetterHint, isCorrect, normalize, toChoseong } from './text';
import type { Question } from './types';

describe('normalize', () => {
  it('removes accents, spaces, punctuation and lowercases', () => {
    expect(normalize(' São Tomé ')).toBe('saotome');
    expect(normalize('Port-au-Prince')).toBe('portauprince');
    expect(normalize('부에노스 아이레스')).toBe('부에노스아이레스');
    expect(normalize("N'Djamena")).toBe('ndjamena');
    expect(normalize('Washington, D.C.')).toBe('washingtondc');
    expect(normalize('Nukuʻalofa')).toBe('nukualofa');
    expect(normalize('바티칸·시티')).toBe('바티칸시티');
  });
});

describe('toChoseong', () => {
  it('converts hangul syllables to initial consonants, keeping spaces', () => {
    expect(toChoseong('서울')).toBe('ㅅㅇ');
    expect(toChoseong('부에노스 아이레스')).toBe('ㅂㅇㄴㅅ ㅇㅇㄹㅅ');
    expect(toChoseong('까라까스')).toBe('ㄲㄹㄲㅅ');
  });
});

describe('firstLetterHint', () => {
  it('reveals the first syllable and keeps the rest as choseong', () => {
    expect(firstLetterHint('캔버라')).toBe('캔ㅂㄹ');
    expect(firstLetterHint('부에노스 아이레스')).toBe('부ㅇㄴㅅ ㅇㅇㄹㅅ');
    expect(firstLetterHint('빈')).toBe('빈');
  });
});

describe('isCorrect', () => {
  const q: Question = { id: 'history-001', subject: 'history', tier: 1, q: '거북선?', answers: ['이순신', '충무공', 'Yi Sun-sin'] };
  it('accepts any listed variant, ignoring case/spaces/punctuation', () => {
    for (const a of ['이순신', ' 이 순 신 ', '충무공', 'yi sunsin', 'YI SUN-SIN']) expect(isCorrect(a, q), a).toBe(true);
  });
  it('rejects empty and wrong answers', () => {
    for (const a of ['', '   ', '이순', '세종대왕']) expect(isCorrect(a, q), a).toBe(false);
  });
});
