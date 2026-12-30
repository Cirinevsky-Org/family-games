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

test("each activity can finish with the suggested actions after any first choice", () => {
  for (const { stops } of worlds) {
    for (const { item } of stops) {
      if (item === "dawn") continue;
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
