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
