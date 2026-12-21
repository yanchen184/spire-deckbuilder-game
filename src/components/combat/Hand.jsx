import React from 'react';
import Card from './Card';
import './Hand.css';
import { tr } from '../../i18n';

const Hand = ({ cards, onCardPlay, energy, locked = false }) => {
  if (!cards || cards.length === 0) {
    return <div className="empty-hand">{tr('沒有手牌', 'No cards in hand')}</div>;
  }

  return (
    <div className="hand">
      {cards.map((card, index) => (
        <div 
          key={card.instanceId || `${card.id}-${index}`}
          className="card-container"
          style={{
            '--fan-angle': `${-10 + (index * (20 / (cards.length - 1 || 1)))}deg`,
            zIndex: index
          }}
        >
          <Card 
            card={card} 
            onClick={() => onCardPlay(card)} 
            disabled={locked || card.unplayable || energy < card.energy}
          />
        </div>
      ))}
    </div>
  );
};

export default Hand;
