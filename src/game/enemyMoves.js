import { tr } from '../i18n/index.js';
import { enemyName } from '../i18n/text.js';

/**
 * 敵人招式。每個招式是一個意圖物件，欄位只描述效果：
 * damage×hits、block、strength（熱度）、weak / vulnerable（給玩家的悶熄 / 龜裂）、
 * allyBlock / allyStrength（所有敵人都獲得）、
 * playerStrength / playerDexterity（玩家熱度 / 沉著增減）、soot（塞進玩家棄牌堆的煤灰張數）。
 */
export const MOVES = {
  cinder_grub: {
    gnaw: { id: 'gnaw', name: '啃咬', damage: 10 },
    ram: { id: 'ram', name: '石殼衝撞', damage: 6, block: 5 },
    harden: { id: 'harden', name: '硬化', block: 6, strength: 2 }
  },
  ash_cantor: {
    hymn: { id: 'hymn', name: '添薪詠', block: 6, strength: 2 },
    staff: { id: 'staff', name: '灰杖擊', damage: 7 },
    chorus: { id: 'chorus', name: '餘燼齊唱', damage: 3, hits: 3 }
  },
  shell_mite: {
    pinch: { id: 'pinch', name: '夾刺', damage: 0 },
    molt: { id: 'molt', name: '蛻殼', strength: 2, block: 4 }
  },
  tar_blob: {
    spit: { id: 'spit', name: '吐煤灰', damage: 6, soot: 1 },
    slam: { id: 'slam', name: '黏身重壓', damage: 11 },
    gum: { id: 'gum', name: '焦油糊', weak: 2 }
  },
  bellows_warden: {
    blast: { id: 'blast', name: '風箱噴焰', damage: 12 },
    coal_toss: { id: 'coal_toss', name: '擲炭', damage: 7, vulnerable: 2 },
    bank_coals: { id: 'bank_coals', name: '封爐', block: 10 }
  },
  slag_golem: {
    fist: { id: 'fist', name: '熔拳', damage: 16 },
    cool: { id: 'cool', name: '冷卻', block: 12 },
    spray: { id: 'spray', name: '熔渣噴濺', damage: 6, playerStrength: -1, playerDexterity: -1 }
  },
  furnace_heart: {
    clamp: { id: 'clamp', name: '鐵鉗', damage: 14 },
    bank_fire: { id: 'bank_fire', name: '封火', block: 12, strength: 2 },
    cinder_rain: { id: 'cinder_rain', name: '燼雨', damage: 4, hits: 3, weak: 1 },
    meltdown_slam: { id: 'meltdown_slam', name: '熔毀重擊', damage: 16 },
    slag_wave: { id: 'slag_wave', name: '熔渣浪', damage: 6, hits: 3 },
    vent: { id: 'vent', name: '洩爐', vulnerable: 2, block: 10 }
  },
  coal_bat: {
    swoop: { id: 'swoop', name: '俯衝', damage: 5 },
    screech: { id: 'screech', name: '尖嘯', weak: 1 },
    flurry: { id: 'flurry', name: '亂翅', damage: 2, hits: 3 }
  },
  rust_hound: {
    bite: { id: 'bite', name: '鏽牙', damage: 9 },
    rend: { id: 'rend', name: '撕甲', damage: 5, vulnerable: 1 },
    lunge: { id: 'lunge', name: '連撲', damage: 4, hits: 2 }
  },
  lantern_wisp: {
    stoke: { id: 'stoke', name: '添火', allyStrength: 1 },
    flare: { id: 'flare', name: '燈焰', damage: 6 },
    shroud: { id: 'shroud', name: '光幕', allyBlock: 5 }
  },
  kiln_knight: {
    raise: { id: 'raise', name: '舉盾', block: 11 },
    cleave: { id: 'cleave', name: '重劈', damage: 15 },
    bash: { id: 'bash', name: '盾擊', damage: 8, block: 6 }
  },
  flue_keeper: {
    press: { id: 'press', name: '煙壓', damage: 10, weak: 1 },
    twin: { id: 'twin', name: '雙煙柱', damage: 6, hits: 2 },
    inhale: { id: 'inhale', name: '深吸氣', block: 12, strength: 2 },
    damper: { id: 'damper', name: '重閘門', damage: 17 }
  },
  bell_colossus: {
    toll: { id: 'toll', name: '報時', damage: 9, vulnerable: 1 },
    swing: { id: 'swing', name: '擺錘', damage: 7, hits: 2 },
    hum: { id: 'hum', name: '共鳴', allyBlock: 9, strength: 2 },
    peal: { id: 'peal', name: '巨響', damage: 19 }
  }
};

