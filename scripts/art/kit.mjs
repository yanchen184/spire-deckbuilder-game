/**
 * Shared drawing kit for the Emberstair line-art style: dark ink outline, flat fills,
 * at most one shade and one highlight per shape, no gradients.
 */
export const INK = '#2a1d18';
export const SW = 7;

export const P = {
  ember: '#ff9a3c',
  emberLight: '#ffd27a',
  emberCore: '#fff3c4',
  steel: '#7d736c',
  steelShade: '#5f5650',
  steelLight: '#a39890',
  leather: '#7a4e32',
  leatherShade: '#5c3a25',
  brass: '#d4a93a',
  brassShade: '#a98228',
  brassLight: '#f3d77c',
  skin: '#e6b48f',
  skinShade: '#c98f6c',
  cloth: '#9a8f80',
  clothShade: '#776d60',
  white: '#fffaf0',
};

const attr = (a) => Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ');

/** Outlined filled path. */
export const shape = (d, fill, extra = {}) =>
  `<path d="${d}" ${attr({ fill, stroke: INK, 'stroke-width': SW, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...extra })}/>`;

/** Unoutlined flat patch (shade or highlight). */
export const flat = (d, fill, opacity = 1) => `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;

export const circ = (x, y, r, fill, stroke = true, extra = {}) =>
  `<circle ${attr({ cx: x, cy: y, r, fill, ...(stroke ? { stroke: INK, 'stroke-width': SW } : {}), ...extra })}/>`;

export const ell = (x, y, rx, ry, fill, { stroke = true, rot = 0, opacity = 1 } = {}) =>
  `<ellipse ${attr({ cx: x, cy: y, rx, ry, fill, opacity, transform: `rotate(${rot} ${x} ${y})`, ...(stroke ? { stroke: INK, 'stroke-width': SW } : {}) })}/>`;

export const line = (d, color, w) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Ink stroke with a coloured stroke on top: an outlined tube (handles, pipes, tails). */
export const tube = (d, color, w) => line(d, INK, w + SW * 2) + line(d, color, w);

export const g = (transform, body) => `<g transform="${transform}">${body}</g>`;

/** Small rivet dot. */
export const rivet = (x, y, r = 5) => circ(x, y, r, P.steelLight, false) + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="3"/>`;

/** Glowing crack: thick ember line with a pale core. */
export const crack = (d, w = 9) => line(d, INK, w + 6) + line(d, P.ember, w) + line(d, P.emberCore, Math.max(2, w * 0.35));

/** Flat ember spark (diamond). */
export const spark = (x, y, s, fill = P.emberLight) =>
  `<path d="M${x} ${y - s} L${x + s * 0.55} ${y} L${x} ${y + s} L${x - s * 0.55} ${y} Z" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

/** Outlined puff cloud built from circles (steam, smoke). */
export function puff(x, y, s, fill = '#e9e4da', shade = '#c9c2b6') {
  const balls = [[0, 0, 1], [-0.9, 0.25, 0.7], [0.9, 0.2, 0.75], [-0.35, -0.55, 0.65], [0.45, -0.5, 0.6]];
  const outline = balls.map(([dx, dy, r]) => `<circle cx="${x + dx * s}" cy="${y + dy * s}" r="${r * s}" fill="${INK}" stroke="${INK}" stroke-width="${SW * 2}"/>`).join('');
  const fills = balls.map(([dx, dy, r]) => `<circle cx="${x + dx * s}" cy="${y + dy * s}" r="${r * s}" fill="${fill}"/>`).join('');
  const shadeBall = `<circle cx="${x + 0.1 * s}" cy="${y + 0.35 * s}" r="${0.62 * s}" fill="${shade}"/>`;
  return outline + fills + shadeBall;
}

export const svg = (w, h, body, bg = null) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}${body}</svg>`;
