const test = require('node:test');
const assert = require('node:assert/strict');
const current = require('./fixtures/current-game-scripts.cjs');
const aquarium = current.load('aquarium-life');
const motion = current.load('fish-motion');
const species = Object.keys(motion.profiles);

// Donko pauses between advances. Sample its turn by distance travelled,
// while still passing real elapsed seconds into the public inspection API.
function elapsedAt(id, target) {
  if (motion.travelClock(id, target) === target) return target;
  let low = 0, high = target + 1;
  while (motion.travelClock(id, high) < target && high < 120) high *= 2;
  for (let i = 0; i < 50; i++) {
    const mid = (low + high) / 2;
    if (motion.travelClock(id, mid) < target) low = mid;
    else high = mid;
  }
  return high;
}

test('each species stays in the inspection band and approaches the glass during its turn', () => {
  for (const id of species) {
    const {speed, turnSeconds} = aquarium.gait(id);
    const wall = 4.2 / speed;
    const poses = [0, wall, wall + turnSeconds / 2, wall + turnSeconds].map(
      t => aquarium.inspection(id, elapsedAt(id, t))
    );
    assert.ok(poses[1].x > poses[0].x, id + ' travels toward the wall');
    assert.ok(Math.abs(poses[2].yaw - Math.PI / 2) < 1e-9, id + ' turns face-on');
    for (const [i, pose] of poses.entries()) {
      const expectedY = [44.4, 41.6, 43, 44.4][i];
      assert.ok(Math.abs(pose.y - expectedY) < 1e-8, id + ' follows the projected arc');
      if (i) assert.ok(pose.swimFrame > poses[i - 1].swimFrame, id + ' keeps swimming');
    }
  }
});

test('unobstructed tank residents change depth gradually with travel and stay level at rest', () => {
  const width = 360, height = 205;
  for (const id of species) {
    const resident = {uid: id, species: id, length: 1800};
    const poseAt = t => aquarium.layout([resident], [], width, height, t, () => 2).poses[0];
    let last = poseAt(0);
    const {speed, bob, turnSeconds} = aquarium.gait(id);
    const rate = (last.bottomDweller ? .12 : .20) * speed;
    const turn = Math.max(.48 / rate, turnSeconds);
    const travel = Math.PI / rate - turn;
    const rise = .012 + .016 * Math.min(1, bob);
    const center = last.y / height; // starts halfway across the tank
    const floor = .78 - last.height / (2 * height);
    let moved = false;
    for (let i = 1; i <= 400; i++) {
      const pose = poseAt(i / 10);
      const dx = Math.abs(pose.x - last.x) / width;
      const dy = Math.abs(pose.y - last.y) / height;
      // Only remove the projected motion toward the glass. The residual
      // must still track horizontal travel, even near a head-on turn.
      const clock = motion.travelClock(id, i / 10);
      const {near} = aquarium.swimPass(clock + travel / 2, travel, turn, .32);
      const slope = (pose.x / width - .5) * .012 * Math.min(1, bob);
      const expected = Math.min(floor, center + rise * near + slope);
      assert.ok(Math.abs(pose.y / height - expected) < 1e-9, id + ' stays in its water column');
      const dt = clock - motion.travelClock(id, (i - 1) / 10);
      const maxRate = rise * Math.max(3 / travel, Math.PI / turn);
      assert.ok(dy <= maxRate * dt + .02 * dx + 1e-9, id + ' changes depth gradually');
      if (!dt) assert.equal(pose.y, last.y, id + ' stays level at rest');
      moved ||= dx > 1e-4;
      last = pose;
    }
    assert.ok(moved, id + ' covers horizontal ground');
  }
});

test('bottom dwellers can rise to feed and glide back to their own water column', () => {
  const resident = {uid: 'one', species: 'biwakoounamazu', length: 2600};
  const poseAt = (t, feeding) => aquarium.layout([resident], [], 360, 205, t, () => 3, feeding).poses[0];
  const at = 5, origin = poseAt(at);
  const feeding = {ids: ['one'], at, origins: {one: origin}};
  const bite = poseAt(at + 1, feeding);
  assert.equal(origin.bottomDweller, true);
  assert.equal(bite.bite, true);
  assert.ok(bite.y < origin.y - 205 * .25, 'swims up to the pellet');
  const after = poseAt(at + 4, feeding);
  assert.equal(after.y, poseAt(at + 4).y, 'returns to its original depth');
});
