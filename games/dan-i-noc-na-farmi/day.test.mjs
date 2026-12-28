import test from "node:test";
import assert from "node:assert/strict";
import { Day } from "./src/day.ts";

test("A child can change or cancel a choice, then try the right food in either order", () => {
  const day = new Day();
  day.feed("hay");
  day.feed("corn");
  assert.equal(day.choice, "corn");
  day.feed("corn");
  assert.equal(day.choice, undefined);
  day.feed("rabbit");
  assert.equal(day.feed("hay"), "retry");
  assert.equal(day.fed.size, 0);
  assert.equal(day.choice, undefined);
  day.feed("rabbit");
  assert.equal(day.feed("carrot"), "good");
  day.feed("hay");
  day.feed("rabbit");
  assert.equal(day.choice, "hay");
  assert.equal(day.feed("cow"), "good");
  assert.equal(day.phase, "feed");
});

test("Morning, egg hunt and bedtime each need three distinct actions", () => {
  const day = new Day();
  assert.equal(day.collect(0), false);
  assert.equal(day.tuckIn("cow"), false);
  for (const pick of ["corn", "hen", "cow", "hay", "rabbit", "carrot"]) day.feed(pick);
  assert.equal(day.phase, "eggs");
  assert.equal(day.collect(-1), false);
  assert.equal(day.collect(2), true);
  assert.equal(day.collect(2), false);
  day.collect(0);
  assert.equal(day.phase, "eggs");
  assert.equal(day.tuckIn("rabbit"), false);
  day.collect(1);
  assert.equal(day.phase, "sleep");
  assert.equal(day.tuckIn("hen"), true);
  assert.equal(day.tuckIn("hen"), false);
  day.tuckIn("rabbit");
  assert.equal(day.phase, "sleep");
  day.tuckIn("cow");
  assert.equal(day.phase, "night");
  assert.equal(day.tuckIn("rabbit"), false);
  assert.equal(new Day().phase, "feed");
});
