import { charactersData } from '../data/characters.js';
import { cardsData } from '../data/cards.js';
import { enemiesByDifficulty } from '../data/enemies.js';
import { BANKED_ENERGY_CAP, HAND_SIZE, MAX_ENERGY, absorbDamage, attackDamage, tickDebuffs } from './rules.js';
import { applyCard, pressureToBlock, triggerBurn } from './cardEffects.js';
import { createReward } from './rewards.js';
import { createRng, randomSeed } from './rng.js';
import { afterMove, reactToHpLoss, rollIntent, spawnEnemy } from './enemyMoves.js';
import { relicOf } from './relics.js';
import { tr } from '../i18n/index.js';
import { enemyName, moveName, relicName } from '../i18n/text.js';

export const GAME_STATE = {
  START: 'start',
  COMBAT: 'combat',
  VICTORY: 'victory',
  REST: 'rest',
  GAME_OVER: 'game_over',
  CLEARED: 'cleared'
};

export const ACTION_TYPES = {
  INIT_GAME: 'INIT_GAME',
  SELECT_CHARACTER: 'SELECT_CHARACTER',
  START_GAME: 'START_GAME',
  PLAY_CARD: 'PLAY_CARD',
  END_TURN: 'END_TURN',
  ENEMY_ACTION: 'ENEMY_ACTION',
  START_PLAYER_TURN: 'START_PLAYER_TURN',
  CHOOSE_REWARD_CARD: 'CHOOSE_REWARD_CARD',
  CONTINUE_ADVENTURE: 'CONTINUE_ADVENTURE',
  REST: 'REST',
  GRANT_BONUS_PICK: 'GRANT_BONUS_PICK',
  CHOOSE_BONUS_CARD: 'CHOOSE_BONUS_CARD',
  REST_BONUS: 'REST_BONUS',
  REVIVE: 'REVIVE'
};

/** 一局十一層：三場普通戰後第 4 層精英、第 5 與 9 層歇腳處、第 11 層首領。 */
export const FLOOR_PLAN = ['easy', 'easy', 'easy', 'elite', 'rest', 'easy', 'easy', 'easy', 'rest', 'easy', 'boss'];
export const REST_HEAL_RATIO = 0.35;
export const REST_BONUS_HEAL_RATIO = 0.7;
export const REVIVE_HEALTH_RATIO = 0.5;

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
  currentEnemy: null,
  lastEnemyId: null,
  turn: 0,
  isPlayerTurn: true,
  combatLog: [],
  floor: 0,
  gold: 0,
  reward: null,
  revived: false
};

/** 畫面只需要各牌堆張數；本機與大廳模式都用這個形狀。 */
export const pileCounts = ({ deck = [], drawPile = [], discardPile = [], exhaustPile = [] }) => ({
  deck: deck.length,
  draw: drawPile.length,
  discard: discardPile.length,
  exhaust: exhaustPile.length
});

/** 用 state.rng 建產生器執行 fn，再把用過的亂數狀態寫回 fn 回傳的狀態。 */
const withRng = (state, fn) => {
  const rng = createRng(state.rng);
  const next = fn(rng);
  return { ...next, rng: rng.state() };
};

/** 紀錄最新的在最前面；messages 依發生順序傳入。 */
const appendLog = (state, messages) => {
  const entries = messages.map((message, i) => ({ id: state.nextLogId + i, turn: state.turn, message }));
  return {
    ...state,
    combatLog: [...entries.reverse(), ...state.combatLog],
    nextLogId: state.nextLogId + messages.length
  };
};

const newCards = (state, cardIds) => ({
  cards: cardIds.map((cardId, i) => ({ ...cardsData.find((c) => c.id === cardId), instanceId: `c${state.nextCardId + i}` })),
  nextCardId: state.nextCardId + cardIds.length
});

