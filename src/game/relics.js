/** 三位角色的起始遺物。 */
export const RELICS = {
  stoked_core: {
    id: 'stoked_core',
    name: '鼓風爐心',
    description: '每回合第一張攻擊牌多造成 5 點傷害。',
    firstAttackBonus: 5
  },
  cinder_rhythm: {
    id: 'cinder_rhythm',
    name: '燼步節拍',
    description: '每回合每打出第 3 張牌，抽 1 張牌。',
    drawEveryNthCard: 3
  },
  brass_gauge: {
    id: 'brass_gauge',
    name: '黃銅壓力錶',
    description: '每場戰鬥開始時有 3 點蒸汽壓。',
    startPressure: 3
  }
};

export const relicOf = (player) => (player?.relic ? RELICS[player.relic] : null);
