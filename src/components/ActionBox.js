import React from 'react';

export default function ActionBox({ actions = [], onActionClick, instruction }) {
  return (
    <div className="action-box">
      <h3>Actions</h3>
      <div className="action-list">
        {actions.map((a, i) => (
          <button key={i} className="action-btn" onClick={() => onActionClick(a)}>{a}</button>
        ))}
      </div>
      {instruction && <div className="instruction">{instruction}</div>}
    </div>
  );
}
