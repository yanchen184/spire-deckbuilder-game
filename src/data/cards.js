/**
 * 卡牌資料。效果欄位由 src/game/cardEffects.js 依序結算：
 * damage×hits（攻擊）→ block → cracked / smothered / burn（給敵人）→ heat / poise（自身）
 * → pressure → draw → blockNextTurn。特殊欄位：
 * - comboBonus：本回合已出 comboAfter 張以上時，damage 加上 comboBonus。
 * - blockAsDamage：先結算 block，再造成等同目前格擋的傷害。
 * - ventPressure：傷害為 Pressure × ventPressure，之後 Pressure 歸零。
 * - keepPressure：搭配 ventPressure，打出後蒸汽壓不歸零。
 * - unplayable：不能打出。
 * - target：enemy（要選目標）、all（所有敵人）、self。
 * - blockSpend：失去所有格擋，造成失去量 × blockSpend 的傷害。
 * - ifBlock / ifBlockBonus：目前格擋達 ifBlock 時多 ifBlockBonus 點傷害。
 * - perExhaust：本場戰鬥每消耗過 1 張牌多 perExhaust 點傷害。
 * - burnBurst：造成目標灼燒 × burnBurst 的傷害，然後清掉灼燒。
 * - burnMultiply：目標灼燒乘上這個倍數。burnSpread：把目標灼燒 × burnSpread 給其他敵人。
 * - burnPerPressure：額外給予蒸汽壓 × burnPerPressure 層灼燒。
 * - hitsPerCard：每段對應本回合打出的 1 張牌（含這張），最多 hitsPerCard 段。
 * - hitsPerPressure：每 hitsPerPressure 點蒸汽壓多打一段。
 * - pressureDamage / blockPerPressure：傷害或格擋加上蒸汽壓 × 倍數。
 * - pressureCost：蒸汽壓不足不能打出，打出時扣掉。
 * - energyGain、exhaustOther（消耗最左邊的其他手牌）、drawChain（抽 1 張，抽到指定類型就再抽，最多 max 張）、
 *   comboDraw（本回合已出 comboAfter 張以上時抽牌）、power（本場戰鬥持續效果，見 src/data/powers.js）。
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
    pressure: 3,
    block: 3,
    description: '獲得 3 點蒸汽壓與 3 點格擋。',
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
    block: 6,
    pressure: 1,
    description: '獲得 6 點格擋與 1 點蒸汽壓。',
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

  // 商店與戰利品的進階牌
  {
    id: 'sweeping_haft',
    character: 'hearthguard',
    name: '橫掃長柄',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    damage: 7,
    description: '對所有敵人造成 7 點傷害。',
    target: 'all'
  },
  {
    id: 'rampart_breaker',
    character: 'hearthguard',
    name: '破壘一擊',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    damage: 6,
    blockSpend: 2,
    description: '失去所有格擋，造成 6 點加失去量 ×2 的傷害。',
    target: 'enemy'
  },
  {
    id: 'ember_tithe',
    character: 'hearthguard',
    name: '燼稅',
    type: 'skill',
    rarity: 'common',
    energy: 0,
    exhaustOther: 1,
    block: 6,
    description: '消耗最左邊的其他手牌，獲得 6 點格擋。',
    target: 'self'
  },
  {
    id: 'tempered_blow',
    character: 'hearthguard',
    name: '淬鍊重擊',
    type: 'attack',
    rarity: 'common',
    energy: 2,
    damage: 13,
    ifBlock: 8,
    ifBlockBonus: 7,
    description: '造成 13 點傷害。格擋有 8 點以上時多 7 點。',
    target: 'enemy'
  },
  {
    id: 'ring_the_anvil',
    character: 'hearthguard',
    name: '敲砧',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    block: 6,
    cracked: 1,
    description: '獲得 6 點格擋，給予所有敵人 1 層龜裂。',
    target: 'all'
  },
  {
    id: 'pyre_oath',
    character: 'hearthguard',
    name: '焚誓',
    type: 'power',
    rarity: 'uncommon',
    energy: 1,
    power: { pyre_oath: 5 },
    description: '每當消耗 1 張牌，對所有敵人造成 5 點傷害。',
    target: 'self'
  },
  {
    id: 'ashen_mail',
    character: 'hearthguard',
    name: '灰鍊甲',
    type: 'power',
    rarity: 'uncommon',
    energy: 1,
    power: { ashen_mail: 4 },
    description: '每當消耗 1 張牌，獲得 4 點格擋。',
    target: 'self'
  },
  {
    id: 'spiked_bulwark',
    character: 'hearthguard',
    name: '棘壁',
    type: 'power',
    rarity: 'uncommon',
    energy: 1,
    power: { spikes: 4 },
    description: '每當敵人攻擊你，對牠造成 4 點傷害。',
    target: 'self'
  },
  {
    id: 'last_coal',
    character: 'hearthguard',
    name: '最後一塊煤',
    type: 'skill',
    rarity: 'uncommon',
    energy: 0,
    energyGain: 2,
    exhaust: true,
    description: '獲得 2 點能量。消耗。',
    target: 'self'
  },
  {
    id: 'banked_wall',
    character: 'hearthguard',
    name: '不熄之牆',
    type: 'power',
    rarity: 'rare',
    energy: 1,
    power: { banked_wall: 12 },
    description: '回合開始時保留最多 12 點格擋。',
    target: 'self'
  },
  {
    id: 'furnace_roar',
    character: 'hearthguard',
    name: '爐膛怒吼',
    type: 'attack',
    rarity: 'rare',
    energy: 2,
    damage: 10,
    perExhaust: 3,
    description: '對所有敵人造成 10 點傷害，本場每消耗過 1 張牌多 3 點。',
    target: 'all'
  },
  {
    id: 'split_knives',
    character: 'ashwalker',
    name: '分刃',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    damage: 5,
    burn: 2,
    description: '對所有敵人造成 5 點傷害，給予 2 層灼燒。',
    target: 'all'
  },
  {
    id: 'cinder_veil',
    character: 'ashwalker',
    name: '燼幕',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    block: 4,
    burn: 3,
    description: '獲得 4 點格擋，給予所有敵人 3 層灼燒。',
    target: 'all'
  },
  {
    id: 'smoke_trail',
    character: 'ashwalker',
    name: '煙蹤',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    block: 4,
    drawChain: { type: 'attack', max: 3 },
    description: '獲得 4 點格擋。抽 1 張牌，抽到攻擊牌就再抽（最多 3 張）。',
    target: 'self'
  },
  {
    id: 'ember_dance',
    character: 'ashwalker',
    name: '燼舞',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    damage: 4,
    hitsPerCard: 5,
    description: '本回合每打出 1 張牌（含這張）造成 4 點傷害，最多 5 次。',
    target: 'enemy'
  },
  {
    id: 'phantom_step',
    character: 'ashwalker',
    name: '虛步',
    type: 'skill',
    rarity: 'common',
    energy: 0,
    block: 3,
    comboAfter: 2,
    comboDraw: 1,
    description: '獲得 3 點格擋。本回合已出 2 張牌以上時抽 1 張。',
    target: 'self'
  },
  {
    id: 'burnt_offering',
    character: 'ashwalker',
    name: '燒盡之禮',
    type: 'skill',
    rarity: 'common',
    energy: 0,
    exhaustOther: 1,
    draw: 2,
    description: '消耗最左邊的其他手牌，抽 2 張牌。',
    target: 'self'
  },
  {
    id: 'fan_the_flames',
    character: 'ashwalker',
    name: '煽焰',
    type: 'skill',
    rarity: 'uncommon',
    energy: 1,
    burn: 2,
    burnMultiply: 2,
    exhaust: true,
    description: '給予 2 層灼燒，再讓目標的灼燒加倍。消耗。',
    target: 'enemy'
  },
  {
    id: 'flashover',
    character: 'ashwalker',
    name: '閃燃',
    type: 'attack',
    rarity: 'uncommon',
    energy: 1,
    damage: 0,
    burnBurst: 3,
    description: '造成目標灼燒 ×3 的傷害，然後清掉灼燒。',
    target: 'enemy'
  },
  {
    id: 'smolder_cloak',
    character: 'ashwalker',
    name: '悶燒斗篷',
    type: 'power',
    rarity: 'uncommon',
    energy: 1,
    power: { smolder: 2 },
    description: '回合結束時，給予所有敵人 2 層灼燒。',
    target: 'self'
  },
  {
    id: 'keen_rhythm',
    character: 'ashwalker',
    name: '銳律',
    type: 'power',
    rarity: 'rare',
    energy: 1,
    power: { keen_rhythm: 2 },
    description: '每回合第一次打出技能牌時，抽 2 張牌。',
    target: 'self'
  },
  {
    id: 'wildfire',
    character: 'ashwalker',
    name: '野火',
    type: 'skill',
    rarity: 'rare',
    energy: 2,
    burn: 8,
    burnSpread: 0.5,
    description: '給予 8 層灼燒，其他敵人獲得目標灼燒的一半。',
    target: 'enemy'
  },
  {
    id: 'scald_spray',
    character: 'steamwright',
    name: '燙霧噴灑',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    damage: 3,
    pressureDamage: 1,
    description: '對所有敵人造成 3 點傷害，再加上蒸汽壓。',
    target: 'all'
  },
  {
    id: 'pressure_plate',
    character: 'steamwright',
    name: '承壓胸甲',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    block: 4,
    blockPerPressure: 1,
    description: '獲得 4 點格擋，再加上蒸汽壓。',
    target: 'self'
  },
  {
    id: 'cog_cascade',
    character: 'steamwright',
    name: '齒輪連鎖',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    pressure: 2,
    drawChain: { type: 'skill', max: 3 },
    description: '獲得 2 點蒸汽壓。抽 1 張牌，抽到技能牌就再抽（最多 3 張）。',
    target: 'self'
  },
  {
    id: 'scrap_feed',
    character: 'steamwright',
    name: '餵料口',
    type: 'skill',
    rarity: 'common',
    energy: 0,
    exhaustOther: 1,
    pressure: 3,
    description: '消耗最左邊的其他手牌，獲得 3 點蒸汽壓。',
    target: 'self'
  },
  {
    id: 'heated_coil',
    character: 'steamwright',
    name: '熱線圈',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    burn: 3,
    burnPerPressure: 0.5,
    description: '給予 3 層灼燒，再加上蒸汽壓的一半。',
    target: 'enemy'
  },
  {
    id: 'rivet_storm',
    character: 'steamwright',
    name: '鉚釘風暴',
    type: 'attack',
    rarity: 'uncommon',
    energy: 2,
    damage: 6,
    hitsPerPressure: 3,
    description: '造成 6 點傷害，每 3 點蒸汽壓多打一次。',
    target: 'enemy'
  },
  {
    id: 'boiler_hymn',
    character: 'steamwright',
    name: '鍋爐頌',
    type: 'power',
    rarity: 'uncommon',
    energy: 1,
    power: { boiler: 2 },
    description: '回合開始時獲得 2 點蒸汽壓。',
    target: 'self'
  },
  {
    id: 'relief_port',
    character: 'steamwright',
    name: '洩壓孔',
    type: 'power',
    rarity: 'uncommon',
    energy: 1,
    power: { relief_port: 6 },
    description: '每當蒸汽壓因出牌歸零，獲得 6 點格擋。',
    target: 'self'
  },
  {
    id: 'blowdown',
    character: 'steamwright',
    name: '急排汽',
    type: 'skill',
    rarity: 'uncommon',
    energy: 0,
    pressureCost: 3,
    energyGain: 2,
    description: '失去 3 點蒸汽壓，獲得 2 點能量。',
    target: 'self'
  },
  {
    id: 'brass_sentry',
    character: 'steamwright',
    name: '黃銅哨衛',
    type: 'power',
    rarity: 'rare',
    energy: 2,
    power: { sentry: 7 },
    description: '回合結束時，對生命最低的敵人造成 7 點傷害。',
    target: 'self'
  },
  {
    id: 'kettle_burst',
    character: 'steamwright',
    name: '沸壺爆',
    type: 'attack',
    rarity: 'rare',
    energy: 2,
    damage: 0,
    ventPressure: 4,
    description: '對所有敵人造成蒸汽壓 ×4 的傷害，然後蒸汽壓歸零。',
    target: 'all'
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
