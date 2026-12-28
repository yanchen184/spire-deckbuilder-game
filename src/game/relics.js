/** 遺物。前三件是角色起始遺物，其餘（shop: true）可在商店、精英與事件取得。 */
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
  },
  tin_flask: { id: 'tin_flask', name: '錫製水壺', description: '每場戰鬥勝利後回復 4 點生命。', healAfterCombat: 4, shop: true },
  ember_lens: { id: 'ember_lens', name: '聚燼鏡片', description: '你給予的灼燒多 1 層。', burnBonus: 1, shop: true },
  spiked_ring: { id: 'spiked_ring', name: '帶刺環扣', description: '敵人攻擊你時受到 3 點傷害。', thorns: 3, shop: true },
  spare_bellows: { id: 'spare_bellows', name: '備用風箱', description: '每場戰鬥第一回合多 1 點能量。', firstTurnEnergy: 1, shop: true },
  sooty_coin: { id: 'sooty_coin', name: '燻黑銅幣', description: '戰鬥獲得的金幣多 25%。', goldBonus: 0.25, shop: true },
  thick_apron: { id: 'thick_apron', name: '厚皮圍裙', description: '每場戰鬥開始時有 8 點格擋。', startBlock: 8, shop: true },
  chalk_map: { id: 'chalk_map', name: '粉筆階圖', description: '每場戰鬥第一回合多抽 2 張牌。', firstTurnDraw: 2, shop: true },
  coal_charm: { id: 'coal_charm', name: '暖煤護符', description: '取得時最大生命 +10，並回復 10 點生命。', maxHealth: 10, shop: true },
  soot_glove: { id: 'soot_glove', name: '煤灰手套', description: '每當消耗 1 張牌，獲得 3 點格擋。', exhaustBlock: 3, shop: true },
  guild_token: { id: 'guild_token', name: '行會信物', description: '商店價格便宜 20%。', shopDiscount: 0.2, shop: true }
};

export const relicsOf = (player) => (player?.relics ?? []).map((id) => RELICS[id]).filter(Boolean);

/** 身上所有遺物某個數值欄位的總和。 */
export const relicSum = (player, field) => relicsOf(player).reduce((sum, relic) => sum + (relic[field] ?? 0), 0);

export const unownedRelics = (player) =>
  Object.values(RELICS).filter((relic) => relic.shop && !(player?.relics ?? []).includes(relic.id)).map((relic) => relic.id);

/** 取得遺物；已經有的不重複給。 */
export const gainRelic = (player, id) => {
  if (!RELICS[id] || player.relics.includes(id)) return player;
  const bonus = RELICS[id].maxHealth ?? 0;
  return {
    ...player,
    relics: [...player.relics, id],
    maxHealth: player.maxHealth + bonus,
    currentHealth: player.currentHealth + bonus
  };
};
