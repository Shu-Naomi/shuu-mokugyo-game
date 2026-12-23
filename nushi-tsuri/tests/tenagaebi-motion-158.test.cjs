'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const Art=require('./fixtures/current-fish-art.cjs');
const Motion=require('./fixtures/current-game-scripts.cjs').load('fish-motion');
const PreviousArt=require('../fish-art-252-157.js');
const PreviousMotion=require('../fish-motion-252-157.js');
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
test('reduced motion is static, and unrelated fish/crayfish render exactly as before',async()=>{
  const id='tenagaebi',im=await asset(id);
  const reduced=Array.from({length:7},(_,i)=>hash(render(Art,im,id,Motion.landing(id,i*140,true))));
  assert.equal(new Set(reduced).size,1);
  const quiet=Array.from({length:7},(_,i)=>hash(render(Art,im,id,{swimDrive:0,swimFrame:i})));
  assert.equal(new Set(quiet).size,1);
  assert.equal(PreviousMotion.landing('zarigani',500,false),Motion.landing('zarigani',500,false));
  for(const other of ['zarigani','funa','mahaze','utsubo','aosame']){
    const image=await asset(other);
    for(const frame of [0,2,5,7]){
      const motion={swimDrive:.6,swimFrame:frame,elevated:true};
      assert.equal(hash(render(Art,image,other,motion,8,frame)),hash(render(PreviousArt,image,other,motion,8,frame)),other+' '+frame);
    }
  }
});
