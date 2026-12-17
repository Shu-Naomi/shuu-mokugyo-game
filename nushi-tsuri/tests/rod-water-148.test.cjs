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

const shot = Object.freeze({x:50,y:50,dir:'left',kind:'perfect',level:2,chain:1,at:100});
function renderSpark(spark=shot,now=234,reduced=false,x=50) {
  const canvas=createCanvas(480,216);
  const rodDuel=Object.freeze({phase:'open',event:'basic',spark});
  water.draw(canvas,Object.freeze({x,y:50,rodDuel}),now,reduced);
  return canvas;
}

test('the contact wave follows the rod direction and stays where the hit occurred',()=>{
  const left=renderSpark();
  assert.ok(footprint(left).x<.49);
  assert.ok(footprint(renderSpark({...shot,dir:'right'})).x>.51);
  assert.ok(footprint(renderSpark({...shot,dir:'up'})).y<.48);
  assert.ok(footprint(renderSpark({...shot,dir:'down'})).y>.52);
  assert.ok(pixels(left).equals(pixels(renderSpark(shot,234,false,84))));
});

test('a perfect counter, streak milestones and the vortex finish intensify the wake',()=>{
  const stages=[{kind:'good'}, {chain:1}, {chain:3}, {chain:5}, {kind:'breakthrough',chain:7}];
  let mass=0;
  for(const stage of stages){
    const next=footprint(renderSpark({...shot,...stage})).mass;
    assert.ok(next>mass*1.1);
    mass=next;
  }
  const quiet=footprint(renderSpark({...shot,level:1})).mass;
  assert.ok(quiet>100&&quiet<footprint(renderSpark()).mass*.7);
});

test('impact particles clear on expiry and are absent with effects off or motion reduced',()=>{
  for(const reduced of [false,true]){
    const bare=pixels(renderSpark(null,234,reduced));
    const muted=renderSpark({...shot,level:reduced?2:0},234,reduced);
    assert.ok(bare.equals(pixels(muted)));
  }
  const battle={x:90,y:44,rodDuel:{phase:'open',event:'basic',spark:shot}};
  const canvas=createCanvas(480,216);
  water.draw(canvas,battle,660,false);
  water.draw(canvas,battle,665,false);
  assert.ok(pixels(canvas).equals(pixels(renderSpark(null,665))));
  battle.rodDuel.spark={...shot,at:666};
  water.draw(canvas,battle,666,false);
  assert.ok(footprint(canvas).mass>500);
  water.draw(canvas,battle,667,true);
  assert.ok(pixels(canvas).equals(pixels(renderSpark(null,667,true))));
});

const body=Object.freeze({x:.53,y:.49,width:.27,rotation:0,heading:0,power:1,glint:true});
function renderWake(change={},pose=body,reduced=false) {
  const canvas=createCanvas(480,216);
  const rodDuel=Object.freeze({boss:true,phase:'tell',dir:'right',elapsed:7,leadTicks:5,event:'basic',...change});
  water.draw(canvas,Object.freeze({x:50,y:50,rodDuel}),700,reduced,pose);
  return pixels(canvas);
}

test('Kurouzu leaves a wake behind the visible tail on either flank and through vertical runs',()=>{
  const still=renderWake({},null);
  for(const [dir,heading,rotation,dx,dy] of [
    ['right',0,0,1,0],['left',6,0,-1,0],['up',0,-64,0,-1],['down',6,-64,0,1]
  ]){
    const water=renderWake({dir,phase:dy?'run':'tell'},{...body,heading,rotation});
    let changed=0;
    for(let i=3;i<water.length;i+=4){
      if(water[i]===still[i])continue;
      changed++;
      const x=(i>>2)%480-480*body.x, y=Math.floor(i/1920)-216*body.y;
      assert.ok(dx*x+dy*y<0,dir);
    }
    assert.ok(changed>100,dir);
  }
});

test('Kurouzu never signals a turn early or leaves a misleading terrain cue',()=>{
  const still=renderWake({},null);
  for(const change of [{boss:false},{elapsed:4},{phase:'fake'},{feint:true},{answer:'turn'},
    {dir:'left'},{phase:'open'},{phase:'tell',event:'terrain',terrain:'tide',elapsed:2}]){
    assert.ok(still.equals(renderWake(change)),JSON.stringify(change));
  }
  assert.ok(still.equals(renderWake({},{...body,heading:3})));
  assert.ok(renderWake({},body,true).equals(renderWake({},null,true)));
});
