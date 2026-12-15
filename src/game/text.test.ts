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

describe('헷갈리는 모음 (ㅐ/ㅔ 등)', () => {
  const q = { id: 'art-011', subject: 'art' as const, tier: 1 as const, q: '', answers: ['생텍쥐페리'] };
  it('ㅐ/ㅔ, ㅒ/ㅖ, ㅙ/ㅚ/ㅞ 를 같은 글자로 본다', () => {
    expect(isCorrect('생택쥐페리', q)).toBe(true);
    expect(isCorrect('셍텍쥐패리', q)).toBe(true);
    expect(isCorrect('생텍쥐피리', q)).toBe(false);
    const q2 = { ...q, answers: ['외골수'] };
    expect(isCorrect('왜골수', q2)).toBe(true);
    expect(isCorrect('웨골수', q2)).toBe(true);
    const q3 = { ...q, answers: ['예술'] };
    expect(isCorrect('얘술', q3)).toBe(true);
  });
  it('받침은 그대로 유지한다', () => {
    const q4 = { ...q, answers: ['백제'] };
    expect(isCorrect('벡재', q4)).toBe(true);
    expect(isCorrect('배제', q4)).toBe(false);
  });
});
