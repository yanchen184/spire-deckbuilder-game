import React from 'react';
import { useGameContext } from './contexts/GameContext';
import StartScreen from './components/screens/StartScreen';
import CombatScreen from './components/screens/CombatScreen';
import GameOverScreen from './components/screens/GameOverScreen';
import VictoryScreen from './components/screens/VictoryScreen';
import MapScreen from './components/screens/MapScreen';
import ShopScreen from './components/screens/ShopScreen';
import EventScreen from './components/screens/EventScreen';
import RestScreen from './components/screens/RestScreen';
import ClearedScreen from './components/screens/ClearedScreen';
import { GAME_STATE } from './game/reducer';
import { tr } from './i18n';
import useFinale from './components/combat/fx/useFinale';
import './App.css';

function App({ toolbar = null, hideGame = false, showSourceLink = true }) {
  const { gameState, fx } = useGameContext();
  const finale = useFinale(gameState, fx);

  // 根據不同的遊戲狀態渲染不同的畫面
  const renderGameScreen = () => {
    if (finale) return <CombatScreen finale={finale} />;
    switch (gameState) {
      case GAME_STATE.START:
        return <StartScreen />;
      case GAME_STATE.MAP:
        return <MapScreen />;
      case GAME_STATE.SHOP:
        return <ShopScreen />;
      case GAME_STATE.EVENT:
        return <EventScreen />;
      case GAME_STATE.COMBAT:
        return <CombatScreen />;
      case GAME_STATE.GAME_OVER:
        return <GameOverScreen />;
      case GAME_STATE.VICTORY:
        return <VictoryScreen />;
      case GAME_STATE.REST:
        return <RestScreen />;
      case GAME_STATE.CLEARED:
        return <ClearedScreen />;
      default:
        return <div className="loading">{tr('載入中…', 'Loading…')}</div>;
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>{tr('燼光長階 Emberstair', 'Emberstair')}</h1>
        <span className="version">v0.4.0</span>
      </header>
      
      {toolbar && <div className="app-toolbar">{toolbar}</div>}

      <main className="game-container">
        {hideGame ? null : renderGameScreen()}
      </main>
      
      <footer className="app-footer">
        <p>
          &copy; 2026 | {tr('燼光長階 Emberstair', 'Emberstair')}
          {showSourceLink && <> | <a href="https://github.com/yanchen184/spire-deckbuilder-game" target="_blank" rel="noopener noreferrer">GitHub</a></>}
        </p>
      </footer>
    </div>
  );
}

export default App;