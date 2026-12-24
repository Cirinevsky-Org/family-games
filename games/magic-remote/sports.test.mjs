// Run with node --test games/magic-remote/sports.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { archery } from "./src/archery.ts";
import { bowling } from "./src/bowling.ts";
import { keeper } from "./src/keeper.ts";

// The sports advance on draw. Ignore paint operations while exercising the same input and scoring as the browser.
const brush = new Proxy({}, { get: () => () => brush });
globalThis.document = { createElement: () => ({ getContext: () => brush }) };
globalThis.Path2D = class {
  lineTo() {}
};

function play(make, easy) {
  const sounds = [];
  const cheers = [];
  const scores = [];
  const sport = make({
    easy,
    sound: (kind) => sounds.push(kind),
    report: (score) => scores.push(score),
    hint() {},
    cheer: (cue) => cheers.push(cue),
  });
  function advance(seconds) {
    for (let frame = 0; frame < Math.round(seconds * 30); frame++) sport.draw(brush, 1 / 30);
  }
  return { sport, sounds, cheers, scores, advance };
}

test("bowling ignores hover, a short drag and a cancelled swipe", () => {
  const { sport, sounds, advance } = play(bowling, true);
  advance(1);
  sport.move(640, 550);
  sport.move(640, 200);
  sport.down(640, 550);
  sport.up(640, 490);
  sport.down(640, 550);
  sport.move(640, 200);
  sport.cancel();
  sport.up(640, 200);
  assert.ok(!sounds.includes("roll"));
});

test("bowling follows the full swipe and offers a second ball only for standing pins", () => {
  const { sport, sounds, cheers, scores, advance } = play(bowling, true);
  for (let round = 0; round < 3; round++) {
    if (round === 1) {
      sport.down(640, 550);
      sport.up(1050, 250);
      advance(4.5);
    }
    const before = sounds.length;
    sport.down(640, 550);
    sport.move(800, 390);
    assert.equal(sounds.length, before);
    advance(0.2);
    sport.up(640, 250);
    advance(4.5);
  }
  assert.deepEqual(scores, [30]);
  assert.equal(sounds.filter((kind) => kind === "roll").length, 4);
  assert.equal(sounds.filter((kind) => kind === "win").length, 3);
  assert.deepEqual(cheers, []);
});

test("only easy goalkeeper assists OK presses after the kick", () => {
  for (const easy of [true, false]) {
    const { sport, sounds, cheers, scores, advance } = play(keeper, easy);
    let kicks = 0;
    sport.ok();
    for (let i = 0; i < 21 * 30; i++) {
      const count = sounds.length;
      advance(1 / 30);
      if (sounds.length > count && sounds.at(-1) === "shoot") {
        kicks++;
        if (kicks > 1) sport.ok();
      }
    }
    assert.equal(kicks, 5);
    assert.deepEqual(scores, [easy ? 24 : 0]);
    assert.equal(sounds.filter((kind) => kind === "win").length, easy ? 4 : 0);
    assert.deepEqual(cheers, []);
  }
});

test("archery plays only the win cue for a bullseye and reserves spoken encouragement for a near miss", () => {
  const { sport, sounds, cheers, advance } = play(archery, true);
  sport.up(660, 317);
  advance(2);
  assert.deepEqual(sounds, ["shoot", "win"]);
  assert.deepEqual(cheers, []);

  sport.up(770, 317);
  advance(0.5);
  assert.deepEqual(cheers, ["Almost"]);
});

test("archery starts off target and ignores shots while the target moves into place", () => {
  const easy = play(archery, true);
  for (let i = 0; i < 3; i++) {
    easy.sport.ok();
    easy.advance(2);
  }
  assert.deepEqual(easy.scores, [0]);

  const { sport, advance, sounds } = play(archery, false);
  for (let shot = 0; shot < 3; shot++) {
    sport.ok();
    sport.up(660, 317);
    assert.equal(sounds.filter((kind) => kind === "shoot").length, shot);
    advance(0.6);
    sport.ok();
    assert.equal(sounds.filter((kind) => kind === "shoot").length, shot + 1);
    advance(1.4);
  }
});
