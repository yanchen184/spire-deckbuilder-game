import React from 'react';
import { useGameContext } from '../../contexts/GameContext';
import PlayerStats from '../combat/PlayerStats';
import EnemyStats from '../combat/EnemyStats';
import Hand from '../combat/Hand';
import CombatLog from '../combat/CombatLog';
import EndTurnButton from '../combat/EndTurnButton';
import EnergyDisplay from '../combat/EnergyDisplay';
import { FLOOR_PLAN } from '../../game/reducer';
import { tr } from '../../i18n';
import { Extras } from '../../contexts/ExtrasContext';
import './CombatScreen.css';

const CombatScreen = () => {
  const { 
    player, 
    currentEnemy, 
    hand, 
    energy, 
    maxEnergy,
    isPlayerTurn, 
    combatLog,
    floor,
    gold,
    piles,
    playCard,
    endTurn
  } = useGameContext();

  // 確保數據載入
  if (!player || !currentEnemy) {
    return <div className="loading">{tr('載入戰鬥中...', 'Loading combat...')}</div>;
  }

  // 處理卡牌點擊
  const handleCardPlay = (card) => {
    if (!isPlayerTurn || energy < card.energy) return;
    playCard(card);
  };

  // 處理結束回合
  const handleEndTurn = () => {
    if (isPlayerTurn) {
      endTurn();
    }
  };

  return (
    <div className="combat-screen">
      <div className="combat-header">
        <div className="turn-info">
          <span className="turn-label">{tr('當前回合: ', 'Turn: ')}</span>
          <span className="turn-value">{isPlayerTurn ? tr('玩家', 'You') : tr('敵人', 'Enemy')}</span>
        </div>
        <div className="run-info">
          <span>{tr(`第 ${floor} / ${FLOOR_PLAN.length} 層`, `Floor ${floor} / ${FLOOR_PLAN.length}`)}</span>
          <span>💰 {gold}</span>
        </div>
        <EnergyDisplay energy={energy} maxEnergy={maxEnergy} />
      </div>

      <div className="battlefield">
        <div className="player-area">
          <PlayerStats player={player} />
        </div>
        
        <div className="enemy-area">
          <EnemyStats enemy={currentEnemy} player={player} />
        </div>
      </div>
      
      <div className="combat-footer">
        <div className="log-container">
          <CombatLog log={combatLog} />
        </div>
        
        <div className="piles" aria-label={tr('牌堆', 'Piles')}>
          <span className="pile draw" title={tr('抽牌堆', 'Draw pile')}>{tr('抽牌', 'Draw')} {piles.draw}</span>
          <span className="pile discard" title={tr('棄牌堆', 'Discard pile')}>{tr('棄牌', 'Discard')} {piles.discard}</span>
          {piles.exhaust > 0 && <span className="pile exhaust" title={tr('消耗堆', 'Exhaust pile')}>{tr('消耗', 'Exhaust')} {piles.exhaust}</span>}
        </div>

        <div className="hand-container">
          <Hand cards={hand} onCardPlay={handleCardPlay} energy={energy} />
        </div>
        
        <div className="actions-container">
          <EndTurnButton onClick={handleEndTurn} disabled={!isPlayerTurn} />
        </div>
      </div>
      <Extras at="combat" />
    </div>
  );
};

export default CombatScreen;