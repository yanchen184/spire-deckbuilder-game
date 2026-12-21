import React, { useEffect, useState } from 'react';
import { useGameContext } from '../contexts/GameContext';
import { tr } from '../i18n';
import { useCrazy } from './CrazyContext';

const TUTORIAL_STEPS = [
  ['連點兩下卡牌就能打出。右上角數字是能量消耗。', 'Double-click (or double-tap) a card to play it. The number in its corner is the energy cost.'],
  ['敵人的意圖顯示它下回合要做什麼：要攻擊就先用技能疊格擋。', "The enemy's intent shows its next move. If it plans to attack, use skills to gain Block first."],
  ['能量用完就按「結束回合」。鍵盤：1–9 出牌、E 結束回合。', 'Out of energy? Press End Turn. Keyboard: 1–9 play cards, E ends the turn.'],
];

const isTyping = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);

/** 鍵盤操作：數字鍵打出對應位置的手牌，E 結束回合。 */
const useCombatKeys = () => {
  const { hand, energy, isPlayerTurn, playCard, endTurn } = useGameContext();
  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target) || !isPlayerTurn) return;
      if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        endTurn();
        return;
      }
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > 9) return;
      const card = hand[n - 1];
      if (card && !card.unplayable && energy >= card.energy) {
        e.preventDefault();
        playCard(card);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hand, energy, isPlayerTurn, playCard, endTurn]);
};

const Tutorial = ({ onDone }) => {
  const [step, setStep] = useState(0);
  const last = step === TUTORIAL_STEPS.length - 1;
  return (
    <aside className="cg-coach" role="dialog" aria-label={tr('教學', 'Tutorial')}>
      <p className="cg-coach-step">{tr(`教學 ${step + 1} / ${TUTORIAL_STEPS.length}`, `Tip ${step + 1} / ${TUTORIAL_STEPS.length}`)}</p>
      <p className="cg-coach-text">{tr(...TUTORIAL_STEPS[step])}</p>
      <div className="cg-coach-actions">
        <button type="button" className="cg-ghost" onClick={onDone}>{tr('跳過', 'Skip')}</button>
        <button type="button" className="cg-primary-sm" onClick={() => (last ? onDone() : setStep(step + 1))}>
          {last ? tr('開打！', 'Got it') : tr('下一則', 'Next')}
        </button>
      </div>
    </aside>
  );
};

export const CombatHelper = () => {
  const { tutorialDone, finishTutorial } = useCrazy();
  useCombatKeys();
  return tutorialDone ? null : <Tutorial onDone={finishTutorial} />;
};
