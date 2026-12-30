import { test } from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { aimAxis, controlMode, remoteFlightAxis, TouchSteering, WheelLift } from "./src/controls.ts";
import { Expedition, earth, geography, worlds, sites, drive, radius, total } from "./src/expedition.ts";
import { PicturePuzzle } from "./src/puzzle.ts";
import { explanations } from "./src/prompts.ts";

function move(trip, seconds, thrust = 0, turn = 0, lift = 0, fps = 60) {
  for (let i = 0; i < seconds * fps; i++) trip.move(1 / fps, thrust, turn, lift);
}

test("every discovery, activity and explanation has an offline recording", () => {
  const items = worlds.flatMap((world) => world.stops.map((stop) => stop.item));
  const prompts = items.map((item) => (item === "dawn" ? "puzzle" : "play-" + item));
  for (const line of [...items, ...prompts, ...Object.keys(explanations), "bravo", "super", "great"]) {
    assert.ok(statSync(new URL(`./assets/${line}.mp3`, import.meta.url)).size > 1000, line);
  }
});

test("any first swap locks one piece and leaves the other two ready to finish", () => {
  for (let first = 0; first < 3; first++) {
    const puzzle = new PicturePuzzle();
    assert.ok(puzzle.pieces.every((piece, i) => piece !== i));
    puzzle.choose(first);
    puzzle.choose(first);
    assert.equal(puzzle.selected, undefined);
    puzzle.choose(first);
    puzzle.choose((first + 1) % 3);
    const fixed = puzzle.pieces.findIndex((piece, i) => piece === i);
    assert.ok(fixed >= 0);
    assert.equal(puzzle.solved, false);
    puzzle.choose((fixed + 1) % 3);
    puzzle.choose(fixed);
    puzzle.choose((fixed + 2) % 3);
    assert.equal(puzzle.solved, true);
  }
});

test("webOS takes precedence over touch and pointer jitter leaves the rocket level", () => {
  assert.equal(controlMode("Mozilla/5.0 (Web0S; Linux/SmartTV)", true), "remote");
  assert.equal(controlMode("Mozilla/5.0 (webOS; Linux/SmartTV)", false), "remote");
  assert.equal(controlMode("Android", true), "touch");
  assert.equal(controlMode("Chrome", false), "desktop");
  assert.equal(aimAxis(0.1), 0);
  assert.equal(aimAxis(-1), -1);
  assert.ok(aimAxis(0.4) > 0 && aimAxis(0.4) < 1);
});

test("Magic Remote flight tolerates jitter and keeps fine steering distinct from a hard turn", () => {
  assert.equal(remoteFlightAxis(-0.18), 0);
  assert.equal(remoteFlightAxis(0.18), 0);
  assert.ok(aimAxis(0.16) > 0);
  for (let i = 19; i <= 100; i++) {
    const offset = i / 100;
    const turn = remoteFlightAxis(offset);
    assert.ok(turn > remoteFlightAxis(offset - 0.01));
    assert.ok(turn < aimAxis(offset));
    assert.equal(remoteFlightAxis(-offset), -turn);
  }
  assert.equal(remoteFlightAxis(1.2), remoteFlightAxis(1));
  for (const fps of [10, 60, 120]) {
    const trip = new Expedition();
    move(trip, 1, 1, remoteFlightAxis(0.5), remoteFlightAxis(0.5), fps);
    const degrees = (Math.atan2(trip.forward.x, -trip.forward.z) * 180) / Math.PI;
    assert.ok(degrees > 20 && degrees < 30);
    assert.ok(trip.position.y > 3 && trip.position.y < 4);
    move(trip, 1, 1, remoteFlightAxis(0.16), remoteFlightAxis(-0.16), fps);
    assert.ok(Math.abs(trip.turn) < 0.001);
  }
});

