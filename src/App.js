import React, { useState, useEffect } from 'react';
import './App.css';
import Home from './components/Home';
import Game from './components/Game';
import Login from './components/Login';
import Register from './components/Register';
import { BASE_URL } from './api';
import { getCookie } from './cookies';

function App() {
  const [screen, setScreen] = useState('home');
  const [currentGame, setCurrentGame] = useState(null);
  const [games, setGames] = useState([]);
  const [loadingGames, setLoadingGames] = useState(false);
  const [gamesError, setGamesError] = useState(null);
  const [user, setUser] = useState(null);

  async function handleShowResume() {
    setLoadingGames(true);
    setGamesError(null);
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
      // Expecting array of games; fallback if unexpected
      if (Array.isArray(data) && data.length) {
        setGames(data);
      } else if (Array.isArray(data)) {
        setGames(data);
      } else if (data && data.results && Array.isArray(data.results)) {
        setGames(data.results);
      }
    } catch (err) {
      console.warn('Failed to fetch games:', err);
      setGamesError(err.message || 'Failed to fetch games');
      setGames([]);
    } finally {
      setLoadingGames(false);
      setScreen('resume');
    }
  }

  function handleLoginSuccess() {
    // simple marker — could fetch user profile here
    setUser({ loggedIn: true });
    setScreen('home');
  }

  function handleRegisterSuccess() {
    setUser({ loggedIn: true });
    setScreen('home');
  }

  useEffect(() => {
    const token = getCookie('token');
    if (token) setUser({ loggedIn: true });
  }, []);

  function handleCreate() {
    // create stub game
    const g = { id: Date.now(), character: 'New Hero', quest: 'New Quest' };
    setCurrentGame(g);
    setScreen('game');
  }

  function handleResume(selectedId) {
    const list = games.length ? games : [];
    const g = list.find(s => s.id === selectedId) || list[0];
    setCurrentGame(g);
    setScreen('game');
  }

  return (
    <div className="App root">
      {!user && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: 12 }}>
          <button className="btn" onClick={() => setScreen('login')}>Sign in</button>
          <button className="btn" onClick={() => setScreen('register')}>Register</button>
        </div>
      )}
      {screen === 'home' && (
        <Home
          onCreate={handleCreate}
          onResume={handleShowResume}
          onSelectResume={handleResume}
          games={[]}
        />
      )}

      {screen === 'resume' && (
        <Home
          onCreate={handleCreate}
          onResume={handleShowResume}
          onSelectResume={handleResume}
          games={games.length ? games : []}
          showResumeList
          onBack={() => setScreen('home')}
        />
      )}

      {screen === 'login' && (
        <Login onLoginSuccess={handleLoginSuccess} onBack={() => setScreen('home')} />
      )}

      {screen === 'register' && (
        <Register onRegisterSuccess={handleRegisterSuccess} onBack={() => setScreen('home')} />
      )}

      {screen === 'game' && currentGame && (
        <Game game={currentGame} onBack={() => setScreen('home')} />
      )}
    </div>
  );
}

export default App;
