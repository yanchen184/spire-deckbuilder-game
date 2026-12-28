/**
 * One illustration per card, 384 x 264, opaque: ink line and flat colour on cream paper.
 * attack / skill / power are the generic drawings used when a card has no picture of its own.
 */
import { P, circ, line, crack, spark, puff, INK, flat } from './kit.mjs';
import {
  anvil, at, bellows, blade, boiler, bolt, boot, burst, cloak, coal, coil, dagger, flame, gauge, gear, hammer,
  heart, kettle, note, plate, sentry, shield, slash, speed, valve, wall
} from './motifs.mjs';

export const CARD_SIZE = { w: 384, h: 264 };
const PAPER = '#f1e6cd';
const TINT = { red: '#eab596', gold: '#efd08a', teal: '#a9cfc4', grey: '#cfc6b6', plum: '#cdb2bb', blue: '#b3cbd3' };

/** Cream paper with one flat blot behind the subject and a ground stroke. */
const paper = (tint, body, ground = true) => `<rect width="384" height="264" fill="${PAPER}"/>` +
  flat('M58 134 Q50 54 144 40 Q232 14 306 60 Q360 104 330 176 Q292 236 190 232 Q74 236 58 134 Z', TINT[tint]) +
  (ground ? line('M44 236 Q190 228 342 236', '#c9b78d', 6) : '') + body;
const sparks = (...list) => list.map(([x, y, s = 10]) => spark(x, y, s, P.ember)).join('');
const TEAL_FLAME = ['#4f978e', '#d5f0e6'];

