import { describe, expect, it } from 'vitest';
import { MAX_HINTS, gameReducer, initialState, type GameState } from './reducer';
import type { Question, Tier } from './types';

const mk = (code: string, cap: string, tier: Tier): Question => ({ id: code, subject: 'history', tier, q: code, answers: [cap, cap + 'X'] });
const list = [mk('aa', '가나', 1), mk('bb', '다라', 1)];
const start = (): GameState => initialState(list);
const answer = (s: GameState) => s.deck[s.index].answers[0];

describe('gameReducer', () => {
  it('starts with 3 lives, 7 hints, score 0, asking', () => {
    const s = start();
    expect(s).toMatchObject({ score: 0, lives: 3, hintsLeft: 7, hintLevel: 0, phase: 'asking', index: 0 });
  });
  it('correct answer increments score', () => {
    const s = start();
    const n = gameReducer(s, { type: 'submit', input: answer(s) });
    expect(n).toMatchObject({ score: 1, lives: 3, phase: 'correct' });
  });
  it('wrong answer loses a life and remembers the input', () => {
    const n = gameReducer(start(), { type: 'submit', input: '틀림' });
    expect(n).toMatchObject({ score: 0, lives: 2, phase: 'wrong', lastAnswer: '틀림' });
  });
  it('empty input is ignored', () => {
    const s = start();
    expect(gameReducer(s, { type: 'submit', input: '  ' })).toBe(s);
  });
  it('give up counts as wrong', () => {
    expect(gameReducer(start(), { type: 'giveUp' })).toMatchObject({ lives: 2, phase: 'wrong' });
  });
  it('losing the last life ends the game', () => {
    const s = { ...start(), lives: 1 };
    expect(gameReducer(s, { type: 'submit', input: '틀림' })).toMatchObject({ lives: 0, phase: 'over' });
  });
  it('first hint shows choseong (level 1), second shows first letter (level 2), third ignored', () => {
    const h1 = gameReducer(start(), { type: 'hint' });
    expect(h1).toMatchObject({ hintsLeft: MAX_HINTS - 1, hintLevel: 1 });
    const h2 = gameReducer(h1, { type: 'hint' });
    expect(h2).toMatchObject({ hintsLeft: MAX_HINTS - 1, hintLevel: 2 }); // 첫 글자는 무료
    expect(gameReducer(h2, { type: 'hint' })).toBe(h2);
  });
  it('first-letter hint is free even with no hints left', () => {
    const h1 = { ...gameReducer(start(), { type: 'hint' }), hintsLeft: 0 };
    expect(gameReducer(h1, { type: 'hint' })).toMatchObject({ hintsLeft: 0, hintLevel: 2 });
  });
  it('choseong hint needs a hint left', () => {
    const s = { ...start(), hintsLeft: 0 };
    expect(gameReducer(s, { type: 'hint' })).toBe(s);
  });
  it('no hints left means hint is ignored', () => {
    const s = { ...start(), hintsLeft: 0 };
    expect(gameReducer(s, { type: 'hint' })).toBe(s);
  });
  it('submit/hint/giveUp ignored while showing result', () => {
    const c = gameReducer(start(), { type: 'submit', input: '틀림' });
    expect(gameReducer(c, { type: 'submit', input: answer(c) })).toBe(c);
    expect(gameReducer(c, { type: 'giveUp' })).toBe(c);
    expect(gameReducer(c, { type: 'hint' })).toBe(c);
  });
  it('next advances and resets the hint', () => {
    let s = gameReducer(start(), { type: 'hint' });
    s = gameReducer(s, { type: 'submit', input: answer(s) });
    const n = gameReducer(s, { type: 'next' });
    expect(n).toMatchObject({ index: 1, hintLevel: 0, phase: 'asking', hintsLeft: MAX_HINTS - 1, score: 1 });
  });
  it('next is ignored while asking or over', () => {
    const s = start();
    expect(gameReducer(s, { type: 'next' })).toBe(s);
    const o = { ...s, phase: 'over' as const };
    expect(gameReducer(o, { type: 'next' })).toBe(o);
  });
  it('next at end of deck starts a fresh shuffled deck', () => {
    let s = start();
    s = gameReducer(s, { type: 'submit', input: answer(s) });
    s = gameReducer(s, { type: 'next' });
    s = gameReducer(s, { type: 'submit', input: answer(s) });
    s = gameReducer(s, { type: 'next' });
    expect(s.index).toBe(0);
    expect(s.deck).toHaveLength(2);
    expect(s.score).toBe(2);
  });
});

