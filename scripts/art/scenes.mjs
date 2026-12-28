/** Shop, rest and event scenes. Event scenes are 960 x 600 on cream paper; the shop interior is 1920 x 1080. */
import { INK, P, shape, flat, circ, ell, line, tube, g, rivet, crack, spark, puff } from './kit.mjs';
import { anvil, at, bottle, chart, coal, coin, flame, gear, hammer, lens, shield, cloak, bolt, flask, kettle } from './motifs.mjs';

export const SCENE_SIZE = { w: 960, h: 600 };
export const SHOP_SIZE = { w: 1920, h: 1080 };
export const KEEPER_SIZE = { w: 640, h: 720 };

const paper = (tint, body) => `<rect width="960" height="600" fill="#f1e6cd"/>` + flat('M110 330 Q90 130 330 96 Q560 30 760 130 Q900 230 830 430 Q730 540 470 530 Q160 540 110 330 Z', tint) + line('M70 536 Q470 520 890 536', '#c9b78d', 9) + body;
const steps = (x, y, n, w = 90, h = 30) => Array.from({ length: n }, (_, i) => shape(`M${x + i * w} ${y - i * h} L${x + n * w} ${y - i * h} L${x + n * w} ${y - i * h + h} L${x + i * w} ${y - i * h + h} Z`, i % 2 ? '#b8a88e' : '#a99a82')).join('');

function lantern(x, y, s = 1) {
  return at(x, y, s, 0, line('M0 -120 L0 -54', INK, 7) + circ(0, 4, 74, P.ember, false, { opacity: 0.14 }) + shape('M-26 -54 L26 -54 L36 -36 L-36 -36 Z', P.brass) + shape('M-30 -36 L30 -36 L34 36 L-34 36 Z', '#f7c25c') + at(0, 6, 0.32, 0, flame()) + shape('M-38 36 L38 36 L30 52 L-30 52 Z', P.brass));
}

const EVENTS = {
  cold_forge: () => paper('#cfc6b6', shape('M250 520 L250 210 Q270 110 430 104 Q590 110 610 210 L610 520 Z', '#8c8178') + flat('M500 116 Q596 130 610 210 L610 516 L520 516 Z', '#70665e') + shape('M320 520 L320 330 Q330 260 430 254 Q530 260 540 330 L540 520 Z', '#2a2220') + at(400, 470, 0.7, 0, coal()) + at(480, 486, 0.55, 20, coal()) + tube('M430 104 L430 30', P.steel, 60) + at(740, 440, 1.25, 0, anvil()) + at(150, 430, 1, 24, hammer()) + line('M430 440 L486 350', INK, 22) + line('M430 440 L486 350', '#d6dde0', 10)),
  stuck_cart: () => paper('#efd08a', steps(520, 506, 4, 90, 40) + g('rotate(-10 400 380)', shape('M200 300 L600 300 L560 430 L240 430 Z', P.leather) + flat('M440 304 L596 304 L558 426 L440 426 Z', P.leatherShade) + line('M200 344 L590 344 M220 388 L574 388', INK, 6) + tube('M600 310 L740 270', P.leather, 15) + [[270, 256, '#7ec3b8', '#559b90'], [350, 250, '#e8592b', '#b83f1c'], [430, 256, '#8fb353', '#6b8c37'], [510, 252, '#f0bb3c', '#c4912a']].map(([x, y, a, b]) => at(x, y, 0.62, 0, bottle(a, b))).join('') + [300, 510].map((x) => circ(x, 450, 58, P.leatherShade) + circ(x, 450, 36, '#efd08a') + line(`M${x - 56} 450 L${x + 56} 450 M${x} 394 L${x} 506`, INK, 8) + circ(x, 450, 12, P.brass)).join(''))),
  silent_bell: () => paper('#cdb2bb', line('M230 90 L730 90', INK, 32) + line('M230 90 L730 90', P.leather, 18) + tube('M270 100 L240 520 M690 100 L720 520', P.leather, 22) + shape('M410 150 Q480 124 550 150 Q580 220 592 310 Q604 380 660 430 L300 430 Q356 380 368 310 Q380 220 410 150 Z', '#a5793a') + flat('M520 140 Q540 144 550 150 Q580 220 592 310 Q604 380 660 430 L560 430 Q560 270 520 140 Z', '#7b5626') + shape('M288 424 L672 424 L680 456 L280 456 Z', '#d3a75c') + tube('M480 456 L480 490', P.steel, 14) + shape('M440 480 Q480 456 520 480 Q540 530 480 540 Q420 530 440 480 Z', '#e6dcc4') + line('M438 500 Q480 512 526 496 M446 520 Q480 530 516 516', '#a89c80', 6) + crack('M470 494 L486 512', 8) + line('M480 100 L480 136', INK, 18)),
  ember_pool: () => paper('#eab596', ell(480, 430, 330, 90, '#6b5a50') + ell(480, 422, 284, 66, '#3a2a24', { stroke: false }) + [[330, 420, 0.6], [430, 446, 0.7], [540, 420, 0.75], [640, 436, 0.58], [470, 398, 0.5]].map(([x, y, s]) => at(x, y, s, 0, coal())).join('') + at(400, 320, 0.7, -6, flame()) + at(500, 286, 1, 0, flame()) + at(600, 326, 0.65, 8, flame()) + spark(330, 200, 16) + spark(620, 160, 14) + spark(480, 130, 12)),
  lost_apprentice: () => paper('#a9cfc4', steps(560, 506, 4, 80, 44) + shape('M380 330 Q440 290 500 330 L520 470 L360 470 Z', '#b5432f') + shape('M394 466 L432 466 L432 526 L386 526 Z', '#5b4a3c') + shape('M448 466 L486 466 L494 526 L448 526 Z', '#5b4a3c') + circ(440, 244, 72, P.skin) + shape('M364 236 Q360 160 440 154 Q520 160 516 236 Q486 200 440 202 Q396 200 364 236 Z', '#6b3f26') + circ(414, 252, 8, INK, false) + circ(466, 252, 8, INK, false) + line('M424 286 Q440 276 456 286', INK, 6) + line('M402 232 L422 228 M478 232 L458 228', INK, 6) + shape('M330 380 L550 380 L550 470 L330 470 Z', P.leather) + shape('M330 362 L550 362 L550 392 L330 392 Z', P.leatherShade) + shape('M416 340 L464 340 L464 362 L416 362 Z', 'none') + shape('M424 384 L456 384 L456 412 L424 412 Z', P.brass) + at(300, 420, 0.55, -30, bolt()) + tube('M372 344 Q330 380 350 410 M508 344 Q552 380 530 410', '#b5432f', 28)),
  wall_of_names: () => paper('#cfc6b6', shape('M210 520 L210 140 Q480 70 750 140 L750 520 Z', '#a39890') + flat('M610 110 Q700 122 750 140 L750 516 L640 516 Z', '#8c8178') + [[250, 190], [420, 178], [590, 192], [260, 240], [450, 232], [600, 246], [250, 292], [410, 286], [560, 296], [260, 344], [440, 340], [590, 350], [250, 396], [420, 392]].map(([x, y], i) => line(`M${x} ${y} q12 -14 24 0 t24 0 t24 0 l${20 + (i % 3) * 14} -4`, '#5f5650', 6)).join('') + shape('M400 424 L690 424 L690 492 L400 492 Z', '#c4bab0', { 'stroke-dasharray': '14 12' }) + at(330, 460, 0.62, 60, hammer()) + lantern(820, 250, 1)),
};

