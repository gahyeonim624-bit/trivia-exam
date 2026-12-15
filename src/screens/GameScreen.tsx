import { useEffect, useReducer, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { QUESTIONS } from '../data';
import { CATEGORY_LABEL, questionsFor } from '../game/category';
import { MAX_LIVES, gameReducer, initialState } from '../game/reducer';
import { firstLetterHint, mainAnswer, toChoseong } from '../game/text';
import type { Category, Question, Tier } from '../game/types';
import { PEN, SERIF_BLACK, SERIF_BOLD, preloadText } from '../fonts';
import { Chances, PenMark } from './Marks';

const TIER_LABEL: Record<Tier, string> = { 1: '쉬움', 2: '보통', 3: '어려움', 4: '매우 어려움' };
const CORRECT_DELAY = 800;
const WRONG_DELAY = 1700;

/** 문제·정답 글자의 웹폰트 조각을 미리 받는다 (문제 은행은 첫 화면 미리 받기에서 빠져 있음) */
const preloadQuestion = (q: Question | undefined) =>
  q ? preloadText([[SERIF_BOLD, q.q], [PEN, `정답은 ${mainAnswer(q)}`], [SERIF_BLACK, mainAnswer(q)]]) : Promise.resolve();

export function GameScreen({ category, onOver }: { category: Category; onOver: (score: number) => void }) {
  const [state, dispatch] = useReducer(gameReducer, category, (c) => initialState(questionsFor(c, QUESTIONS)));
  const [input, setInput] = useState('');
  const [ready, setReady] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const q = state.deck[state.index];

  // 첫 문제는 글꼴을 받은 뒤에 보여주고, 다음 문제는 지금 풀고 있는 동안 미리 받아 둔다
  useEffect(() => {
    let alive = true;
    preloadQuestion(state.deck[0]).then(() => { if (alive) setReady(true); });
    return () => { alive = false; };
  }, [state.deck]);
  useEffect(() => { void preloadQuestion(state.deck[state.index + 1]); }, [state.deck, state.index]);

  useEffect(() => {
    if (state.phase === 'correct' || state.phase === 'wrong') {
      const t = setTimeout(() => {
        setInput('');
        dispatch({ type: 'next' });
      }, state.phase === 'correct' ? CORRECT_DELAY : WRONG_DELAY);
      return () => clearTimeout(t);
    }
    if (state.phase === 'over') {
      const t = setTimeout(() => onOver(state.score), WRONG_DELAY);
      return () => clearTimeout(t);
    }
    if (ready) inputRef.current?.focus();
  }, [state.phase, state.index, state.score, onOver, ready]);

  const submit = () => dispatch({ type: 'submit', input });
  const onFormSubmit = (e: FormEvent) => { e.preventDefault(); submit(); };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return; // 한글 조합 중 Enter는 무시
    e.preventDefault();
    submit();
  };

  const asking = state.phase === 'asking';
  const misses = MAX_LIVES - state.lives;
  const number = state.score + misses + (asking ? 1 : 0);
  const answer = mainAnswer(q);
  const hint = state.hintLevel === 2 ? firstLetterHint(answer) : toChoseong(answer);
  const subject = CATEGORY_LABEL[q.subject];

  return (
    <main className="screen">
      <div className="q-head">
        <div className="meta">
          <span className="subject">{category === 'random' ? `랜덤 · ${subject}` : subject} 영역 · STAGE {q.tier} {TIER_LABEL[q.tier]}</span>
          <span className="qno">문 {number}.</span>
        </div>
        <div className="score">
          <span>득점</span>
          <span className="pen">{state.score}점</span>
        </div>
      </div>
      <Chances lives={state.lives} max={MAX_LIVES} />

      <section className={ready ? 'question' : 'question is-loading'} aria-live="polite" aria-busy={!ready}>
        <p>{q.q}</p>
      </section>

      <div className="tiles" aria-live="polite">
        {state.hintLevel > 0 && asking && (
          <>
            <span className="sr-only">{state.hintLevel === 2 ? '첫 글자 힌트' : '초성 힌트'} {hint}</span>
            {Array.from(hint).map((ch, i) =>
              ch === ' '
                ? <span key={i} className="tile tile--gap" aria-hidden="true" />
                : <span key={`${state.hintLevel}-${i}`} className={state.hintLevel === 2 && i === 0 ? 'tile tile--open' : 'tile'} aria-hidden="true" style={{ animationDelay: state.hintLevel === 2 ? '0ms' : `${i * 70}ms` }}>{ch}</span>,
            )}
          </>
        )}
      </div>

      <form onSubmit={onFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="answer-line">
          <label htmlFor="answer">답</label>
          <input
            id="answer"
            ref={inputRef}
            className="field"
            value={input}
            readOnly={!asking}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={asking ? '정답 입력 (띄어쓰기 상관없음)' : ''}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
          />
          {state.phase === 'correct' && <PenMark ok />}
          {(state.phase === 'wrong' || state.phase === 'over') && <PenMark ok={false} />}
        </div>
        <div className="verdict" role="status">
          {state.phase === 'correct' && `정답! ${answer}`}
          {state.phase === 'wrong' && `땡! 정답은 ${answer}`}
          {state.phase === 'over' && `시험 종료 · 정답은 ${answer}`}
        </div>
        <div className="push-bottom" style={{ marginTop: 0 }}>
          <button type="submit" className="btn btn--ink" disabled={!asking || !input.trim()}>답안 제출</button>
        </div>
      </form>

      <div className="row" style={{ marginTop: 'auto' }}>
        <button
          type="button"
          className="btn btn--outline"
          disabled={!asking || state.hintLevel >= 2 || (state.hintLevel === 0 && state.hintsLeft <= 0)}
          onClick={() => { dispatch({ type: 'hint' }); inputRef.current?.focus(); }}
        >
          {state.hintLevel === 1 ? '첫 글자 보기 (무료)' : `${state.hintLevel === 0 ? '초성 힌트' : '힌트'} ${state.hintsLeft}개 남음`}
        </button>
        <button type="button" className="btn btn--ghost" disabled={!asking} onClick={() => dispatch({ type: 'giveUp' })}>
          모르겠어요
        </button>
      </div>
    </main>
  );
}
