import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createServer } from "vite";
import { worlds } from "./src/expedition.ts";
import { instructions } from "./src/prompts.ts";

// The scene builders import the same WebP illustrations and map URLs as the browser.
const server = await createServer({
  configFile: false,
  appType: "custom",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => server.close());
const { games } = await server.ssrLoadModule("/games/mali-istrazivaci/src/games.ts");

test("each guided activity can finish with the suggested actions after any first choice", () => {
  for (const { stops } of worlds) {
    for (const { item } of stops) {
      if (item === "dawn" || item === "crater") continue;
      assert.ok(instructions[item], item);
      const initial = games[item]().round();
      assert.ok(!initial.done && initial.choices.length, item);
      for (const index of initial.choices.keys()) {
        for (const strength of [0, 1]) {
          const game = games[item]();
          game.choose(index, strength);
          for (let step = 1; ; step++) {
            const state = game.round();
            assert.ok(state.prompt && state.art, item);
            assert.doesNotMatch(state.art, /NaN|undefined|Infinity/, item);
            if (state.done) break;
            assert.ok(step < 24, item + " cannot finish");
            const hint = state.hint ?? 0;
            assert.ok(state.choices[hint], item);
            game.choose(hint, strength);
          }
        }
      }
    }
  }
});

test("the Moon varies rock sizes and explains the comparison once, even after clearing", async () => {
  const { MoonSurface } = await server.ssrLoadModule("/games/mali-istrazivaci/src/crater.ts");
  const surface = new MoonSurface();
  assert.ok(instructions.crater);
  assert.equal(surface.land([0.1, 0.3, 2]), false);
  assert.equal(surface.land([0.1, 0.3, 1]), false);
  assert.equal(surface.land([0.7, 0.8, 0]), true);
  surface.clear();
  assert.equal(surface.land([0.1, 0.2, 0]), false);
  const sizes = Array.from({ length: 300 }, () => surface.nextSize());
  for (const [i, size] of sizes.entries()) {
    assert.notEqual(size, sizes[i - 1]);
    if (i % 3 === 0) assert.deepEqual(sizes.slice(i, i + 3).sort(), [0, 1, 2]);
    assert.equal(surface.land([0.5, 0.5, size]), false);
  }
  assert.deepEqual(surface.marks[0], [0.1, 0.2, 0]);
  assert.ok(surface.marks.length <= 4);
  const second = new MoonSurface();
  for (let i = 0; i < 100; i++) second.land([(i % 10) / 10, Math.floor(i / 10) / 10, 0]);
  assert.equal(second.marks.length, 100);
  assert.equal(second.land([0, 0, 2]), true);
});

test("the crater album keeps the player's positions and rejects malformed marks", async () => {
  const { craterPhoto } = await server.ssrLoadModule("/games/mali-istrazivaci/src/craterArt.ts");
  assert.equal(craterPhoto([null, [0, 0, -1], [1, NaN, 0], [1, 1, "<script>"]]), undefined);
  const photo = craterPhoto([
    [0.5, 0.5, 2],
    [0.2, 0.4, 0],
  ]);
  assert.equal(photo.match(/href="#bowl"/g).length, 2);
  assert.doesNotMatch(photo, /NaN|undefined|Infinity/);
});

test("Olympus grows with each lava flow before the balloon passes Everest", () => {
  const game = games.mountain();
  const states = [game.round()];
  while (!states.at(-1).done && states.length < 12) {
    game.choose(0, 1);
    states.push(game.round());
  }
  assert.deepEqual(
    states.filter((state) => state.voice).map((state) => state.voice),
    ["lava", "cooling", "layers"],
  );
  assert.equal(states.filter((state) => state.choices[0]?.label === "Ohladi lavu").length, 3);
  assert.ok(states.at(-1).done);
  assert.match(states.at(-1).art, /Everest/);
});
