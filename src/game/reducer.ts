import { buildDeck, reshuffle } from './deck';
import { isCorrect } from './text';
import type { Question } from './types';

export const MAX_LIVES = 3;
export const MAX_HINTS = 7;

export interface GameState {
  deck: Question[];
  index: number;
  score: number;
  lives: number;
  hintsLeft: number;
  /** 0: 힌트 없음, 1: 초성, 2: 첫 글자 + 초성 */
  hintLevel: 0 | 1 | 2;
  phase: 'asking' | 'correct' | 'wrong' | 'over';
  lastAnswer?: string;
}

export type Action =
  | { type: 'submit'; input: string }
  | { type: 'giveUp' }
  | { type: 'hint' }
  | { type: 'next' };

export function initialState(questions: Question[], rand?: () => number): GameState {
  return {
    deck: buildDeck(questions, rand),
    index: 0,
    score: 0,
    lives: MAX_LIVES,
    hintsLeft: MAX_HINTS,
    hintLevel: 0,
    phase: 'asking',
  };
}

function miss(s: GameState, input: string): GameState {
  const lives = s.lives - 1;
  return { ...s, lives, lastAnswer: input, phase: lives <= 0 ? 'over' : 'wrong' };
}

export function gameReducer(s: GameState, a: Action): GameState {
  switch (a.type) {
    case 'submit': {
      if (s.phase !== 'asking' || !a.input.trim()) return s;
      if (isCorrect(a.input, s.deck[s.index])) {
        return { ...s, score: s.score + 1, lastAnswer: a.input, phase: 'correct' };
      }
      return miss(s, a.input);
    }
    case 'giveUp':
      return s.phase === 'asking' ? miss(s, '') : s;
    case 'hint':
      if (s.phase !== 'asking' || s.hintLevel >= 2) return s;
      // 첫 글자 힌트(초성 다음 단계)는 무료
      if (s.hintLevel === 1) return { ...s, hintLevel: 2 };
      if (s.hintsLeft <= 0) return s;
      return { ...s, hintsLeft: s.hintsLeft - 1, hintLevel: 1 };
    case 'next': {
      if (s.phase !== 'correct' && s.phase !== 'wrong') return s;
      const base = { ...s, hintLevel: 0 as const, phase: 'asking' as const, lastAnswer: undefined };
      if (s.index + 1 >= s.deck.length) {
        return { ...base, deck: reshuffle(s.deck), index: 0 };
      }
      return { ...base, index: s.index + 1 };
    }
  }
}
