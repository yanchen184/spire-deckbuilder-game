import { absorbDamage, attackDamage, blockAmount, PRESSURE_CAP } from './rules.js';
import { relicSum } from './relics.js';
import { reactToHpLoss } from './enemyMoves.js';
import { tr } from '../i18n/index.js';
import { cardName, enemyName } from '../i18n/text.js';

/**
 * 戰鬥結算的共用管線。ctx = { player, enemies, events, messages }，每個函式回傳新的 ctx。
 * events 是給畫面播放的事件，依發生順序排列；after 是事件發生後當事人的數值，畫面在命中那一刻才更新血條。
 */
export const createCtx = (state) => ({ player: state.player, enemies: state.enemies, events: [], messages: [] });

const VITAL_KEYS = ['currentHealth', 'block', 'strength', 'dexterity', 'vulnerable', 'weak', 'burn', 'pressure', 'blockNextTurn', 'powers', 'hardShell', 'meltdown'];

export const vitals = (unit) => Object.fromEntries(VITAL_KEYS.filter((key) => unit[key] !== undefined).map((key) => [key, unit[key]]));

export const snapshot = ({ player, enemies }) => ({
  player: vitals(player),
  ...Object.fromEntries(enemies.map((enemy) => [enemy.uid, vitals(enemy)]))
});

export const isAlive = (unit) => unit.currentHealth > 0;
export const livingEnemies = (enemies) => enemies.filter(isAlive);
export const findEnemy = (ctx, uid) => ctx.enemies.find((enemy) => enemy.uid === uid);

export const say = (ctx, ...messages) => ({ ...ctx, messages: [...ctx.messages, ...messages] });
export const emit = (ctx, event) => ({ ...ctx, events: [...ctx.events, event] });

export const setPlayer = (ctx, player, event = null) => {
  const next = { ...ctx, player };
  return event ? emit(next, { dst: 'player', ...event, after: vitals(player) }) : next;
};

export const setEnemy = (ctx, enemy, event = null) => {
  const next = { ...ctx, enemies: ctx.enemies.map((other) => (other.uid === enemy.uid ? enemy : other)) };
  return event ? emit(next, { dst: enemy.uid, ...event, after: vitals(enemy) }) : next;
};

const settleEnemyHit = (ctx, before, after, event) => {
  const reaction = reactToHpLoss(before, after);
  let next = setEnemy(ctx, after, { type: 'hit', value: before.currentHealth - after.currentHealth, blocked: before.block - after.block, ...event });
  if (reaction.enemy !== after) next = setEnemy(next, reaction.enemy, reaction.messages.length > 0 ? { type: 'react' } : null);
  if (before.currentHealth > 0 && after.currentHealth <= 0) next = emit(next, { type: 'die', dst: after.uid });
  return say(next, ...reaction.messages);
};

/** 對一名敵人造成傷害（先扣格擋），倒下的敵人不再受擊。 */
export const damageEnemy = (ctx, uid, amount, event = {}) => {
  const before = findEnemy(ctx, uid);
  if (!before || !isAlive(before)) return ctx;
  return settleEnemyHit(ctx, before, absorbDamage(before, amount), event);
};

export const damageAll = (ctx, amount, event = {}) =>
  livingEnemies(ctx.enemies).reduce((next, enemy, i) => damageEnemy(next, enemy.uid, amount, { ...event, together: i > 0 }), ctx);

export const gainBlock = (ctx, amount) => (amount > 0
  ? setPlayer(ctx, { ...ctx.player, block: ctx.player.block + amount }, { type: 'block', value: amount })
  : ctx);

/** 玩家自身的狀態增減，label 是 [中, 英]。 */
export const gainStatus = (ctx, key, amount, [zh, en]) => say(
  setPlayer(ctx, { ...ctx.player, [key]: (ctx.player[key] ?? 0) + amount }, { type: 'status', key, value: amount }),
  tr(`玩家獲得 ${amount} 點${zh}`, `You gain ${amount} ${en}`)
);

export const gainPressure = (ctx, amount) => {
  const before = ctx.player.pressure ?? 0;
  const pressure = Math.max(0, Math.min(PRESSURE_CAP, before + amount));
  if (pressure === before) return ctx;
  return say(
    setPlayer(ctx, { ...ctx.player, pressure }, { type: 'status', key: 'pressure', value: pressure - before }),
    tr(`蒸汽壓 ${pressure}`, `Pressure ${pressure}`)
  );
};

/** 卡牌欄位 → 敵人身上的狀態 key 與顯示名稱。 */
const ENEMY_STATUSES = [
  ['cracked', 'vulnerable', ['龜裂', 'Cracked']],
  ['smothered', 'weak', ['悶熄', 'Smothered']],
  ['burn', 'burn', ['灼燒', 'Burn']]
];

