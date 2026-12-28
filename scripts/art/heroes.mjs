/** Hero illustrations, 512 x 768 sprite space, transparent background. */
import { INK, P, shape, flat, circ, ell, line, tube, g, rivet, crack, spark, puff } from './kit.mjs';

export const HERO_SIZE = { w: 512, h: 768 };

/**
 * Pose of the front arm: `arm` turns the whole arm around the shoulder, `tool` turns the weapon around the hand,
 * `glow` replaces the weapon with a flame held in the hand.
 */
const POSES = {
  hearthguard: { idle: { arm: 0, tool: 0 }, attack: { arm: 74, tool: -136 }, cast: { arm: -14, tool: -34, guard: true } },
  ashwalker: { idle: { arm: 0, tool: 0 }, attack: { arm: 82, tool: -22 }, cast: { arm: 104, glow: true } },
  steamwright: { idle: { arm: 0, tool: 0 }, attack: { arm: -62, tool: 134 }, cast: { arm: -128, tool: 196, steam: true } },
};

const flameOrb = (x, y) => circ(x, y, 46, '#4f978e', false, { opacity: 0.35 }) +
  shape(`M${x} ${y + 44} Q${x - 44} ${y + 34} ${x - 36} ${y - 6} Q${x - 28} ${y - 34} ${x - 4} ${y - 62} Q${x} ${y - 34} ${x + 20} ${y - 28} Q${x + 44} ${y + 10} ${x + 30} ${y + 34} Q${x + 18} ${y + 44} ${x} ${y + 44} Z`, P.ember) +
  flat(`M${x} ${y + 36} Q${x - 22} ${y + 26} ${x - 14} ${y} Q${x - 4} ${y - 16} ${x + 2} ${y - 26} Q${x + 22} ${y + 10} ${x + 14} ${y + 28} Q${x + 8} ${y + 36} ${x} ${y + 36} Z`, P.emberCore);

function boots(xs, y, fill = P.leather, shade = P.leatherShade) {
  return xs.map((x) =>
    shape(`M${x - 40} ${y} L${x + 30} ${y} Q${x + 52} ${y + 6} ${x + 52} ${y + 30} L${x + 52} ${y + 42} L${x - 42} ${y + 42} Z`, fill) +
    flat(`M${x - 36} ${y + 28} L${x + 48} ${y + 28} L${x + 48} ${y + 38} L${x - 38} ${y + 38} Z`, shade),
  ).join('');
}

