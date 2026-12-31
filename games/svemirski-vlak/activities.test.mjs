import test from "node:test";
import assert from "node:assert/strict";
import { candyPairs, doughnuts, lollipops, motherOrder } from "./src/activities.ts";
test("Zelenko can hide behind a different doughnut each round", () => {
  const board = doughnuts();
  assert.deepEqual(board.toSorted(), [0, 1, 2, 3, 4, 5]);
  assert.equal(new Set(board.slice(0, 3)).size, 3);
});
test("Plavko uses each lollipop before repeating one and never repeats adjacent symbols", () => {
  const sequence = lollipops();
  assert.equal(sequence.length, 4);
  assert.deepEqual(sequence.slice(0, 3).sort(), [0, 1, 2]);
  assert.ok(sequence.slice(0, 2).includes(sequence[3]));
});
test("Ružica has three complete pairs of candies", () => {
  assert.deepEqual(candyPairs().sort(), [0, 0, 1, 1, 2, 2]);
});
test("Every passenger has one mother and none start directly above their child", () => {
  const mothers = motherOrder();
  assert.deepEqual(mothers.toSorted(), [0, 1, 2]);
  assert.ok(mothers.every((child, column) => child !== column));
});
