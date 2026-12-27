// Exercise the real worker with simulated CacheStorage and network responses.
// Native browser install/upgrade evidence lives in browser-cache-upgrade-evidence.cjs.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { webcrypto, createHash } = require("node:crypto");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../sw.js"), "utf8");
const scope = "https://game.test/nushi-tsuri/";
const spriteFiles = [
  "assets/player-boy.png", "assets/player-girl.png",
  "assets/player-boy-walk-v35-final.png", "assets/player-girl-walk-v35-final.png",
  "assets/pet-scenes-v19.svg",
];
const spriteBytes = new Map(spriteFiles.map(file => [file, fs.readFileSync(path.join(__dirname, "..", file))]));

// Keep the real worker, URL inventory and WebCrypto verification. Give each
// physical file a small, unique body so the cache double need not hold all art.
function assetPath(resource) {
  const pathname = new URL(resource.url ?? resource, scope).pathname.slice("/nushi-tsuri/".length);
  return !pathname || /^release-[0-9-]+\.html$/.test(pathname) ? "index.html" : pathname;
}
const bodyFor = resource => "fixture bytes for " + assetPath(resource);
function assetResponse(resource) {
  const file = assetPath(resource);
  if (!spriteBytes.has(file)) return new Response(bodyFor(resource));
  return new Response(spriteBytes.get(file), {
    headers: {"Content-Type": file.endsWith(".svg") ? "image/svg+xml" : "image/png"},
  });
}

function bootWorker({ workerSource = source, stores = new Map() } = {}) {
  const location = new URL("https://game.test/nushi-tsuri/sw.js");
  const listeners = {}, requests = [], writes = [], deletions = [];
  const state = {
    network: async () => { throw new TypeError("Offline"); },
    failOpen: false, failWrite: false, claimed: false, skippedWaiting: false,
  };
  const key = (request) => new URL(request.url ?? request, location).href;
  function entries(name) {
    if (!stores.has(name)) stores.set(name, new Map());
    return stores.get(name);
  }
  const context = vm.createContext({
    URL, Request, Response, Headers, AbortController, setTimeout, clearTimeout, crypto: webcrypto,
    self: {
      location, crypto: webcrypto, registration: { scope: "https://game.test/nushi-tsuri/" }, addEventListener: (name, handler) => { listeners[name] = handler; },
      skipWaiting: async () => { state.skippedWaiting = true; }, clients: { claim: async () => { state.claimed = true; } },
    },
    caches: {
      has: async name => stores.has(name),
      keys: async () => [...stores.keys()], delete: async (name) => { deletions.push(name); return stores.delete(name); },
      open: async (name) => {
        if (state.failOpen) throw new Error("Cache storage unavailable");
        entries(name);
        return {
          match: async (request) => entries(name).get(key(request))?.clone(),
          keys: async () => [...entries(name).keys()].map(url => new Request(url)),
          delete: async request => entries(name).delete(key(request)),
          put: async (request, response) => {
            if (state.failWrite === true || state.failWrite === assetPath(request)) throw new Error("Cache quota exceeded");
            writes.push(key(request));
            entries(name).set(key(request), response.clone());
          },
        };
      },
    },
    fetch: async (resource, options) => {
      const request = resource.url ? resource : new Request(key(resource), options);
      requests.push({ request, options });
      return state.network(request, options);
    },
  });
  context.importScripts = (...urls) => {
    for (const url of urls) {
      assert.match(url, /^\.\/village-precache-[0-9-]+\.js$/);
      vm.runInContext(fs.readFileSync(path.join(__dirname, "..", url), "utf8"), context);
      if (context.self.SHU_VILLAGE_DIGESTS) {
        context.self.SHU_VILLAGE_DIGESTS = Object.fromEntries(
          Object.keys(context.self.SHU_VILLAGE_DIGESTS).map(file => [
            file, createHash("sha256").update(bodyFor(file)).digest("hex"),
          ]),
        );
      }
    }
  };
  vm.runInContext(workerSource, context);
  const name = vm.runInContext("CACHE_NAME", context);
  const coreAssets = Array.from(vm.runInContext("CORE_ASSETS", context));
  return {
    state, stores, requests, writes, deletions, name, coreAssets,
    build: context.self.SHU_VILLAGE_BUILD, entry: context.self.SHU_VILLAGE_ENTRY,
    spriteCache: vm.runInContext("typeof SPRITE_CACHE === 'string' && SPRITE_CACHE", context),
    seed: (cache, resource, body) => entries(cache).set(key(resource), body instanceof Response ? body.clone() : new Response(body)),
    cached: (resource) => entries(name).get(key(resource))?.clone(),
    install: async () => {
      const pending = [];
      listeners.install({ waitUntil: (promise) => pending.push(promise) });
      await Promise.all(pending);
    },
    activate: async () => {
      const pending = [];
      listeners.activate?.({ waitUntil: (promise) => pending.push(promise) });
      await Promise.all(pending);
    },
    fetch: async (resource, overrides = {}) => {
      let response;
      const pending = [];
      listeners.fetch({
        request: { url: key(resource), method: "GET", mode: "cors", ...overrides },
        respondWith: (promise) => { response = promise; },
        waitUntil: (promise) => pending.push(promise),
      });
      const result = await response;
      await Promise.all(pending);
      return result;
    },
  };
}

