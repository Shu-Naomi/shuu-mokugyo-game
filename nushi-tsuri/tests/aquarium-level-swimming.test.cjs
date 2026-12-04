const test = require('node:test');
const assert = require('node:assert/strict');
const current = require('./fixtures/current-game-scripts.cjs');
const aquarium = current.load('aquarium-life');
const species = Object.keys(current.load('fish-motion').profiles);

test('each species stays level for inspection while its body turns and swims', () => {
  for (const id of species) {
    const {speed, turnSeconds} = aquarium.gait(id);
    const wall = 4.2 / speed;
    const poses = [0, wall, wall + turnSeconds / 2, wall + turnSeconds].map(
      t => aquarium.inspection(id, t)
    );
    assert.ok(poses[1].x > poses[0].x, id + ' travels toward the wall');
    assert.ok(Math.abs(poses[2].yaw - Math.PI / 2) < 1e-9, id + ' turns face-on');
    for (const [i, pose] of poses.entries()) {
      assert.equal(pose.y, poses[0].y, id + ' keeps its viewing height');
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
    let moved = false;
    for (let i = 1; i <= 400; i++) {
      const pose = poseAt(i / 10);
      const dx = Math.abs(pose.x - last.x) / width;
      const dy = Math.abs(pose.y - last.y) / height;
      assert.ok(dy <= .02 * dx + 1e-9, id + ' depth tracks its path through the tank');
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
