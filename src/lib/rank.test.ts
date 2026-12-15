import { describe, expect, it } from 'vitest';
import { tiedRanks } from './rank';

describe('tiedRanks', () => {
  it('gives equal scores the same rank and skips the following ranks', () => {
    expect(tiedRanks([30, 25, 25, 20])).toEqual([1, 2, 2, 4]);
    expect(tiedRanks([10, 10, 10])).toEqual([1, 1, 1]);
    expect(tiedRanks([5, 4, 3])).toEqual([1, 2, 3]);
    expect(tiedRanks([])).toEqual([]);
  });
});
