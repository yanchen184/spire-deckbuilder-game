/**
 * 卡牌資料。效果欄位由 src/game/cardEffects.js 依序結算：
 * damage×hits（攻擊）→ block → cracked / smothered / burn（給敵人）→ heat / poise（自身）
 * → pressure → draw → blockNextTurn。特殊欄位：
 * - comboBonus：本回合已出 comboAfter 張以上時，damage 加上 comboBonus。
 * - blockAsDamage：先結算 block，再造成等同目前格擋的傷害。
 * - ventPressure：傷害為 Pressure × ventPressure，之後 Pressure 歸零。
 * - keepPressure：搭配 ventPressure，打出後蒸汽壓不歸零。
 * - unplayable：不能打出。
 */
export const cardsData = [
  // 共用基礎牌
  {
    id: 'ember_strike',
    name: '燼火斬',
    type: 'attack',
    rarity: 'basic',
    energy: 1,
    damage: 7,
    description: '造成 7 點傷害。',
    target: 'enemy'
  },
  {
    id: 'ward',
    name: '護壁',
    type: 'skill',
    rarity: 'basic',
    energy: 1,
    block: 6,
    description: '獲得 6 點格擋。',
    target: 'self'
  },

  // 起始特殊牌
  {
    id: 'anvil_drop',
    character: 'hearthguard',
    name: '鐵砧落',
    type: 'attack',
    rarity: 'basic',
    energy: 2,
    damage: 10,
    cracked: 1,
    block: 3,
    description: '造成 10 點傷害，給予 1 層龜裂。獲得 3 點格擋。',
    target: 'enemy'
  },
  {
    id: 'ash_dart',
    character: 'ashwalker',
    name: '灰燼飛鏢',
    type: 'attack',
    rarity: 'basic',
    energy: 0,
    damage: 3,
    burn: 2,
    description: '造成 3 點傷害，給予 2 層灼燒。',
    target: 'enemy'
  },
  {
    id: 'smoke_veil',
    character: 'ashwalker',
    name: '煙幕',
    type: 'skill',
    rarity: 'basic',
    energy: 1,
    block: 6,
    draw: 1,
    description: '獲得 6 點格擋，抽 1 張牌。',
    target: 'self'
  },
  {
    id: 'stoke_boiler',
    character: 'steamwright',
    name: '添煤加壓',
    type: 'skill',
    rarity: 'basic',
    energy: 1,
    pressure: 4,
    block: 3,
    description: '獲得 4 點蒸汽壓與 3 點格擋。',
    target: 'self'
  },
  {
    id: 'vent_blast',
    character: 'steamwright',
    name: '洩壓衝擊',
    type: 'attack',
    rarity: 'basic',
    energy: 1,
    damage: 0,
    ventPressure: 3,
    description: '造成蒸汽壓 ×3 的傷害，然後蒸汽壓歸零。',
    target: 'enemy'
  },

  // 爐心騎士
  {
    id: 'follow_through',
    character: 'hearthguard',
    name: '順勢斬',
    type: 'attack',
    rarity: 'common',
    energy: 0,
    damage: 4,
    comboAfter: 2,
    comboBonus: 4,
    description: '造成 4 點傷害。本回合已出 2 張牌以上時多 4 點。',
    target: 'enemy'
  },
  {
    id: 'bulwark_charge',
    character: 'hearthguard',
    name: '堡壘衝撞',
    type: 'attack',
    rarity: 'uncommon',
    energy: 2,
    damage: 0,
    block: 6,
    blockAsDamage: true,
    description: '獲得 6 點格擋，再造成等同你目前格擋的傷害。',
    target: 'enemy'
  },
  {
    id: 'stoke_core',
    character: 'hearthguard',
    name: '添火',
    type: 'power',
    rarity: 'uncommon',
    energy: 2,
    heat: 3,
    description: '獲得 3 點熱度。',
    target: 'self'
  },
  {
    id: 'hammer_rhythm',
    character: 'hearthguard',
    name: '錘律',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    damage: 3,
    hits: 3,
    description: '造成 3 點傷害 3 次。',
    target: 'enemy'
  },
  {
    id: 'guard_swing',
    character: 'hearthguard',
    name: '護身揮擊',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    damage: 6,
    block: 4,
    description: '造成 6 點傷害，獲得 4 點格擋。',
    target: 'enemy'
  },
  {
    id: 'smother_slam',
    character: 'hearthguard',
    name: '悶燼摔',
    type: 'attack',
    rarity: 'common',
    energy: 2,
    damage: 13,
    smothered: 1,
    description: '造成 13 點傷害，給予 1 層悶熄。',
    target: 'enemy'
  },
  {
    id: 'forge_wall',
    character: 'hearthguard',
    name: '鍛壁',
    type: 'skill',
    rarity: 'common',
    energy: 2,
    block: 14,
    description: '獲得 14 點格擋。',
    target: 'self'
  },

  // 霧刃旅人
  {
    id: 'cinder_prick',
    character: 'ashwalker',
    name: '燼刺',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    damage: 5,
    burn: 3,
    description: '造成 5 點傷害，給予 3 層灼燒。',
    target: 'enemy'
  },
  {
    id: 'ash_step',
    character: 'ashwalker',
    name: '灰步',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    block: 5,
    blockNextTurn: 3,
    description: '獲得 5 點格擋。下回合獲得 3 點格擋。',
    target: 'self'
  },
  {
    id: 'choking_jab',
    character: 'ashwalker',
    name: '嗆煙擊',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    damage: 6,
    smothered: 2,
    description: '造成 6 點傷害，給予 2 層悶熄。',
    target: 'enemy'
  },
  {
    id: 'kindle',
    character: 'ashwalker',
    name: '點燃',
    type: 'skill',
    rarity: 'uncommon',
    energy: 1,
    burn: 4,
    description: '給予 4 層灼燒。',
    target: 'enemy'
  },
  {
    id: 'poised_stance',
    character: 'ashwalker',
    name: '沉著架式',
    type: 'power',
    rarity: 'uncommon',
    energy: 1,
    poise: 2,
    description: '獲得 2 點沉著。',
    target: 'self'
  },
  {
    id: 'quick_ember',
    character: 'ashwalker',
    name: '速燼',
    type: 'attack',
    rarity: 'common',
    energy: 0,
    damage: 5,
    description: '造成 5 點傷害。',
    target: 'enemy'
  },
  {
    id: 'flicker_knife',
    character: 'ashwalker',
    name: '閃刃',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    damage: 7,
    draw: 1,
    description: '造成 7 點傷害，抽 1 張牌。',
    target: 'enemy'
  },

  // 蒸汽匠師
  {
    id: 'pressure_shot',
    character: 'steamwright',
    name: '壓射',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    damage: 8,
    pressure: 2,
    description: '造成 8 點傷害，獲得 2 點蒸汽壓。',
    target: 'enemy'
  },
  {
    id: 'rivet_burst',
    character: 'steamwright',
    name: '鉚釘連射',
    type: 'attack',
    rarity: 'common',
    energy: 0,
    damage: 3,
    hits: 2,
    description: '造成 3 點傷害 2 次。',
    target: 'enemy'
  },
  {
    id: 'brass_plating',
    character: 'steamwright',
    name: '黃銅護板',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    block: 7,
    pressure: 1,
    description: '獲得 7 點格擋與 1 點蒸汽壓。',
    target: 'self'
  },
  {
    id: 'safety_valve',
    character: 'steamwright',
    name: '安全閥',
    type: 'attack',
    rarity: 'uncommon',
    energy: 1,
    damage: 0,
    ventPressure: 2,
    keepPressure: true,
    description: '造成蒸汽壓 ×2 的傷害，蒸汽壓不會歸零。',
    target: 'enemy'
  },
  {
    id: 'overpressure',
    character: 'steamwright',
    name: '超壓',
    type: 'skill',
    rarity: 'uncommon',
    energy: 1,
    pressure: 4,
    exhaust: true,
    description: '獲得 4 點蒸汽壓。消耗。',
    target: 'self'
  },

  // 狀態牌：由敵人塞進棄牌堆，戰鬥結束後消失
  {
    id: 'soot',
    name: '煤灰',
    type: 'status',
    rarity: 'special',
    energy: 0,
    unplayable: true,
    description: '無法打出。',
    target: 'self'
  }
];

export const cardById = (id) => cardsData.find((card) => card.id === id);

// 卡牌稀有度映射
export const CARD_RARITY = {
  basic: '基礎',
  common: '普通',
  uncommon: '稀有',
  rare: '罕見',
  special: '特殊'
};

// 卡牌類型映射
export const CARD_TYPE = {
  attack: '攻擊',
  skill: '技能',
  power: '能力',
  status: '狀態'
};
