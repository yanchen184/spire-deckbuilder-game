/** 環境支援動畫且使用者未要求減少動態時為 true。 */
export const motionEnabled = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 受擊：停頓（放大＋提亮）後依傷害量震動。時間以毫秒計，與幀率無關。 */
export const playHit = (el, amount) => {
  if (!el || !motionEnabled() || typeof el.animate !== 'function') return;
  const px = Math.min(14, 3 + amount * 0.6);
  el.animate(
    [
      { transform: 'scale(1.06)', filter: 'brightness(2.4)', offset: 0 },
      { transform: 'scale(1.06)', filter: 'brightness(2.4)', offset: 0.3 },
      { transform: `translateX(${-px}px)`, filter: 'brightness(1.2)', offset: 0.45 },
      { transform: `translateX(${px * 0.7}px)`, offset: 0.6 },
      { transform: `translateX(${-px * 0.4}px)`, offset: 0.75 },
      { transform: `translateX(${px * 0.2}px)`, offset: 0.88 },
      { transform: 'none', filter: 'none', offset: 1 },
    ],
    { duration: 300, easing: 'linear' },
  );
};

/** 出牌：複製卡面，從手牌位置飛向目標並淡出。 */
export const flyCard = (cardEl, targetEl) => {
  if (!cardEl || !targetEl || !motionEnabled()) return;
  const from = cardEl.getBoundingClientRect();
  const to = targetEl.getBoundingClientRect();
  const ghost = cardEl.cloneNode(true);
  ghost.classList.add('card-ghost');
  Object.assign(ghost.style, {
    position: 'fixed', left: `${from.left}px`, top: `${from.top}px`,
    width: `${from.width}px`, height: `${from.height}px`, margin: '0',
    pointerEvents: 'none', zIndex: '1000',
  });
  document.body.appendChild(ghost);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const anim = ghost.animate(
    [
      { transform: 'translate(0, -12px) scale(1.08) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.45) rotate(${dx > 0 ? 8 : -8}deg)`, opacity: 0.15 },
    ],
    { duration: 240, easing: 'cubic-bezier(0.5, 0, 0.75, 0)' },
  );
  anim.onfinish = () => ghost.remove();
  anim.oncancel = () => ghost.remove();
};
