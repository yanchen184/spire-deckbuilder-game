/** 藥水：戰鬥中使用一次就消失。target 為 enemy 的要選目標。 */
export const POTION_SLOTS = 3;

export const potionsData = [
  { id: 'fire_vial', name: '烈焰瓶', description: '對一名敵人造成 18 點傷害。', target: 'enemy', damage: 18 },
  { id: 'iron_brew', name: '鐵釀', description: '獲得 14 點格擋。', target: 'self', block: 14 },
  { id: 'mist_tonic', name: '霧飲', description: '抽 3 張牌。', target: 'self', draw: 3 },
  { id: 'heat_draught', name: '沸血飲', description: '獲得 2 點熱度。', target: 'self', heat: 2 },
  { id: 'mend_salve', name: '癒合膏', description: '回復 14 點生命。', target: 'self', heal: 14 },
  { id: 'spark_drop', name: '火星滴', description: '獲得 2 點能量。', target: 'self', energyGain: 2 }
];

export const potionById = (id) => potionsData.find((potion) => potion.id === id);
