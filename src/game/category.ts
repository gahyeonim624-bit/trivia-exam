import type { Category, Question } from './types';

export const CATEGORIES: Category[] = ['history', 'idiom', 'geo', 'art', 'sports', 'random'];

export const CATEGORY_LABEL: Record<Category, string> = {
  history: '한국사',
  idiom: '사자성어·속담',
  geo: '세계 지리',
  art: '예술·문학',
  sports: '스포츠',
  random: '랜덤',
};

/** 랜덤은 다섯 과목 문제를 모두 섞는다 (덱은 쉬운 문제부터) */
export function questionsFor(category: Category, bank: Question[]): Question[] {
  return category === 'random' ? bank : bank.filter((q) => q.subject === category);
}

/** 지금 열려 있는 과목. 다른 과목을 다시 열려면 여기에 추가하면 된다. */
export const PLAYABLE: Category[] = ['random'];

const KEY = 'trivia-exam:category';
export const loadCategory = (): Category => {
  const v = localStorage.getItem(KEY);
  return PLAYABLE.includes(v as Category) ? (v as Category) : PLAYABLE[0];
};
export const saveCategory = (c: Category) => localStorage.setItem(KEY, c);
