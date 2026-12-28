/** Enemies met on the second and third flights, 512 x 512, transparent, facing left toward the player. */
import { INK, P, shape, flat, circ, ell, line, tube, g, rivet, crack, spark, puff } from './kit.mjs';

const eye = (x, y, r, fill = P.emberLight) => circ(x, y, r, INK, false) + circ(x, y, r * 0.62, fill, false) + circ(x - r * 0.2, y - r * 0.2, r * 0.22, P.white, false);

function coal_bat() {
  const FUR = '#4a4048';
  const FUR_D = '#362e35';
  const wing = shape('M214 250 Q150 120 28 110 Q62 160 50 214 Q88 206 104 262 Q140 246 162 306 Q190 292 214 320 Z', '#6b4a58') +
    flat('M214 250 Q150 120 28 110 Q120 150 178 250 L214 320 Z', '#7f5a6a') + line('M36 116 Q150 150 210 280 M104 258 L122 180 M162 302 L168 218', INK, 5);
  const body = ell(256, 290, 74, 88, FUR) + flat('M272 206 Q330 230 328 300 Q320 364 268 376 Q306 300 272 206 Z', FUR_D) +
    ell(248, 322, 38, 44, '#77666c', { stroke: false }) + crack('M236 312 L252 330 L242 350', 7);
  const ears = shape('M206 212 L186 122 L246 176 Z', FUR) + shape('M306 212 L326 122 L266 176 Z', FUR) + flat('M210 196 L200 146 L234 178 Z', '#8d6473') + flat('M302 196 L312 146 L278 178 Z', '#8d6473');
  const head = ell(256, 220, 62, 52, FUR) + eye(230, 214, 19) + eye(280, 214, 19) + shape('M236 246 Q256 262 276 246 Q270 272 256 272 Q242 272 236 246 Z', '#2a1612', { 'stroke-width': 4 }) +
    flat('M242 250 L250 252 L246 266 Z', P.white) + flat('M270 250 L262 252 L266 266 Z', P.white);
  const feet = tube('M232 372 L226 400', FUR_D, 9) + tube('M280 372 L286 400', FUR_D, 9);
  return wing + g('translate(512 0) scale(-1 1)', wing) + feet + body + ears + head + puff(110, 370, 15, '#6d6468', '#544c50') + puff(412, 384, 13, '#6d6468', '#544c50') + spark(80, 330, 9) + spark(440, 90, 10);
}

function rust_hound() {
  const RUST = '#a2563a';
  const RUST_D = '#7c3f2a';
  const leg = (x, y, front) => shape(`M${x} ${y} L${x + 46} ${y} L${x + 38} 420 L${x + 44} 456 L${x - 16} 456 Q${x - 14} 436 ${x + 6} 424 Z`, front ? RUST : RUST_D);
  const tail = tube('M424 260 Q480 236 474 172', '#6f6660', 13) + [[446, 246], [468, 214], [474, 180]].map(([x, y]) => circ(x, y, 9, P.steelLight, true, { 'stroke-width': 4 })).join('');
  const body = shape('M150 224 Q250 180 380 206 Q444 226 438 300 Q430 346 380 342 L300 318 L200 356 Q142 330 150 224 Z', RUST) +
    flat('M380 206 Q444 226 438 300 Q430 346 380 342 L340 330 Q412 290 360 204 Z', RUST_D) +
    shape('M226 196 L330 194 L344 276 L236 292 Z', P.steel) + flat('M296 195 L330 194 L344 276 L304 282 Z', P.steelShade) +
    [[246, 214], [312, 212], [252, 272], [326, 262]].map(([x, y]) => rivet(x, y)).join('');
  const neck = [[196, 206], [222, 188], [172, 232]].map(([x, y]) => shape(`M${x - 18} ${y + 12} L${x - 2} ${y - 44} L${x + 22} ${y + 6} Z`, P.steelLight)).join('');
  const head = shape('M60 236 Q76 180 140 168 L204 190 Q222 250 186 296 L120 302 L54 276 Z', RUST) + flat('M150 172 L204 190 Q222 250 186 296 L150 300 Q196 236 150 172 Z', RUST_D) +
    shape('M136 172 L148 104 L190 182 Z', RUST_D) + shape('M54 276 L120 302 L186 296 Q176 340 128 344 L72 324 Z', P.steelShade) +
    [[74, 284], [96, 292], [118, 300], [140, 300]].map(([x, y]) => shape(`M${x - 9} ${y - 2} L${x + 9} ${y} L${x} ${y + 24} Z`, P.white, { 'stroke-width': 4 })).join('') +
    eye(126, 226, 18, '#ffcf5a') + line('M100 204 L146 212', INK, 8) + circ(66, 240, 9, INK, false) + rivet(178, 270);
  return tail + leg(208, 316, false) + leg(380, 310, false) + body + leg(156, 320, true) + leg(334, 312, true) + neck + head + spark(36, 180, 10) + spark(400, 150, 9);
}

