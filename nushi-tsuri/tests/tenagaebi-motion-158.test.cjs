'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const Art=require('./fixtures/current-fish-art.cjs');
const Motion=require('./fixtures/current-game-scripts.cjs').load('fish-motion');
const PreviousArt=require('../fish-art-252-157.js');
const ShrimpArt=require('../fish-art-252-158.js');
const MakoArt=require('../fish-art-252-168.js');
const asset=id=>loadImage(path.join(__dirname,'..',Art.species[id].asset));
function render(art,im,id,pose,cells=8,frame=0){
  const ctx=createCanvas(448,224).getContext('2d');
  assert.ok(art.draw(ctx,im,id,cells,frame,()=>im,pose));
  return ctx;
}
const hash=(ctx,x=0,y=0,w=448,h=224)=>createHash('sha256').update(ctx.getImageData(x,y,w,h).data).digest('hex');
function regions(frames){
  return Object.fromEntries(Object.entries({body:[40,105,130,105],legs:[120,148,105,67],arms:[275,55,155,150],head:[230,110,39,36]})
    .map(([name,rect])=>[name,new Set(frames.map(g=>hash(g,...rect))).size]));
}
test('long-arm shrimp has its own visible leg, claw/antenna and abdominal motion during the 1.1 s lift',async()=>{
  const id='tenagaebi',im=await asset(id);
  const frames=Array.from({length:25},(_,i)=>render(Art,im,id,Motion.landing(id,i*40,false)));
  const r=regions(frames);
  assert.ok(r.body>8&&r.legs>8&&r.arms>8,JSON.stringify(r));
  assert.equal(r.head,1,'head/hook contact does not slide with limbs');
  assert.ok(frames[0].getImageData(247,138,1,1).data[3]>150,'hook rests on opaque body');
  for(const ctx of frames){
    // No pixels reach the frame edges during the tuck.
    const data=ctx.getImageData(0,0,448,224).data;
    for(let y=0;y<224;y++)assert.equal(data[(y*448)*4+3]+data[(y*448+447)*4+3],0);
    for(let x=0;x<448;x++)assert.equal(data[x*4+3]+data[((223*448+x)*4)+3],0);
  }
});
test('ordinary fight phase cycles smoothly, independent of whole-body translation',async()=>{
  const id='tenagaebi',im=await asset(id);
  const frames=Array.from({length:16},(_,i)=>render(Art,im,id,{swimDrive:.55,swimFrame:i/2},8,i/2));
  const r=regions(frames);
  assert.ok(r.body>5&&r.legs>5&&r.arms>5,JSON.stringify(r));
  assert.equal(r.head,1);
  assert.equal(hash(render(Art,im,id,{swimDrive:.55,swimFrame:0})),hash(render(Art,im,id,{swimDrive:.55,swimFrame:8})), 'no pop when looping');
});
test('reduced motion keeps the shrimp still on the line and during landing',async()=>{
  const id='tenagaebi',im=await asset(id);
  const reduced=Array.from({length:7},(_,i)=>hash(render(Art,im,id,Motion.landing(id,i*140,true))));
  assert.equal(new Set(reduced).size,1);
  const quiet=Array.from({length:7},(_,i)=>hash(render(Art,im,id,{swimDrive:0,swimFrame:i})));
  assert.equal(new Set(quiet).size,1);
});

test('the shrimp change preserves other fish and the current atlas retains the later mako stroke',async()=>{
  for(const other of ['funa','mahaze','utsubo','aosame']){
    const image=await asset(other);
    for(const frame of [0,2,5,7]){
      const motion={swimDrive:.6,swimFrame:frame,elevated:true};
      const snapshot=art=>hash(render(art,image,other,motion,8,frame));
      const before=snapshot(PreviousArt);
      assert.equal(snapshot(ShrimpArt),before,other+' v158 frame '+frame);
      // The elevated mako stroke intentionally changed in v168. Keep the
      // original v157 reference for the three unchanged atlas animations.
      const expected=other==='aosame'?snapshot(MakoArt):before;
      assert.equal(snapshot(Art),expected,other+' current frame '+frame);
    }
  }
});

test('crayfish settles on the hook while its pincers, feet and tail move independently',async()=>{
  const id='zarigani',im=await asset(id);
  const lift=Array.from({length:25},(_,i)=>render(Art,im,id,Motion.landing(id,i*40,false)));
  const distinct=(...rect)=>new Set(lift.map(c=>hash(c,...rect))).size;
  assert.equal(distinct(269,119,31,31),1,'rigid face');
  assert.ok(lift.every(c=>c.getImageData(286,138,1,1).data[3]>150),'fixed hook');
  for(const rect of [[315,55,82,62],[314,153,74,63],[140,165,130,50],[20,88,110,124]]){
    assert.ok(distinct(...rect)>6,'visible independent movement in '+rect);
  }
  const quiet=ms=>hash(render(Art,im,id,Motion.landing(id,ms,true)));
  assert.equal(quiet(0),quiet(340));
  for(const tailCurl of [false,true]){
    const at=(swimFrame,swimDrive)=>render(Art,im,id,{swimFrame,swimDrive,tailCurl});
    assert.equal(hash(at(0,1)),hash(at(8,1)),'continuous loop');
    assert.equal(hash(at(1,0)),hash(at(6,0)),'reduced motion');
    assert.notEqual(hash(at(1,1)),hash(at(6,1)),'active limbs');
  }
  assert.notEqual(hash(render(Art,im,id,{swimDrive:1,swimFrame:0,tailCurl:true})),
    hash(render(Art,im,id,{swimDrive:1,swimFrame:0})),'escape keeps its curled pose');
});

