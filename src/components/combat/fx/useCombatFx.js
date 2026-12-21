import { useEffect, useRef, useState } from 'react';
import { playHit } from './motion';

const FLOAT_MS = 900;

const diff = (prev, next) => {
  if (!prev) return [];
  const out = [];
  const hpDelta = next.hp - prev.hp;
  const blockDelta = next.block - prev.block;
  if (hpDelta < 0) out.push({ kind: 'damage', value: -hpDelta });
  if (hpDelta > 0) out.push({ kind: 'heal', value: hpDelta });
  if (blockDelta > 0) out.push({ kind: 'block', value: blockDelta });
  if (blockDelta < 0 && hpDelta === 0) out.push({ kind: 'blocked', value: -blockDelta });
  return out;
};

/**
 * 比對雙方 currentHealth/block 變化，產生飄字並在受擊時觸發停頓與震動。
 * @returns {{ floats: Array<{id:number, side:'player'|'enemy', kind:string, value:number}> }}
 */
export default function useCombatFx(player, enemy, refs) {
  const [floats, setFloats] = useState([]);
  const prev = useRef({});
  const seq = useRef(0);
  const timers = useRef([]);

  const snapshot = (u) => (u ? { id: u.id, hp: u.currentHealth, block: u.block ?? 0 } : null);

  useEffect(() => {
    const now = { player: snapshot(player), enemy: snapshot(enemy) };
    const added = [];
    ['player', 'enemy'].forEach((side) => {
      const before = prev.current[side];
      const after = now[side];
      if (!after || !before || before.id !== after.id) return;
      diff(before, after).forEach((f) => {
        seq.current += 1;
        added.push({ ...f, side, id: seq.current });
        if (f.kind === 'damage') playHit(refs[side].current, f.value);
      });
    });
    prev.current = now;
    if (added.length === 0) return;
    setFloats((list) => [...list, ...added]);
    const ids = new Set(added.map((f) => f.id));
    timers.current.push(setTimeout(() => setFloats((list) => list.filter((f) => !ids.has(f.id))), FLOAT_MS));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player?.currentHealth, player?.block, enemy?.currentHealth, enemy?.block, enemy?.id]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return { floats };
}
