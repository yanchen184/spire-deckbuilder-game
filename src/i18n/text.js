import { getLang } from './index.js';

/** 英文名稱與說明，依 id 對應；繁中沿用各資料檔原本的欄位。 */
const EN = {
  cards: {
    ember_strike: ['Ember Strike', 'Deal 7 damage.'],
    ward: ['Ward', 'Gain 6 Block.'],
    anvil_drop: ['Anvil Drop', 'Deal 10 damage. Apply 1 Cracked. Gain 3 Block.'],
    ash_dart: ['Ash Dart', 'Deal 3 damage. Apply 2 Burn.'],
    smoke_veil: ['Smoke Veil', 'Gain 6 Block. Draw 1 card.'],
    stoke_boiler: ['Stoke Boiler', 'Gain 3 Steam Pressure and 3 Block.'],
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
    brass_plating: ['Brass Plating', 'Gain 6 Block and 1 Steam Pressure.'],
    safety_valve: ['Safety Valve', 'Deal damage equal to Steam Pressure ×2. Steam Pressure is kept.'],
    overpressure: ['Overpressure', 'Gain 4 Steam Pressure. Exhaust.'],
    sweeping_haft: ['Sweeping Haft', 'Deal 7 damage to all enemies.'],
    rampart_breaker: ['Rampart Breaker', 'Lose all Block. Deal 6 damage plus twice the Block lost.'],
    ember_tithe: ['Ember Tithe', 'Exhaust your leftmost other card. Gain 6 Block.'],
    tempered_blow: ['Tempered Blow', 'Deal 13 damage. +7 if you have 8 or more Block.'],
    ring_the_anvil: ['Ring the Anvil', 'Gain 6 Block. Apply 1 Cracked to all enemies.'],
    pyre_oath: ['Pyre Oath', 'When you Exhaust a card, deal 5 damage to all enemies.'],
    ashen_mail: ['Ashen Mail', 'When you Exhaust a card, gain 4 Block.'],
    spiked_bulwark: ['Spiked Bulwark', 'Enemies that attack you take 4 damage.'],
    last_coal: ['Last Coal', 'Gain 2 Energy. Exhaust.'],
    banked_wall: ['Undying Wall', 'Keep up to 12 Block at the start of your turn.'],
    furnace_roar: ['Furnace Roar', 'Deal 10 damage to all, +3 per card Exhausted this combat.'],
    split_knives: ['Split Knives', 'Deal 5 damage and apply 2 Burn to all enemies.'],
    cinder_veil: ['Cinder Veil', 'Gain 4 Block. Apply 3 Burn to all enemies.'],
    smoke_trail: ['Smoke Trail', 'Gain 4 Block. Draw 1. If it is an Attack, draw again (max 3).'],
    ember_dance: ['Ember Dance', 'Deal 4 damage per card played this turn (max 5 hits).'],
    phantom_step: ['Phantom Step', 'Gain 3 Block. If you played 2+ cards this turn, draw 1.'],
    burnt_offering: ['Burnt Offering', 'Exhaust your leftmost other card. Draw 2 cards.'],
    fan_the_flames: ['Fan the Flames', 'Apply 2 Burn, then double the target\'s Burn. Exhaust.'],
    flashover: ['Flashover', 'Deal 3× the target\'s Burn as damage, then clear it.'],
    smolder_cloak: ['Smolder Cloak', 'At end of turn, apply 2 Burn to all enemies.'],
    keen_rhythm: ['Keen Rhythm', 'The first Skill you play each turn draws 2 cards.'],
    wildfire: ['Wildfire', 'Apply 8 Burn. Other enemies gain half the target\'s Burn.'],
    scald_spray: ['Scald Spray', 'Deal 3 damage plus your Pressure to all enemies.'],
    pressure_plate: ['Pressure Plate', 'Gain 4 Block plus your Pressure.'],
    cog_cascade: ['Cog Cascade', 'Gain 2 Pressure. Draw 1. If it is a Skill, draw again (max 3).'],
    scrap_feed: ['Scrap Feed', 'Exhaust your leftmost other card. Gain 3 Pressure.'],
    heated_coil: ['Heated Coil', 'Apply 3 Burn plus half your Pressure.'],
    rivet_storm: ['Rivet Storm', 'Deal 6 damage. Hits again for every 3 Pressure.'],
    boiler_hymn: ['Boiler Hymn', 'Gain 2 Pressure at the start of your turn.'],
    relief_port: ['Relief Port', 'When a card vents your Pressure, gain 6 Block.'],
    blowdown: ['Blowdown', 'Lose 3 Pressure. Gain 2 Energy.'],
    brass_sentry: ['Brass Sentry', 'At end of turn, deal 7 damage to the weakest enemy.'],
    kettle_burst: ['Kettle Burst', 'Deal 4× Pressure to all enemies, then vent it.'],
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
    furnace_heart: ['The Furnace Heart', 'The furnace core at the top of the stair. At half HP it melts down and attacks harder.'],
    coal_bat: ['Coal Bat', 'Hangs in flocks near the top step. Its screech steals your breath.'],
    rust_hound: ['Rust Hound', 'A watchdog with iron filings in its teeth. One bite tears armour open.'],
    lantern_wisp: ['Lantern Wisp', 'A drifting lantern that stokes and shields its allies. Put it out first.'],
    kiln_knight: ['Kiln Knight', 'A clay soldier fresh from the kiln. A raised shield always means a heavy cleave.'],
    flue_keeper: ['The Flue Keeper', 'Gatekeeper of the first flight. Most dangerous right after a deep breath.'],
    bell_colossus: ['The Bell Colossus', 'A bronze bell at the end of the rust gallery. Its toll calls the coal bats.']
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
    'furnace_heart.vent': 'Furnace Vent',
    'coal_bat.swoop': 'Swoop',
    'coal_bat.screech': 'Screech',
    'coal_bat.flurry': 'Wing Flurry',
    'rust_hound.bite': 'Rusty Bite',
    'rust_hound.rend': 'Rend Armour',
    'rust_hound.lunge': 'Double Lunge',
    'lantern_wisp.stoke': 'Stoke',
    'lantern_wisp.flare': 'Lamp Flare',
    'lantern_wisp.shroud': 'Light Shroud',
    'kiln_knight.raise': 'Raise Shield',
    'kiln_knight.cleave': 'Heavy Cleave',
    'kiln_knight.bash': 'Shield Bash',
    'flue_keeper.press': 'Smoke Press',
    'flue_keeper.twin': 'Twin Flues',
    'flue_keeper.inhale': 'Deep Breath',
    'flue_keeper.damper': 'Heavy Damper',
    'bell_colossus.toll': 'Toll',
    'bell_colossus.swing': 'Clapper Swing',
    'bell_colossus.hum': 'Resonance',
    'bell_colossus.peal': 'Great Peal'
  },
  relics: {
    stoked_core: ['Stoked Core', 'Your first Attack each turn deals 5 extra damage.'],
    cinder_rhythm: ['Cinder Rhythm', 'Every 3rd card you play in a turn draws 1 card.'],
    brass_gauge: ['Brass Gauge', 'Start each combat with 3 Steam Pressure.'],
    tin_flask: ['Tin Flask', 'Heal 4 HP after each victory.'],
    ember_lens: ['Ember Lens', 'Burn you apply is 1 higher.'],
    spiked_ring: ['Spiked Ring', 'Enemies that attack you take 3 damage.'],
    spare_bellows: ['Spare Bellows', 'Gain 1 extra Energy on the first turn of each combat.'],
    sooty_coin: ['Sooty Coin', 'Gain 25% more gold from combat.'],
    thick_apron: ['Thick Apron', 'Start each combat with 8 Block.'],
    chalk_map: ['Chalk Map', 'Draw 2 extra cards on the first turn of each combat.'],
    coal_charm: ['Warm Coal Charm', 'On pickup: +10 max HP and heal 10 HP.'],
    soot_glove: ['Soot Glove', 'When you Exhaust a card, gain 3 Block.'],
    guild_token: ['Guild Token', 'Shop prices are 20% lower.']
  },
  potions: {
    fire_vial: ['Fire Vial', 'Deal 18 damage to one enemy.'],
    iron_brew: ['Iron Brew', 'Gain 14 Block.'],
    mist_tonic: ['Mist Tonic', 'Draw 3 cards.'],
    heat_draught: ['Boiling Draught', 'Gain 2 Heat.'],
    mend_salve: ['Mending Salve', 'Heal 14 HP.'],
    spark_drop: ['Spark Drop', 'Gain 2 Energy.']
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

export const potionName = (potion) => pick(EN.potions, potion?.id, 0, potion?.name);
export const potionDesc = (potion) => pick(EN.potions, potion?.id, 1, potion?.description);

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
  relics: Object.keys(EN.relics),
  potions: Object.keys(EN.potions)
};
