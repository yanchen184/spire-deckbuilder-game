/**
 * Card data for the game
 * Cards are divided into three types: Attack, Skill, and Power
 */
export const cardsData = [
  // 基礎牌 - 共用
  {
    id: 'strike',
    name: '斬擊',
    type: 'attack',
    rarity: 'basic',
    energy: 1,
    value: 6,
    description: '造成 6 點傷害。',
    image: '/assets/cards/strike.png',
    target: 'enemy'
  },
  {
    id: 'defend',
    name: '架盾',
    type: 'skill',
    rarity: 'basic',
    energy: 1,
    value: 5,
    description: '獲得 5 點格擋。',
    image: '/assets/cards/defend.png',
    target: 'self',
    effect: 'block'
  },
  
  // 爐心騎士牌
  {
    id: 'bash',
    name: '震盪錘',
    type: 'attack',
    rarity: 'basic',
    energy: 2,
    value: 8,
    description: '造成 8 點傷害。給予目標 2 層易傷。',
    image: '/assets/cards/bash.png',
    target: 'enemy',
    effect: 'vulnerable',
    effectValue: 2
  },
  {
    id: 'anger',
    character: 'ironclad',
    name: '燎原斬',
    type: 'attack',
    rarity: 'common',
    energy: 0,
    value: 6,
    description: '造成 6 點傷害。將該牌的一張複製加入你的棄牌堆。',
    image: '/assets/cards/anger.png',
    target: 'enemy',
    effect: 'copy'
  },
  {
    id: 'bodyslam',
    character: 'ironclad',
    name: '盾牌衝撞',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    value: 0,
    description: '造成等同於你當前格擋值的傷害。',
    image: '/assets/cards/bodyslam.png',
    target: 'enemy',
    effect: 'dynamic',
    dynamicStat: 'block'
  },
  {
    id: 'inflame',
    character: 'ironclad',
    name: '爐心鼓動',
    type: 'power',
    rarity: 'uncommon',
    energy: 1,
    description: '獲得 2 點力量。',
    image: '/assets/cards/inflame.png',
    target: 'self',
    effect: 'strength',
    effectValue: 2
  },
  
  {
    id: 'twinstrike',
    character: 'ironclad',
    name: '雙刃連擊',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    value: 5,
    hits: 2,
    description: '造成 5 點傷害 2 次。',
    target: 'enemy'
  },
  {
    id: 'ironwave',
    character: 'ironclad',
    name: '攻守一式',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    value: 5,
    block: 5,
    description: '獲得 5 點格擋。造成 5 點傷害。',
    target: 'enemy'
  },
  {
    id: 'clothesline',
    character: 'ironclad',
    name: '掃腿重摔',
    type: 'attack',
    rarity: 'common',
    energy: 2,
    value: 12,
    description: '造成 12 點傷害。給予目標 2 層虛弱。',
    target: 'enemy',
    effect: 'weak',
    effectValue: 2
  },

  {
    id: 'shrugitoff',
    character: 'ironclad',
    name: '咬牙硬撐',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    value: 8,
    description: '獲得 8 點格擋。',
    target: 'self',
    effect: 'block'
  },

  // 霧刃旅人牌
  {
    id: 'neutralize',
    name: '霧針',
    type: 'attack',
    rarity: 'basic',
    energy: 0,
    value: 3,
    description: '造成 3 點傷害。給予目標 1 層虛弱。',
    image: '/assets/cards/neutralize.png',
    target: 'enemy',
    effect: 'weak',
    effectValue: 1
  },
  {
    id: 'poisonedstab',
    character: 'silent',
    name: '淬毒刺',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    value: 6,
    description: '造成 6 點傷害。給予目標 3 層中毒。',
    image: '/assets/cards/poisonedstab.png',
    target: 'enemy',
    effect: 'poison',
    effectValue: 3
  },
  {
    id: 'dodge',
    character: 'silent',
    name: '殘影步',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    value: 4,
    description: '獲得 4 點格擋。下回合再獲得 4 點格擋。',
    image: '/assets/cards/dodge.png',
    target: 'self',
    effect: 'block',
    secondaryEffect: 'blockNextTurn',
    secondaryValue: 4
  },
  
  {
    id: 'survivor',
    name: '伏身',
    type: 'skill',
    rarity: 'basic',
    energy: 1,
    value: 8,
    description: '獲得 8 點格擋。',
    target: 'self',
    effect: 'block'
  },
  {
    id: 'suckerpunch',
    character: 'silent',
    name: '冷拳',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    value: 7,
    description: '造成 7 點傷害。給予目標 1 層虛弱。',
    target: 'enemy',
    effect: 'weak',
    effectValue: 1
  },
  {
    id: 'deadlypoison',
    character: 'silent',
    name: '蝕骨毒霧',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    description: '給予目標 5 層中毒。',
    target: 'enemy',
    effect: 'poison',
    effectValue: 5
  },
  {
    id: 'footwork',
    character: 'silent',
    name: '輕身術',
    type: 'power',
    rarity: 'uncommon',
    energy: 1,
    description: '獲得 2 點敏捷。',
    target: 'self',
    effect: 'dexterity',
    effectValue: 2
  },

  {
    id: 'slice',
    character: 'silent',
    name: '薄刃',
    type: 'attack',
    rarity: 'common',
    energy: 0,
    value: 6,
    description: '造成 6 點傷害。',
    target: 'enemy'
  },
  {
    id: 'daggerthrow',
    character: 'silent',
    name: '擲刃',
    type: 'attack',
    rarity: 'common',
    energy: 1,
    value: 9,
    description: '造成 9 點傷害。',
    target: 'enemy'
  },

  // 發條占星師牌
  {
    id: 'zap',
    name: '引雷',
    type: 'skill',
    rarity: 'basic',
    energy: 1,
    description: '凝聚 1 顆雷珠。',
    image: '/assets/cards/zap.png',
    target: 'self',
    effect: 'channel',
    effectValue: 'lightning'
  },
  {
    id: 'dualcast',
    name: '雙重共鳴',
    type: 'skill',
    rarity: 'basic',
    energy: 1,
    description: '引爆你最右側的雷珠 2 次。',
    image: '/assets/cards/dualcast.png',
    target: 'self',
    effect: 'evoke',
    effectValue: 2
  },
  {
    id: 'ballLightning',
    character: 'defect',
    name: '雷珠彈',
    type: 'attack',
    rarity: 'uncommon',
    energy: 1,
    value: 7,
    description: '造成 7 點傷害。凝聚 1 顆雷珠。',
    image: '/assets/cards/balllightning.png',
    target: 'enemy',
    effect: 'channel',
    effectValue: 'lightning'
  },

  {
    id: 'beamcell',
    character: 'defect',
    name: '聚焦光束',
    type: 'attack',
    rarity: 'common',
    energy: 0,
    value: 3,
    description: '造成 3 點傷害。給予目標 1 層易傷。',
    target: 'enemy',
    effect: 'vulnerable',
    effectValue: 1
  },
  {
    id: 'leap',
    character: 'defect',
    name: '齒輪護殼',
    type: 'skill',
    rarity: 'common',
    energy: 1,
    value: 9,
    description: '獲得 9 點格擋。',
    target: 'self',
    effect: 'block'
  },

  // 狀態牌：由敵人塞進牌堆，戰鬥結束後消失
  {
    id: 'slimed',
    name: '焦油',
    type: 'status',
    rarity: 'special',
    energy: 1,
    description: '消耗。',
    target: 'self',
    exhaust: true
  }
];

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
