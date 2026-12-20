const { test } = require("node:test");
const assert = require("node:assert/strict");
const T = require("../tournament-252-156.js");
const legacy = require("../tournament.js");
const funa = hundredths => ({ fishId: "funa", hundredths });
function cast(t, fish, zone="lake") {
  assert.equal(T.commitCast(t, zone), true);
  assert.equal(T.commitCast(t, zone), false);
  const result = T.finishCast(t, fish);
  assert.equal(T.finishCast(t, fish), "none");
  return result;
}
const reload = t => T.normalize(JSON.parse(JSON.stringify(t)));

test("12 throws automatically count the five longest funa including a last-cast upgrade", () => {
  let t = T.create("lakeFuna", 1420, 33);
  assert.equal(T.maxCasts(t), 12);
  assert.equal(T.commitCast(t, "sea"), false);
  for (const n of [1800, 2500, 1500, 2000, 1999]) assert.equal(cast(t, funa(n)), "kept");
  assert.equal(cast(t, funa(800)), "belowCut");
  assert.equal(cast(t, {fishId:"koi", hundredths:8900}), "none");
  assert.equal(cast(t, null), "none");
  t = reload(t);
  for (const n of [3000, 2222, 2700]) cast(t, funa(n));
  assert.equal(t.phase, "active");
  assert.equal(T.remaining(t), 10);
  assert.equal(cast(t, funa(3150)), "kept");
  assert.equal(t.phase, "result");
  assert.equal(t.pending, null);
  assert.deepEqual(reload(t).creel, [3150,3000,2700,2500,2222].map(funa));
  assert.equal(T.score(t.creel).total, 13572);
  assert.equal(T.canCast(t, "lake"), false);
  assert.equal(T.resultReward(t).trophy, true);
});

test("old nine-throw saves keep their final choice and records, new masters still choose", () => {
  const a = legacy.create("lakeFuna", 980, 6);
  for(let i=1; i<=9; i++){
    legacy.commitCast(a, "lake");
    legacy.finishCast(a, i>5 && i<9 ? null : funa(i*200+1500));
  }
  const t = reload(a);
  assert.equal(T.maxCasts(t), 9);
  assert.deepEqual(t.pending, a.pending);
  assert.equal(T.choose(t, 0), true);
  assert.equal(t.phase, "result");
  assert.equal(T.remaining(t), 0);
  assert.equal(T.recordResult(null, t, 1200).lakeFuna.completed, 1);
  const masters = T.create("lakeMasters", 1000, 6);
  for(let i=0; i<6; i++) cast(masters, funa(1800+i));
  assert.deepEqual(reload(masters).pending, funa(1805));
});

test("3 sea attempts compare only the best shark, never a general fish or legendary", () => {
  let t = T.create("seaShark", 3200, 42);
  assert.equal(T.sceneMinutes(t, 3200), 2*1440+1020);
  assert.equal(T.maxCasts(t), 3);
  assert.equal(T.commitCast(t, "lake"), false);
  assert.equal(cast(t, {fishId:"oomejirozame", hundredths:25010}, "sea"), "kept");
  t = reload(t);
  assert.equal(cast(t, {fishId:"kurouzu", hundredths:99000}, "sea"), "none");
  const shark={fishId:"hoojirozame", hundredths:49001};
  assert.equal(cast(t, shark, "sea"), "kept");
  assert.equal(T.canCast(t, "sea"), false);
  assert.equal(t.phase, "result");
  assert.deepEqual(reload(t).creel, [shark]);
  assert.equal(T.standings(t).length, 4);
  const records=T.recordResult(null, t, 3230);
  assert.equal(records.seaShark.bestTotal, 49001);
  assert.equal(records.seaShark.wins, 1);
  assert.equal(records.lakeFuna.wins, 0);
  assert.equal(T.normalizeRecords(records).seaShark.bestLargest, 49001);
});

test("leaving during the last cast spends the attempt, no new fish or automatic win", () => {
  const t=T.create("seaShark", 0, 1);
  cast(t, null, "sea");
  cast(t, {fishId:"katsuo",hundredths:8100}, "sea");
  T.commitCast(t, "sea");
  const saved=reload(t);
  assert.equal(saved.phase,"result");
  assert.deepEqual(saved.creel,[]);
  assert.equal(T.resultReward(saved).tier,"participation");
});

test("only a committed event cast boosts eligible target weights, no new habitats", () => {
  assert.equal(T.targetMultiplier(null, "lake", "funa"), 1);
  const t=T.create("lakeFuna", 0);
  assert.equal(T.targetMultiplier(t, "lake", "funa"), 1);
  T.commitCast(t, "lake");
  assert.ok(T.targetMultiplier(t, "lake", "funa")>1);
  assert.equal(T.targetMultiplier(t, "lake", "moroko"), 1);
  assert.equal(T.targetMultiplier(t, "river", "funa"), 1);
  T.finishCast(t);
  assert.equal(T.targetMultiplier(t, "lake", "funa"), 1);
  const sea=T.create("seaShark", 0);
  T.commitCast(sea, "sea");
  for(const id of ["aosame","itachizame","torafuzame","oomejirozame","onagazame","hoojirozame","shumokuzame","nishiondenzame","yoshikirizame"])
    assert.ok(T.targetMultiplier(sea, "sea", id)>1);
  assert.equal(T.targetMultiplier(sea, "sea", "kurouzu"), 1);
  assert.equal(T.targetMultiplier(sea, "sea", "buri"), 1);
});
