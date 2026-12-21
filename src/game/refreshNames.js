import { cardsData } from '../data/cards.js';
import { charactersData } from '../data/characters.js';
import { enemiesData } from '../data/enemies.js';
import { MOVES } from './enemyMoves.js';

const CARD_PILES = ['deck', 'hand', 'drawPile', 'discardPile', 'exhaustPile'];

const withTexts = (target, source) => (source
  ? { ...target, name: source.name, description: source.description }
  : target);

const refreshCard = (card) => withTexts(card, cardsData.find((c) => c.id === card.id));

const refreshEnemy = (enemy) => {
  const named = withTexts(enemy, enemiesData.find((e) => e.id === enemy.id));
  const move = enemy.intent ? MOVES[enemy.id]?.[enemy.intent.id] : undefined;
  return move ? { ...named, intent: { ...enemy.intent, name: move.name } } : named;
};

/**
 * 存檔裡的卡牌、角色、敵人與招式帶著建立當時的名稱與說明；依 id 換成目前資料的文字，數值不動。
 * 戰鬥紀錄是已發生的訊息，維持原樣。
 */
export const refreshNames = (state) => {
  if (!state) return state;
  const piles = Object.fromEntries(CARD_PILES
    .filter((key) => Array.isArray(state[key]))
    .map((key) => [key, state[key].map(refreshCard)]));
  return {
    ...state,
    ...piles,
    player: state.player ? withTexts(state.player, charactersData.find((c) => c.id === state.player.id)) : state.player,
    currentEnemy: state.currentEnemy ? refreshEnemy(state.currentEnemy) : state.currentEnemy
  };
};
