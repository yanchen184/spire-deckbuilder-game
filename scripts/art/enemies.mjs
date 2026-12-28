/** Enemy illustrations, 512 x 512 sprite space, transparent background. Faces sit in the upper half for square crops. */
import { INK, P, shape, flat, circ, ell, line, tube, g, rivet, crack, spark, puff } from './kit.mjs';
import { STAIR_ENEMIES } from './stairEnemies.mjs';

export const ENEMY_SIZE = { w: 512, h: 512 };

const glowEye = (x, y, r, fill = P.emberLight) => circ(x, y, r, INK, false) + circ(x, y, r * 0.62, fill, false) + circ(x - r * 0.2, y - r * 0.2, r * 0.22, P.white, false);

export function cinder_grub() {
  const ROCK = '#55443e';
  const ROCK_D = '#3f322d';
  const segs = [[392, 350, 62], [322, 330, 74], [244, 316, 82]];
  const body = segs.map(([x, y, r]) =>
    ell(x, y, r, r * 0.86, ROCK) + flat(`M${x - r * 0.9} ${y + r * 0.2} Q${x} ${y + r * 1.05} ${x + r * 0.9} ${y + r * 0.2} Q${x} ${y + r * 0.6} ${x - r * 0.9} ${y + r * 0.2} Z`, ROCK_D) +
    crack(`M${x - r * 0.3} ${y - r * 0.6} L${x - r * 0.05} ${y - r * 0.1} L${x - r * 0.25} ${y + r * 0.35}`, 8)).join('');
  const legs = [200, 250, 300, 350, 400].map((x) => tube(`M${x} 380 L${x - 14} 420`, ROCK_D, 12)).join('');
  const head = ell(160, 300, 84, 76, '#6a554c') + flat('M92 330 Q160 392 232 330 Q160 360 92 330 Z', ROCK) +
    flat('M108 262 Q130 236 168 232 Q130 252 116 284 Z', '#8c7468') +
    glowEye(134, 284, 18) + glowEye(186, 282, 15) +
    shape('M92 330 Q60 344 66 372 Q86 352 112 350 Z', '#cfc3b4') + shape('M130 348 Q112 380 128 398 Q138 372 156 358 Z', '#cfc3b4') +
    shape('M110 340 Q140 366 170 340 Q140 352 110 340 Z', P.ember, { 'stroke-width': 4 });
  const embers = spark(300, 220, 12) + spark(420, 250, 10) + spark(90, 200, 9);
  return legs + body + head + embers;
}

export function ash_cantor() {
  const ROBE = '#8b8580';
  const ROBE_D = '#6a6460';
  const robe = shape('M256 120 Q330 140 350 260 Q376 380 412 470 L360 452 L330 476 L296 450 L256 478 L216 450 L182 476 L152 452 L100 470 Q136 380 162 260 Q182 140 256 120 Z', ROBE) +
    flat('M300 140 Q344 180 352 270 Q376 380 412 470 L360 452 L340 466 Q330 340 300 140 Z', ROBE_D);
  const sleeves = shape('M178 250 Q110 220 80 150 Q118 168 150 176 Q172 210 196 230 Z', ROBE) +
    shape('M334 250 Q402 220 432 150 Q394 168 362 176 Q340 210 316 230 Z', ROBE) +
    shape('M80 150 Q66 118 84 100 Q98 124 112 132 Q102 100 118 88 Q120 120 132 140 Z', '#5d5751') +
    shape('M432 150 Q446 118 428 100 Q414 124 400 132 Q410 100 394 88 Q392 120 380 140 Z', '#5d5751');
  const hood = shape('M196 210 Q186 110 256 82 Q326 110 316 210 Q296 240 256 244 Q216 240 196 210 Z', ROBE) +
    flat('M282 96 Q326 120 316 210 Q300 234 284 240 Q306 170 282 96 Z', ROBE_D) +
    shape('M214 200 Q210 132 256 118 Q302 132 298 200 Q284 226 256 228 Q228 226 214 200 Z', '#1e1918');
  const face = glowEye(236, 164, 13) + glowEye(276, 164, 13) +
    shape('M244 196 Q256 186 268 196 Q264 214 256 216 Q248 214 244 196 Z', P.ember, { 'stroke-width': 4 });
  const sash = shape('M196 290 Q256 310 316 290 L322 318 Q256 340 190 318 Z', '#7a3a2c') + circ(256, 316, 14, P.brass);
  const ash = [[120, 300, 20], [400, 310, 18], [90, 400, 14], [430, 410, 15]].map(([x, y, s]) => puff(x, y, s, '#bdb7b0', '#9e978f')).join('');
  const notes = spark(160, 70, 12) + spark(350, 60, 10) + spark(256, 40, 9) + spark(206, 260, 7);
  return robe + sleeves + sash + hood + face + ash + notes;
}

