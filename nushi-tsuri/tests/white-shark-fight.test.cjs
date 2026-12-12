const test = require('node:test');
const assert = require('node:assert/strict');
const {createCanvas} = require('@napi-rs/canvas');
const camera = require('./fixtures/current-game-scripts.cjs').load('white-shark');

function hook(lure=false) {
  const classes = new Set();
  const scene = {clientWidth:640,clientHeight:320,
    classList:{add:c=>classes.add(c), remove:c=>classes.delete(c)}};
  const canvas = createCanvas(640,320);
  const state = camera.begin(scene, canvas, 2300, lure);
  const tones = [];
  const tick = (ms, course=6, reduced=false) =>
    camera.tick(state,2300+ms,course,reduced,tone=>tones.push(tone.frequency));
  return {state, classes, scene, canvas, tick, tones};
}

test('a single approach turns the hooked fish toward the camera then smoothly releases it to its current course', () => {
  const {state, classes, scene, canvas, tick, tones} = hook();
  assert.ok(classes.has('white-shark-fight'));
  const distant = tick(0);
  assert.equal(distant.heading,3);
  assert.ok(distant.light<.2);
  for (const t of [380,380,490,600,630,920,928]) tick(t);
  const shot=tick(1010);
  assert.equal(shot.heading,3);
  assert.ok(shot.light>1);
  assert.deepEqual(tones.filter((_,index)=>index%2===0),[116,98,154]);
  const fish={offsetWidth:208,offsetHeight:104};
  for (const [x,y] of [[70,60],[20,50]]) {
    const pose={displayScale:1,offsetX:-1,offsetY:5,rotation:12,displayFacing:-1};
    camera.frame(pose,shot,fish,scene,x,y);
    assert.ok(Math.abs(x/100+pose.offsetX/640-shot.x)<1e-6);
    assert.ok(Math.abs(y/100+pose.offsetY/320-shot.y)<1e-6);
    assert.ok(pose.displayScale>2 && pose.displayScale*104<320);
    assert.equal(pose.displayFacing,1);
  }
  assert.ok(tick(1445,0).heading<2);
  assert.equal(tick(1789,1.5).heading,1.5);
  assert.equal(tick(1790),null);
  assert.equal(tick(4000),null);
  assert.ok(canvas.hidden && state.done);
  // Deep water persists after the approach until landing or escape.
  assert.ok(classes.has('white-shark-fight'));
  camera.end(scene,state);
  assert.equal(classes.size,0);
});

test('lure entry respects initial heading, skips stale audio and cleans up on early exit', () => {
  const {state, classes, scene, canvas, tick, tones} = hook(true);
  assert.equal(tick(0).heading,6);
  assert.equal(tick(790).heading,3);
  assert.equal(tones.length,0);
  camera.end(scene,state);
  assert.ok(canvas.hidden && !classes.size);
  assert.equal(tick(930),null);
  assert.equal(tones.length,0);
});

test('reduced motion skips the rush and the accompanying sound even if the preference changes later', () => {
  const {state,canvas,tick,tones} = hook();
  assert.equal(tick(0,0,true),null);
  assert.equal(tick(380),null);
  assert.ok(canvas.hidden && state.done);
  assert.deepEqual(tones,[]);
});