test("a short planet tap tolerates jitter, while a hold or drag starts manual flight", () => {
  const start = { pointerId: 2, clientX: 321, clientY: 215, timeStamp: 700 };
  const tap = new TouchSteering(start, 0, 390);
  tap.drag(318, 221);
  assert.ok(!tap.isSteering(895));
  assert.ok(tap.isSteering(1000));

  const drag = new TouchSteering(start, 0, 390);
  drag.drag(281, 145);
  assert.ok(drag.turn < 0 && drag.vertical > 0);
  drag.drag(361, 285);
  assert.ok(drag.turn > 0 && drag.vertical < 0);
  drag.drag(321, 215);
  assert.ok(!drag.turn && !drag.vertical && drag.isSteering(845));
});

test("holding drives the rover forward and a deliberate downward drag reverses only surface travel", () => {
  for (const shortSide of [320, 390, 768]) {
    const touch = new TouchSteering({ pointerId: 1, clientX: 120, clientY: 165, timeStamp: 0 }, -1, shortSide);
    assert.ok(touch.isSteering(150));
    assert.equal(touch.thrust(true), 1);
    touch.drag(120, 181);
    assert.ok(touch.thrust(true) > 0);
    touch.drag(120, 255);
    assert.equal(touch.thrust(true), -1);
    assert.equal(touch.thrust(false), 1);
    touch.drag(195, 255);
    assert.ok(touch.turn > 0 && touch.thrust(true) < 0);
    touch.drag(120, 165);
    assert.equal(touch.thrust(true), 1);
  }
});

test("touch flight adjusts height for the planet ahead without turning or setting a destination", () => {
  for (const fps of [10, 60, 120]) {
    for (const [index, world] of worlds.entries()) {
      const trip = new Expedition();
      trip.forward.copy(world.center).setY(0).normalize();
      const heading = trip.forward.clone();
      // Some paths pass within landing range of Earth on the way.
      for (let frame = 0; frame < 15 * fps && trip.near !== index; frame++) {
        trip.move(1 / fps, 1, 0, trip.approachLift());
      }
      assert.equal(trip.near, index, world.name);
      assert.ok(trip.forward.distanceTo(heading) < 1e-8);
      assert.equal(trip.target, undefined);
    }
  }
  const trip = new Expedition();
  trip.forward.set(1, 0, 0);
  assert.equal(trip.approachLift(), 0);
});

test("wheel lift is consistent at rest, forward and in reverse, and stops without drifting", () => {
  for (const fps of [10, 60, 120]) {
    for (const gas of [-1, 0, 1]) {
      const trip = new Expedition();
      const wheel = new WheelLift();
      const advance = () => {
        for (let i = 0; i < fps; i++) trip.move(1 / fps, gas, 0, wheel.step(1 / fps));
      };
      wheel.scroll(-120);
      advance();
      assert.ok(Math.abs(trip.position.y - 4.16) < 1e-6);
      advance();
      assert.equal(wheel.step(1 / fps), 0);
      wheel.scroll(-1);
      wheel.scroll(1);
      advance();
      assert.ok(Math.abs(trip.position.y) < 1e-6);
    }
  }
});

test("free flight accelerates, coasts to a stop and never crosses a planet", () => {
  const trip = new Expedition();
  assert.equal(trip.land(), false);
  move(trip, 1, 1);
  const z = trip.position.z;
  move(trip, 2);
  assert.ok(trip.position.z < z && trip.position.z > z - 5);
  assert.ok(trip.speed < 0.01);
  move(trip, 6, 1);
  assert.equal(trip.near, 1);
  assert.ok(trip.distance(1) >= 6 - 1e-6);
  assert.ok(trip.land());
  assert.equal(trip.land(), false);
});

test("steering overrides assistance and altitude remains controllable", () => {
  const trip = new Expedition();
  trip.target = 0;
  move(trip, 1, 1, 1, 1);
  assert.equal(trip.target, undefined);
  assert.ok(trip.position.y > 5 && trip.position.x > 5);
  move(trip, 2, 0, 0, -1);
  assert.ok(trip.position.y < 0);
});

