const {test}=require('node:test');
const assert=require('node:assert/strict');
const {boot,seed}=require('./game-harness.cjs');

const field=()=>boot({...seed(),x:37,y:93,direction:'right',mapRegion:'village',
  referenceVillageLayout:'source-11016-1',soundEnabled:false},undefined,
  {url:'http://localhost/nushi-tsuri/?villageReference=1'});

// Two legal strides but the straight chord from 25% of the first stride
// to the end of the second crosses a corner of a wall, rock or shore.
const bends=[
  ['village',224,102,220,98],['stream',163,40,159,36],
  ['mountainPond',186,34,190,38],['mountainMarsh',211,64,215,60],
  ['wetland',153,107,149,103],['cave',220,30,216,34],
  ['ruralCanals',55,78,59,74],['offshore',126,78,130,74],
  ['coast',69,91,65,95],
];

test('interrupted strides keep both characters on the path across all nine outdoor maps',()=>{
  const app=field(),w=app.window,s=w.eval('s');
  try {
    for (const [region,x,y,u,v] of bends) {
      Object.assign(s,{mapRegion:region,x,y,boatActive:false});
      assert.equal(w.isWalkableWorldSegment(x,y,u,y),true,region+' horizontal');
      assert.equal(w.isWalkableWorldSegment(u,y,u,v),true,region+' vertical');
      assert.equal(w.isWalkableWorldSegment(x+(u-x)*.25,y,u,v),false,region+' chord');
      for(const id of ['player','dog']){
        const node=w.document.createElement('div');
        node.id=id;
        let frames;
        node.animate=f=>{
          frames=f;
          return {cancel(){},effect:{getComputedTiming:()=>({progress:.25})}};
        };
        for(const [px,py] of [[x,y],[u,y],[u,v]]){
          w.placeFieldFeet(node,px/2.4,py/1.35);
          if(id==='player'){
            assert.equal(frames,undefined,'the camera-followed player never tweens across a bend');
            assert.equal(node.style.left,px/2.4+'%');
            assert.equal(node.style.top,py/1.35+'%');
          }
        }
        if(id==='player')continue;
        assert.equal(frames.length,3,region+' '+id);
        const path=Array.from(frames,f=>[parseFloat(f.left)*2.4,parseFloat(f.top)*1.35]);
        assert.ok(Math.hypot(path[1][0]-u,path[1][1]-y)<1e-7);
        for(let i=1;i<path.length;i++)
          assert.equal(w.isWalkableWorldSegment(...path[i-1],...path[i]),true,region+' '+id);
      }
    }
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('a held diagonal follows the clear bank and a subsequent short cardinal step still counts',()=>{
  const app=field(),w=app.window,s=w.eval('s');
  try {
    for(const [mapRegion,x,y,d] of [['village',215,79,'up-left'],['stream',75,62,'up-left'],
      ['mountainPond',215,67,'down-left'],['mountainMarsh',76,110,'down-left'],
      ['offshore',59,35,'up-left']]){
      Object.assign(s,{mapRegion,x,y,boatActive:false});
      for(let i=0;i<2;i++){
        const start=[s.x,s.y];
        assert.equal(w.move(d),true,mapRegion+' step '+i);
        assert.ok(Math.hypot(s.x-start[0],s.y-start[1])<=4.0000001);
        for(let k=0;k<=128;k++)assert.ok(w.isWalkableWorld(start[0]+(s.x-start[0])*k/128,
          start[1]+(s.y-start[1])*k/128),mapRegion+' sample '+k);
      }
    }
    Object.assign(s,{mapRegion:'stream',x:213,y:29});
    w.move('up-right');
    const from=s.x;
    assert.ok(w.move('left'));
    assert.ok(s.x<from && s.x>from-1);
    assert.equal(w.isWalkableWorldSegment(s.x,s.y,from,s.y),true);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('southeast of the sand island north shore a diagonal stops before the pine grove',()=>{
  const app=field(),w=app.window,s=w.eval('s');
  try{
    Object.assign(s,{mapRegion:'coast',x:145,y:50,boatActive:false});
    const d=4*Math.SQRT1_2;
    assert.equal(w.isWalkableWorld(145+d,50+d),false);
    assert.equal(w.move('down-right'),true);
    assert.ok(Math.hypot(s.x-145,s.y-50)<4);
    assert.ok(w.isWalkableWorldSegment(145,50,s.x,s.y));
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});
