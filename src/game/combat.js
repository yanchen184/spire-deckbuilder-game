import { ACT_SCALING, ENCOUNTERS, enemyById } from '../data/enemies.js';
import { potionById } from '../data/potions.js';
import { BANKED_ENERGY_CAP, EXTRA_DRAW_LIMIT, HAND_SIZE, absorbDamage, attackDamage, tickDebuffs } from './rules.js';
import {
  applyCard, burnAll, createCtx, damageEnemy, emit, findEnemy, gainBlock, gainPressure, gainStatus, isAlive,
  livingEnemies, onExhaust, pressureToBlock, say, setEnemy, setPlayer, snapshot, triggerBurn
} from './cardEffects.js';
import { afterMove, rollIntent, spawnEnemy } from './enemyMoves.js';
import { createReward } from './rewards.js';
import { ACTS, actOfFloor } from './map.js';
import { gainRelic, relicSum, relicsOf } from './relics.js';
import { GAME_STATE, appendLog, drawCards, newCards, withRng } from './state.js';
import { tr } from '../i18n/index.js';
import { enemyName, moveName, potionName, relicName } from '../i18n/text.js';

export const REVIVE_HEALTH_RATIO = 0.5;

const COMBAT_LABEL = { easy: ['戰鬥', 'Combat'], elite: ['精英戰', 'Elite combat'], boss: ['首領戰', 'Boss combat'] };

/** 每回合開始時歸零的玩家計數。 */
const TURN_COUNTERS = { cardsThisTurn: 0, attacksThisTurn: 0, skillsThisTurn: 0, extraDraws: 0 };

const COMBAT_RESET = {
  ...TURN_COUNTERS, block: 0, vulnerable: 0, weak: 0, strength: 0, dexterity: 0, blockNextTurn: 0, pressure: 0, powers: {}, exhausted: 0
};

export const inCombat = (state) => state.gameState === GAME_STATE.COMBAT && livingEnemies(state.enemies).length > 0;

const enemyNames = (enemies) => tr(
  enemies.map((enemy) => enemy.name).join('、'),
  enemies.map((enemy) => enemyName(enemy)).join(', ')
);

const pickEncounter = (rng, state, act, difficulty) => {
  const pool = act === 1 && state.floor === 1 ? ENCOUNTERS[1].opening : ENCOUNTERS[act][difficulty];
  const fresh = pool.filter((ids) => ids.join() !== state.lastEncounter);
  return rng.pick(fresh.length > 0 ? fresh : pool);
};

// 每場戰鬥重設格擋、狀態、能力與蒸汽壓；生命值沿用上一場。
export const startCombat = (state, difficulty) => {
  const act = actOfFloor(state.floor);
  const setup = withRng(state, (rng) => {
    const ids = pickEncounter(rng, state, act, difficulty);
    return {
      ...state,
      gameState: GAME_STATE.COMBAT,
      encounter: difficulty,
      lastEncounter: ids.join(),
      player: { ...state.player, ...COMBAT_RESET, block: relicSum(state.player, 'startBlock'), pressure: relicSum(state.player, 'startPressure') },
      enemies: ids.map((id, i) => ({ ...spawnEnemy(enemyById(id), rng, ACT_SCALING[act]), uid: `e${i + 1}` })),
      drawPile: rng.shuffle(state.deck),
      hand: [],
      discardPile: [],
      exhaustPile: [],
      energy: state.maxEnergy + relicSum(state.player, 'firstTurnEnergy'),
      bankedEnergy: 0,
      turn: 1,
      isPlayerTurn: true,
      reward: null,
      fx: null,
      combatLog: []
    };
  });
  const names = enemyNames(setup.enemies);
  const opening = tr(`第 ${state.floor} 層${COMBAT_LABEL[difficulty][0]}開始！對戰 ${names}`, `Floor ${state.floor}: ${COMBAT_LABEL[difficulty][1]} vs ${names}!`);
  const relicMessages = relicsOf(setup.player).filter((relic) => relic.startPressure)
    .map((relic) => tr(`${relic.name}：蒸汽壓 ${relic.startPressure}`, `${relicName(relic)}: start with ${relic.startPressure} Pressure`));
  return appendLog(drawCards(setup, HAND_SIZE + relicSum(setup.player, 'firstTurnDraw')), [opening, ...relicMessages]);
};