export function shell_mite() {
  const SHELL = '#5d8a7c';
  const SHELL_D = '#456a5f';
  const legs = [[-1, 150], [-1, 210], [-1, 270], [1, 150], [1, 210], [1, 270]].map(([side, dy]) => {
    const x0 = 256 + side * 110;
    const y0 = 240 + dy * 0.4;
    return tube(`M${x0} ${y0} Q${x0 + side * 70} ${y0 - 40} ${x0 + side * 96} ${y0 + 70}`, '#3c4f49', 12);
  }).join('');
  const shell = shape('M110 330 Q110 170 256 160 Q402 170 402 330 Q256 352 110 330 Z', SHELL) +
    flat('M300 168 Q402 190 402 330 Q356 338 316 342 Q344 250 300 168 Z', SHELL_D) +
    line('M170 320 Q176 230 216 180 M256 340 L256 164 M342 320 Q336 230 296 180', INK, 6) +
    flat('M140 270 Q150 214 196 186 Q160 230 154 280 Z', '#8fbcae') +
    [[200, 260], [312, 260], [256, 220]].map(([x, y]) => rivet(x, y, 7)).join('');
  const face = shape('M150 330 Q256 360 362 330 Q350 392 256 400 Q162 392 150 330 Z', '#6e5a4a') +
    tube('M222 340 L206 268', '#6e5a4a', 10) + tube('M290 340 L306 268', '#6e5a4a', 10) +
    glowEye(204, 262, 16, '#c8f0a0') + glowEye(308, 262, 16, '#c8f0a0') +
    shape('M216 380 L230 410 L244 384 Z', '#efe4cf', { 'stroke-width': 4 }) + shape('M268 384 L282 410 L296 380 Z', '#efe4cf', { 'stroke-width': 4 });
  const embers = spark(80, 160, 10) + spark(440, 170, 9);
  return legs + shell + face + embers;
}

export function tar_blob() {
  const TAR = '#2f2622';
  const body = shape('M96 420 Q70 300 150 220 Q200 150 270 160 Q380 170 410 270 Q440 360 420 420 L404 470 L382 430 L360 470 L330 432 L296 474 L270 434 L236 478 L208 434 L176 470 L150 430 L120 468 Z', TAR) +
    flat('M300 176 Q390 200 410 280 Q430 360 412 430 L398 440 Q420 330 300 176 Z', '#1f1916') +
    flat('M140 250 Q170 200 220 186 Q176 226 160 276 Z', '#6c5a50') + ell(196, 196, 14, 9, '#9c8676', { stroke: false, rot: -30 });
  const face = ell(210, 290, 30, 36, '#f2c94c') + circ(216, 296, 14, INK, false) + circ(210, 288, 5, P.white, false) +
    ell(312, 282, 36, 42, '#f2c94c') + circ(318, 290, 17, INK, false) + circ(310, 280, 6, P.white, false) +
    shape('M222 368 Q262 402 306 366 Q294 392 262 396 Q232 394 222 368 Z', '#5a2a20', { 'stroke-width': 5 });
  const bubbles = circ(360, 160, 18, TAR) + circ(354, 154, 5, '#6c5a50', false) + circ(400, 120, 11, TAR) + circ(120, 190, 12, TAR);
  const drips = shape('M130 460 Q124 490 136 500 Q148 490 142 460 Z', TAR) + shape('M300 470 Q294 500 306 508 Q318 500 312 470 Z', TAR);
  return body + drips + face + bubbles + spark(440, 220, 10) + spark(80, 330, 9);
}

