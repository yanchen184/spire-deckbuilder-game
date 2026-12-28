import React, { useEffect, useRef, useState } from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { TOTAL_FLOORS } from '../../game/reducer';
import { relicsOf } from '../../game/relics';
import { POTION_SLOTS, potionById } from '../../data/potions';
import { tr } from '../../i18n';
import { potionDesc, potionName, relicDesc, relicName } from '../../i18n/text';
import Icon from '../art/Icon';
import DeckView from './DeckView';
import { isMuted, setMuted, sfx } from '../combat/fx/sfx';
import './RunBar.css';

const Pop = ({ name, text, action, onClose }) => {
  const ref = useRef(null);
  useEffect(() => {
    const onDown = (e) => { if (!ref.current?.parentElement.contains(e.target)) onClose(); };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [onClose]);
  return (
    <div className="bar-pop" role="dialog" aria-label={name} ref={ref}>
      <strong>{name}</strong>
      <span>{text}</span>
      {action}
    </div>
  );
};

const MuteButton = () => {
  const [muted, setState] = useState(isMuted);
  const toggle = () => {
    setMuted(!muted);
    setState(!muted);
    if (muted) sfx('buff');
  };
  return (
    <button type="button" className="bar-button mute-button" aria-pressed={muted} onClick={toggle}>
      {muted ? tr('音效關', 'Sound off') : tr('音效開', 'Sound on')}
    </button>
  );
};

/** 每個途中畫面上方的狀態列：樓層、生命、金幣、遺物、藥水、牌組。onUsePotion 只有戰鬥中才傳。 */
const RunBar = ({ onUsePotion = null, showHealth = true, children = null }) => {
  const { player, floor, gold, potions = [], deck = [] } = useGameContext();
  const [open, setOpen] = useState(null);
  const [showDeck, setShowDeck] = useState(false);
  const close = () => setOpen(null);
  const toggle = (key) => setOpen((cur) => (cur === key ? null : key));

  const useAction = (index) => onUsePotion && (
    <button type="button" className="bar-use" onClick={() => { close(); onUsePotion(index); }}>{tr('使用', 'Use')}</button>
  );

  return (
    <div className="run-bar">
      <span className="bar-floor">{floor === 0 ? tr('長階入口', 'Foot of the stair') : tr(`第 ${floor} / ${TOTAL_FLOORS} 層`, `Floor ${floor} / ${TOTAL_FLOORS}`)}</span>
      {showHealth && <span className="bar-health" title={tr('生命', 'HP')}>♥ {player.currentHealth} / {player.maxHealth}</span>}
      <span className="bar-gold" title={tr('金幣', 'Gold')}><Icon id="gold" label={tr('金幣', 'Gold')} />{gold}</span>
      <span className="bar-relics" aria-label={tr('遺物', 'Relics')}>
        {relicsOf(player).map((relic) => (
          <span key={relic.id} className="bar-slot">
            <button type="button" className="bar-item player-relic" title={`${relicName(relic)}：${relicDesc(relic)}`} aria-label={relicName(relic)} onClick={() => toggle(relic.id)}>
              <Icon kind="relics" id={relic.id} />
            </button>
            {open === relic.id && <Pop name={relicName(relic)} text={relicDesc(relic)} onClose={close} />}
          </span>
        ))}
      </span>
      <span className="bar-potions" aria-label={tr('藥水', 'Potions')}>
        {Array.from({ length: POTION_SLOTS }, (_, i) => {
          const potion = potionById(potions[i]);
          const key = `potion-${i}`;
          if (!potion) return <span key={key} className="bar-item potion-empty" title={tr('空的藥水格', 'Empty potion slot')} />;
          return (
            <span key={key} className="bar-slot">
              <button type="button" className="bar-item potion" title={`${potionName(potion)}：${potionDesc(potion)}`} aria-label={potionName(potion)} onClick={() => toggle(key)}>
                <Icon kind="potions" id={potion.id} />
              </button>
              {open === key && <Pop name={potionName(potion)} text={potionDesc(potion)} action={useAction(i)} onClose={close} />}
            </span>
          );
        })}
      </span>
      <span className="bar-end">
        {children}
        {deck.length > 0 && (
          <button type="button" className="bar-button deck-view-button" onClick={() => setShowDeck(true)}>{tr(`牌組 ${deck.length}`, `Deck ${deck.length}`)}</button>
        )}
        <MuteButton />
      </span>
      {showDeck && <DeckView deck={deck} title={tr(`你的牌組・${deck.length} 張`, `Your deck · ${deck.length} cards`)} onClose={() => setShowDeck(false)} />}
    </div>
  );
};

export default RunBar;