test("offline play keeps the angler, companion poses, rest scenes and stream memories visible", async () => {
  const app = bootWorker();
  const page = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  const art = new Set([
    "assets/dog-idles.png", "assets/dog-idles.png?v=12",
    "assets/interior-fishing-inn-v55.png", "assets/mountain-world-v201.png",
  ]);
  // Inline styles are not external script tags. Include the query string
  // because the worker pins exact URLs and shares bytes only by physical file.
  for (const [, css] of page.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    for (const [, file] of css.matchAll(/url\(\s*["']?(?:\.\/)?(assets\/[^"')\s]+)["']?\s*\)/gi)) art.add(file);
  }
  for (const id of ["boy", "girl"]) {
    assert.ok(art.has("assets/player-" + id + "-sit.png?v=16"));
    assert.ok(art.has("assets/player-" + id + "-pet-v18.svg"));
  }
  const present = new Set([...app.coreAssets.map(s => s.slice(2)), ...spriteFiles]);
  assert.deepEqual([...art].filter(f => !present.has(f)), []);
  app.state.network = async request => assetResponse(request);
  await app.install();
  const restarted = bootWorker({stores: app.stores});
  for (const file of art) {
    const response = await restarted.fetch(file, { destination: "image" });
    assert.equal(response.status, 200, file);
    const expected = await assetResponse(file).arrayBuffer();
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), Buffer.from(expected), file);
  }
  assert.equal(restarted.requests.length, 0, "resting or greeting the dog never needs a connection");
});

test("installation precaches all assets without taking over old tabs or deleting their CSS", async () => {
  const app = bootWorker(), previous = "nushi-tsuri-v252-island-fish-252-56";
  const css = app.coreAssets.find(resource => resource.startsWith("./compact-ui.css?"));
  assert.ok(css);
  assert.notEqual(css, "./compact-ui.css?v=251-5");
  assert.notEqual(app.name, previous);
  app.seed(previous, "./compact-ui.css?v=251-5", "stale CSS");
  app.seed("another-game-v1", "./keep", "unrelated cache");
  let releaseCss, startedCss;
  const started = new Promise(resolve => { startedCss = resolve; });
  const pendingCss = new Promise(resolve => { releaseCss = resolve; });
  app.state.network = async request => {
    if (assetPath(request) === "compact-ui.css") { startedCss(); await pendingCss; }
    return assetResponse(request);
  };
  const installing = app.install();
  await Promise.race([started, installing.then(() => { throw new Error("installer never requested its stylesheet"); })]);
  assert.equal(app.state.skippedWaiting, false, "cannot activate an incomplete precache");
  assert.equal(app.stores.has(previous), true, "previous release survives while installing");
  releaseCss();
  await installing;
  const fetchedFiles = app.requests.map(({request}) => assetPath(request));
  assert.deepEqual(new Set(fetchedFiles), new Set([...app.coreAssets.map(assetPath), ...spriteFiles]));
  assert.equal(fetchedFiles.length, new Set(fetchedFiles).size, "aliases share one network download");
  assert.equal(app.state.skippedWaiting, false);
  assert.equal(app.state.claimed, false);
  assert.equal(app.cached("./compact-ui.css?v=251-5"), undefined);
  await app.activate();
  assert.equal(app.stores.has(previous), true);
  assert.equal(app.stores.has("another-game-v1"), true);
  assert.equal(app.state.claimed, false);
  assert.ok(app.deletions.every(name => name === app.name || name === app.spriteCache));
  app.state.network = async () => { throw new TypeError("Offline"); };
  const requests = app.requests.length;
  assert.equal(await (await app.fetch(css)).text(), bodyFor(css));
  for (const file of spriteFiles) {
    assert.deepEqual(Buffer.from(await (await app.fetch(file)).arrayBuffer()), spriteBytes.get(file));
  }
  assert.equal(app.requests.length, requests, "corrected stylesheet is available offline");
});