const finishCombat = (state) => withRng(state, (rng) => {
  const difficulty = state.encounter;
  const cleared = difficulty === 'boss' && actOfFloor(state.floor) === ACTS;
  const reward = createReward(rng, state.player, difficulty, state.potions);
  const loot = cleared ? { ...reward, cardChoices: [], relicId: null, potionId: null } : reward;
  const healed = Math.min(state.player.maxHealth, state.player.currentHealth + relicSum(state.player, 'healAfterCombat'));
  const rested = { ...state.player, block: 0, pressure: 0, currentHealth: healed };
  const names = enemyNames(state.enemies);
  return appendLog({
    ...state,
    player: loot.relicId ? gainRelic(rested, loot.relicId) : rested,
    potions: loot.potionId ? [...state.potions, loot.potionId] : state.potions,
    gameState: cleared ? GAME_STATE.CLEARED : GAME_STATE.VICTORY,
    gold: state.gold + loot.gold,
    reward: loot,
    isPlayerTurn: true
  }, [tr(`戰鬥勝利！擊敗了 ${names}`, `Victory! Defeated ${names}`), ...(cleared ? [tr('你登上了長階頂端！', 'You reached the top of the stair!')] : [])]);
});

/** 把 ctx 寫回狀態並判定勝負；before 是這個動作開始前的狀態，fx 交給畫面播放。 */
const settle = (before, state, ctx, phase) => {
  const next = appendLog({
    ...state,
    player: ctx.player,
    enemies: ctx.enemies,
    fx: { seq: (before.fx?.seq ?? 0) + 1, phase, before: snapshot(before), events: ctx.events }
  }, ctx.messages);
  if (livingEnemies(next.enemies).length === 0) return finishCombat(next);
  return next.player.currentHealth <= 0 ? { ...next, gameState: GAME_STATE.GAME_OVER } : next;
};

/** 額外抽牌：每回合合計最多 EXTRA_DRAW_LIMIT 張。 */
const drawExtra = (state, count) => {
  const used = state.player.extraDraws ?? 0;
  const allowed = Math.min(count, EXTRA_DRAW_LIMIT - used);
  if (allowed <= 0) return state;
  return drawCards({ ...state, player: { ...state.player, extraDraws: used + allowed } }, allowed);
};

const drawChain = (state, { type, max }) => {
  let next = state;
  for (let i = 0; i < max; i += 1) {
    const size = next.hand.length;
    next = drawExtra(next, 1);
    if (next.hand.length === size || next.hand[next.hand.length - 1].type !== type) break;
  }
  return next;
};

const bonusDraws = (player, card) => {
  const every = relicsOf(player).find((relic) => relic.drawEveryNthCard);
  const rhythm = every && player.cardsThisTurn % every.drawEveryNthCard === 0 ? 1 : 0;
  const keen = card.type === 'skill' && player.skillsThisTurn === 1 ? player.powers?.keen_rhythm ?? 0 : 0;
  return { count: rhythm + keen, messages: rhythm ? [tr(`${every.name}：抽 1 張牌`, `${relicName(every)}: draw 1 card`)] : [] };
};

/** 選定的目標；沒指定就打第一隻活著的敵人，指定了但不在場上則回傳 null。 */
const resolveTarget = (state, targetUid) => {
  const alive = livingEnemies(state.enemies);
  if (targetUid === undefined || targetUid === null) return alive[0]?.uid ?? null;
  return alive.some((enemy) => enemy.uid === targetUid) ? targetUid : null;
};

export const canPlay = (state, card) =>
  Boolean(card) && !card.unplayable && state.energy >= card.energy && (state.player.pressure ?? 0) >= (card.pressureCost ?? 0);

