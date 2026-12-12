import { suggestedOptions } from "../src/lib/store-brief";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { buildFallbackDiscovery } from "../src/lib/discovery-engine";
import { generateBespokeStoreWithDeepSeek } from "../src/lib/ai-website-engine";

import { foregroundFor, storeFont } from "../src/components/storefront/section-theme";

assert.equal(storeFont('"Playfair Display", serif'), "var(--font-editorial)");
assert.equal(storeFont("Outfit, sans-serif"), '"Outfit Variable", var(--font-ui)');
assert.equal(storeFont("unknown"), "var(--font-ui)");
assert.equal(foregroundFor("#abc"), "#000000");
assert.equal(foregroundFor("#57142b"), "#FFFFFF");

delete process.env.DEEPSEEK_API_KEY;
delete process.env.OPENAI_API_KEY;
for (const [prompt, city, sector, item] of [
  ["Soins au karité", "Dakar", "beaute", "Beurre de karité"],
  ["Boutique de robes en wax", "Abidjan", "mode", "Robe Aïda"],
  ["Ordinateurs modernes", "Lomé", "tech", "Ordinateur portable"],
  ["Sneakers", "Dakar", "luxe", "Sneakers"],
]) {
  const { understanding, questions } = buildFallbackDiscovery(prompt);
  const cityQuestion = questions.find(q => q.id === "city")!;
  const paymentQuestion = questions.find(q => q.id === "payment")!;
  assert.deepEqual(suggestedOptions(cityQuestion, "Une boutique en ligne"), []);
  assert.deepEqual(suggestedOptions(cityQuestion, "Dakar et Abidjan"), []);
  assert.deepEqual(suggestedOptions(paymentQuestion, "Wave et Orange Money"), ["Wave", "Orange Money"]);
  const description = prompt + " à " + city + ", paiement Wave.";
  const selectedCity = suggestedOptions(cityQuestion, description)[0];
  assert.equal(selectedCity, city);
  const { store, directions } = await generateBespokeStoreWithDeepSeek(
    prompt,
    undefined,
    {
      prompt,
      understanding,
      answers: ["city", "payment", "name"].map((id, i) => ({
        id,
        question: id,
        answer: [selectedCity, "Wave", "Maison Test"][i],
      })),
    },
  );
  assert.equal(store.city, city);
  assert.equal(store.storeName, "Maison Test");
  assert.equal(store.sector, sector);
  assert.deepEqual(store.paymentMethods, ["wave"]);
  assert.equal(directions.length, 3);
  for (const variant of [store, ...directions]) {
    assert(
      variant.products?.some((product) => product.name.includes(item)),
      prompt,
    );
    assert.deepEqual(variant.deliveryZones, store.deliveryZones);
    for (const product of variant.products ?? []) {
      if (product.image.startsWith("/"))
        assert(existsSync("public" + product.image));
    }
  }
  console.log("PASS", prompt, city);
}
