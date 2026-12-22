import { useCallback, useEffect, useRef, useState } from 'react';

export const TOAST_MS = 3500;
export const MAX_VISIBLE_TOASTS = 1;

let toastCounter = 0;

/** 提示訊息佇列：同時最多顯示 MAX_VISIBLE_TOASTS 則，其餘排隊；每則從顯示時起算 TOAST_MS 後移除。 */
export const useToastQueue = () => {
  const [queue, setQueue] = useState([]);
  const timers = useRef(new Map());

  const push = useCallback((messages) => {
    if (messages.length === 0) return;
    setQueue((list) => [...list, ...messages.map((text) => ({ id: ++toastCounter, text }))]);
  }, []);

  const visible = queue.slice(0, MAX_VISIBLE_TOASTS);

  useEffect(() => {
    visible.forEach(({ id }) => {
      if (timers.current.has(id)) return;
      const timer = setTimeout(() => {
        timers.current.delete(id);
        setQueue((list) => list.filter((t) => t.id !== id));
      }, TOAST_MS);
      timers.current.set(id, timer);
    });
  }, [visible]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => clearTimeout(timer));
  }, []);

  return { visible, push };
};
