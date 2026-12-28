import { ACTION_TYPES, GAME_STATE, gameReducer, initialState } from './reducer.js';
import { attackDamage } from './rules.js';
import { applyCard, livingEnemies } from './cardEffects.js';
import { canPlay } from './combat.js';
import { buyBlocker, canChoose, removeBlocker } from './journey.js';
import { findNode, reachableNodes } from './map.js';
import { relicsOf } from './relics.js';
import { createRng } from './rng.js';
import { cardById } from '../data/cards.js';
import { eventById } from '../data/events.js';
import { potionById } from '../data/potions.js';

/**
 * 無頭自我對戰用的三種玩家：
 * - strong：每張牌先試算結果再挑最好的，依血量與金幣選路，獎勵與商店挑評分高的牌。
 * - mixed：出牌與選路同 strong，但獎勵牌隨機拿，用來比較單張牌的強弱。
 * - weak：出牌、選路、獎勵全部隨機。
 * 都只讀玩家看得到的資訊（手牌、能量、敵人意圖與狀態、牌組內容），不讀抽牌堆順序或亂數狀態。
 */

const intentDamage = (enemy, player) => (enemy.intent?.damage === undefined
  ? 0
  : attackDamage(enemy.intent.damage, enemy, player) * (enemy.intent.hits ?? 1));

const incoming = (player, enemies) => enemies.reduce((sum, enemy) => sum + intentDamage(enemy, player), 0);

/** 每點能力值幾分；能力牌越早打越值得。 */
const POWER_VALUE = { pyre_oath: 2, ashen_mail: 2, spikes: 3, banked_wall: 0.6, smolder: 8, keen_rhythm: 9, boiler: 7, relief_port: 1.8, sentry: 2.6 };

/** 局面評分：敵人剩餘生命越少、自己擋得越滿越高。 */
const evaluate = ({ player, enemies }) => {
  const alive = livingEnemies(enemies);
  const loss = Math.max(0, incoming(player, alive) - player.block);
  const spare = Math.max(0, player.block - incoming(player, alive));
  const danger = loss >= player.currentHealth ? 400 : 0;
  const foes = alive.reduce((sum, enemy) => sum + 14 + enemy.currentHealth + enemy.block * 0.5
    - Math.min(enemy.currentHealth, (enemy.burn ?? 0) * 1.6)
    - Math.min(enemy.vulnerable ?? 0, 3) * 3.5 - Math.min(enemy.weak ?? 0, 3) * 2, 0);
  const powers = Object.entries(player.powers ?? {}).reduce((sum, [id, n]) => sum + (POWER_VALUE[id] ?? 0) * n, 0);
  return -foes - loss * 1.5 - danger + Math.min(spare, 12) * 0.12
    + player.strength * 7 + player.dexterity * 6 + (player.pressure ?? 0) * 1.9 + (player.blockNextTurn ?? 0) * 0.8 + powers;
};

const utility = (card, state) => {
  const others = state.hand.length - 1;
  const comboDraw = card.comboDraw && state.player.cardsThisTurn >= card.comboAfter ? card.comboDraw : 0;
  const draws = (card.draw ?? 0) + comboDraw + (card.drawChain ? 1.6 : 0);
  const fuel = state.hand.find((c) => c.instanceId !== card.instanceId);
  const fed = card.exhaustOther && fuel ? (fuel.unplayable ? 4 : -5) : 0;
  return draws * 4.5 + (card.energyGain ?? 0) * 6 * (others > state.energy ? 1 : 0.2) + fed;
};

const cardScore = (card, uid, state, base) =>
  evaluate(applyCard({ player: state.player, enemies: state.enemies, events: [], messages: [] }, card, uid)) - base + utility(card, state) - card.energy * 1.5;

/** 手上最值得打的 { card, targetId, score }；沒有值得打的回傳 null。 */
const bestPlay = (state) => {
  const base = evaluate(state);
  const seen = new Set();
  let best = null;
  state.hand.forEach((card) => {
    if (seen.has(card.id) || !canPlay(state, card)) return;
    seen.add(card.id);
    const targets = card.target === 'enemy' ? livingEnemies(state.enemies).map((enemy) => enemy.uid) : [undefined];
    targets.forEach((targetId) => {
      const score = cardScore(card, targetId, state, base);
      if (score > 0 && (!best || score > best.score)) best = { card, targetId, score };
    });
  });
  return best;
};

