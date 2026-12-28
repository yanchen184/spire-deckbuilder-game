/** Relic, potion, status, intent and map icons, 128 x 128, transparent. */
import { INK, P, shape, flat, circ, line, g, puff, crack } from './kit.mjs';
import {
  apron, at, bellows, blade, boiler, bottle, chart, charm, cloak, coal, coin, crackedPlate, flame, flask, gauge,
  glove, heart, lens, note, plate, ring, sentry, shield, token, valve, wall
} from './motifs.mjs';

export const ICON_SIZE = { w: 128, h: 128 };
const mid = (body, s = 0.68, rot = 0) => () => at(64, 64, s, rot, body());
const skull = () => shape('M-58 -10 Q-58 -74 0 -74 Q58 -74 58 -10 Q58 22 34 32 L34 60 L-34 60 L-34 32 Q-58 22 -58 -10 Z', '#efe3c8') + circ(-24, -10, 15, INK, false) + circ(24, -10, 15, INK, false) + line('M-12 42 L-12 60 M12 42 L12 60', INK, 7);
const tent = () => at(0, 10, 0.95, 0, flame()) + line('M-62 78 L62 58 M-62 58 L62 78', INK, 26) + line('M-62 78 L62 58 M-62 58 L62 78', P.leather, 12);
const bag = () => shape('M-28 -46 L28 -46 Q78 16 60 64 Q0 88 -60 64 Q-78 16 -28 -46 Z', P.leather) + flat('M6 -44 L28 -44 Q76 16 60 62 Q30 74 6 76 Q40 10 6 -44 Z', P.leatherShade) + shape('M-36 -72 L36 -72 L24 -46 L-24 -46 Z', P.leather) + line('M-32 -46 L32 -46', P.brass, 11) + at(0, 20, 0.46, 0, coin());
const question = () => circ(0, 0, 76, '#efe3c8') + line('M-26 -22 Q-24 -50 2 -50 Q30 -48 28 -22 Q26 -4 2 6 L2 20', INK, 17) + circ(2, 44, 11, INK, false);
const crossed = () => g('rotate(42)', blade()) + g('rotate(-42)', blade());
const crown = () => shape('M-70 46 L-76 -40 L-36 -4 L0 -66 L36 -4 L76 -40 L70 46 Z', P.brass) + flat('M10 -50 L36 -4 L76 -40 L70 46 L20 46 Z', P.brassShade) + circ(0, 18, 14, '#b5432f');
const arrowUp = () => shape('M0 -78 L62 -8 L26 -8 L26 70 L-26 70 L-26 -8 L-62 -8 Z', P.ember) + flat('M0 -70 L56 -10 L26 -10 L26 66 L0 66 Z', '#d9702a');
const arrowDown = () => g('rotate(180)', shape('M0 -78 L62 -8 L26 -8 L26 70 L-26 70 L-26 -8 L-62 -8 Z', '#8d6f9e') + flat('M0 -70 L-56 -10 L-26 -10 L-26 66 L0 66 Z', '#6d5480'));
const poise = () => at(0, 0, 0.92, 0, shield('#4f978e', '#3a736c'));
const smother = () => puff(0, 14, 48, '#8d7f96', '#6b5f74') + line('M-28 0 L-10 0 M10 0 L28 0', INK, 10);
const soot = () => at(0, 0, 0.9, 0, coal());

export const RELICS = {
  stoked_core: mid(heart), cinder_rhythm: mid(note), brass_gauge: mid(gauge), tin_flask: mid(flask), ember_lens: mid(lens),
  spiked_ring: mid(ring), spare_bellows: mid(bellows, 0.6), sooty_coin: mid(coin, 0.76), thick_apron: mid(apron, 0.62), chalk_map: mid(chart),
  coal_charm: mid(charm, 0.66), soot_glove: mid(glove, 0.66), guild_token: mid(token),
};
export const POTIONS = {
  fire_vial: mid(() => bottle('#e8592b', '#b83f1c'), 0.62), iron_brew: mid(() => bottle('#6f8791', '#526770'), 0.62),
  mist_tonic: mid(() => bottle('#7ec3b8', '#559b90'), 0.62), heat_draught: mid(() => bottle('#c9302c', '#94201f'), 0.62),
  mend_salve: mid(() => bottle('#8fb353', '#6b8c37'), 0.62), spark_drop: mid(() => bottle('#f0bb3c', '#c4912a'), 0.62),
};
export const ICONS = {
  'node-combat': mid(crossed, 0.62), 'node-elite': mid(skull, 0.7), 'node-boss': mid(crown, 0.72), 'node-rest': mid(tent, 0.68), 'node-shop': mid(bag, 0.68), 'node-event': mid(question, 0.7),
  'intent-attack': mid(blade, 0.64, 45), 'intent-block': mid(shield, 0.72), 'intent-buff': mid(arrowUp, 0.68), 'intent-debuff': mid(arrowDown, 0.68), 'intent-soot': mid(soot, 0.8),
  block: mid(shield, 0.72), strength: mid(flame, 0.72), dexterity: mid(poise, 0.78), vulnerable: mid(crackedPlate, 0.68), weak: mid(smother, 0.7), burn: mid(() => flame('#b5432f', P.ember), 0.72),
  pressure: mid(gauge, 0.74), blockNextTurn: mid(wall, 0.62), pyre_oath: mid(() => at(0, 0, 0.95, 0, flame('#c9302c', P.emberLight)) + line('M-40 80 L40 80', INK, 12), 0.68), ashen_mail: mid(plate, 0.7),
  spikes: mid(ring, 0.7), banked_wall: mid(() => at(0, 24, 0.8, 0, wall()) + at(0, -46, 0.42, 0, flame()), 0.74), smolder: mid(() => cloak('#7a4138', '#5b2d27'), 0.68), keen_rhythm: mid(note, 0.7),
  boiler: mid(boiler, 0.7), relief_port: mid(valve, 0.62), sentry: mid(sentry, 0.62), hardShell: mid(() => at(0, 0, 0.9, 0, plate()), 0.76), meltdown: mid(() => at(0, 0, 0.9, 0, heart()) + crack('M-30 -50 L0 0 L30 50', 9), 0.72),
  gold: mid(coin, 0.78), deck: mid(() => at(-18, 6, 1, -10, shape('M-40 -58 L40 -58 L40 58 L-40 58 Z', '#cbb68b')) + at(16, 0, 1, 8, shape('M-40 -58 L40 -58 L40 58 L-40 58 Z', '#f1e6cd') + at(0, 0, 0.44, 0, flame())), 0.72),
};