test("a failed download stops the three staging slots and drains pending writes before cleanup", async () => {
  const app = bootWorker(), previous = "nushi-tsuri-v252-thresher-252-169";
  app.seed(previous, "./older.png", "previously installed");
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  app.state.network = async request => {
    if (app.requests.length === 2) throw new Error("second download failed");
    await pending;
    return assetResponse(request);
  };
  const rejected = assert.rejects(app.install(), /second download failed/);
  // Let the rejected request settle while the other two are still blocked.
  await new Promise(resolve => setImmediate(resolve));
  const before = [app.requests.length, app.deletions.length, app.writes.length];
  release();
  await rejected;
  assert.deepEqual(before, [3, 0, 0]);
  assert.equal(app.requests.length, 3, "do not start another file after failure");
  assert.equal(app.writes.length, 2, "both in-flight writes finished");
  assert.deepEqual(app.deletions, [app.name]);
  assert.ok(!app.stores.has(app.name), "no delayed write recreated the discarded cache");
  assert.equal(app.stores.get(previous).size, 1);
  assert.equal(app.state.claimed, false);
});

test("a terminated install can reuse complete fish art but never partial, corrupt or uncommitted bytes", async () => {
  const stores = new Map(), app = bootWorker({stores});
  const fish = app.coreAssets.find(file => /\/living-fish-[\d-]+\/fish-01\.webp$/.test(file));
  const sit = "./assets/player-girl-sit.png?v=16", pet = "./assets/player-boy-pet-v18.svg";
  assert.ok(fish);
  // Simulate browser termination between individual writes and the marker.
  app.seed(app.name, fish, assetResponse(fish));
  app.seed(app.name, sit, new Response("incomplete", {status: 206}));
  app.seed(app.name, pet, new Response("corrupt"));
  app.seed(app.name, app.entry, assetResponse(app.entry));
  assert.equal((await app.fetch(fish)).type, "error", "no release index yet");

  const retry = bootWorker({stores});
  retry.state.network = async request => assetResponse(request);
  await retry.install();
  const requested = new Set(retry.requests.map(({request}) => assetPath(request)));
  assert.ok(!requested.has(assetPath(fish)), "reuse the verified sheet");
  for (const file of [sit, pet, app.entry]) assert.ok(requested.has(assetPath(file)), file);

  const offline = bootWorker({stores});
  for (const file of [fish, sit, pet, app.entry]) {
    assert.equal(await (await offline.fetch(file)).text(), bodyFor(file), file);
  }
  assert.equal(offline.requests.length, 0);
});

