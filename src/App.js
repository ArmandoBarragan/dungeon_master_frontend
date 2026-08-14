import React, { useState } from 'react';
import './App.css';
import Home from './components/Home';
import Game from './components/Game';

function App() {
  const [screen, setScreen] = useState('home');
  const [currentGame, setCurrentGame] = useState(null);

  const sampleGames = [
    { id: 1, character: 'Eriana', quest: 'The Lost Keep' },
    { id: 2, character: 'Gorim', quest: 'Caves of Kar' },
    { id: 3, character: 'Lyss', quest: 'Whispering Marsh' },
  ];

  function handleCreate() {
    // create stub game
    const g = { id: Date.now(), character: 'New Hero', quest: 'New Quest' };
    setCurrentGame(g);
    setScreen('game');
  }

  function handleResume(selectedId) {
    const g = sampleGames.find(s => s.id === selectedId) || sampleGames[0];
    setCurrentGame(g);
    setScreen('game');
  }

  return (
    <div className="App root">
      {screen === 'home' && (
        <Home
          onCreate={handleCreate}
          onResume={() => setScreen('resume')}
          onSelectResume={handleResume}
          games={sampleGames}
        />
      )}

      {screen === 'resume' && (
        <Home
          onCreate={handleCreate}
          onResume={() => setScreen('resume')}
          onSelectResume={handleResume}
          games={sampleGames}
          showResumeList
          onBack={() => setScreen('home')}
        />
      )}

      {screen === 'game' && currentGame && (
        <Game game={currentGame} onBack={() => setScreen('home')} />
      )}
    </div>
  );
}

export default App;