test("the original routes still work after launch and revisiting", () => {
  for (const order of [
    [0, 1, 2],
    [2, 1, 0],
    [1, 0, 2],
    [1, 2, 0],
    [0, 2, 1],
    [2, 0, 1],
  ]) {
    const trip = new Expedition();
    for (const i of [...order, order[0]]) {
      trip.target = i;
      move(trip, 9);
      assert.equal(trip.near, i);
      assert.ok(trip.land());
      assert.equal(trip.world, worlds[i]);
      assert.equal(trip.discover(), undefined);
      for (const j of order) {
        trip.target = j;
        move(trip, 10);
        assert.equal(trip.near, j);
        const stop = trip.discover();
        assert.equal(stop, worlds[i].stops[j]);
        const before = trip.found.size;
        assert.equal(trip.discover(), stop);
        assert.equal(trip.found.size, before);
      }
      trip.launch();
      assert.equal(trip.world, undefined);
      assert.equal(trip.near, -1);
    }
    assert.equal(trip.found.size, 9);
  }
});

test("assisted flight reaches every destination from every launch, including obstructed routes", () => {
  for (const fps of [10, 60]) {
    for (const from of [undefined, ...worlds]) {
      for (const [i, to] of worlds.entries()) {
        const trip = new Expedition();
        trip.world = from;
        trip.launch();
        assert.equal(trip.near, -1);
        trip.target = i;
        move(trip, 25, 0, 0, 0, fps);
        assert.equal(trip.near, i, `${from?.name} to ${to.name} at ${fps} fps`);
        assert.equal(trip.target, undefined);
        assert.ok(trip.land());
        if (to === earth) assert.ok(trip.up.angleTo(trip.position.clone().sub(earth.center)) < 1e-6);
        else assert.equal(trip.discover(), undefined);
      }
    }
  }
});

test("every observation and rover site can be reached from its neighbours and adds exactly one discovery", () => {
  const trip = new Expedition();
  for (const world of worlds) {
    trip.world = world;
    for (const [i, stop] of world.stops.entries()) {
      assert.ok(!trip.found.has(stop.item));
      for (const j of world.stops.keys()) {
        trip.target = j;
        move(trip, 15, 0, 0, 0, 30);
        assert.equal(trip.near, j, `${world.name}: ${stop.name} to ${j}`);
        trip.target = i;
        move(trip, 15, 0, 0, 0, 30);
        assert.equal(trip.near, i);
      }
      assert.equal(trip.discover(), stop);
    }
    trip.launch();
  }
  assert.equal(trip.found.size, total);
});

test("changing destination on approach never offers landing on a different body", () => {
  for (const [from] of worlds.entries()) {
    for (const [to, world] of worlds.entries()) {
      if (from === to) continue;
      const trip = new Expedition();
      trip.target = from;
      move(trip, 18, 0, 0, 0, 30);
      assert.equal(trip.near, from);
      trip.target = to;
      move(trip, 25, 0, 0, 0, 30);
      assert.ok(trip.land());
      assert.equal(trip.world, world, `${worlds[from].name} to ${world.name}`);
    }
  }
});

test("driving a full circle keeps the rover tangent and the same distance at different frame rates", () => {
  const trips = [30, 120].map((fps) => {
    const trip = new Expedition();
    trip.position.copy(worlds[0].center).setZ(worlds[0].center.z + 18);
    assert.ok(trip.land());
    move(trip, (Math.PI * 2 * radius) / drive + 0.25, 1, 0, 0, fps);
    assert.ok(trip.up.y > 0.999);
    move(trip, 18, 1, 1, 0, fps);
    assert.ok(Math.abs(trip.up.dot(trip.forward)) < 1e-8);
    assert.ok(Math.abs(trip.up.length() - 1) < 1e-8);
    return trip;
  });
  assert.ok(trips[0].up.distanceTo(trips[1].up) * radius < 0.4);
  assert.ok(sites.every((site) => Math.abs(site.length() - 1) < 1e-8));
});
test("full throttle stops outside the Mars boulders and reverse immediately moves away", () => {
  for (const fps of [20, 60, 120]) {
    const trip = new Expedition();
    move(trip, 6, 1);
    assert.ok(trip.land());
    move(trip, 6, 1, 0, 0, fps);
    assert.equal(trip.near, 0);
    assert.ok(trip.distance(0) >= 4.69);
    move(trip, 1, -1, 0, 0, fps);
    assert.equal(trip.near, -1);
    assert.ok(trip.distance(0) > 9);
  }
});