// Follow the silhouette out from the hook, including diagonal pixel links.
// A span-only test can pass even when an entire pincer is floating free.
function checkLimbs(ctx,x,y,label){
  const {data}=ctx.getImageData(0,0,448,224);
  assert.ok(data[(448*y+x)*4+3]>=150,label+' hook');
  const stack=[448*y+x];
  const adjacent=[-449,-448,-447,-1,1,447,448,449];
  while(stack.length){
    const i=stack.pop();
    for(const offset of adjacent){
      const next=i+offset;
      if(data[next*4+3]>=48){
        data[next*4+3]=0;
        stack.push(next);
      }
    }
  }
  let loose=0;
  for(let i=3;i<data.length;i+=4)if(data[i]>=48)loose++;
  assert.ok(loose<24,label+' detached pixels '+loose);
}

for(const id of ['tenagaebi','zarigani'])test(id+' retains its limbs through both halves of a turn',async()=>{
  const im=await asset(id),ctx=createCanvas(448,224).getContext('2d');
  for(let step=0;step<=96;step++){
    const yaw=step/16,motion={swimFrame:3.8,swimDrive:.5,elevated:true};
    assert.ok(Art.draw(ctx,im,id,7,yaw,()=>im,motion));
    const [u,v]=Art.fightLip(id,Art.pose(id,7,yaw,true));
    checkLimbs(ctx,Math.floor(u*448),Math.floor(v*224),id+' '+yaw);
  }
  for(const yaw of [0,2.125,3,3.875,6]){
    const at=swimFrame=>render(Art,im,id,{swimFrame},7,yaw);
    assert.notEqual(hash(at(1)),hash(at(5)),id+' aquarium legs at '+yaw);
  }
});

for(const id of ['tenagaebi','zarigani'])test(id+' performs a continuous underwater kick with a registered hook',async()=>{
  const im=await asset(id),shrimp=id==='tenagaebi';
  const head=shrimp?[230,110,39,36]:[268,119,31,31];
  const at=(shellKick,swimFrame=0,swimDrive=.8)=>render(Art,im,id,{swimDrive,swimFrame,shellKick});
  // Freeze the ordinary stroke. A dart must still move the tail through
  // intermediate positions and articulate the arms independently of it.
  const poses=[0,.25,.5,.75,1].map(k=>at(k));
  const left=poses.map(ctx=>{
    const data=ctx.getImageData(0,0,448,224).data;
    let tip=448;
    for(let i=3;i<data.length;i+=4)if(data[i]>=70)tip=Math.min(tip,(i>>2)%448);
    return tip;
  });
  assert.ok(left.at(-1)-left[0]>28,'visible fan travel '+left);
  for(let i=1;i<left.length;i++)assert.ok(left[i]>left[i-1]&&left[i]-left[i-1]<17,'progressive curl '+left);
  const distinct=rect=>new Set(poses.map(ctx=>hash(ctx,...rect))).size;
  assert.equal(distinct(head),1,'fixed head');
  for(const region of [[165,160,60,52],[310,48,110,79],[310,156,100,60]])assert.equal(distinct(region),poses.length);
  assert.equal(hash(at(1,0,0)),hash(at(0,6,0)),'reduced motion');
  assert.equal(hash(at(.7,0)),hash(at(.7,8)),'continuous stroke');
  const lift=Motion.landing(id,280,false);
  assert.equal(hash(render(Art,im,id,lift)),hash(render(Art,im,id,{...lift,shellKick:1})),'landing');
  for(const [cells,frame] of [[8,0],[3,2],[7,.125],[7,.3125],[7,3],[7,5.875],[7,6]]){
    const [u,v]=Art.fightLip(id,Art.pose(id,cells,frame,true));
    const show=(swimFrame,shellKick)=>render(Art,im,id,{swimDrive:.8,swimFrame,shellKick,elevated:true},cells,frame);
    assert.notEqual(hash(show(4,0)),hash(show(4,1)),'active kick '+[cells,frame]);
    for(const [phase,kick] of [[0,0],[1.375,.5],[7.8,.84],[4,1]]){
      checkLimbs(show(phase,kick),Math.floor(u*448),Math.floor(v*224),id+' '+[cells,frame,phase,kick]);
    }
  }
});