export const SHELL_MITE_PINCH = [5, 7];
export const SHELL_MITE_HARD_SHELL = 8;
export const BELLOWS_STOKE = 2;
export const BELLOWS_DOUSE_DAMAGE = 15;
export const SLAG_CRUST = 20;
export const FURNACE_MELTDOWN_BLOCK = 15;

/** 固定循環的敵人：依 step 取招式。 */
const CYCLES = {
  ash_cantor: ['hymn', 'staff', 'chorus'],
  slag_golem: ['fist', 'cool', 'fist', 'spray'],
  lantern_wisp: ['stoke', 'flare', 'shroud'],
  kiln_knight: ['bash', 'raise', 'cleave'],
  flue_keeper: ['press', 'twin', 'inhale', 'damper'],
  bell_colossus: ['toll', 'swing', 'hum', 'peal'],
  furnace_heart: ['clamp', 'bank_fire', 'cinder_rain'],
  furnace_heart_meltdown: ['meltdown_slam', 'slag_wave', 'vent']
};

const lastMove = (enemy) => enemy.moveHistory[enemy.moveHistory.length - 1];

/** 依權重擲骰，排除上一招（不會連續兩次同一招）。 */
const weightedNoRepeat = (enemy, rng, weights) => {
  const options = Object.entries(weights).filter(([id]) => id !== lastMove(enemy));
  const total = options.reduce((sum, [, w]) => sum + w, 0);
  let roll = rng.int(0, total - 1);
  for (const [id, weight] of options) {
    if (roll < weight) return id;
    roll -= weight;
  }
  return options[options.length - 1][0];
};

const cycleKey = (enemy) => (enemy.id === 'furnace_heart' && enemy.meltdown ? 'furnace_heart_meltdown' : enemy.id);

const chooseMove = {
  cinder_grub: (enemy, rng) => weightedNoRepeat(enemy, rng, { gnaw: 40, ram: 35, harden: 25 }),
  shell_mite: (enemy, rng) => (lastMove(enemy) !== 'molt' && rng.chance(0.25) ? 'molt' : 'pinch'),
  tar_blob: (enemy, rng) => weightedNoRepeat(enemy, rng, { spit: 35, slam: 40, gum: 25 }),
  coal_bat: (enemy, rng) => weightedNoRepeat(enemy, rng, { swoop: 45, screech: 25, flurry: 30 }),
  rust_hound: (enemy, rng) => weightedNoRepeat(enemy, rng, { bite: 40, rend: 30, lunge: 30 }),
  bellows_warden: (enemy, rng) => (enemy.moveHistory.length === 0
    ? 'coal_toss'
    : weightedNoRepeat(enemy, rng, { blast: 50, coal_toss: 30, bank_coals: 20 }))
};

const nextMoveId = (enemy, rng) => {
  const cycle = CYCLES[cycleKey(enemy)];
  if (cycle) return cycle[(enemy.step ?? 0) % cycle.length];
  return chooseMove[enemy.id](enemy, rng);
};

const intentFor = (enemy, moveId) => {
  const move = MOVES[enemy.id][moveId];
  if (enemy.id === 'shell_mite' && moveId === 'pinch') return { ...move, damage: enemy.pinchDamage };
  return move;
};

/** 依招式歷史或循環挑下一招，回傳帶著新意圖的敵人。 */
export const rollIntent = (enemy, rng) => ({ ...enemy, intent: intentFor(enemy, nextMoveId(enemy, rng)) });

