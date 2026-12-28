import { useCallback, useEffect, useRef, useState } from 'react';

const HINT_MS = 2800;

/** 短暫顯示的一行說明；回傳 [目前文字或 null, show(text)]。 */
export default function useHint() {
  const [hint, setHint] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = useCallback((text) => {
    clearTimeout(timer.current);
    setHint(text);
    timer.current = setTimeout(() => setHint(null), HINT_MS);
  }, []);
  return [hint, show];
}
