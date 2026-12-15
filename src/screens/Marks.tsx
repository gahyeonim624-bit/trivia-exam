/** 빨간 펜 채점 표시 (정답 동그라미 / 오답 빗금) */
export function PenMark({ ok }: { ok: boolean }) {
  return (
    <div className="mark" aria-hidden="true">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none">
        {ok ? (
          <path pathLength={1} d="M14 8 C40 -2 86 2 95 16 C102 30 70 40 44 38 C14 36 -2 26 6 14 C10 8 20 5 30 5" fill="none" stroke="#d2332b" strokeWidth="2.2" strokeLinecap="round" />
        ) : (
          <path pathLength={1} d="M8 34 L92 6" fill="none" stroke="#d2332b" strokeWidth="3" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}

/** 결과 화면의 큰 점수 동그라미 */
export function ScoreCircle({ score }: { score: number }) {
  return (
    <div className="big-score">
      <svg viewBox="0 0 170 110" aria-hidden="true">
        <path d="M30 22 C70 2 150 8 162 44 C172 82 110 106 70 102 C28 98 2 76 10 48 C14 32 30 22 52 16" fill="none" stroke="#d2332b" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="pen">{score}점</span>
    </div>
  );
}

/** 남은 기회: ○ 남은 것, ✕ 쓴 것 */
export function Chances({ lives, max }: { lives: number; max: number }) {
  return (
    <div className="chances">
      <span>남은 기회</span>
      <span className="marks" aria-label={`${max}번 중 ${lives}번 남음`}>
        {Array.from({ length: max }, (_, i) => (i < lives ? <span key={i}>○</span> : <span key={i} className="used">✕</span>))}
      </span>
    </div>
  );
}