test("failed precache cannot skip waiting or delete the previous working release", async () => {
  for (const failure of ["network", "http", "corrupt", "partial", "failOpen", "failWrite"]) {
    const app = bootWorker(), previous = "nushi-tsuri-v252-island-fish-252-56";
    app.seed(previous, "./compact-ui.css?v=251-5", "stale but working CSS");
    app.seed("another-game-v1", "./keep", "unrelated cache");
    if (failure === "failOpen") app.state.failOpen = true;
    if (failure === "failWrite") app.state.failWrite = "compact-ui.css";
    app.state.network = async request => {
      if (assetPath(request) === "compact-ui.css") {
        if (failure === "network") throw new TypeError("Offline");
        if (failure === "http") return new Response("unavailable", { status: 503 });
        if (failure === "partial") return new Response("partial", { status: 206 });
        if (failure === "corrupt") return new Response("wrong bytes");
      }
      return assetResponse(request);
    };
    await assert.rejects(app.install(), undefined, failure);
    assert.equal(app.state.skippedWaiting, false, failure);
    assert.equal(app.state.claimed, false, failure);
    assert.equal(app.stores.has(previous), true, failure);
    assert.equal(app.stores.has("another-game-v1"), true, failure);
    assert.ok(!app.stores.get(app.name)?.size, failure + ": no partially installed release survives");
    assert.ok(app.deletions.every(name => name === app.name || name === app.spriteCache), failure + ": only candidate data may be discarded");
    assert.equal(await [...app.stores.get(previous).values()][0].clone().text(), "stale but working CSS");
  }
});

test("a restarted worker serves unchanged earlier bytes offline once and repairs stale files on update", async () => {
  const stores = new Map(), app = bootWorker({ stores });
  const baseline = "nushi-tsuri-v252-shiokakure-display-252-85";
  const fish = "./assets/fish-aji-v68.png", map = "./assets/marsh-bridge-north.webp";
  const css = app.coreAssets.find(url => url.startsWith("./compact-ui.css?"));
  const unrelatedOnly = app.coreAssets.find(url => url.startsWith("./assets/fish-buri-"));
  assert.ok(unrelatedOnly, "the current buri artwork is in the offline inventory");
  app.seed(baseline, fish, bodyFor(fish));
  app.seed(baseline, "./compact-ui.css?v=older", bodyFor(css));
  app.seed(baseline, map, "stale map at the same URL");
  app.seed(baseline, "./index.html", "v252-85 game");
  app.seed(baseline, spriteFiles[0] + "?previous", assetResponse(spriteFiles[0]));
  app.seed(baseline, spriteFiles[1], new Response("outdated picture", {headers: {"Content-Type": "image/png"}}));
  app.seed("another-game-v1", unrelatedOnly, bodyFor(unrelatedOnly));
  app.state.network = async request => assetResponse(request);
  await app.install();
  const requested = new Set(app.requests.map(({request}) => assetPath(request)));
  assert.equal(requested.has(assetPath(fish)), false, "identical sprite needs no download");
  assert.equal(requested.has(assetPath(css)), false, "identical CSS can reuse its old query key");
  assert.ok(requested.has(assetPath(map)), "same URL with stale bytes must be replaced");
  assert.ok(requested.has(assetPath(unrelatedOnly)), "never depend on an unrelated app's cache");
  assert.ok(!requested.has(spriteFiles[0]), "reuse verified player art that v85 loaded while playing");
  assert.ok(requested.has(spriteFiles[1]), "a mismatched old image requires the current bytes");
  assert.equal(app.cached(fish), undefined, "unchanged art is not duplicated in the new release");
  const restarted = bootWorker({ stores });
  await restarted.install();
  assert.equal(restarted.writes.length, 0, "reinstalling a committed release does not rewrite it");
  await restarted.activate();
  for (const url of [fish, css, map, unrelatedOnly]) {
    assert.equal(await (await restarted.fetch(url)).text(), bodyFor(url));
  }
  assert.equal(await (await restarted.fetch("./?offline", { mode: "navigate" })).text(), bodyFor("./index.html"));
  for (const file of spriteFiles) {
    assert.deepEqual(Buffer.from(await (await restarted.fetch(file)).arrayBuffer()), spriteBytes.get(file));
  }
  assert.deepEqual(restarted.requests.map(({request}) => assetPath(request)), ["current-release.json"],
    "only the canonical launch checks the network");
  const previousCache = stores.get(baseline);
  assert.equal(await previousCache.get(new URL(map, scope).href).clone().text(), "stale map at the same URL");
  assert.equal(await previousCache.get(new URL("./index.html", scope).href).clone().text(), "v252-85 game");
});

