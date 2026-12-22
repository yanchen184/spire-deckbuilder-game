/** CrazyGames store covers (1920x1080, 800x1200, 800x800) composed from the hero illustrations. */
import { INK, P, circ, line, g, spark } from './kit.mjs';
import { HEROES, HERO_SIZE } from './heroes.mjs';

const TITLE = 'Emberstair';

function backdrop(w, h) {
  let body = `<rect width="${w}" height="${h}" fill="#2b1c1a"/>`;
  const r = Math.min(w, h) * 0.36;
  body += circ(w / 2, h * 0.42, r + 26, '#4a2a22', false) + circ(w / 2, h * 0.42, r, '#c9642f', true) + circ(w / 2, h * 0.42, r * 0.78, '#e08a42', false);
  const stepW = w / 9;
  for (let i = 0; i < 9; i++) {
    const top = h * 0.62 - Math.abs(i - 4) * -h * 0.03 - i * h * 0.012;
    body += `<path d="M${i * stepW} ${top} L${(i + 1) * stepW} ${top} L${(i + 1) * stepW} ${h} L${i * stepW} ${h} Z" fill="${i % 2 ? '#3a2622' : '#452e28'}"/>` +
      line(`M${i * stepW} ${top} L${(i + 1) * stepW} ${top}`, INK, 6);
  }
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < Math.round((w * h) / 26000); i++) body += spark(rand() * w, rand() * h * 0.9, 6 + rand() * 10);
  return body;
}

/** Hero placed by its feet: centre x, bottom y, scale. */
const hero = (id, cx, bottom, scale) =>
  g(`translate(${cx - (HERO_SIZE.w * scale) / 2} ${bottom - HERO_SIZE.h * scale}) scale(${scale})`, HEROES[id]());

function title(x, y, size) {
  const common = `x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="${size}"`;
  return `<text ${common} fill="none" stroke="${INK}" stroke-width="${size * 0.16}" stroke-linejoin="round">${TITLE}</text>` +
    `<text ${common} fill="${P.emberCore}" stroke="${INK}" stroke-width="${size * 0.04}">${TITLE}</text>`;
}

const plate = (w, y, hgt) => `<rect x="0" y="${y}" width="${w}" height="${hgt}" fill="${INK}" opacity="0.82"/>` + line(`M0 ${y} L${w} ${y}`, P.ember, 6);

export const COVERS = {
  '1920x1080': {
    w: 1920, h: 1080,
    draw: () => backdrop(1920, 1080) +
      hero('ashwalker', 470, 1060, 1.25) + hero('steamwright', 1450, 1060, 1.25) + hero('hearthguard', 960, 1080, 1.38) +
      plate(1920, 860, 220) + title(960, 1020, 170),
  },
  '800x1200': {
    w: 800, h: 1200,
    draw: () => backdrop(800, 1200) + plate(800, 0, 230) + title(400, 165, 130) +
      hero('hearthguard', 400, 1130, 1.05) + hero('ashwalker', 150, 1200, 0.92) + hero('steamwright', 625, 1200, 0.92),
  },
  '800x800': {
    w: 800, h: 800,
    draw: () => backdrop(800, 800) +
      hero('hearthguard', 400, 760, 0.86) + hero('ashwalker', 150, 800, 0.8) + hero('steamwright', 650, 800, 0.8) +
      plate(800, 630, 170) + title(400, 750, 112),
  },
};
