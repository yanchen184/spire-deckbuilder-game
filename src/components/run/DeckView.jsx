import React, { useEffect } from 'react';
import Card from '../combat/Card';
import { tr } from '../../i18n';
import { cardName } from '../../i18n/text';

/** 牌組清單對話框。有 onPick 時每張牌可以點（商店刪卡用），否則唯讀。 */
const DeckView = ({ deck, title, onClose, onPick }) => {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="deck-view" role="dialog" aria-modal="true" aria-label={title}>
      <div className="deck-view-head">
        <h2>{title}</h2>
        <button type="button" className="deck-view-close" onClick={onClose} autoFocus>{tr('關閉', 'Close')}</button>
      </div>
      <div className="deck-view-cards">
        {deck.map((card, index) => (onPick ? (
          <button key={card.instanceId ?? index} type="button" className="deck-view-slot is-pickable" aria-label={cardName(card)} onClick={() => onPick(card)}>
            <Card card={card} />
          </button>
        ) : (
          <div key={card.instanceId ?? index} className="deck-view-slot"><Card card={card} /></div>
        )))}
      </div>
    </div>
  );
};

export default DeckView;
