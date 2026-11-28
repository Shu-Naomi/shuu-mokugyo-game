const test = require("node:test");
const assert = require("node:assert/strict");
const {conversation, giveFillet} = require("../mandy-cat.js");

const fish = [{id: "funa", name: "フナ"}, {id: "madai", name: "マダイ"}];
test("Undated catch records and an empty book give different greetings without modifying the save", () => {
  const old = {caught: {funa: 2, madai: 0}, fishCatchRecords: {madai: {last: {gameMinutes: 800}}}};
  const original = structuredClone(old);
  assert.match(conversation(old, fish)[0], /帳面にフナ/);
  assert.doesNotMatch(conversation(old, fish)[0], /マダイ/);
  assert.match(conversation({}, fish)[0], /真っ白/);
  assert.deepEqual(old, original);
});

test("An unsuccessful gift save restores exactly the previous fillet and cat memory", () => {
  for (const memory of [{}, {mandyCat: {gifts: 2}}]) {
    const state = {caught: {madai: 1}, cookingIngredients: {madaiFillet: 1, fishFillet: 3}, ...memory};
    const original = structuredClone(state);
    const ctx = {
      state,
      consume(item, current) {
        assert.deepEqual(item, {storage: "cookingIngredients", id: "madaiFillet", amount: 1});
        current[item.storage][item.id] -= item.amount;
        return true;
      },
      save() {
        assert.equal(state.cookingIngredients.madaiFillet, 0);
        assert.equal(state.mandyCat.gifts, (original.mandyCat?.gifts || 0) + 1);
        return false;
      }
    };
    assert.equal(giveFillet(ctx), "unsaved");
    assert.deepEqual(state, original);
  }
});
