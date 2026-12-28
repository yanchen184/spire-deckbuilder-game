import { tr } from '../../i18n';
import { enemyName } from '../../i18n/text';

export const NODE_LABEL = {
  combat: ['戰鬥', 'Fight'],
  elite: ['精英', 'Elite'],
  boss: ['首領', 'Boss'],
  rest: ['歇腳處', 'Campfire'],
  shop: ['商店', 'Shop'],
  event: ['事件', 'Event'],
};

export const ACT_NAME = [['落灰階', 'Ashfall Steps'], ['風箱廊', 'Bellows Gallery'], ['爐心頂', 'The Heart Above']];

const RARITY = { common: ['普通', 'common'], uncommon: ['罕見', 'uncommon'], rare: ['稀有', 'rare'] };

/** 事件選項的代價與收穫，寫成一行。 */
export const effectText = ({ gold = 0, hp = 0, maxHp = 0, card, relic, potion, removeStrike }) => [
  gold !== 0 && tr(`金幣 ${gold > 0 ? '+' : ''}${gold}`, `${gold > 0 ? '+' : ''}${gold} gold`),
  hp !== 0 && tr(`生命 ${hp > 0 ? '+' : ''}${hp}`, `${hp > 0 ? '+' : ''}${hp} HP`),
  maxHp > 0 && tr(`最大生命 +${maxHp}`, `+${maxHp} max HP`),
  card && tr(`得到 1 張隨機${RARITY[card][0]}牌`, `Gain 1 random ${RARITY[card][1]} card`),
  relic && tr('得到 1 件隨機遺物', 'Gain 1 random relic'),
  potion && tr('得到 1 瓶隨機藥水', 'Gain 1 random potion'),
  removeStrike && tr('移除 1 張燼火斬', 'Remove 1 Ember Strike'),
].filter(Boolean).join(tr('，', ', ')) || tr('沒有變化', 'Nothing changes');

/** 這場戰鬥的敵人名字，連成一句。 */
export const foeNames = (enemies = []) => tr(enemies.map((e) => e.name).join('、'), enemies.map(enemyName).join(', '));
