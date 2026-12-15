import { useCallback, useState } from 'react';
import { loadCategory } from './game/category';
import type { Category } from './game/types';
import { GameScreen } from './screens/GameScreen';
import { RankingScreen } from './screens/RankingScreen';
import { ResultScreen } from './screens/ResultScreen';
import { StartScreen } from './screens/StartScreen';

type View =
  | { name: 'start' }
  | { name: 'ranking'; category: Category }
  | { name: 'game'; round: number }
  | { name: 'result'; score: number; round: number };

export default function App() {
  const [view, setView] = useState<View>({ name: 'start' });
  const [nickname, setNickname] = useState('');
  const [category, setCategory] = useState<Category>(loadCategory);
  const [round, setRound] = useState(0);

  const startGame = useCallback(() => {
    const next = round + 1;
    setRound(next);
    setView({ name: 'game', round: next });
  }, [round]);

  const onOver = useCallback((score: number) => {
    setView({ name: 'result', score, round });
  }, [round]);

  return (
    <div className="app">
      {view.name === 'start' && (
        <StartScreen
          onStart={(n, c) => { setNickname(n); setCategory(c); startGame(); }}
          onRanking={(c) => setView({ name: 'ranking', category: c })}
        />
      )}
      {view.name === 'ranking' && <RankingScreen initialCategory={view.category} onBack={() => setView({ name: 'start' })} />}
      {view.name === 'game' && <GameScreen key={view.round} category={category} onOver={onOver} />}
      {view.name === 'result' && (
        <ResultScreen
          key={view.round}
          nickname={nickname}
          category={category}
          score={view.score}
          onRestart={startGame}
          onHome={() => setView({ name: 'start' })}
        />
      )}
    </div>
  );
}
