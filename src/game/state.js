import { cardsData } from '../data/cards.js';
import { HAND_LIMIT, MAX_ENERGY } from './rules.js';
import { createRng } from './rng.js';

export const GAME_STATE = {
  START: 'start',
  MAP: 'map',
  COMBAT: 'combat',
  VICTORY: 'victory',
  REST: 'rest',
  SHOP: 'shop',
  EVENT: 'event',
  GAME_OVER: 'game_over',
  CLEARED: 'cleared'
};

export const ACTION_TYPES = {
  INIT_GAME: 'INIT_GAME',
  SELECT_CHARACTER: 'SELECT_CHARACTER',
  START_GAME: 'START_GAME',
  ENTER_NODE: 'ENTER_NODE',
  PLAY_CARD: 'PLAY_CARD',
  USE_POTION: 'USE_POTION',
  END_TURN: 'END_TURN',
  ENEMY_ACTION: 'ENEMY_ACTION',
  START_PLAYER_TURN: 'START_PLAYER_TURN',
  CHOOSE_REWARD_CARD: 'CHOOSE_REWARD_CARD',
  CONTINUE_ADVENTURE: 'CONTINUE_ADVENTURE',
  REST: 'REST',
  TEMPER: 'TEMPER',
  BUY_ITEM: 'BUY_ITEM',
  REMOVE_CARD: 'REMOVE_CARD',
  EVENT_CHOICE: 'EVENT_CHOICE',
  GRANT_BONUS_PICK: 'GRANT_BONUS_PICK',
  CHOOSE_BONUS_CARD: 'CHOOSE_BONUS_CARD',
  REST_BONUS: 'REST_BONUS',
  REVIVE: 'REVIVE'
};

export const initialState = {
  gameState: GAME_STATE.START,
  seed: null,
  rng: 0,
  nextCardId: 1,
  nextLogId: 1,
  player: null,
  selectedCharacterId: null,
  energy: 0,
  maxEnergy: MAX_ENERGY,
  bankedEnergy: 0,
  deck: [],
  hand: [],
  drawPile: [],
  discardPile: [],
  exhaustPile: [],
  enemies: [],
  encounter: null,
  lastEncounter: null,
  fx: null,
  turn: 0,
  isPlayerTurn: true,
  combatLog: [],
  floor: 0,
  gold: 0,
  map: null,
  nodeId: null,
  visited: [],
  potions: [],
  removals: 0,
  shop: null,
  event: null,
  seenEvents: [],
  reward: null,
  revived: false
};

/** 用 state.rng 建產生器執行 fn，再把用過的亂數狀態寫回 fn 回傳的狀態。 */
export const withRng = (state, fn) => {
  const rng = createRng(state.rng);
  const next = fn(rng);
  return { ...next, rng: rng.state() };
};

/** 紀錄最新的在最前面；messages 依發生順序傳入。 */
export const appendLog = (state, messages) => {
  const entries = messages.map((message, i) => ({ id: state.nextLogId + i, turn: state.turn, message }));
  return {
    ...state,
    combatLog: [...entries.reverse(), ...state.combatLog],
    nextLogId: state.nextLogId + messages.length
  };
};

export const newCards = (state, cardIds) => ({
  cards: cardIds.map((cardId, i) => ({ ...cardsData.find((c) => c.id === cardId), instanceId: `c${state.nextCardId + i}` })),
  nextCardId: state.nextCardId + cardIds.length
});

export const addToDeck = (state, cardIds) => {
  const { cards, nextCardId } = newCards(state, cardIds);
  return { ...state, nextCardId, deck: [...state.deck, ...cards] };
};

/** 抽 count 張；手牌滿 HAND_LIMIT 張就停，抽牌堆空了把棄牌堆洗回來。 */
export const drawCards = (state, count) => withRng(state, (rng) => {
  let hand = [...state.hand];
  let drawPile = [...state.drawPile];
  let discardPile = [...state.discardPile];
  for (let i = 0; i < count && hand.length < HAND_LIMIT; i += 1) {
    if (drawPile.length === 0) {
      if (discardPile.length === 0) break;
      drawPile = rng.shuffle(discardPile);
      discardPile = [];
    }
    hand = [...hand, drawPile[0]];
    drawPile = drawPile.slice(1);
  }
  return { ...state, hand, drawPile, discardPile };
});
