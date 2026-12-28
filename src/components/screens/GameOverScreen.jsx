import React from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { tr } from '../../i18n';
import { Extras } from '../../contexts/ExtrasContext';
import { foeNames } from '../run/runText';
import { TOTAL_FLOORS } from '../../game/reducer';
import './ResultScreen.css';

const GameOverScreen = () => {
  const { gold, piles, enemies, floor, restartGame } = useGameContext();

  const standing = enemies.filter((enemy) => enemy.currentHealth > 0);

  return (
    <div className="result-screen game-over">
      <h2 className="result-title">{tr('遊戲結束', 'Game Over')}</h2>
      
      <div className="result-summary">
        <p className="result-message">{tr(`你被 ${foeNames(standing)} 擊敗了！`, `You were defeated by ${foeNames(standing)}!`)}</p>
        <div className="character-stats">
          <div className="stat-row">
            <span className="stat-label">{tr('樓層:', 'Floor:')}</span>
            <span className="stat-value">{floor} / {TOTAL_FLOORS}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">{tr('金幣:', 'Gold:')}</span>
            <span className="stat-value">{gold}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">{tr('牌組:', 'Deck:')}</span>
            <span className="stat-value">{tr(`${piles.deck} 張`, `${piles.deck} cards`)}</span>
          </div>
        </div>
      </div>
      <Extras at="gameOver" />

      <button className="restart-button" onClick={restartGame}>
        {tr('重新開始', 'Try Again')}
      </button>
    </div>
  );
};

export default GameOverScreen;
