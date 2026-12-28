import React from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { cardById } from '../../data/cards';
import { eventById } from '../../data/events';
import { potionById } from '../../data/potions';
import { RELICS } from '../../game/relics';
import { canChoose } from '../../game/journey';
import { tr } from '../../i18n';
import { potionDesc, potionName, relicDesc, relicName } from '../../i18n/text';
import Card from '../combat/Card';
import Icon from '../art/Icon';
import { artUrl } from '../art/artUrl';
import RunBar from '../run/RunBar';
import Loot from '../run/Loot';
import { effectText } from '../run/runText';
import './StoryScreen.css';

const Outcome = ({ outcome }) => {
  const { gold, hp, maxHp, cardId, relicId, potionId, removedStrike } = outcome;
  const relic = RELICS[relicId];
  const potion = potionById(potionId);
  return (
    <div className="story-outcome">
      <p>{effectText({ gold, hp, maxHp, removeStrike: removedStrike })}</p>
      <div className="story-loot">
        {cardId && <Card card={cardById(cardId)} />}
        {relic && <Loot kind="relics" id={relic.id} name={relicName(relic)} text={relicDesc(relic)} />}
        {potion && <Loot kind="potions" id={potion.id} name={potionName(potion)} text={potionDesc(potion)} />}
      </div>
    </div>
  );
};

/** 選項選不了的原因。 */
const lockedText = (state, { effect }) => {
  if (state.gold + (effect.gold ?? 0) < 0) return tr('金幣不足', 'Not enough gold');
  if (effect.removeStrike) return tr('沒有可以移除的燼火斬', 'No Ember Strike to remove');
  return tr('藥水袋滿了', 'Potion belt is full');
};

const EventScreen = () => {
  const state = useGameContext();
  const event = eventById(state.event.id);
  const { outcome } = state.event;
  return (
    <div className="story-screen event-screen">
      <RunBar />
      <div className="story-body">
        <img className="story-art" src={artUrl('scenes', event.id)} alt="" draggable="false" />
        <div className="story-text">
          <h2>{tr(...event.title)}</h2>
          <p>{tr(...event.text)}</p>
          {outcome ? (
            <>
              <Outcome outcome={outcome} />
              <button type="button" className="continue-button" onClick={state.continueAdventure}>{tr('繼續往上', 'Climb on')}</button>
            </>
          ) : (
            <div className="story-choices">
              {event.choices.map((choice) => {
                const allowed = canChoose(state, choice);
                return (
                  <button key={choice.id} type="button" className="story-choice" disabled={!allowed} onClick={() => state.chooseEvent(choice.id)}>
                    <strong>{tr(...choice.label)}</strong>
                    <span>{effectText(choice.effect)}{!allowed && ` · ${lockedText(state, choice)}`}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventScreen;
