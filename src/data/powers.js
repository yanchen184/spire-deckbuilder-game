/** 能力牌留在玩家身上的持續效果；{n} 由畫面換成目前層數。 */
export const POWERS = {
  pyre_oath: { icon: 'pyre', name: ['焚誓', 'Pyre Oath'], text: ['每消耗 1 張牌，對所有敵人造成 {n} 點傷害', 'When you Exhaust a card, deal {n} damage to all enemies'] },
  ashen_mail: { icon: 'mail', name: ['灰鍊甲', 'Ashen Mail'], text: ['每消耗 1 張牌，獲得 {n} 點格擋', 'When you Exhaust a card, gain {n} Block'] },
  spikes: { icon: 'spikes', name: ['棘刺', 'Spikes'], text: ['敵人攻擊你時受到 {n} 點傷害', 'Enemies that attack you take {n} damage'] },
  banked_wall: { icon: 'wall', name: ['不熄之牆', 'Undying Wall'], text: ['回合開始時保留最多 {n} 點格擋', 'Keep up to {n} Block at the start of your turn'] },
  smolder: { icon: 'smolder', name: ['悶燒', 'Smolder'], text: ['回合結束時，所有敵人獲得 {n} 層灼燒', 'At end of turn, all enemies gain {n} Burn'] },
  keen_rhythm: { icon: 'rhythm', name: ['銳律', 'Keen Rhythm'], text: ['每回合第一次打出技能牌時抽 {n} 張', 'First Skill each turn draws {n}'] },
  boiler: { icon: 'boiler', name: ['鍋爐', 'Boiler'], text: ['回合開始時獲得 {n} 點蒸汽壓', 'Gain {n} Pressure at the start of your turn'] },
  relief_port: { icon: 'port', name: ['洩壓孔', 'Relief Port'], text: ['蒸汽壓因出牌歸零時，獲得 {n} 點格擋', 'When a card vents your Pressure, gain {n} Block'] },
  sentry: { icon: 'sentry', name: ['哨衛', 'Sentry'], text: ['回合結束時，對生命最低的敵人造成 {n} 點傷害', 'At end of turn, deal {n} damage to the weakest enemy'] }
};