function lantern_wisp() {
  const GLASS = '#f7c25c';
  const ring = tube('M216 104 Q256 40 296 104', P.brass, 12);
  const cap = shape('M176 132 Q256 60 336 132 L352 160 L160 160 Z', P.brass) + flat('M280 88 Q316 108 336 132 L352 160 L296 160 Z', P.brassShade);
  const glass = shape('M178 160 L334 160 L346 318 L166 318 Z', GLASS) + flat('M192 168 L214 168 L206 310 L182 310 Z', '#fde6a4') +
    shape('M256 306 Q196 296 204 240 Q212 206 244 176 Q246 212 268 216 Q314 250 300 284 Q288 304 256 306 Z', P.ember) +
    flat('M256 300 Q222 290 226 254 Q236 230 250 218 Q256 240 276 246 Q292 280 256 300 Z', P.emberCore) +
    eye(236, 262, 14, '#7a2f16') + eye(276, 262, 14, '#7a2f16') + line('M246 284 Q256 292 266 284', INK, 5) +
    line('M178 160 L166 318 M334 160 L346 318', INK, 9);
  const base = shape('M150 318 L362 318 L344 352 L168 352 Z', P.brass) + flat('M300 322 L356 322 L342 348 L300 348 Z', P.brassShade) + [186, 256, 326].map((x) => rivet(x, 335)).join('');
  const tail = shape('M214 352 Q204 410 236 430 Q220 456 256 486 Q290 452 272 424 Q306 404 298 352 Z', '#5a7f9c') + flat('M262 352 Q276 400 250 426 Q262 450 256 486 Q290 452 272 424 Q306 404 298 352 Z', '#446580');
  const rays = [[92, 220, 'M124 230 L84 222'], [0, 0, 'M128 280 L92 290'], [0, 0, 'M388 230 L428 222'], [0, 0, 'M384 280 L420 290']].map(([, , d]) => line(d, INK, 15) + line(d, P.emberLight, 7)).join('');
  return tail + rays + ring + cap + glass + base + spark(110, 140, 11) + spark(404, 150, 11);
}

function kiln_knight() {
  const CLAY = '#b5714c';
  const CLAY_D = '#8d5235';
  const CLAY_L = '#d39a72';
  const legs = shape('M186 380 L246 380 L244 470 L176 470 Z', CLAY_D) + shape('M280 380 L340 380 L350 470 L282 470 Z', CLAY_D);
  const torso = shape('M160 196 Q256 160 358 196 L368 392 Q262 420 152 392 Z', CLAY) + flat('M310 182 Q340 188 358 196 L368 392 Q330 402 306 404 Z', CLAY_D) + flat('M182 206 L204 200 L200 376 L176 372 Z', CLAY_L) +
    crack('M286 226 L266 262 L292 292 L272 330', 8) + line('M156 340 Q256 366 364 340', INK, 6);
  const head = shape('M196 186 Q188 84 256 70 Q326 84 318 186 Q256 206 196 186 Z', CLAY) + flat('M286 78 Q326 100 318 186 L294 192 Q312 130 286 78 Z', CLAY_D) +
    shape('M204 130 L290 130 L286 160 L208 160 Z', '#2a1612') + line('M218 145 L240 145 M256 145 L276 145', P.emberLight, 8) +
    shape('M236 72 L276 72 L270 40 L242 40 Z', CLAY_D) + puff(256, 24, 14);
  const blade = tube('M388 330 L404 168', P.leather, 14) + shape('M372 170 L436 176 L452 44 Q414 20 384 40 Z', P.steelLight) + flat('M414 174 L436 176 L452 44 Q432 30 416 30 Z', P.steel);
  const armR = tube('M356 224 Q402 270 390 326', CLAY, 42) + circ(390, 334, 25, CLAY_D);
  const shield = shape('M48 196 Q118 170 190 196 L188 352 Q176 420 118 446 Q58 418 50 352 Z', '#7f8f94') + flat('M130 182 Q164 184 190 196 L188 352 Q176 420 118 446 Q150 330 130 182 Z', '#64747a') +
    shape('M84 260 L118 214 L154 260 L118 366 Z', P.brass) + [[70, 214], [168, 214], [72, 350], [166, 350]].map(([x, y]) => rivet(x, y, 6)).join('');
  return legs + blade + torso + armR + head + ell(170, 208, 40, 30, CLAY_L) + ell(348, 208, 40, 30, CLAY_L) + shield + spark(60, 120, 11) + spark(470, 300, 9);
}

