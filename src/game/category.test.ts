import { describe, expect, it, vi } from 'vitest';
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

describe('플레이 가능한 과목', () => {
  it('지금은 랜덤만 연다', async () => {
    const { PLAYABLE } = await import('./category');
    expect(PLAYABLE).toEqual(['random']);
  });
  it('예전에 고른 과목이 저장돼 있어도 랜덤으로 시작한다', async () => {
    const { loadCategory } = await import('./category');
    const store: Record<string, string> = { 'trivia-exam:category': 'history' };
    vi.stubGlobal('localStorage', { getItem: (k: string) => store[k] ?? null, setItem: () => {} });
    expect(loadCategory()).toBe('random');
    vi.unstubAllGlobals();
  });
});