const afflict = (ctx, uid, key, amount, [zh, en], together = false) => {
  const enemy = findEnemy(ctx, uid);
  if (!enemy || !isAlive(enemy) || amount <= 0) return ctx;
  return say(
    setEnemy(ctx, { ...enemy, [key]: (enemy[key] ?? 0) + amount }, { type: 'status', key, value: amount, together }),
    tr(`${enemy.name} 獲得 ${amount} 層${zh}`, `${enemyName(enemy)} gains ${amount} ${en}`)
  );
};

export const applyBurn = (ctx, uid, amount, together = false) =>
  afflict(ctx, uid, 'burn', amount + relicSum(ctx.player, 'burnBonus'), ENEMY_STATUSES[2][2], together);

export const burnAll = (ctx, amount) =>
  livingEnemies(ctx.enemies).reduce((next, enemy, i) => applyBurn(next, enemy.uid, amount, i > 0), ctx);

const isVent = (card) => Boolean(card.ventPressure);

/** 攻擊牌的單段基礎傷害（熱度、悶熄、龜裂之前）。 */
export const baseDamage = (card, player, target = null) => {
  const pressure = player.pressure ?? 0;
  if (card.ventPressure) return pressure * card.ventPressure;
  if (card.blockAsDamage) return player.block + blockAmount(card.block ?? 0, player);
  if (card.blockSpend) return (card.damage ?? 0) + Math.floor(player.block * card.blockSpend);
  if (card.burnBurst) return (target?.burn ?? 0) * card.burnBurst;
  const combo = card.comboBonus && (player.cardsThisTurn ?? 0) >= card.comboAfter ? card.comboBonus : 0;
  const braced = card.ifBlock && player.block >= card.ifBlock ? card.ifBlockBonus : 0;
  const ashes = (card.perExhaust ?? 0) * (player.exhausted ?? 0);
  const steam = (card.pressureDamage ?? 0) * pressure;
  const relicBonus = (player.attacksThisTurn ?? 0) === 0 ? relicSum(player, 'firstAttackBonus') : 0;
  return (card.damage ?? 0) + combo + braced + ashes + steam + relicBonus;
};

export const hitCount = (card, player) => {
  if (card.hitsPerCard) return Math.min(card.hitsPerCard, (player.cardsThisTurn ?? 0) + 1);
  if (card.hitsPerPressure) return 1 + Math.floor((player.pressure ?? 0) / card.hitsPerPressure);
  return card.hits ?? 1;
};

/** 卡面顯示與 bot 用的實際單段傷害。 */
export const cardDamage = (card, player, target) => attackDamage(baseDamage(card, player, target), player, target ?? {});

const applyAttack = (ctx, card, targets) => {
  const { player } = ctx;
  const hits = hitCount(card, player);
  const damages = targets.map((enemy) => ({ uid: enemy.uid, enemy, amount: cardDamage(card, player, enemy) }));
  const announced = say(ctx, ...damages.map(({ enemy, amount }) => {
    const total = hits > 1 ? `${amount}×${hits}` : `${amount}`;
    return tr(`對 ${enemy.name} 造成 ${total} 點傷害`, `Dealt ${total} damage to ${enemyName(enemy)}`);
  }));
  return Array.from({ length: hits }).reduce(
    (next, _, hit) => damages.reduce((inner, { uid, amount }, i) => damageEnemy(inner, uid, amount, { src: 'player', together: i > 0, combo: hit > 0 }), next),
    announced
  );
};

const applyEnemyStatuses = (ctx, card, targets) => {
  const steamBurn = Math.floor((card.burnPerPressure ?? 0) * (ctx.player.pressure ?? 0));
  let next = ENEMY_STATUSES.reduce((acc, [field, key, label]) => {
    const amount = (card[field] ?? 0) + (key === 'burn' ? steamBurn : 0);
    if (!amount) return acc;
    return targets.reduce((inner, enemy, i) => (key === 'burn'
      ? applyBurn(inner, enemy.uid, amount, i > 0)
      : afflict(inner, enemy.uid, key, amount, label, i > 0)), acc);
  }, ctx);
  const main = targets[0] ? findEnemy(next, targets[0].uid) : null;
  if (!main) return next;
  if (card.burnMultiply && main.burn > 0) next = afflict(next, main.uid, 'burn', main.burn * (card.burnMultiply - 1), ENEMY_STATUSES[2][2]);
  if (card.burnBurst && isAlive(main) && main.burn > 0) next = setEnemy(next, { ...findEnemy(next, main.uid), burn: 0 }, { type: 'status', key: 'burn', value: -main.burn });
  if (card.burnSpread) {
    const shared = Math.floor((findEnemy(next, main.uid).burn ?? 0) * card.burnSpread);
    livingEnemies(next.enemies).filter((enemy) => enemy.uid !== main.uid).forEach((enemy, i) => {
      next = afflict(next, enemy.uid, 'burn', shared, ENEMY_STATUSES[2][2], i > 0);
    });
  }
  return next;
};

const addPowers = (ctx, power) => Object.entries(power).reduce((next, [id, amount]) => setPlayer(
  next,
  { ...next.player, powers: { ...next.player.powers, [id]: (next.player.powers?.[id] ?? 0) + amount } },
  { type: 'power', key: id, value: amount }
), ctx);

