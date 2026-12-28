/** 測試用的簡單打法：先出攻擊牌，沒有可出的牌就結束回合。 */

/** 地圖上能走的第一個節點 id。 */
export function firstNode({ map, nodeId }) {
  const current = map.rows.flat().find((node) => node.id === nodeId);
  return current ? current.next[0] : map.rows[0][0].id;
}

/** state 是 runView 或 run.state；回傳下一個 { type, payload }，或戰鬥外時回傳 null。 */
export function nextCombatAction(state) {
  if (state.gameState !== 'combat' || !state.isPlayerTurn) return null;
  const playable = state.hand.filter((card) => card.energy <= state.energy);
  const card = playable.find((c) => c.type === 'attack') ?? playable[0];
  return card ? { type: 'PLAY_CARD', payload: card.instanceId } : { type: 'END_TURN' };
}
