import React, { useEffect, useState } from 'react';

const DICE = [4, 6, 8, 10, 12, 20];

export default function DiceCarousel({ onRoll, initiativeMode = false, initiativeModifier = 0, disabled = false }) {
  const [selected, setSelected] = useState(20);
  const [count, setCount] = useState(1);
  const [modifier, setModifier] = useState(0);

  useEffect(() => {
    if (initiativeMode) {
      setSelected(20);
      setCount(1);
    }
  }, [initiativeMode]);

  function doRoll() {
    const c = Math.max(1, parseInt(count, 10) || 1);
    const activeModifier = initiativeMode ? initiativeModifier : parseInt(modifier, 10) || 0;
    onRoll({ sides: initiativeMode ? 20 : selected, count: initiativeMode ? 1 : c, modifier: activeModifier });
  }

  return (
    <div className="dice-carousel">
      <h4>Dice</h4>
      <div className="dice-list">
        {DICE.map(d => (
          <button
            key={d}
            className={`dice-btn ${selected===d ? 'active' : ''}`}
            onClick={() => setSelected(d)}
            disabled={disabled || (initiativeMode && d !== 20)}
          >
            d{d}
          </button>
        ))}
      </div>
      <div className="dice-controls">
        <label>Amount: <input type="number" min="1" value={initiativeMode ? 1 : count} onChange={e => setCount(e.target.value)} disabled={disabled || initiativeMode} /></label>
        <label>Modifier: <input type="number" value={initiativeMode ? initiativeModifier : modifier} onChange={e => setModifier(e.target.value)} disabled={disabled || initiativeMode} /></label>
        <button
          className={`btn primary ${initiativeMode ? 'roll-btn-attention' : ''}`}
          onClick={doRoll}
          disabled={disabled}
        >
          Roll
        </button>
      </div>
    </div>
  );
}
