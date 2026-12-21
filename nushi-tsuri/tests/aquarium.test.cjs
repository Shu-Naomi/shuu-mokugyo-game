// Run: cd nushi-tsuri/tests && npm install && npm test
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { boot, seed, read, saveKey } = require("./game-harness.cjs");

test("unchanged field sparkles keep their nodes; hidden records refresh when opened", () => {
  const app = boot();
  const { window } = app;
  try {
    const layer = window.document.querySelector("#forageLayer");
    const sparkles = [...layer.children];
    assert.ok(sparkles.length > 0);
    const fieldChanges = new window.MutationObserver(() => {});
    fieldChanges.observe(layer, { childList: true });
    const bookChanges = new window.MutationObserver(() => {});
    const book = window.document.querySelector("#book");
    const koi = book.querySelector('[data-fishdex-id="koi"]');
    bookChanges.observe(book, { childList: true, subtree: true });
    window.eval('for (let i = 0; i < 20; i++) { render(); log("描画確認 " + i); } openInventory(); close();');
    assert.equal(fieldChanges.takeRecords().length, 0, "no sparkle subtree rebuilds across 20 unchanged renders");
    assert.deepEqual([...layer.children], sparkles, "CSS animation nodes survive movement renders");
    assert.equal(bookChanges.takeRecords().length, 0, "20 log updates and another menu do not rebuild a hidden book");
    window.eval('s.caught.koi = 1; open("record")');
    const records = bookChanges.takeRecords();
    assert.ok(records.some(record => koi.contains(record.target)), "opening the book updates the newly recorded fish");
    assert.equal(book.querySelector('[data-fishdex-id="koi"]'), koi, "reuse the entry to keep the reading position");
    assert.equal(window.document.querySelector("#fishdexDiscovered").textContent, `5 / ${read(window, "fish.length")}`);
    assert.match(window.document.querySelector('[data-fishdex-id="koi"]').textContent, /コイ.*1匹/s);
    assert.match(window.document.querySelector("#log").textContent, /描画確認 19/);
    window.eval('log("開いている図鑑の新しい記録")');
    assert.match(window.document.querySelector("#log").textContent, /開いている図鑑の新しい記録/);
    window.eval("close()");
    const pointId = sparkles[0].dataset.foragePoint;
    assert.equal(window.eval(`collectForagePoint(${JSON.stringify(pointId)})`), true);
    assert.equal(layer.querySelector(`[data-forage-point="${pointId}"]`), null, "harvest still removes the sparkle immediately");
    assert.ok(fieldChanges.takeRecords().length > 0);
    fieldChanges.disconnect(); bookChanges.disconnect();
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test("blur, hidden pages, pagehide and lost pointer capture release held inputs", async () => {
  const app = boot();
  const { window } = app;
  try {
    for (const type of ["blur", "visibilitychange", "pagehide"]) {
      window.eval("battle = null; s.soundEnabled = false");
      const moveButton = window.document.querySelector('[data-move="right"]');
      // JSDOM does not dispatch PointerEvent properties. Invoke the installed
      // handler, then dispatch the real window/document lifecycle events.
      moveButton.onpointerdown({ preventDefault() {}, currentTarget: moveButton, pointerId: 1 });
      assert.ok(window.eval("moveHoldInterval"));
      const position = read(window, "[s.x,s.y]");
      // Isolate input handling from the battle simulation, which has its own
      // tests. No movement or reel handler is mocked here.
      window.eval('battle = { phase:"fight", reeling:true, retrievalDelta:0 }');
      if (type === "visibilitychange") {
        Object.defineProperty(window.document, "hidden", { configurable: true, value: true });
        window.document.dispatchEvent(new window.Event(type));
      } else window.dispatchEvent(new window.Event(type));
      assert.equal(window.eval("moveHoldInterval"), 0, `${type} clears movement`);
      assert.equal(window.eval("battle.reeling"), false, `${type} releases reel`);
      window.eval("battle = null");
      await new Promise((resolve) => window.setTimeout(resolve, 390));
      assert.deepEqual(read(window, "[s.x,s.y]"), position, `${type} leaves no delayed movement`);
      Object.defineProperty(window.document, "hidden", { configurable: true, value: false });
    }
    window.eval('battle = { phase:"fight", reeling:true, retrievalDelta:0 }');
    window.document.querySelector("#pull").onlostpointercapture();
    assert.equal(window.eval("battle.reeling"), false);
    window.eval("battle = null");
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test("storage failure preserves current progress and page cleanup; a later save recovers", async () => {
  const app = boot();
  const { window } = app;
  const setItem = window.Storage.prototype.setItem;
  try {
    await enterHome(window);
    choose(window, "nijimasu");
    const previousSave = window.localStorage.getItem(saveKey);
    window.Storage.prototype.setItem = () => { throw new window.DOMException("Storage full", "QuotaExceededError"); };
    choose(window, "funa");
    assert.equal(window.eval("s.homeAquariumFishId"), "funa", "the fish replacement completes in memory");
    assert.equal(window.localStorage.getItem(saveKey), previousSave, "the last stored save stays intact");
    assert.equal(window.document.querySelector("#saveStatus").hidden, false);
    assert.equal(window.eval("save()"), false);
    window.eval('log("保存失敗後も操作できる"); gameAudio.unlocked = true');
    assert.ok(window.eval("aquariumAnimationTimer"));
    window.dispatchEvent(new window.Event("pagehide"));
    assert.equal(window.eval("aquariumAnimationTimer"), 0, "save failure cannot skip animation cleanup");
    assert.equal(window.eval("gameAudio.unlocked"), false, "save failure cannot skip audio cleanup");
    assert.equal(window.eval("s.log[0]"), "保存失敗後も操作できる");
    window.Storage.prototype.setItem = setItem;
    assert.equal(window.eval("save()"), true);
    assert.equal(window.document.querySelector("#saveStatus").hidden, true);
    assert.equal(JSON.parse(window.localStorage.getItem(saveKey)).homeAquariumFishId, "funa");
    assert.deepEqual(app.errors, []);
  } finally { window.Storage.prototype.setItem = setItem; app.dispose(); }
});

async function finishTransition(window) {
  for (let count = 0; count < 80; count += 1) {
    if (!window.eval("playerHomeState.transitioning")) return;
    await new Promise((resolve) => window.setTimeout(resolve, 10));
  }
  throw new Error("Home fade transition did not finish");
}
function walkTo(window, eventId) {
  // Find a path, then follow it through the real movement handler (no teleport).
  return window.eval(`(() => {
    const queue = [{ x: playerHomeState.x, y: playerHomeState.y, path: [] }];
    const seen = new Set();
    while (queue.length) {
      const point = queue.shift();
      const key = point.x + "," + point.y;
      if (seen.has(key)) continue;
      seen.add(key);
      if (nearbyPlayerHomeEvent(playerHomeState.area, point.x, point.y)?.id === ${JSON.stringify(eventId)}) {
        for (const direction of point.path) {
          if (!movePlayerHome(direction)) throw new Error("Movement blocked on route");
        }
        return true;
      }
      for (const direction of ["left", "right", "up", "down"]) {
        const { x, y } = playerHomeMoveTarget(playerHomeState.area, point.x, point.y, direction);
        if (x !== point.x || y !== point.y)
          queue.push({ x, y, path: [...point.path, direction] });
      }
    }
    return false;
  })()`);
}
async function enterHome(window) {
  window.eval('move("left")');
  await finishTransition(window);
  assert.equal(window.eval("playerHomeState.area"), "exterior");
  window.eval('for (let i = 0; i < 9; i++) move("left"); for (let i = 0; i < 3; i++) move("up");');
  assert.equal(window.eval("nearbyPlayerHomeEvent()?.id"), "front-door");
  window.document.querySelector("#action").click();
  await finishTransition(window);
  assert.equal(window.eval("playerHomeState.area"), "interior");
  assert.equal(walkTo(window, "aquarium"), true);
  window.document.querySelector("#action").click();
  assert.equal(window.document.querySelector("#aquariumModal").classList.contains("open"), true);
}
function choose(window, id) {
  const select = window.document.querySelector("#aquariumFishSelect");
  select.value = id;
  select.dispatchEvent(new window.Event("change"));
  window.document.querySelector("#aquariumPlaceFish").click();
}

test("home shark display requires Asual's special tank and preserves a legacy display", async () => {
  const stock = {...seed(), money: 25000, caught: {itachizame: 1, funa: 2}};
  const app = boot(stock);
  let legacy;
  try {
    const {window} = app;
    await enterHome(window);
    const button = window.document.querySelector("#aquariumPlaceFish");
    choose(window, "itachizame");
    assert.equal(button.disabled, true);
    assert.match(button.textContent, /アスアル.*サメ専用水槽/);
    assert.equal(window.eval('placeAquariumFish("itachizame")'), false);
    assert.equal(window.eval("s.homeAquariumFishId"), null);
    assert.equal(window.eval("ShuPetLife.buySharkTank(s, save).ok"), true);
    choose(window, "itachizame");
    assert.equal(window.eval("s.homeAquariumFishId"), "itachizame");

    legacy = boot({...stock, homeAquariumFishId: "itachizame"});
    await enterHome(legacy.window);
    assert.equal(legacy.window.eval("s.homeAquariumFishId"), "itachizame");
    assert.match(legacy.window.document.querySelector("#aquariumStatus").textContent, /イタチザメ/);
  } finally { app.dispose(); legacy?.dispose(); }
});

test("A → select one → replace → swim → leave/return → save/reload; existing systems preserved", async () => {
  const app = boot();
  const { window } = app;
  let reloaded;
  try {
    assert.equal(window.eval("s.homeAquariumFishId"), null);
    const before = read(window, "({ caught:s.caught, money:s.money, baits:s.baits, ingredients:s.cookingIngredients, meals:s.preparedMeals, dog:s.dogAffinity, dex:s.fishCatchRecords, crowns:s.fishCrowns, quests:s.questCompletions })");
    assert.equal(window.eval('placeAquariumFish("funa")'), false);
    await enterHome(window);
    assert.deepEqual([...window.document.querySelectorAll("#aquariumFishSelect option")].map((x) => x.value).sort(), ["funa", "hirame", "mebaru", "nijimasu"]);
    assert.equal(window.eval('placeAquariumFish("nushi")'), false);
    choose(window, "nijimasu");
    assert.equal(window.eval("s.homeAquariumFishId"), "nijimasu");
    assert.equal(JSON.parse(window.localStorage.getItem(saveKey)).homeAquariumFishId, "nijimasu");
    assert.equal(window.document.querySelector("#aquariumPlaceFish").disabled, true);
    const position = window.document.querySelector("#aquariumPreviewFish").style.left;
    await new Promise((resolve) => window.setTimeout(resolve, 260));
    assert.notEqual(window.document.querySelector("#aquariumPreviewFish").style.left, position);
    assert.match(window.document.querySelector("#aquariumPreviewFish canvas").dataset.atlasKey, /nijimasu/);
    choose(window, "mebaru");
    assert.equal(window.eval("s.homeAquariumFishId"), "mebaru");
    assert.equal(window.document.querySelectorAll("#aquariumPreview > .aquarium-fish:not([hidden])").length, 1);
    assert.equal(window.document.querySelector("#aquariumPreviewFish").classList.contains("standalone-frame"), false);
    choose(window, "funa");
    assert.equal(window.document.querySelector("#aquariumPreviewFish").classList.contains("standalone-frame"), false);
    assert.equal(window.document.querySelectorAll("#aquariumPreviewFish img").length, 0);
    assert.deepEqual(read(window, "({ caught:s.caught, money:s.money, baits:s.baits, ingredients:s.cookingIngredients, meals:s.preparedMeals, dog:s.dogAffinity, dex:s.fishCatchRecords, crowns:s.fishCrowns, quests:s.questCompletions })"), before);
    window.document.querySelector("#back").click();
    assert.equal(walkTo(window, "interior-door"), true);
    window.document.querySelector("#action").click();
    await finishTransition(window);
    assert.equal(window.eval("s.homeAquariumFishId"), "funa");
    assert.equal(window.eval("aquariumAnimationTimer"), 0);
    assert.equal(walkTo(window, "front-door"), true);
    window.document.querySelector("#action").click();
    await finishTransition(window);
    assert.equal(window.eval("s.homeAquariumFishId"), "funa");
    assert.ok(window.eval("aquariumAnimationTimer"));
    assert.equal(walkTo(window, "kitchen"), true);
    window.document.querySelector("#action").click();
    assert.equal(window.eval('cookRecipe("shellSoup")'), true);
    window.document.querySelector("#back").click();
    assert.equal(walkTo(window, "bed"), true);
    window.document.querySelector("#action").click();
    assert.equal(window.eval("s.hp"), 100);
    assert.equal(window.eval("s.homeAquariumFishId"), "funa");
    assert.equal(walkTo(window, "interior-door"), true);
    window.document.querySelector("#action").click();
    await finishTransition(window);
    assert.equal(walkTo(window, "map-exit"), true);
    window.document.querySelector("#action").click();
    await finishTransition(window);
    assert.equal(window.eval("playerHomeState.area"), null);
    assert.equal(window.eval("s.homeAquariumFishId"), "funa");
    await enterHome(window);
    assert.equal(window.eval("s.homeAquariumFishId"), "funa");
    window.eval("save()");
    const saved = JSON.parse(window.localStorage.getItem(saveKey));
    reloaded = boot(saved);
    assert.equal(reloaded.window.eval("s.homeAquariumFishId"), "funa");
    await enterHome(reloaded.window);
    assert.match(reloaded.window.document.querySelector("#aquariumStatus").textContent, /フナ/);
    assert.equal(reloaded.window.document.querySelector("#homeAquariumFish").hidden, false);
    assert.deepEqual(app.errors, []);
    assert.deepEqual(reloaded.errors, []);
  } finally { app.dispose(); reloaded?.dispose(); }
});

test("empty catch history and malformed aquarium IDs are safe", async () => {
  for (const id of [undefined, null, "missing-fish", "nushi", {}, ["funa", "nijimasu"], 7]) {
    const app = boot({ ...seed(), homeAquariumFishId: id });
    try {
      assert.equal(app.window.eval("s.homeAquariumFishId"), null);
      assert.equal(app.window.eval("s.money"), 4321);
      assert.deepEqual(app.errors, []);
    } finally { app.dispose(); }
  }
  const app = boot({ ...seed(), caught: {} });
  try {
    await enterHome(app.window);
    assert.equal(app.window.document.querySelector("#aquariumFishSelect").disabled, true);
    assert.equal(app.window.document.querySelector("#aquariumPlaceFish").disabled, true);
    assert.equal(app.window.document.querySelector("#homeAquariumFish").hidden, true);
    assert.equal(app.window.eval("aquariumAnimationTimer"), 0);
    assert.equal(app.window.eval('placeAquariumFish("funa")'), false);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test("all existing fish use one reused sprite; hidden pages stop/resume animation", async () => {
  const app = boot({...seed(), money: 20000});
  const { window } = app;
  try {
    // A test-only complete catch history, not a player-facing unlock feature.
    window.eval("for (const f of fish) s.caught[f.id] = 1");
    assert.equal(window.eval("ShuPetLife.buySharkTank(s, save).ok"), true);
    await enterHome(window);
    assert.equal(window.getComputedStyle(window.document.querySelector("#aquariumModal")).display, "flex");
    for (const id of read(window, "fish.map(f => f.id)")) {
      choose(window, id);
      assert.equal(window.eval("s.homeAquariumFishId"), id);
      const sprite = window.document.querySelector("#aquariumPreviewFish");
      assert.equal(sprite.hidden, false);
      assert.ok(sprite.querySelector("canvas, img"));
      assert.equal(window.document.querySelectorAll("#homeAquarium > .aquarium-fish").length, 1);
    }
    const timer = window.eval("aquariumAnimationTimer");
    window.eval("renderHomeAquarium(); renderHomeAquarium()");
    assert.equal(window.eval("aquariumAnimationTimer"), timer);
    Object.defineProperty(window.document, "hidden", { value: true, configurable: true });
    window.document.dispatchEvent(new window.Event("visibilitychange"));
    assert.equal(window.eval("aquariumAnimationTimer"), 0);
    Object.defineProperty(window.document, "hidden", { value: false, configurable: true });
    window.document.dispatchEvent(new window.Event("visibilitychange"));
    assert.ok(window.eval("aquariumAnimationTimer"));
    window.dispatchEvent(new window.Event("pagehide"));
    assert.equal(window.eval("aquariumAnimationTimer"), 0);
    window.dispatchEvent(new window.Event("pageshow"));
    assert.ok(window.eval("aquariumAnimationTimer"));
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test("home keeps its artwork and character scale on phone rotation; larger shoes stay clear of furniture", () => {
  const app = boot(), { window } = app;
  try {
    const area = window.document.querySelector("#playerHomeArea");
    const scene = window.document.querySelector("#playerHomeScene");
    const fieldWidth = window.getComputedStyle(window.document.querySelector("#player")).width;
    window.eval("playerHomeState.area='interior'; playerHomeState.x=46; playerHomeState.y=91");
    for (const [width, height] of [[1386, 594], [844, 300], [360, 640]]) {
      Object.defineProperties(area, {
        clientWidth: { configurable: true, value: width },
        clientHeight: { configurable: true, value: height },
      });
      window.eval("renderPlayerHome(); stopHomeDogAnimation()");
      const sceneWidth = parseFloat(scene.style.width), sceneHeight = parseFloat(scene.style.height);
      assert.equal(sceneWidth / sceneHeight, 2, "the 1774×887 artwork is never stretched");
      assert.ok(sceneWidth <= width && sceneHeight <= height);
      assert.ok(sceneWidth === width || sceneHeight === height, "fills the available space on one axis");
      // JSDOM 26 applies the later generic .player rule over this ID selector;
      // it does not model the browser's specificity here. Read the home rule
      // directly, then compare its rendered proportions to the actual artwork.
      const homeRule = [...window.document.styleSheets].flatMap((sheet) => [...sheet.cssRules])
        .find((rule) => rule.selectorText === "#homePlayer");
      assert.match(homeRule.style.width, /%$/);
      const playerFraction = parseFloat(homeRule.style.width) / 100;
      // The real boy/girl standing PNGs contain 338/318 opaque pixels of a
      // 430px source height. The v160 door opening is about 153/887 of the map.
      for (const opaqueHeight of [338, 318]) {
        const visibleHeight = sceneWidth * playerFraction * 58 / 46 * opaqueHeight / 430;
        const doorHeight = sceneHeight * 153 / 887;
        assert.ok(visibleHeight / doorHeight > .9 && visibleHeight / doorHeight < 1.15,
          "each protagonist fits the door's human scale");
      }
      for (const id of ["homePlayer", "homeDogs", "homeAquarium"])
        assert.ok(scene.contains(window.document.getElementById(id)), `${id} uses the same fitted coordinates`);
    }
    assert.equal(window.getComputedStyle(window.document.querySelector("#player")).width, fieldWidth);
    for (const [x, y, direction] of [[31,52,"left"], [52,46,"left"], [70,65,"right"], [30,80,"left"], [52,31,"up"]]) {
      assert.equal(window.eval(`isPlayerHomePositionWalkable('interior',${x},${y})`), true);
      assert.deepEqual(read(window, `playerHomeMoveTarget('interior',${x},${y},'${direction}')`), { x, y },
        "a clear center point cannot push a shoe into adjacent furniture or walls");
    }
    assert.deepEqual(read(window, "playerHomeMoveTarget('interior',53,66,'right')"), { x:57, y:66 },
      "the old central tackle rack is now clear floor");
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test("painted aisles are reachable, furniture stays solid, and A works from the tank's exposed front", async () => {
  const app = boot();
  const { window } = app;
  try {
    // Coordinates come from the separate v160 interior/exterior artwork,
    // not from the collision rectangles under test.
    const floor = {
      interior: [[30, 41], [33, 55], [39, 68], [39, 83], [52, 75], [57, 65], [66, 67], [70, 70], [53, 82], [52, 33]],
      exterior: [[12, 80], [20, 85], [73, 85], [28, 80], [38, 76], [58, 77], [64, 82], [76, 80], [86, 72], [52, 67], [55, 94]],
    };
    const solid = {
      interior: [[12, 60], [90, 60], [44, 25], [20, 40], [24, 52], [40, 45], [42, 56], [62, 32], [79, 30], [84, 39], [79, 48], [79, 70], [79, 83], [65, 82], [20, 80], [14.9, 75]],
      exterior: [[4, 82], [96, 83], [14, 38], [50, 60], [68, 58], [80, 61], [20, 60], [42, 62], [62, 63], [79, 87]],
    };
    for (const [area, points] of Object.entries(floor)) {
      for (const [x, y] of points)
        assert.equal(window.eval(`isPlayerHomePositionWalkable("${area}", ${x}, ${y})`), true, `floor ${area} ${x},${y}`);
    }
    for (const [area, points] of Object.entries(solid)) {
      for (const [x, y] of points)
        assert.equal(window.eval(`isPlayerHomePositionWalkable("${area}", ${x}, ${y})`), false, `solid ${area} ${x},${y}`);
    }
    await enterHome(window);
    window.document.querySelector("#back").click();
    // A direct thumb-pad route uses the newly opened central floor:
    // six up, then six right from the entrance to the tank's left side.
    window.eval("Object.assign(playerHomeState, { x:46, y:91 })");
    for (let i = 0; i < 6; i++) assert.equal(window.eval('movePlayerHome("up")'), true);
    for (let i = 0; i < 6; i++) assert.equal(window.eval('movePlayerHome("right")'), true);
    assert.deepEqual(read(window, "({x:playerHomeState.x,y:playerHomeState.y})"), { x:70, y:67 });
    window.document.querySelector("#action").click();
    assert.equal(window.document.querySelector("#aquariumModal").classList.contains("open"), true);
    window.document.querySelector("#back").click();
    // Even a partial stride stops before the enlarged shoes clip into the
    // cabinet. A still works at that boundary.
    window.eval("Object.assign(playerHomeState, { x:69, y:67 })");
    assert.equal(window.eval('movePlayerHome("right")'), true);
    assert.equal(window.eval("playerHomeState.x"), 70);
    assert.equal(window.eval('movePlayerHome("right")'), false);
    window.document.querySelector("#action").click();
    assert.equal(window.document.querySelector("#aquariumModal").classList.contains("open"), true);
    window.document.querySelector("#back").click();
    for (const [x, y] of [[67, 57], [68, 74], [69, 65], [70, 70]])
      assert.equal(window.eval(`nearbyPlayerHomeEvent("interior", ${x}, ${y})?.id`), "aquarium");
    for (const [x, y] of [[64, 75], [79, 66], [79, 83], [70, 84]])
      assert.notEqual(window.eval(`nearbyPlayerHomeEvent("interior", ${x}, ${y})?.id`), "aquarium");
    for (const id of ["bed", "kitchen", "interior-door", "aquarium"])
      assert.equal(walkTo(window, id), true, `reachable ${id}`);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test("every fish cruises slowly, glides around both ends, and stays inside both phone-sized tanks", async () => {
  for (const sizes of [
    { homeAquarium: [101, 45], aquariumPreview: [440, 180] },
    { homeAquarium: [78, 28], aquariumPreview: [310, 100] },
    { homeAquarium: [164, 76], aquariumPreview: [740, 300] },
  ]) {
    const app = boot(seed(), sizes);
    const { window } = app;
    try {
      await enterHome(window);
      window.eval("stopAquariumAnimation(); for (const f of fish) s.caught[f.id] = 1");
      const motion = read(window, `fish.map(f => {
        let previous = aquariumFishPose(f.id, 0), previousVelocity = null;
        let maxSpeed = 0, maxAcceleration = 0, wrongFacing = 0, turningInMotion = 0, escapes = 0;
        let minY = 100, maxY = 0;
        const headings = new Set();
        for (let step = 1; step <= 1600; step++) {
          const pose = aquariumFishPose(f.id, step * .05);
          const dx = pose.x - previous.x;
          const velocity = dx / .05;
          maxSpeed = Math.max(maxSpeed, Math.abs(velocity));
          if (previousVelocity !== null) maxAcceleration = Math.max(maxAcceleration, Math.abs(velocity - previousVelocity) / .05);
          // Position changes over a whole sample, which may straddle the apex.
          if (Math.abs(dx) > .0001 && Math.sign(dx) !== Math.sign(previous.facing + pose.facing)) wrongFacing++;
          if (Math.abs(pose.facing) < .99 && Math.abs(dx) > .0001) turningInMotion++;
          if (pose.x - pose.width / 2 < 3.99 || pose.x + pose.width / 2 > 96.01) escapes++;
          if (Math.abs(pose.facing) > .99) headings.add(Math.sign(pose.facing));
          minY = Math.min(minY, pose.y); maxY = Math.max(maxY, pose.y);
          previous = pose; previousVelocity = velocity;
        }
        return { id:f.id, maxSpeed, maxAcceleration, wrongFacing, turningInMotion, escapes, headings:[...headings], sway:maxY-minY };
      })`);
      for (const row of motion) {
        assert.ok(row.maxSpeed > 0 && row.maxSpeed < 8, `${row.id} slow speed`);
        assert.ok(row.maxAcceleration < 3, `${row.id} gentle acceleration`);
        assert.equal(row.wrongFacing, 0, `${row.id} facing travel direction`);
        assert.ok(row.turningInMotion > 20, `${row.id} keeps swimming during the turn`);
        assert.equal(row.escapes, 0, `${row.id} horizontal bounds`);
        assert.equal(row.headings.length, 2, `${row.id} both directions`);
        assert.ok(row.sway <= 2.501, `${row.id} small vertical sway`);
      }
      assert.ok(window.eval('aquariumFishPose("moroko",0).width < aquariumFishPose("suzuki",0).width'));
      for (const id of read(window, "fish.map(f => f.id)")) {
        window.eval(`s.homeAquariumFishId = "${id}"; renderHomeAquarium(); stopAquariumAnimation()`);
        for (const time of [0, 7, 14, 14.35, 14.7, 22, 29.05, 37.05]) {
          window.eval(`aquariumElapsed=${time}; drawAquariumFish()`);
          for (const selector of ["homeAquariumFish", "aquariumPreviewFish"]) {
            const element = window.document.getElementById(selector);
            const [w, h] = sizes[element.parentElement.id];
            const fw = parseFloat(element.style.width), fh = parseFloat(element.style.height);
            const x = parseFloat(element.style.left) / 100 * w, y = parseFloat(element.style.top) / 100 * h;
            assert.ok(fw > 0 && fh > 0);
            assert.ok(x - fw/2 >= 0 && x + fw/2 <= w, `${id} ${selector} horizontal containment`);
            assert.ok(y - fh/2 >= 0 && y + fh/2 <= h, `${id} ${selector} vertical containment`);
            const [sourceW, sourceH] = read(window, `fishFrameFallbackSizes["${id}"] || [320,160]`);
            assert.ok(Math.abs(fw/fh - sourceW/sourceH) < .00001, `${id} undistorted aspect ratio`);
          }
        }
      }
      // Long stalls advance at most one short step, and resuming a stopped
      // animation excludes all time spent outside/hidden.
      window.eval("aquariumElapsed=7; stopAquariumAnimation(); advanceAquariumAnimation(1000); cancelAnimationFrame(aquariumAnimationTimer); advanceAquariumAnimation(11000); cancelAnimationFrame(aquariumAnimationTimer)");
      assert.ok(Math.abs(window.eval("aquariumElapsed") - 7.05) < .00001);
      window.eval("stopAquariumAnimation(); advanceAquariumAnimation(1000000); cancelAnimationFrame(aquariumAnimationTimer)");
      assert.ok(Math.abs(window.eval("aquariumElapsed") - 7.05) < .00001);
      assert.deepEqual(app.errors, []);
    } finally { app.dispose(); }
  }
});
