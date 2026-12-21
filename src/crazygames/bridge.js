const noop = () => {};

const localStorageBacked = {
  getItem: (k) => {
    try { return window.localStorage.getItem(k); } catch { return null; }
  },
  setItem: (k, v) => {
    try { window.localStorage.setItem(k, String(v)); } catch { /* storage unavailable */ }
  },
  removeItem: (k) => {
    try { window.localStorage.removeItem(k); } catch { /* storage unavailable */ }
  },
};

/** window.CGBridge 不存在時（單元測試、未載入 cg-bridge.js）使用的替身：沒有廣告，存檔走 localStorage。 */
const fallback = {
  init: async () => {},
  available: false,
  environment: 'none',
  lang: 'en',
  isMuted: false,
  adActive: false,
  deviceType: 'desktop',
  onMuteChange: () => noop,
  loadingStart: noop,
  loadingStop: noop,
  gameplayStart: noop,
  gameplayStop: noop,
  happytime: noop,
  midgame: async () => false,
  rewarded: async () => false,
  storage: localStorageBacked,
};

export const bridge = () => (typeof window !== 'undefined' && window.CGBridge) || fallback;
