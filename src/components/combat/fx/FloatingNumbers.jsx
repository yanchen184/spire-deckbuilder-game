import React from 'react';
import './fx.css';

const LABEL = { damage: (v) => `-${v}`, heal: (v) => `+${v}`, block: (v) => `+${v}🛡`, blocked: (v) => `🛡-${v}` };

const FloatingNumbers = ({ floats, side }) => (
  <div className="fx-floats" aria-hidden="true">
    {floats.filter((f) => f.side === side).map((f, i) => (
      <span key={f.id} className={`fx-float fx-${f.kind}`} style={{ '--fx-i': i % 3 }}>
        {LABEL[f.kind](f.value)}
      </span>
    ))}
  </div>
);

export default FloatingNumbers;
