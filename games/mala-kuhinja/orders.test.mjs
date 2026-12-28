import assert from "node:assert/strict";
import test from "node:test";
import { describe, newOrders, remaining } from "./src/orders.ts";

test("each guest can be served from the ingredients on the counter", () => {
  for (const roll of [0, 0.33, 0.5, 0.8, 0.999]) {
    const orders = newOrders(() => roll);
    assert.deepEqual(
      orders.map((order) => order.request.length),
      [2, 3, 4, 5],
    );
    orders.forEach((order, i) => {
      assert.equal(new Set(order.request).size, i < 2 ? 1 : 2);
      assert.ok(order.request.every((item) => order.choices.includes(item)));
      assert.deepEqual(remaining(order, order.request.toReversed()), []);
    });
  }
});

test("a surplus cannot replace a missing ingredient", () => {
  const mixed = newOrders(() => 0)[2];
  assert.deepEqual(remaining(mixed, ["banana", "banana", "banana", "jagoda"]), ["jagoda"]);
  assert.equal(describe(mixed.request), "Dvije jagode i dvije banane, molim!");
  assert.equal(describe(["rajčica"]), "Jednu rajčicu, molim!");
});
