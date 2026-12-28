import React from 'react';
import Icon from '../art/Icon';
import { enemyAttackDamage } from '../../game/rules';
import { intentKinds } from '../../game/enemyMoves';
import { tr } from '../../i18n';
import { moveName } from '../../i18n/text';

const amount = (value, all) => (all ? tr(`全體 ${value}`, `All ${value}`) : `${value}`);

/** 意圖拆成圖示加數字；順序與 intentKinds 相同，第一項決定外框顏色。 */
const intentParts = (enemy, player) => {
  const { intent } = enemy;
  const hits = intent.hits ?? 1;
  const parts = {
    attack: () => ({ icon: 'intent-attack', text: `${enemyAttackDamage(enemy, player)}${hits > 1 ? `×${hits}` : ''}` }),
    defend: () => ({ icon: 'intent-block', text: amount(intent.allyBlock ?? intent.block, intent.allyBlock) }),
    buff: () => ({ icon: 'intent-buff', text: amount(`+${intent.allyStrength ?? intent.strength}`, intent.allyStrength) }),
    debuff: () => ({ icon: intent.soot ? 'intent-soot' : 'intent-debuff', text: debuffText(intent) }),
  };
  return intentKinds(intent).map((kind) => ({ kind, ...parts[kind]() }));
};

const debuffText = (intent) => {
  if (intent.soot) return tr(`煤灰 ${intent.soot}`, `Soot ${intent.soot}`);
  if (intent.weak) return tr(`悶熄 ${intent.weak}`, `Smother ${intent.weak}`);
  if (intent.vulnerable) return tr(`龜裂 ${intent.vulnerable}`, `Crack ${intent.vulnerable}`);
  return tr('削弱', 'Sap');
};

const Intent = ({ enemy, player }) => {
  if (!enemy.intent) return <div className="enemy-intent is-empty" />;
  const parts = intentParts(enemy, player);
  const name = moveName(enemy, enemy.intent);
  const summary = parts.map((part) => part.text).join(' ');
  return (
    <div className={`enemy-intent ${parts[0]?.kind ?? ''}`} title={tr(`下一步：${name}（${summary}）`, `Next: ${name} (${summary})`)}>
      <span className="intent-name">{name}</span>
      <span className="intent-text">
        {parts.map(({ kind, icon, text }) => (
          <span key={kind} className={`intent-part ${kind}`}><Icon id={icon} />{text}</span>
        ))}
      </span>
    </div>
  );
};

export default Intent;
