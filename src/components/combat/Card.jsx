import React, { useRef } from 'react';
import { CARD_RARITY, CARD_TYPE } from '../../data/cards';
import { cardDesc, cardName, cardRarityLabel, cardTypeLabel } from '../../i18n/text';
import { charactersData } from '../../data/characters';
import { artUrl } from '../art/artUrl';
import { tr } from '../../i18n';
import './Card.css';

const CHARACTER_TINT = Object.fromEntries(charactersData.map((c) => [c.id, c.color]));
const NEUTRAL_COLOR = '#8a8f94';

/** 卡片所屬角色的代表色；不屬於任何角色的中立卡用灰色。 */
export const heroColor = (card) => CHARACTER_TINT[card?.character] ?? NEUTRAL_COLOR;

export const DOUBLE_CLICK_MS = 300;

const Card = ({ card, onClick, disabled }) => {
  const lastClickTime = useRef(null);
  const art = artUrl('cards', card.type);
  const typeLabel = cardTypeLabel(card.type, CARD_TYPE[card.type]);
  const rarityLabel = cardRarityLabel(card.rarity, CARD_RARITY[card.rarity]);
  
  // 卡牌類型背景顏色
  const getCardTypeColor = () => {
    switch (card.type) {
      case 'attack':
        return 'var(--health-color)';
      case 'skill':
        return 'var(--block-color)';
      case 'power':
        return '#9b59b6';
      default:
        return '#7f8c8d';
    }
  };
  
  // 卡牌稀有度寶石顏色
  const getRarityBorderColor = () => {
    switch (card.rarity) {
      case 'basic':
        return '#bdc3c7';
      case 'common':
        return '#3498db';
      case 'uncommon':
        return '#2ecc71';
      case 'rare':
        return '#f1c40f';
      default:
        return '#bdc3c7';
    }
  };
  
  // 能量顯示
  const renderEnergyCost = () => {
    return (
      <div className="card-energy">
        {card.energy}
      </div>
    );
  };

  // 兩次點擊間隔小於 300ms（含同一毫秒）時出牌。
  const handleClick = () => {
    if (disabled) return;
    const now = Date.now();
    if (lastClickTime.current !== null && now - lastClickTime.current < DOUBLE_CLICK_MS) {
      lastClickTime.current = null;
      onClick();
      return;
    }
    lastClickTime.current = now;
  };

  return (
    <div 
      className={`card ${card.type} ${disabled ? 'disabled' : ''}`}
      onClick={handleClick}
      data-hint={tr('雙擊使用', 'Double-click to play')}
      style={{
        backgroundColor: getCardTypeColor(),
        '--hero-color': heroColor(card),
        '--rarity-color': getRarityBorderColor()
      }}
    >
      {art && (
        <div
          className="card-art"
          aria-hidden="true"
          style={{ backgroundImage: `url(${art})`, '--card-tint': CHARACTER_TINT[card.character] ?? 'transparent' }}
        />
      )}
      <div className="card-header">
        <h3 className="card-name">{cardName(card)}</h3>
        {renderEnergyCost()}
      </div>
      
      <div className="card-body">
        <div className="card-type" title={`${typeLabel} • ${rarityLabel}`}>
          <span className="card-gem" aria-hidden="true" />
          <span className="card-type-name">{typeLabel}</span>
          <span className="card-rarity">• {rarityLabel}</span>
        </div>
        <div className="card-description">
          {cardDesc(card)}
        </div>
      </div>
    </div>
  );
};

export default Card;