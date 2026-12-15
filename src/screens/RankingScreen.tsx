import { useState } from 'react';
import type { Category } from '../game/types';
import { CategoryTabs } from './CategoryTabs';
import { RankingList } from './RankingList';

export function RankingScreen({ initialCategory, onBack }: { initialCategory: Category; onBack: () => void }) {
  const [category, setCategory] = useState<Category>(initialCategory);
  return (
    <main className="screen screen--list">
      <h1 className="rank-title">성적 순위</h1>
      <CategoryTabs value={category} onChange={setCategory} />
      <RankingList category={category} />
      <div className="push-bottom">
        <button type="button" className="btn btn--ink" onClick={onBack}>돌아가기</button>
      </div>
    </main>
  );
}
