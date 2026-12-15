import type { Tier } from './types';

function shuffle<T>(items: T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 등급 1 → 4 순서, 등급 안에서는 무작위 */
export function buildDeck<T extends { tier: Tier }>(items: T[], rand: () => number = Math.random): T[] {
  return ([1, 2, 3, 4] as const).flatMap((tier) =>
    shuffle(items.filter((c) => c.tier === tier), rand),
  );
}

/** 한 바퀴 다 돈 뒤에는 난이도 구분 없이 섞는다 */
export function reshuffle<T>(items: T[], rand: () => number = Math.random): T[] {
  return shuffle(items, rand);
}