export function bellows_warden() {
  const IRON = '#5f5a57';
  const shoulders = shape('M80 300 Q90 210 170 196 L342 196 Q422 210 432 300 L440 512 L72 512 Z', '#6c4a34') +
    flat('M330 200 Q422 214 432 300 L440 512 L360 512 Z', '#553826');
  const bellows = shape('M170 330 L342 330 L370 470 L142 470 Z', P.leather) +
    [356, 384, 412, 440].map((y) => line(`M${150 + (y - 330) * 0.12} ${y} L${362 - (y - 330) * 0.12} ${y}`, INK, 5)).join('') +
    shape('M160 306 L352 306 L352 334 L160 334 Z', P.brass) + shape('M232 470 L280 470 L272 512 L240 512 Z', P.steel) +
    rivet(180, 320) + rivet(332, 320);
  const arms = tube('M120 280 Q60 380 100 470', '#6c4a34', 64) + tube('M392 280 Q452 380 412 470', '#6c4a34', 64) +
    circ(104, 470, 36, IRON) + circ(408, 470, 36, IRON);
  const helm = shape('M168 220 Q160 96 256 82 Q352 96 344 220 Q300 248 256 250 Q212 248 168 220 Z', IRON) +
    flat('M292 92 Q352 110 344 220 Q320 236 296 244 Q320 160 292 92 Z', '#4a4542') +
    flat('M184 150 Q196 112 228 100 Q204 132 200 170 Z', '#8a8480') +
    shape('M196 150 L316 150 L310 216 L202 216 Z', '#231c19') +
    line('M222 156 L222 212 M246 156 L246 214 M270 156 L270 214 M294 156 L294 212', IRON, 7) +
    glowEye(222, 180, 9) + glowEye(290, 180, 9) +
    rivet(186, 230) + rivet(326, 230) + rivet(256, 92);
  const chimneys = tube('M150 200 L130 120', IRON, 26) + tube('M362 200 L382 120', IRON, 26) +
    puff(124, 92, 22, '#cfc8bd', '#aaa296') + puff(388, 92, 22, '#cfc8bd', '#aaa296');
  return shoulders + chimneys + arms + bellows + helm + spark(60, 200, 10) + spark(456, 220, 10);
}

export function slag_golem() {
  const ROCK = '#5a504b';
  const ROCK_D = '#433b37';
  const ROCK_L = '#7d716a';
  const body = shape('M120 230 L200 180 L312 180 L392 230 L410 400 L356 470 L156 470 L102 400 Z', ROCK) +
    flat('M320 186 L392 230 L410 400 L356 470 L320 470 Z', ROCK_D) +
    flat('M140 240 L200 200 L214 214 L156 256 Z', ROCK_L) +
    crack('M190 260 L230 300 L214 350 L250 400', 10) + crack('M330 250 L300 300 L322 340', 9) + crack('M160 380 L196 410', 8);
  const fists = shape('M40 330 L100 300 L136 340 L130 420 L70 440 L30 400 Z', ROCK) + crack('M60 360 L96 380', 7) +
    shape('M472 330 L412 300 L376 340 L382 420 L442 440 L482 400 Z', ROCK) + crack('M452 360 L416 380', 7) +
    flat('M412 300 L472 330 L482 400 L442 440 L432 340 Z', ROCK_D);
  const head = shape('M196 186 L204 108 L256 88 L308 108 L316 186 Z', ROCK_L) + flat('M270 96 L308 108 L316 186 L282 186 Z', ROCK) +
    shape('M212 132 L300 132 L294 160 L218 160 Z', '#221a17') + glowEye(236, 146, 11) + glowEye(276, 146, 11) +
    crack('M256 96 L250 124', 6);
  const legs = shape('M160 460 L234 460 L228 512 L150 512 Z', ROCK_D) + shape('M278 460 L352 460 L362 512 L284 512 Z', ROCK_D);
  const drips = shape('M240 470 Q236 500 248 508 Q260 500 256 470 Z', P.ember, { 'stroke-width': 5 });
  return legs + body + drips + fists + head + spark(90, 150, 12) + spark(430, 140, 11) + spark(256, 40, 9);
}