function flue_keeper() {
  const COAT = '#4b5a63';
  const COAT_D = '#36434b';
  const pipes = [[132, 190, 60], [380, 190, 60]].map(([x, y, top]) => tube(`M${x} ${y + 60} L${x} ${top + 30}`, '#8a5a44', 44) + shape(`M${x - 38} ${top + 6} L${x + 38} ${top + 6} L${x + 32} ${top + 36} L${x - 32} ${top + 36} Z`, '#a96f54') + puff(x + 4, top - 24, 26, '#8f8a88', '#6e6968')).join('');
  const body = shape('M120 214 Q256 164 392 214 Q436 340 428 508 L84 508 Q76 340 120 214 Z', COAT) + flat('M330 192 Q364 198 392 214 Q436 340 428 508 L346 508 Q372 330 330 192 Z', COAT_D) +
    shape('M190 300 L322 300 L332 420 L180 420 Z', '#2a1612') + shape('M196 410 Q204 340 232 370 Q240 316 260 350 Q280 306 290 372 Q306 350 316 410 Z', P.ember, { 'stroke-width': 4 }) + flat('M224 408 Q236 372 256 382 Q272 366 288 408 Z', P.emberCore) +
    [206, 238, 272, 304].map((x) => line(`M${x} 300 L${x} 420`, P.steelShade, 9)).join('') + [[178, 286], [334, 286], [170, 434], [342, 434]].map(([x, y]) => rivet(x, y, 7)).join('');
  const head = shape('M186 200 L176 116 Q256 84 336 116 L326 200 Q256 224 186 200 Z', '#6d5a50') + flat('M300 100 L336 116 L326 200 L298 208 Z', '#544339') +
    shape('M150 122 Q256 78 362 122 L352 140 Q256 104 160 140 Z', COAT_D) + shape('M196 96 L214 40 L298 40 L316 96 Q256 80 196 96 Z', COAT_D) + line('M206 74 Q256 60 306 74', P.brass, 9) +
    eye(226, 152, 16) + eye(284, 152, 16) + line('M204 130 L246 138 M308 130 L266 138', INK, 9) +
    shape('M206 176 Q256 160 306 176 Q316 226 256 236 Q196 226 206 176 Z', '#c9c2b6') + line('M232 184 L228 222 M256 180 L256 228 M280 184 L284 222', '#9d9588', 5);
  const armL = tube('M126 240 Q56 300 68 380', COAT, 58) + circ(70, 396, 36, P.steelShade);
  const key = tube('M74 400 L52 250', P.steelLight, 16) + circ(48, 220, 32, 'none') + circ(48, 220, 32, 'none', true, { stroke: P.steelLight, 'stroke-width': 12 }) + shape('M56 292 L94 284 L98 304 L60 312 Z', P.steelLight);
  const armR = tube('M388 240 Q456 300 446 380', COAT_D, 58) + circ(444, 396, 36, P.steelShade);
  return pipes + body + armR + armL + key + ell(70, 398, 34, 28, P.steelShade) + head + spark(256, 14, 10) + spark(476, 180, 10);
}

function bell_colossus() {
  const BRONZE = '#a5793a';
  const BRONZE_D = '#7b5626';
  const BRONZE_L = '#d3a75c';
  const legs = shape('M150 420 L222 420 L230 508 L134 508 Z', P.steelShade) + shape('M290 420 L362 420 L378 508 L282 508 Z', P.steelShade);
  const yoke = shape('M176 70 L336 70 L352 106 L160 106 Z', P.leather) + tube('M212 70 Q256 10 300 70', P.steel, 14);
  const bell = shape('M182 106 Q256 84 330 106 Q356 160 368 270 Q380 352 432 410 L80 410 Q132 352 144 270 Q156 160 182 106 Z', BRONZE) +
    flat('M300 98 Q318 100 330 106 Q356 160 368 270 Q380 352 432 410 L330 410 Q326 220 300 98 Z', BRONZE_D) + flat('M196 116 L218 110 Q196 230 172 350 L144 352 Q172 250 196 116 Z', BRONZE_L) +
    shape('M66 404 L446 404 L458 442 L54 442 Z', BRONZE_L) + flat('M340 408 L442 408 L452 438 L340 438 Z', BRONZE) + line('M158 236 Q256 256 356 236 M150 262 Q256 284 362 262', INK, 6);
  const face = shape('M186 168 L246 182 L240 208 L190 196 Z', '#2a1612') + shape('M326 168 L266 182 L272 208 L322 196 Z', '#2a1612') + line('M200 184 L230 192 M312 184 L282 192', P.emberLight, 9) +
    shape('M196 306 Q256 286 316 306 L324 372 Q256 392 188 372 Z', '#2a1612') + line('M256 300 L256 344', P.steelLight, 12) + circ(256, 356, 22, P.steelLight) + crack('M330 292 L346 322 L334 348', 8);
  const arm = (s) => tube(s < 0 ? 'M150 250 Q60 260 52 350' : 'M362 250 Q452 260 460 350', '#6f6660', 30) + shape(s < 0 ? 'M12 340 L92 340 L98 408 L6 408 Z' : 'M420 340 L500 340 L506 408 L414 408 Z', P.steel) + flat(s < 0 ? 'M62 344 L90 344 L94 404 L66 404 Z' : 'M470 344 L498 344 L502 404 L474 404 Z', P.steelShade);
  const waves = ['M40 150 Q14 190 40 230', 'M472 150 Q498 190 472 230'].map((d) => line(d, INK, 13) + line(d, P.brassLight, 6)).join('');
  return legs + yoke + arm(1) + bell + face + arm(-1) + waves + spark(110, 80, 12) + spark(410, 70, 11);
}

export const STAIR_ENEMIES = { coal_bat, rust_hound, lantern_wisp, kiln_knight, flue_keeper, bell_colossus };
