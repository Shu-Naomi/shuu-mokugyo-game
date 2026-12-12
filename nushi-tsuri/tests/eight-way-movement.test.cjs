'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read, saveKey} = require('./game-harness.cjs');

const directions = ['right','down-right','down','down-left','left','up-left','up','up-right'];
const start = () => ({...seed(),x:37,y:85,direction:'right',soundEnabled:false});
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' vs '+b);

test('one thumb selects eight sectors, tolerates jitter and stops repeating at the centre', () => {
  const app = boot(start()), w = app.window;
  try {
    const pad = w.document.querySelector('.dpad');
    pad.getBoundingClientRect = () => new w.DOMRect(10,20,100,100);
    const steps=[];
    w.move = d => steps.push(d);
    function touch(type,degrees,r=40,id=1) {
      const angle=degrees*Math.PI/180;
      pad['onpointer'+type]({target:pad,currentTarget:pad,pointerId:id,button:0,
        clientX:60+r*Math.cos(angle),clientY:70+r*Math.sin(angle),preventDefault(){}});
    }
    touch('down',0,4);
    assert.deepEqual(steps,[]);
    directions.forEach((_,i)=>touch('move',i*45));
    assert.deepEqual(steps,directions);
    for (const angle of [-21,-23,-19,-24]) touch('move',angle);
    assert.equal(steps.length,8);
    touch('move',-12);
    assert.equal(steps.at(-1),'right');
    touch('move',135,40,2);
    assert.equal(steps.length,9);
    touch('move',0,5);
    assert.equal(read(w,'moveHoldInterval'),0);
    assert.equal(pad.style.getPropertyValue('--sector-start'),'');
    touch('move',135);
    assert.equal(steps.at(-1),'down-left');
    touch('cancel',135);
    assert.deepEqual(read(w,'[moveHoldInterval,movePadPointer,movePadDirection]'),[0,null,null]);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('a diagonal takes exactly one stride, one companion step and a cardinal save facing', () => {
  const app = boot(start()), w = app.window;
  let saved;
  try {
    // Use open sand south of the grove. Its northern edge has a solid pine at (147.8,52.8).
    for (const [region,x,y] of [['village',37,85], ['stream',70,10], ['mountainPond',195,15],
             ['wetland',40,10], ['offshore',40,45], ['coast',149,80]]) {
      for (const d of directions.filter(d=>d.includes('-'))) {
        w.eval('Object.assign(s,'+JSON.stringify({mapRegion:region,x,y,direction:'right'})+');dogWorldPosition={x:s.x,y:s.y}');
        assert.equal(w.move(d),true,region+' '+d);
        const [nx,ny,facing,dog,clear]=read(w,'[s.x,s.y,s.direction,dogWorldPosition,isWalkableWorld(s.x,s.y)]');
        assert.ok(clear && d.split('-').includes(facing));
        near(nx-x,(d.endsWith('left')?-1:1)*4*Math.SQRT1_2);
        near(ny-y,(d.startsWith('up')?-1:1)*4*Math.SQRT1_2);
        assert.deepEqual(dog,{x,y});
      }
    }
    w.eval('Object.assign(s,{mapRegion:"village",x:37,y:85});move("up-right");save()');
    saved=JSON.parse(w.localStorage.getItem(saveKey));
    assert.deepEqual(read(w,'[s.x,s.y,s.direction]'),[saved.x,saved.y,saved.direction]);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
  const restored=boot(saved);
  try {
    assert.deepEqual(read(restored.window,'[s.x,s.y,s.direction]'),[saved.x,saved.y,saved.direction]);
    assert.deepEqual(restored.errors,[]);
  } finally {restored.dispose();}
});

test('a wall permits a slide, touching corners cannot be cut and pond motion follows its rock mask', () => {
  const app = boot(start()), w = app.window;
  try {
    const wall=w.diagonalTarget(0,0,'down-right',4,(x,y)=>x<=0);
    near(wall.x,0); near(wall.y,4*Math.SQRT1_2);
    const corner=w.diagonalTarget(0,0,'down-right',4,(x,y)=>x===y);
    assert.deepEqual([corner.x,corner.y],[0,0]);
    w.eval('Object.assign(s,{mapRegion:"mountainPond",x:186,y:34})');
    assert.equal(w.isWalkableWorldSegment(186,34,190,38),false);
    w.move('down-right');
    const [x,y]=read(w,'[s.x,s.y]');
    assert.ok(x>186 && y>34 && w.isWalkableWorldSegment(186,34,x,y));
    assert.ok(Math.hypot(x-186,y-34)<4);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('garden and indoor diagonals sweep all four shoe corners past walls and furniture', () => {
  const app = boot(start()), w = app.window;
  try {
    for (const area of ['exterior','interior']) {
      w.eval('Object.assign(playerHomeState,{area:"'+area+'",x:52,y:75})');
      assert.equal(w.move('up-right'),true);
      const [x,y]=read(w,'[playerHomeState.x,playerHomeState.y]');
      near(x-52,4*Math.SQRT1_2); near(75-y,4*Math.SQRT1_2);
      for (let step=0;step<12;step++) {
        w.move('up-right');
        const [px,py]=read(w,'[playerHomeState.x,playerHomeState.y]');
        for(const a of [-2.3,2.3]) for(const b of [-.7,.7])
          assert.ok(w.isPlayerHomePositionWalkable(area,px+a,py+b),area+' '+step);
      }
    }
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('a diagonal boat stroke spends only one stroke of stamina and game time', () => {
  for(const [vehicle,step,cost] of [['canoe',5,2],['tarai',3,1]]) {
    const app=boot({...start(),mapRegion:'coast',boatActive:true,x:10,y:20,
      ownedVehicles:[vehicle],equipment:{hands:null,vehicle}});
    const w=app.window;
    try {
      const [x,y,hp,time]=read(w,'[s.x,s.y,s.hp,s.gameMinutes]');
      assert.equal(w.move('down-right'),true);
      const [nx,ny,energy,minutes]=read(w,'[s.x,s.y,s.hp,s.gameMinutes]');
      near(nx-x,step*Math.SQRT1_2); near(ny-y,step*Math.SQRT1_2);
      assert.deepEqual([hp-energy,minutes-time],[cost,2]);
      assert.deepEqual(app.errors,[]);
    } finally {app.dispose();}
  }
});

test('held arrows combine, opposite directions cancel and lost focus releases the chord', () => {
  const app=boot(start()), w=app.window;
  try {
    const steps=[];
    w.move=d=>steps.push(d);
    const key=(key,type='keydown',repeat=false)=>w.dispatchEvent(new w.KeyboardEvent(type,{key,repeat}));
    key('ArrowLeft');key('ArrowUp');key('ArrowUp','keydown',true);
    key('ArrowLeft','keyup');key('ArrowUp','keydown',true);
    key('ArrowDown');
    w.dispatchEvent(new w.Event('blur'));
    key('ArrowRight');
    assert.deepEqual(steps,['left','up-left','up-left','up','right']);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('a diagonal can pass both ways through the mountain gate without taking an extra step', () => {
  const app=boot({...start(),x:124,y:5}), w=app.window;
  try {
    w.move('up-right');
    assert.equal(read(w,'s.mapRegion'),'stream');
    assert.deepEqual(read(w,'[s.x,s.y]'),read(w,'[ShuMountain.entry.x,ShuMountain.entry.y]'));
    w.move('down-left');
    assert.equal(read(w,'s.mapRegion'),'stream');
    w.move('down-left');
    assert.equal(read(w,'s.mapRegion'),'village');
    assert.deepEqual(read(w,'[s.x,s.y]'),read(w,'[ShuMountain.villageReturn.x,ShuMountain.villageReturn.y]'));
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});
