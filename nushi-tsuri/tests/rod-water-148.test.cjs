'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {createCanvas} = require('@napi-rs/canvas');
const water = require('./fixtures/current-game-scripts.cjs').load('rod-water');

function pixels(canvas) {
  return Buffer.from(canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data);
}
function footprint(canvas) {
  const rgba=pixels(canvas);
  let mass=0, x=0, y=0;
  for(let i=0;i<rgba.length;i+=4){
    const alpha=rgba[i+3]/255;
    mass+=alpha;
    x+=alpha*((i/4)%canvas.width);
    y+=alpha*Math.floor(i/4/canvas.width);
  }
  return {mass,x:x/mass/canvas.width,y:y/mass/canvas.height};
}

test('rod terrain is visible on the escape side and anchored from tell through run',()=>{
  const canvas=createCanvas(844,352);
  for(const terrain of ['weed','reef','mud','rapid','dark','tide']){
    const bottom=['weed','reef','mud'].includes(terrain);
    for(const dir of bottom?['up']:['left','right']){
      const d={terrain,dir,phase:'tell',event:'terrain'};
      const battle={x:43,y:32,rodDuel:d};
      water.draw(canvas,battle,600,true);
      const click=footprint(canvas);
      assert.ok(click.mass>1500,terrain);
      if(bottom) assert.ok(click.y>.64,terrain);
      else assert.ok(dir==='left'?click.x>.67:click.x<.33,terrain);
      battle.x=81; battle.y=76; d.phase='run';
      water.draw(canvas,battle,605,true);
      const run=footprint(canvas);
      assert.ok(Math.hypot(run.x-click.x,run.y-click.y)<.02,terrain);
      d.phase='open';
      water.draw(canvas,battle,610,true);
      assert.ok(footprint(canvas).mass<click.mass*.2,terrain);
    }
  }
});

test('the whirlpool grows, rotates and clears immediately on landing or mode change',()=>{
  const canvas=createCanvas(800,320);
  const d={phase:'final',event:'vortex',progress:0,finale:true};
  const battle={x:40,y:38,rodDuel:d};
  water.draw(canvas,battle,1000,false);
  const entering=footprint(canvas).mass;
  d.progress=1;
  water.draw(canvas,battle,2900,false);
  assert.ok(footprint(canvas).mass>entering*3);
  const crest=pixels(canvas);
  water.draw(canvas,battle,3200,false);
  assert.ok(!pixels(canvas).equals(crest));
  d.phase='land';
  water.draw(canvas,battle,3201,false);
  assert.equal(footprint(canvas).mass,0);
  d.phase='tell';
  water.draw(canvas,battle,3202,false);
  assert.ok(footprint(canvas).mass>entering);
  water.draw(canvas,null,3203,false);
  assert.equal(footprint(canvas).mass,0);
});

test('reduced motion keeps the danger visible without time-based animation or battle writes',()=>{
  const canvas=createCanvas(780,320);
  const d=Object.freeze({phase:'final',event:'vortex',progress:0,finale:true});
  const battle=Object.freeze({x:48,y:30,rodDuel:d});
  water.draw(canvas,battle,200,true);
  const start=pixels(canvas);
  assert.ok(footprint(canvas).mass>10000);
  water.draw(canvas,battle,1900,true);
  assert.ok(pixels(canvas).equals(start));
  canvas.clientWidth=960; canvas.clientHeight=360;
  water.draw(canvas,battle,2300,true);
  assert.equal(canvas.width/canvas.height,960/360);
  assert.ok(footprint(canvas).mass>10000);
});
