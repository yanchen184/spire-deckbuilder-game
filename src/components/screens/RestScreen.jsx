import React from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { REST_HEAL_RATIO, TEMPER_HEALTH } from '../../game/reducer';
import { tr } from '../../i18n';
import { Extras } from '../../contexts/ExtrasContext';
import { artUrl } from '../art/artUrl';
import RunBar from '../run/RunBar';
import './StoryScreen.css';

const RestScreen = () => {
  const { player, rest, temper } = useGameContext();
  const heal = Math.min(player.maxHealth - player.currentHealth, Math.floor(player.maxHealth * REST_HEAL_RATIO));

  return (
    <div className="story-screen result-screen rest">
      <RunBar />
      <div className="story-body">
        <img className="story-art" src={artUrl('scenes', 'rest')} alt="" draggable="false" />
        <div className="story-text">
          <h2>{tr('歇腳處', 'Campfire')}</h2>
          <p>{tr('炭火還是溫的。首領就在上面，先把自己顧好。', 'The coals are still warm. The boss waits above, so look after yourself first.')}</p>
          <div className="story-choices">
            <button type="button" className="story-choice continue-button" onClick={rest}>
              <strong>{tr('休息', 'Rest')}</strong>
              <span>{tr(`回復 ${heal} 點生命（${player.currentHealth} → ${player.currentHealth + heal}）`, `Heal ${heal} HP (${player.currentHealth} → ${player.currentHealth + heal})`)}</span>
            </button>
            <button type="button" className="story-choice temper-button" onClick={temper}>
              <strong>{tr('鍛體', 'Temper')}</strong>
              <span>{tr(`最大生命與目前生命 +${TEMPER_HEALTH}`, `+${TEMPER_HEALTH} max HP and current HP`)}</span>
            </button>
          </div>
          <Extras at="rest" />
        </div>
      </div>
    </div>
  );
};

export default RestScreen;
