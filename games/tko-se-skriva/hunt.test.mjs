import { test } from "node:test";
import assert from "node:assert/strict";
import { names, newHunt } from "./src/hunt.ts";

test("a hunt visits each animal once, with a unique, reachable target even at shuffle boundaries", () => {
  const animals = Object.keys(names);
  for (const draw of [0, 0.3, 0.5, 0.999999]) {
    const hunt = newHunt(() => draw);
    assert.deepEqual(hunt.map((round) => round.target).sort(), animals.slice().sort());
    assert.notEqual(hunt[0].target, hunt[0].spots[0]);
    assert.deepEqual(
      hunt.map((round) => round.spots.length),
      [3, 4, 5, 6, 6, 6],
    );
    for (const { target, spots } of hunt) {
      assert.equal(new Set(spots).size, spots.length);
      assert.ok(spots.includes(target));
    }
  }
});
