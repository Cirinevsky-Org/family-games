import { test } from "node:test";
import assert from "node:assert/strict";
import { Expedition } from "./src/expedition.ts";

test("the ship visits each star once and cannot change course mid-flight", () => {
  const trip = new Expedition();
  assert.equal(trip.depart(3), false);
  assert.equal(trip.depart(2), true);
  assert.equal(trip.depart(0), false);
  trip.arrive();
  trip.arrive();
  assert.deepEqual([...trip.visited], [2]);
  assert.equal(trip.depart(2), false);
  assert.equal(trip.phase, "flight");
});

test("landing unlocks the rover and three separate finds complete a trip in any order", () => {
  const trip = new Expedition();
  function visit(index) {
    assert.equal(trip.depart(index), true);
    trip.arrive();
  }
  [1, 0, 2].forEach(visit);
  assert.equal(trip.phase, "landing");
  assert.equal(trip.depart(0), false);
  visit(3);
  assert.equal(trip.phase, "driving");
  assert.equal(trip.visited.size, 0);
  [2, 0].forEach(visit);
  assert.equal(trip.depart(2), false);
  assert.equal(trip.phase, "driving");
  visit(1);
  assert.equal(trip.phase, "complete");
  assert.equal(trip.depart(3), false);
});
