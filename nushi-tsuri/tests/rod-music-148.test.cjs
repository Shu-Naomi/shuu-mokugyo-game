'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const scripts = require('./fixtures/current-game-scripts.cjs');
const sound = scripts.load('soundscape');
const {legendary} = scripts.load('regional-nushi');
const {isShark} = scripts.load('aquarium-mutations');
const sharks = [
  'oomejirozame', 'aosame', 'yoshikirizame', 'itachizame',
  'onagazame', 'torafuzame', 'shumokuzame', 'nishiondenzame',
];
const themes = {
  funa:'rod-normal', nushi:'rod-nushi', streamNushi:'rod-nushi',
  ...Object.fromEntries(sharks.map(id => [id, 'rod-shark'])),
  hoojirozame:'rod-white-shark', kurouzu:'rod-kurouzu',
};
function fight(fishId, tournament) {
  return {active:true, fishing:true, phase:'fight', fightMode:'rod', zone:'lake',
    fishId, shark:isShark(fishId), legendary:legendary(fishId), tournament};
}

test('rod fights distinguish all eight sharks, great white and Kurouzu even during tournaments', () => {
  for (const [fishId, music] of Object.entries(themes)) {
    for (const tournament of [null, 'lakeFuna', 'lakeMasters']) {
      const state = fight(fishId, tournament);
      assert.deepEqual(sound.selectScene(state), {music, birds:null}, fishId);
      assert.deepEqual(sound.selectScene({...state, paused:true}), {music:null, birds:null});
      assert.deepEqual(sound.selectScene({...state, active:false}), {music:null, birds:null});
    }
  }
});

test('gauge, classic, surface and landing scenes keep their usual soundtracks', () => {
  const surface = ['prep', 'cast', 'cast-flight', 'wait', 'bite'];
  for (const fishId of Object.keys(themes)) {
    for (const [tournament, music] of [[null, null], ['lakeFuna', 'tournament-lake'], ['lakeMasters', 'tournament-masters']]) {
      const state = fight(fishId, tournament);
      for (const fightMode of ['gauge', 'nushi']) {
        assert.deepEqual(sound.selectScene({...state, fightMode}), {music, birds:null});
      }
      for (const phase of [...surface, 'lure', 'interest', 'escape', 'landing', 'catch']) {
        const birds = surface.includes(phase) ? 'lakeBirds' : null;
        assert.deepEqual(sound.selectScene({...state, phase}), {music, birds}, phase);
      }
    }
    assert.equal(sound.selectScene({...fight(fishId), fishing:false, season:'summer'}).music, 'map-summer');
  }
});

function audioContext() {
  const gain = {setValueAtTime(){}, linearRampToValueAtTime(){}, cancelAndHoldAtTime(){}};
  const offsets = [];
  return {state:'running', currentTime:0, offsets,
    createGain:() => ({gain, connect(){}, disconnect(){}}),
    createBufferSource:() => ({connect(){}, disconnect(){}, stop(){}, start(_, offset){offsets.push(offset);}}),
  };
}

test('preloading is silent, shares pending audio with a strike and allows retry after a miss', async () => {
  const ctx = audioContext(), loads = [];
  const player = sound.createMusicPlayer({load:async (_, src) => {
    loads.push(src);
    if (loads.length === 1) throw Error('offline');
    return {duration:40};
  }});
  const shark = 'rod-shark', white = 'rod-white-shark';
  assert.equal(await player.preload(shark, ctx), false);
  assert.equal(await player.set(shark, ctx, {}), true);
  const pending = player.preload(white, ctx);
  assert.equal(player.stats().desired, shark);
  const started = player.set(white, ctx, {});
  assert.deepEqual(await Promise.all([pending, started]), [true, true]);
  assert.deepEqual(loads, [shark, shark, white].map(id => sound.tracks[id].src));
  player.stop();
  assert.equal(await player.preload(white, ctx), true);
  assert.equal(player.stats().playing, null);
  assert.equal(ctx.offsets.length, 2);
  player.dispose();
});

test('a great white resumes after pause but restarts its intro on a new hook, even with effects off', async () => {
  const app = require('./game-harness.cjs').boot(), w = app.window;
  const ctx = audioContext(), player = sound.createMusicPlayer({load:async () => ({duration:40})});
  let queued;
  try {
    Object.assign(w.eval('backgroundMusic'), player, {
      set:id => queued = player.set(id, ctx, {}),
      preload:id => player.preload(id, ctx),
    });
    w.eval(`lakeEffects.reward=0;gameAudio.unlocked=true;s.soundEnabled=true;s.fightMode='rod';
      pick=()=>fish.find(f=>f.id==='hoojirozame')`);
    const hook = async () => {
      w.eval(`cast(fishingSpots[0]);beginFishing();battle.cast=78;launchSurfaceCast();
        settleSurfaceCast();startFight();releaseBattleAction();clearInterval(timer);stopBattleFishArt()`);
      await queued;
      assert.equal(player.stats().playing, 'rod-white-shark');
    };
    await hook();
    ctx.currentTime += 4.5;
    w.pauseBattle();
    assert.equal(player.stats().playing, null);
    w.resumeBattle();
    await queued;
    assert.equal(ctx.offsets.at(-1), 4.5);
    w.endBattle();
    await hook();
    assert.equal(ctx.offsets.at(-1), 0);
    assert.deepEqual(app.errors, []);
  } finally { player.dispose(); app.dispose(); }
});

test('the deployed soundscape adds five distinct, decodable loops pinned for offline play', () => {
  const base = require('../music-tracks.js');
  const ids = [...new Set(Object.values(themes))];
  assert.equal(Object.keys(base).length, 16);
  assert.deepEqual(Object.keys(sound.tracks).sort(), [...Object.keys(base), ...ids].sort());
  for (const [id, track] of Object.entries(base)) assert.deepEqual(sound.tracks[id], track);

  const root = path.join(__dirname, '..');
  const {assertPageAsset, assertCached} = require('./release-assets.cjs').releaseAssets();
  assertPageAsset(scripts.file('soundscape'));
  const {expectedPrecache} = require('./browser-release.cjs');
  const self = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, expectedPrecache), 'utf8'), {self});
  const recordings = new Set();
  for (const id of ids) {
    const track = sound.tracks[id];
    assert.equal(track.src, `assets/audio/music-v252-148/${id}.mp3`);
    assert.ok(track.title.trim(), id);
    assertCached(track.src);
    const file = path.join(root, track.src);
    const hash = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    assert.equal(self.SHU_VILLAGE_DIGESTS[track.src], hash, id + ' offline digest');
    const pcm = execFileSync('ffmpeg', ['-v','error','-xerror','-i',file,'-f','s16le','-ac','1','-ar','8000','pipe:1'],
      {maxBuffer:4*1024*1024});
    assert.ok(Math.abs(pcm.length / 16000 - track.duration) < .12, id + ' loop length');
    let energy = 0;
    for (let i = 0; i < pcm.length; i += 2) energy += (pcm.readInt16LE(i) / 32768) ** 2;
    assert.ok(Math.sqrt(energy / (pcm.length / 2)) > .01, id + ' audible loop');
    recordings.add(createHash('sha256').update(pcm).digest('hex'));
  }
  assert.equal(recordings.size, ids.length);
});
