import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cardDamage, hitCount } from '../../game/cardEffects';
import { tr } from '../../i18n';
import useCardDrag, { enemyAt } from './useCardDrag';
import { sfx } from './fx/sfx';

const SENT_MS = 700;

/** 打不出這張牌的原因；可以打則回傳 null。 */
export const blockedReason = (card, energy, player) => {
  if (card.unplayable) return tr('這張牌不能打出', 'This card cannot be played');
  if (energy < card.energy) return tr(`能量不足，需要 ${card.energy} 點`, `Not enough Energy: needs ${card.energy}`);
  if ((player.pressure ?? 0) < (card.pressureCost ?? 0)) return tr(`蒸汽壓不足，需要 ${card.pressureCost} 點`, `Not enough Pressure: needs ${card.pressureCost}`);
  return null;
};

/** 攻擊牌打在這隻敵人上預計扣掉的生命；不造成直接傷害的牌回傳 null。 */
export const forecast = (card, player, enemy) => {
  if (card?.type !== 'attack') return null;
  const total = cardDamage(card, player, enemy) * hitCount(card, player);
  if (!Number.isFinite(total) || total <= 0) return null;
  const loss = Math.max(0, total - enemy.block);
  return { loss, kills: loss >= enemy.currentHealth };
};

/** 選牌、選目標、拖曳與鍵盤操作的共用狀態。onPlay(card, uid, el) 送出出牌。 */
export default function useCardPlay({ hand, energy, player, enemies, locked, onPlay, onUsePotion, onInfo }) {
  const [selected, setSelected] = useState(null);
  const [targetUid, setTargetUid] = useState(null);
  const [aim, setAim] = useState(null);
  const [sentId, setSentId] = useState(null);
  const sentTimer = useRef(null);
  useEffect(() => () => clearTimeout(sentTimer.current), []);

  const alive = useMemo(() => enemies.filter((enemy) => enemy.currentHealth > 0), [enemies]);
  const target = alive.some((enemy) => enemy.uid === targetUid) ? targetUid : alive[0]?.uid ?? null;
  const card = selected?.kind === 'card' ? hand.find((c) => c.instanceId === selected.id) ?? null : null;
  const potion = selected?.kind === 'potion' ? selected : null;
  const reasonFor = useCallback((c) => blockedReason(c, energy, player), [energy, player]);

  const deny = useCallback((text) => { sfx('deny'); onInfo(text); }, [onInfo]);

  const play = useCallback((c, uid, el) => {
    if (locked) return false;
    const reason = reasonFor(c);
    if (reason) {
      deny(reason);
      return false;
    }
    setSelected(null);
    setAim(null);
    setSentId(c.instanceId);
    clearTimeout(sentTimer.current);
    sentTimer.current = setTimeout(() => setSentId(null), SENT_MS);
    if (c.target === 'enemy') setTargetUid(uid);
    onPlay(c, c.target === 'enemy' ? uid : undefined, el);
    return true;
  }, [locked, reasonFor, deny, onPlay]);

  const select = useCallback((c, el) => {
    if (locked) return;
    if (card?.instanceId === c.instanceId) {
      play(c, target, el);
      return;
    }
    const reason = reasonFor(c);
    if (reason) deny(reason);
    else setSelected({ kind: 'card', id: c.instanceId, el });
  }, [locked, card, target, play, reasonFor, deny]);

  const pickEnemy = useCallback((uid) => {
    if (locked) return;
    setTargetUid(uid);
    if (card) play(card, uid, selected.el);
    if (potion) {
      setSelected(null);
      onUsePotion(potion.index, uid);
    }
  }, [locked, card, potion, selected, play, onUsePotion]);

  const clear = useCallback(() => setSelected(null), []);

  const drag = useCardDrag({
    canDrag: (c) => !locked && !reasonFor(c),
    onDragStart: (c) => { setSelected(null); setAim({ card: c, uid: null, ready: false }); },
    onDragMove: (c, { x, y }) => {
      const uid = enemyAt(x, y);
      const floor = document.querySelector('.hand-container')?.getBoundingClientRect().top ?? 0;
      const ready = c.target === 'enemy' ? Boolean(uid) : y < floor;
      setAim((a) => (a && a.uid === uid && a.ready === ready ? a : { card: c, uid, ready }));
    },
    onDrop: (c, { x, y }, el) => {
      const uid = enemyAt(x, y);
      if (c.target === 'enemy') {
        if (uid) return play(c, uid, el);
        return false;
      }
      const floor = document.querySelector('.hand-container')?.getBoundingClientRect().top ?? 0;
      return y < floor && play(c, target, el);
    },
    onDragEnd: () => setAim(null),
  });

  const armed = aim?.card ?? card;
  const wide = armed?.target === 'all';
  const isTarget = (uid) => (aim ? (wide ? aim.ready : aim.uid === uid && aim.card.target === 'enemy') : wide || ((armed?.target === 'enemy' || Boolean(potion)) && uid === target));

  return {
    drag, select, play, pickEnemy, clear, sentId, reasonFor, isTarget, armed, potion,
    selectedId: card?.instanceId ?? null,
    targeting: armed?.target === 'enemy' || Boolean(potion),
    ready: Boolean(aim?.ready),
    aimPotion: (index) => setSelected({ kind: 'potion', index }),
    moveTarget: (delta) => {
      const index = alive.findIndex((enemy) => enemy.uid === target);
      if (alive.length > 0) setTargetUid(alive[(index + delta + alive.length) % alive.length].uid);
    },
    target,
  };
}
