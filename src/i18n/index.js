/**
 * 介面語系。預設繁中（正式站與伺服器都不設定）；CrazyGames 版在開場依 SDK 語系呼叫 setLang。
 */
let lang = 'zh';

/** @returns {'zh' | 'en'} */
export const getLang = () => lang;

/** @param {string} next 只有 'en' 會切成英文，其他一律繁中。 */
export const setLang = (next) => {
  lang = next === 'en' ? 'en' : 'zh';
};

/**
 * 依目前語系回傳其中一段文字。
 * @param {string} zh
 * @param {string} en
 * @returns {string}
 */
export const tr = (zh, en) => (lang === 'en' ? en : zh);
