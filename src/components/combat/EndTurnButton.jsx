import React from 'react';
import './EndTurnButton.css';
import { tr } from '../../i18n';

const EndTurnButton = ({ onClick, disabled }) => {
  return (
    <button 
      className={`end-turn-button ${disabled ? 'disabled' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {tr('結束回合', 'End Turn')}
    </button>
  );
};

export default EndTurnButton;