export function hearthguard(pose = 'idle') {
  const { arm, tool, guard } = POSES.hearthguard[pose];
  const cape = shape('M164 236 Q116 480 92 724 L420 724 Q396 480 348 236 Z', '#a8352a') +
    flat('M300 250 Q356 480 392 716 L420 724 Q396 480 348 236 Z', '#86281f');
  const legs =
    shape('M186 540 L246 540 L244 690 L184 690 Z', P.steel) + shape('M266 540 L326 540 L328 690 L268 690 Z', P.steel) +
    flat('M228 548 L244 548 L243 686 L228 686 Z', P.steelShade) + flat('M310 548 L324 548 L326 686 L310 686 Z', P.steelShade) +
    ell(215, 616, 32, 22, P.steelLight) + ell(297, 616, 32, 22, P.steelLight) +
    boots([212, 300], 684, P.steelShade, '#463f3a');
  const skirt = shape('M168 470 L344 470 L360 572 L152 572 Z', P.steelShade) +
    shape('M228 470 L284 470 L292 600 L256 620 L220 600 Z', '#a8352a') + flat('M262 476 L284 470 L292 600 L262 614 Z', '#86281f');
  const torso = shape('M164 252 Q256 224 348 252 L338 476 Q256 498 174 476 Z', P.steel) +
    flat('M290 246 Q326 250 348 252 L338 476 Q316 484 296 488 Z', P.steelShade) +
    flat('M186 268 L206 262 L204 452 L190 448 Z', P.steelLight) +
    line('M180 410 Q256 430 332 410', INK, 5);
  const core = circ(256, 340, 50, '#3a2a24') + circ(256, 340, 34, P.ember, false) + circ(256, 340, 18, P.emberCore, false) +
    crack('M222 312 L200 290') + crack('M292 312 L314 288') + crack('M256 390 L256 412', 7) +
    [0, 60, 120, 180, 240, 300].map((a) => {
      const r = (a * Math.PI) / 180;
      return rivet(256 + Math.cos(r) * 42, 340 + Math.sin(r) * 42, 5);
    }).join('');
  const belt = shape('M170 452 L342 452 L344 486 L168 486 Z', P.leather) +
    shape('M236 448 L276 448 L276 490 L236 490 Z', P.brass) + shape('M246 458 L266 458 L266 480 L246 480 Z', P.leatherShade);
  const shieldGroup = g(guard ? 'translate(-206 -64)' : 'translate(96 0)',
    circ(300, 470, 98, '#8a5434') + flat('M300 372 A98 98 0 0 1 300 568 Z', '#6e3f25') +
    circ(300, 470, 78, 'none', true) +
    line('M300 392 L300 548 M222 470 L378 470', INK, 7) + circ(300, 470, 26, P.steelLight) + circ(300, 470, 10, P.steelShade, false) +
    [0, 90, 180, 270, 45, 135, 225, 315].map((a) => rivet(300 + Math.cos((a * Math.PI) / 180) * 88, 470 + Math.sin((a * Math.PI) / 180) * 88, 5)).join(''));
  const armL = tube('M156 292 Q130 380 140 470', P.steel, 54) + ell(140, 476, 30, 28, P.steelShade);
  const hammer = tube('M140 480 L84 214', P.leather, 18) +
    g('rotate(-14 84 200)',
      shape('M20 176 L150 176 L150 206 Q120 214 112 236 L56 236 Q48 214 20 206 Z', P.steelLight) +
      flat('M24 196 L148 196 L148 204 Q120 212 112 232 L58 232 Q50 212 26 204 Z', P.steel) +
      shape('M150 180 L188 192 L150 204 Z', P.steelLight) + crack('M70 186 L96 186', 5)) +
    ell(140, 478, 30, 26, P.steelShade);
  const pauldrons = ell(164, 266, 60, 44, P.steelLight, { rot: -14 }) + flat('M118 280 Q164 314 214 286 Q170 300 118 280 Z', P.steel) +
    ell(348, 266, 60, 44, P.steelLight, { rot: 14 }) + flat('M298 286 Q348 314 394 280 Q348 300 298 286 Z', P.steel) +
    rivet(150, 254) + rivet(362, 254);
  const helm = shape('M206 236 L202 186 Q204 122 256 118 Q308 122 310 186 L306 236 Q256 250 206 236 Z', P.steel) +
    flat('M272 124 Q306 132 310 186 L306 236 Q290 240 278 242 Z', P.steelShade) +
    flat('M216 150 Q222 128 240 124 L236 200 L218 200 Z', P.steelLight) +
    shape('M216 176 L296 176 L294 210 L218 210 Z', '#2e2420') +
    line('M228 193 L248 193 M264 193 L284 193', P.ember, 7) +
    line('M256 214 L256 238', INK, 5) +
    shape('M244 122 Q248 74 292 80 Q270 98 270 120 Z', '#a8352a');
  const embers = spark(96, 120, 12) + spark(430, 150, 10) + spark(452, 640, 9) + spark(60, 560, 11);
  const weaponArm = g(`rotate(${arm} 156 292)`, armL + g(`rotate(${tool} 140 478)`, hammer));
  return cape + legs + skirt + torso + core + belt + weaponArm + pauldrons + helm + shieldGroup + embers;
}

