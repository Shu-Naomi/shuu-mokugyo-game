const test = require("node:test");
const assert = require("node:assert/strict");
const {JSDOM} = require("jsdom");
const {create, conversation, giveFillet} = require("./fixtures/current-game-scripts.cjs").load("mandy-cat");
const {calendar} = require("../pixel-world.js");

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

test("The first evening visit opens on the marsh rumor and regular conversation remains available", () => {
  const dom = new JSDOM("<main></main>");
  try {
    const doc = dom.window.document;
    let minutes = 16 * 60 + 59;
    const state = {mandyCat: {gifts: 1}, caught: {madai: 1}};
    const original = structuredClone(state);
    const npc = create({
      state, fish, parent: doc.querySelector("main"), releaseHeldInputs() {},
      clock: () => ({period: calendar(minutes).period, dayIndex: Math.floor(minutes / 1440)}),
      open: id => doc.getElementById(id).classList.add("open"),
      close: () => doc.getElementById("mandyTalk").classList.remove("open")
    });
    const line = () => doc.getElementById("mandyLine").textContent;
    function visit() {
      doc.getElementById("mandyClose").click();
      npc.open();
      return line();
    }
    const more = () => { doc.getElementById("mandyMore").click(); return line(); };
    assert.match(visit(), /このあいだのマダイ/);
    minutes++;
    assert.match(visit(), /昨日の夜、葦の沼/);
    assert.match(more(), /このあいだのマダイ/);
    assert.match(more(), /帳面にマダイ/);
    minutes = 18 * 60 + 59;
    assert.match(visit(), /このあいだのマダイ/);
    assert.match(more(), /帳面にマダイ/);
    assert.match(more(), /縁側のきしむ板/);
    assert.match(more(), /昨日の夜、葦の沼/);
    minutes++;
    assert.match(visit(), /このあいだのマダイ/);
    assert.ok(conversation(state, fish, calendar(minutes).period).every(text => !text.includes("葦の沼")));
    assert.deepEqual(state, original, "listening does not change the save");
    state.caught.hoshikagami = 1;
    minutes = 1440 + 17 * 60;
    assert.match(visit(), /あの星は星鏡/);
    assert.ok(conversation(state, fish, "evening").every(text => !text.includes("昨日の夜")));
  } finally {
    dom.window.close();
  }
});