const DRAW = {
  attack: () => paper('red', at(192, 132, 1.5, 0, slash()) + at(200, 128, 1.05, 48, blade())),
  skill: () => paper('blue', at(192, 132, 1.15, 0, shield())),
  power: () => paper('gold', at(192, 136, 1.1, 0, gear()) + at(192, 134, 0.8, 0, flame())),

  ember_strike: () => paper('red', at(176, 142, 1.35, 0, slash()) + at(196, 126, 1.1, 52, blade()) + sparks([310, 70, 13], [330, 116], [84, 190])),
  ward: () => paper('blue', at(192, 132, 1.25, 0, shield()) + sparks([86, 84], [304, 186])),
  soot: () => paper('grey', puff(150, 150, 46, '#6d6660', '#544e49') + puff(236, 130, 38, '#7d756e', '#5f5852') + puff(204, 190, 30, '#5f5852', '#46403c')),

  anvil_drop: () => paper('red', at(192, 74, 1, 10, anvil()) + line('M112 24 L112 60 M272 20 L272 56 M192 8 L192 24', INK, 7) + at(192, 206, 0.8, 0, burst()) + line('M96 226 L150 206 M288 226 L236 206', INK, 7)),
  follow_through: () => paper('red', at(150, 150, 0.95, -36, hammer()) + at(250, 128, 0.95, 30, hammer()) + at(206, 170, 0.7, 0, slash())),
  bulwark_charge: () => paper('red', speed().replace(/^/, '<g transform="translate(150 134) scale(1.1)">') + '</g>' + at(224, 132, 1.22, 0, shield()) + sparks([332, 90, 14], [342, 140, 11], [326, 186, 12])),
  stoke_core: () => paper('gold', at(192, 134, 1.2, 0, heart()) + at(192, 34, 0.4, 0, flame()) + at(96, 90, 0.35, -30, flame()) + at(288, 90, 0.35, 30, flame())),
  hammer_rhythm: () => paper('red', at(96, 150, 0.72, -24, hammer()) + at(190, 134, 0.86, 0, hammer()) + at(288, 146, 0.72, 24, hammer()) + sparks([144, 70], [240, 60])),
  guard_swing: () => paper('red', at(142, 140, 0.98, 0, shield()) + at(258, 118, 1, 34, hammer())),
  smother_slam: () => paper('grey', at(196, 96, 1, 90, hammer()) + puff(120, 196, 32, '#8f8780', '#6e6660') + puff(200, 206, 38, '#8f8780', '#6e6660') + puff(280, 194, 30, '#8f8780', '#6e6660')),
  forge_wall: () => paper('blue', at(192, 146, 1.45, 0, wall()) + at(192, 40, 0.45, 0, flame())),
  sweeping_haft: () => paper('red', line('M66 190 Q190 60 322 176', INK, 22) + line('M66 190 Q190 60 322 176', '#fff3d6', 10) + at(196, 146, 1.1, 78, hammer())),
  rampart_breaker: () => paper('red', at(126, 154, 0.95, -10, wall()) + at(262, 104, 0.95, -48, hammer()) + at(196, 128, 0.55, 0, burst())),
  ember_tithe: () => paper('gold', at(192, 180, 0.8, 0, coal()) + at(192, 92, 0.9, 0, flame()) + sparks([110, 70], [276, 64], [300, 130], [84, 140])),
  tempered_blow: () => paper('red', at(192, 184, 0.95, 0, anvil()) + at(228, 88, 0.92, 60, hammer()) + at(150, 124, 0.45, 0, burst())),
  ring_the_anvil: () => paper('gold', at(192, 158, 1.15, 0, anvil()) + line('M100 90 Q72 60 84 30 M130 74 Q112 50 118 28 M284 90 Q312 60 300 30 M254 74 Q272 50 266 28', INK, 8) + at(192, 78, 0.5, 90, hammer())),
  pyre_oath: () => paper('red', at(192, 128, 1.25, 0, flame()) + at(192, 150, 0.6, 0, blade()) + line('M120 226 L264 196 M120 196 L264 226', INK, 24) + line('M120 226 L264 196 M120 196 L264 226', P.leather, 11)),
  ashen_mail: () => paper('grey', at(192, 132, 1.2, 0, plate()) + puff(96, 200, 26, '#a59d94', '#857d75') + puff(290, 196, 28, '#a59d94', '#857d75')),
  spiked_bulwark: () => paper('blue', Array.from({ length: 10 }, (_, i) => at(192 + Math.cos((i * Math.PI) / 5) * 100, 134 + Math.sin((i * Math.PI) / 5) * 100, 0.62, i * 36 + 90, `<path d="M-20 26 L0 -36 L20 26 Z" fill="${P.steelLight}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`)).join('') + at(192, 134, 1.08, 0, shield())),
  last_coal: () => paper('gold', at(192, 140, 1.15, 0, coal()) + line('M192 40 L192 66 M110 62 L128 82 M274 62 L256 82 M78 130 L100 134 M306 130 L284 134', INK, 8)),
  banked_wall: () => paper('gold', at(192, 158, 1.2, 0, wall()) + [120, 192, 264].map((x, i) => at(x, 66 - (i % 2) * 10, 0.5, 0, flame())).join('')),
  furnace_roar: () => paper('red', at(140, 138, 1.35, 78, flame()) + at(252, 134, 1.05, 90, flame(P.emberLight, P.white)) + at(84, 138, 0.7, 0, heart()) + sparks([330, 70, 14], [342, 190, 12])),

  ash_dart: () => paper('teal', at(214, 122, 0.95, 74, dagger()) + at(130, 156, 1, 8, speed()) + puff(98, 196, 20, '#a9b9b2', '#84968e') + sparks([318, 92, 12])),
  smoke_veil: () => paper('teal', at(192, 130, 1.1, 0, cloak()) + puff(104, 186, 34, '#b9d4cb', '#92b3a9') + puff(284, 190, 36, '#b9d4cb', '#92b3a9') + puff(192, 216, 26, '#b9d4cb', '#92b3a9')),
  cinder_prick: () => paper('teal', at(164, 132, 1, 62, dagger()) + at(286, 118, 0.62, 0, flame())),
  ash_step: () => paper('teal', at(214, 128, 1.05, -8, boot()) + puff(108, 196, 30, '#b9b1a8', '#968e85') + puff(66, 176, 18, '#b9b1a8', '#968e85')),
  choking_jab: () => paper('plum', at(148, 134, 1, 80, dagger()) + puff(276, 120, 44, '#7d6f78', '#5f535b') + line('M258 112 L268 122 M268 112 L258 122 M290 112 L300 122 M300 112 L290 122', INK, 6)),
  kindle: () => paper('red', at(192, 126, 1.2, 0, flame()) + line('M116 216 L268 196 M116 196 L268 216', INK, 24) + line('M116 216 L268 196 M116 196 L268 216', P.leather, 11)),
  poised_stance: () => paper('teal', circ(192, 128, 92, 'none', true, { stroke: INK, 'stroke-width': 6 }) + at(192, 134, 0.95, 0, cloak()) + at(112, 128, 0.62, 180, dagger()) + at(272, 128, 0.62, 180, dagger())),
  quick_ember: () => paper('red', at(154, 146, 0.95, 0, speed()) + at(218, 128, 0.95, 82, flame())),
  flicker_knife: () => paper('teal', [[110, 168, 40], [190, 132, 58], [272, 104, 76]].map(([x, y, r]) => at(x, y, 0.78, r, dagger())).join('')),
  split_knives: () => paper('teal', at(192, 134, 1, 0, dagger()) + at(108, 140, 0.9, -38, dagger()) + at(276, 140, 0.9, 38, dagger()) + at(192, 34, 0.36, 0, flame()) + at(62, 66, 0.36, -38, flame()) + at(322, 66, 0.36, 38, flame())),
  cinder_veil: () => paper('red', line('M50 92 Q120 50 192 92 T336 92', INK, 34) + line('M50 92 Q120 50 192 92 T336 92', '#4f978e', 20) + [96, 160, 224, 288].map((x, i) => at(x, 172 - (i % 2) * 18, 0.6, 0, flame())).join('')),
  smoke_trail: () => paper('teal', at(286, 120, 0.8, 0, cloak()) + [[210, 170, 28], [150, 184, 24], [98, 192, 19], [58, 196, 13]].map(([x, y, s]) => puff(x, y, s, '#c5d3cc', '#9fb1a8')).join('')),
  ember_dance: () => paper('red', at(192, 136, 0.9, 0, cloak('#b5432f', '#86281f')) + [0, 72, 144, 216, 288].map((a) => at(192 + Math.cos((a - 90) * Math.PI / 180) * 112, 134 + Math.sin((a - 90) * Math.PI / 180) * 90, 0.42, a, flame())).join('')),
  phantom_step: () => paper('teal', `<g opacity="0.3">${at(104, 132, 0.95, -6, cloak())}</g><g opacity="0.6">${at(176, 132, 1, -3, cloak())}</g>` + at(262, 132, 1.05, 0, cloak())),
  burnt_offering: () => paper('gold', at(192, 170, 1, 0, `<path d="M-90 0 L90 0 Q76 56 30 60 L-30 60 Q-76 56 -90 0 Z" fill="${P.brass}" stroke="${INK}" stroke-width="7"/>`) + at(192, 108, 0.95, 0, flame()) + at(118, 74, 0.5, -20, `<path d="M-30 -42 L30 -42 L30 42 L-30 42 Z" fill="#fff8e6" stroke="${INK}" stroke-width="9"/>`) + at(272, 70, 0.5, 18, `<path d="M-30 -42 L30 -42 L30 42 L-30 42 Z" fill="#fff8e6" stroke="${INK}" stroke-width="9"/>`)),
  fan_the_flames: () => paper('red', at(118, 146, 0.95, 0, bellows()) + at(272, 128, 1.15, 14, flame())),
  flashover: () => paper('gold', at(192, 132, 1.4, 0, burst(P.ember)) + at(192, 132, 0.9, 12, burst(P.emberCore)) + at(192, 128, 0.62, 0, flame(...TEAL_FLAME))),
  smolder_cloak: () => paper('red', at(192, 128, 1.15, 0, cloak('#7a4138', '#5b2d27')) + at(112, 204, 0.42, -8, flame()) + at(168, 216, 0.36, 0, flame()) + at(226, 214, 0.38, 4, flame()) + at(278, 202, 0.42, 8, flame())),
  keen_rhythm: () => paper('teal', at(154, 124, 1.05, 0, note()) + at(280, 150, 0.8, 24, dagger())),
  wildfire: () => paper('red', at(192, 128, 1.25, 0, flame()) + at(96, 170, 0.7, -14, flame()) + at(290, 168, 0.74, 14, flame()) + at(48, 206, 0.36, -18, flame()) + at(338, 202, 0.38, 18, flame())),

  stoke_boiler: () => paper('gold', at(214, 130, 1.15, 0, boiler()) + at(98, 178, 0.66, 0, coal()) + puff(266, 34, 17)),
  vent_blast: () => paper('blue', at(108, 146, 0.95, 0, valve()) + puff(232, 120, 38) + puff(304, 94, 28) + puff(300, 156, 24)),
  pressure_shot: () => paper('gold', at(258, 122, 0.9, 90, bolt()) + at(168, 124, 0.9, 0, speed()) + at(84, 160, 0.7, 0, gauge())),
  rivet_burst: () => paper('grey', [[132, 160, 62], [214, 108, 78]].map(([x, y, r]) => at(x, y, 0.85, r + 180, bolt())).join('') + at(316, 100, 0.45, 0, burst())),
  brass_plating: () => paper('gold', at(192, 132, 1.25, 0, plate()) + [[96, 70], [292, 72], [96, 190], [292, 190]].map(([x, y]) => at(x, y, 0.3, 0, gear())).join('')),
  safety_valve: () => paper('blue', at(192, 158, 1.2, 0, valve()) + puff(96, 74, 26) + puff(292, 70, 28)),
  overpressure: () => paper('red', at(192, 134, 1.25, 0, gauge()) + line('M66 60 L92 84 M318 60 L292 84 M56 136 L88 136 M328 136 L296 136 M66 212 L92 188 M318 212 L292 188', INK, 9)),
  scald_spray: () => paper('blue', at(88, 146, 0.8, 0, valve()) + [[190, 90, 24], [250, 66, 26], [208, 146, 26], [282, 136, 32], [226, 200, 22], [300, 200, 24]].map(([x, y, s]) => puff(x, y, s)).join('')),
  pressure_plate: () => paper('gold', at(178, 134, 1.2, 0, plate()) + at(272, 180, 0.62, 0, gauge())),
  cog_cascade: () => paper('gold', at(110, 100, 0.72, 0, gear()) + at(206, 142, 0.86, 22, gear(P.steelLight, P.steel)) + at(300, 186, 0.62, 8, gear('#a96f54', '#85503a'))),
  scrap_feed: () => paper('grey', at(206, 160, 1, 0, boiler()) + at(96, 66, 0.5, 30, bolt()) + at(144, 48, 0.4, 0, gear(P.steelLight, P.steel)) + at(74, 130, 0.4, -20, bolt()) + line('M112 100 Q144 116 150 140', INK, 7)),
  heated_coil: () => paper('red', at(192, 140, 1.2, 0, coil()) + sparks([92, 80, 13], [296, 86, 13], [306, 180])),
  rivet_storm: () => paper('grey', [[86, 76], [170, 58], [256, 84], [118, 158], [206, 146], [292, 170]].map(([x, y]) => at(x, y, 0.58, -140, bolt())).join('') + line('M60 116 L78 92 M144 100 L162 76 M232 124 L250 100', INK, 6)),
  boiler_hymn: () => paper('gold', at(148, 138, 1.1, 0, boiler()) + at(278, 104, 0.72, 0, note()) + puff(200, 34, 15)),
  relief_port: () => paper('blue', at(150, 136, 0.98, 0, shield(P.brass, P.brassShade)) + puff(268, 100, 32) + puff(306, 158, 24) + puff(262, 190, 18)),
  blowdown: () => paper('red', at(192, 136, 1.15, 14, gear()) + `<path d="M206 62 L156 146 L190 146 L176 212 L232 122 L196 122 Z" fill="${P.white}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + sparks([84, 74, 13], [306, 196, 13])),
  brass_sentry: () => paper('gold', at(178, 144, 1.2, 0, sentry()) + at(326, 136, 0.4, 0, burst())),
  kettle_burst: () => paper('red', at(186, 162, 1.05, 0, kettle()) + puff(120, 60, 28) + puff(196, 44, 32) + puff(270, 66, 26) + crack('M170 140 L190 168 L174 196', 9)),
};

export const CARDS = DRAW;
