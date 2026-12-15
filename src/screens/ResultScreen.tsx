import { useEffect, useRef, useState } from 'react';
import { CATEGORY_LABEL } from '../game/category';
import type { Category } from '../game/types';
import { submitScore, type SubmitResult } from '../lib/ranking';
import { ScoreCircle } from './Marks';
import { RankingList } from './RankingList';

interface Props {
  nickname: string;
  category: Category;
  score: number;
  onRestart: () => void;
  onHome: () => void;
}

type Status = { kind: 'saving' } | ({ kind: 'saved' } & SubmitResult) | { kind: 'failed' };

export function ResultScreen({ nickname, category, score, onRestart, onHome }: Props) {
  const [status, setStatus] = useState<Status>({ kind: 'saving' });
  const [reloadKey, setReloadKey] = useState(0);
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return; // StrictMode 이중 실행 방지
    sent.current = true;
    submitScore(nickname, score, category).then((r) => {
      setStatus(r ? { kind: 'saved', ...r } : { kind: 'failed' });
      setReloadKey((k) => k + 1);
    });
  }, [nickname, score, category]);

  return (
    <main className="screen screen--list">
      <div className="result-head">
        <span className="title">성적표</span>
        <span className="cat">{CATEGORY_LABEL[category]} 영역 · 응시자 {nickname}</span>
        <ScoreCircle score={score} />
        <span className="result-rank" role="status">
          {status.kind === 'saving' && '성적을 등록하는 중…'}
          {status.kind === 'saved' && status.improved && <>새 최고 기록! 이 영역 <b>{status.rank}등</b>이에요</>}
          {status.kind === 'saved' && !status.improved && <>최고 기록 <b>{status.best}점</b> · 이 영역 <b>{status.rank}등</b>이에요</>}
          {status.kind === 'failed' && '성적 등록에 실패했어요'}
        </span>
      </div>
      <h2 className="rank-title">성적 순위 <small>{CATEGORY_LABEL[category]}</small></h2>
      {status.kind === 'saving'
        ? <p className="rank-msg">순위를 불러오는 중…</p>
        : <RankingList category={category} reloadKey={reloadKey} highlightName={nickname} />}
      <div className="push-bottom">
        <button type="button" className="btn btn--ink" onClick={onRestart}>다시 응시</button>
        <button type="button" className="btn btn--ghost" onClick={onHome}>처음으로</button>
      </div>
    </main>
  );
}
