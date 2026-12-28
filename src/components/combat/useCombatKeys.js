import { useEffect } from 'react';

const isTyping = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);

/** 鍵盤：1–9、0 打出對應位置的手牌，左右鍵換目標，E 結束回合，Esc 取消選牌。 */
export default function useCombatKeys({ hand, play, target, moveTarget, clear, endTurn, enabled }) {
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target) || document.querySelector('[aria-modal="true"]')) return;
      const actions = { e: endTurn, E: endTurn, Escape: clear, ArrowLeft: () => moveTarget(-1), ArrowRight: () => moveTarget(1) };
      if (actions[e.key]) {
        e.preventDefault();
        actions[e.key]();
        return;
      }
      if (!/^\d$/.test(e.key)) return;
      const index = (Number(e.key) + 9) % 10;
      if (!hand[index]) return;
      e.preventDefault();
      play(hand[index], target, document.querySelectorAll('.hand .card-container')[index]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hand, play, target, moveTarget, clear, endTurn, enabled]);
}
