import { eventsData, eventById } from '../data/events.js';
import { POTION_SLOTS, potionsData } from '../data/potions.js';
import { pickCards } from './rewards.js';
import { startCombat } from './combat.js';
import { ACTS, actOfFloor, createAct, findNode, reachableNodes } from './map.js';
import { MIN_DECK_SIZE, createShop, removalPrice } from './shop.js';
import { gainRelic, unownedRelics } from './relics.js';
import { GAME_STATE, addToDeck, withRng } from './state.js';

export const REST_HEAL_RATIO = 0.35;
export const REST_BONUS_HEAL_RATIO = 0.7;
/** 歇腳處改選「鍛體」時增加的最大生命。 */
export const TEMPER_HEALTH = 6;
/** 打倒前兩段首領後，上到下一段時回復的生命比例。 */
export const ACT_HEAL_RATIO = 0.4;

const EMPTY_TABLE = { enemies: [], reward: null, shop: null, event: null, fx: null, hand: [], drawPile: [], discardPile: [], exhaustPile: [], combatLog: [] };

export const openAct = (state, act) => withRng(state, (rng) => ({
  ...state, ...EMPTY_TABLE, gameState: GAME_STATE.MAP, map: createAct(rng, act), nodeId: null, visited: []
}));

const heal = (player, amount) => ({ ...player, currentHealth: Math.max(1, Math.min(player.maxHealth, player.currentHealth + amount)) });

const openEvent = (state) => withRng(state, (rng) => {
  const fresh = eventsData.filter((event) => !state.seenEvents.includes(event.id));
  const { id } = rng.pick(fresh.length > 0 ? fresh : eventsData);
  return { ...state, gameState: GAME_STATE.EVENT, event: { id, outcome: null }, seenEvents: [...state.seenEvents, id] };
});

const OPEN = {
  combat: (state) => startCombat(state, 'easy'),
  elite: (state) => startCombat(state, 'elite'),
  boss: (state) => startCombat(state, 'boss'),
  rest: (state) => ({ ...state, gameState: GAME_STATE.REST }),
  shop: (state) => withRng(state, (rng) => ({ ...state, gameState: GAME_STATE.SHOP, shop: createShop(rng, state.player) })),
  event: openEvent
};

export const enterNode = (state, nodeId) => {
  if (state.gameState !== GAME_STATE.MAP || !reachableNodes(state.map, state.nodeId).includes(nodeId)) return state;
  const node = findNode(state.map, nodeId);
  return OPEN[node.type]({ ...state, ...EMPTY_TABLE, nodeId, floor: node.floor, visited: [...state.visited, nodeId] });
};

/** 回到地圖；剛打倒一段的首領就換下一段並回復生命。 */
const backToMap = (state) => {
  if (findNode(state.map, state.nodeId)?.type !== 'boss') return { ...state, ...EMPTY_TABLE, gameState: GAME_STATE.MAP };
  const { player } = state;
  const next = { ...state, player: heal(player, Math.floor(player.maxHealth * ACT_HEAL_RATIO)) };
  return openAct(next, Math.min(ACTS, actOfFloor(state.floor) + 1));
};

const canLeave = (state) =>
  state.gameState === GAME_STATE.VICTORY || state.gameState === GAME_STATE.SHOP || (state.gameState === GAME_STATE.EVENT && Boolean(state.event.outcome));

export const continueAdventure = (state) => (canLeave(state) ? backToMap(state) : state);

export const restWith = (state, ratio) => {
  if (state.gameState !== GAME_STATE.REST) return state;
  return backToMap({ ...state, player: heal(state.player, Math.floor(state.player.maxHealth * ratio)) });
};

export const temper = (state) => {
  if (state.gameState !== GAME_STATE.REST) return state;
  const { player } = state;
  return backToMap({ ...state, player: { ...player, maxHealth: player.maxHealth + TEMPER_HEALTH, currentHealth: player.currentHealth + TEMPER_HEALTH } });
};

export const chooseRewardCard = (state, cardId) => {
  const { reward } = state;
  if (state.gameState !== GAME_STATE.VICTORY || !reward || reward.pickedCardId) return state;
  if (!reward.cardChoices.includes(cardId)) return state;
  return { ...addToDeck(state, [cardId]), reward: { ...reward, pickedCardId: cardId } };
};

/** 選完一張獎勵卡後，再開放從剩下的選項多拿一張（每場勝利一次）。 */
export const grantBonusPick = (state) => {
  const { reward } = state;
  if (state.gameState !== GAME_STATE.VICTORY || !reward?.pickedCardId || reward.bonusPick) return state;
  if (!reward.cardChoices.some((id) => id !== reward.pickedCardId)) return state;
  return { ...state, reward: { ...reward, bonusPick: { pickedCardId: null } } };
};

