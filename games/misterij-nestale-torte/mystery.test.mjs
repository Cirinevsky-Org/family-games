import test from "node:test";
import assert from "node:assert/strict";
import { evidence, matches, newCase } from "./src/case.ts";
import { follow, newMap, nextTurn, rotate, routes } from "./src/map.ts";

function rng(seed) {
  let state = seed;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
test("every possible suspect and evidence set has a unique solution requiring all three clues", () => {
  const random = rng(584);
  const seen = new Set();
  let last;
  for (let turn = 0; turn < 1500; turn++) {
    const game = newCase(last, random);
    assert.notEqual(game.culprit, last?.culprit);
    assert.notEqual(game.code, last?.code);
    seen.add(game.culprit + "-" + game.code);
    assert.deepEqual(game.clues, evidence(game.code));
    assert.deepEqual(
      game.guests.filter((g) => matches(g.items, game.clues)).map((g) => g.id),
      [game.culprit],
    );
    for (const drop of [0, 1, 2]) {
      assert.equal(game.guests.filter((g) => game.clues.every((n, i) => i === drop || g.items[i] === n)).length, 2);
    }
    assert.equal(new Set(game.guests.map((g) => g.id)).size, 4);
    last = game;
  }
  assert.equal(seen.size, 4 * 16);
});
test("hidden objects, mittens, lift and ghost rounds stay playable", () => {
  const random = rng(150);
  const spots = new Set();
  for (let i = 0; i < 200; i++) {
    const game = newCase(undefined, random);
    assert.equal(new Set(game.targets).size, 3);
    assert(game.targets.slice(0, 2).every((n) => [1, 6, 7].includes(n)));
    spots.add(game.targets[2]);
    assert.equal(game.mittens.length, 7);
    for (const n of [4, 5, 6, 7]) assert.equal(game.mittens.filter((m) => m === n).length, n === game.clues[1] ? 1 : 2);
    for (const { a, b, sum, choices } of game.floors) {
      assert.equal(a + b, sum);
      assert(a > 0 && b > 0 && sum <= 10);
      assert.equal(new Set(choices).size, 3);
      assert(choices.includes(sum) && choices.every((n) => n > 0 && n <= 10));
    }
    assert.deepEqual(
      game.ghosts.map((seq) => new Set(seq).size),
      [2, 3, 4],
    );
  }
  assert.equal(spots.size, 7);
});
test("all six maps can be solved by following hints even after arbitrary rotations", () => {
  const random = rng(22);
  const seen = new Set();
  for (let i = 0; i < 500; i++) {
    const map = newMap(random);
    seen.add(map.route.join());
    assert.equal(follow(map).done, false);
    for (let n = 0; n < i % 15; n++) {
      const idx = Math.floor(random() * 9);
      map.tiles[idx] = rotate(map.tiles[idx]);
    }
    for (let step = 0; step < 27 && !follow(map).done; step++) {
      const idx = nextTurn(map);
      assert.notEqual(idx, undefined);
      map.tiles[idx] = rotate(map.tiles[idx]);
    }
    assert(follow(map).done);
  }
  assert.equal(seen.size, routes.length);
});
