const { test } = require("node:test");
const assert = require("node:assert/strict");
const { boot, read } = require("./game-harness.cjs");

function setup(surface, initialFish = null) {
  const app = boot(), { window } = app;
  // Identical-frame deduplication needs identical presentation time. Fight
  // strokes now interpolate even before the first simulation tick.
  window.eval("var transitionNow=Date.now();Date.now=()=>transitionNow");
  const element = window.document.querySelector(surface === "battle" ? "#battleFish" : "#catchFish");
  window.eval(`fishAtlasCanvas($("#${element.id}"))`);
  const canvas = element.querySelector("canvas"), context = canvas.getContext("2d");
  let pixels = null, paintCount = 0;
  context.clearRect = () => { pixels = null; };
  context.drawImage = (image) => { pixels = image.src; };
  // The DOM harness has no bitmap pixels. Record a successful public draw,
  // whether the painter used drawImage or the inverse-mapped putImageData.
  const draw = window.ShuFishArt.draw;
  window.ShuFishArt = { ...window.ShuFishArt, draw: (...args) => {
    const painted = draw(...args);
    if (painted && args[0] === context) { pixels = args[1].src; paintCount++; }
    return painted;
  } };
  // Observe the first real paint too. If the opening fish already matches a
  // later requested frame, exact-key deduplication correctly reuses those
  // pixels instead of painting again after a late-installed spy.
  if (surface === "battle") window.eval(`
    cast(fishingSpots[0]); beginFishing(); clearInterval(timer);
    battle.cast=50; launchSurfaceCast(); settleSurfaceCast();
    if (${JSON.stringify(initialFish)}) battle.f=fish.find(f=>f.id===${JSON.stringify(initialFish)});
    startFight(); clearInterval(timer); finishHookReveal();
  `);
  function render(id, step = 0) {
    // Both real fight/catch entry points reuse the element and reset its class.
    if (element.dataset.testFish !== id) {
      element.className = `${surface === "battle" ? "battle" : "catch"}-fish fish-${id}`;
      element.dataset.testFish = id;
    }
    if (surface === "battle") window.eval(`
      Object.assign(battle, { f:fish.find(f=>f.id===${JSON.stringify(id)}),
        frame:${step}, mouthState:"closed", turning:null, sandLifted:true });
      renderBattleFish();
    `);
    else window.eval(`renderCatchFishLife(fish.find(f=>f.id===${JSON.stringify(id)}), ${step})`);
  }
  function delayed(asset) {
    const image = window.document.createElement("img");
    let ready = false;
    Object.defineProperties(image, {
      complete: { get: () => ready },
      naturalWidth: { get: () => ready ? 320 : 0 },
      naturalHeight: { get: () => ready ? 160 : 0 },
    });
    image.src = asset;
    window.testDelayedFishImage = image;
    window.eval(`fishAtlasImageCache.set(${JSON.stringify(asset)}, window.testDelayedFishImage)`);
    delete window.testDelayedFishImage;
    return () => { ready = true; image.dispatchEvent(new window.Event("load")); };
  }
  return { ...app, element, canvas, render, delayed, pixels: () => pixels, paintCount: () => paintCount };
}