export const playCard = (state, payload, targetUid) => {
  if (!inCombat(state) || !state.isPlayerTurn || !payload) return state;
  const card = state.hand.find((c) => c.instanceId === payload.instanceId);
  if (!canPlay(state, card)) return state;
  const target = resolveTarget(state, targetUid);
  if (card.target === 'enemy' && !target) return state;

  const comboReady = (state.player.cardsThisTurn ?? 0) >= (card.comboAfter ?? 0);
  const rest = state.hand.filter((c) => c.instanceId !== card.instanceId);
  const fed = card.exhaustOther ? rest.slice(0, card.exhaustOther) : [];
  const removed = card.type === 'power' || card.exhaust;

  let ctx = applyCard(createCtx(state), card, target);
  const burned = [...fed, ...(card.exhaust ? [card] : [])];
  burned.forEach((c) => {
    ctx = onExhaust(emit(ctx, { type: 'exhaust', dst: 'player', card: { id: c.id, instanceId: c.instanceId } }));
  });

  const bonus = bonusDraws(ctx.player, card);
  const moved = {
    ...state,
    player: ctx.player,
    hand: rest.filter((c) => !fed.includes(c)),
    energy: state.energy - card.energy + (card.energyGain ?? 0),
    discardPile: removed ? state.discardPile : [...state.discardPile, card],
    exhaustPile: [...state.exhaustPile, ...fed, ...(removed ? [card] : [])]
  };
  if (livingEnemies(ctx.enemies).length === 0) return settle(state, moved, ctx, 'player');
  let drawn = drawExtra(moved, (card.draw ?? 0) + (card.comboDraw && comboReady ? card.comboDraw : 0) + bonus.count);
  if (card.drawChain) drawn = drawChain(drawn, card.drawChain);
  return settle(state, drawn, { ...say(ctx, ...bonus.messages), player: drawn.player }, 'player');
};

export const usePotion = (state, index, targetUid) => {
  if (!inCombat(state) || !state.isPlayerTurn || !Number.isInteger(index)) return state;
  const potion = potionById(state.potions[index]);
  if (!potion) return state;
  const target = resolveTarget(state, targetUid);
  if (potion.target === 'enemy' && !target) return state;

  let ctx = say(
    emit(createCtx(state), { type: 'potion', src: 'player', dst: potion.target === 'enemy' ? target : 'self', key: potion.id }),
    tr(`使用了${potion.name}`, `Used ${potionName(potion)}`)
  );
  if (potion.damage) ctx = damageEnemy(ctx, target, potion.damage, { src: 'player' });
  if (potion.block) ctx = gainBlock(ctx, potion.block);
  if (potion.heat) ctx = gainStatus(ctx, 'strength', potion.heat, ['熱度', 'Heat']);
  if (potion.heal) {
    const healed = Math.min(ctx.player.maxHealth, ctx.player.currentHealth + potion.heal);
    ctx = setPlayer(ctx, { ...ctx.player, currentHealth: healed }, { type: 'heal', value: healed - ctx.player.currentHealth });
  }
  const next = {
    ...state,
    potions: state.potions.filter((_, i) => i !== index),
    energy: state.energy + (potion.energyGain ?? 0)
  };
  return settle(state, potion.draw ? drawCards(next, potion.draw) : next, ctx, 'player');
};

const weakest = (enemies) => livingEnemies(enemies).reduce((low, enemy) => (!low || enemy.currentHealth < low.currentHealth ? enemy : low), null);

export const endTurn = (state) => {
  if (!inCombat(state) || !state.isPlayerTurn) return state;
  const banked = Math.min(state.energy, BANKED_ENERGY_CAP);
  const { smolder = 0, sentry = 0 } = state.player.powers ?? {};
  let ctx = pressureToBlock(say(createCtx(state), tr('玩家結束回合', 'You end your turn')));
  if (banked > 0) ctx = say(ctx, tr(`保留 ${banked} 點能量到下回合`, `Banked ${banked} energy for next turn`));
  if (smolder > 0) ctx = burnAll(ctx, smolder);
  if (sentry > 0) ctx = damageEnemy(ctx, weakest(ctx.enemies).uid, sentry, { src: 'sentry' });
  return settle(state, {
    ...state,
    bankedEnergy: banked,
    isPlayerTurn: false,
    hand: [],
    discardPile: [...state.discardPile, ...state.hand]
  }, ctx, 'end');
};

