import { cardById } from '../data/cards.js';
import { potionsData } from '../data/potions.js';
import { RARITY_WEIGHTS, pickCards } from './rewards.js';
import { relicSum, unownedRelics } from './relics.js';

export const SHOP_CARDS = 5;
export const SHOP_RELICS = 3;
export const SHOP_POTIONS = 2;
export const SALE_RATIO = 0.5;
export const CARD_PRICE = { common: [44, 54], uncommon: [66, 80], rare: [125, 145] };
export const RELIC_PRICE = [115, 150];
export const POTION_PRICE = [34, 46];
export const REMOVE_BASE_PRICE = 50;
export const REMOVE_STEP = 25;
/** 牌組少於這個張數就不能再刪。 */
export const MIN_DECK_SIZE = 6;

const discounted = (player, price) => Math.max(1, Math.round(price * (1 - relicSum(player, 'shopDiscount'))));

/** 刪卡價格：整局每刪過一張就漲 REMOVE_STEP。 */
export const removalPrice = (player, removals = 0) => discounted(player, REMOVE_BASE_PRICE + REMOVE_STEP * removals);

/** 進店時擺貨：五張卡（其中一張打折）、三件遺物、兩瓶藥水。 */
export const createShop = (rng, player) => {
  const cardIds = pickCards(rng, player.id, RARITY_WEIGHTS.shop, SHOP_CARDS);
  const saleIndex = rng.int(0, cardIds.length - 1);
  const cards = cardIds.map((id, i) => {
    const listPrice = discounted(player, rng.int(...CARD_PRICE[cardById(id).rarity]));
    const sale = i === saleIndex;
    return { kind: 'card', id, listPrice, price: sale ? Math.round(listPrice * SALE_RATIO) : listPrice, sale, sold: false };
  });
  const plain = (kind, range) => (id) => {
    const price = discounted(player, rng.int(...range));
    return { kind, id, listPrice: price, price, sale: false, sold: false };
  };
  const relics = rng.shuffle(unownedRelics(player)).slice(0, SHOP_RELICS).map(plain('relic', RELIC_PRICE));
  const potions = rng.shuffle(potionsData.map((p) => p.id)).slice(0, SHOP_POTIONS).map(plain('potion', POTION_PRICE));
  return { items: [...cards, ...relics, ...potions], removed: false };
};
