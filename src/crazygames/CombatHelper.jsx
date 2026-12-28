import React, { useState } from 'react';
import { tr } from '../i18n';
import { useCrazy } from './CrazyContext';

const TUTORIAL_STEPS = [
  ['把攻擊牌拖到怪物身上，或點牌再點怪物。左上角是能量消耗。', 'Drag an attack onto an enemy, or tap the card and then the enemy. The corner number is its Energy cost.'],
  ['怪物頭上是牠下一步要做的事。準備攻擊時，先打技能牌疊格擋。', 'The badge above an enemy is its next move. If it plans to attack, play skills to gain Block first.'],
  ['沒牌可出就按「結束回合」。鍵盤：1–9 出牌、左右鍵換目標、E 結束回合。', 'Out of plays? Press End Turn. Keyboard: 1–9 play cards, arrows switch target, E ends the turn.'],
];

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
  return tutorialDone ? null : <Tutorial onDone={finishTutorial} />;
};
