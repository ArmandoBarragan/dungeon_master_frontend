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
import { randomAttackNarration } from '../combatNarrations';
import './styles/game.css';

export default function Game() {
  const { gameId, questId } = useParams();
  const navigate = useNavigate();
  const [character, setCharacter] = useState(null);
  const [loadingCharacter, setLoadingCharacter] = useState(false);
  const [sceneType, setSceneType] = useState('dialogue');
  const [enemies, setEnemies] = useState([]);
  const [options, setOptions] = useState([]);
  const [actions] = useState(['Attack', 'Cast Spell', 'Use Skill']);
  const [, setSelectedAction] = useState(null);
  const [instruction, setInstruction] = useState('');
  const [answeringDialogue, setAnsweringDialogue] = useState(false);
  const [nextSceneAvailable, setNextSceneAvailable] = useState(false);
  const [advanceSceneAvailable, setAdvanceSceneAvailable] = useState(false);
  const [narration, setNarration] = useState('');
  const [dialogueHistory, setDialogueHistory] = useState([]);
  const [dialogueAnimationKey, setDialogueAnimationKey] = useState(0);
  const [dialogueAnimationStart, setDialogueAnimationStart] = useState(0);
  const [combatNarrations, setCombatNarrations] = useState([]);
  const [combatNarrationIndex, setCombatNarrationIndex] = useState(0);
  const [combatNarrationKey, setCombatNarrationKey] = useState(0);
  const [initiativeMode, setInitiativeMode] = useState(false);
  const [initiativeRolled, setInitiativeRolled] = useState(false);
  const [combatPhase, setCombatPhase] = useState(null);
  const [selectedCombatAction, setSelectedCombatAction] = useState(null);
  const [selectedEnemyId, setSelectedEnemyId] = useState(null);

  const [lastThrow, setLastThrow] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (combatNarrationIndex >= combatNarrations.length - 1) return undefined;

    const timer = setTimeout(() => {
      setCombatNarrationIndex(previousIndex => previousIndex + 1);
      setCombatNarrationKey(previousKey => previousKey + 1);
    }, 1400);

    return () => clearTimeout(timer);
  }, [combatNarrationIndex, combatNarrations.length]);

  function getEnemyList(response) {
    const enemyList = Array.isArray(response?.enemies)
      ? response.enemies
      : response?.enemies?.enemies;

    if (!Array.isArray(enemyList)) {
      return null;
    }

    return enemyList.map(enemy => {
      const rawRef = enemy.ref;

      return {
        ...enemy,
        ref: rawRef == null ? null : String(rawRef),
      };
    });
  }

  function updateScene(scene) {
    setDialogueAnimationKey(previousKey => previousKey + 1);
    setDialogueAnimationStart(0);
    setCombatNarrations([]);
    setCombatNarrationIndex(0);
    setSceneType(scene.scene_type || 'dialogue');
    setInitiativeMode(false);
    setInitiativeRolled(false);
    setCombatPhase(null);
    setSelectedCombatAction(null);
    setSelectedEnemyId(null);
    setNarration(scene.narration || '');
    setDialogueHistory(Array.isArray(scene.dialogue)
      ? scene.dialogue.map(d => `${d.npc}: ${d.dialogue}`)
      : []);
    setEnemies(getEnemyList(scene) || []);
    setOptions(Array.isArray(scene.options) ? scene.options : []);
    setInstruction('');
    setNextSceneAvailable(false);
    setAdvanceSceneAvailable(false);
  }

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
        const sceneResponse = await fetch(`${BASE_URL}/game/current_scene/?quest_id=${questId}`, {
          method: 'GET',
          headers,
        });

        if (!sceneResponse.ok) {
          throw new Error(`Latest scene request returned ${sceneResponse.status}`);
        }

        const scene = await sceneResponse.json();
        if (!cancelled) {
          updateScene(scene);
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
    if (action === 'Roll Initiative') {
      setInitiativeMode(true);
      setInstruction('Roll a d20 for initiative.');
      return;
    }
    if (sceneType === 'combat' && combatPhase === 'player') {
      setSelectedCombatAction(action);
      setInstruction('Select a target, then roll to make your action.');
      return;
    }
    setInstruction(`Select a target for ${action}`);
  }

  function handleEnemySelect(enemyId) {
    console.log(enemyId)
    if (typeof enemyId !== 'string' || !enemyId) {
      setInstruction('This enemy has no valid ID.');
      return;
    }

    setSelectedEnemyId(enemyId);
    if (combatPhase === 'player' && selectedCombatAction) {
      setInstruction(`Roll to ${selectedCombatAction.toLowerCase()} the selected enemy.`);
    }
  }

  async function requestEnemyActions(firstTurn) {
    const token = getCookie('token');
    const response = await fetch(`${BASE_URL}/game/enemy_actions/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ quest_id: Number(questId), first_turn: firstTurn }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(data?.detail || `Enemy actions request returned ${response.status}`);
    }

    if (Array.isArray(data?.enemy_actions) && data.enemy_actions.length > 0) {
      const narrations = data.enemy_actions.map(enemyAction => (
        randomAttackNarration(enemyAction.succeeded, enemyAction.damage || 0)
      ));
      const totalDamage = data.enemy_actions.reduce(
        (damage, enemyAction) => damage + (enemyAction.succeeded ? enemyAction.damage || 0 : 0),
        0
      );

      if (totalDamage > 0) {
        setCharacter(previousCharacter => previousCharacter
          ? { ...previousCharacter, current_hp: Math.max(0, (previousCharacter.current_hp || 0) - totalDamage) }
          : previousCharacter);
      }

      setCombatNarrationIndex(0);
      setCombatNarrationKey(previousKey => previousKey + 1);
      setCombatNarrations(narrations);
    }
  }

  async function startCombatTurn(firstTurn, enemyList = enemies) {
    if (enemyList.length === 0) {
      setCombatPhase(null);
      setCombatNarrationIndex(0);
      setCombatNarrationKey(previousKey => previousKey + 1);
      setCombatNarrations(['There are no enemies remaining.']);
      setAdvanceSceneAvailable(true);
      return;
    }

    setCombatPhase('enemy');
    setAnsweringDialogue(true);
    try {
      await requestEnemyActions(firstTurn);
      setCombatPhase('player');
      setSelectedCombatAction(null);
      setSelectedEnemyId(null);
      setInstruction('Choose an action and roll to make your turn.');
    } catch (err) {
      console.warn('Failed to process enemy actions:', err);
      setInstruction(err.message || 'Failed to process enemy actions');
    } finally {
      setAnsweringDialogue(false);
    }
  }

  async function handleOptionClick(option) {
    setAnsweringDialogue(true);
    setInstruction('');

    try {
      const token = getCookie('token');
      const response = await fetch(`${BASE_URL}/game/answer_dialogue/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          quest_id: Number(questId),
          chosen_next_scene_id: option.next_scene_id,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.detail || `Dialogue answer request returned ${response.status}`);
      }

      if (Array.isArray(data?.responses)) {
        setDialogueAnimationStart(dialogueHistory.length);
        setDialogueAnimationKey(previousKey => previousKey + 1);
        setDialogueHistory(previousDialogue => [
          ...previousDialogue,
          ...data.responses.map(response => `${response.npc}: ${response.text}`),
        ]);
        setOptions([]);
        setNextSceneAvailable(true);
      }
    } catch (err) {
      console.warn('Failed to answer dialogue:', err);
      setInstruction(err.message || 'Failed to answer dialogue');
    } finally {
      setAnsweringDialogue(false);
    }
  }

  async function handleNextScene() {
    setAnsweringDialogue(true);
    setInstruction('');

    try {
      const token = getCookie('token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const isCombat = sceneType === 'combat';
      const endpoint = isCombat ? 'forward_scene' : 'current_scene';
      const response = await fetch(`${BASE_URL}/game/${endpoint}/?quest_id=${questId}`, {
        method: isCombat ? 'POST' : 'GET',
        headers,
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.detail || `Next scene request returned ${response.status}`);
      }

      if (data && typeof data === 'object') {
        updateScene(data);
      }
    } catch (err) {
      console.warn('Failed to load next scene:', err);
      setInstruction(err.message || 'Failed to load next scene');
    } finally {
      setAnsweringDialogue(false);
    }
  }

  async function handleAdvanceScene() {
    setAnsweringDialogue(true);
    setInstruction('');

    try {
      const token = getCookie('token');
      const response = await fetch(`${BASE_URL}/game/forward_scene/?quest_id=${questId}`, {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.detail || `Advance scene request returned ${response.status}`);
      }

      updateScene(data);
    } catch (err) {
      console.warn('Failed to advance scene:', err);
      setInstruction(err.message || 'Failed to advance scene');
    } finally {
      setAnsweringDialogue(false);
    }
  }

  async function handleInitiativeRoll({ sides = 20, modifier = 0 }) {
    setAnsweringDialogue(true);
    const roll = 1 + Math.floor(Math.random() * sides);
    const total = roll + modifier;
    const result = { sides, count: 1, rolls: [roll], modifier, total, time: Date.now() };
    setLastThrow(result);
    setHistory(previousHistory => [result, ...previousHistory]);

    try {
      const token = getCookie('token');
      const response = await fetch(`${BASE_URL}/game/initiative_roll/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ quest_id: Number(questId), roll: total }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.detail || `Initiative roll request returned ${response.status}`);
      }

      setInitiativeRolled(true);
      setInitiativeMode(false);
      setInstruction('Initiative roll submitted.');
      if (data && typeof data === 'object' && data.scene_type) {
        updateScene(data);
      }
      await startCombatTurn(true, getEnemyList(data) || enemies);
    } catch (err) {
      console.warn('Failed to submit initiative roll:', err);
      setInstruction(err.message || 'Failed to submit initiative roll');
    } finally {
      setAnsweringDialogue(false);
    }
  }

  async function handlePlayerActionRoll({ sides, count, modifier = 0 }) {
    if (!selectedCombatAction) {
      setInstruction('Choose an action before rolling.');
      return;
    }

    setAnsweringDialogue(true);
    const rolls = [];
    for (let i = 0; i < count; i++) rolls.push(1 + Math.floor(Math.random() * sides));
    const total = rolls.reduce((a, b) => a + b, 0) + modifier;
    const result = { sides, count, rolls, modifier, total, time: Date.now() };
    setLastThrow(result);
    setHistory(previousHistory => [result, ...previousHistory]);

    try {
      const token = getCookie('token');
      const actionMap = {
        Attack: 'attack',
        'Cast Spell': 'cast_spell',
        'Use Skill': 'use_skill',
      };
      const action = actionMap[selectedCombatAction] || 'attack';
      const response = await fetch(`${BASE_URL}/game/player_action/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          quest_id: Number(questId),
          action,
          roll: total,
          target_enemy_ref: selectedEnemyId,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.detail || `Player action request returned ${response.status}`);
      }

      if (data?.action_succeeded) {
        setCombatPhase('damage');
        setInstruction('Action succeeded. Roll damage.');
      } else {
        setInstruction('Action failed.');
        await startCombatTurn(false);
      }
    } catch (err) {
      console.warn('Failed to submit player action:', err);
      setInstruction(err.message || 'Failed to submit player action');
    } finally {
      setAnsweringDialogue(false);
    }
  }

  async function handleDamageRoll({ sides, count, modifier = 0 }) {
    setAnsweringDialogue(true);
    const rolls = [];
    for (let i = 0; i < count; i++) rolls.push(1 + Math.floor(Math.random() * sides));
    const total = rolls.reduce((a, b) => a + b, 0) + modifier;
    const result = { sides, count, rolls, modifier, total, time: Date.now() };
    setLastThrow(result);
    setHistory(previousHistory => [result, ...previousHistory]);

    try {
      const token = getCookie('token');
      const response = await fetch(`${BASE_URL}/game/damage_roll/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ quest_id: Number(questId), total_damage: total, target_enemy_ref: selectedEnemyId }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.detail || `Damage roll request returned ${response.status}`);
      }

      const returnedEnemies = getEnemyList(data);
      const remainingEnemies = returnedEnemies || enemies;
      setEnemies(remainingEnemies);
      await startCombatTurn(false, remainingEnemies);
    } catch (err) {
      console.warn('Failed to submit damage roll:', err);
      setInstruction(err.message || 'Failed to submit damage roll');
    } finally {
      setAnsweringDialogue(false);
    }
  }

  function handleRoll(roll) {
    if (combatPhase === 'player') {
      handlePlayerActionRoll(roll);
      return;
    }
    if (combatPhase === 'damage') {
      handleDamageRoll(roll);
      return;
    }

    const { sides, count, modifier = 0 } = roll;
    const rolls = [];
    for (let i = 0; i < count; i++) rolls.push(1 + Math.floor(Math.random() * sides));
    const total = rolls.reduce((a, b) => a + b, 0) + modifier;
    const result = { sides, count, rolls, modifier, total, time: Date.now() };
    setLastThrow(result);
    setHistory(previousHistory => [result, ...previousHistory]);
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
          <CombatBox
            sceneType={sceneType}
            narration={combatNarrations[combatNarrationIndex] || narration}
            dialogueHistory={dialogueHistory}
            enemies={enemies}
            selectedEnemyId={selectedEnemyId}
            onEnemySelect={handleEnemySelect}
            narrationAnimationKey={combatNarrationKey}
            dialogueAnimationKey={dialogueAnimationKey}
            dialogueAnimationStart={dialogueAnimationStart}
          />
          <ActionBox
            actions={sceneType === 'combat' && !initiativeRolled ? ['Roll Initiative'] : actions}
            options={sceneType === 'combat' && !initiativeRolled ? [] : options}
            onActionClick={handleActionClick}
            onOptionClick={handleOptionClick}
            onNextScene={handleNextScene}
            showNextScene={nextSceneAvailable}
            onAdvanceScene={handleAdvanceScene}
            showAdvanceScene={advanceSceneAvailable}
            instruction={instruction}
            disabled={answeringDialogue || initiativeMode}
          />
        </main>

        <aside className="right-side">
          <div className="dice-section">
            <DiceCarousel
              onRoll={initiativeMode ? handleInitiativeRoll : handleRoll}
              initiativeMode={initiativeMode}
              initiativeModifier={Math.floor(((character?.dexterity || 10) - 10) / 2)}
              disabled={answeringDialogue}
            />
            <ThrowResult lastThrow={lastThrow} />
            <ThrowHistory history={history} />
          </div>
        </aside>
      </div>
    </div>
  );
}
