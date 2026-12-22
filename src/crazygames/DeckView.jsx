import React, { useEffect, useState } from 'react';
import { useGameContext } from '../contexts/GameContext';
import Card from '../components/combat/Card';
import { tr } from '../i18n';

const noop = () => {};

/** 工具列上的「牌組」按鈕與唯讀牌組清單；還沒選角（牌組為空）時不顯示。 */
const DeckView = () => {
  const { deck } = useGameContext();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!deck || deck.length === 0) return null;

  return (
    <>
      <button type="button" className="cg-ghost deck-view-button" onClick={() => setOpen(true)}>
        {tr(`牌組（${deck.length}）`, `Deck (${deck.length})`)}
      </button>
      {open && (
        <div className="deck-view" role="dialog" aria-modal="true" aria-label={tr('你的牌組', 'Your deck')}>
          <div className="deck-view-head">
            <h2>{tr(`你的牌組・${deck.length} 張`, `Your deck · ${deck.length} cards`)}</h2>
            <button type="button" className="cg-primary-sm deck-view-close" onClick={() => setOpen(false)}>
              {tr('關閉', 'Close')}
            </button>
          </div>
          <div className="deck-view-cards">
            {deck.map((card, index) => (
              <div key={`${card.id}-${index}`} className="deck-view-slot">
                <Card card={card} onClick={noop} />
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default DeckView;
