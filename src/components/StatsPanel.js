import React from 'react';

export default function StatsPanel({ character = null, loading = false }) {
  if (loading) {
    return <div className="stats-panel"><p>Loading...</p></div>;
  }

  if (!character) {
    return (
      <div className="stats-panel">
        <h3>Stats</h3>
        <p>No character data</p>
      </div>
    );
  }

  const stats = {
    Strength: character.strength || 0,
    Dexterity: character.dexterity || 0,
    Wisdom: character.wisdom || 0,
    Intelligence: character.intelligence || 0,
    Constitution: character.constitution || 0,
    Charisma: character.charisma || 0,
  };

  const characterInfo = [
    { label: 'Class', value: character.character_class },
    { label: 'Race', value: character.race },
    { label: 'Level', value: character.level },
    { label: 'Background', value: character.background },
    { label: 'Alignment', value: character.alignment },
  ];

  return (
    <div className="stats-panel">
      <h3>Character</h3>
      <div className="character-info">
        {characterInfo.map(({ label, value }) => (
          value && (
            <div key={label} className="info-line">
              <strong>{label}:</strong> {value}
            </div>
          )
        ))}
      </div>
      <h3>Stats</h3>
      <ul>
        {Object.entries(stats).map(([k, v]) => (
          <li key={k}><strong>{k}:</strong> {v}</li>
        ))}
      </ul>
      <div className="hp-ac">
        <div><strong>HP:</strong> {character.current_hp || 0}/{character.max_hp || 0}</div>
        <div><strong>AC:</strong> {character.armor_class || 0}</div>
      </div>
    </div>
  );
}