const STATUS_LABEL = { weak: ['悶熄', 'Smothered'], vulnerable: ['龜裂', 'Cracked'] };

const enemyStrikes = (ctx, uid, intent) => {
  const enemy = findEnemy(ctx, uid);
  const hits = intent.hits ?? 1;
  const damage = attackDamage(intent.damage, enemy, ctx.player);
  let next = ctx;
  let blocked = 0;
  for (let i = 0; i < hits && isAlive(next.player); i += 1) {
    const before = next.player;
    const after = absorbDamage(before, damage);
    blocked += before.block - after.block;
    next = setPlayer(next, after, { type: 'hit', src: uid, value: before.currentHealth - after.currentHealth, blocked: before.block - after.block, combo: i > 0 });
  }
  const total = hits > 1 ? `${damage}×${hits}` : `${damage}`;
  next = say(next, tr(
    `${enemy.name} 使用${intent.name}，造成 ${total} 點傷害${blocked > 0 ? `（${blocked} 點被格擋）` : ''}`,
    `${enemyName(enemy)} uses ${moveName(enemy, intent)} for ${total} damage${blocked > 0 ? ` (${blocked} blocked)` : ''}`
  ));
  const spikes = (next.player.powers?.spikes ?? 0) + relicSum(next.player, 'thorns');
  return spikes > 0 && isAlive(next.player) ? damageEnemy(next, uid, spikes, { src: 'spikes' }) : next;
};

/** 執行一隻敵人的意圖，回傳 { ctx, soot }。 */
export const resolveIntent = (start, uid) => {
  const enemy = findEnemy(start, uid);
  const intent = enemy.intent ?? {};
  let ctx = emit(start, { type: 'act', src: uid, dst: intent.damage === undefined ? uid : 'player', key: intent.id });
  ctx = intent.damage !== undefined
    ? enemyStrikes(ctx, uid, intent)
    : say(ctx, tr(`${enemy.name} 使用${intent.name}`, `${enemyName(enemy)} uses ${moveName(enemy, intent)}`));
  if (!isAlive(findEnemy(ctx, uid))) return { ctx, soot: 0 };

  const boost = (targetUid, key, amount, type, message) => {
    const target = findEnemy(ctx, targetUid);
    ctx = say(setEnemy(ctx, { ...target, [key]: target[key] + amount }, { type, key, value: amount }), message(target));
  };
  const everyone = livingEnemies(ctx.enemies).map((e) => e.uid);
  const blockTargets = intent.allyBlock ? everyone : [uid];
  const heatTargets = intent.allyStrength ? everyone : [uid];
  const block = intent.allyBlock ?? intent.block;
  const heat = intent.allyStrength ?? intent.strength;
  if (block) blockTargets.forEach((id) => boost(id, 'block', block, 'block', (t) => tr(`${t.name} 獲得 ${block} 點格擋`, `${enemyName(t)} gains ${block} Block`)));
  if (heat) heatTargets.forEach((id) => boost(id, 'strength', heat, 'status', (t) => tr(`${t.name} 獲得 ${heat} 點熱度`, `${enemyName(t)} gains ${heat} Heat`)));

  ['weak', 'vulnerable'].forEach((key) => {
    if (!intent[key]) return;
    ctx = say(
      setPlayer(ctx, { ...ctx.player, [key]: (ctx.player[key] ?? 0) + intent[key] }, { type: 'status', key, value: intent[key] }),
      tr(`玩家獲得 ${intent[key]} 層${STATUS_LABEL[key][0]}`, `You gain ${intent[key]} ${STATUS_LABEL[key][1]}`)
    );
  });
  [['playerStrength', 'strength', ['熱度', 'Heat']], ['playerDexterity', 'dexterity', ['沉著', 'Poise']]].forEach(([field, key, [zh, en]]) => {
    if (!intent[field]) return;
    ctx = say(
      setPlayer(ctx, { ...ctx.player, [key]: ctx.player[key] + intent[field] }, { type: 'status', key, value: intent[field] }),
      tr(`玩家失去 ${-intent[field]} 點${zh}`, `You lose ${-intent[field]} ${en}`)
    );
  });
  if (intent.soot) {
    ctx = say(emit(ctx, { type: 'soot', dst: 'player', value: intent.soot }), tr(`${intent.soot} 張煤灰被塞進你的棄牌堆`, `${intent.soot} Soot added to your discard pile`));
  }
  return { ctx, soot: intent.soot ?? 0 };
};

