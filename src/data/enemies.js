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
  }
];

export const enemiesByDifficulty = (difficulty) => enemiesData.filter((enemy) => enemy.difficulty === difficulty);

export const ENEMY_DIFFICULTY = {
  easy: '普通',
  elite: '精英',
  boss: '首領'
};
