/** 狀態 key 沿用 vulnerable / weak / strength / dexterity，畫面上分別叫龜裂、悶熄、熱度、沉著。 */
export const VULNERABLE_MULTIPLIER = 1.4;
export const WEAK_MULTIPLIER = 0.7;
export const HAND_SIZE = 5;
/** 手牌上限；滿了就不再抽。 */
export const HAND_LIMIT = 10;
/** 每回合靠卡牌、遺物與能力額外抽牌的上限，保證一回合能打的牌有限。 */
export const EXTRA_DRAW_LIMIT = 10;
export const MAX_ENERGY = 3;
/** 回合結束時最多保留幾點沒用完的能量到下回合（餘燼）。 */
export const BANKED_ENERGY_CAP = 1;
export const PRESSURE_CAP = 10;

// 熱度先加到基礎傷害，再套用悶熄與龜裂倍率。
export const attackDamage = (base, attacker = {}, target = {}) => {
  const weak = attacker.weak > 0 ? WEAK_MULTIPLIER : 1;
  const vulnerable = target.vulnerable > 0 ? VULNERABLE_MULTIPLIER : 1;
  return Math.max(0, Math.floor((base + (attacker.strength ?? 0)) * weak * vulnerable));
};

export const absorbDamage = (entity, damage) => {
  const absorbed = Math.min(entity.block, damage);
  return {
    ...entity,
    block: entity.block - absorbed,
    currentHealth: Math.max(0, entity.currentHealth - (damage - absorbed)),
  };
};

/** 敵人意圖的單段傷害（已套用熱度、悶熄、龜裂）；意圖沒有傷害時回傳 null。 */
export const enemyAttackDamage = (enemy, player) =>
  enemy.intent?.damage === undefined ? null : attackDamage(enemy.intent.damage, enemy, player);

/** 卡牌格擋加上沉著，最少 0。 */
export const blockAmount = (base, player = {}) => Math.max(0, base + (player.dexterity ?? 0));

const decrement = (value) => Math.max(0, (value ?? 0) - 1);

export const tickDebuffs = (entity) => ({
  ...entity,
  vulnerable: decrement(entity.vulnerable),
  weak: decrement(entity.weak),
});
