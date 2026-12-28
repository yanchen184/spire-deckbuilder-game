/**
 * 長階地圖。整座長階分三段，每段 FLOORS_PER_ACT 層：第 1 層戰鬥、第 4 層有精英、
 * 第 3 與 5 層有商店、倒數第二層歇腳處、最後一層首領。節點 { id, floor, lane, type, next }。
 */
export const ACTS = 3;
export const FLOORS_PER_ACT = 7;
export const TOTAL_FLOORS = ACTS * FLOORS_PER_ACT;
export const LANES = 4;
export const NODE_TYPES = ['combat', 'elite', 'rest', 'event', 'shop', 'boss'];

const PATHS = 4;
const REST_ROW = FLOORS_PER_ACT - 1;

/** 每一層的節點類型，依序發給洗過的節點；第一種一定出現。 */
const ROW_TYPES = {
  1: ['combat', 'combat', 'combat', 'combat'],
  2: ['event', 'combat', 'combat', 'event'],
  3: ['shop', 'combat', 'event', 'combat'],
  4: ['elite', 'combat', 'event', 'combat'],
  5: ['shop', 'combat', 'event', 'combat'],
  [REST_ROW]: ['rest', 'rest', 'rest', 'rest']
};

const clampLane = (lane) => Math.max(0, Math.min(LANES - 1, lane));

/** 走一條由下往上的路；會和既有路線交叉時改走直線。 */
const walk = (rng, edges, start) => {
  let lane = start;
  const path = [lane];
  for (let row = 1; row < REST_ROW; row += 1) {
    const wanted = clampLane(lane + rng.int(-1, 1));
    const crosses = edges[row].some(([from, to]) => (from < lane && to > wanted) || (from > lane && to < wanted));
    const next = crosses ? lane : wanted;
    edges[row].push([lane, next]);
    path.push(next);
    lane = next;
  }
  return path;
};

const layOut = (rng, act) => {
  const edges = Object.fromEntries(Array.from({ length: REST_ROW }, (_, i) => [i + 1, []]));
  const starts = rng.shuffle(Array.from({ length: LANES }, (_, i) => i));
  const paths = Array.from({ length: PATHS }, (_, i) => walk(rng, edges, starts[i % 3]));
  const base = (act - 1) * FLOORS_PER_ACT;
  const bossId = `${act}-${FLOORS_PER_ACT}-0`;
  const rows = [];
  for (let row = 1; row <= REST_ROW; row += 1) {
    const lanes = [...new Set(paths.map((path) => path[row - 1]))].sort((a, b) => a - b);
    const types = ROW_TYPES[row].slice(0, lanes.length);
    const dealt = rng.shuffle(types);
    rows.push(lanes.map((lane, i) => ({
      id: `${act}-${row}-${lane}`,
      floor: base + row,
      lane,
      type: dealt[i],
      next: row === REST_ROW
        ? [bossId]
        : [...new Set(edges[row].filter(([from]) => from === lane).map(([, to]) => to))].sort((a, b) => a - b).map((to) => `${act}-${row + 1}-${to}`)
    })));
  }
  rows.push([{ id: bossId, floor: base + FLOORS_PER_ACT, lane: (LANES - 1) / 2, type: 'boss', next: [] }]);
  return rows;
};

const reaches = (nodes, node, type) => node.type === type || node.next.some((id) => reaches(nodes, nodes[id], type));

/** 每個起點都走得到商店，而且第 2～5 層都有兩個以上的節點可選。 */
const isGood = (rows) => {
  const nodes = Object.fromEntries(rows.flat().map((node) => [node.id, node]));
  return rows.slice(1, 5).every((row) => row.length >= 2) && rows[0].length >= 2 && rows[0].every((node) => reaches(nodes, node, 'shop'));
};

const MAX_TRIES = 200;

export const createAct = (rng, act) => {
  let rows = layOut(rng, act);
  for (let i = 0; i < MAX_TRIES && !isGood(rows); i += 1) rows = layOut(rng, act);
  return { act, rows };
};

export const actOfFloor = (floor) => Math.max(1, Math.min(ACTS, Math.ceil(floor / FLOORS_PER_ACT)));

export const findNode = (map, id) => map?.rows.flat().find((node) => node.id === id) ?? null;

/** 目前可以踏上的節點：剛進這一段時是最底層，否則是目前節點連出去的下一層。 */
export const reachableNodes = (map, nodeId) => {
  if (!map) return [];
  const current = findNode(map, nodeId);
  if (!current) return map.rows[0].map((node) => node.id);
  return current.next;
};