test("retry after a partial update retains the old release and commits only verified files", async () => {
  const stores = new Map(), app = bootWorker({ stores });
  const baseline = "nushi-tsuri-v252-shiokakure-display-252-85";
  const changed = "./assets/marsh-bridge-north.webp";
  app.seed(baseline, "./index.html", "playable old release");
  app.state.network = async request => assetPath(request) === assetPath(changed)
    ? new Response("wrong image", { status: 200 }) : assetResponse(request);
  await assert.rejects(app.install());
  assert.ok(!stores.get(app.name)?.size);
  const retry = bootWorker({ stores });
  retry.state.network = async request => assetResponse(request);
  await retry.install();
  retry.state.network = async () => { throw new TypeError("Offline"); };
  assert.equal(await (await retry.fetch(changed)).text(), bodyFor(changed));
  assert.equal(await stores.get(baseline).get(new URL("./index.html", scope).href).clone().text(), "playable old release");
});

// The first published v252-92 worker committed just this core index. Simulate
// an installation upgraded from v85: some pointers still refer to the v85 cache.
function seedPublishedCore(app) {
  const previous = "nushi-tsuri-v252-shiokakure-display-252-85";
  const files = {};
  for (const resource of app.coreAssets) {
    const file = assetPath(resource);
    if (files[file]) continue;
    const owner = file.startsWith("assets/") ? previous : app.name;
    const url = new URL(file === "index.html" ? app.entry : resource, scope).href;
    app.seed(owner, url, bodyFor(resource));
    files[file] = [owner, url];
  }
  const index = JSON.stringify({build: app.build, files});
  app.seed(app.name, "./__offline_release_index__", index);
  return index;
}

test("an existing v252-92 installs only missing sprite bytes and keeps its core index", async () => {
  const stores = new Map(), app = bootWorker({stores});
  const index = seedPublishedCore(app);
  app.seed(app.name, spriteFiles[0], assetResponse(spriteFiles[0]));
  const originalKeys = [...stores.get(app.name).keys()];
  app.state.network = async request => assetResponse(request);
  await app.install();
  assert.deepEqual(new Set(app.requests.map(({request}) => assetPath(request))), new Set(spriteFiles.slice(1)));
  assert.deepEqual([...stores.get(app.name).keys()], originalKeys);
  assert.equal(await app.cached("./__offline_release_index__").text(), index);
  const restarted = bootWorker({stores});
  await restarted.install();
  await restarted.activate();
  for (const file of spriteFiles) {
    assert.deepEqual(Buffer.from(await (await restarted.fetch(file)).arrayBuffer()), spriteBytes.get(file));
  }
  assert.equal(await (await restarted.fetch("./", {mode: "navigate"})).text(), bodyFor("./index.html"));
  assert.deepEqual(restarted.requests.map(({request}) => assetPath(request)), ["current-release.json"]);
  assert.equal(restarted.writes.length, 0);
});

test("a failed sprite-only update preserves a committed v252-92 and can be retried", async () => {
  for (const failure of ["network", "corrupt", "quota"]) {
    const stores = new Map(), app = bootWorker({stores});
    const index = seedPublishedCore(app);
    const last = spriteFiles.at(-1);
    if (failure === "quota") app.state.failWrite = last;
    app.state.network = async request => {
      if (assetPath(request) === last) {
        if (failure === "network") throw new TypeError("Offline");
        if (failure === "corrupt") return new Response("wrong sprite", {headers: {"Content-Type": "image/svg+xml"}});
      }
      return assetResponse(request);
    };
    await assert.rejects(app.install(), undefined, failure);
    assert.ok(!stores.get(app.spriteCache)?.size, failure + ": incomplete sprite cache removed");
    assert.equal(await app.cached("./__offline_release_index__").text(), index);
    assert.equal(app.state.claimed, false);
    assert.equal(app.state.skippedWaiting, false);
    const retry = bootWorker({stores});
    assert.equal(await (await retry.fetch("./", {mode: "navigate"})).text(), bodyFor("./index.html"));
    assert.equal(await (await retry.fetch("./assets/fish-aji-v68.png")).text(), bodyFor("./assets/fish-aji-v68.png"));
    const beforeInstall = retry.requests.length;
    retry.state.network = async request => assetResponse(request);
    await retry.install();
    assert.ok(retry.requests.slice(beforeInstall).every(({request}) => spriteFiles.includes(assetPath(request))), "retry install fetches only sprites");
    assert.deepEqual(Buffer.from(await (await retry.fetch(last)).arrayBuffer()), spriteBytes.get(last));
  }
});

