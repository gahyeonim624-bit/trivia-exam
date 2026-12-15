import { useEffect, useRef, useState } from 'react';
import { CATEGORY_LABEL } from '../game/category';
import { MAX_HINTS, MAX_LIVES } from '../game/reducer';
import type { Category } from '../game/types';

export const HOWTO_SKIP_KEY = 'trivia-exam:skip-howto';

interface Props {
  open: boolean;
  category: Category;
  onConfirm: () => void;
  onCancel: () => void;
}

/** 시험 시작 전 간단한 응시 요령 팝업 */
export function HowToDialog({ open, category, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [skip, setSkip] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const confirm = () => {
    if (skip) localStorage.setItem(HOWTO_SKIP_KEY, '1');
    onConfirm();
  };

  return (
    <dialog
      ref={ref}
      className="howto"
      aria-labelledby="howto-title"
      onCancel={(e) => { e.preventDefault(); onCancel(); }}
      onClick={(e) => { if (e.target === ref.current) onCancel(); }}
    >
      <div className="howto-head">
        <h2 id="howto-title">응시 요령</h2>
        <span>{CATEGORY_LABEL[category]} 영역</span>
      </div>
      <div className="howto-body">
        <ol className="howto-steps">
          <li><span className="n">1.</span><span>문제를 읽고 <b>정답을 직접 입력</b>하세요. 띄어쓰기는 상관없어요.</span></li>
          <li><span className="n">2.</span><span>맞힌 문제 수가 <b>점수</b>예요. 쉬운 문제부터 점점 어려워져요.</span></li>
          <li><span className="n">3.</span><span>기회는 <b>{MAX_LIVES}번</b>. 세 번 틀리면 시험이 끝나요.</span></li>
          <li><span className="n">4.</span><span>막히면 <b>초성 힌트</b>(한 시험에 {MAX_HINTS}번), 그래도 모르겠으면 <b>첫 글자</b>까지 무료로 볼 수 있어요.</span></li>
        </ol>
        <label className="howto-skip">
          <input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} />
          다음부터 보지 않기
        </label>
        <button type="button" className="btn btn--ink" onClick={confirm} autoFocus>시험 시작</button>
      </div>
    </dialog>
  );
}
