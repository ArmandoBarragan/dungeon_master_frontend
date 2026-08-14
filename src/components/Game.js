import React, { useState } from 'react';
import StatsPanel from './StatsPanel';
import CombatBox from './CombatBox';
import ActionBox from './ActionBox';
import DiceCarousel from './DiceCarousel';
import ThrowResult from './ThrowResult';
import ThrowHistory from './ThrowHistory';
import './components.css';

export default function Game({ game, onBack }) {
  const [sceneType] = useState('combat');
  const [enemies] = useState(['Goblin', 'Orc', 'Skeleton']);
  const [actions] = useState(['Attack', 'Cast Spell', 'Use Item']);
  const [selectedAction, setSelectedAction] = useState(null);
  const [instruction, setInstruction] = useState('');

  const [lastThrow, setLastThrow] = useState(null);
  const [history, setHistory] = useState([]);

  function handleActionClick(action) {
    setSelectedAction(action);
    setInstruction(`Select a target for ${action}`);
  }

  function handleRoll({ sides, count, modifier = 0 }) {
    const rolls = [];
    for (let i = 0; i < count; i++) rolls.push(1 + Math.floor(Math.random() * sides));
    const total = rolls.reduce((a, b) => a + b, 0) + modifier;
    const result = { sides, count, rolls, modifier, total, time: Date.now() };
    setLastThrow(result);
    setHistory([result, ...history]);
  }

  return (
    <div className="game-screen">
      <header className="game-header">
        <button className="back-link" onClick={onBack}>Back</button>
        <h2>{game.character} — {game.quest}</h2>
      </header>
      <div className="game-body">
        <aside className="left-side">
          <div className="character-card">
            <div className="character-image">{game.character[0]}</div>
            <StatsPanel />
          </div>
        </aside>

        <main className="center">
          <CombatBox sceneType={sceneType} dialogueHistory={["Hello stranger."]} enemies={enemies} />
          <ActionBox actions={actions} onActionClick={handleActionClick} instruction={instruction} />
        </main>

        <aside className="right-side">
          <div className="dice-section">
            <DiceCarousel onRoll={handleRoll} />
            <ThrowResult lastThrow={lastThrow} />
            <ThrowHistory history={history} />
          </div>
        </aside>
      </div>
    </div>
  );
}
