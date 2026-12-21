import { absorbDamage } from './rules.js';
import { tr } from '../i18n/index.js';
import { enemyName, orbName } from '../i18n/text.js';

export const ORBS = {
  lightning: { name: '雷', icon: '⚡', passive: 2, evoke: 7 }
};

// orbs[0] 是最早凝聚、下一顆被引爆的珠。雷珠傷害不套用易傷與虛弱，但會被格擋吸收。
const hit = (enemy, damage, [zhLabel, enLabel]) => {
  const absorbed = Math.min(enemy.block ?? 0, damage);
  const message = tr(
    `${zhLabel}對 ${enemy.name} 造成 ${damage} 點傷害${absorbed > 0 ? `（${absorbed} 點被格擋）` : ''}`,
    `${enLabel}${damage} damage to ${enemyName(enemy)}${absorbed > 0 ? ` (${absorbed} blocked)` : ''}`
  );
  return { enemy: absorbDamage(enemy, damage), message };
};

export const evokeOrbs = ({ player, enemy, messages }, times) => {
  const [next, ...rest] = player.orbs ?? [];
  if (!next) return { player, enemy, messages: [...messages, tr('沒有雷珠可以引爆', 'No orb to evoke')] };
  const orb = ORBS[next];
  const result = Array.from({ length: times }).reduce((acc) => {
    if (acc.enemy.currentHealth <= 0) return acc;
    const { enemy: damaged, message } = hit(acc.enemy, orb.evoke, [`引爆${orb.name}珠，`, `Evoked ${orbName(next, orb)} orb: `]);
    return { enemy: damaged, messages: [...acc.messages, message] };
  }, { enemy, messages });
  return { player: { ...player, orbs: rest }, ...result };
};

export const channelOrb = (combat, type) => {
  const slots = combat.player.orbSlots ?? 0;
  if (slots <= 0 || !ORBS[type]) return combat;
  const freed = (combat.player.orbs ?? []).length >= slots ? evokeOrbs(combat, 1) : combat;
  return {
    ...freed,
    player: { ...freed.player, orbs: [...(freed.player.orbs ?? []), type] },
    messages: [...freed.messages, tr(`凝聚 ${ORBS[type].name}珠`, `Channeled ${orbName(type, ORBS[type])} orb`)]
  };
};

export const triggerPassives = (combat) => (combat.player.orbs ?? []).reduce((acc, type) => {
  if (acc.enemy.currentHealth <= 0) return acc;
  const orb = ORBS[type];
  const { enemy, message } = hit(acc.enemy, orb.passive, [`${orb.name}珠被動，`, `${orbName(type, orb)} orb passive: `]);
  return { ...acc, enemy, messages: [...acc.messages, message] };
}, combat);