const drawCards = (state, count) => withRng(state, (rng) => {
  let hand = [...state.hand];
  let drawPile = [...state.drawPile];
  let discardPile = [...state.discardPile];
  for (let i = 0; i < count; i += 1) {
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

const inCombat = (state) => state.gameState === GAME_STATE.COMBAT && state.currentEnemy !== null;

const selectCharacter = (state, characterId) => {
  if (state.gameState !== GAME_STATE.START) return state;
  const character = charactersData.find((c) => c.id === characterId);
  if (!character) return state;
  const { cards, nextCardId } = newCards(initialState, character.startingDeck);
  return {
    ...initialState,
    selectedCharacterId: characterId,
    player: {
      ...character,
      currentHealth: character.maxHealth,
      block: 0,
      vulnerable: 0,
      weak: 0,
      strength: 0,
      dexterity: 0,
      blockNextTurn: 0,
      pressure: 0,
      cardsThisTurn: 0,
      attacksThisTurn: 0
    },
    deck: cards,
    nextCardId
  };
};

const COMBAT_LABEL = { easy: ['戰鬥', 'Combat'], elite: ['精英戰', 'Elite combat'], boss: ['首領戰', 'Boss combat'] };

/** 每回合開始時歸零的玩家計數。 */
const TURN_COUNTERS = { cardsThisTurn: 0, attacksThisTurn: 0 };

// 每場戰鬥重設格擋、狀態、熱度、沉著與蒸汽壓；生命值沿用上一場。
const startCombat = (state, floor, difficulty) => {
  const setup = withRng(state, (rng) => {
    const pool = enemiesByDifficulty(difficulty);
    const fresh = pool.filter((e) => e.id !== state.lastEnemyId);
    const data = rng.pick(fresh.length > 0 ? fresh : pool);
    return {
      ...state,
      gameState: GAME_STATE.COMBAT,
      player: {
        ...state.player,
        ...TURN_COUNTERS,
        block: 0,
        vulnerable: 0,
        weak: 0,
        strength: 0,
        dexterity: 0,
        blockNextTurn: 0,
        pressure: relicOf(state.player)?.startPressure ?? 0
      },
      currentEnemy: spawnEnemy(data, rng),
      lastEnemyId: data.id,
      drawPile: rng.shuffle(state.deck),
      hand: [],
      discardPile: [],
      exhaustPile: [],
      energy: state.maxEnergy,
      bankedEnergy: 0,
      turn: 1,
      isPlayerTurn: true,
      floor,
      reward: null,
      combatLog: []
    };
  });

  const relic = relicOf(setup.player);
  const messages = [tr(`第 ${floor} 層${COMBAT_LABEL[difficulty][0]}開始！對戰 ${setup.currentEnemy.name}`, `Floor ${floor}: ${COMBAT_LABEL[difficulty][1]} vs ${enemyName(setup.currentEnemy)}!`)];
  const relicMessage = relic?.startPressure
    ? [tr(`${relic.name}：蒸汽壓 ${relic.startPressure}`, `${relicName(relic)}: start with ${relic.startPressure} Pressure`)]
    : [];
  return appendLog(drawCards(setup, HAND_SIZE), [...messages, ...relicMessage]);
};

const startFloor = (state, floor) => {
  const kind = FLOOR_PLAN[floor - 1];
  if (kind !== 'rest') return startCombat(state, floor, kind);
  return appendLog({
    ...state,
    gameState: GAME_STATE.REST,
    floor,
    currentEnemy: null,
    reward: null,
    hand: [],
    drawPile: [],
    discardPile: [],
    exhaustPile: [],
    combatLog: []
  }, [tr(`第 ${floor} 層：歇腳處`, `Floor ${floor}: Resting spot`)]);
};

const startGame = (state, payload) => {
  if (state.gameState !== GAME_STATE.START || !state.player) return state;
  const seed = Number.isInteger(payload?.seed) ? payload.seed >>> 0 : randomSeed();
  return startFloor({ ...state, seed, rng: seed, gold: 0 }, 1);
};

const finishCombat = (state, messages) => withRng(state, (rng) => {
  const enemy = state.currentEnemy;
  const player = { ...state.player, block: 0, pressure: 0 };
  const reward = createReward(rng, player.id, enemy.difficulty);
  const cleared = enemy.difficulty === 'boss';
  return appendLog({
    ...state,
    player,
    gameState: cleared ? GAME_STATE.CLEARED : GAME_STATE.VICTORY,
    gold: state.gold + reward.gold,
    reward: cleared ? { ...reward, cardChoices: [] } : reward,
    isPlayerTurn: true
  }, [...messages, tr(`戰鬥勝利！擊敗了 ${enemy.name}`, `Victory! Defeated ${enemyName(enemy)}`), ...(cleared ? [tr('你登上了長階頂端！', 'You reached the top of the stair!')] : [])]);
});

/** 一個動作結束後判定勝負：敵人倒下就結算，玩家倒下就結束這局。 */
const settle = (next, messages) => {
  if (next.currentEnemy.currentHealth <= 0) return finishCombat(next, messages);
  const logged = appendLog(next, messages);
  return next.player.currentHealth <= 0 ? { ...logged, gameState: GAME_STATE.GAME_OVER } : logged;
};

/** 燼步節拍：本回合每打出第 N 張牌多抽 1 張。 */
const relicDraw = (player) => {
  const every = relicOf(player)?.drawEveryNthCard;
  return every && player.cardsThisTurn % every === 0 ? 1 : 0;
};

const playCard = (state, card) => {
  if (!inCombat(state) || !state.isPlayerTurn || !card || card.unplayable) return state;
  if (!state.hand.some((c) => c.instanceId === card.instanceId)) return state;
  if (state.energy < card.energy) return state;

  const used = applyCard(state.player, state.currentEnemy, card);
  const reacted = reactToHpLoss(state.currentEnemy, used.enemy);
  const removed = card.type === 'power' || card.exhaust;
  const next = {
    ...state,
    player: used.player,
    currentEnemy: reacted.enemy,
    hand: state.hand.filter((c) => c.instanceId !== card.instanceId),
    energy: state.energy - card.energy,
    discardPile: removed ? state.discardPile : [...state.discardPile, card],
    exhaustPile: removed ? [...state.exhaustPile, card] : state.exhaustPile
  };
  const relic = relicOf(used.player);
  const bonus = relicDraw(used.player);
  const bonusMessages = bonus > 0 ? [tr(`${relic.name}：抽 1 張牌`, `${relicName(relic)}: draw 1 card`)] : [];
  const drawCount = (used.draw ?? 0) + bonus;
  const drawn = drawCount > 0 && reacted.enemy.currentHealth > 0 ? drawCards(next, drawCount) : next;
  return settle(drawn, [...used.messages, ...reacted.messages, ...bonusMessages]);
};

const endTurn = (state) => {
  if (!inCombat(state) || !state.isPlayerTurn) return state;
  const pressured = pressureToBlock(state.player);
  const banked = Math.min(state.energy, BANKED_ENERGY_CAP);
  const bankMessages = banked > 0
    ? [tr(`保留 ${banked} 點能量到下回合`, `Banked ${banked} energy for next turn`)]
    : [];
  return settle({
    ...state,
    player: pressured.player,
    bankedEnergy: banked,
    isPlayerTurn: false,
    hand: [],
    discardPile: [...state.discardPile, ...state.hand]
  }, [tr('玩家結束回合', 'You end your turn'), ...pressured.messages, ...bankMessages]);
};

const STATUS_LABEL = { weak: ['悶熄', 'Smothered'], vulnerable: ['龜裂', 'Cracked'] };

/** 執行敵人意圖，回傳 { player, enemy, messages, soot }。 */
export const resolveIntent = (player, enemy) => {
  const intent = enemy.intent ?? {};
  let p = player;
  let e = enemy;
  const messages = [];

  if (intent.damage !== undefined) {
    const hits = intent.hits ?? 1;
    const damage = attackDamage(intent.damage, e, p);
    let blocked = 0;
    for (let i = 0; i < hits && p.currentHealth > 0; i += 1) {
      blocked += Math.min(p.block, damage);
      p = absorbDamage(p, damage);
    }
    const total = hits > 1 ? `${damage}×${hits}` : `${damage}`;
    messages.push(tr(
      `${e.name} 使用${intent.name}，造成 ${total} 點傷害${blocked > 0 ? `（${blocked} 點被格擋）` : ''}`,
      `${enemyName(e)} uses ${moveName(e, intent)} for ${total} damage${blocked > 0 ? ` (${blocked} blocked)` : ''}`
    ));
  } else {
    messages.push(tr(`${e.name} 使用${intent.name}`, `${enemyName(e)} uses ${moveName(e, intent)}`));
  }

  if (intent.block) {
    e = { ...e, block: e.block + intent.block };
    messages.push(tr(`${e.name} 獲得 ${intent.block} 點格擋`, `${enemyName(e)} gains ${intent.block} Block`));
  }
  if (intent.strength) {
    e = { ...e, strength: e.strength + intent.strength };
    messages.push(tr(`${e.name} 獲得 ${intent.strength} 點熱度`, `${enemyName(e)} gains ${intent.strength} Heat`));
  }
  ['weak', 'vulnerable'].forEach((key) => {
    if (!intent[key]) return;
    p = { ...p, [key]: (p[key] ?? 0) + intent[key] };
    messages.push(tr(`玩家獲得 ${intent[key]} 層${STATUS_LABEL[key][0]}`, `You gain ${intent[key]} ${STATUS_LABEL[key][1]}`));
  });
  if (intent.playerStrength) {
    p = { ...p, strength: p.strength + intent.playerStrength };
    messages.push(tr(`玩家失去 ${-intent.playerStrength} 點熱度`, `You lose ${-intent.playerStrength} Heat`));
  }
  if (intent.playerDexterity) {
    p = { ...p, dexterity: p.dexterity + intent.playerDexterity };
    messages.push(tr(`玩家失去 ${-intent.playerDexterity} 點沉著`, `You lose ${-intent.playerDexterity} Poise`));
  }
  if (intent.soot) messages.push(tr(`${intent.soot} 張煤灰被塞進你的棄牌堆`, `${intent.soot} Soot added to your discard pile`));

  return { player: p, enemy: e, messages, soot: intent.soot ?? 0 };
};

/** 回合結束時減少 1 層悶熄與龜裂；本回合由敵人剛施加的那一次不算。 */
const tickPlayerDebuffs = (before, after) => ({
  ...after,
  weak: before.weak > 0 ? Math.max(0, after.weak - 1) : after.weak,
  vulnerable: before.vulnerable > 0 ? Math.max(0, after.vulnerable - 1) : after.vulnerable
});

const enemyAction = (state) => {
  if (!inCombat(state) || state.isPlayerTurn) return state;
  const unblocked = { ...state.currentEnemy, block: 0 };
  const burned = triggerBurn(unblocked);
  const reacted = reactToHpLoss(unblocked, burned.enemy);
  if (reacted.enemy.currentHealth <= 0) {
    return settle({ ...state, currentEnemy: reacted.enemy }, burned.messages);
  }
  const acted = resolveIntent(state.player, reacted.enemy);
  const ended = afterMove(acted.enemy);
  const soot = newCards(state, Array(acted.soot).fill('soot'));
  const player = tickPlayerDebuffs(state.player, acted.player);
  const next = appendLog({
    ...state,
    nextCardId: soot.nextCardId,
    player,
    currentEnemy: tickDebuffs(ended.enemy),
    discardPile: [...state.discardPile, ...soot.cards]
  }, [...burned.messages, ...reacted.messages, ...acted.messages, ...ended.messages]);
  return player.currentHealth <= 0 ? { ...next, gameState: GAME_STATE.GAME_OVER } : next;
};

const startPlayerTurn = (state) => {
  if (!inCombat(state) || state.isPlayerTurn) return state;
  const { blockNextTurn = 0 } = state.player;
  const rolled = withRng(state, (rng) => ({
    ...state,
    player: { ...state.player, ...TURN_COUNTERS, block: blockNextTurn, blockNextTurn: 0 },
    currentEnemy: rollIntent(state.currentEnemy, rng),
    energy: state.maxEnergy + (state.bankedEnergy ?? 0),
    bankedEnergy: 0,
    turn: state.turn + 1,
    isPlayerTurn: true
  }));
  const drawn = drawCards(rolled, HAND_SIZE);
  return blockNextTurn > 0 ? appendLog(drawn, [tr(`獲得上回合保留的 ${blockNextTurn} 點格擋`, `Gained ${blockNextTurn} Block saved from last turn`)]) : drawn;
};

const chooseRewardCard = (state, cardId) => {
  const { reward } = state;
  if (state.gameState !== GAME_STATE.VICTORY || !reward || reward.pickedCardId) return state;
  if (!reward.cardChoices.includes(cardId)) return state;
  const { cards, nextCardId } = newCards(state, [cardId]);
  return { ...state, nextCardId, deck: [...state.deck, ...cards], reward: { ...reward, pickedCardId: cardId } };
};

const continueAdventure = (state) => {
  if (state.gameState !== GAME_STATE.VICTORY) return state;
  return startFloor(state, state.floor + 1);
};

const restWith = (state, ratio) => {
  if (state.gameState !== GAME_STATE.REST) return state;
  const { player } = state;
  const healed = Math.min(player.maxHealth, player.currentHealth + Math.floor(player.maxHealth * ratio)) - player.currentHealth;
  return startFloor({ ...state, player: { ...player, currentHealth: player.currentHealth + healed } }, state.floor + 1);
};

/** 選完一張獎勵卡後，再開放從剩下的選項多拿一張（每場勝利一次）。 */
const grantBonusPick = (state) => {
  const { reward } = state;
  if (state.gameState !== GAME_STATE.VICTORY || !reward?.pickedCardId || reward.bonusPick) return state;
  if (!reward.cardChoices.some((id) => id !== reward.pickedCardId)) return state;
  return { ...state, reward: { ...reward, bonusPick: { pickedCardId: null } } };
};

const chooseBonusCard = (state, cardId) => {
  const { reward } = state;
  if (state.gameState !== GAME_STATE.VICTORY || !reward?.bonusPick || reward.bonusPick.pickedCardId) return state;
  if (!reward.cardChoices.includes(cardId) || cardId === reward.pickedCardId) return state;
  const { cards, nextCardId } = newCards(state, [cardId]);
  return { ...state, nextCardId, deck: [...state.deck, ...cards], reward: { ...reward, bonusPick: { pickedCardId: cardId } } };
};

/** 戰鬥中倒下時復活一次：回復一半生命、清掉格擋與手牌，從新的玩家回合繼續。每局限一次。 */
const revive = (state) => {
  if (state.gameState !== GAME_STATE.GAME_OVER || state.revived || !state.currentEnemy || state.currentEnemy.currentHealth <= 0) {
    return state;
  }
  const { player } = state;
  const health = Math.max(1, Math.ceil(player.maxHealth * REVIVE_HEALTH_RATIO));
  const revivedState = appendLog({
    ...state,
    gameState: GAME_STATE.COMBAT,
    revived: true,
    isPlayerTurn: false,
    player: { ...player, currentHealth: health, block: 0, blockNextTurn: 0 },
    bankedEnergy: 0,
    hand: [],
    discardPile: [...state.discardPile, ...state.hand]
  }, [tr(`重新站起！回復到 ${health} 點生命`, `Back on your feet! Restored to ${health} HP`)]);
  return startPlayerTurn(revivedState);
};

export const gameReducer = (state, action) => {
  switch (action.type) {
    case ACTION_TYPES.INIT_GAME:
      return initialState;
    case ACTION_TYPES.SELECT_CHARACTER:
      return selectCharacter(state, action.payload);
    case ACTION_TYPES.START_GAME:
      return startGame(state, action.payload);
    case ACTION_TYPES.PLAY_CARD:
      return playCard(state, action.payload);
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
