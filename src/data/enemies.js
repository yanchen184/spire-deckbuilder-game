/**
 * 敵人資料。生命值區間與招式數值取自原作第一幕、進階 0（Ascension 0）。
 * 招式選擇邏輯在 src/game/enemyMoves.js。與原作的差異列在 openspec/baseline-report.md。
 */
export const enemiesData = [
  {
    id: 'jaw_worm',
    name: '碎石蠕蟲',
    description: '在長階石縫裡鑽行，用石質下顎啃碎落腳處。',
    hp: [40, 44],
    image: '/assets/enemies/jaw_worm.png',
    difficulty: 'easy'
  },
  {
    id: 'cultist',
    name: '灰燼祭司',
    description: '向墜落的燼星禱告，每回合都更加狂熱。',
    hp: [48, 54],
    image: '/assets/enemies/cultist.png',
    difficulty: 'easy'
  },
  {
    id: 'louse',
    name: '捲殼甲蟲',
    description: '一受攻擊就捲成硬殼保護自己。',
    hp: [20, 30],
    image: '/assets/enemies/louse.png',
    difficulty: 'easy'
  },
  {
    id: 'acid_slime',
    name: '焦油團',
    description: '甩出的焦油會黏進你的牌組。',
    hp: [38, 46],
    image: '/assets/enemies/slime.png',
    difficulty: 'easy'
  },
  {
    id: 'gremlin_nob',
    name: '暴躁監工',
    description: '長階的看守頭目，最恨人耍花招：你每用一張技能，它就更火大。',
    hp: [82, 86],
    image: '/assets/enemies/gremlin_nob.png',
    difficulty: 'elite'
  },
  {
    id: 'lagavulin',
    name: '沉眠石像',
    description: '披著苔甲沉睡的石像。被打到或睡滿三回合就會醒來。',
    hp: [109, 111],
    image: '/assets/enemies/lagavulin.png',
    difficulty: 'elite'
  },
  {
    id: 'guardian',
    name: '青銅門衛',
    description: '鎮守長階頂端的青銅機關。受到足夠傷害會闔上外殼並長出尖刺。',
    hp: [240, 240],
    image: '/assets/enemies/guardian.png',
    difficulty: 'boss'
  }
];

export const enemiesByDifficulty = (difficulty) => enemiesData.filter((enemy) => enemy.difficulty === difficulty);

export const ENEMY_DIFFICULTY = {
  easy: '普通',
  elite: '精英',
  boss: '首領'
};
