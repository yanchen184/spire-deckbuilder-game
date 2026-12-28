import React from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { cardById } from '../../data/cards';
import { potionById } from '../../data/potions';
import { RELICS } from '../../game/relics';
import { tr } from '../../i18n';
import { cardName, potionDesc, potionName, relicDesc, relicName } from '../../i18n/text';
import { Extras } from '../../contexts/ExtrasContext';
import Card from '../combat/Card';
import Icon from '../art/Icon';
import Loot from '../run/Loot';
import RunBar from '../run/RunBar';
import { foeNames } from '../run/runText';
import { sfx } from '../combat/fx/sfx';
import './ResultScreen.css';

const Spoils = ({ reward }) => {
  const relic = RELICS[reward.relicId];
  const potion = potionById(reward.potionId);
  return (
    <div className="rewards-list">
      <div className="loot"><Icon id="gold" /><span><strong>{tr(`+${reward.gold} 金幣`, `+${reward.gold} gold`)}</strong></span></div>
      {relic && <Loot kind="relics" id={relic.id} name={relicName(relic)} text={relicDesc(relic)} />}
      {potion && <Loot kind="potions" id={potion.id} name={potionName(potion)} text={potionDesc(potion)} />}
    </div>
  );
};

const VictoryScreen = () => {
  const { enemies, reward, chooseRewardCard, continueAdventure } = useGameContext();
  const picked = reward?.pickedCardId ? cardById(reward.pickedCardId) : null;
  const take = (id) => {
    sfx('buff');
    chooseRewardCard(id);
  };

  return (
    <div className="result-screen victory">
      <RunBar />
      <h2 className="result-title">{tr('勝利！', 'Victory!')}</h2>
      <p className="result-message">{tr(`你擊敗了 ${foeNames(enemies)}！`, `You defeated ${foeNames(enemies)}!`)}</p>
      {reward && (
        <>
          <Spoils reward={reward} />
          <p className="reward-hint">
            {picked
              ? tr(`已加入牌組：${picked.name}`, `Added to deck: ${cardName(picked)}`)
              : tr('選一張牌加入牌組，或直接繼續（略過）', 'Pick a card for your deck, or continue to skip')}
          </p>
          <div className="reward-cards" role="group" aria-label={tr('選擇一張卡牌加入牌組', 'Choose a card to add to your deck')}>
            {reward.cardChoices.map(cardById).map((card) => (
              <button
                key={card.id}
                type="button"
                className={`reward-card${reward.pickedCardId === card.id ? ' picked' : ''}`}
                disabled={Boolean(reward.pickedCardId)}
                aria-label={cardName(card)}
                onClick={() => take(card.id)}
              >
                <Card card={card} />
              </button>
            ))}
          </div>
          <Extras at="victory" />
        </>
      )}
      <button type="button" className="continue-button" onClick={continueAdventure}>{tr('繼續冒險', 'Continue')}</button>
    </div>
  );
};

export default VictoryScreen;
