export type Tier = 1 | 2 | 3 | 4;

/** 실제 문제가 있는 과목 */
export type Subject = 'history' | 'idiom' | 'geo' | 'art' | 'sports';
/** 시작 화면에서 고르는 카테고리 (random = 전 과목 섞기) — 랭킹도 이 단위로 따로 */
export type Category = Subject | 'random';

export interface Question {
  /** 예: 'history-001' */
  id: string;
  subject: Subject;
  /** 1 쉬움 → 4 아주 어려움 */
  tier: Tier;
  /** 문제 문장 */
  q: string;
  /** 정답으로 인정하는 표기들. 첫 번째 = 대표 정답(한글, 초성 힌트·정답 공개에 사용) */
  answers: string[];
}
