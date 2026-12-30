import { shuffled } from "#shared/engine/shuffle";

// Edges are clockwise from north. The path enters at the left of the first tile.
export const routes = [
  [0, 1, 4, 3, 6, 7, 8, 5, 2],
  [0, 3, 6, 7, 4, 1, 2, 5, 8],
  [0, 1, 2, 5, 4, 3, 6, 7, 8],
  [6, 3, 0, 1, 4, 7, 8, 5, 2],
  [6, 7, 4, 3, 0, 1, 2, 5, 8],
  [6, 7, 8, 5, 4, 3, 0, 1, 2],
];
export type Tile = [number, number];

function direction(delta: number) {
  return [-3, 1, 3, -1].indexOf(delta);
}
export function rotate([a, b]: Tile): Tile {
  return [(a + 1) % 4, (b + 1) % 4];
}
export function newMap(random = Math.random) {
  const route = shuffled(routes, random)[0]!;
  const tiles: Tile[] = [];
  const solution: Tile[] = [];
  const wrong = new Set(shuffled(route, random).slice(0, 4));
  route.forEach((n, i) => {
    const a = i === 0 ? 3 : direction(route[i - 1]! - n);
    const b = i === 8 ? 1 : direction(route[i + 1]! - n);
    let tile: Tile = [a, b];
    solution[n] = tile;
    if (wrong.has(n)) {
      const turns = Math.abs(a - b) === 2 ? 1 : 1 + Math.floor(random() * 3);
      for (let j = 0; j < turns; j++) tile = rotate(tile);
    }
    tiles[n] = tile;
  });
  return { start: route[0]!, end: route[8]!, tiles, route, solution };
}

// Lighting the first misaligned piece avoids following a detour into a dead end.
export function nextTurn(map: ReturnType<typeof newMap>) {
  return map.route.find((n) => !map.solution[n]!.every((edge) => map.tiles[n]!.includes(edge)));
}

export function follow(map: ReturnType<typeof newMap>) {
  const path = new Set<number>();
  let n = map.start,
    enter = 3;
  while (map.tiles[n] && !path.has(n)) {
    const tile = map.tiles[n]!;
    if (!tile.includes(enter)) break;
    path.add(n);
    const exit = tile[0] === enter ? tile[1] : tile[0];
    if (exit === 1 && n % 3 === 2) return { path, done: n === map.end };
    if (exit === 3 && n % 3 === 0) break;
    n += [-3, 1, 3, -1][exit]!;
    enter = (exit + 2) % 4;
  }
  return { path, done: false };
}
