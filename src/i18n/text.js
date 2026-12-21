import { getLang } from './index.js';

/** 英文名稱與說明，依 id 對應；繁中沿用各資料檔原本的欄位。 */
const EN = {
  cards: {
    strike: ['Slash', 'Deal 6 damage.'],
    defend: ['Brace', 'Gain 5 Block.'],
    bash: ['Quake Hammer', 'Deal 8 damage. Apply 2 Vulnerable.'],
    anger: ['Wildfire Cut', 'Deal 6 damage. Add a copy of this card to your discard pile.'],
    bodyslam: ['Shield Ram', 'Deal damage equal to your current Block.'],
    inflame: ['Forge Pulse', 'Gain 2 Strength.'],
    twinstrike: ['Twin Edge', 'Deal 5 damage twice.'],
    ironwave: ['Guard and Cut', 'Gain 5 Block. Deal 5 damage.'],
    clothesline: ['Sweep Throw', 'Deal 12 damage. Apply 2 Weak.'],
    shrugitoff: ['Grit Teeth', 'Gain 8 Block.'],
    neutralize: ['Mist Needle', 'Deal 3 damage. Apply 1 Weak.'],
    poisonedstab: ['Venom Prick', 'Deal 6 damage. Apply 3 Poison.'],
    dodge: ['Afterimage Step', 'Gain 4 Block. Next turn, gain 4 Block.'],
    survivor: ['Crouch', 'Gain 8 Block.'],
    suckerpunch: ['Cold Jab', 'Deal 7 damage. Apply 1 Weak.'],
    deadlypoison: ['Bonerot Fog', 'Apply 5 Poison.'],
    footwork: ['Featherfoot', 'Gain 2 Dexterity.'],
    slice: ['Thin Blade', 'Deal 6 damage.'],
    daggerthrow: ['Knife Toss', 'Deal 9 damage.'],
    zap: ['Call Spark', 'Channel 1 Spark orb.'],
    dualcast: ['Double Resonance', 'Evoke your rightmost Spark orb twice.'],
    ballLightning: ['Spark Shot', 'Deal 7 damage. Channel 1 Spark orb.'],
    beamcell: ['Focus Beam', 'Deal 3 damage. Apply 1 Vulnerable.'],
    leap: ['Gear Shell', 'Gain 9 Block.'],
    slimed: ['Tar', 'Exhaust.']
  },
  characters: {
    ironclad: ['Hearthforge Knight', 'A forge that never cools burns in this knight\'s chest, hotter with every blow. Strength and heavy hits.'],
    silent: ['Mistblade Wanderer', 'Walks alone through the mist of the stair, winning with venom-dipped blades and quick feet. Poison and evasion.'],
    defect: ['Clockwork Astrologer', 'Turns a clockwork astrolabe to condense lightning into Spark orbs, then detonates them. Orbs and chains.']
  },
  enemies: {
    jaw_worm: ['Gravel Worm', 'Burrows through the cracks of the stair and grinds footholds to dust with its stone jaw.'],
    cultist: ['Ash Priest', 'Prays to a fallen ember-star and grows more fervent every turn.'],
    louse: ['Curlshell Beetle', 'Rolls into a hard shell the moment it is attacked.'],
    acid_slime: ['Tar Blob', 'The tar it flings sticks inside your deck.'],
    gremlin_nob: ['Hothead Overseer', 'Head warden of the stair who hates tricks: every Skill you play makes it angrier.'],
    lagavulin: ['Slumbering Statue', 'A moss-armored statue fast asleep. Wakes when struck or after three turns.'],
    guardian: ['Bronze Gatekeeper', 'A bronze machine guarding the top of the stair. Enough damage makes it close its shell and grow spikes.']
  },
  moves: {
    'jaw_worm.chomp': 'Grind Bite',
    'jaw_worm.thrash': 'Stone Ram',
    'jaw_worm.bellow': 'Jaw Grind',
    'cultist.incantation': 'Ember Prayer',
    'cultist.dark_strike': 'Ash Staff',
    'louse.bite': 'Pinch',
    'louse.grow': 'Molt',
    'acid_slime.spit': 'Tar Spray',
    'acid_slime.tackle': 'Sticky Slam',
    'acid_slime.lick': 'Gum Up',
    'gremlin_nob.bellow': 'Roar',
    'gremlin_nob.rush': 'Iron Rod Charge',
    'gremlin_nob.skull_bash': 'Head Knock',
    'lagavulin.sleep': 'Asleep',
    'lagavulin.stun': 'Dazed',
    'lagavulin.attack': 'Stone Fist',
    'lagavulin.siphon_soul': 'Will Drain',
    'guardian.charge_up': 'Charge Up',
    'guardian.fierce_bash': 'Bronze Maul',
    'guardian.vent_steam': 'Scald Vent',
    'guardian.whirlwind': 'Spinning Blades',
    'guardian.close_up': 'Seal Shell',
    'guardian.roll_attack': 'Roll Crush',
    'guardian.twin_slam': 'Double Clamp'
  },
  relics: {
    burning_blood: ['Ember Heart', 'Heal 6 HP at the end of each combat.'],
    ring_of_the_snake: ['Mistwalk Cloak', 'Draw 2 extra cards on the first turn of each combat.'],
    cracked_core: ['Cracked Astrolabe', 'Channel 1 Spark orb at the start of each combat.']
  },
  orbs: { lightning: 'Spark' }
};

const en = () => getLang() === 'en';
const pick = (table, id, index, fallback) => (en() && table[id] ? table[id][index] : fallback);

export const cardName = (card) => pick(EN.cards, card?.id, 0, card?.name);
export const cardDesc = (card) => pick(EN.cards, card?.id, 1, card?.description);
export const charName = (character) => pick(EN.characters, character?.id, 0, character?.name);
export const charDesc = (character) => pick(EN.characters, character?.id, 1, character?.description);
export const enemyName = (enemy) => pick(EN.enemies, enemy?.id, 0, enemy?.name);
export const enemyDesc = (enemy) => pick(EN.enemies, enemy?.id, 1, enemy?.description);
export const relicName = (relic) => pick(EN.relics, relic?.id, 0, relic?.name);
export const relicDesc = (relic) => pick(EN.relics, relic?.id, 1, relic?.description);

/** 招式 id 在不同敵人之間會重複，所以用「敵人.招式」查英文。 */
export const moveName = (enemy, move) => {
  const key = `${enemy?.id}.${move?.id}`;
  return en() && EN.moves[key] ? EN.moves[key] : move?.name;
};

export const orbName = (type, orb) => (en() && EN.orbs[type] ? EN.orbs[type] : orb?.name);

const CARD_TYPE_EN = { attack: 'Attack', skill: 'Skill', power: 'Power', status: 'Status' };
const CARD_RARITY_EN = { basic: 'Basic', common: 'Common', uncommon: 'Uncommon', rare: 'Rare', special: 'Special' };
export const cardTypeLabel = (type, zhLabel) => (en() ? CARD_TYPE_EN[type] ?? type : zhLabel);
export const cardRarityLabel = (rarity, zhLabel) => (en() ? CARD_RARITY_EN[rarity] ?? rarity : zhLabel);

/** 測試用：列出所有英文條目的 id，確認每筆資料都有翻譯。 */
export const EN_IDS = {
  cards: Object.keys(EN.cards),
  characters: Object.keys(EN.characters),
  enemies: Object.keys(EN.enemies),
  moves: Object.keys(EN.moves),
  relics: Object.keys(EN.relics)
};
