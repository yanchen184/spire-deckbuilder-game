/** 'none'：環境不支援動畫；'reduced'：使用者要求減少動態；'full'：完整演出。 */
export const motionLevel = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'none';
  if (typeof Element.prototype.animate !== 'function') return 'none';
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full';
};

export const motionEnabled = () => motionLevel() !== 'none';

export const HIT_STOP_MS = 80;
const WHITE = 'brightness(0) invert(1)';

const full = (el) => Boolean(el) && motionLevel() === 'full';

/** 受擊：停在閃白 HIT_STOP_MS，接著往後退再彈回。dir 為 1 往右退、-1 往左退。 */
export const playHit = (el, amount, dir) => {
  if (!el || !motionEnabled()) return;
  if (!full(el)) {
    el.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 220 });
    return;
  }
  const px = Math.min(34, 10 + amount * 1.1) * dir;
  const total = HIT_STOP_MS + 300;
  const stop = HIT_STOP_MS / total;
  el.animate([
    { transform: `translateX(${px * 0.25}px) scale(1.04)`, filter: WHITE, offset: 0 },
    { transform: `translateX(${px * 0.25}px) scale(1.04)`, filter: WHITE, offset: stop, easing: 'cubic-bezier(0.1, 0.9, 0.3, 1)' },
    { transform: `translateX(${px}px) rotate(${dir * 3}deg)`, filter: 'brightness(1.5)', offset: stop + 0.22, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' },
    { transform: 'none', filter: 'none', offset: 1 },
  ], { duration: total });
};

/** 格擋擋下全部傷害：小幅頓一下，不閃白。 */
export const playBlocked = (el, dir) => {
  if (!full(el)) return;
  el.animate([{ transform: 'none' }, { transform: `translateX(${7 * dir}px)`, offset: 0.35 }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
};

/** 畫面震動；幅度隨傷害增加，最多 7px。 */
export const shake = (el, amount) => {
  if (!full(el)) return;
  const px = Math.min(7, 1.5 + amount * 0.22);
  el.animate([
    { transform: 'none' },
    { transform: `translate(${-px}px, ${px * 0.5}px)` },
    { transform: `translate(${px * 0.8}px, ${-px * 0.4}px)` },
    { transform: `translate(${-px * 0.4}px, ${px * 0.2}px)` },
    { transform: 'none' },
  ], { duration: 190, easing: 'linear', delay: HIT_STOP_MS });
};

/** 往對手方向衝一步再退回，回傳動畫物件讓命中時能停頓。 */
export const lunge = (el, dir, distance = 46) => {
  if (!full(el)) return null;
  return el.animate([
    { transform: 'none', easing: 'cubic-bezier(0.4, 0, 0.6, 1)' },
    { transform: `translateX(${-dir * distance * 0.25}px) scale(0.98)`, offset: 0.25, easing: 'cubic-bezier(0.6, 0, 0.9, 0.4)' },
    { transform: `translateX(${dir * distance}px) rotate(${dir * 3}deg)`, offset: 0.5, easing: 'cubic-bezier(0.2, 0, 0.2, 1)' },
    { transform: 'none' },
  ], { duration: 460 });
};

/** 施法、強化：原地提起再落下。 */
export const pulse = (el) => {
  if (!full(el)) return;
  el.animate([
    { transform: 'none', filter: 'none' },
    { transform: 'translateY(-10px) scale(1.05)', filter: 'brightness(1.35)', offset: 0.4 },
    { transform: 'none', filter: 'none' },
  ], { duration: 340, easing: 'ease-out' });
};

/** 命中停頓：讓出手的一方也停在最前面。 */
export const holdAttack = (animation) => {
  if (!animation || animation.playState !== 'running') return;
  animation.pause();
  setTimeout(() => { if (animation.playState === 'paused') animation.play(); }, HIT_STOP_MS);
};

const center = (rect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

export const FLY_MS = 230;

/** 出牌：複製卡面，從目前位置飛向目標並縮小。 */
export const flyCard = (cardEl, targetEl) => {
  if (!cardEl || !full(targetEl)) return;
  const from = cardEl.getBoundingClientRect();
  if (from.width === 0) return;
  const start = center(from);
  const end = center(targetEl.getBoundingClientRect());
  const ghost = cardEl.cloneNode(true);
  ghost.classList.add('card-ghost');
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
  document.body.appendChild(ghost);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const animation = ghost.animate([
    { transform: 'none', opacity: 1 },
    { transform: `translate(${dx * 0.35}px, ${dy * 0.55 - 20}px) scale(0.85) rotate(${dx > 0 ? 6 : -6}deg)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.28) rotate(${dx > 0 ? 14 : -14}deg)`, opacity: 0.2 },
  ], { duration: FLY_MS, easing: 'cubic-bezier(0.45, 0, 0.8, 0.5)' });
  animation.onfinish = () => ghost.remove();
  animation.oncancel = () => ghost.remove();
};

/** 狀態圖示出現或數值改變時彈一下。 */
export const pop = (el) => {
  if (!full(el)) return;
  el.animate([{ transform: 'scale(1.7)', filter: 'brightness(1.8)' }, { transform: 'scale(0.92)', offset: 0.6 }, { transform: 'none', filter: 'none' }], { duration: 300, easing: 'ease-out' });
};