export function ashwalker(pose = 'idle') {
  const { arm, tool, glow } = POSES.ashwalker[pose];
  const TEAL = '#4f978e';
  const TEAL_D = '#3a736c';
  const TEAL_L = '#86c4bb';
  const back = shape('M156 244 Q92 480 104 716 L140 690 L176 716 L212 688 L248 716 L284 690 L320 716 L356 688 L404 716 Q420 480 356 244 Z', TEAL_D) +
    flat('M300 252 Q370 480 380 700 L404 716 Q420 480 356 244 Z', '#2f5f59');
  const legs = shape('M196 540 L246 540 L240 690 L192 690 Z', '#4a4440') + shape('M266 540 L316 540 L320 690 L272 690 Z', '#4a4440') +
    line('M198 580 L244 592 M196 620 L242 632 M270 590 L316 578 M272 630 L318 618', INK, 4) +
    boots([214, 298], 684);
  const tunic = shape('M186 262 L326 262 L344 570 L322 552 L300 574 L278 552 L256 576 L234 552 L212 574 L190 552 L168 570 Z', P.cloth) +
    flat('M282 268 L326 262 L344 570 L322 552 L300 574 L290 560 Z', P.clothShade);
  const straps = shape('M188 300 L206 284 L330 470 L312 486 Z', P.leather) +
    shape('M176 452 L336 452 L338 486 L174 486 Z', P.leather) + shape('M238 448 L272 448 L272 490 L238 490 Z', P.brass) +
    shape('M290 480 L338 480 L336 532 L292 532 Z', P.leatherShade) +
    [196, 212, 228].map((x) => tube(`M${x} 492 L${x} 540`, P.steelLight, 5) + spark(x, 546, 9, P.ember)).join('');
  const armR = tube('M346 300 Q388 360 372 430', TEAL, 46) + circ(372, 440, 22, P.skin);
  const wisp = puff(412, 404, 24, TEAL_L, '#6aada4') + puff(444, 348, 17, TEAL_L, '#6aada4') + puff(456, 300, 11, TEAL_L, '#6aada4');
  const armL = tube('M166 300 Q132 380 150 470', TEAL, 46) + circ(150, 480, 22, P.skin);
  const blade = shape('M146 492 Q96 600 40 676 Q116 620 160 504 Z', '#d6dde0') + flat('M150 500 Q108 596 56 662 Q104 612 146 520 Z', '#a9b3b7') +
    shape('M128 470 L176 500 L168 512 L120 482 Z', P.brass);
  const capelet = shape('M166 240 Q256 204 346 240 L362 330 L332 306 L304 336 L276 306 L248 340 L220 306 L190 334 L152 314 Z', TEAL) +
    flat('M300 226 Q330 230 346 240 L362 330 L332 306 L316 322 Z', TEAL_D) +
    circ(256, 262, 12, P.brass);
  const hood = shape('M188 214 Q184 110 256 96 Q336 106 328 214 Q322 266 256 274 Q192 266 188 214 Z', TEAL) +
    flat('M292 104 Q336 120 328 214 Q322 262 290 270 Q316 200 292 104 Z', TEAL_D) +
    shape('M214 196 Q212 136 256 130 Q302 136 300 196 Q298 248 256 254 Q216 248 214 196 Z', '#24201f');
  const face = shape('M226 160 Q256 142 288 160 L290 198 Q256 210 224 198 Z', P.skin) +
    shape('M222 196 Q256 214 292 196 L290 230 Q256 252 224 230 Z', '#6d7775') + line('M232 212 Q256 222 282 212', '#55605e', 4) +
    shape('M234 174 Q244 166 254 174 Q244 182 234 174 Z', P.white, { 'stroke-width': 4 }) + circ(245, 174, 4, '#1c3a37', false) +
    shape('M262 174 Q272 166 282 174 Q272 182 262 174 Z', P.white, { 'stroke-width': 4 }) + circ(271, 174, 4, '#1c3a37', false) +
    line('M232 162 L252 166 M264 166 L284 162', INK, 4) +
    line('M230 140 Q240 156 236 170 M284 142 Q276 156 282 168', '#3b2b25', 6);
  const embers = spark(80, 160, 11, TEAL_L) + spark(440, 200, 9) + spark(456, 600, 10, TEAL_L) + spark(70, 420, 9);
  const weaponArm = g(`rotate(${arm} 166 300)`, armL + (glow ? g(`rotate(${-arm} 150 480)`, flameOrb(150, 440)) : g(`rotate(${tool} 150 480)`, blade)));
  return back + legs + tunic + straps + weaponArm + armR + wisp + capelet + hood + face + embers;
}