/** 評估一張還沒拿到的牌：放進一個有代表性的戰況裡試打。 */
const draftValue = (id, player) => {
  const card = { ...cardById(id), instanceId: 'draft' };
  const steam = player.id === 'steamwright' ? 4 : 0;
  const enemy = (uid, damage) => ({ uid, id: 'x', name: 'x', currentHealth: 45, maxHealth: 45, block: 0, strength: 0, vulnerable: 0, weak: 0, burn: player.id === 'ashwalker' ? 3 : 0, intent: { damage } });
  const score = (enemies) => {
    const state = {
      player: { ...player, block: 6, strength: 0, dexterity: 0, vulnerable: 0, weak: 0, pressure: steam, cardsThisTurn: 2, attacksThisTurn: 1, exhausted: 1, powers: {} },
      enemies,
      hand: [card, { instanceId: 'f' }, { instanceId: 'g' }],
      energy: 3
    };
    return cardScore(card, 'a', state, evaluate(state));
  };
  return score([enemy('a', 14)]) * 0.7 + score([enemy('a', 12), enemy('b', 6)]) * 0.3 - (card.exhaust ? 2 : 0) - card.energy * 6;
};

const potionPlay = (state) => {
  const alive = livingEnemies(state.enemies);
  const { player } = state;
  const loss = incoming(player, alive) - player.block;
  const hard = state.encounter !== 'easy';
  const index = state.potions.findIndex((id) => {
    const potion = potionById(id);
    if (potion.block) return loss >= 12 || loss >= player.currentHealth;
    if (potion.heal) return player.currentHealth < player.maxHealth * 0.45;
    return hard && (potion.damage || state.turn <= 2);
  });
  if (index < 0) return null;
  return { type: ACTION_TYPES.USE_POTION, payload: index, targetId: alive[0].uid };
};

const nodeValue = (state, id, depth = 2) => {
  const node = findNode(state.map, id);
  const health = state.player.currentHealth / state.player.maxHealth;
  const own = {
    combat: health > 0.5 ? 4 : 1,
    elite: health > 0.7 ? 8 : -8,
    event: 5,
    shop: state.gold >= 100 ? 9 : 2,
    rest: 5,
    boss: 0
  }[node.type];
  if (depth === 0 || node.next.length === 0) return own;
  return own + 0.8 * Math.max(...node.next.map((next) => nodeValue(state, next, depth - 1)));
};

const choiceValue = (state, { effect }) => {
  const frail = state.player.currentHealth < state.player.maxHealth * 0.5;
  const missing = state.player.maxHealth - state.player.currentHealth;
  const hp = effect.hp > 0 ? Math.min(effect.hp, missing) : effect.hp ?? 0;
  return hp * (frail ? 1.6 : 0.8) + (effect.gold ?? 0) * 0.2 + (effect.maxHp ?? 0) * 1.4
    + (effect.relic ? 18 : 0) + (effect.card ? 6 : 0) + (effect.potion ? 6 : 0) + (effect.removeStrike ? 8 : 0);
};

const topBy = (items, value) => items.reduce((best, item) => {
  const score = value(item);
  return !best || score > best.score ? { item, score } : best;
}, null)?.item;

const shopStep = (state) => {
  const strike = state.deck.find((card) => card.id === 'ember_strike' || card.id === 'soot');
  if (strike && !removeBlocker(state)) return { type: ACTION_TYPES.REMOVE_CARD, payload: strike.instanceId };
  const worth = (item) => {
    if (item.kind === 'relic') return 30;
    return item.kind === 'potion' ? 10 : draftValue(item.id, state.player) * (item.sale ? 1.6 : 1);
  };
  const options = state.shop.items.map((item, index) => ({ item, index })).filter(({ item }) => !buyBlocker(state, item) && worth(item) > 5);
  const pick = topBy(options, ({ item }) => worth(item));
  return pick ? { type: ACTION_TYPES.BUY_ITEM, payload: pick.index } : { type: ACTION_TYPES.CONTINUE_ADVENTURE };
};

const makeStrong = (rng, randomDraft) => ({
  fight: (state) => {
    const potion = potionPlay(state);
    if (potion) return potion;
    const play = bestPlay(state);
    return play ? { type: ACTION_TYPES.PLAY_CARD, payload: play.card, targetId: play.targetId } : null;
  },
  draft: (choices, state) => (randomDraft ? rng.pick(choices) : topBy(choices, (id) => draftValue(id, state.player) + rng.next() * 6)),
  route: (state, ids) => topBy(ids, (id) => nodeValue(state, id)),
  shop: shopStep,
  rest: ({ player }) => (player.currentHealth > player.maxHealth * 0.85 ? ACTION_TYPES.TEMPER : ACTION_TYPES.REST),
  event: (state, choices) => topBy(choices, (choice) => choiceValue(state, choice))
});

const makeWeak = (rng) => ({
  fight: (state) => {
    const playable = state.hand.filter((card) => canPlay(state, card));
    if (playable.length === 0 || rng.chance(0.15)) return null;
    return { type: ACTION_TYPES.PLAY_CARD, payload: rng.pick(playable), targetId: rng.pick(livingEnemies(state.enemies)).uid };
  },
  draft: (choices) => rng.pick(choices),
  route: (_, ids) => rng.pick(ids),
  shop: (state) => {
    const open = state.shop.items.map((item, index) => ({ item, index })).filter(({ item }) => !buyBlocker(state, item));
    return open.length > 0 && rng.chance(0.6) ? { type: ACTION_TYPES.BUY_ITEM, payload: rng.pick(open).index } : { type: ACTION_TYPES.CONTINUE_ADVENTURE };
  },
  rest: () => ACTION_TYPES.REST,
  event: (_, choices) => rng.pick(choices)
});