function assertSingleMebaru(app, label) {
  assert.equal(app.element.querySelectorAll(".fish-frame-canvas").length, 1, label);
  for (const layer of [app.element, app.canvas]) {
    assert.doesNotMatch(app.window.getComputedStyle(layer).backgroundImage, /url\(/,
      `${label}: no old fish underneath the transparent bitmap`);
  }
  assert.equal(app.window.getComputedStyle(app.canvas).display, "block", label);
  assert.match(app.pixels(), /fish-reef-v208\.png$/, label);
  assert.equal(app.canvas.dataset.artSpecies,"mebaru",label+": correct cell within the shared atlas");
  for (const layer of app.element.querySelectorAll(".fish-life-slice, .fish-direct-frame")) {
    const style = app.window.getComputedStyle(layer);
    assert.ok(style.display === "none" || style.visibility === "hidden" || style.opacity === "0", label);
  }
}

test("the fixture observes an already-painted opening fish even when its next frame is deduplicated", () => {
  for (const initialFish of ["funa", "mebaru"]) {
    const app = setup("battle", initialFish);
    try {
      const expected = initialFish === "funa" ? /fish-lake-v208\.png$/ : /fish-reef-v208\.png$/;
      assert.match(app.pixels(), expected, "the observer includes the opening paint");
      const key = app.canvas.dataset.artPaintKey, count = app.paintCount();
      assert.ok(count > 0);
      app.render(initialFish);
      assert.equal(app.canvas.dataset.artPaintKey, key);
      assert.equal(app.paintCount(), count, "an identical frame remains deduplicated");
      assert.match(app.pixels(), expected, "the previously observed bitmap remains visible");
      app.render("funa");
      assert.match(app.pixels(), /fish-lake-v208\.png$/);
      assert.deepEqual(app.errors, []);
    } finally { app.dispose(); }
  }
});

test("mebaru replaces every previous species in both battle and catch without another fish behind it", () => {
  for (const surface of ["battle", "catch"]) {
    const app = setup(surface);
    try {
      const state = read(app.window, "s");
      for (const id of read(app.window, "fish.map(f=>f.id).filter(id=>id!=='mebaru')")) {
        app.render(id);
        app.render("mebaru");
        assertSingleMebaru(app, `${surface}: ${id} → mebaru`);
      }
      assert.deepEqual(read(app.window, "s"), state, "rendering cannot change the save or fishing resources");
      assert.deepEqual(app.errors, []);
    } finally { app.dispose(); }
  }
});

test("a slow first mebaru frame clears the previous fish, while a slow next frame preserves mebaru", () => {
  for (const surface of ["battle", "catch"]) {
    const app = setup(surface);
    try {
      app.render("funa");
      assert.match(app.pixels(), /fish-lake-v208\.png$/);
      const loadFirst = app.delayed("assets/fish-reef-v208.png");
      app.render("mebaru");
      assert.equal(app.pixels(), null, `${surface}: the previous species must not survive while decoding`);
      assert.doesNotMatch(app.window.getComputedStyle(app.canvas).backgroundImage, /url\(/);
      loadFirst();
      assertSingleMebaru(app, `${surface}: first decoded frame`);
      const firstPixels = app.pixels();
      const loadNext = app.delayed("assets/fish-reef-v208.png");
      app.render("mebaru", surface === "battle" ? 2 : 1);
      assert.equal(app.pixels(), firstPixels, `${surface}: do not blink between mebaru frames`);
      loadNext();
      assert.match(app.pixels(), /fish-reef-v208\.png$/);
      assert.deepEqual(app.errors, []);
    } finally { app.dispose(); }
  }
});

test("a complete shark atlas is painted once, only after the preload has decoded its pixels", async () => {
  const app = setup("catch"), w = app.window;
  try {
    const src = w.eval("fishAssets.onagazame");
    const original = w.Image;
    let release, decodes = 0;
    const decoded = new Promise(resolve => { release = resolve; });
    w.Image = function () {
      const image = new original();
      image.decode = () => { decodes++; return decoded; };
      return image;
    };
    w.eval('preloadFishAnimation("onagazame");preloadFishAnimation("onagazame")');
    assert.equal(w.eval("fishAtlasImage(fishAssets.onagazame).complete"),true);
    assert.equal(decodes,1);
    app.render("onagazame",0);
    app.render("onagazame",1);
    assert.equal(app.pixels(),null);
    const last = app.canvas.dataset.atlasKey;
    release();
    await decoded;
    assert.equal(app.pixels(),src);
    assert.equal(app.canvas.dataset.artPaintKey,last);
    assert.equal(app.paintCount(),1);
    assert.equal(decodes,1);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});

test("late image loads cannot restore a previous species over the current fish", () => {
  for (const surface of ["battle", "catch"]) {
    const app = setup(surface);
    try {
      const loadOldAtlas = app.delayed("assets/fish-lake-v208.png");
      app.render("funa");
      app.render("mebaru");
      const mebaruPixels = app.pixels();
      loadOldAtlas();
      assert.equal(app.pixels(), mebaruPixels, `${surface}: the old atlas callback is ignored`);
      assertSingleMebaru(app, `${surface}: old atlas completed late`);
      const loadOldMebaru = app.delayed("assets/fish-reef-v208.png");
      app.render("mebaru", surface === "battle" ? 2 : 1);
      app.render("bora");
      const boraPixels = app.pixels();
      assert.match(boraPixels, /fish-swimmers-v208\.png$/);
      loadOldMebaru();
      assert.equal(app.pixels(), boraPixels, `${surface}: the old mebaru callback is ignored`);
      assert.deepEqual(app.errors, []);
    } finally { app.dispose(); }
  }
});
