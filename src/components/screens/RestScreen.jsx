import React from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { FLOOR_PLAN, REST_HEAL_RATIO } from '../../game/reducer';
import { tr } from '../../i18n';
import { Extras } from '../../contexts/ExtrasContext';
import './ResultScreen.css';

const RestScreen = () => {
  const { player, floor, gold, piles, rest } = useGameContext();
  const heal = Math.min(player.maxHealth - player.currentHealth, Math.floor(player.maxHealth * REST_HEAL_RATIO));

  return (
    <div className="result-screen rest">
      <h2 className="result-title">{tr('歇腳處', 'Campfire')}</h2>
      <p className="result-message">{tr(
        `第 ${floor} / ${FLOOR_PLAN.length} 層，在歇腳處稍作休息。`,
        `Floor ${floor} / ${FLOOR_PLAN.length}. Take a breather by the fire.`
      )}</p>

      <div className="character-stats">
        <div className="stat-row">
          <span className="stat-label">{tr('生命值', 'HP')}</span>
          <span className="stat-value">{player.currentHealth} / {player.maxHealth}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">{tr('金幣', 'Gold')}</span>
          <span className="stat-value">{gold}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">{tr('牌組', 'Deck')}</span>
          <span className="stat-value">{tr(`${piles.deck} 張`, `${piles.deck} cards`)}</span>
        </div>
      </div>

      <button className="continue-button" onClick={rest}>
        {tr(`休息：回復 ${heal} 點生命`, `Rest: heal ${heal} HP`)}
      </button>
      <Extras at="rest" />
    </div>
  );
};

export default RestScreen;
