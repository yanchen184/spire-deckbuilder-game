import { cardsData } from '../data/cards.js';

/** 戰鬥金幣區間：普通 12–18、精英 28–36、首領 80–90。 */
export const GOLD_RANGE = { easy: [12, 18], elite: [28, 36], boss: [80, 90] };
export const CARD_CHOICES = 3;

export const cardRewardPool = (characterId) =>
  cardsData.filter((card) => card.character === characterId && card.rarity !== 'basic').map((card) => card.id);

export const createReward = (rng, characterId, difficulty) => ({
  gold: rng.int(...GOLD_RANGE[difficulty]),
  cardChoices: rng.shuffle(cardRewardPool(characterId)).slice(0, CARD_CHOICES),
  pickedCardId: null
});
