import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StatsPanel from './StatsPanel';
import CombatBox from './CombatBox';
import ActionBox from './ActionBox';
import DiceCarousel from './DiceCarousel';
import ThrowResult from './ThrowResult';
import ThrowHistory from './ThrowHistory';
import { BASE_URL } from '../api';
import { getCookie } from '../cookies';
import './styles/game.css';

export default function Game() {
  const { gameId, questId } = useParams();
  const navigate = useNavigate();
  const [character, setCharacter] = useState(null);
  const [loadingCharacter, setLoadingCharacter] = useState(false);
  const [sceneType, setSceneType] = useState('dialogue');
  const [enemies, setEnemies] = useState([]);
  const [actions] = useState(['Attack', 'Cast Spell', 'Use Item']);
  const [, setSelectedAction] = useState(null);
  const [instruction, setInstruction] = useState('');
  const [narration, setNarration] = useState('');
  const [dialogueHistory, setDialogueHistory] = useState([]);

  const [lastThrow, setLastThrow] = useState(null);
  const [history, setHistory] = useState([]);

  // Load a game in the same order regardless of whether it was newly created or resumed.
  // A character belongs to the game, while the current scene belongs to its quest.
  useEffect(() => {
    if (!gameId || !questId) return;

    let cancelled = false;

    async function loadGame() {
      setLoadingCharacter(true);
      try {
        const token = getCookie('token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
        const sceneResponse = await fetch(`${BASE_URL}/game/get_latest_scene/?quest_id=${questId}`, {
          method: 'GET',
          headers,
        });

        if (!sceneResponse.ok) {
          throw new Error(`Latest scene request returned ${sceneResponse.status}`);
        }

        const scene = await sceneResponse.json();
        if (!cancelled) {
          // Update scene type
          if (scene.scene_type) {
            setSceneType(scene.scene_type);
          }

          // Update narration
          if (scene.narration) {
            setNarration(scene.narration);
          }

          // Format and update dialogue history
          if (scene.dialogue && Array.isArray(scene.dialogue)) {
            const formattedDialogue = scene.dialogue.map(
              d => `${d.npc}: ${d.dialogue}`
            );
            setDialogueHistory(formattedDialogue);
          }

          // Update enemies if it's a combat scene
          if (scene.enemies && Array.isArray(scene.enemies)) {
            setEnemies(scene.enemies);
          }
        }

        const characterResponse = await fetch(`${BASE_URL}/game/character/?game_id=${gameId}`, {
          method: 'GET',
          headers,
        });

        if (!characterResponse.ok) {
          throw new Error(`Character request returned ${characterResponse.status}`);
        }

        const characterData = await characterResponse.json();
        if (!cancelled) {
          setCharacter(characterData);
        }
      } catch (err) {
        console.warn('Failed to load game:', err);
      } finally {
        if (!cancelled) {
          setLoadingCharacter(false);
        }
      }
    }

    loadGame();

    return () => {
      cancelled = true;
    };
  }, [gameId, questId]);

  function handleActionClick(action) {
    setSelectedAction(action);
    setInstruction(`Select a target for ${action}`);
  }

  function handleRoll({ sides, count, modifier = 0 }) {
    const rolls = [];
    for (let i = 0; i < count; i++) rolls.push(1 + Math.floor(Math.random() * sides));
    const total = rolls.reduce((a, b) => a + b, 0) + modifier;
    const result = { sides, count, rolls, modifier, total, time: Date.now() };
    setLastThrow(result);
    setHistory([result, ...history]);
  }

  return (
    <div className="game-screen">
      <header className="game-header">
        <button className="back-link" onClick={() => navigate('/')}>Back</button>
        <h2>{character?.name || 'Unknown'} — {character?.player_name || 'Unknown'}</h2>
      </header>
      <div className="game-body">
        <aside className="left-side">
          <div className="character-card">
            <div className="character-image">{character?.name?.[0] || '?'}</div>
            <StatsPanel character={character} loading={loadingCharacter} />
          </div>
        </aside>

        <main className="center">
          <CombatBox sceneType={sceneType} narration={narration} dialogueHistory={dialogueHistory} enemies={enemies} />
          <ActionBox actions={actions} onActionClick={handleActionClick} instruction={instruction} />
        </main>

        <aside className="right-side">
          <div className="dice-section">
            <DiceCarousel onRoll={handleRoll} />
            <ThrowResult lastThrow={lastThrow} />
            <ThrowHistory history={history} />
          </div>
        </aside>
      </div>
    </div>
  );
}
