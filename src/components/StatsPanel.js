import React from 'react';

export default function StatsPanel() {
  const stats = {
    Strength: 16,
    Dexterity: 12,
    Wisdom: 10,
    Intelligence: 14,
    Constitution: 13,
    Charisma: 11,
  };

  return (
    <div className="stats-panel">
      <h3>Stats</h3>
      <ul>
        {Object.entries(stats).map(([k, v]) => (
          <li key={k}><strong>{k}:</strong> {v}</li>
        ))}
      </ul>
      <div className="hp-ac">
        <div><strong>HP:</strong> 24/30</div>
        <div><strong>AC:</strong> 15</div>
      </div>
    </div>
  );
}