/** 回合結束時減少 1 層悶熄與龜裂；本回合由敵人剛施加的那一次不算。 */
const tickPlayerDebuffs = (before, after) => ({
  ...after,
  weak: before.weak > 0 ? Math.max(0, after.weak - 1) : after.weak,
  vulnerable: before.vulnerable > 0 ? Math.max(0, after.vulnerable - 1) : after.vulnerable
});

/** 敵人依序行動：清格擋 → 灼燒 → 出招 → 減益遞減。玩家倒下就停。 */
export const enemyAction = (state) => {
  if (!inCombat(state) || state.isPlayerTurn) return state;
  let ctx = createCtx(state);
  let sootCount = 0;
  livingEnemies(state.enemies).forEach(({ uid }) => {
    if (!isAlive(ctx.player)) return;
    ctx = triggerBurn(setEnemy(ctx, { ...findEnemy(ctx, uid), block: 0 }), uid);
    if (!isAlive(findEnemy(ctx, uid))) return;
    const acted = resolveIntent(ctx, uid);
    ctx = acted.ctx;
    sootCount += acted.soot;
    if (!isAlive(findEnemy(ctx, uid))) return;
    const ended = afterMove(findEnemy(ctx, uid));
    ctx = say(setEnemy(ctx, tickDebuffs(ended.enemy), ended.messages.length > 0 ? { type: 'status', key: 'strength', value: 1 } : null), ...ended.messages);
  });
  const soot = newCards(state, Array(sootCount).fill('soot'));
  return settle(state, {
    ...state,
    nextCardId: soot.nextCardId,
    discardPile: [...state.discardPile, ...soot.cards]
  }, { ...ctx, player: tickPlayerDebuffs(state.player, ctx.player) }, 'enemy');
};

export const startPlayerTurn = (state) => {
  if (!inCombat(state) || state.isPlayerTurn) return state;
  const { player } = state;
  const kept = Math.min(player.block, player.powers?.banked_wall ?? 0);
  const rolled = withRng(state, (rng) => ({
    ...state,
    player: { ...player, ...TURN_COUNTERS, block: (player.blockNextTurn ?? 0) + kept, blockNextTurn: 0 },
    enemies: state.enemies.map((enemy) => (isAlive(enemy) ? rollIntent(enemy, rng) : enemy)),
    energy: state.maxEnergy + (state.bankedEnergy ?? 0),
    bankedEnergy: 0,
    turn: state.turn + 1,
    isPlayerTurn: true
  }));
  const boiler = player.powers?.boiler ?? 0;
  const ctx = boiler > 0 ? gainPressure(createCtx(rolled), boiler) : createCtx(rolled);
  return appendLog(drawCards({ ...rolled, player: ctx.player }, HAND_SIZE), ctx.messages);
};

/** 戰鬥中倒下時復活一次：回復一半生命、清掉格擋與手牌，從新的玩家回合繼續。每局限一次。 */
export const revive = (state) => {
  if (state.gameState !== GAME_STATE.GAME_OVER || state.revived || livingEnemies(state.enemies).length === 0) return state;
  const { player } = state;
  const health = Math.max(1, Math.ceil(player.maxHealth * REVIVE_HEALTH_RATIO));
  return startPlayerTurn(appendLog({
    ...state,
    gameState: GAME_STATE.COMBAT,
    revived: true,
    isPlayerTurn: false,
    player: { ...player, currentHealth: health, block: 0, blockNextTurn: 0 },
    bankedEnergy: 0,
    hand: [],
    discardPile: [...state.discardPile, ...state.hand]
  }, [tr(`重新站起！回復到 ${health} 點生命`, `Back on your feet! Restored to ${health} HP`)]));
};
