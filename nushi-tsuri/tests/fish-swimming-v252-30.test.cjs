const currentScripts = require('./fixtures/current-game-scripts.cjs');
const roster = require('./fixtures/fish-roster-counts.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const A=require('./fixtures/current-fish-art.cjs'),M=currentScripts.load('fish-motion'),L=currentScripts.load('aquarium-life');
const all={...A.species,...A.aquarium};
const {projectedSilhouette,reference}=require('./projected-fish-silhouette.cjs');
function shape(ctx){
 const px=ctx.getImageData(0,0,448,224).data;let count=0,left=448,right=0,edge=0;
 for(let n=0;n<448*224;n++)if(px[n*4+3]>100){const x=n%448,y=Math.floor(n/448);count++;left=Math.min(left,x);right=Math.max(right,x);if(x<2||x>445||y<2||y>221)edge++;}
 return {count,width:right-left+1,edge,bytes:Buffer.from(px)};
}
test('all catalogued species have cosmetic profiles and every aquarium variant inherits its species style',()=>{
 const variants={oomejirozameOrange:'oomejirozame',tanagoGold:'tanago',raigyoAlbino:'raigyo',
  kamatsukaAlbino:'kamatsuka',madaiBlue:'madai',dojoAlbino:'dojo',unagiAlbino:'unagi',medakaGold:'medaka',
  namazuAlbino:'namazu',koiGold:'koi',funaGold:'funa',buriMojako:'buri',buriYoung:'buri'};
 assert.equal(Object.keys(A.species).length,roster.total);
 assert.deepEqual(Object.keys(A.aquarium).sort(),Object.keys(variants).sort());
 for(const id of Object.keys(A.species))assert.ok(M.profiles[id],id);
 for(const id of Object.keys(all))for(const key of ['amplitude','shoulder','falloff','wave','fin','pulse'])assert.ok(Number.isFinite(M.profile(id)[key]),id+' '+key);
 for(const [variant,id]of Object.entries(variants))assert.equal(M.profile(variant),M.profile(id));
 assert.equal(new Set(['unagi','buri','kawahagi','hirame','kasago','koi'].map(id=>M.profile(id).family)).size,6);
 assert.notDeepEqual(M.profile('unagi'),M.profile('utsubo'));assert.notDeepEqual(M.profile('buri'),M.profile('hiramasa'));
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
test('all originals keep body volume, pixel count, fixed lips and exact projected width throughout swimming and turns',async()=>{
 const images=new Map(),ctx=createCanvas(448,224).getContext('2d');
 for(const [id,spec]of Object.entries(all)){
  if(!images.has(spec.asset))images.set(spec.asset,await loadImage(path.join(__dirname,'..',spec.asset)));
  const image=images.get(spec.asset),resolve=()=>image;
  for(const heading of [0,.125,1.25,2.5,3,3.5,4.75,5.875,6]){
   let first,lip;const target=A.pose(id,7,heading).target,x=Math.round(target[0]*448)-10,y=Math.round(target[1]*224)-10;
   const projected=projectedSilhouette(ctx,image,id,7,heading,resolve);
   // The ribbonfish and deep-bodied bitterling turn edge-on. Check their
   // narrow authored silhouettes against the projected area at the same yaw.
   const edgeOnBody=id==='tachiuo'||id==='kanehira';
   const minArea=edgeOnBody?Math.max(2000,projected(0).count*.85):3500;
   for(const phase of [0,.1,2,4,6,7.9,8]){
    assert.equal(A.draw(ctx,image,id,7,heading,resolve,{swimFrame:phase}),true);
    const s=shape(ctx),head=Buffer.from(ctx.getImageData(x,y,21,21).data);
    assert.ok(s.count>minArea,id+'/'+heading+' complete');assert.equal(s.edge,0,id+'/'+heading+' unclipped');
    const expected=projected(phase);
    assert.equal(s.count,expected.count,id+'/'+heading+' exact projected pixel count');
    assert.equal(s.width,expected.width,id+'/'+heading+' exact projected width');
    if(!first){first=s;lip=head;}else{
     assert.deepEqual(head,lip,id+'/'+heading+' lip and hook stable');
    }
    if(phase===8)assert.deepEqual(s.bytes,first.bytes,id+'/'+heading+' wraps without resetting shape');
   }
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

test('side strokes carry intact source columns while the face stays fixed',async()=>{
 const ctx=createCanvas(448,224).getContext('2d');
 function columns(allowLift){
  const bytes=Buffer.from(ctx.getImageData(0,0,448,224).data);
  return Array.from({length:448},(_,x)=>{
   const column=Buffer.alloc(224*4);
   for(let y=0;y<224;y++)column.writeUInt32LE(bytes.readUInt32LE((448*y+x)*4),y*4);
   let top=0,bottom=224;
   if(allowLift){
    while(top<bottom && !column[4*top+3])top++;
    while(bottom>top && !column[4*(bottom-1)+3])bottom--;
   }
   return column.toString('base64',top*4,bottom*4);
  });
 }
 for(const id of ['moroko','unagi','hirame','starNushi','maanago','utsubo']){
  const assets=new Map();
  for(const src of A.assets(id))assets.set(src,await loadImage(path.join(__dirname,'..',src)));
  const image=assets.get(all[id].asset),resolve=src=>assets.get(src);
  reference.ShuFishArt.draw(ctx,image,id,7,0,resolve,{swimFrame:0});
  const allowLift=id==='maanago'||id==='utsubo';
  const original=columns(allowLift),head=Math.round(A.pose(id,7,0).target[0]*448);
  const face=()=>Buffer.from(ctx.getImageData(head-20,0,448-head+20,224).data);
  const originalFace=face();
  const limit=Math.ceil(M.profile(id).amplitude*2.8)+1;
  for(const phase of [0,2,4,6]){
   A.draw(ctx,image,id,7,0,resolve,{swimFrame:phase,swimEffort:2.8});
   const projected=columns(allowLift);
   assert.deepEqual(face(),originalFace,id+' preserves authored head pixels');
   let moved=0;
   for(let x=0;x<head-20;x++){
    if(projected[x]===original[x])continue;
    assert.ok(original.slice(Math.max(0,x-limit),x+limit+1).includes(projected[x]),id+' exact source column');
    moved++;
   }
   assert.ok(moved>0,id+' visible horizontal tail displacement');
  }
 }
});

test('long fish move sideways through turns without lifting flank markings',async()=>{
 const ctx=createCanvas(448,224).getContext('2d');
 function columnKeys(){
  const bytes=shape(ctx).bytes,columns=[];
  for(let x=0;x<448;x++){
   const b=Buffer.alloc(224*4);
   for(let y=0;y<224;y++)b.writeUInt32LE(bytes.readUInt32LE((y*448+x)*4),y*4);
   columns.push(b.toString('base64'));
  }
  return columns;
 }
 for(const id of ['maanago','utsubo','dojo','dojoAlbino','gonzui']){
  const images=new Map();
  for(const src of A.assets(id))images.set(src,await loadImage(path.join(__dirname,'..',src)));
  const resolve=src=>images.get(src),image=resolve(all[id].asset);
  for(const heading of [0,1.25,4.75,6]){
   reference.ShuFishArt.draw(ctx,image,id,7,heading,resolve,{swimFrame:0});
   const originals=new Set(columnKeys());
   const draws=[];
   for(const phase of [0,1,2,3,4,5,6,7]){
    A.draw(ctx,image,id,7,heading,resolve,{swimFrame:phase});
    const columns=columnKeys();
    assert.ok(columns.every(col=>originals.has(col)),id+'/'+heading+' each stripe stays at its original vertical position');
    draws.push(shape(ctx).bytes);
   }
   assert.ok(draws.some(bytes=>!bytes.equals(draws[0])),id+'/'+heading+' visibly advances the stroke');
  }
 }
});