test("a missing sprite during a v85 upgrade rolls back both new caches and leaves v85 playable", async () => {
  const app = bootWorker(), previous = "nushi-tsuri-v252-shiokakure-display-252-85";
  app.seed(previous, "./index.html", "original page");
  app.seed(previous, spriteFiles[0], assetResponse(spriteFiles[0]));
  app.state.network = async request => {
    if (assetPath(request) === spriteFiles.at(-1)) throw new TypeError("Offline");
    return assetResponse(request);
  };
  await assert.rejects(app.install());
  assert.ok(!app.stores.get(app.name)?.size);
  assert.ok(!app.stores.get(app.spriteCache)?.size);
  const old = app.stores.get(previous);
  assert.equal(await old.get(new URL("./index.html", scope).href).clone().text(), "original page");
  assert.deepEqual(Buffer.from(await old.get(new URL(spriteFiles[0], scope).href).clone().arrayBuffer()), spriteBytes.get(spriteFiles[0]));
});

test("optional artwork is available offline only at its exact old asset URL with the right media type", async () => {
  const app = bootWorker();
  const old = "nushi-tsuri-v252-shiokakure-display-252-85";
  const url = "./assets/earlier-optional.png?v=old";
  app.seed(old, url, new Response("old art", {headers: {"Content-Type": "image/png"}}));
  app.seed(old, "./assets/incorrect.png", new Response("<html>", {headers: {"Content-Type": "text/html"}}));
  app.seed(old, "./assets/partial.png", new Response("partial", {status: 206, headers: {"Content-Type": "image/png"}}));
  app.seed(old, "./obsolete.js", new Response("old script", {headers: {"Content-Type": "application/javascript"}}));
  app.seed("another-game-v1", "./assets/unrelated.png", new Response("unrelated", {headers: {"Content-Type": "image/png"}}));
  assert.equal(await (await app.fetch(url)).text(), "old art");
  for (const missing of ["./assets/earlier-optional.png?v=new", "./assets/incorrect.png", "./assets/partial.png", "./obsolete.js", "./assets/unrelated.png"]) {
    assert.equal((await app.fetch(missing)).type, "error", missing);
  }
  const unversioned = "./assets/unversioned.png";
  app.seed(old, unversioned, new Response("old", {headers: {"Content-Type": "image/png"}}));
  app.state.network = async () => new Response("updated online image", {headers: {"Content-Type": "image/png"}});
  assert.equal(await (await app.fetch(unversioned)).text(), "updated online image");
});

test("activation preserves all old caches while resource lookup stays isolated", async () => {
  const app = bootWorker();
  app.seed("another-game-v1", "./assets/fish.png", "another game's fish");
  app.seed("nushi-tsuri-v156-old", "./index.html", "old game");
  app.seed(app.name, "./index.html", "current game");
  await app.activate();
  assert.equal(app.stores.has("another-game-v1"), true);
  assert.equal(app.stores.has("nushi-tsuri-v156-old"), true);
  assert.equal(app.stores.has(app.name), true);
  assert.equal(app.state.claimed, false);
  app.state.network = async () => new Response("correct fish");
  assert.equal(await (await app.fetch("./assets/fish.png")).text(), "correct fish");
  assert.equal(app.requests.length, 1);
});

