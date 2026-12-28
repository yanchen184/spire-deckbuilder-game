import React from 'react';
import Icon from '../../art/Icon';
import './fx.css';

const SIGN = { damage: '-', burn: '-', heal: '+', block: '+', blocked: '-' };
const ICON = { block: 'block', blocked: 'block', burn: 'burn' };

const FloatingNumbers = ({ floats, unit }) => (
  <div className="fx-floats" aria-hidden="true">
    {floats.filter((f) => f.unit === unit).map((f) => (
      <span key={f.id} className={`fx-float fx-${f.kind}`} style={{ '--fx-i': f.id % 3 }}>
        {ICON[f.kind] && <Icon id={ICON[f.kind]} />}
        {f.text ?? `${SIGN[f.kind] ?? ''}${f.value}`}
      </span>
    ))}
  </div>
);

export default FloatingNumbers;
