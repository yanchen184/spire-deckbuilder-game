import React, { useLayoutEffect, useRef, useState } from 'react';
import Card from './Card';
import './Hand.css';
import { tr } from '../../i18n';
import { cardSlot, computeHandLayout } from './handLayout';

/** Hand.css lays the hand out as a grid at this width; the measured layout applies above it. */
const GRID_QUERY = '(max-width: 768px)';
/** Space kept between a header strip and the card in front of it. */
const REVEAL_MARGIN = 2;

const measure = (hand) => {
  const cards = [...hand.querySelectorAll(':scope > .card-container > .card')];
  // Nothing to measure before the cards have a size (e.g. not laid out yet).
  if (cards.length === 0 || cards[0].offsetWidth === 0) return null;
  if (window.matchMedia(GRID_QUERY).matches) return null;
  const style = getComputedStyle(hand);
  const width = hand.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  if (width <= 0) return null;
  const reveal = Math.max(...cards.map((card) => {
    const header = card.querySelector('.card-header');
    return card.clientTop + header.offsetTop + header.offsetHeight;
  })) + REVEAL_MARGIN;
  return computeHandLayout({
    width,
    cardWidth: cards[0].offsetWidth,
    cardHeight: cards[0].offsetHeight,
    reveal,
    count: cards.length,
  });
};

const sameLayout = (a, b) => a === b || (a && b && Object.keys(a).every((key) => a[key] === b[key]));

const useHandLayout = (cards) => {
  const ref = useRef(null);
  const [layout, setLayout] = useState(null);

  useLayoutEffect(() => {
    const hand = ref.current;
    if (!hand) return undefined;
    const update = () => {
      const next = measure(hand);
      setLayout((prev) => (sameLayout(prev, next) ? prev : next));
    };
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(hand);
    return () => observer.disconnect();
  }, [cards]);

  return [ref, layout];
};

const slotStyle = (layout, index, count) => {
  if (!layout) return { '--fan-angle': `${-10 + (index * (20 / (count - 1 || 1)))}deg`, zIndex: index };
  const { left, top, zIndex } = cardSlot(layout, index);
  return { position: 'absolute', left, top, zIndex, transform: `scale(${layout.scale})`, transformOrigin: 'top left', margin: 0 };
};

const Hand = ({ cards, onCardPlay, energy, locked = false }) => {
  const [ref, layout] = useHandLayout(cards);

  if (!cards || cards.length === 0) {
    return <div className="empty-hand">{tr('沒有手牌', 'No cards in hand')}</div>;
  }

  return (
    <div
      ref={ref}
      className={`hand${layout ? ` hand-${layout.mode}` : ''}`}
      style={layout ? { height: layout.height } : undefined}
    >
      {cards.map((card, index) => (
        <div
          key={card.instanceId || `${card.id}-${index}`}
          className="card-container"
          style={slotStyle(layout, index, cards.length)}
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
