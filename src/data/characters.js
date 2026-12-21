/**
 * Character data for the game
 * Each character has unique stats and starting deck
 */
export const charactersData = [
  {
    id: 'ironclad',
    name: '爐心騎士',
    description: '胸口嵌著不熄的爐心，越打越熱。擅長力量與重擊。',
    maxHealth: 80,
    relic: 'burning_blood',
    image: '/assets/characters/ironclad.png',
    startingDeck: [
      'strike', 'strike', 'strike', 'strike', 'strike',  // 5張斬擊
      'defend', 'defend', 'defend', 'defend',  // 4張架盾
      'bash'  // 1張特殊起始牌
    ]
  },
  {
    id: 'silent',
    name: '霧刃旅人',
    description: '在長階迷霧裡獨行，以淬毒細刃與身法取勝。擅長中毒與閃避。',
    maxHealth: 70,
    relic: 'ring_of_the_snake',
    image: '/assets/characters/silent.png',
    startingDeck: [
      'strike', 'strike', 'strike', 'strike', 'strike', // 5張斬擊
      'defend', 'defend', 'defend', 'defend', 'defend', // 5張架盾
      'survivor', 'neutralize'  // 2張特殊起始牌
    ]
  },
  {
    id: 'defect',
    name: '發條占星師',
    description: '用發條星盤把雷光凝成雷珠，環繞身旁伺機引爆。擅長雷珠與連鎖。',
    maxHealth: 75,
    relic: 'cracked_core',
    orbSlots: 3,
    image: '/assets/characters/defect.png',
    startingDeck: [
      'strike', 'strike', 'strike', 'strike', // 4張斬擊
      'defend', 'defend', 'defend', 'defend', // 4張架盾
      'zap', 'dualcast' // 2張特殊起始牌
    ]
  }
];
