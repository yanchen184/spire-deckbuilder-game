import React from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { cardsData } from '../../data/cards';
import { tr } from '../../i18n';
import { cardDesc, cardName, enemyName } from '../../i18n/text';
import { Extras } from '../../contexts/ExtrasContext';
import { heroColor } from '../combat/Card';
import './ResultScreen.css';

const findCard = (cardId) => cardsData.find((card) => card.id === cardId);

const VictoryScreen = () => {
  const { player, currentEnemy, floor, gold, reward, chooseRewardCard, continueAdventure } = useGameContext();
  const picked = reward?.pickedCardId ? findCard(reward.pickedCardId) : null;

  return (
    <div className="result-screen victory">
      <h2 className="result-title">{tr('勝利！', 'Victory!')}</h2>

      <div className="result-summary">
        <p className="result-message">{tr(`你擊敗了 ${currentEnemy.name}！`, `You defeated ${enemyName(currentEnemy)}!`)}</p>
        <div className="character-stats">
          <div className="stat-row">
            <span className="stat-label">{tr('樓層:', 'Floor:')}</span>
            <span className="stat-value">{floor}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">{tr('你的生命值:', 'Your HP:')}</span>
            <span className="stat-value">{player.currentHealth} / {player.maxHealth}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">{tr('敵人生命值:', 'Enemy HP:')}</span>
            <span className="stat-value">0 / {currentEnemy.maxHealth}</span>
          </div>
        </div>
      </div>

      {reward && (
        <div className="rewards-section">
          <h3 className="rewards-title">{tr('獎勵', 'Rewards')}</h3>
          <div className="rewards-list">
            <div className="reward-item">
              <div className="reward-icon gold"></div>
              <span className="reward-description">+{reward.gold} {tr('金幣', 'gold')}</span>
            </div>
          </div>
          <p className="reward-total">{tr('目前金幣：', 'Gold: ')}{gold}</p>

          <div className="reward-cards" role="group" aria-label={tr('選擇一張卡牌加入牌組', 'Choose a card to add to your deck')}>
            {reward.cardChoices.map(findCard).map((card) => (
              <button
                key={card.id}
                type="button"
                className={`reward-card ${reward.pickedCardId === card.id ? 'picked' : ''}`}
                disabled={Boolean(reward.pickedCardId)}
                onClick={() => chooseRewardCard(card.id)}
                style={{ '--hero-color': heroColor(card) }}
              >
                <span className="reward-card-name">{cardName(card)}</span>
                <span className="reward-card-cost">{tr('能量', 'Energy')} {card.energy}</span>
                <span className="reward-card-description">{cardDesc(card)}</span>
              </button>
            ))}
          </div>
          <p className="reward-hint">
            {picked
              ? tr(`已加入牌組：${picked.name}`, `Added to deck: ${cardName(picked)}`)
              : tr('選一張卡牌加入牌組，或直接繼續（略過）', 'Pick a card for your deck, or continue to skip')}
          </p>
          <Extras at="victory" />
        </div>
      )}

      <button className="continue-button" onClick={continueAdventure}>
        {tr('繼續冒險', 'Continue')}
      </button>
    </div>
  );
};

export default VictoryScreen;
