/**
 * Combat backdrop "the long stair", 1920 x 1080, opaque. Dark and low in contrast so cards and
 * numbers stay readable on top; the stair runs up the centre so a portrait crop still shows it.
 */
import { INK, shape, flat, circ, line, spark } from './kit.mjs';

export const BACKDROP_SIZE = { w: 1920, h: 1080 };

const C = {
  void: '#1b1518',
  wall: '#251d1f',
  wallShade: '#1f181a',
  stone: '#2f2624',
  stoneShade: '#282020',
  tread: '#3a2f2b',
  riser: '#2b2220',
  glow: '#ff9a3c',
  flame: '#c9742e',
  flameCore: '#e0a050',
};

const CX = 960;
const FOOT = 1080;
const TOP = 372;
const STEPS = 16;

/** Step i: its front edge y and half width; perspective shrinks both toward the top. */
function stepAt(i) {
  const t = i / STEPS;
  const ease = 1 - (1 - t) ** 1.8;
  return { y: FOOT - (FOOT - TOP) * ease, half: 640 - (640 - 118) * ease };
}

function stair() {
  let body = '';
  for (let i = STEPS - 1; i >= 0; i--) {
    const a = stepAt(i);
    const b = stepAt(i + 1);
    const riserTop = a.y - (a.y - b.y) * 0.42;
    body += shape(`M${CX - b.half} ${b.y} L${CX + b.half} ${b.y} L${CX + a.half} ${riserTop} L${CX - a.half} ${riserTop} Z`, C.tread, { 'stroke-width': 4 });
    body += shape(`M${CX - a.half} ${riserTop} L${CX + a.half} ${riserTop} L${CX + a.half} ${a.y} L${CX - a.half} ${a.y} Z`, C.riser, { 'stroke-width': 4 });
    body += flat(`M${CX + a.half * 0.55} ${riserTop + 2} L${CX + a.half - 2} ${riserTop + 2} L${CX + a.half - 2} ${a.y - 2} L${CX + a.half * 0.55} ${a.y - 2} Z`, C.stoneShade, 0.8);
  }
  const top = stepAt(STEPS);
  return body + shape(`M${CX - top.half} ${top.y} L${CX + top.half} ${top.y} L${CX + top.half} ${top.y - 6} L${CX - top.half} ${top.y - 6} Z`, C.tread, { 'stroke-width': 4 });
}

/** Ember-lit archway the stair climbs toward. */
function gate() {
  const y = stepAt(STEPS).y;
  const glow = [260, 190, 130].map((r, i) => circ(CX, y - 120, r, C.glow, false, { opacity: 0.035 + i * 0.02 })).join('');
  const arch = shape(`M${CX - 150} ${y} L${CX - 150} ${y - 170} Q${CX - 150} ${y - 300} ${CX} ${y - 310} Q${CX + 150} ${y - 300} ${CX + 150} ${y - 170} L${CX + 150} ${y} Z`, C.stone, { 'stroke-width': 6 });
  const opening = shape(`M${CX - 96} ${y} L${CX - 96} ${y - 150} Q${CX - 96} ${y - 240} ${CX} ${y - 248} Q${CX + 96} ${y - 240} ${CX + 96} ${y - 150} L${CX + 96} ${y} Z`, '#4a2f22', { 'stroke-width': 5 });
  const light = flat(`M${CX - 70} ${y} L${CX - 70} ${y - 140} Q${CX - 70} ${y - 210} ${CX} ${y - 216} Q${CX + 70} ${y - 210} ${CX + 70} ${y - 140} L${CX + 70} ${y} Z`, '#6b3f24');
  return glow + arch + opening + light;
}

/** Stone pillar with a brazier; mirrored for the right side. */
function pillar(x, baseY, w, h, flip = false) {
  const s = flip ? -1 : 1;
  const top = baseY - h;
  const body = shape(`M${x - w / 2} ${baseY} L${x - w / 2} ${top} L${x + w / 2} ${top} L${x + w / 2} ${baseY} Z`, C.stone, { 'stroke-width': 6 }) +
    flat(`M${x + (s * w) / 6} ${top + 4} L${x + (s * w) / 2 - s * 4} ${top + 4} L${x + (s * w) / 2 - s * 4} ${baseY - 4} L${x + (s * w) / 6} ${baseY - 4} Z`, C.stoneShade) +
    shape(`M${x - w / 2 - 16} ${top} L${x + w / 2 + 16} ${top} L${x + w / 2 + 16} ${top - 26} L${x - w / 2 - 16} ${top - 26} Z`, C.stone, { 'stroke-width': 6 });
  const joints = Array.from({ length: Math.floor(h / 90) }, (_, i) => line(`M${x - w / 2} ${baseY - (i + 1) * 90} L${x + w / 2} ${baseY - (i + 1) * 90}`, INK, 3)).join('');
  const bowlY = top - 26;
  const bowl = shape(`M${x - 44} ${bowlY} L${x + 44} ${bowlY} L${x + 28} ${bowlY + 22} L${x - 28} ${bowlY + 22} Z`, '#3d302a', { 'stroke-width': 5 });
  const flame = shape(`M${x} ${bowlY - 70} Q${x + 34} ${bowlY - 30} ${x + 30} ${bowlY} L${x - 30} ${bowlY} Q${x - 34} ${bowlY - 34} ${x} ${bowlY - 70} Z`, C.flame, { 'stroke-width': 5 }) +
    flat(`M${x} ${bowlY - 38} Q${x + 16} ${bowlY - 18} ${x + 14} ${bowlY - 2} L${x - 14} ${bowlY - 2} Q${x - 16} ${bowlY - 20} ${x} ${bowlY - 38} Z`, C.flameCore);
  const halo = circ(x, bowlY - 30, 120, C.glow, false, { opacity: 0.05 });
  return halo + body + joints + bowl + flame;
}

/** Far wall: tall blind arches in the dark. */
function farWall() {
  let body = `<rect width="1920" height="1080" fill="${C.void}"/>` +
    flat('M0 0 L1920 0 L1920 820 L0 820 Z', C.wall);
  for (const x of [120, 400, 1520, 1800]) {
    body += shape(`M${x - 90} 820 L${x - 90} 300 Q${x - 90} 170 ${x} 160 Q${x + 90} 170 ${x + 90} 300 L${x + 90} 820 Z`, C.wallShade, { 'stroke-width': 5 });
  }
  return body + flat('M0 820 L1920 820 L1920 1080 L0 1080 Z', C.wallShade);
}

export function stair_backdrop() {
  const sparks = [[300, 520, 9], [520, 330, 7], [1380, 420, 8], [1640, 600, 7], [760, 230, 6], [1180, 200, 6], [880, 640, 5], [1060, 560, 5]]
    .map(([x, y, s]) => spark(x, y, s, C.flameCore)).join('');
  return farWall() + gate() + stair() +
    pillar(250, 1080, 150, 620) + pillar(1670, 1080, 150, 620, true) +
    pillar(610, 900, 92, 380) + pillar(1310, 900, 92, 380, true) +
    `<g opacity="0.6">${sparks}</g>`;
}

export const BACKDROPS = { stair: stair_backdrop };
