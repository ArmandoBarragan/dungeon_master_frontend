import React from 'react';

export default function CombatBox({ sceneType = 'dialogue', dialogueHistory = [], enemies = [] }) {
  return (
    <div className="combat-box">
      {sceneType === 'dialogue' ? (
        <div className="dialogue">
          <h3>Dialogue</h3>
          <div className="dialogue-history">
            {dialogueHistory.map((d, i) => (
              <div key={i} className="dialogue-line">{d}</div>
            ))}
          </div>
        </div>
      ) : (
        <div className="enemies">
          <h3>Enemies</h3>
          <div className="enemy-list">
            {enemies.map((e, i) => (
              <button className="enemy-btn" key={i}>{e}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