export function steamwright(pose = 'idle') {
  const { arm, tool, steam } = POSES.steamwright[pose];
  const boiler = shape('M146 196 Q146 162 256 162 Q366 162 366 196 L366 480 Q366 512 256 512 Q146 512 146 480 Z', P.brass) +
    flat('M300 166 Q366 170 366 196 L366 480 Q366 508 300 512 Z', P.brassShade) +
    flat('M164 210 L184 206 L184 470 L164 466 Z', P.brassLight) +
    shape('M146 236 Q256 254 366 236 L366 262 Q256 280 146 262 Z', P.brassShade) +
    shape('M146 430 Q256 448 366 430 L366 456 Q256 474 146 456 Z', P.brassShade) +
    [170, 210, 302, 342].map((x) => rivet(x, 249) + rivet(x, 443)).join('');
  const chimney = tube('M332 176 L332 92', P.steel, 30) + shape('M312 84 L352 84 L356 98 L308 98 Z', P.steelShade) +
    puff(350, 56, 26) + puff(398, 28, 18);
  const gauge = circ(140, 330, 40, P.brass) + circ(140, 330, 28, P.white) +
    line('M140 306 L140 312 M116 330 L122 330 M164 330 L158 330 M123 313 L127 317 M157 313 L153 317', INK, 3) +
    line('M140 330 L156 316', '#b5432f', 5) + circ(140, 330, 5, INK, false) + tube('M176 320 L196 316', P.steel, 10);
  const legs = shape('M192 560 L248 560 L244 690 L190 690 Z', '#5b4a3c') + shape('M266 560 L320 560 L324 690 L270 690 Z', '#5b4a3c') +
    flat('M230 566 L248 566 L244 686 L228 686 Z', '#47392e') + flat('M304 566 L320 566 L324 686 L306 686 Z', '#47392e') +
    boots([214, 298], 684);
  const shirt = shape('M190 292 L322 292 L336 570 L176 570 Z', '#d8c9a8') + flat('M282 296 L322 292 L336 570 L296 570 Z', '#bcac8a');
  const apron = shape('M204 336 L308 336 L328 620 L184 620 Z', P.leather) +
    flat('M272 340 L308 336 L328 620 L284 620 Z', P.leatherShade) +
    shape('M222 440 L290 440 L292 492 L220 492 Z', P.leatherShade) + line('M256 440 L256 492', INK, 4) +
    tube('M204 336 L196 292 M308 336 L316 292', P.leatherShade, 8) +
    shape('M216 500 L232 500 L232 540 L216 540 Z', P.steelLight);
  const armL = tube('M178 310 Q150 380 160 450', '#d8c9a8', 44) + tube('M160 440 Q158 490 170 520', P.skin, 34) +
    ell(160, 420, 28, 14, '#bcac8a') + shape('M148 512 Q170 500 192 516 L188 546 Q168 556 150 540 Z', P.leatherShade);
  const wrench = g('translate(-4 14) rotate(14 404 456)',
    shape('M392 456 L416 456 L414 236 L394 236 Z', P.steelLight) + flat('M406 456 L416 456 L414 236 L406 236 Z', P.steel) +
    shape('M366 236 Q366 180 404 176 Q442 180 442 236 L418 236 L418 206 L390 206 L390 236 Z', P.steelLight) +
    flat('M418 206 L432 206 Q440 212 442 236 L418 236 Z', P.steel));
  const armR = tube('M334 310 Q372 360 384 420', '#d8c9a8', 44) + tube('M384 410 Q392 440 398 460', P.skin, 34) +
    ell(384, 396, 28, 14, '#bcac8a', { rot: 30 }) + circ(400, 470, 24, P.leatherShade);
  const scarf = shape('M206 272 Q256 300 306 272 L312 298 Q256 326 200 298 Z', '#b5432f') +
    shape('M276 300 L300 300 L296 352 L282 344 L272 356 Z', '#b5432f');
  const head = ell(256, 206, 52, 60, P.skin) + flat('M282 156 Q308 180 306 214 Q300 252 268 264 Q300 220 282 156 Z', P.skinShade) +
    ell(202, 214, 12, 18, P.skin) + ell(310, 214, 12, 18, P.skin) +
    shape('M202 196 Q196 140 256 136 Q316 140 310 196 Q296 168 256 166 Q216 168 202 196 Z', '#6b3f26') +
    tube('M204 168 Q256 156 308 168', '#3a2a24', 12) +
    circ(232, 164, 20, P.brass) + circ(232, 164, 12, '#f0b44c', false) + circ(228, 160, 4, P.white, false) +
    circ(280, 164, 20, P.brass) + circ(280, 164, 12, '#f0b44c', false) + circ(276, 160, 4, P.white, false) +
    circ(236, 206, 6, INK, false) + circ(276, 206, 6, INK, false) +
    line('M226 192 L244 194 M268 194 L286 192', INK, 5) +
    line('M256 212 Q262 226 252 230', P.skinShade, 4) +
    shape('M226 236 Q256 226 286 236 Q276 248 256 246 Q236 248 226 236 Z', '#6b3f26', { 'stroke-width': 4 }) +
    line('M240 252 Q256 260 272 252', INK, 4) + ell(222, 226, 10, 6, '#e89a86', { stroke: false }) + ell(290, 226, 10, 6, '#e89a86', { stroke: false });
  const embers = spark(84, 130, 10) + spark(70, 520, 9) + spark(452, 560, 10);
  const weaponArm = g(`rotate(${arm} 334 310)`, g(`rotate(${tool} 400 470)`, wrench) + armR);
  const burst = steam ? puff(440, 250, 40) + puff(500, 190, 30) + puff(396, 176, 24) : '';
  return boiler + chimney + gauge + legs + shirt + apron + armL + burst + weaponArm + scarf + head + embers;
}

export const HEROES = { hearthguard, ashwalker, steamwright };

/** Battle sprites face right; the body is centred at BATTLE_CENTER so every pose of a hero overlaps exactly. */
export const BATTLE_SIZE = { w: 880, h: 768 };
const BATTLE_CENTER = 290;
const FACES_LEFT = { hearthguard: true, ashwalker: true, steamwright: false };

export const BATTLE_POSES = Object.fromEntries(Object.entries(HEROES).flatMap(([id, draw]) =>
  ['idle', 'attack', 'cast'].map((pose) => [`${id}-${pose}`, () => g(
    FACES_LEFT[id] ? `translate(${BATTLE_CENTER + 256} 0) scale(-1 1)` : `translate(${BATTLE_CENTER - 256} 0)`,
    draw(pose),
  )])));
