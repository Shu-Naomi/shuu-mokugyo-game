'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { boot, seed } = require('./game-harness.cjs');

function village(run) {
  const app = boot({...seed(),mapRegion:'village',referenceVillageLayout:'source-11016-1',
    soundEnabled:false}, {}, {url:'http://localhost/nushi-tsuri/?villageReference=1'});
  try {
    const w = app.window, s = w.eval('s'), ref = w.ShuVillageReference;
    w.Math.random = () => .99;
    function stand(px,py,direction='up') {
      Object.assign(s,ref.anchor(px,py),{direction,mapRegion:'village'});
      w.eval('dogWorldPosition=null; render()');
    }
    run(w,s,ref,stand);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
}

test('stone bridge: either bank and both rail shoulders, no rewind or rail clipping', () => {
  village((w,s,ref,stand)=>{
    for (const [x,direction,sign] of [[625,'right',1],[810,'left',-1]]) {
      for (const y of [498,510,528,542,559]) {
        stand(x,y,direction);
        const initial=s.x;
        for(let i=0;i<9;i++) {
          const a=s.x,b=s.y;
          w.move(direction);
          assert.equal(s.mapRegion,'village');
          assert.ok(sign*(s.x-a)>=0, 'no reverse step');
          assert.ok(Math.hypot(s.x-a,s.y-b)<=4.000001, 'bounded stride');
          assert.ok(w.isWalkableWorldSegment(a,b,s.x,s.y), 'clear swept footing');
        }
        assert.ok(sign*(s.x-initial)>22, 'crossed from '+[x,y]);
      }
    }
    assert.equal(ref.walkable(...ref.point([710,546])),false);
    assert.equal(ref.walkable(...ref.point([660,550])),false);
    stand(710,526);
    assert.equal(w.nearbyFishingSpot(),null);
  });
});

test('interact at the last legal step of each painted entrance and the west home path', () => {
  village((w,s,ref,stand)=>{
    for (const [x,y,id] of [[546,485,'yaoya'],[1293,349,'main-shrine'],[1330,546,'sam-shop']]) {
      stand(x,y);
      assert.equal(w.isWalkableWorld(s.x,s.y),true);
      w.action();
      if (id==='sam-shop') assert.ok(w.document.querySelector('#store.open'));
      else {
        assert.equal(w.eval('activeLocationId'),id);
        assert.ok(w.document.querySelector('#locationInterior.open'));
      }
      w.close();
    }
    assert.equal(w.isAtSamShopEntrance(...ref.point([1300,560])),false,'wall stays solid');
    stand(70,515);
    assert.ok(w.atGardenPath());
    assert.equal(w.nearbyPlayerHomeEvent('exterior',50,76)?.id,'front-door');
    assert.equal(w.nearbyPlayerHomeEvent('exterior',70,76),null);
    w.action();
    assert.ok(w.eval('playerHomeState.transitioning'));
  });
});

test('camera and feet use the same displacement and cancel on arrival', () => {
  village((w,s,ref,stand)=>{
    stand(710,526);
    const map=w.document.querySelector('#map'), player=w.document.querySelector('#player');
    let tick;
    w.requestAnimationFrame = cb=>{tick=cb;return 1;};
    Object.defineProperty(w,'CSS',{value:{supports:()=>true},configurable:true});
    w.followFieldStep(map,player,50,50,1920,1080);
    w.eval('fieldStepFrom={x:s.x,y:s.y}');
    s.x+=4;
    w.followFieldStep(map,player,54,50,1920,1080);
    assert.equal(parseFloat(map.style.translate),32);
    assert.equal(parseFloat(player.style.translate),-32);
    tick(w.performance.now()+90);
    const offset=parseFloat(map.style.translate);
    assert.ok(offset>0&&offset<32);
    assert.equal(parseFloat(player.style.translate),-offset);
    map.classList.add('region-arrival');
    w.followFieldStep(map,player,60,50,1920,1080);
    assert.equal(map.style.translate,'');
    assert.equal(player.style.translate,'');
  });
});
