import React from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { tr } from '../../i18n';
import { enemyName } from '../../i18n/text';
import { Extras } from '../../contexts/ExtrasContext';
import './ResultScreen.css';

const GameOverScreen = () => {
  const { player, currentEnemy, floor, restartGame } = useGameContext();

  return (
    <div className="result-screen game-over">
      <h2 className="result-title">{tr('遊戲結束', 'Game Over')}</h2>
      
      <div className="result-summary">
        <p className="result-message">{tr(`你被 ${currentEnemy.name} 擊敗了！`, `You were defeated by ${enemyName(currentEnemy)}!`)}</p>
        <div className="character-stats">
          <div className="stat-row">
            <span className="stat-label">{tr('樓層:', 'Floor:')}</span>
            <span className="stat-value">{floor}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">{tr('你的生命值:', 'Your HP:')}</span>
            <span className="stat-value">0 / {player.maxHealth}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">{tr('敵人生命值:', 'Enemy HP:')}</span>
            <span className="stat-value">{currentEnemy.currentHealth} / {currentEnemy.maxHealth}</span>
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
