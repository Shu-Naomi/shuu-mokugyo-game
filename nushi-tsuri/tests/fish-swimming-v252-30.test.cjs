const currentScripts = require('./fixtures/current-game-scripts.cjs');
const roster = require('./fixtures/fish-roster-counts.cjs');
const {loadTurnCoverage} = require('./fixtures/turn-coverage.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const A=require('./fixtures/current-fish-art.cjs'),M=currentScripts.load('fish-motion'),L=currentScripts.load('aquarium-life');
const all={...A.species,...A.aquarium};
const sharks={
 nekozameOchre:'nekozame',mitsukurizameLilac:'mitsukurizame',
 hoojirozameObsidian:'hoojirozame',
 aosameCoral:'aosame',yoshikirizameJade:'yoshikirizame',itachizameAmber:'itachizame',onagazameViolet:'onagazame',
 torafuzamePearl:'torafuzame',shumokuzameCobalt:'shumokuzame',nishiondenzameSilver:'nishiondenzame',oomejirozameOrange:'oomejirozame',
};
const {reference,silhouette:shape,checkCoverage,sourceMarks,trackColumns,quantile,range}=require('./projected-fish-silhouette.cjs');
async function artwork(id,images=new Map()){
 for(const src of A.assets(id)){
  if(!images.has(src))images.set(src,await loadImage(path.join(__dirname,'..',src)));
 }
 return {image:images.get(all[id].asset),resolve:src=>images.get(src)};
}
test('all catalogued species have cosmetic profiles and every aquarium variant inherits its species style',()=>{
 const variants={oomejirozameOrange:'oomejirozame',tanagoGold:'tanago',raigyoAlbino:'raigyo',
  kamatsukaAlbino:'kamatsuka',madaiBlue:'madai',dojoAlbino:'dojo',unagiAlbino:'unagi',medakaGold:'medaka',
  namazuAlbino:'namazu',koiGold:'koi',funaGold:'funa',buriMojako:'buri',buriYoung:'buri'};
 assert.equal(Object.keys(A.species).length,roster.total);
 assert.deepEqual(Object.keys(A.aquarium).sort(),Object.keys({...variants,...sharks}).sort());
 for(const id of Object.keys(A.species))assert.ok(M.profiles[id],id);
 for(const id of Object.keys(all))for(const key of ['amplitude','shoulder','falloff','wave','fin','pulse'])assert.ok(Number.isFinite(M.profile(id)[key]),id+' '+key);
 for(const [variant,id]of Object.entries(variants))assert.equal(M.profile(variant),M.profile(id));
 assert.equal(new Set(['unagi','buri','kawahagi','hirame','kasago','koi'].map(id=>M.profile(id).family)).size,6);
 assert.notDeepEqual(M.profile('unagi'),M.profile('utsubo'));assert.notDeepEqual(M.profile('buri'),M.profile('hiramasa'));
});
test('each coloured shark uses the base species motion profile during the draw',async()=>{
 const mutations=currentScripts.load('aquarium-mutations'),ctx=createCanvas(448,224).getContext('2d');
 const normalProfile=reference.ShuFishMotion.profile;
 let selected;
 reference.ShuFishMotion.profile=id=>{selected=M.profile(id);return normalProfile(id);};
 try{
  for(const [variant,base] of Object.entries(sharks)){
   assert.equal(mutations.sharkSpeciesForArt(variant),base);
   const {image,resolve}=await artwork(variant);
   selected=null;
   assert.equal(reference.ShuFishArt.draw(ctx,image,variant,8,0,resolve,{swimFrame:2}),true,variant+' painted');
   assert.equal(selected,M.profiles[base],variant+' renderer chooses the base gait');
  }
 }finally{reference.ShuFishMotion.profile=normalProfile;}
});

test('continuous individual swimming has equal elapsed poses at 10, 20, 30, 60 and 120Hz without integer or wrap pauses',()=>{
 for(const id of Object.keys(A.species)){
  const p=L.inspection(id,.051),q=L.inspection(id,.052);assert.notEqual(p.swimFrame,q.swimFrame,id+' phase advances between integer frames');
  for(const hz of [10,20,30,60,120]){
   const samples=Array.from({length:hz*4+1},(_,i)=>L.inspection(id,i/hz));
   assert.deepEqual(samples.at(-1),L.inspection(id,4),id+' '+hz+'Hz is elapsed-time based');
   for(let n=1;n<samples.length;n++)assert.ok(samples[n].swimFrame>samples[n-1].swimFrame,id+' tail does not reverse its phase');
  }
  assert.equal(L.inspection(id,4,true).swimFrame,0);
 }
 const fish=Array.from({length:6},(_,i)=>({uid:'fish'+i,species:'moroko',length:2000}));
 const poses=L.layout(fish,[{id:'moroko',max:3000}],720,350,1,()=>2).poses;
 assert.equal(new Set(poses.map(p=>p.swimFrame)).size,6,'individuals do not beat in lockstep');
});
test('all originals retain the authored silhouette, clear canvas margins and fixed lips through every swimming angle',async()=>{
 const images=new Map(),ctx=createCanvas(448,224).getContext('2d');
 const checkAuthoredArea=await loadTurnCoverage();
 for(const id of Object.keys(all)){
  const {image,resolve}=await artwork(id,images);
  for(const heading of [0,.125,1.25,2.5,3,3.5,4.75,5.875,6]){
   assert.equal(reference.ShuFishArt.draw(ctx,image,id,7,heading,resolve,{swimFrame:0}),true,id+'/'+heading+' reference painted');
   const neutral=shape(ctx),marks=sourceMarks(neutral),target=A.pose(id,7,heading).target;
   const x=Math.round(target[0]*448)-10,y=Math.round(target[1]*224)-10;
   const lip=Buffer.from(ctx.getImageData(x,y,21,21).data),label=id+'/'+heading;
   const base=sharks[id] || id;
   checkAuthoredArea(base,heading,neutral.count);
   const minArea=['tachiuo','kanehira','onagazame'].includes(base) ? 2000 : 3500;
   let first,animated=false;
   for(const phase of [0,.1,2,4,6,7.9,8]){
    assert.equal(A.draw(ctx,image,id,7,heading,resolve,{swimFrame:phase}),true);
    const s=shape(ctx),head=Buffer.from(ctx.getImageData(x,y,21,21).data);
    checkCoverage(s,neutral,label);
    assert.ok(s.count>=minArea,label+' body remains complete');
    assert.deepEqual(head,lip,label+' lip and hook match the authored pixels');
    if(phase===2 || phase===6){
     const {samples}=trackColumns(s,marks,0,448,0,1);
     assert.ok(samples.length>=8,label+' retains measurable original markings');
     assert.ok(samples.every((p,i)=>i===0 || p.sourceX>=samples[i-1].sourceX),label+' preserves the order of the original markings');
    }
    if(phase===0)first=s.bytes;
    else if(!s.bytes.equals(first))animated=true;
    if(phase===8)assert.ok(s.bytes.equals(first),label+' wraps without resetting shape');
   }
   if(id!=='tenagaebi' && id!=='zarigani')assert.ok(animated,label+' continues swimming at this angle');
  }
 }
});
test('swim phase remains visible during a fixed turn; cached bases and output buffers do not multiply with phases',async()=>{
 const ctx=createCanvas(448,224).getContext('2d');
 for(const id of ['tanago','moroko','unagi','utsubo','buri','hirame']){
  const image=await loadImage(path.join(__dirname,'..',all[id].asset));
  A.draw(ctx,image,id,7,1.25,()=>image,{swimFrame:1});const first=shape(ctx).bytes,start=A.metrics();
  A.draw(ctx,image,id,7,1.25,()=>image,{swimFrame:5});assert.notDeepEqual(shape(ctx).bytes,first,id+' continues swimming through its turn');
  for(let n=0;n<100;n++)A.draw(ctx,image,id,7,1.25,()=>image,{swimFrame:n/13});
  const end=A.metrics();assert.equal(end.builds,start.builds,id+' phase-independent base');assert.equal(end.outputs,start.outputs,id+' reused output');
  for(let n=0;n<97;n++)A.draw(ctx,image,id,7,n/16,()=>image,{swimFrame:2});
  assert.ok(A.metrics().cachedRasters<=48);assert.ok(A.metrics().reuses>0,'eviction reuses base pixel buffers');
 }
});
test('side swimming and turn endpoints share identical pixels, including the mirrored leftward original',async()=>{
 const ctx=createCanvas(448,224).getContext('2d'),mirror=createCanvas(448,224),m=mirror.getContext('2d');
 for(const [id,spec]of Object.entries(all)){
  const image=await loadImage(path.join(__dirname,'..',spec.asset));
  for(const phase of [0,1.25,5.5]){
   A.draw(ctx,image,id,8,phase,()=>image,{swimFrame:phase});const right=shape(ctx).bytes;
   // Construct a pixel-exact reflection without adding Canvas resampling.
   const flipped=ctx.createImageData(448,224);for(let y=0;y<224;y++)for(let x=0;x<448;x++)for(let c=0;c<4;c++)flipped.data[(y*448+x)*4+c]=right[(y*448+447-x)*4+c];
   m.putImageData(flipped,0,0);
   A.draw(ctx,image,id,7,0,()=>image,{swimFrame:phase});assert.deepEqual(shape(ctx).bytes,right,id+' right endpoint');
   A.draw(ctx,image,id,7,6,()=>image,{swimFrame:phase});
   const left=shape(ctx).bytes;let changed=0;for(let n=0;n<left.length;n+=4)if(left[n]!==flipped.data[n]||left[n+1]!==flipped.data[n+1]||left[n+2]!==flipped.data[n+2]||left[n+3]!==flipped.data[n+3])changed++;
   assert.equal(changed,0,id+' mirrored left endpoint has no seam');
  }
 }
});

test('authored body markings travel horizontally in tank and fight, including through the head-on turn',async()=>{
 const ctx=createCanvas(448,224).getContext('2d'),images=new Map();
 for(const id of ['moroko','koi','bass','hirame','starNushi','unagi','utsubo','aosame']){
  const {image,resolve}=await artwork(id,images);
  for(const heading of [0,1.5,3,4.5,6])for(const motion of [{},{swimDrive:.85,swimEffort:1.6}]){
   reference.ShuFishArt.draw(ctx,image,id,7,heading,resolve,{...motion,swimFrame:0});
   const neutral=shape(ctx),marks=sourceMarks(neutral);
   const head=A.pose(id,7,heading).target[0]*448,tail=heading<3?neutral.left:neutral.right;
   const pose=A.pose(id,7,heading),lip=motion.swimDrive?reference.ShuFishArt.fightLip(id,pose):pose.target;
   const lipX=Math.round(lip[0]*448)-7,lipY=Math.round(lip[1]*224)-7;
   const face=()=>Buffer.from(ctx.getImageData(lipX,lipY,15,15).data);
   const authoredFace=face(),shifts=[],edges=[];
   const label=[id,heading,motion.swimDrive?'fight':'tank'].join('/');
   for(let frame=0;frame<16;frame++){
    A.draw(ctx,image,id,7,heading,resolve,{...motion,swimFrame:frame/2});
    assert.deepEqual(face(),authoredFace,label+' anchors the head to the original artwork');
    const painted=shape(ctx),{samples,considered}=trackColumns(painted,marks,head,tail,.62,1.35);
    const ordered=trackColumns(painted,marks,head,tail,-Infinity,Infinity).samples;
    assert.ok(ordered.every((p,i)=>i===0 || p.sourceX>=ordered[i-1].sourceX),label+' markings retain anatomical order');
    assert.ok(samples.length>=3 && samples.length>=considered*.3,label+' original rear markings are legible');
    assert.equal(quantile(samples.map(p=>Math.abs(p.y)),.9),0,label+' body markings stay on the painted row');
    shifts.push(quantile(samples.map(p=>p.x),.5));
    edges.push(heading<3?painted.left:painted.right);
   }
   assert.ok(range(shifts)>=1 && range(edges)>=3,label+' visible horizontal travel in the source markings and silhouette');
  }
 }
});

test('a lateral wave reaches successive painted bands of long-bodied fish in either direction',async()=>{
 const ctx=createCanvas(448,224).getContext('2d'),images=new Map();
 for(const id of ['maanago','utsubo','dojo','dojoAlbino','gonzui']){
  const {image,resolve}=await artwork(id,images);
  for(const heading of [1.25,4.75]){
   assert.equal(reference.ShuFishArt.draw(ctx,image,id,7,heading,resolve,{swimFrame:0}),true,id+'/'+heading+' reference painted');
   const neutral=shape(ctx),marks=sourceMarks(neutral),head=A.pose(id,7,heading).target[0]*448;
   const tail=heading<3?neutral.left:neutral.right,bands=[.5,.7,.9],traces=bands.map(()=>[]);
   for(let step=0;step<16;step++){
    A.draw(ctx,image,id,7,heading,resolve,{swimFrame:step/2});
    const {samples}=trackColumns(shape(ctx),marks,head,tail,.2,1.4);
    for(const [i,band] of bands.entries()){
     const marked=samples.filter(p=>Math.abs((p.sourceX-head)/(tail-head)-band)<.065);
     assert.ok(marked.length>=2,id+' original markings visible at '+band);
     assert.ok(marked.every(mark=>mark.y===0),id+' spine stays in the horizontal plane at band '+band);
     traces[i].push(quantile(marked.map(p=>p.x),.5));
    }
   }
   const [middle,rear,tip]=traces.map(range),label=id+'/'+heading;
   assert.ok(middle>=1 && rear>middle && tip>rear,label+' stroke grows down the spine '+[middle,rear,tip]);
   // Independently recover the beat from the moving markings. Adjacent bands
   // must peak at successively later phases rather than moving as a rigid tail.
   const lag=trace=>Math.atan2(trace.reduce((sum,x,i)=>sum+x*Math.sin(i*Math.PI/8),0),
     trace.reduce((sum,x,i)=>sum+x*Math.cos(i*Math.PI/8),0));
   const peaks=traces.map(lag);
   for(let i=1;i<peaks.length;i++){
    const advance=(peaks[i]-peaks[i-1]+2*Math.PI)%(2*Math.PI);
    assert.ok(advance>.25 && advance<2.8,label+' crest progresses across band '+i+': '+advance);
   }
  }
 }
});
