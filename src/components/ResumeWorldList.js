import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from '../api';
import { getCookie } from '../cookies';
import './styles/auth.css';
import './styles/common.css';

export default function ResumeWorldList() {
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchGames() {
      setLoading(true);
      setError(null);
      try {
        const token = getCookie('token');
        const res = await fetch(`${BASE_URL}/game/`, {
          method: 'GET',
          headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });

        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }

        const data = await res.json();
        // Handle different response formats
        if (Array.isArray(data)) {
          setGames(data);
        } else if (data && data.games && Array.isArray(data.games)) {
          setGames(data.games);
        } else if (data && data.results && Array.isArray(data.results)) {
          setGames(data.results);
        } else {
          setGames([]);
        }
      } catch (err) {
        console.warn('Failed to fetch games:', err);
        setError(err.message || 'Failed to fetch games');
        setGames([]);
      } finally {
        setLoading(false);
      }
    }

    fetchGames();
  }, []);

  function handleSelectGame(gameId, questId) {
    navigate(`/game/${gameId}/${questId}`);
  }

  return (
    <div className="auth-screen">
      <div className="saved-games-container">
        <h1>Saved Games</h1>
        <button className="back-link" onClick={() => navigate('/')}>Back</button>
        {loading && <div className="empty">Loading games...</div>}
        {error && <div className="empty">Error: {error}</div>}
        {!loading && !error && (!games || games.length === 0) ? (
          <div className="empty">You have no saved games.</div>
        ) : (
          <ul className="resume-list">
            {games.map(g => (
              <li key={g.game_id}>
                <button className="resume-item" onClick={() => handleSelectGame(g.game_id, g.active_quest_id || g.game_id)}>
                  <div className="game-name">{g.character_name}</div>
                  <div className="game-world">{g.world_name}</div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
