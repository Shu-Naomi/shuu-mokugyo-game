const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const Data=require('../scene-layers-252-107.js');
const Baseline=require('../layered-scenery.js');
const Art=require('../layered-scenery-252-121.js');

async function sceneFor(key,weather){
  const env={season:'summer',period:'day',weather},definition=Data.get(key,env);
  const source=await loadImage(path.join(__dirname,'..',definition.source));
  return Art.prepare(source,null,definition,env,createCanvas);
}
function frame(art,scene,time,options){
  const c=createCanvas(scene.width,scene.height);
  art.motion(c,scene,time,options);
  return Buffer.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data);
}
test('the new lake rings animate and leave the entire bobber area unchanged',async()=>{
  const scene=await sceneFor('surface-lake','rain');
  const points=scene.parts.flatMap(part=>part.rainSamples||[]);
  const sample=points.reduce((closest,p)=>Math.abs(p.x-scene.width*.55)+Math.abs(p.y-scene.height*.61)
    <Math.abs(closest.x-scene.width*.55)+Math.abs(closest.y-scene.height*.61)?p:closest);
  const cover=Math.max(844/scene.width,354/scene.height);
  const focus=Art.lakeRainFocus(scene.width,scene.height,844,354,
    (sample.x*cover+(844-scene.width*cover)/2)/844*100,
    (sample.y*cover+354-scene.height*cover)/354*100);
  const protectedFrames=[];
  for(const time of [205,525,845,1165]){
    const raw=frame(Art,scene,time),quiet=frame(Art,scene,time,{rainFocus:focus});
    let suppressed=0;
    for(let y=0;y<scene.height;y++)for(let x=0;x<scene.width;x++){
      const i=(y*scene.width+x)*4;
      if(raw.readUInt32LE(i)!==quiet.readUInt32LE(i)){
        assert.ok(Math.abs(x-focus.x)<=focus.rx+13 && Math.abs(y-focus.y)<=focus.ry+7);
        assert.equal(scene.parts.some(p=>p.kind==='water' && p.rainSamples?.some(s=>Math.abs(s.x-x)<=6&&Math.abs(s.y-y)<=3)),true);
        suppressed++;
      }
    }
    protectedFrames.push(suppressed);
    assert.notDeepEqual(raw,frame(Baseline,scene,time),'the lake does not just reuse generic ripple pixels');
  }
  assert.ok(protectedFrames.some(n=>n>0),'a real ring was removed from the focus area');
  assert.notDeepEqual(frame(Art,scene,205),frame(Art,scene,525));
});
test('sunny lake, reduced motion, and rain in another fishing scene stay pixel-identical to baseline',async()=>{
  for(const [id,weather,options] of [
    ['surface-lake','sunny',{}],
    ['surface-lake','rain',{reducedMotion:true}],
    ['surface-river','rain',{}],
  ]){
    const scene=await sceneFor(id,weather);
    assert.deepEqual(frame(Art,scene,1100,options),frame(Baseline,scene,1100,options),id+' '+weather);
  }
});
test('lake cover math follows the bobber on short and tall views',()=>{
  assert.deepEqual(Art.lakeRainFocus(1000,500,800,300,50,100),{x:500,y:500,rx:35,ry:28.75});
  assert.deepEqual(Art.lakeRainFocus(1000,500,600,500,50,50),{x:500,y:250,rx:28,ry:23});
  assert.equal(Art.lakeRainFocus(1000,500,600,500,NaN,50),null);
});
