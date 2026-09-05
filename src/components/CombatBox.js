import React from 'react';

export default function CombatBox({ sceneType = 'dialogue', narration = '', dialogueHistory = [], enemies = [], selectedEnemyId = null, onEnemySelect, dialogueAnimationKey = 0, dialogueAnimationStart = 0, narrationAnimationKey = 0 }) {
  return (
    <div className="combat-box">
      {narration && (
        <div key={narrationAnimationKey} className="narration-box narration-box-animated">
          <div className="narration-content">{narration}</div>
        </div>
      )}
      {sceneType === 'dialogue' ? (
        <>
          <div className="dialogue">
            <h3>Dialogue</h3>
            <div className="dialogue-history">
              {dialogueHistory.map((d, i) => (
                <div
                  key={i < dialogueAnimationStart ? `${d}-${i}` : `${dialogueAnimationKey}-${i}`}
                  className={`dialogue-line${i >= dialogueAnimationStart ? ' dialogue-line-new' : ''}`}
                  style={{ '--dialogue-delay': `${Math.max(0, i - dialogueAnimationStart) * 0.55}s` }}
                >
                  {d}
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="enemies">
          <h3>Enemies</h3>
          <div className="enemy-list">
            {enemies.map((enemy, i) => {
              const enemyId = enemy.ref;
              const enemyName = enemy.name || enemy.enemy_name || `Enemy ${i + 1}`;
              return (
                <button
                  className={`enemy-btn${selectedEnemyId === enemyId ? ' active' : ''}`}
                  key={enemyId}
                  onClick={() => onEnemySelect(enemyId)}
                  disabled={enemyId === null}
                >
                  {enemyName}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
