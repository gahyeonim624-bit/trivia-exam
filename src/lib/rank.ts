/**
 * 점수 내림차순 목록의 공동 등수. 같은 점수는 같은 등수, 다음 등수는 건너뛴다.
 * 예: [30, 25, 25, 20] → [1, 2, 2, 4]
 */
export function tiedRanks(scores: number[]): number[] {
  const ranks: number[] = [];
  scores.forEach((s, i) => {
    ranks.push(i > 0 && s === scores[i - 1] ? ranks[i - 1] : i + 1);
  });
  return ranks;
}