/** 戰鬥開始時建立敵人：生命值在區間內擲骰再乘上這一段的倍率，各敵人的開場狀態一併設好。 */
export const spawnEnemy = (data, rng, scaling = { hp: 1, heat: 0 }) => {
  const hp = Math.round(rng.int(data.hp[0], data.hp[1]) * scaling.hp);
  const base = {
    id: data.id,
    name: data.name,
    description: data.description,
    difficulty: data.difficulty,
    maxHealth: hp,
    currentHealth: hp,
    block: 0,
    strength: scaling.heat,
    vulnerable: 0,
    weak: 0,
    burn: 0,
    step: 0,
    moveHistory: []
  };
  const extra = {
    shell_mite: () => ({ pinchDamage: rng.int(...SHELL_MITE_PINCH), hardShell: true }),
    bellows_warden: () => ({ turnDamage: 0 }),
    slag_golem: () => ({ block: SLAG_CRUST }),
    furnace_heart: () => ({ meltdown: false })
  }[data.id];
  return rollIntent({ ...base, ...(extra ? extra() : {}) }, rng);
};

/**
 * 敵人掉血後的被動反應。before/after 是同一個敵人受擊前後。
 * 回傳 { enemy, messages }。
 */
export const reactToHpLoss = (before, after) => {
  const lost = before.currentHealth - after.currentHealth;
  if (lost <= 0 || after.currentHealth <= 0) return { enemy: after, messages: [] };
  const half = after.maxHealth / 2;

  if (after.id === 'shell_mite' && after.hardShell && after.currentHealth < half) {
    return {
      enemy: { ...after, block: after.block + SHELL_MITE_HARD_SHELL, hardShell: false },
      messages: [tr(`${after.name} 硬化外殼，獲得 ${SHELL_MITE_HARD_SHELL} 點格擋`, `${enemyName(after)} hardens its shell and gains ${SHELL_MITE_HARD_SHELL} Block`)]
    };
  }
  if (after.id === 'bellows_warden') {
    const turnDamage = (after.turnDamage ?? 0) + lost;
    const doused = turnDamage >= BELLOWS_DOUSE_DAMAGE && after.strength > 0;
    return {
      enemy: { ...after, turnDamage, strength: doused ? 0 : after.strength },
      messages: doused ? [tr(`${after.name} 的火被澆熄，熱度歸零`, `${enemyName(after)} is doused: Heat reset to 0`)] : []
    };
  }
  if (after.id === 'furnace_heart' && !after.meltdown && after.currentHealth <= half) {
    const melted = { ...after, meltdown: true, step: 0, block: after.block + FURNACE_MELTDOWN_BLOCK };
    return {
      enemy: { ...melted, intent: MOVES.furnace_heart[CYCLES.furnace_heart_meltdown[0]] },
      messages: [tr(`${after.name} 熔毀了！獲得 ${FURNACE_MELTDOWN_BLOCK} 點格擋，攻勢轉猛`, `${enemyName(after)} melts down! It gains ${FURNACE_MELTDOWN_BLOCK} Block and turns more aggressive`)]
    };
  }
  return { enemy: after, messages: [] };
};

/** 招式執行後敵人自身的狀態變化（招式歷史、循環步數、風箱監工加溫）。 */
export const afterMove = (enemy) => {
  const moveId = enemy.intent?.id;
  const next = { ...enemy, moveHistory: [...enemy.moveHistory, moveId].slice(-3), step: (enemy.step ?? 0) + 1 };
  if (next.id !== 'bellows_warden') return { enemy: next, messages: [] };
  return {
    enemy: { ...next, strength: next.strength + BELLOWS_STOKE, turnDamage: 0 },
    messages: [tr(`${next.name} 鼓風加溫，獲得 ${BELLOWS_STOKE} 點熱度`, `${enemyName(next)} stokes itself: +${BELLOWS_STOKE} Heat`)]
  };
};

/** 給畫面用的意圖分類：有傷害就是攻擊，否則依效果分成防禦、增益、減益。 */
export const intentKinds = (intent) => {
  if (!intent) return [];
  const kinds = [];
  if (intent.damage !== undefined) kinds.push('attack');
  if (intent.block || intent.allyBlock) kinds.push('defend');
  if (intent.strength || intent.allyStrength) kinds.push('buff');
  if (intent.weak || intent.vulnerable || intent.playerStrength || intent.playerDexterity || intent.soot) kinds.push('debuff');
  return kinds;
};
