import { charactersData } from '../data/characters.js';
import { randomSeed } from './rng.js';
import { endTurn, enemyAction, playCard, revive, startPlayerTurn, usePotion } from './combat.js';
import {
  REST_BONUS_HEAL_RATIO, REST_HEAL_RATIO, buyItem, chooseBonusCard, chooseEvent, chooseRewardCard, continueAdventure,
  enterNode, grantBonusPick, openAct, removeCard, restWith, temper
} from './journey.js';
import { ACTION_TYPES, GAME_STATE, initialState, newCards } from './state.js';

export { ACTION_TYPES, GAME_STATE, initialState } from './state.js';
export { REVIVE_HEALTH_RATIO, resolveIntent } from './combat.js';
export { REST_BONUS_HEAL_RATIO, REST_HEAL_RATIO, TEMPER_HEALTH } from './journey.js';
export { TOTAL_FLOORS } from './map.js';

/** 畫面只需要各牌堆張數；本機與大廳模式都用這個形狀。 */
export const pileCounts = ({ deck = [], drawPile = [], discardPile = [], exhaustPile = [] }) => ({
  deck: deck.length,
  draw: drawPile.length,
  discard: discardPile.length,
  exhaust: exhaustPile.length
});

const selectCharacter = (state, characterId) => {
  if (state.gameState !== GAME_STATE.START) return state;
  const character = charactersData.find((c) => c.id === characterId);
  if (!character) return state;
  const { relic, startingDeck, ...base } = character;
  const { cards, nextCardId } = newCards(initialState, startingDeck);
  return {
    ...initialState,
    selectedCharacterId: characterId,
    player: {
      ...base,
      relics: [relic],
      currentHealth: character.maxHealth,
      block: 0,
      vulnerable: 0,
      weak: 0,
      strength: 0,
      dexterity: 0,
      blockNextTurn: 0,
      pressure: 0,
      powers: {},
      exhausted: 0,
      cardsThisTurn: 0,
      attacksThisTurn: 0,
      skillsThisTurn: 0,
      extraDraws: 0
    },
    deck: cards,
    nextCardId
  };
};

const startGame = (state, payload) => {
  if (state.gameState !== GAME_STATE.START || !state.player) return state;
  const seed = Number.isInteger(payload?.seed) ? payload.seed >>> 0 : randomSeed();
  return openAct({ ...state, seed, rng: seed, gold: 0 }, 1);
};

/** action = { type, payload, targetId }；targetId 只有出牌與用藥水時需要，是敵人的 uid。 */
export const gameReducer = (state, action) => {
  switch (action.type) {
    case ACTION_TYPES.INIT_GAME:
      return initialState;
    case ACTION_TYPES.SELECT_CHARACTER:
      return selectCharacter(state, action.payload);
    case ACTION_TYPES.START_GAME:
      return startGame(state, action.payload);
    case ACTION_TYPES.ENTER_NODE:
      return enterNode(state, action.payload);
    case ACTION_TYPES.PLAY_CARD:
      return playCard(state, action.payload, action.targetId);
    case ACTION_TYPES.USE_POTION:
      return usePotion(state, action.payload, action.targetId);
    case ACTION_TYPES.END_TURN:
      return endTurn(state);
    case ACTION_TYPES.ENEMY_ACTION:
      return enemyAction(state);
    case ACTION_TYPES.START_PLAYER_TURN:
      return startPlayerTurn(state);
    case ACTION_TYPES.CHOOSE_REWARD_CARD:
      return chooseRewardCard(state, action.payload);
    case ACTION_TYPES.CONTINUE_ADVENTURE:
      return continueAdventure(state);
    case ACTION_TYPES.REST:
      return restWith(state, REST_HEAL_RATIO);
    case ACTION_TYPES.REST_BONUS:
      return restWith(state, REST_BONUS_HEAL_RATIO);
    case ACTION_TYPES.TEMPER:
      return temper(state);
    case ACTION_TYPES.BUY_ITEM:
      return buyItem(state, action.payload);
    case ACTION_TYPES.REMOVE_CARD:
      return removeCard(state, action.payload);
    case ACTION_TYPES.EVENT_CHOICE:
      return chooseEvent(state, action.payload);
    case ACTION_TYPES.GRANT_BONUS_PICK:
      return grantBonusPick(state);
    case ACTION_TYPES.CHOOSE_BONUS_CARD:
      return chooseBonusCard(state, action.payload);
    case ACTION_TYPES.REVIVE:
      return revive(state);
    default:
      return state;
  }
};