test("Earth has seven continents and five oceans with distinct destinations on the map", () => {
  assert.deepEqual(
    geography.map((stop) => stop.name),
    [
      "Europa",
      "Afrika",
      "Azija",
      "Sjeverna Amerika",
      "Južna Amerika",
      "Australija",
      "Antarktika",
      "Atlantski ocean",
      "Tihi ocean",
      "Indijski ocean",
      "Arktički ocean",
      "Južni ocean",
    ],
  );
  assert.equal(new Set(worlds.flatMap((world) => world.stops.map((stop) => stop.item))).size, total);
  for (const a of earth.stops) {
    assert.ok(Math.abs(a.point.length() - 1) < 1e-8);
    for (const b of earth.stops) if (a !== b) assert.ok(a.point.angleTo(b.point) * radius > 12);
  }
});

test("continuous Earth flight preserves the approach, crosses both poles and climbs back into space", () => {
  for (const fps of [10, 60, 120]) {
    const trip = new Expedition();
    trip.position.copy(earth.center).addScaledVector(trip.forward, -24);
    const start = trip.position.clone();
    assert.ok(trip.land() && trip.flying);
    assert.ok(start.equals(trip.position));
    move(trip, 2, 0, 0, -1, fps);
    assert.equal(trip.altitude, 2);
    const low = trip.speedLimit;
    const origin = trip.up.clone();
    move(trip, (Math.PI * 2 * radius) / low + 0.25, 1, 0, 0, fps);
    assert.ok(origin.angleTo(trip.up) < 0.05);
    assert.ok(Math.abs(trip.position.distanceTo(earth.center) - earth.radius - 2) < 1e-6);
    move(trip, 1, 0, 0, 1, fps);
    assert.ok(trip.speedLimit > low);
    const exit = trip.up.clone();
    move(trip, 2, 0, 0, 1, fps);
    assert.equal(trip.world, undefined);
    assert.ok(exit.angleTo(trip.position.clone().sub(earth.center)) < 0.35);
    assert.equal(trip.near, -1);
  }
});

test("autopilot can cross the date line, return to a continent, and give control back to the pilot", () => {
  const trip = new Expedition();
  trip.target = worlds.indexOf(earth);
  move(trip, 8);
  assert.ok(trip.land());
  for (const i of [2, 8, 2]) {
    trip.target = i;
    move(trip, 12);
    assert.equal(trip.discover(), earth.stops[i]);
  }
  assert.equal(trip.found.size, 2);
  trip.target = 4;
  move(trip, 0.2, 1, 1, -1);
  assert.equal(trip.target, undefined);
  trip.climbToSpace();
  move(trip, 3);
  assert.equal(trip.world, undefined);
});

test("Earth captures a direct approach but never interrupts a flight to another planet", () => {
  for (const assisted of [true, false]) {
    const trip = new Expedition();
    trip.forward.copy(earth.center).setY(0).normalize();
    if (assisted) trip.target = worlds.indexOf(earth);
    for (let frame = 0; frame < 300 && !trip.enteringEarth; frame++) {
      trip.move(1 / 60, assisted ? 0 : 1, 0, 0);
    }
    assert.ok(trip.enteringEarth);
    trip.target = 0;
    assert.ok(!trip.enteringEarth);
  }
});
