import React from 'react';
import './components.css';

export default function Home({ onCreate, onResume, games = [], showResumeList, onSelectResume, onBack }) {
  return (
    <div className="home-screen">
      <h1>Dungeon Master</h1>
      <div className="home-actions">
        <button className="btn primary" onClick={onCreate}>Create game</button>
        <button className="btn" onClick={onResume}>Resume game</button>
      </div>

      {showResumeList && (
        <div className="resume-list">
          <h2>Saved games</h2>
          <button className="back-link" onClick={onBack}>Back</button>
          {(!games || games.length === 0) ? (
            <div className="empty">You have no saved games.</div>
          ) : (
            <ul>
              {games.map(g => (
                <li key={g.id}>
                  <button className="resume-item" onClick={() => onSelectResume(g.id)}>
                    {g.character}: {g.quest}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
