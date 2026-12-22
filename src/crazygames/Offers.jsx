import React, { useState } from 'react';
import { useGameContext } from '../contexts/GameContext';
import { cardsData } from '../data/cards';
import { REST_BONUS_HEAL_RATIO, REVIVE_HEALTH_RATIO } from '../game/reducer';
import { tr } from '../i18n';
import { cardDesc, cardName } from '../i18n/text';
import { useCrazy } from './CrazyContext';
import { heroColor } from '../components/combat/Card';

const findCard = (id) => cardsData.find((c) => c.id === id);

/** 看完廣告才執行 onReward；廣告沒播完（失敗或被跳過）時顯示提示。 */
const RewardedButton = ({ label, onReward }) => {
  const { adBusy, playRewarded } = useCrazy();
  const [failed, setFailed] = useState(false);
  const handle = async () => {
    setFailed(false);
    const ok = await playRewarded();
    if (ok) onReward();
    else setFailed(true);
  };
  return (
    <div className="cg-offer">
      <button type="button" className="cg-rewarded" onClick={handle} disabled={adBusy}>
        <span aria-hidden="true">▶</span> {label}
      </button>
      {failed && <p className="cg-offer-note" role="status">{tr('廣告未播完，這次沒有獎勵。', 'The ad did not finish, so no reward this time.')}</p>}
    </div>
  );
};

/** 廣告播放中保留按鈕；任何廣告剛播完的一段時間內不提供，避免連播。 */
const useOfferAllowed = () => {
  const crazy = useCrazy();
  return Boolean(crazy?.available && (crazy.adBusy || crazy.canOfferRewarded()));
};

/** 戰後已選一張卡時，看廣告可再從剩下的選項拿一張。 */
export const BonusPickOffer = () => {
  const { reward, grantBonusPick, chooseBonusCard } = useGameContext();
  const allowed = useOfferAllowed();
  if (!reward?.pickedCardId) return null;
  const rest = reward.cardChoices.filter((id) => id !== reward.pickedCardId);
  const bonus = reward.bonusPick;
  if (bonus?.pickedCardId) {
    return <p className="cg-offer-note" role="status">{tr(`額外加入牌組：${findCard(bonus.pickedCardId).name}`, `Bonus card added: ${cardName(findCard(bonus.pickedCardId))}`)}</p>;
  }
  if (bonus) {
    return (
      <div className="cg-bonus" role="group" aria-label={tr('選擇額外的一張卡', 'Choose your bonus card')}>
        <p className="cg-offer-note">{tr('選擇額外的一張卡：', 'Choose your bonus card:')}</p>
        <div className="cg-bonus-cards">
          {rest.map(findCard).map((card) => (
            <button key={card.id} type="button" className="reward-card" onClick={() => chooseBonusCard(card.id)} style={{ '--hero-color': heroColor(card) }}>
              <span className="reward-card-name">{cardName(card)}</span>
              <span className="reward-card-cost">{tr('能量', 'Energy')} {card.energy}</span>
              <span className="reward-card-description">{cardDesc(card)}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (!allowed || rest.length === 0) return null;
  return <RewardedButton label={tr('看廣告：再拿一張卡', 'Watch ad: take one more card')} onReward={grantBonusPick} />;
};

/** 營火：看廣告改成回復較多生命並前進。 */
export const RestBonusOffer = () => {
  const { player, restBonus } = useGameContext();
  const allowed = useOfferAllowed();
  const heal = Math.min(player.maxHealth - player.currentHealth, Math.floor(player.maxHealth * REST_BONUS_HEAL_RATIO));
  if (!allowed || heal <= 0) return null;
  return <RewardedButton label={tr(`看廣告：改為回復 ${heal} 點生命`, `Watch ad: heal ${heal} HP instead`)} onReward={restBonus} />;
};

/** 每局一次：倒下後看廣告以一半生命重回同一場戰鬥。 */
export const ReviveOffer = () => {
  const { player, revived, revive } = useGameContext();
  const allowed = useOfferAllowed();
  if (!allowed || revived) return null;
  const hp = Math.ceil(player.maxHealth * REVIVE_HEALTH_RATIO);
  return <RewardedButton label={tr(`看廣告：以 ${hp} 點生命再戰（每局一次）`, `Watch ad: get back up with ${hp} HP (once per run)`)} onReward={revive} />;
};
