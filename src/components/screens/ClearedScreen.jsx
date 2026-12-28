import React from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { tr } from '../../i18n';
import { charName } from '../../i18n/text';
import { Extras } from '../../contexts/ExtrasContext';
import { foeNames } from '../run/runText';
import './ResultScreen.css';

const ClearedScreen = () => {
  const { player, enemies, floor, gold, piles, reward, restartGame } = useGameContext();

  return (
    <div className="result-screen cleared">
      <h2 className="result-title">{tr('通關！', 'Summit Reached!')}</h2>
      <p className="result-message">{tr(
        `你擊敗了 ${foeNames(enemies)}，登上第 ${floor} 層頂端。`,
        `You defeated ${foeNames(enemies)} and reached the top of floor ${floor}.`
      )}</p>

      <div className="character-stats">
        <div className="stat-row">
          <span className="stat-label">{tr('角色', 'Hero')}</span>
          <span className="stat-value">{charName(player)}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">{tr('剩餘生命', 'HP left')}</span>
          <span className="stat-value">{player.currentHealth} / {player.maxHealth}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">{tr('金幣', 'Gold')}</span>
          <span className="stat-value">{gold}{reward ? tr(`（本場 +${reward.gold}）`, ` (+${reward.gold} this fight)`) : ''}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">{tr('牌組', 'Deck')}</span>
          <span className="stat-value">{tr(`${piles.deck} 張`, `${piles.deck} cards`)}</span>
        </div>
      </div>

      <Extras at="cleared" />

      <button className="restart-button" onClick={restartGame}>
        {tr('再玩一次', 'Play Again')}
      </button>
    </div>
  );
};

export default ClearedScreen;
