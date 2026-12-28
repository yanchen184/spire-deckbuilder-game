/**
 * 敵人資料。招式與被動在 src/game/enemyMoves.js。
 */
export const enemiesData = [
  {
    id: 'cinder_grub',
    name: '燼石蛆',
    description: '在長階裂縫裡啃食餘燼的石殼蛆，從不連續做同一件事。',
    hp: [36, 41],
    difficulty: 'easy'
  },
  {
    id: 'ash_cantor',
    name: '灰燼詠者',
    description: '照著固定的三拍子吟唱：先護身加溫，再杖擊，再齊唱。',
    hp: [42, 48],
    difficulty: 'easy'
  },
  {
    id: 'shell_mite',
    name: '殼蟎',
    description: '血量第一次掉到一半以下時，會立刻硬化外殼。',
    hp: [22, 28],
    difficulty: 'easy'
  },
  {
    id: 'tar_blob',
    name: '焦油團',
    description: '吐出的煤灰會塞進你的牌組，抽到就卡手。',
    hp: [36, 42],
    difficulty: 'easy'
  },
  {
    id: 'bellows_warden',
    name: '風箱監工',
    description: '每回合都把自己鼓得更熱。一回合內打它 15 點以上就能把火澆熄。',
    hp: [76, 82],
    difficulty: 'elite'
  },
  {
    id: 'slag_golem',
    name: '熔渣石像',
    description: '披著 20 點熔渣外殼開場，照固定節奏出拳與冷卻。',
    hp: [92, 98],
    difficulty: 'elite'
  },
  {
    id: 'furnace_heart',
    name: '熔爐之心',
    description: '長階頂端的熔爐核心。血量降到一半時熔毀，攻勢變得更猛。',
    hp: [170, 170],
    difficulty: 'boss'
  },
  {
    id: 'coal_bat',
    name: '煤翼蝠',
    description: '成群倒掛在階頂，尖嘯會讓人喘不過氣。',
    hp: [14, 18],
    difficulty: 'easy'
  },
  {
    id: 'rust_hound',
    name: '鏽犬',
    description: '齒縫卡著鐵屑的看門犬，咬住就會撕開護甲。',
    hp: [30, 35],
    difficulty: 'easy'
  },
  {
    id: 'lantern_wisp',
    name: '提燈幽焰',
    description: '替同伴添火、罩上光幕的游燈，先滅掉它。',
    hp: [24, 28],
    difficulty: 'easy'
  },
  {
    id: 'kiln_knight',
    name: '窯甲兵',
    description: '燒窯裡走出來的陶甲兵，舉盾之後必有重劈。',
    hp: [48, 54],
    difficulty: 'easy'
  },
  {
    id: 'flue_keeper',
    name: '煙道守門人',
    description: '第一段長階的守門人，深吸一口氣之後最危險。',
    hp: [112, 112],
    difficulty: 'boss'
  },
  {
    id: 'bell_colossus',
    name: '鳴鐘巨像',
    description: '掛在鏽廊盡頭的銅鐘，鐘聲會叫來煤翼蝠。',
    hp: [140, 140],
    difficulty: 'boss'
  }
];

export const enemyById = (id) => enemiesData.find((enemy) => enemy.id === id);

/** 三段長階各自的敵人編組；opening 是第一段第一戰，只出單一敵人。 */
export const ENCOUNTERS = {
  1: {
    opening: [['cinder_grub'], ['ash_cantor'], ['tar_blob']],
    easy: [['cinder_grub'], ['ash_cantor'], ['tar_blob'], ['shell_mite', 'shell_mite'], ['coal_bat', 'coal_bat']],
    elite: [['bellows_warden']],
    boss: [['flue_keeper']]
  },
  2: {
    easy: [['rust_hound', 'coal_bat'], ['cinder_grub', 'tar_blob'], ['shell_mite', 'lantern_wisp'], ['kiln_knight'], ['ash_cantor', 'coal_bat']],
    elite: [['slag_golem'], ['bellows_warden', 'coal_bat']],
    boss: [['bell_colossus', 'coal_bat', 'coal_bat']]
  },
  3: {
    easy: [['kiln_knight', 'lantern_wisp'], ['rust_hound', 'rust_hound'], ['ash_cantor', 'tar_blob', 'coal_bat'], ['shell_mite', 'shell_mite', 'lantern_wisp']],
    elite: [['slag_golem', 'lantern_wisp'], ['bellows_warden', 'rust_hound']],
    boss: [['furnace_heart']]
  }
};

/** 每一段的敵人生命倍率與開場熱度。 */
export const ACT_SCALING = {
  1: { hp: 1, heat: 0 },
  2: { hp: 1.22, heat: 0 },
  3: { hp: 1.4, heat: 1 }
};

export const ENEMY_DIFFICULTY = {
  easy: '普通',
  elite: '精英',
  boss: '首領'
};
