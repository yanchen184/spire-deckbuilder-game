import { PRESSURE_CAP, absorbDamage, attackDamage, blockAmount } from './rules.js';
import { relicOf } from './relics.js';
import { tr } from '../i18n/index.js';
import { cardName, enemyName } from '../i18n/text.js';

/** 卡牌欄位 → 敵人身上的狀態 key 與顯示名稱。 */
const ENEMY_STATUSES = [
  ['cracked', 'vulnerable', ['龜裂', 'Cracked']],
  ['smothered', 'weak', ['悶熄', 'Smothered']],
  ['burn', 'burn', ['灼燒', 'Burn']]
];

const SELF_STATUSES = [
  ['heat', 'strength', ['熱度', 'Heat']],
  ['poise', 'dexterity', ['沉著', 'Poise']]
];

const gainBlock = (player, base) => ({ ...player, block: player.block + blockAmount(base, player) });

export const gainPressure = (player, amount) => ({
  ...player,
  pressure: Math.min(PRESSURE_CAP, (player.pressure ?? 0) + amount)
});

/** 攻擊牌的單段基礎傷害（熱度、悶熄、龜裂之前）。 */
export const baseDamage = (card, player) => {
  if (card.ventPressure) return (player.pressure ?? 0) * card.ventPressure;
  if (card.blockAsDamage) return player.block + blockAmount(card.block ?? 0, player);
  const combo = card.comboBonus && (player.cardsThisTurn ?? 0) >= card.comboAfter ? card.comboBonus : 0;
  const relicBonus = (player.attacksThisTurn ?? 0) === 0 ? relicOf(player)?.firstAttackBonus ?? 0 : 0;
  return (card.damage ?? 0) + combo + relicBonus;
};

// 多段攻擊每段各自計算熱度、悶熄、龜裂並被格擋吸收；敵人倒下就停。
const applyAttack = (player, enemy, card, messages) => {
  const hits = card.hits ?? 1;
  const damage = attackDamage(baseDamage(card, player), player, enemy);
  let next = enemy;
  for (let i = 0; i < hits && next.currentHealth > 0; i += 1) next = absorbDamage(next, damage);
  const total = hits > 1 ? `${damage}×${hits}` : `${damage}`;
  messages.push(tr(`對 ${enemy.name} 造成 ${total} 點傷害`, `Dealt ${total} damage to ${enemyName(enemy)}`));
  return next;
};

const applyEnemyStatuses = (enemy, card, messages) => ENEMY_STATUSES.reduce((next, [field, key, [zh, en]]) => {
  if (!card[field]) return next;
  messages.push(tr(`${next.name} 獲得 ${card[field]} 層${zh}`, `${enemyName(next)} gains ${card[field]} ${en}`));
  return { ...next, [key]: (next[key] ?? 0) + card[field] };
}, enemy);

const applySelf = (player, card, messages) => {
  let next = player;
  if (card.block && !card.blockAsDamage) next = gainBlock(next, card.block);
  SELF_STATUSES.forEach(([field, key, [zh, en]]) => {
    if (!card[field]) return;
    next = { ...next, [key]: (next[key] ?? 0) + card[field] };
    messages.push(tr(`玩家獲得 ${card[field]} 點${zh}`, `You gain ${card[field]} ${en}`));
  });
  if (card.ventPressure && !card.keepPressure) next = { ...next, pressure: 0 };
  if (card.pressure) {
    next = gainPressure(next, card.pressure);
    messages.push(tr(`蒸汽壓 ${next.pressure}`, `Pressure ${next.pressure}`));
  }
  if (card.blockNextTurn) {
    next = { ...next, blockNextTurn: (next.blockNextTurn ?? 0) + blockAmount(card.blockNextTurn, player) };
  }
  return next;
};

/**
 * 結算一張牌。回傳 { player, enemy, messages, draw }；draw 是這張牌要求抽的張數，由 reducer 執行。
 * player.cardsThisTurn / attacksThisTurn 是打出這張牌「之前」本回合的張數。
 */
export const applyCard = (player, enemy, card) => {
  const messages = [tr(`玩家使用了 ${card.name}`, `Player played ${cardName(card)}`)];
  const braced = card.blockAsDamage ? gainBlock(player, card.block ?? 0) : player;
  const attacked = card.type === 'attack' ? applyAttack(player, enemy, card, messages) : enemy;
  const nextEnemy = applyEnemyStatuses(attacked, card, messages);
  const nextPlayer = applySelf(braced, card, messages);
  return {
    player: {
      ...nextPlayer,
      cardsThisTurn: (player.cardsThisTurn ?? 0) + 1,
      attacksThisTurn: (player.attacksThisTurn ?? 0) + (card.type === 'attack' ? 1 : 0)
    },
    enemy: nextEnemy,
    messages,
    draw: card.draw ?? 0
  };
};

/** 灼燒在敵人回合開始時造成等同層數的傷害（無視格擋），之後層數減半（無條件捨去）。 */
export const triggerBurn = (enemy) => {
  if (!(enemy.burn > 0)) return { enemy, messages: [] };
  return {
    enemy: {
      ...enemy,
      currentHealth: Math.max(0, enemy.currentHealth - enemy.burn),
      burn: Math.floor(enemy.burn / 2)
    },
    messages: [tr(`${enemy.name} 受到 ${enemy.burn} 點灼燒傷害`, `${enemyName(enemy)} takes ${enemy.burn} burn damage`)]
  };
};

/** 回合結束：蒸汽壓化為等量格擋。 */
export const pressureToBlock = (player) => {
  const pressure = player.pressure ?? 0;
  if (pressure <= 0) return { player, messages: [] };
  return {
    player: { ...player, block: player.block + pressure },
    messages: [tr(`蒸汽壓化為 ${pressure} 點格擋`, `Pressure grants ${pressure} Block`)]
  };
};
