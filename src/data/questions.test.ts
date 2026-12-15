import { describe, expect, it } from 'vitest';
import { QUESTIONS, SUBJECTS } from './index';
import { normalize } from '../game/text';

const HANGUL = /[가-힣]/;

describe.each(SUBJECTS)('questions: %s', (subject) => {
  const list = QUESTIONS.filter((q) => q.subject === subject);

  it('has 80 questions, 20 per tier', () => {
    expect(list.length).toBe(80);
    for (const t of [1, 2, 3, 4]) expect(list.filter((q) => q.tier === t).length, `tier ${t}`).toBe(20);
  });
  it('uses ids like <subject>-001 in order', () => {
    list.forEach((q, i) => expect(q.id).toBe(`${subject}-${String(i + 1).padStart(3, '0')}`));
  });
  it('has a korean main answer usable for choseong hints', () => {
    list.forEach((q) => {
      expect(q.answers.length, q.id).toBeGreaterThan(0);
      expect(q.answers[0], q.id).toMatch(HANGUL);
      expect(q.answers[0], q.id).not.toMatch(/\d/);
      expect(Array.from(q.answers[0]).length, q.id).toBeLessThanOrEqual(12);
      q.answers.forEach((a) => expect(normalize(a), q.id).not.toBe(''));
    });
  });
  it('never prints the answer inside the question', () => {
    list.forEach((q) => expect(normalize(q.q).includes(normalize(q.answers[0])), `${q.id}: ${q.q}`).toBe(false));
  });
});

describe('question bank', () => {
  it('has unique ids and no duplicate questions', () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    expect(new Set(QUESTIONS.map((q) => normalize(q.q))).size).toBe(QUESTIONS.length);
  });
});

describe('모음 완화 후 충돌 없음', () => {
  it('ㅐ/ㅔ 등을 같게 봐도 서로 다른 문제의 정답이 겹치지 않는다', async () => {
    const { foldAnswer } = await import('../game/text');
    // 모음 완화 때문에 새로 생긴 충돌만 본다 (원래부터 같은 표기 '태조' 등은 제외)
    const seen = new Map<string, { id: string; norm: string }[]>();
    const clashes: string[] = [];
    for (const q of QUESTIONS) {
      for (const a of q.answers) {
        const k = foldAnswer(a);
        const norm = normalize(a);
        const list = seen.get(k) ?? [];
        for (const o of list) {
          if (o.id !== q.id && o.norm !== norm) clashes.push(`${o.id}(${o.norm}) ↔ ${q.id}(${norm})`);
        }
        list.push({ id: q.id, norm });
        seen.set(k, list);
      }
    }
    expect(clashes).toEqual([]);
  });
});
