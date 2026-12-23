// Run from the repository root with node --test games/mali-strojovoda/route.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { Trip, exchangeTime, gap } from "./src/route.ts";
import { Guidance } from "./src/guidance.ts";

function drive(level, freight, engine, fps, scenario) {
  const trip = new Trip(level, freight, engine, () => {});
  const stops = [];
  const dt = 1 / fps;
  let serviceSeconds = 0;
  let delivered = 0;
  const expected = ["VINKOVCI", "VUKOVAR", "BELI MANASTIR", "OSIJEK"].slice(0, level + 2);
  assert.deepEqual(
    trip.map.stops.map((stop) => stop.name),
    expected,
  );
  for (let frame = 0; frame < fps * 180 && trip.phase !== "won"; frame++) {
    if (trip.phase === "idle") trip.command();
    const missTurn = scenario === "wrong turn" && trip.laps === 0 && trip.job === 1;
    if (trip.junction && !trip.junction.selected && !missTurn) trip.toggleSwitch();
    const missStop =
      trip.laps === 0 && ((scenario === "miss start" && trip.job === 0) || (scenario === "miss end" && trip.job === expected.length - 1));
    if (trip.phase === "run" && trip.canStop && !missStop && trip.delta < 80) {
      stops.push(trip.goal.name);
      trip.command();
    }
    const serving = trip.phase === "exchange";
    if (serving) serviceSeconds += dt;
    trip.update(dt);
    if (serving && trip.phase !== "exchange") {
      assert.ok(Math.abs(serviceSeconds - exchangeTime) < dt + 0.001);
      serviceSeconds = 0;
    }
    assert.ok(trip.delivered >= delivered && trip.delivered <= trip.total);
    if (trip.visited.has(0)) assert.equal(trip.onboard + trip.delivered, trip.total);
    delivered = trip.delivered;
    if (frame % 30 === 0)
      for (const d of [-gap, 0, gap]) {
        const car = trip.pose(d),
          center = trip.point(d);
        assert.ok(Math.hypot(car.x - center.x, car.y - center.y) < 5.2);
      }
  }
  assert.equal(trip.phase, "won");
  assert.equal(trip.delivered, freight ? 6 : 8);
  assert.equal(trip.onboard, 0);
  if (level > 0 && scenario === "wrong turn") expected.push(...expected.splice(1, 1));
  assert.deepEqual(stops, expected);
  assert.equal(trip.laps, scenario === "all stops" || (scenario === "wrong turn" && level === 0) ? 0 : 1);
}
for (const scenario of ["all stops", "miss start", "miss end", "wrong turn"]) {
  test(scenario, () => {
    for (const fps of [30, 60])
      for (const level of [0, 1, 2, 3])
        for (const freight of [false, true])
          for (const engine of [0, 1, 2]) {
            drive(level, freight, engine, fps, scenario);
          }
  });
}

function narratedTrip(level, freight) {
  const voice = new Guidance();
  const trip = new Trip(level, freight, 0, (bell) => {
    if (bell === "pass") voice.pass();
  });
  return { trip, voice };
}
test("a child can complete each route using only the spoken instructions", () => {
  for (const level of [0, 1, 2, 3])
    for (const freight of [false, true]) {
      const { trip, voice } = narratedTrip(level, freight);
      const heard = [];
      for (let frame = 0; frame < 60 * 120; frame++) {
        const prompts = voice.update(trip);
        if (prompts) {
          heard.push(...prompts);
          assert.equal(voice.update(trip), undefined);
          for (const prompt of prompts) {
            if (prompt === "drive" || prompt === "continue") {
              assert.equal(trip.phase, "idle");
              trip.command();
            } else if (prompt === "stop") {
              assert.ok(trip.canStop);
              trip.command();
              assert.deepEqual(voice.update(trip), []);
            } else if (prompt === "switch") {
              assert.ok(trip.junction);
              trip.toggleSwitch();
              assert.deepEqual(voice.update(trip), ["right"]);
            }
          }
        }
        if (trip.phase === "won") break;
        trip.update(1 / 60);
      }
      const names = ["vinkovci", "vukovar", "beli", "osijek"];
      const expected = names.slice(0, level + 2);
      assert.deepEqual(
        heard.filter((name) => names.includes(name)),
        expected,
      );
      assert.equal(heard.filter((name) => name === "stop").length, expected.length);
      assert.equal(heard.filter((name) => name === "switch").length, Math.min(2, level));
      assert.equal(heard.filter((name) => name === (freight ? "unload" : "exit")).length, expected.length - 1);
      assert.ok(heard.includes(freight ? "load" : "people"));
      assert.equal(heard.at(-1), freight ? "delivered" : "all");
      assert.equal(trip.phase, "won");
    }
});

test("replay, early stop and missed station keep the correct target", () => {
  const { trip, voice } = narratedTrip(1, false);
  assert.deepEqual(voice.update(trip), ["vinkovci", "drive"]);
  trip.command();
  voice.update(trip);
  trip.command();
  assert.deepEqual(voice.update(trip), ["continue"]);
  trip.command();
  const heard = [];
  for (let i = 0; i < 600; i++) {
    const prompts = voice.update(trip);
    if (prompts) heard.push(...prompts);
    if (prompts?.includes("stop")) assert.deepEqual(voice.update(trip, true), ["stop"]);
    if (prompts?.includes("again")) break;
    trip.update(1 / 60);
  }
  assert.deepEqual(heard, ["ready", "stop", "again", "vinkovci"]);
});

test("switch instructions track changes and announce the next town on a missed turn", () => {
  const { trip, voice } = narratedTrip(2, false);
  trip.command();
  for (let i = 0; i < 1200 && !trip.junction; i++) {
    voice.update(trip);
    if (trip.phase === "idle" || (trip.phase === "run" && trip.canStop)) trip.command();
    trip.update(1 / 60);
  }
  assert.deepEqual(voice.update(trip), ["switch"]);
  trip.toggleSwitch();
  assert.deepEqual(voice.update(trip), ["right"]);
  trip.toggleSwitch();
  assert.deepEqual(voice.update(trip), ["switch"]);
  let announcement;
  for (let i = 0; i < 600 && !announcement; i++) {
    trip.update(1 / 60);
    const prompts = voice.update(trip);
    if (prompts?.length) announcement = prompts;
  }
  assert.deepEqual(announcement, ["again", "beli"]);
  assert.equal(trip.goal.name, "BELI MANASTIR");
});
