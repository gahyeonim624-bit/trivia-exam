import { describe, expect, it } from 'vitest';
import { buildDeck, reshuffle } from './deck';
import type { Question, Tier } from './types';

const mk = (code: string, tier: Tier): Question => ({ id: code, subject: 'history', tier, q: code, answers: [code] });
const list = [mk('aa', 4), mk('bb', 1), mk('cc', 3), mk('dd', 2), mk('ee', 1), mk('ff', 4)];

describe('buildDeck', () => {
  it('contains every country once, ordered by non-decreasing tier', () => {
    const deck = buildDeck(list);
    expect(deck.map((c) => c.id).sort()).toEqual(list.map((c) => c.id).sort());
    for (let i = 1; i < deck.length; i++) {
      expect(deck[i].tier).toBeGreaterThanOrEqual(deck[i - 1].tier);
    }
  });
  it('does not mutate input', () => {
    const copy = [...list];
    buildDeck(list);
    expect(list).toEqual(copy);
  });
});

describe('reshuffle', () => {
  it('contains every country once', () => {
    expect(reshuffle(list).map((c) => c.id).sort()).toEqual(list.map((c) => c.id).sort());
  });
});
