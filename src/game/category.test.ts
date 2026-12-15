import { describe, expect, it } from 'vitest';
import { CATEGORIES, CATEGORY_LABEL, questionsFor } from './category';
import type { Question } from './types';

const q = (id: string, subject: Question['subject']): Question => ({ id, subject, tier: 1, q: id, answers: ['가'] });
const bank = [q('h1', 'history'), q('h2', 'history'), q('i1', 'idiom'), q('g1', 'geo'), q('a1', 'art'), q('s1', 'sports')];

describe('categories', () => {
  it('offers 5 subjects plus random, labelled in korean', () => {
    expect(CATEGORIES).toEqual(['history', 'idiom', 'geo', 'art', 'sports', 'random']);
    expect(CATEGORY_LABEL.idiom).toBe('사자성어·속담');
    expect(CATEGORY_LABEL.random).toBe('랜덤');
  });
  it('a subject category gets only its own questions', () => {
    expect(questionsFor('history', bank).map((x) => x.id)).toEqual(['h1', 'h2']);
  });
  it('random gets every subject', () => {
    expect(questionsFor('random', bank)).toHaveLength(bank.length);
  });
});
