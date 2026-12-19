'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {boot,seed,read}=require('./game-harness.cjs');

test('the camera-following protagonist never replays a previous tile at normal or boot speed',()=>{
  const template=fs.readFileSync(path.join(__dirname,'../tools/templates/game-index.html'),'utf8');
  assert.match(template,/\.player\s*\{[^}]*transition:\s*none\s*;/,'the map player has no stale CSS-position transition');
  for(const fast of [false,true]){
    const app=boot({...seed(),x:158,y:108,direction:'up',soundEnabled:false,dogFollowing:false}),w=app.window;
    try{
      const sprite=w.document.querySelector('#player');
      let animated=0;
      sprite.animate=()=>{animated++;return {effect:{getComputedTiming:()=>({progress:0})},cancel(){}};};
      w.eval('s.x=158;s.y=108;s.direction="up";s.ownedTrailBoots='+fast+';s.equipment.feet='+JSON.stringify(fast?'trailBoots':null)+';render()');
      const before=read(w,'({x:s.x,y:s.y})');
      assert.deepEqual(before,{x:158,y:108});
      for(let round=0;round<4;round++){
        w.move('up');
        assert.deepEqual(read(w,'({x:s.x,y:s.y})'),{x:158,y:104},'up advances to the confirmed tile');
        assert.equal(sprite.style.left,w.eval('worldToMapX(s.x)+"%"'));
        assert.equal(sprite.style.top,w.eval('worldToMapY(s.y)+"%"'));
        w.move('down');
        assert.deepEqual(read(w,'({x:s.x,y:s.y})'),before,'down returns to start, no stale position');
        assert.equal(sprite.style.left,w.eval('worldToMapX(s.x)+"%"'));
        assert.equal(sprite.style.top,w.eval('worldToMapY(s.y)+"%"'));
      }
      assert.equal(animated,0,'map player must not interpolate from a previous tile');
      assert.deepEqual(app.errors,[],'no runtime errors');
    }finally{app.dispose();}
  }
});
