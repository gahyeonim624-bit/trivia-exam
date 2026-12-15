import type { Question, Subject } from '../game/types';
import { HISTORY } from './history';
import { IDIOM } from './idiom';
import { GEO } from './geo';
import { ART } from './art';
import { SPORTS } from './sports';

export const SUBJECTS: Subject[] = ['history', 'idiom', 'geo', 'art', 'sports'];

export const QUESTIONS: Question[] = [...HISTORY, ...IDIOM, ...GEO, ...ART, ...SPORTS];