const BOTS = { strong: (rng) => makeStrong(rng, false), mixed: (rng) => makeStrong(rng, true), weak: makeWeak };

const END_ROUND = [ACTION_TYPES.END_TURN, ACTION_TYPES.ENEMY_ACTION, ACTION_TYPES.START_PLAYER_TURN];

/** 目前局面 bot 要做的動作（一到多個）；局已結束回傳空陣列。 */
const decide = (player, state) => {
  switch (state.gameState) {
    case GAME_STATE.COMBAT: {
      const action = player.fight(state);
      return action ? [action] : END_ROUND.map((type) => ({ type }));
    }
    case GAME_STATE.MAP:
      return [{ type: ACTION_TYPES.ENTER_NODE, payload: player.route(state, reachableNodes(state.map, state.nodeId)) }];
    case GAME_STATE.VICTORY:
      return state.reward.cardChoices.length > 0 && !state.reward.pickedCardId
        ? [{ type: ACTION_TYPES.CHOOSE_REWARD_CARD, payload: player.draft(state.reward.cardChoices, state) }]
        : [{ type: ACTION_TYPES.CONTINUE_ADVENTURE }];
    case GAME_STATE.SHOP:
      return [player.shop(state)];
    case GAME_STATE.REST:
      return [{ type: player.rest(state) }];
    case GAME_STATE.EVENT:
      return state.event.outcome
        ? [{ type: ACTION_TYPES.CONTINUE_ADVENTURE }]
        : [{ type: ACTION_TYPES.EVENT_CHOICE, payload: player.event(state, eventById(state.event.id).choices.filter((c) => canChoose(state, c))).id }];
    default:
      return [];
  }
};

const count = (counts, id) => ({ ...counts, [id]: (counts[id] ?? 0) + 1 });

const START_STATS = { cardsPlayed: {}, offered: {}, picked: {}, bought: {}, turns: 0, turnsPerCombat: [], cardsPerTurn: 0, maxCardsPerTurn: 0, shops: 0 };

const track = (stats, before, after, action) => {
  let next = stats;
  if (action.type === ACTION_TYPES.PLAY_CARD) {
    const cardsPerTurn = stats.cardsPerTurn + 1;
    next = { ...next, cardsPerTurn, maxCardsPerTurn: Math.max(stats.maxCardsPerTurn, cardsPerTurn), cardsPlayed: count(stats.cardsPlayed, action.payload.id) };
  }
  if (action.type === ACTION_TYPES.END_TURN) next = { ...next, cardsPerTurn: 0, turns: stats.turns + 1 };
  if (action.type === ACTION_TYPES.CHOOSE_REWARD_CARD) {
    next = { ...next, offered: before.reward.cardChoices.reduce(count, stats.offered), picked: count(stats.picked, action.payload) };
  }
  if (action.type === ACTION_TYPES.BUY_ITEM) next = { ...next, bought: count(stats.bought, before.shop.items[action.payload].id) };
  if (before.gameState === GAME_STATE.MAP && after.gameState === GAME_STATE.SHOP) next = { ...next, shops: stats.shops + 1 };
  if (before.gameState === GAME_STATE.COMBAT && after.gameState !== GAME_STATE.COMBAT) {
    next = { ...next, turnsPerCombat: [...next.turnsPerCombat, after.turn], cardsPerTurn: 0 };
  }
  return next;
};

/**
 * 跑一整局，回傳結果與過程統計。
 * onStep 在每個 action 之後收到新狀態，測試用來檢查不變量。
 * @param {{ seed: number, characterId: string, bot: 'strong' | 'mixed' | 'weak', maxActions?: number, onStep?: (state: object) => void }} options
 */
export const playRun = ({ seed, characterId, bot, maxActions = 8000, onStep = () => {} }) => {
  const player = BOTS[bot](createRng(seed ^ 0x9e3779b9));
  let state = gameReducer(initialState, { type: ACTION_TYPES.SELECT_CHARACTER, payload: characterId });
  state = gameReducer(state, { type: ACTION_TYPES.START_GAME, payload: { seed } });
  let stats = START_STATS;
  for (let actions = 0; actions < maxActions;) {
    const plan = decide(player, state);
    if (plan.length === 0) break;
    for (const action of plan) {
      const next = gameReducer(state, action);
      if (next === state && plan.length === 1) throw new Error(`${state.gameState} 不接受 ${action.type}`);
      stats = track(stats, state, next, action);
      state = next;
      actions += 1;
      onStep(state);
    }
  }
  return {
    ...stats,
    won: state.gameState === GAME_STATE.CLEARED,
    floor: state.floor,
    hp: state.player.currentHealth,
    relics: relicsOf(state.player).length,
    deckSize: state.deck.length,
    finalState: state
  };
};
