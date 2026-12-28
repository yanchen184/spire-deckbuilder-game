import { HIT_STOP_MS } from './motion';

/** 每種事件播完到下一個事件開始的間隔（毫秒）。 */
const GAP = { play: 230, potion: 200, act: 270, hit: HIT_STOP_MS + 90, exhaust: 70, die: 140, soot: 160 };
const DEFAULT_GAP = 110;

/** next.together 為 true 時兩個事件同時播放。 */
export const gapAfter = (event, next) => (next?.together ? 0 : GAP[event.type] ?? DEFAULT_GAP);

/** 播完一整組 fx 需要的時間。 */
export const fxDuration = (fx) =>
  (fx?.events ?? []).reduce((sum, event, i, all) => sum + gapAfter(event, all[i + 1]), 0);
