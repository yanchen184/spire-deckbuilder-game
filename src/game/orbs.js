import { absorbDamage } from './rules.js';

export const ORBS = {
  lightning: { name: '雷', icon: '⚡', passive: 2, evoke: 7 }
};

// orbs[0] 是最早凝聚、下一顆被引爆的珠。雷珠傷害不套用易傷與虛弱，但會被格擋吸收。
const hit = (enemy, damage, label) => {
  const absorbed = Math.min(enemy.block ?? 0, damage);
  const suffix = absorbed > 0 ? `（${absorbed} 點被格擋）` : '';
  return { enemy: absorbDamage(enemy, damage), message: `${label}對 ${enemy.name} 造成 ${damage} 點傷害${suffix}` };
};

export const evokeOrbs = ({ player, enemy, messages }, times) => {
  const [next, ...rest] = player.orbs ?? [];
  if (!next) return { player, enemy, messages: [...messages, '沒有雷珠可以引爆'] };
  const orb = ORBS[next];
  const result = Array.from({ length: times }).reduce((acc) => {
    if (acc.enemy.currentHealth <= 0) return acc;
    const { enemy: damaged, message } = hit(acc.enemy, orb.evoke, `引爆${orb.name}珠，`);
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
    messages: [...freed.messages, `凝聚 ${ORBS[type].name}珠`]
  };
};

export const triggerPassives = (combat) => (combat.player.orbs ?? []).reduce((acc, type) => {
  if (acc.enemy.currentHealth <= 0) return acc;
  const orb = ORBS[type];
  const { enemy, message } = hit(acc.enemy, orb.passive, `${orb.name}珠被動，`);
  return { ...acc, enemy, messages: [...acc.messages, message] };
}, combat);