test("a late old-worker response stays isolated while its original cache remains intact", async () => {
  const stores = new Map(), current = bootWorker({ stores });
  const oldCss = "./compact-ui.css?v=251-5";
  const newCss = current.coreAssets.find(url => url.startsWith("./compact-ui.css?"));
  const previous = bootWorker({
    stores,
    workerSource: fs.readFileSync(path.join(__dirname, "fixtures/prior-sw-252-65.js"), "utf8"),
  });
  previous.seed(previous.name, oldCss, "old CSS");
  previous.seed(previous.name, "./retirement-sentinel", "must survive");
  current.state.network = async request => assetResponse(request);
  await current.install();
  current.state.network = async () => { throw new TypeError("Offline"); };
  let started, finish;
  const networkStarted = new Promise(resolve => { started = resolve; });
  const responseReady = new Promise(resolve => { finish = resolve; });
  previous.state.network = async () => { started(); await responseReady; return new Response("late old-worker response"); };
  const inFlight = previous.fetch("./late-request.png");
  await networkStarted;
  await current.activate();
  assert.ok(current.deletions.every(name => name === current.name || name === current.spriteCache), "other caches survive activation");
  assert.equal(current.state.claimed, false);
  assert.equal(stores.has(previous.name), true);
  finish();
  assert.equal(await (await inFlight).text(), "late old-worker response");
  assert.equal(await previous.cached(oldCss).text(), "old CSS");
  assert.equal(await previous.cached("./retirement-sentinel").text(), "must survive");
  assert.equal(await (await current.fetch(newCss)).text(), bodyFor(newCss));
  assert.equal((await current.fetch("./late-request.png")).type, "error", "new worker never reads old-worker writes");
  assert.equal((await current.fetch(oldCss)).type, "error", "new worker never reads preserved old CSS");
});

test("navigation keeps the installed release when no verified update is available", async () => {
  const app = bootWorker();
  app.state.network = async request => assetResponse(request);
  await app.install();
  const writes = app.writes.length;
  for (const status of [200, 404, 503]) {
    app.state.network = async () => new Response("different page", { status });
    assert.equal(await (await app.fetch("./", {mode: "navigate"})).text(), bodyFor("./index.html"));
  }
  app.state.network = async () => { throw new TypeError("Offline"); };
  assert.equal(await (await app.fetch("./index.html", {mode: "navigate"})).text(), bodyFor("./index.html"));
  assert.equal(app.writes.length, writes, "server or error pages never replace the installed page");
  assert.equal((await bootWorker().fetch("./", { mode: "navigate" })).type, "error");
});

test("canonical launches serve a strictly newer verified page without replacing the offline entry", async () => {
  const app = bootWorker();
  seedPublishedCore(app);
  const [, major, minor] = /release-(\d+)-(\d+)\.html/.exec(app.entry);
  const next = `./release-${major}-${Number(minor) + 1}.html`;
  const page = "<!doctype html><title>next release</title>";
  const sha256 = createHash("sha256").update(page).digest("hex");
  app.state.network = async request => {
    assert.equal(request.cache, "no-store");
    assert.equal(request.redirect, "error");
    assert.equal(request.mode, "same-origin");
    if (request.url === new URL("current-release.json", scope).href) return Response.json({entry:next, sha256});
    assert.equal(request.url, new URL(next, scope).href);
    return new Response(page, {headers:{"Content-Type":"text/html; charset=utf-8"}});
  };
  for (const url of ["./", "./index.html?slot=1", "./"]) {
    assert.equal(await (await app.fetch(url, {mode:"navigate"})).text(), page);
  }
  const requests = app.requests.length;
  assert.equal(await (await app.fetch(app.entry, {mode:"navigate"})).text(), bodyFor("./index.html"));
  assert.equal(app.requests.length, requests, "an explicit installed entry skips discovery");
  assert.equal(app.writes.length, 0);
});

test("old, malformed, foreign or mismatched releases fall back to the installed document", async () => {
  const app = bootWorker();
  seedPublishedCore(app);
  const [, major, minor] = /release-(\d+)-(\d+)\.html/.exec(app.entry);
  const next = `./release-${Number(major) + 1}-0.html`;
  const previous = Number(minor) > 0 ? `./release-${major}-${Number(minor) - 1}.html` : "./release-0-0.html";
  const sha256 = "0".repeat(64);
  for (const [entry, hash, expectedRequests] of [
    [next, sha256, 2], [next, "abc", 1], [app.entry, sha256, 1], [previous, sha256, 1],
    [`https://other.test/${next.slice(2)}`, sha256, 1], ["../release-999-0.html", sha256, 1],
    [next + "?other=page", sha256, 1],
  ]) {
    const before = app.requests.length;
    app.state.network = async request => assetPath(request) === "current-release.json"
      ? Response.json({entry, sha256:hash}) : new Response("unverified page", {headers:{"Content-Type":"text/html"}});
    assert.equal(await (await app.fetch("./", {mode:"navigate"})).text(), bodyFor("./index.html"));
    assert.equal(app.requests.length - before, expectedRequests);
  }
});

