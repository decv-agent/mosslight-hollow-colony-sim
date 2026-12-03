// Grid pathfinding: A* over tiles, treating water, trees, stone and buildings as blocked.
import { COLS, ROWS } from './config.js';
export function tileIndex(x, y) { return y * COLS + x; }
export function inBounds(x, y) { return x >= 0 && y >= 0 && x < COLS && y < ROWS; }
export function isWalkable(state, x, y, ignoreBuildingId) {
  if (!inBounds(x, y)) return false;
  const t = state.tiles[tileIndex(x, y)];
  if (t.kind === 'water' || t.kind === 'tree' || t.kind === 'stone' || t.kind === 'berry' || t.kind === 'herb') return false;
  if (t.buildingId && t.buildingId !== ignoreBuildingId) {
    const b = state.buildings.find((bb) => bb.id === t.buildingId);
    if (b && b.type !== 'farm' && b.type !== 'greenhouse') return false;
  }
  return true;
}
export function findPath(state, sx, sy, tx, ty, ignoreBuildingId) {
  if (sx === tx && sy === ty) return [];
  const open = [{ x: sx, y: sy, g: 0, f: 0, parent: null }];
  const seen = new Map([[tileIndex(sx, sy), open[0]]]);
  const goalKey = tileIndex(tx, ty);
  let guard = 0;
  while (open.length && guard++ < 4000) {
    open.sort((a, b) => a.f - b.f);
    const cur = open.shift();
    if (tileIndex(cur.x, cur.y) === goalKey) {
      const path = [];
      let n = cur;
      while (n && !(n.x === sx && n.y === sy)) { path.unshift({ x: n.x, y: n.y }); n = n.parent; }
      return path;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!isWalkable(state, nx, ny, ignoreBuildingId) && !(nx === tx && ny === ty && inBounds(nx, ny))) continue;
      const key = tileIndex(nx, ny);
      const g = cur.g + 1;
      if (seen.has(key) && seen.get(key).g <= g) continue;
      const node = { x: nx, y: ny, g, f: g + Math.abs(tx - nx) + Math.abs(ty - ny), parent: cur };
      seen.set(key, node);
      open.push(node);
    }
  }
  return null;
}
export function nearestWalkable(state, tx, ty) {
  if (isWalkable(state, tx, ty)) return { x: tx, y: ty };
  for (let r = 1; r < 6; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (isWalkable(state, tx + dx, ty + dy)) return { x: tx + dx, y: ty + dy };
    }
  }
  return { x: tx, y: ty };
}
export function pathToAdjacent(state, sx, sy, tx, ty) {
  let best = null;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) {
    const gx = tx + dx, gy = ty + dy;
    if (!isWalkable(state, gx, gy)) continue;
    const p = findPath(state, sx, sy, gx, gy);
    if (p && (!best || p.length < best.length)) best = p;
  }
  return best;
}
