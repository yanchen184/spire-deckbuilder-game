/**
 * 角色資料：起始生命、起始遺物與起始牌組。
 */
export const charactersData = [
  {
    id: 'hearthguard',
    name: '爐心騎士',
    description: '胸口嵌著不熄的爐心。每回合第一擊最重，擅長熱度與格擋反打。',
    maxHealth: 76,
    relic: 'stoked_core',
    image: 'art/heroes/hearthguard.webp',
    color: '#d9622b',
    startingDeck: [
      'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
      'ward', 'ward', 'ward', 'ward',
      'anvil_drop'
    ]
  },
  {
    id: 'ashwalker',
    name: '霧刃旅人',
    description: '在長階煙塵裡獨行，用灼燒慢慢燒穿敵人，出牌越多抽得越多。',
    maxHealth: 68,
    relic: 'cinder_rhythm',
    image: 'art/heroes/ashwalker.webp',
    color: '#5fa39a',
    startingDeck: [
      'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
      'ward', 'ward', 'ward', 'ward',
      'ash_dart', 'smoke_veil'
    ]
  },
  {
    id: 'steamwright',
    name: '蒸汽匠師',
    description: '背著黃銅鍋爐上階。蒸汽壓每回合自動化為格擋，也能一口氣洩壓重擊。',
    maxHealth: 72,
    relic: 'brass_gauge',
    image: 'art/heroes/steamwright.webp',
    color: '#c9a227',
    startingDeck: [
      'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
      'ward', 'ward', 'ward', 'ward',
      'stoke_boiler', 'vent_blast'
    ]
  }
];
