/** midgame 廣告之間至少間隔 3 分鐘（任何廣告結束都重新計時）。 */
export const MIDGAME_INTERVAL_MS = 3 * 60 * 1000;
/** 任何廣告結束後，這段時間內不提供 rewarded 選項，避免連播。 */
export const REWARDED_GAP_MS = 60 * 1000;

export const createAdClock = (now = () => Date.now()) => {
  let lastAdEnd = null;
  return {
    canMidgame: () => lastAdEnd === null || now() - lastAdEnd >= MIDGAME_INTERVAL_MS,
    canOfferRewarded: () => lastAdEnd === null || now() - lastAdEnd >= REWARDED_GAP_MS,
    markAdEnd: () => { lastAdEnd = now(); },
  };
};