const applySelf = (ctx, card) => {
  const { player } = ctx;
  let next = ctx;
  if (card.pressureCost) next = gainPressure(next, -card.pressureCost);
  if (card.block && !card.blockAsDamage) {
    next = gainBlock(next, blockAmount(card.block + (card.blockPerPressure ?? 0) * (player.pressure ?? 0), player));
  }
  if (card.heat) next = gainStatus(next, 'strength', card.heat, ['熱度', 'Heat']);
  if (card.poise) next = gainStatus(next, 'dexterity', card.poise, ['沉著', 'Poise']);
  if (card.power) next = addPowers(next, card.power);
  if (isVent(card) && !card.keepPressure && player.pressure > 0) {
    next = gainPressure(next, -player.pressure);
    next = gainBlock(next, next.player.powers?.relief_port ?? 0);
  }
  if (card.pressure) next = gainPressure(next, card.pressure);
  if (card.blockNextTurn) {
    const banked = blockAmount(card.blockNextTurn, player);
    next = setPlayer(next, { ...next.player, blockNextTurn: (next.player.blockNextTurn ?? 0) + banked }, { type: 'status', key: 'blockNextTurn', value: banked });
  }
  return next;
};

/** 這張牌會影響到的敵人；target 為 enemy 時只有選定的那一隻。 */
export const cardTargets = (card, enemies, targetUid) => {
  if (card.target === 'all') return livingEnemies(enemies);
  if (card.target === 'enemy') return livingEnemies(enemies).filter((enemy) => enemy.uid === targetUid);
  return [];
};

/**
 * 結算一張牌的即時效果（不含抽牌、消耗與牌堆移動，那些由 combat.js 處理）。
 * player.cardsThisTurn / attacksThisTurn 是打出這張牌「之前」本回合的張數。
 */
export const applyCard = (ctx, card, targetUid) => {
  const targets = cardTargets(card, ctx.enemies, targetUid);
  let next = say(
    emit(ctx, { type: 'play', src: 'player', dst: card.target === 'enemy' ? targetUid : card.target, card: { id: card.id, instanceId: card.instanceId, type: card.type } }),
    tr(`玩家使用了 ${card.name}`, `Player played ${cardName(card)}`)
  );
  if (card.blockAsDamage) next = gainBlock(next, blockAmount(card.block ?? 0, next.player));
  if (card.type === 'attack') {
    const attackCard = card.blockAsDamage ? { ...card, block: 0, blockAsDamage: undefined, damage: 0, blockSpend: 1 } : card;
    next = applyAttack(next, attackCard, targets);
    if (card.blockSpend) next = setPlayer(next, { ...next.player, block: 0 }, { type: 'status', key: 'block', value: -next.player.block });
  }
  next = applySelf(applyEnemyStatuses(next, card, targets), card);
  return {
    ...next,
    player: {
      ...next.player,
      cardsThisTurn: (next.player.cardsThisTurn ?? 0) + 1,
      attacksThisTurn: (next.player.attacksThisTurn ?? 0) + (card.type === 'attack' ? 1 : 0),
      skillsThisTurn: (next.player.skillsThisTurn ?? 0) + (card.type === 'skill' ? 1 : 0)
    }
  };
};

/** 消耗一張牌之後的觸發：灰鍊甲、煤灰手套給格擋，焚誓對所有敵人造成傷害。 */
export const onExhaust = (ctx) => {
  let next = setPlayer(ctx, { ...ctx.player, exhausted: (ctx.player.exhausted ?? 0) + 1 });
  next = gainBlock(next, (next.player.powers?.ashen_mail ?? 0) + relicSum(next.player, 'exhaustBlock'));
  const flames = next.player.powers?.pyre_oath ?? 0;
  return flames > 0 ? damageAll(next, flames, { src: 'pyre' }) : next;
};

/** 灼燒在敵人回合開始時造成等同層數的傷害（無視格擋），之後層數減半（無條件捨去）。 */
export const triggerBurn = (ctx, uid) => {
  const enemy = findEnemy(ctx, uid);
  if (!(enemy.burn > 0)) return ctx;
  const burned = { ...enemy, currentHealth: Math.max(0, enemy.currentHealth - enemy.burn), burn: Math.floor(enemy.burn / 2) };
  return settleEnemyHit(
    say(ctx, tr(`${enemy.name} 受到 ${enemy.burn} 點灼燒傷害`, `${enemyName(enemy)} takes ${enemy.burn} burn damage`)),
    enemy, burned, { src: 'burn' }
  );
};

/** 回合結束：蒸汽壓化為等量格擋。 */
export const pressureToBlock = (ctx) => {
  const pressure = ctx.player.pressure ?? 0;
  if (pressure <= 0) return ctx;
  return say(gainBlock(ctx, pressure), tr(`蒸汽壓化為 ${pressure} 點格擋`, `Pressure grants ${pressure} Block`));
};
