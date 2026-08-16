import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from '../api';
import { getCookie } from '../cookies';
import './styles/auth.css';
import './styles/common.css';

export default function CreateWorldForm() {
  const navigate = useNavigate();
  const [worldName, setWorldName] = useState('');
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);

  async function handleAccept(e) {
    e.preventDefault();
    setError(null);
    if (!worldName || !worldName.trim()) {
      setError('World name is required');
      return;
    }

    setCreating(true);
    try {
      const token = getCookie('token');
      const url = `${BASE_URL}/game/new_game/?world_name=${encodeURIComponent(worldName.trim())}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });

      if (res.status === 201) {
        const data = await res.json().catch(() => null);
        const gameId = data?.game_id;
        const questId = data?.quest_id;

        if (!gameId || !questId) {
          throw new Error('Create game response did not include game_id and quest_id');
        }

        navigate(`/game/${gameId}/${questId}`);
      } else {
        const text = await res.text().catch(() => String(res.status));
        throw new Error(`Create failed: ${res.status} ${text}`);
      }
    } catch (err) {
      console.warn('Failed to create game:', err);
      setError(err.message || 'Failed to create game');
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="create-world-container">
        <h1>Create World</h1>
        <form className="create-form" onSubmit={handleAccept}>
          <label>
            World name
            <input
              id="world-name-input"
              aria-label="world-name"
              value={worldName}
              onChange={e => setWorldName(e.target.value)}
              disabled={creating}
            />
          </label>
          <div className="create-actions">
            <button className="btn primary" type="button" onClick={() => navigate('/')} disabled={creating}>Cancel</button>
            <button className="btn" type="submit" disabled={creating}>Accept</button>
          </div>
          {error && <div className="error">{error}</div>}
        </form>
      </div>
    </div>
  );
}
