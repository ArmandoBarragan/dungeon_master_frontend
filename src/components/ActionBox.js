import React from 'react';

export default function ActionBox({ actions = [], options = [], onActionClick, onOptionClick, onNextScene, showNextScene = false, onAdvanceScene, showAdvanceScene = false, instruction, disabled = false }) {
  const hasOptions = options.length > 0;
  const showActions = !hasOptions && !showNextScene && !showAdvanceScene;

  return (
    <div className="action-box">
      <h3>{hasOptions ? 'Choices' : 'Actions'}</h3>
      <div className="action-list">
        {hasOptions
          ? options.map((option, i) => (
            <button
              key={`${option.next_scene_id}-${i}`}
              className="action-btn"
              onClick={() => onOptionClick(option)}
              disabled={disabled}
            >
              {option.text}
            </button>
          ))
          : showActions && actions.map((action, i) => (
            <button key={i} className="action-btn" onClick={() => onActionClick(action)}>{action}</button>
          ))}
      </div>
      {showNextScene && (
        <button className="action-btn" onClick={onNextScene} disabled={disabled}>
          Next Scene
        </button>
      )}
      {showAdvanceScene && (
        <button className="action-btn" onClick={onAdvanceScene} disabled={disabled}>
          Advance Scene
        </button>
      )}
      {instruction && <div className="instruction">{instruction}</div>}
    </div>
  );
}