export function furnace_heart() {
  const IRON = '#4e4846';
  const IRON_D = '#3a3534';
  const pipes = tube('M150 200 Q70 150 60 60', '#7d4a3a', 30) + tube('M362 200 Q442 150 452 60', '#7d4a3a', 30) +
    tube('M130 330 Q50 360 30 460', '#7d4a3a', 26) + tube('M382 330 Q462 360 482 460', '#7d4a3a', 26) +
    puff(60, 46, 22, '#cfc8bd', '#aaa296') + puff(452, 46, 22, '#cfc8bd', '#aaa296');
  const chains = [[118, 420], [394, 420]].map(([x, y]) =>
    [0, 1, 2].map((i) => ell(x + (x < 256 ? -i * 22 : i * 22), y + i * 26, 14, 9, P.steel, { rot: 40 })).join('')).join('');
  const heart = shape('M256 470 Q120 400 104 290 Q92 180 180 150 Q232 136 256 186 Q280 136 332 150 Q420 180 408 290 Q392 400 256 470 Z', IRON) +
    flat('M300 150 Q420 180 408 290 Q392 400 256 470 Q350 380 360 280 Q366 190 300 150 Z', IRON_D) +
    flat('M128 260 Q136 196 186 172 Q150 214 148 270 Z', '#6f6866') +
    [[150, 250], [362, 250], [180, 360], [332, 360], [256, 430]].map(([x, y]) => rivet(x, y, 7)).join('');
  const mouth = shape('M180 300 Q256 270 332 300 L322 392 Q256 420 190 392 Z', '#2a1612') +
    shape('M200 390 Q210 330 236 360 Q240 300 256 330 Q272 290 280 360 Q300 330 312 390 Q256 410 200 390 Z', P.ember, { 'stroke-width': 4 }) +
    flat('M226 388 Q240 350 256 362 Q270 346 286 388 Q256 398 226 388 Z', P.emberCore) +
    [214, 238, 262, 286, 310].map((x) => line(`M${x} 296 L${x - 2} 398`, IRON, 7)).join('');
  const eyes = shape('M170 232 L226 246 L220 268 L172 256 Z', '#2a1612') + shape('M342 232 L286 246 L292 268 L340 256 Z', '#2a1612') +
    line('M182 252 L214 258', P.emberLight, 8) + line('M330 252 L298 258', P.emberLight, 8);
  const crown = [[200, 150], [256, 128], [312, 150]].map(([x, y]) => shape(`M${x - 18} ${y + 30} L${x} ${y - 20} L${x + 18} ${y + 30} Z`, P.brass)).join('');
  return pipes + chains + crown + heart + mouth + eyes + spark(256, 70, 13) + spark(140, 100, 10) + spark(372, 100, 10) + spark(256, 500 - 12, 8);
}

export const ENEMIES = { cinder_grub, ash_cantor, shell_mite, tar_blob, bellows_warden, slag_golem, furnace_heart, ...STAIR_ENEMIES };
