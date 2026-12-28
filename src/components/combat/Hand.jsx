import React, { useLayoutEffect, useRef, useState } from 'react';
import Card from './Card';
import './Hand.css';
import { tr } from '../../i18n';
import { cardDesc, cardName } from '../../i18n/text';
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

const slotStyle = (layout, index) => {
  if (!layout) return { zIndex: index };
  const { left, top, zIndex } = cardSlot(layout, index);
  return { position: 'absolute', left, top, zIndex, transform: `scale(${layout.scale})`, transformOrigin: 'top left', margin: 0 };
};

/** 目前打出會觸發加成的牌。 */
const isCharged = (card, player) =>
  Boolean((card.comboAfter && (player.cardsThisTurn ?? 0) >= card.comboAfter) || (card.ifBlock && player.block >= card.ifBlock));

/**
 * 手牌列。點一下選牌，再點一次或拖到場上打出；打不出的牌點了會說明原因。
 * @param {{ blockedReason: (card: object) => string | null }} props blockedReason 回傳打不出的原因，可以打則為 null
 */
const Hand = ({ cards, player, selectedId, sentId, drag, onSelect, blockedReason, locked = false }) => {
  const [ref, layout] = useHandLayout(cards);

  if (!cards || cards.length === 0) {
    return <div className="empty-hand">{tr('沒有手牌', 'No cards in hand')}</div>;
  }

  const choose = (card, el) => {
    if (!drag.wasDrag()) onSelect(card, el);
  };

  return (
    <div
      ref={ref}
      className={`hand${layout ? ` hand-${layout.mode}` : ''}${cards.length > 6 ? ' is-crowded' : ''}${drag.draggingId ? ' has-drag' : ''}`}
      style={layout ? { height: layout.height } : undefined}
    >
      {cards.map((card, index) => {
        const id = card.instanceId;
        const reason = blockedReason(card);
        const state = [id === selectedId && 'is-selected', id === drag.draggingId && 'is-dragging', id === sentId && 'is-sent'];
        return (
          <div
            key={id ?? `${card.id}-${index}`}
            className={['card-container', ...state].filter(Boolean).join(' ')}
            style={slotStyle(layout, index)}
            role="button"
            tabIndex={0}
            aria-disabled={locked || Boolean(reason)}
            aria-label={`${cardName(card)}：${cardDesc(card)}`}
            title={reason ?? undefined}
            onClick={(e) => choose(card, e.currentTarget)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              onSelect(card, e.currentTarget);
            }}
            {...drag.handlers(card)}
          >
            <Card card={card} disabled={locked || Boolean(reason)} selected={id === selectedId} charged={!reason && isCharged(card, player)} />
          </div>
        );
      })}
    </div>
  );
};

export default Hand;
