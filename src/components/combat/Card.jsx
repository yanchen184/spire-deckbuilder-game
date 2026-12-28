import React from 'react';
import { CARD_RARITY, CARD_TYPE } from '../../data/cards';
import { cardDesc, cardName, cardRarityLabel, cardTypeLabel } from '../../i18n/text';
import { charactersData } from '../../data/characters';
import { artUrl } from '../art/artUrl';
import './Card.css';

const CHARACTER_TINT = Object.fromEntries(charactersData.map((c) => [c.id, c.color]));
const NEUTRAL_COLOR = '#8a7f70';

/** 卡片所屬角色的代表色；不屬於任何角色的中立卡用灰褐色。 */
export const heroColor = (card) => CHARACTER_TINT[card?.character] ?? NEUTRAL_COLOR;

/** 米色紙卡。只負責畫，點擊與拖曳由外層處理。 */
const Card = ({ card, disabled = false, selected = false, charged = false }) => {
  const art = artUrl('cards', card.id) ?? artUrl('cards', card.type);
  const classes = ['card', card.type, `rarity-${card.rarity}`, disabled && 'disabled', selected && 'selected', charged && 'charged'];
  return (
    <div className={classes.filter(Boolean).join(' ')} style={{ '--hero-color': heroColor(card) }} data-card={card.id}>
      <div className="card-header">
        {!card.unplayable && <span className="card-energy">{card.energy}</span>}
        <span className="card-name">{cardName(card)}</span>
      </div>
      <div className="card-art" aria-hidden="true" style={art ? { backgroundImage: `url(${art})` } : undefined} />
      <div className="card-description">{cardDesc(card)}</div>
      <div className="card-type">
        <span className="card-type-name">{cardTypeLabel(card.type, CARD_TYPE[card.type])}</span>
        <span className="card-gem" aria-hidden="true" />
        <span className="card-rarity">{cardRarityLabel(card.rarity, CARD_RARITY[card.rarity])}</span>
      </div>
    </div>
  );
};

export default Card;
