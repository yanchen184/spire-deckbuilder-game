import { cardById, cardsData } from '../data/cards.js';
import { potionsData, POTION_SLOTS } from '../data/potions.js';
import { relicSum, unownedRelics } from './relics.js';

/** 戰鬥金幣區間。 */
export const GOLD_RANGE = { easy: [24, 32], elite: [48, 60], boss: [85, 100] };
export const CARD_CHOICES = 3;
export const POTION_DROP_CHANCE = 0.35;

/** 各稀有度的出現權重。 */
export const RARITY_WEIGHTS = {
  easy: { common: 62, uncommon: 31, rare: 7 },
  elite: { common: 40, uncommon: 42, rare: 18 },
  boss: { common: 0, uncommon: 40, rare: 60 },
  shop: { common: 50, uncommon: 36, rare: 14 }
};

export const cardRewardPool = (characterId) =>
  cardsData.filter((card) => card.character === characterId && card.rarity !== 'basic').map((card) => card.id);

/** 依稀有度權重抽 count 張不重複的牌。 */
export const pickCards = (rng, characterId, weights, count) => {
  let pool = cardRewardPool(characterId);
  const picked = [];
  while (picked.length < count && pool.length > 0) {
    const byRarity = Object.entries(weights)
      .map(([rarity, weight]) => ({ weight, ids: pool.filter((id) => cardById(id).rarity === rarity) }))
      .filter(({ weight, ids }) => weight > 0 && ids.length > 0);
    const groups = byRarity.length > 0 ? byRarity : [{ weight: 1, ids: pool }];
    let roll = rng.next() * groups.reduce((sum, g) => sum + g.weight, 0);
    const group = groups.find((g) => { roll -= g.weight; return roll < 0; }) ?? groups[groups.length - 1];
    const id = rng.pick(group.ids);
    picked.push(id);
    pool = pool.filter((other) => other !== id);
  }
  return picked;
};

/** 戰利品。金幣、遺物、藥水直接入袋，卡牌由玩家三選一。 */
export const createReward = (rng, player, difficulty, potions = []) => {
  const base = rng.int(...GOLD_RANGE[difficulty]);
  const relicPool = difficulty === 'easy' ? [] : unownedRelics(player);
  const drops = rng.chance(POTION_DROP_CHANCE) && potions.length < POTION_SLOTS;
  return {
    gold: Math.round(base * (1 + relicSum(player, 'goldBonus'))),
    cardChoices: pickCards(rng, player.id, RARITY_WEIGHTS[difficulty], CARD_CHOICES),
    pickedCardId: null,
    relicId: relicPool.length > 0 ? rng.pick(relicPool) : null,
    potionId: drops ? rng.pick(potionsData).id : null
  };
};
