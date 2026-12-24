// Run from the repository root with node --test games/mali-strojovoda/route.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { Trip, exchangeTime, gap, villages, cowClearance } from "./src/route.ts";
import { Guidance } from "./src/guidance.ts";

function drive(level, freight, engine, fps, scenario) {
  const trip = new Trip(level, freight, engine, () => {});
  const stops = [];
  const dt = 1 / fps;
  let serviceSeconds = 0;
  let delivered = 0;
  let recoveries = 0;
  let waited = 0;
  const expected = ["VINKOVCI", "VUKOVAR", "BELI MANASTIR", "OSIJEK"].slice(0, level + 2);
  assert.deepEqual(
    trip.map.stops.map((stop) => stop.name),
    expected,
  );
  for (let frame = 0; frame < fps * 180 && trip.phase !== "won"; frame++) {
    if (trip.phase === "idle") trip.command();
    if (trip.cowAhead && !trip.cowAhead.leaving) trip.honk();
    if (trip.snowAhead) trip.lowerPlough();
    const missTurn = scenario === "wrong turn" && trip.laps === 0 && trip.job === 1 && (level > 1 || waited < fps * 5);
    if (trip.junction && missTurn) waited++;
    if (trip.junction && !trip.junction.selected && !missTurn) trip.toggleSwitch();
    const missStop =
      trip.laps === 0 && ((scenario === "miss start" && trip.job === 0) || (scenario === "miss end" && trip.job === expected.length - 1));
    if (trip.phase === "missed") {
      assert.ok(missStop && level > 0);
      recoveries++;
      stops.push(trip.goal.name);
      trip.command();
    }
    if (trip.phase === "run" && trip.canStop && missStop && !level && !trip.velocity) waited++;
    if (trip.phase === "run" && trip.canStop && (!missStop || waited >= fps * 5) && trip.delta < 80) {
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
  const detour = level > 1 && scenario === "wrong turn";
  if (detour) expected.push(...expected.splice(1, 1));
  assert.deepEqual(stops, expected);
  assert.equal(trip.laps, Number(detour));
  assert.equal(recoveries, Number(level > 0 && scenario.startsWith("miss")));
  if (level === 3) assert.ok(trip.driftCleared);
}
for (const scenario of ["all stops", "miss start", "miss end", "wrong turn"]) {
  test(scenario, () => {
    for (const fps of [30, 60])
      for (const level of [0, 1, 2, 3, 4])
        for (const freight of [false, true])
          for (const engine of [0, 1, 2]) {
            drive(level, freight, engine, fps, scenario);
          }
  });
}

function narratedTrip(level, freight) {
  const voice = new Guidance();
  const trip = new Trip(level, freight, 0, () => {});
  return { trip, voice };
}
test("following spoken instructions completes every delivery route", () => {
  for (const level of [0, 1, 2, 3, 4])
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
            } else if (prompt === "cow") trip.honk();
            else if (prompt === "snow") trip.lowerPlough();
            else if (prompt === "switch") {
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
      assert.equal(heard.filter((cue) => cue === "cow").length, level === 4 ? 3 : 0);
      assert.equal(heard.filter((cue) => cue === "snow").length, level === 3 ? 1 : 0);
      assert.equal(heard.at(-1), "bravo");
      assert.equal(trip.phase, "won");
    }
});

test("replay, early stop and missed station keep the correct target", () => {
  const { trip, voice } = narratedTrip(1, false);
  assert.deepEqual(voice.update(trip), ["drive"]);
  trip.command();
  voice.update(trip);
  trip.update(0.05);
  trip.command();
  assert.deepEqual(voice.update(trip), ["continue"]);
  trip.command();
  const heard = [];
  for (let i = 0; i < 600; i++) {
    const prompts = voice.update(trip);
    if (prompts) heard.push(...prompts);
    if (prompts?.includes("stop")) assert.deepEqual(voice.update(trip, true), ["stop"]);
    if (prompts?.includes("reverse")) break;
    trip.update(1 / 60);
  }
  assert.deepEqual(heard, ["ready", "stop", "reverse"]);
  assert.equal(trip.phase, "missed");
  trip.command();
  const start = trip.distance;
  for (let i = 0; i < 120 && trip.phase === "reverse"; i++) trip.update(1 / 60);
  assert.ok(trip.distance < start);
  assert.equal(trip.delta, 0);
  assert.equal(trip.phase, "exchange");
  assert.deepEqual(voice.update(trip), ["vinkovci", "people"]);
});

test("switch instructions track changes and a missed turn advances the target", () => {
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
  assert.deepEqual(announcement, ["again"]);
  assert.equal(trip.goal.name, "BELI MANASTIR");
});

test("the first switch waits and a late correction can finish playing its praise", () => {
  const { trip, voice } = narratedTrip(1, false);
  for (let frame = 0; frame < 60 * 25; frame++) {
    if (trip.phase === "idle" || (trip.phase === "run" && trip.canStop)) trip.command();
    trip.update(1 / 60);
  }
  assert.ok(trip.needsSwitch);
  assert.equal(trip.velocity, 0);
  assert.deepEqual(voice.update(trip), ["switch"]);
  trip.toggleSwitch();
  assert.deepEqual(voice.update(trip), ["right"]);
  for (let frame = 0; frame < 60; frame++) {
    trip.update(1 / 60);
    assert.equal(voice.update(trip), undefined);
  }
  assert.ok(!trip.junction && trip.velocity > 0);
});

test("snow waits for the blade and cows stay safe even at a slow frame rate", () => {
  for (const level of [3, 4]) {
    const trip = new Trip(level, false, 2, () => {});
    for (let i = 0; i < 500; i++) {
      if (trip.phase === "idle" || (trip.phase === "run" && trip.canStop)) trip.command();
      trip.update(0.075);
    }
    assert.equal(trip.velocity, 0);
    if (level === 3) {
      assert.equal(trip.delta, 320);
      assert.ok(trip.snowAhead);
      trip.lowerPlough();
      trip.update(0.075);
      assert.equal(trip.delta, 320);
      assert.ok(trip.ploughProgress > 0 && trip.ploughProgress < 1);
    } else {
      assert.equal(trip.phase, "waiting");
      assert.equal(trip.delta, cowClearance);
      trip.honk();
    }
    for (let i = 0; i < 30; i++) trip.update(0.075);
    assert.ok(trip.velocity > 0);
  }
});

test("the Christmas tunnel and all eight villages can be visited without ending free play", () => {
  const trip = new Trip(5, false, 0, () => {});
  const voice = new Guidance();
  let tunnel = false;
  trip.command();
  for (let i = 0; i < 60 * 300 && trip.villagesSeen.size < villages.length; i++) {
    if (trip.junction && trip.laps && !trip.junction.selected) trip.toggleSwitch();
    if (trip.road.tunnel) tunnel = true;
    assert.equal(voice.update(trip), undefined);
    trip.update(1 / 60);
  }
  assert.ok(tunnel);
  assert.deepEqual(trip.villagesSeen, new Set(villages));
  assert.equal(trip.phase, "run");
});

test("engines accelerate differently but provide equal stopping and switching time", () => {
  const times = [0, 1, 2].map((engine) => {
    const trip = new Trip(2, false, engine, () => {});
    trip.command();
    let launch,
      stop = 0,
      turn = 0;
    for (let frame = 0; frame < 60 * 25; frame++) {
      if (frame === 20) launch = trip.velocity;
      if (trip.canStop && trip.phase === "run") {
        stop++;
        if (trip.delta < -95) trip.command();
      }
      if (trip.phase === "idle") trip.command();
      if (trip.junction) turn++;
      if (turn && !trip.junction) break;
      trip.update(1 / 60);
    }
    return { launch, stop, turn };
  });
  assert.ok(times[0].launch < times[1].launch && times[1].launch < times[2].launch);
  for (const time of times) {
    assert.ok(time.stop >= 155 && time.turn >= 240);
    assert.ok(Math.abs(time.stop - times[0].stop) <= 1 && Math.abs(time.turn - times[0].turn) <= 1);
  }
});