/** Rest stop: a small fire with a kettle and a bedroll. */
const rest = () => paper('#efd08a', shape('M600 520 L700 240 L820 520 Z', '#4f978e') + flat('M700 240 L820 520 L740 520 Z', '#3a736c') + shape('M660 520 L700 330 L744 520 Z', '#24201f') + tube('M250 500 L330 210 L410 500', P.leather, 13) + line('M330 214 L330 300', INK, 7) + at(330, 350, 0.72, 0, kettle()) + at(330, 462, 0.62, 0, flame()) + line('M260 516 L400 496 M260 496 L400 516', INK, 26) + line('M260 516 L400 496 M260 496 L400 516', P.leather, 13) + puff(384, 236, 18) + shape('M470 490 Q470 456 510 456 L590 456 L590 520 L500 520 Q470 520 470 490 Z', '#b5432f') + circ(504, 488, 26, '#d8c9a8') + circ(504, 488, 12, '#b5432f') + at(170, 470, 0.7, 0, shield()));

export const SCENES = { ...EVENTS, rest };

/** The Cinder Peddler: a broad, cheerful lamplighter with a pack of wares taller than themself. */
export function shopkeeper() {
  const COAT = '#6f4a78';
  const COAT_D = '#523459';
  const pack = shape('M130 300 Q120 110 320 92 Q520 110 510 300 L520 700 L120 700 Z', P.leather) + flat('M430 120 Q516 160 510 300 L520 700 L440 700 Z', P.leatherShade) + line('M124 240 Q320 270 512 240', INK, 7) +
    tube('M150 150 L70 60', P.steel, 14) + tube('M490 150 L570 60', P.steel, 14) + lantern(66, 178, 0.92) + lantern(574, 178, 0.92) + at(226, 104, 0.62, -30, chart()) + at(330, 62, 0.62, 12, hammer()) + at(430, 100, 0.56, 20, gear(P.steelLight, P.steel));
  const body = shape('M160 460 Q190 372 320 366 Q450 372 480 460 L510 720 L130 720 Z', COAT) + flat('M400 384 Q460 400 480 460 L510 720 L420 720 Z', COAT_D) + shape('M262 380 L378 380 L366 720 L274 720 Z', '#d8c9a8') + [450, 520, 590].map((y) => circ(320, y, 9, P.brass)).join('') + shape('M196 384 Q320 440 444 384 L454 424 Q320 484 186 424 Z', P.brass) + flat('M320 416 Q400 412 444 388 L454 424 Q390 452 320 454 Z', P.brassShade);
  const head = ell(320, 280, 96, 104, P.skin) + flat('M366 196 Q414 226 414 290 Q404 362 340 382 Q394 300 366 196 Z', P.skinShade) + ell(222, 292, 18, 26, P.skin) + ell(418, 292, 18, 26, P.skin) +
    shape('M212 238 Q200 130 320 122 Q440 130 428 238 Q320 200 212 238 Z', COAT) + flat('M360 128 Q440 146 428 238 Q400 226 372 218 Z', COAT_D) + shape('M196 244 Q320 188 444 244 L436 270 Q320 220 204 270 Z', P.brass) + circ(320, 172, 25, P.brass) + at(320, 170, 0.22, 0, flame()) +
    circ(282, 288, 10, INK, false) + circ(358, 288, 10, INK, false) + circ(279, 285, 3, P.white, false) + circ(355, 285, 3, P.white, false) + circ(358, 288, 27, 'none', true, { stroke: P.brass, 'stroke-width': 7 }) + line('M384 294 Q410 330 404 380', P.brass, 5) + line('M264 262 Q282 250 298 262 M342 262 Q358 250 376 262', '#5a3a2a', 9) + shape('M306 296 Q320 288 334 296 Q344 326 320 330 Q296 326 306 296 Z', P.skinShade, { 'stroke-width': 5 }) +
    line('M280 344 Q320 376 362 342', INK, 8) + ell(252, 326, 17, 10, '#e89a86', { stroke: false }) + ell(388, 326, 17, 10, '#e89a86', { stroke: false });
  const armL = tube('M176 460 Q90 540 150 620', COAT, 62) + circ(166, 634, 34, P.skin);
  const armR = tube('M464 460 Q560 500 540 420', COAT, 62) + circ(540, 398, 34, P.skin) + at(540, 338, 0.62, 0, coin());
  return pack + armR + body + head + armL;
}

