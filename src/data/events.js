/**
 * 途中事件。choices 的 effect 欄位由 src/game/journey.js 結算：
 * gold / hp / maxHp 為增減量；card 為隨機一張該稀有度的牌；relic / potion 為隨機一件；
 * removeStrike 移除一張燼火斬。需要付出金幣的選項在金幣不足時不能選。
 */
export const eventsData = [
  {
    id: 'cold_forge',
    title: ['冷掉的鍛爐', 'The Cold Forge'],
    text: ['階旁有一座熄了很久的鍛爐，爐膛裡還卡著半成品。', 'A long-dead forge stands by the stair, half-finished work still stuck in its throat.'],
    choices: [
      { id: 'light', label: ['用自己的火點燃它', 'Light it with your own fire'], effect: { hp: -6, card: 'uncommon' } },
      { id: 'strip', label: ['拆零件去賣', 'Strip it for parts'], effect: { gold: 30 } }
    ]
  },
  {
    id: 'stuck_cart',
    title: ['卡住的推車', 'The Stuck Cart'],
    text: ['一輛載滿瓶罐的推車卡在斷階上，車夫急得滿頭是灰。', 'A cart full of bottles is wedged on a broken step, its driver grey with ash and worry.'],
    choices: [
      { id: 'push', label: ['幫忙推上去', 'Put your shoulder to it'], effect: { hp: -7, gold: 45 } },
      { id: 'buy', label: ['買一瓶減輕重量', 'Buy a bottle to lighten the load'], effect: { gold: -20, potion: true } },
      { id: 'pass', label: ['繞過去', 'Walk around'], effect: {} }
    ]
  },
  {
    id: 'silent_bell',
    title: ['不響的鐘', 'The Silent Bell'],
    text: ['鐘舌被人用布纏住了。布底下有東西在發燙。', 'Someone has wrapped the clapper in cloth. Something under the cloth is hot.'],
    choices: [
      { id: 'unwrap', label: ['徒手拆開布條', 'Unwrap it bare-handed'], effect: { hp: -10, relic: true } },
      { id: 'sit', label: ['在鐘下坐一會', 'Sit beneath it for a while'], effect: { hp: 14 } }
    ]
  },
  {
    id: 'ember_pool',
    title: ['餘燼池', 'The Ember Pool'],
    text: ['池裡沒有水，只有慢慢呼吸的炭火。', 'There is no water in the pool, only coals breathing slowly.'],
    choices: [
      { id: 'wade', label: ['走進去', 'Wade in'], effect: { hp: -5, maxHp: 7 } },
      { id: 'offer', label: ['投入一張燼火斬', 'Offer one Ember Strike'], effect: { removeStrike: true } },
      { id: 'pass', label: ['離開', 'Leave'], effect: {} }
    ]
  },
  {
    id: 'lost_apprentice',
    title: ['迷路的學徒', 'The Lost Apprentice'],
    text: ['一個小學徒抱著工具箱，說師傅在上面等他，但他沒有過路錢。', 'A young apprentice hugs a toolbox. The master is waiting further up, but the toll is too much.'],
    choices: [
      { id: 'pay', label: ['替他付過路錢', 'Pay the toll'], effect: { gold: -40, relic: true } },
      { id: 'share', label: ['分他一半乾糧，一起歇腳', 'Share your rations and rest together'], effect: { hp: 10 } }
    ]
  },
  {
    id: 'wall_of_names',
    title: ['記名牆', 'The Wall of Names'],
    text: ['每個上過長階的人都在牆上留了字。最底下還有一塊空白。', 'Everyone who climbed the stair left a line here. There is one blank space near the bottom.'],
    choices: [
      { id: 'carve', label: ['刻下自己的招式', 'Carve your own technique'], effect: { card: 'common' } },
      { id: 'read', label: ['讀完前人的句子', 'Read what the others wrote'], effect: { gold: 15, hp: 6 } }
    ]
  }
];

export const eventById = (id) => eventsData.find((event) => event.id === id);