export const chooseBonusCard = (state, cardId) => {
  const { reward } = state;
  if (state.gameState !== GAME_STATE.VICTORY || !reward?.bonusPick || reward.bonusPick.pickedCardId) return state;
  if (!reward.cardChoices.includes(cardId) || cardId === reward.pickedCardId) return state;
  return { ...addToDeck(state, [cardId]), reward: { ...reward, bonusPick: { pickedCardId: cardId } } };
};

const RECEIVE = {
  card: (state, id) => addToDeck(state, [id]),
  relic: (state, id) => ({ ...state, player: gainRelic(state.player, id) }),
  potion: (state, id) => ({ ...state, potions: [...state.potions, id] })
};

/** 買不下的原因：sold 已售出、gold 金幣不足、full 藥水袋滿了；可以買則回傳 null。 */
export const buyBlocker = (state, item) => {
  if (!item || item.sold) return 'sold';
  if (state.gold < item.price) return 'gold';
  return item.kind === 'potion' && state.potions.length >= POTION_SLOTS ? 'full' : null;
};

export const buyItem = (state, index) => {
  if (state.gameState !== GAME_STATE.SHOP || !Number.isInteger(index)) return state;
  const item = state.shop.items[index];
  if (buyBlocker(state, item)) return state;
  const paid = {
    ...state,
    gold: state.gold - item.price,
    shop: { ...state.shop, items: state.shop.items.map((other, i) => (i === index ? { ...other, sold: true } : other)) }
  };
  return RECEIVE[item.kind](paid, item.id);
};

/** 不能刪卡的原因：used 這家店刪過了、gold 金幣不足、deck 牌組太薄；可以刪則回傳 null。 */
export const removeBlocker = (state) => {
  if (!state.shop || state.shop.removed) return 'used';
  if (state.gold < removalPrice(state.player, state.removals)) return 'gold';
  return state.deck.length <= MIN_DECK_SIZE ? 'deck' : null;
};

export const removeCard = (state, instanceId) => {
  if (state.gameState !== GAME_STATE.SHOP || removeBlocker(state)) return state;
  if (!state.deck.some((card) => card.instanceId === instanceId)) return state;
  return {
    ...state,
    gold: state.gold - removalPrice(state.player, state.removals),
    deck: state.deck.filter((card) => card.instanceId !== instanceId),
    removals: state.removals + 1,
    shop: { ...state.shop, removed: true }
  };
};

const isStrike = (card) => card.id === 'ember_strike';

/** 事件選項能不能選：付得起金幣，要移除的牌還在牌組裡，藥水袋有空位。 */
export const canChoose = (state, choice) => {
  const { gold = 0, removeStrike, potion } = choice.effect;
  if (state.gold + gold < 0) return false;
  if (removeStrike && (!state.deck.some(isStrike) || state.deck.length <= MIN_DECK_SIZE)) return false;
  return !potion || state.potions.length < POTION_SLOTS;
};

export const chooseEvent = (state, choiceId) => {
  if (state.gameState !== GAME_STATE.EVENT || state.event.outcome) return state;
  const choice = eventById(state.event.id).choices.find((c) => c.id === choiceId);
  if (!choice || !canChoose(state, choice)) return state;
  const { gold = 0, hp = 0, maxHp = 0, card, relic, potion, removeStrike } = choice.effect;
  return withRng(state, (rng) => {
    const grown = { ...state.player, maxHealth: state.player.maxHealth + maxHp, currentHealth: state.player.currentHealth + maxHp };
    const player = heal(grown, hp);
    const relicPool = relic ? unownedRelics(player) : [];
    const outcome = {
      choiceId,
      gold,
      hp: player.currentHealth - state.player.currentHealth,
      maxHp,
      cardId: card ? pickCards(rng, player.id, { [card]: 1 }, 1)[0] : null,
      relicId: relicPool.length > 0 ? rng.pick(relicPool) : null,
      potionId: potion ? rng.pick(potionsData).id : null,
      removedStrike: Boolean(removeStrike)
    };
    let next = { ...state, player, gold: state.gold + gold, event: { ...state.event, outcome } };
    if (outcome.cardId) next = RECEIVE.card(next, outcome.cardId);
    if (outcome.relicId) next = RECEIVE.relic(next, outcome.relicId);
    if (outcome.potionId) next = RECEIVE.potion(next, outcome.potionId);
    if (removeStrike) {
      const strike = next.deck.find(isStrike);
      next = { ...next, deck: next.deck.filter((c) => c !== strike) };
    }
    return next;
  });
};
