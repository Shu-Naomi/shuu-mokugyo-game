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
const fight = {active:true, fishing:true, phase:'fight', fightMode:'rod', paused:false};
const fish = [
  ['funa', false, 'rod-normal'],
  ['nushi', true, 'rod-nushi'],
  ['streamNushi', true, 'rod-nushi'],
  ['kurouzu', true, 'rod-kurouzu'],
];

test('rod fights override the tournament score, with a separate theme for the black whirlpool', () => {
  for (const [fishId, legendary, music] of fish) {
    for (const tournament of [null, 'lakeFuna', 'lakeMasters']) {
      const state = {...fight, fishId, legendary, tournament};
      assert.deepEqual(sound.selectScene(state), {music, birds:null}, fishId);
      assert.deepEqual(sound.selectScene({...state, paused:true}), {music:null, birds:null});
      assert.deepEqual(sound.selectScene({...state, active:false}), {music:null, birds:null});
    }
  }
});

test('gauge, classic, surface and landing scenes keep their usual soundtracks', () => {
  const state = {...fight, fishId:'kurouzu', legendary:true, zone:'lake'};
  for (const [tournament, music] of [[null, null], ['lakeFuna', 'tournament-lake'], ['lakeMasters', 'tournament-masters']]) {
    for (const fightMode of ['gauge', 'nushi']) {
      assert.deepEqual(sound.selectScene({...state, tournament, fightMode}), {music, birds:null});
    }
    for (const phase of ['prep', 'cast', 'cast-flight', 'wait', 'bite', 'landing', 'catch']) {
      const birds = ['landing', 'catch'].includes(phase) ? null : 'lakeBirds';
      assert.deepEqual(sound.selectScene({...state, tournament, phase}), {music, birds}, phase);
    }
  }
  assert.equal(sound.selectScene({...state, fishing:false, season:'summer'}).music, 'map-summer');
});

test('the deployed soundscape adds three distinct, decodable loops pinned for offline play', () => {
  const base = require('../music-tracks.js');
  const ids = [...new Set(fish.map(([, , id]) => id))];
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
