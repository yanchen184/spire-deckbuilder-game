import { getLang } from './index.js';

/** 英文名稱與說明，依 id 對應；繁中沿用各資料檔原本的欄位。 */
const EN = {
  cards: {
    ember_strike: ['Ember Strike', 'Deal 7 damage.'],
    ward: ['Ward', 'Gain 6 Block.'],
    anvil_drop: ['Anvil Drop', 'Deal 10 damage. Apply 1 Cracked. Gain 3 Block.'],
    ash_dart: ['Ash Dart', 'Deal 3 damage. Apply 2 Burn.'],
    smoke_veil: ['Smoke Veil', 'Gain 6 Block. Draw 1 card.'],
    stoke_boiler: ['Stoke Boiler', 'Gain 4 Steam Pressure and 3 Block.'],
    vent_blast: ['Vent Blast', 'Deal damage equal to Steam Pressure ×3, then reset Steam Pressure to 0.'],
    follow_through: ['Follow-Through', 'Deal 4 damage. +4 if you already played 2 or more cards this turn.'],
    bulwark_charge: ['Bulwark Charge', 'Gain 6 Block, then deal damage equal to your Block.'],
    stoke_core: ['Stoke the Core', 'Gain 3 Heat.'],
    hammer_rhythm: ['Hammer Rhythm', 'Deal 3 damage 3 times.'],
    guard_swing: ['Guard Swing', 'Deal 6 damage. Gain 4 Block.'],
    smother_slam: ['Smother Slam', 'Deal 13 damage. Apply 1 Smothered.'],
    forge_wall: ['Forge Wall', 'Gain 14 Block.'],
    cinder_prick: ['Cinder Prick', 'Deal 5 damage. Apply 3 Burn.'],
    ash_step: ['Ash Step', 'Gain 5 Block. Next turn, gain 3 Block.'],
    choking_jab: ['Choking Jab', 'Deal 6 damage. Apply 2 Smothered.'],
    kindle: ['Kindle', 'Apply 4 Burn.'],
    poised_stance: ['Poised Stance', 'Gain 2 Poise.'],
    quick_ember: ['Quick Ember', 'Deal 5 damage.'],
    flicker_knife: ['Flicker Knife', 'Deal 7 damage. Draw 1 card.'],
    pressure_shot: ['Pressure Shot', 'Deal 8 damage. Gain 2 Steam Pressure.'],
    rivet_burst: ['Rivet Burst', 'Deal 3 damage twice.'],
    brass_plating: ['Brass Plating', 'Gain 7 Block and 1 Steam Pressure.'],
    safety_valve: ['Safety Valve', 'Deal damage equal to Steam Pressure ×2. Steam Pressure is kept.'],
    overpressure: ['Overpressure', 'Gain 4 Steam Pressure. Exhaust.'],
    soot: ['Soot', 'Unplayable.']
  },
  characters: {
    hearthguard: ['Hearthforge Knight', 'An undying forge burns in their chest. The first hit each turn lands hardest; strong with Heat and Block.'],
    ashwalker: ['Mistblade Wanderer', 'Walks the stair alone through the smoke. Burns enemies down slowly and draws more the more they play.'],
    steamwright: ['Steamwright', 'Climbs with a brass boiler. Steam Pressure turns into Block every turn, or vents in one big blast.']
  },
  enemies: {
    cinder_grub: ['Cinder Grub', 'A stone-shelled grub that gnaws embers in the cracks of the stair. Never does the same thing twice in a row.'],
    ash_cantor: ['Ash Cantor', 'Chants in a fixed three-beat: ward and warm up, staff strike, then chorus.'],
    shell_mite: ['Shell Mite', 'The first time its HP drops below half, its shell hardens at once.'],
    tar_blob: ['Tar Blob', 'Spits Soot into your deck that clogs your hand.'],
    bellows_warden: ['Bellows Warden', 'Gets hotter every turn. Deal 15+ damage in one turn to douse its fire.'],
    slag_golem: ['Slag Golem', 'Starts with a 20 Block slag crust and punches and cools in a fixed rhythm.'],
    furnace_heart: ['The Furnace Heart', 'The furnace core at the top of the stair. At half HP it melts down and attacks harder.']
  },
  moves: {
    'cinder_grub.gnaw': 'Gnaw',
    'cinder_grub.ram': 'Shell Ram',
    'cinder_grub.harden': 'Harden',
    'ash_cantor.hymn': 'Kindling Hymn',
    'ash_cantor.staff': 'Ash Staff',
    'ash_cantor.chorus': 'Ember Chorus',
    'shell_mite.pinch': 'Pinch',
    'shell_mite.molt': 'Molt',
    'tar_blob.spit': 'Soot Spit',
    'tar_blob.slam': 'Sticky Slam',
    'tar_blob.gum': 'Tar Gum',
    'bellows_warden.blast': 'Bellows Blast',
    'bellows_warden.coal_toss': 'Coal Toss',
    'bellows_warden.bank_coals': 'Bank the Coals',
    'slag_golem.fist': 'Molten Fist',
    'slag_golem.cool': 'Cool Down',
    'slag_golem.spray': 'Slag Spray',
    'furnace_heart.clamp': 'Iron Clamp',
    'furnace_heart.bank_fire': 'Bank the Fire',
    'furnace_heart.cinder_rain': 'Cinder Rain',
    'furnace_heart.meltdown_slam': 'Meltdown Slam',
    'furnace_heart.slag_wave': 'Slag Wave',
    'furnace_heart.vent': 'Furnace Vent'
  },
  relics: {
    stoked_core: ['Stoked Core', 'Your first Attack each turn deals 5 extra damage.'],
    cinder_rhythm: ['Cinder Rhythm', 'Every 3rd card you play in a turn draws 1 card.'],
    brass_gauge: ['Brass Gauge', 'Start each combat with 3 Steam Pressure.']
  }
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
