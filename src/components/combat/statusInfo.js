import { POWERS } from '../../data/powers';
import { tr } from '../../i18n';

/** 戰場上看得到的狀態；icon 對應 src/assets/art/icons，{n} 換成目前層數。 */
const STATUSES = [
  { key: 'strength', name: ['熱度', 'Heat'], text: ['攻擊每段多 {n} 點傷害', 'Each hit deals {n} more damage'] },
  { key: 'dexterity', name: ['沉著', 'Poise'], text: ['每張格擋牌多 {n} 點格擋', 'Block cards give {n} more Block'] },
  { key: 'vulnerable', name: ['龜裂', 'Cracked'], text: ['受到的攻擊傷害多 40%，剩 {n} 回合', 'Takes 40% more attack damage for {n} turns'] },
  { key: 'weak', name: ['悶熄', 'Smothered'], text: ['造成的攻擊傷害少 30%，剩 {n} 回合', 'Deals 30% less attack damage for {n} turns'] },
  { key: 'burn', name: ['灼燒', 'Burn'], text: ['行動前失去 {n} 點生命，無視格擋，然後層數減半', 'Loses {n} HP before acting, ignoring Block, then Burn halves'] },
  { key: 'blockNextTurn', name: ['下回合格擋', 'Next-turn Block'], text: ['下回合開始時獲得 {n} 點格擋', 'Gain {n} Block at the start of your next turn'] },
];

const FLAGS = [
  { key: 'hardShell', name: ['硬殼', 'Hard Shell'], text: ['生命第一次低於一半時獲得 8 點格擋', 'Gains 8 Block the first time it drops below half HP'] },
  { key: 'meltdown', name: ['熔毀', 'Meltdown'], text: ['攻勢轉猛，不再回到原本的招式', 'Uses a more aggressive set of moves'] },
];

const fill = ([zh, en], n) => tr(zh, en).replace('{n}', Math.abs(n));

/** 單位目前該顯示的狀態清單：{ key, value, name, text }。 */
export const activeStatuses = (unit) => [
  ...STATUSES.filter(({ key }) => (unit[key] ?? 0) !== 0)
    .map(({ key, name, text }) => ({ key, value: unit[key], name: tr(...name), text: unit[key] < 0 ? tr('目前為負值，效果相反', 'Currently negative, so the effect is reversed') : fill(text, unit[key]) })),
  ...FLAGS.filter(({ key }) => unit[key]).map(({ key, name, text }) => ({ key, value: null, name: tr(...name), text: tr(...text) })),
  ...Object.entries(unit.powers ?? {}).filter(([key, value]) => POWERS[key] && value > 0)
    .map(([key, value]) => ({ key, value, name: tr(...POWERS[key].name), text: fill(POWERS[key].text, value) })),
];

export const statusLabel = (key) => {
  const found = [...STATUSES, ...FLAGS].find((status) => status.key === key) ?? POWERS[key];
  return found ? tr(...found.name) : key;
};
