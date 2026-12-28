import { useCallback, useEffect, useRef, useState } from 'react';
import { motionLevel } from './fx/motion';

const DRAG_START_PX = 10;
const HIT_PADDING_PX = 18;
const RETURN_MS = 300;

/** 指標下的活著的敵人 uid；外框放寬 HIT_PADDING_PX。 */
export const enemyAt = (x, y, root = document) => {
  const hit = [...root.querySelectorAll('.enemy-stats:not(.is-dead)')].find((el) => {
    const r = el.getBoundingClientRect();
    return x >= r.left - HIT_PADDING_PX && x <= r.right + HIT_PADDING_PX && y >= r.top - HIT_PADDING_PX && y <= r.bottom + HIT_PADDING_PX;
  });
  return hit?.dataset.uid ?? null;
};

const currentOffset = (el) => {
  const [x = 0, y = 0] = getComputedStyle(el).translate.split(' ').map(parseFloat);
  return { x: Number.isFinite(x) ? x : 0, y: Number.isFinite(y) ? y : 0 };
};

const springBack = (el, from) => {
  el.style.translate = '';
  if (motionLevel() !== 'full') return;
  el.animate([{ translate: `${from.x}px ${from.y}px` }, { translate: '0px 0px' }], { duration: RETURN_MS, easing: 'cubic-bezier(0.2, 1.15, 0.4, 1)' });
};

/**
 * 手牌拖曳：移動超過 DRAG_START_PX 才算拖曳，之後 1:1 跟著指標。
 * 放開時呼叫 onDrop(card, { x, y }, el)，回傳 false 代表沒打出去，牌彈回原位。
 */
export default function useCardDrag({ canDrag, onDragStart, onDragMove, onDrop, onDragEnd }) {
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const [draggingId, setDraggingId] = useState(null);

  const finish = useCallback((dropped, point) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (!d.moved) return;
    suppressClick.current = true;
    setTimeout(() => { suppressClick.current = false; }, 0);
    setDraggingId(null);
    const played = dropped && onDrop(d.card, point, d.el);
    if (played) d.el.style.translate = '';
    else springBack(d.el, d.offset);
    onDragEnd();
  }, [onDrop, onDragEnd]);

  useEffect(() => {
    const cancel = () => finish(false);
    window.addEventListener('blur', cancel);
    return () => window.removeEventListener('blur', cancel);
  }, [finish]);

  const handlers = (card) => ({
    onPointerDown: (e) => {
      if (e.button !== 0 || !e.isPrimary || !canDrag(card)) return;
      const el = e.currentTarget;
      const base = currentOffset(el);
      el.getAnimations?.().forEach((a) => a.effect?.getKeyframes?.().some((k) => k.translate) && a.cancel());
      drag.current = { card, el, id: e.pointerId, startX: e.clientX, startY: e.clientY, base, offset: base, moved: false };
    },
    onPointerMove: (e) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (!d.moved) {
        if (Math.hypot(dx, dy) < DRAG_START_PX) return;
        d.moved = true;
        d.el.setPointerCapture?.(e.pointerId);
        setDraggingId(card.instanceId);
        onDragStart(card);
      }
      d.offset = { x: d.base.x + dx, y: d.base.y + dy };
      d.el.style.translate = `${d.offset.x}px ${d.offset.y}px`;
      onDragMove(card, { x: e.clientX, y: e.clientY });
    },
    onPointerUp: (e) => drag.current?.id === e.pointerId && finish(true, { x: e.clientX, y: e.clientY }),
    onPointerCancel: (e) => drag.current?.id === e.pointerId && finish(false),
  });

  return { draggingId, handlers, wasDrag: () => suppressClick.current };
}
