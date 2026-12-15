import { CATEGORY_LABEL, PLAYABLE } from '../game/category';
import type { Category } from '../game/types';

/** 랭킹 카테고리 전환 (3×2) */
export function CategoryTabs({ value, onChange }: { value: Category; onChange: (c: Category) => void }) {
  if (PLAYABLE.length < 2) return null;
  return (
    <div className="tabs" role="radiogroup" aria-label="랭킹 과목">
      {PLAYABLE.map((c) => (
        <button key={c} type="button" role="radio" aria-checked={value === c} className="tab" onClick={() => onChange(c)}>
          {CATEGORY_LABEL[c]}
        </button>
      ))}
    </div>
  );
}
