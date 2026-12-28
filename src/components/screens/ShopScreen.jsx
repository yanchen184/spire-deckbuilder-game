import React, { useState } from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { cardById } from '../../data/cards';
import { POTION_SLOTS, potionById } from '../../data/potions';
import { RELICS } from '../../game/relics';
import { buyBlocker, removeBlocker } from '../../game/journey';
import { MIN_DECK_SIZE, removalPrice } from '../../game/shop';
import { tr } from '../../i18n';
import { cardName, potionDesc, potionName, relicDesc, relicName } from '../../i18n/text';
import Card from '../combat/Card';
import Icon from '../art/Icon';
import { artUrl } from '../art/artUrl';
import DeckView from '../run/DeckView';
import RunBar from '../run/RunBar';
import { sfx } from '../combat/fx/sfx';
import './ShopScreen.css';

const BACKDROP = artUrl('backdrops', 'shop');

const LINES = {
  hello: ['爬累了吧？火邊剛烤好的，慢慢挑。', 'Long climb? Fresh from the coals, take your time.'],
  thanks: ['好眼光。燙，拿穩了。', 'Good eye. Careful, still hot.'],
  removed: ['燒掉了。背包輕一點，腳步就快一點。', 'Gone. A lighter pack climbs faster.'],
  gold: ['金幣不夠喔，再去打幾場。', 'Short on gold. Win a few more fights.'],
  full: [`藥水袋只裝得下 ${POTION_SLOTS} 瓶。`, `Your belt only holds ${POTION_SLOTS} potions.`],
  used: ['一次只幫你燒一張。', 'One card per visit.'],
  deck: [`牌組剩 ${MIN_DECK_SIZE} 張就不能再刪了。`, `A deck needs at least ${MIN_DECK_SIZE} cards.`],
};

const GOODS = {
  relic: { find: (id) => RELICS[id], name: relicName, desc: relicDesc, art: 'relics', label: ['遺物', 'Relic'] },
  potion: { find: potionById, name: potionName, desc: potionDesc, art: 'potions', label: ['藥水', 'Potion'] },
};

/** 價格按鈕。買不起時仍可點，由店主說明原因。 */
const PriceTag = ({ item, blocker, name, onBuy }) => (
  <button
    type="button"
    className={`price-tag${item.sale ? ' is-sale' : ''}${blocker === 'gold' ? ' is-short' : ''}`}
    disabled={item.sold}
    aria-disabled={Boolean(blocker)}
    aria-label={item.sold ? tr(`${name}：已售出`, `${name}: sold`) : tr(`購買${name}，${item.price} 金幣`, `Buy ${name} for ${item.price} gold`)}
    onClick={onBuy}
  >
    {item.sold ? tr('已售出', 'Sold') : (
      <>
        <Icon id="gold" />
        {item.sale && <s>{item.listPrice}</s>}
        <span className="price-value">{item.price}</span>
      </>
    )}
  </button>
);

const ShopScreen = () => {
  const state = useGameContext();
  const { shop, player, removals = 0, deck, buyItem, removeCard, continueAdventure } = state;
  const [line, setLine] = useState('hello');
  const [picking, setPicking] = useState(false);
  const price = removalPrice(player, removals);
  const removeStop = removeBlocker(state);

  const buy = (index) => {
    const blocker = buyBlocker(state, shop.items[index]);
    setLine(blocker ?? 'thanks');
    sfx(blocker ? 'deny' : 'coin');
    if (!blocker) buyItem(index);
  };

  const openRemoval = () => {
    if (removeStop) {
      setLine(removeStop);
      sfx('deny');
    } else setPicking(true);
  };

  const burn = (card) => {
    setPicking(false);
    setLine('removed');
    sfx('burn');
    removeCard(card.instanceId);
  };

  const slots = shop.items.map((item, index) => ({ item, index, blocker: buyBlocker(state, item) }));

  return (
    <div className="shop-screen">
      <RunBar />
      <div className="shop-body" style={BACKDROP ? { '--shop-backdrop': `url("${BACKDROP}")` } : undefined}>
        <div className="shopkeeper">
          <p key={line} className="shopkeeper-line" role="status">{tr(...LINES[line])}</p>
          <img src={artUrl('scenes', 'shopkeeper')} alt={tr('店主', 'Shopkeeper')} draggable="false" />
        </div>
        <div className="shop-goods">
          <div className="shop-cards">
            {slots.filter(({ item }) => item.kind === 'card').map(({ item, index, blocker }) => {
              const card = cardById(item.id);
              return (
                <div key={index} className={`shop-slot is-card${item.sold ? ' is-sold' : ''}`} style={{ '--i': index }}>
                  {item.sale && !item.sold && <span className="sale-ribbon">{tr('半價', '50% off')}</span>}
                  <Card card={card} />
                  <PriceTag item={item} blocker={blocker} name={cardName(card)} onBuy={() => buy(index)} />
                </div>
              );
            })}
          </div>
          <div className="shop-shelf">
            {slots.filter(({ item }) => item.kind !== 'card').map(({ item, index, blocker }) => {
              const goods = GOODS[item.kind];
              const data = goods.find(item.id);
              return (
                <div key={index} className={`shop-slot is-${item.kind}${item.sold ? ' is-sold' : ''}`} style={{ '--i': index }}>
                  <Icon kind={goods.art} id={item.id} className="shop-icon" />
                  <span className="shop-name">{goods.name(data)}</span>
                  <span className="shop-desc">{goods.desc(data)}</span>
                  <PriceTag item={item} blocker={blocker} name={goods.name(data)} onBuy={() => buy(index)} />
                </div>
              );
            })}
            <div className={`shop-slot is-removal${shop.removed ? ' is-sold' : ''}`} style={{ '--i': slots.length }}>
              <Icon id="burn" className="shop-icon" />
              <span className="shop-name">{tr('燒掉一張牌', 'Burn a card')}</span>
              <span className="shop-desc">{tr('從牌組永久移除，每次漲價', 'Remove it for good. Price rises each time')}</span>
              <button type="button" className={`price-tag${removeStop === 'gold' ? ' is-short' : ''}`} disabled={shop.removed} aria-disabled={Boolean(removeStop)} onClick={openRemoval}
                aria-label={shop.removed ? tr('燒牌：已使用', 'Burn a card: used') : tr(`燒掉一張牌，${price} 金幣`, `Burn a card for ${price} gold`)}>
                {shop.removed ? tr('已使用', 'Used') : <><Icon id="gold" /><span className="price-value">{price}</span></>}
              </button>
            </div>
          </div>
          <button type="button" className="continue-button leave-shop" onClick={continueAdventure}>{tr('離開商店', 'Leave shop')}</button>
        </div>
      </div>
      {picking && (
        <DeckView deck={deck} title={tr(`選一張燒掉（${price} 金幣）`, `Choose a card to burn (${price} gold)`)} onClose={() => setPicking(false)} onPick={burn} />
      )}
    </div>
  );
};

export default ShopScreen;
