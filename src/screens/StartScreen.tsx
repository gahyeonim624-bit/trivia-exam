import { useState, type FormEvent } from 'react';
import { CATEGORIES, CATEGORY_LABEL, loadCategory, saveCategory } from '../game/category';
import type { Category } from '../game/types';
import { claimNickname } from '../lib/ranking';
import { HOWTO_SKIP_KEY, HowToDialog } from './HowToDialog';

export const NICK_KEY = 'trivia-exam:nickname';
const NUMS = ['①', '②', '③', '④', '⑤', '⑥'];

export function validateNickname(raw: string): string | null {
  const n = raw.trim();
  if (n.length < 2 || n.length > 12) return '닉네임은 2~12자로 입력해 주세요';
  return null;
}

interface Props {
  onStart: (nickname: string, category: Category) => void;
  onRanking: (category: Category) => void;
}

export function StartScreen({ onStart, onRanking }: Props) {
  const [nickname, setNickname] = useState(() => localStorage.getItem(NICK_KEY) ?? '');
  const [category, setCategory] = useState<Category>(loadCategory);
  const [error, setError] = useState('');
  const [howto, setHowto] = useState(false);
  const [checking, setChecking] = useState(false);

  const pick = (c: Category) => { setCategory(c); saveCategory(c); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (checking) return;
    const err = validateNickname(nickname);
    if (err) { setError(err); return; }
    setChecking(true);
    const claim = await claimNickname(nickname);
    setChecking(false);
    if (claim === 'taken') { setError('이미 다른 사람이 쓰고 있는 닉네임이에요'); return; }
    if (claim === 'invalid') { setError('쓸 수 없는 닉네임이에요'); return; }
    // 'error'(서버 연결 실패)면 시험은 볼 수 있게 둔다. 랭킹 등록은 결과 화면에서 실패로 표시된다.
    localStorage.setItem(NICK_KEY, nickname.trim());
    if (localStorage.getItem(HOWTO_SKIP_KEY)) onStart(nickname.trim(), category);
    else setHowto(true);
  };

  return (
    <main className="screen">
      <header className="exam-head">
        <span className="serif" style={{ fontSize: 13, letterSpacing: '0.2em' }}>제 1 회</span>
        <h1>상식 모의고사</h1>
        <span className="sub">세 번 틀리면 시험 종료 · 초성 힌트 7회</span>
      </header>

      <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18, flex: 1 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="section-title" id="subject-label">선택 과목 <small>(하나만 표기)</small></span>
          <div className="omr-list" role="radiogroup" aria-labelledby="subject-label">
            {CATEGORIES.map((c, i) => (
              <button key={c} type="button" role="radio" aria-checked={category === c} className="omr" onClick={() => pick(c)}>
                <span className="no">{NUMS[i]}</span>
                <span className="bubble" aria-hidden="true" />
                <span className="name">{CATEGORY_LABEL[c]}</span>
                {c === 'random' && <span className="desc">전 과목 섞어서</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="push-bottom">
          <div className="name-box">
            <label htmlFor="nickname">성 명</label>
            <input
              id="nickname"
              value={nickname}
              maxLength={12}
              autoComplete="nickname"
              placeholder="닉네임 2~12자"
              onChange={(e) => { setNickname(e.target.value); setError(''); }}
            />
          </div>
          <span className="error" role="alert">{error}</span>
          <button type="submit" className="btn btn--ink" disabled={checking}>{checking ? '닉네임 확인 중…' : '시험 시작'}</button>
          <button type="button" className="btn btn--link" onClick={() => onRanking(category)}>성적 순위 보기</button>
        </div>
      </form>
      <HowToDialog open={howto} category={category} onConfirm={() => onStart(nickname.trim(), category)} onCancel={() => setHowto(false)} />
    </main>
  );
}
