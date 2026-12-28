import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { statusLabel } from '../statusInfo';
import { holdAttack, lunge, motionEnabled, playBlocked, playHit, pulse, shake } from './motion';
import { sfx } from './sfx';
import { gapAfter } from './timeline';

const FLOAT_MS = 950;
const POSE_MS = 380;
const IDLE = { vitals: null, phase: null, acting: null };

/** 事件要跳出的數字或字樣。 */
const floatsOf = (event) => {
  const { type, src, value, blocked, key } = event;
  if (type === 'hit') {
    return [
      blocked > 0 && { kind: 'blocked', value: blocked },
      value > 0 && { kind: src === 'burn' ? 'burn' : 'damage', value },
    ].filter(Boolean);
  }
  if (type === 'block' && value > 0) return [{ kind: 'block', value }];
  if (type === 'heal' && value > 0) return [{ kind: 'heal', value }];
  if (type === 'status' || type === 'power') {
    const sign = typeof value === 'number' ? ` ${value > 0 ? '+' : ''}${value}` : '';
    return [{ kind: 'status', text: `${statusLabel(key)}${sign}` }];
  }
  return [];
};

const BAD_STATUS = ['vulnerable', 'weak'];

const soundOf = (event) => {
  if (event.type === 'hit') {
    if (event.src === 'burn') return 'burn';
    if (event.value <= 0) return 'blocked';
    return event.dst === 'player' ? 'hurt' : 'hit';
  }
  if (event.type === 'status') {
    if (event.key === 'burn') return 'burn';
    return BAD_STATUS.includes(event.key) || event.value < 0 ? 'debuff' : 'buff';
  }
  return { play: 'card', potion: 'heal', block: 'block', power: 'buff', heal: 'heal', die: 'die', soot: 'debuff', exhaust: 'burn' }[event.type];
};

/**
 * 依序播放 state.fx 的事件。播放期間 view.vitals 蓋過真正的數值，血條在命中那一刻才扣。
 * 玩家在自己的演出還沒播完時又出牌，剩下的事件會立刻收完，不擋操作；敵人的演出一定播完。
 * @param fx reducer 產生的 { seq, phase, before, events }
 * @param nodes ref，{ stage, player, e1… } 對應的 DOM 節點
 */
export default function useCombatDirector(fx, nodes) {
  const [view, setView] = useState(IDLE);
  const [floats, setFloats] = useState([]);
  const [pose, setPose] = useState('idle');
  const run = useRef({ seq: fx?.seq ?? 0, queue: [], current: null, index: 0, timer: null, attack: null, floatId: 0 });
  const later = useRef(new Set());

  const after = useCallback((ms, fn) => {
    const id = setTimeout(() => { later.current.delete(id); fn(); }, ms);
    later.current.add(id);
    return id;
  }, []);

  const strike = useCallback((next) => {
    setPose(next);
    after(POSE_MS, () => setPose('idle'));
  }, [after]);

  const animateEvent = useCallback((event) => {
    const el = nodes.current;
    const r = run.current;
    if (event.type === 'play') {
      const attack = event.card.type === 'attack';
      strike(attack ? 'attack' : 'cast');
      r.attack = attack ? lunge(el.player, 1) : null;
      if (!attack) pulse(el.player);
    } else if (event.type === 'potion') {
      strike('cast');
    } else if (event.type === 'act') {
      r.attack = event.dst === 'player' ? lunge(el[event.src], -1) : null;
      if (event.dst !== 'player') pulse(el[event.src]);
    } else if (event.type === 'hit') {
      const dir = event.dst === 'player' ? -1 : 1;
      holdAttack(r.attack);
      if (event.value > 0) {
        playHit(el[event.dst], event.value, dir);
        shake(el.stage, event.dst === 'player' ? event.value * 1.4 : event.value);
      } else playBlocked(el[event.dst], dir);
    }
  }, [nodes, strike]);

  const perform = useCallback((event) => {
    animateEvent(event);
    sfx(soundOf(event));
    const added = floatsOf(event).map((f) => ({ ...f, unit: event.dst, id: (run.current.floatId += 1) }));
    if (added.length > 0) {
      setFloats((list) => [...list, ...added]);
      const ids = new Set(added.map((f) => f.id));
      after(FLOAT_MS, () => setFloats((list) => list.filter((f) => !ids.has(f.id))));
    }
    setView((v) => ({
      ...v,
      acting: event.type === 'act' ? { uid: event.src, move: event.key } : v.acting,
      vitals: event.after ? { ...v.vitals, [event.dst]: event.after } : v.vitals,
    }));
  }, [after, animateEvent]);

  const step = useCallback(() => {
    const r = run.current;
    r.timer = null;
    if (!r.current || r.index >= r.current.events.length) {
      r.current = r.queue.shift() ?? null;
      r.index = 0;
      setView(r.current ? { vitals: r.current.before, phase: r.current.phase, acting: null } : IDLE);
      if (!r.current) return;
      r.timer = setTimeout(step, 0);
      return;
    }
    const event = r.current.events[r.index];
    r.index += 1;
    perform(event);
    r.timer = setTimeout(step, gapAfter(event, r.current.events[r.index]));
  }, [perform]);

  useLayoutEffect(() => {
    const r = run.current;
    if (!fx || fx.seq === r.seq) return;
    r.seq = fx.seq;
    if (!motionEnabled()) return;
    if (r.current?.phase === 'player') {
      clearTimeout(r.timer);
      r.current.events.slice(r.index).forEach(perform);
      r.current = null;
    }
    r.queue = [...r.queue, fx];
    if (!r.current) step();
  }, [fx, perform, step]);

  useEffect(() => {
    const pending = later.current;
    const r = run.current;
    return () => {
      clearTimeout(r.timer);
      pending.forEach(clearTimeout);
      pending.clear();
      Object.assign(r, { queue: [], current: null, index: 0, timer: null });
    };
  }, []);

  return { ...view, floats, pose, enemyPhase: view.phase === 'enemy' || view.phase === 'end' };
}