/** Shop interior: shelves on both sides, the middle left dark and calm for the shopkeeper and the goods. */
export function shopInterior() {
  const shelf = (x, y, w, goods) => goods.map(([dx, s, body]) => at(x + dx, y - 62 * s - 8, s, 0, body)).join('') + shape(`M${x} ${y} L${x + w} ${y} L${x + w} ${y + 24} L${x} ${y + 24} Z`, '#5a3d2c') + shape(`M${x + 30} ${y + 24} L${x + 54} ${y + 24} L${x + 30} ${y + 62} Z`, '#46301f') + shape(`M${x + w - 54} ${y + 24} L${x + w - 30} ${y + 24} L${x + w - 30} ${y + 62} Z`, '#46301f');
  const planks = Array.from({ length: 16 }, (_, i) => line(`M${i * 128} 0 L${i * 128} 800`, '#2a1f1b', 5)).join('');
  const awning = Array.from({ length: 16 }, (_, i) => shape(`M${i * 120} 0 L${i * 120 + 120} 0 L${i * 120 + 120} 84 Q${i * 120 + 60} 134 ${i * 120} 84 Z`, i % 2 ? '#8a3b2c' : '#c9b78d')).join('');
  return `<rect width="1920" height="1080" fill="#35271f"/>` + planks + flat('M0 800 L1920 800 L1920 1080 L0 1080 Z', '#241a16') + line('M0 800 L1920 800', INK, 8) + Array.from({ length: 5 }, (_, i) => line(`M0 ${850 + i * 52} L1920 ${850 + i * 52}`, '#1c1411', 4)).join('') +
    ell(960, 470, 560, 360, '#5a3d28', { stroke: false, opacity: 0.45 }) +
    `<g opacity="0.72">` + shelf(60, 380, 470, [[60, 0.7, bottle('#7ec3b8', '#559b90')], [150, 0.8, bottle('#e8592b', '#b83f1c')], [250, 0.72, flask()], [370, 0.8, gear()]]) + shelf(60, 640, 470, [[80, 0.9, shield()], [230, 0.8, lens()], [360, 0.8, kettle()]]) +
    shelf(1390, 380, 470, [[70, 0.8, gear(P.steelLight, P.steel)], [190, 0.72, bottle('#8fb353', '#6b8c37')], [280, 0.8, bottle('#f0bb3c', '#c4912a')], [390, 0.74, hammer()]]) + shelf(1390, 640, 470, [[90, 0.85, cloak('#6f4a78', '#523459')], [230, 0.8, coal()], [360, 0.72, flask()]]) + `</g>` +
    awning + lantern(620, 260, 1.1) + lantern(1300, 260, 1.1) + rivet(960, 20);
}
