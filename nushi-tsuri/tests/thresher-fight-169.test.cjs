'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {createCanvas, loadImage} = require('@napi-rs/canvas');
const art = require('./fixtures/current-fish-art.cjs');

async function thresher(id) {
  const atlas = await loadImage(path.join(__dirname, '..', art.assets(id)[0]));
  const ctx = createCanvas(448,224).getContext('2d');
  return (yaw, swimFrame, swimDrive, turnBank=0) => {
    const pose = {swimFrame, swimDrive, turnBank, elevated:true, swimEffort:1.6};
    assert.ok(art.draw(ctx, atlas, id, 7, yaw, () => atlas, pose));
    const [u,v] = art.fightLip(id, art.pose(id,7,yaw,true));
    const lip = ctx.getImageData(Math.floor(u*448)-2, Math.floor(v*224)-2, 5,5).data;
    assert.ok(lip[51] >= 150, id+' upper jaw at '+yaw);
    return {lip, pixels:new Uint32Array(ctx.getImageData(0,0,448,224).data.buffer)};
  };
}

function upperEdge(pixels, start, end) {
  for (let y=0;y<224;y++) {
    for (let x=start;x<end;x++) if ((pixels[y*448+x]>>>24)>100) return y;
  }
  assert.fail('Missing upper lobe or peduncle in '+start+'..'+end);
}

for (const id of ['onagazame','onagazameViolet']) {
  test(id+' keeps the hook fixed through every yaw and rests at zero drive', async () => {
    const draw = await thresher(id);
    for (let i=0;i<=96;i++) {
      const yaw = i/16;
      assert.deepEqual(draw(yaw,.75,.18,1).lip, draw(yaw,5.75,.97,-1).lip);
    }
    for (const yaw of [0,1.5,3,4.5,6]) {
      assert.deepEqual(draw(yaw,1,0,1).pixels, draw(yaw,5,0,-1).pixels);
    }
  });

  test(id+' loads the joint before the tip and whips farther on a run', async () => {
    const draw = await thresher(id);
    const stroke = drive => {
      const tips=[], roots=[];
      for (let i=0;i<16;i++) {
        const {pixels} = draw(0,i/2,drive);
        tips.push(upperEdge(pixels,0,90));
        roots.push(upperEdge(pixels,218,224));
      }
      return {tips,roots};
    };
    const calm = stroke(.16), run = stroke(1);
    const range = v => Math.max(...v)-Math.min(...v);
    const peak = v => v.indexOf(Math.max(...v));
    assert.ok(range(run.tips)>range(calm.tips)+15);
    assert.ok(range(run.roots)>4 && range(run.tips)>2*range(run.roots));
    assert.ok(peak(run.tips)>peak(run.roots),'bend reaches the end after the root');
    assert.deepEqual(draw(0,0,1).pixels,draw(0,8,1).pixels);
  });
}