test("a stalled release check is aborted and the offline game launches", async () => {
  const app = bootWorker();
  seedPublishedCore(app);
  app.state.network = request => new Promise((_, reject) =>
    request.signal.addEventListener("abort", () => reject(request.signal.reason), {once:true}));
  assert.equal(await (await app.fetch("./", {mode:"navigate"})).text(), bodyFor("./index.html"));
  assert.equal(app.requests.length, 1);
  assert.equal(app.requests[0].request.signal.aborted, true);
});

test("offline assets never receive HTML; cached assets work and partial/error responses stay uncached", async () => {
  const app = bootWorker();
  app.seed(app.name, "./index.html", "<!doctype html>game");
  app.seed(app.name, "./assets/known.png?v=1", new Response("cached fish", {headers: {"Content-Type": "image/png"}}));
  assert.equal(await (await app.fetch("./assets/known.png?v=1")).text(), "cached fish");
  assert.equal(app.requests.length, 0);
  for (const file of ["fish.png", "water.mp3"])
    assert.equal((await app.fetch(`./assets/${file}`)).type, "error");
  for (const status of [206, 404, 503]) {
    app.state.network = async () => new Response("partial or failed", { status });
    assert.equal((await app.fetch("./assets/water.mp3")).status, status);
    assert.equal(app.cached("./assets/water.mp3"), undefined);
  }
  app.state.network = async () => new Response("complete audio", {headers: {"Content-Type": "audio/mpeg"}});
  assert.equal(await (await app.fetch("./assets/water.mp3")).text(), "complete audio");
  app.state.network = async () => { throw new TypeError("Offline"); };
  assert.equal(await (await app.fetch("./assets/water.mp3")).text(), "complete audio");
  assert.equal(app.writes.length, 1);
});

test("an uncached pinned asset requires the release bytes even for online recovery", async () => {
  const app = bootWorker();
  const fish = "./assets/fish-aji-v68.png";
  app.state.network = async () => new Response("incorrect online bytes");
  assert.equal((await app.fetch(fish)).type, "error");
  app.state.network = async request => assetResponse(request);
  assert.equal(await (await app.fetch(fish)).text(), bodyFor(fish));
});

test("cache failures cannot discard successful network responses or reject worker lifetime promises", async () => {
  for (const failure of ["failOpen", "failWrite"]) {
    const app = bootWorker();
    app.state[failure] = true;
    app.state.network = async request => assetResponse(request);
    for (const resource of ["./index.html", "./assets/fish.png"])
      assert.equal(await (await app.fetch(resource)).text(), bodyFor(resource), `${failure}: ${resource}`);
    assert.equal(app.writes.length, 0);
  }
});

test("POST, cross-origin and out-of-scope requests pass through without cache interception", async () => {
  const app = bootWorker();
  assert.equal(await app.fetch("./index.html", { method: "POST" }), undefined);
  assert.equal(await app.fetch("https://other.test/index.html", { mode: "navigate" }), undefined);
  assert.equal(await app.fetch("https://game.test/nushi-tsuri-other/index.html"), undefined);
  assert.equal(app.requests.length, 0);
  assert.equal(app.writes.length, 0);
});

test("noncanonical navigations never overwrite or receive the canonical offline fallback", async () => {
  const app = bootWorker();
  app.state.network = async request => assetResponse(request);
  await app.install();
  app.state.network = async () => new Response("other page");
  for (const url of ["./village-release-rehearsal.html", "./nested/index.html", "./not-found"]) {
    assert.equal(await (await app.fetch(url, { mode: "navigate" })).text(), "other page");
    assert.equal(await (await app.fetch("./", {mode: "navigate"})).text(), bodyFor("./index.html"));
  }
  app.state.network = async () => { throw new TypeError("Offline"); };
  assert.equal((await app.fetch("./uncached-page", { mode: "navigate" })).type, "error");
  assert.equal(await (await app.fetch("./?v=252-67", { mode: "navigate" })).text(), bodyFor("./index.html"));
});
