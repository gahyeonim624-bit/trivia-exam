import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Category } from '../game/types';

export interface ScoreRow {
  id: number;
  nickname: string;
  score: number;
  created_at: string;
}

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

const client: SupabaseClient | null = url && key ? createClient(url, key) : null;

export const rankingEnabled = client !== null;

const TOKEN_KEY = 'trivia-exam:player-token';

/** 이 브라우저의 비밀 토큰. 닉네임의 주인을 확인하는 데 쓴다. */
export function getPlayerToken(): string {
  let t = localStorage.getItem(TOKEN_KEY);
  if (!t) {
    t = crypto.randomUUID();
    localStorage.setItem(TOKEN_KEY, t);
  }
  return t;
}

export type ClaimResult = 'ok' | 'taken' | 'invalid' | 'error';

/** 닉네임을 이 브라우저 것으로 등록하거나, 이미 내 것인지 확인한다. */
export async function claimNickname(nickname: string): Promise<ClaimResult> {
  if (!client) return 'error';
  try {
    const { data, error } = await client.rpc('trivia_claim_nickname', {
      p_nickname: nickname.trim(),
      p_token: getPlayerToken(),
    });
    if (error) return 'error';
    return data === 'ok' || data === 'taken' || data === 'invalid' ? data : 'error';
  } catch {
    return 'error';
  }
}

export interface SubmitResult {
  /** 이 닉네임의 최고 기록 */
  best: number;
  /** 최고 기록 기준 순위 (같은 점수는 공동 등수) */
  rank: number;
  /** 이번 판으로 최고 기록이 갱신되었는지 */
  improved: boolean;
}

/** 점수를 등록한다. 카테고리·닉네임마다 최고 기록 하나만 남는다. 실패 시 null. */
export async function submitScore(nickname: string, score: number, category: Category): Promise<SubmitResult | null> {
  if (!client) return null;
  try {
    const { data, error } = await client
      .rpc('trivia_submit_score', { p_nickname: nickname.trim(), p_token: getPlayerToken(), p_score: score, p_category: category })
      .single<{ best: number; rank: number; improved: boolean }>();
    if (error || !data) return null;
    return { best: data.best, rank: Number(data.rank), improved: data.improved };
  } catch {
    return null;
  }
}

/** 상위 기록 조회. 점수 내림차순, 같으면 먼저 기록한 사람이 위. 실패 시 null. */
export async function fetchTop(category: Category, limit = 50): Promise<ScoreRow[] | null> {
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('trivia_scores')
      .select('id, nickname, score, created_at')
      .eq('category', category)
      .order('score', { ascending: false })
      .order('created_at', { ascending: true })
      .limit(limit);
    if (error) return null;
    return data as ScoreRow[];
  } catch {
    return null;
  }
}
