/** Card illustrations shared by card type, 512 x 512, opaque. The game tints them with the character colour. */
import { INK, P, shape, flat, circ, line, tube, g, rivet, spark } from './kit.mjs';

export const CARD_SIZE = { w: 512, h: 512 };

/** Flat stair backdrop shared by all three card types. */
function stairs(base, step, edge) {
  let body = `<rect width="512" height="512" fill="${base}"/>`;
  for (let i = 5; i >= 0; i--) {
    const x = 512 - (i + 1) * 92;
    const y = 300 + i * -34;
    body += `<path d="M${x} ${y} L512 ${y} L512 512 L${x} 512 Z" fill="${i % 2 ? step : edge}"/>` + line(`M${x} ${y} L512 ${y}`, INK, 5);
  }
  return body;
}

export function attack() {
  const blade = g('rotate(-38 256 280)',
    shape('M240 60 L272 60 L276 380 L236 380 Z', '#d8dcdc') + flat('M256 64 L272 60 L276 380 L256 380 Z', '#aab1b3') +
    shape('M240 60 L256 20 L272 60 Z', '#d8dcdc') +
    shape('M196 380 L316 380 L316 404 L196 404 Z', P.brass) + tube('M256 404 L256 470', P.leather, 26) + circ(256, 482, 16, P.brass));
  const slash = shape('M60 420 Q200 330 470 150 Q260 360 90 450 Z', P.white) + flat('M110 420 Q240 340 430 190 Q250 350 120 432 Z', '#f3e3c2');
  return stairs('#4a3a34', '#5e4b43', '#6f5a50') + slash + blade + spark(400, 80, 20) + spark(440, 300, 14) + spark(80, 300, 12);
}

export function skill() {
  const rays = [0, 45, 90, 135, 180, 225, 270, 315].map((a) =>
    g(`rotate(${a} 256 270)`, shape('M244 70 L268 70 L262 130 L250 130 Z', '#f3e3c2'))).join('');
  const shield = shape('M256 120 Q330 150 380 150 Q384 330 256 420 Q128 330 132 150 Q182 150 256 120 Z', '#8c8f92') +
    flat('M256 124 Q330 152 378 152 Q382 328 256 416 Z', '#6e7174') +
    shape('M256 170 Q306 188 336 190 Q336 310 256 370 Q176 310 176 190 Q206 188 256 170 Z', '#b9bcbd') +
    shape('M256 214 L290 270 L256 326 L222 270 Z', P.emberLight) + rivet(256, 150, 7) + rivet(156, 170, 6) + rivet(356, 170, 6);
  return stairs('#3c4448', '#4b5559', '#5a6569') + rays + shield + spark(90, 380, 14) + spark(430, 400, 12);
}

export function power() {
  const teeth = Array.from({ length: 12 }, (_, i) =>
    g(`rotate(${i * 30} 256 280)`, shape('M238 104 L274 104 L280 140 L232 140 Z', '#8a7b6e'))).join('');
  const gear = teeth + circ(256, 280, 140, '#8a7b6e') + circ(256, 280, 100, '#3a2c26');
  const flame = shape('M256 390 Q170 380 178 300 Q186 240 236 200 Q228 250 256 262 Q250 200 290 150 Q300 220 330 250 Q352 290 336 340 Q318 388 256 390 Z', P.ember) +
    shape('M256 376 Q210 370 214 324 Q220 290 246 270 Q244 304 262 312 Q266 280 286 256 Q308 300 304 330 Q298 372 256 376 Z', P.emberLight) +
    flat('M256 366 Q234 360 236 336 Q240 316 256 306 Q272 322 276 340 Q276 362 256 366 Z', P.emberCore);
  return stairs('#463542', '#574353', '#665060') + gear + flame + spark(90, 90 + 300, 14) + spark(420, 90, 16) + spark(440, 420, 12);
}

export const CARDS = { attack, skill, power };
