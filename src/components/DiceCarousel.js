import React, { useState } from 'react';

const DICE = [4, 6, 8, 10, 12, 20];

export default function DiceCarousel({ onRoll }) {
  const [selected, setSelected] = useState(20);
  const [count, setCount] = useState(1);
  const [modifier, setModifier] = useState(0);

  function doRoll() {
    const c = Math.max(1, parseInt(count, 10) || 1);
    onRoll({ sides: selected, count: c, modifier: parseInt(modifier, 10) || 0 });
  }

  return (
    <div className="dice-carousel">
      <h4>Dice</h4>
      <div className="dice-list">
        {DICE.map(d => (
          <button key={d} className={`dice-btn ${selected===d? 'active':''}`} onClick={() => setSelected(d)}>d{d}</button>
        ))}
      </div>
      <div className="dice-controls">
        <label>Amount: <input type="number" min="1" value={count} onChange={e => setCount(e.target.value)} /></label>
        <label>Modifier: <input type="number" value={modifier} onChange={e => setModifier(e.target.value)} /></label>
        <button className="btn primary" onClick={doRoll}>Roll</button>
      </div>
    </div>
  );
}
