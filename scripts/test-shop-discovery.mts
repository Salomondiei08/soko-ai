import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  shops,
  shopForPrompt,
  wrap,
  distance,
} from "../src/components/landing/shop-examples";

for (const [index, shop] of shops.entries()) {
  assert.equal(shopForPrompt(shop.hint), index);
  assert.equal(shopForPrompt(shop.brief), index);
  assert.ok(existsSync("public" + shop.cover));
  assert.ok(existsSync("public" + shop.campaign));
  for (const piece of shop.products) {
    assert.ok(existsSync("public" + piece.image));
    assert.ok(piece.price > 0);
  }
  for (let turn = -21; turn <= 21; turn++) {
    const by = distance(index - turn);
    assert.ok(Math.abs(by) <= shops.length / 2);
    assert.equal(wrap(turn + by), index);
  }
}
assert.equal(shopForPrompt("du KARITÉ à Abidjan"), 1);
assert.equal(shopForPrompt("Des baskets et sneakers"), 2);
assert.equal(shopForPrompt("Un repas à Lomé"), -1);
assert.equal(shopForPrompt("moderne"), -1);
assert.equal(shopForPrompt(""), -1);
console.log("PASS shop matching, preview assets and wraparound navigation");
