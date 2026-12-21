const FILES = import.meta.glob('../../assets/art/*/*.webp', { eager: true, query: '?url', import: 'default' });

/** 回傳 src/assets/art/<kind>/<id>.webp 打包後的網址；沒有這張圖時回傳 null。 */
export const artUrl = (kind, id) => FILES[`../../assets/art/${kind}/${id}.webp`] ?? null;
