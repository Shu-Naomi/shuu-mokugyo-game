const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const water=require('./fixtures/current-game-scripts.cjs').load('fishing-water');
const layers=require('./fixtures/current-game-scripts.cjs').load('scene-layers');
const day={weather:'sunny',period:'day'};
const fixture=()=>({clientWidth:844,clientHeight:351,style:{getPropertyValue:()=> '52%'}});
function pixels(canvas){
  return canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
}
function difference(a,b){
  let changed=0;
  for(let k=3;k<a.length;k+=4)if(Math.abs(a[k]-b[k])>3)changed++;
  return changed;
}
function energy(rgba){
  let n=0;
  for(let k=3;k<rgba.length;k+=4)n+=rgba[k];
  return n;
}

test('cast crests move in all landscape paintings and leave the art intact',async()=>{
  const images=new Map();
  const cast=Object.freeze({phase:'cast'});
  for (const id of layers.ids.filter(id=>id.startsWith('surface-'))){
    const def=layers.get(id,day);
    if(!images.has(def.source))images.set(def.source,await loadImage(path.join(__dirname,'..',def.source)));
    const image=images.get(def.source),[x,y,w,h]=def.sourceRect||[0,0,1,1];
    const original=createCanvas(512,Math.round(512*image.height*h/(image.width*w)));
    original.getContext('2d').drawImage(image,x*image.width,y*image.height,w*image.width,h*image.height,0,0,512,original.height);
    const saved=pixels(original);
    const layer=createCanvas(1,1);layer.style={};layer.ownerDocument={createElement:()=>createCanvas(1,1)};
    const draw=water.surface(layer,original,id.slice(8),day,fixture());
    assert.equal(typeof draw,'function',id);
    draw(.25,cast);const first=pixels(layer);
    draw(1.65,cast);const second=pixels(layer);
    const changed=difference(first,second);
    assert.ok(changed>70 && changed<layer.width*layer.height*.05,id+' changed pixels '+changed);
    assert.deepEqual(pixels(original),saved);
    // Northern and southern bridge decks are at opposite ends of the art.
    const row=id.endsWith('bridge-south') ? .15 : .94;
    if(id!=='surface-harbor')assert.equal(energy(first.subarray((Math.floor(layer.height*row)*layer.width)*4,
      (Math.floor(layer.height*row)+1)*layer.width*4)),0,id+' fixed shore or planks');
    if(id==='surface-lake'){
      draw(1.65,{phase:'wait'});draw(2.05,{phase:'wait',nibbleShown:true});
      const ripple=pixels(layer);draw(2.05,cast);
      assert.ok(difference(pixels(layer),ripple)>80,'splash independently follows the float');
    }
  }
});

test('moving caustics attenuate at depth and tail bubbles follow real strokes without altering the fight',()=>{
  const canvas=createCanvas(1,1),fish={offsetWidth:120},view=fixture();
  const still=Object.freeze({phase:'fight',depth:'shallow',x:51,y:48,facing:1,swimTick:15});
  const draw=water.underwater(canvas,day,fish,view);
  draw(.75,still);const lit=pixels(canvas);
  draw(.75,{...still,depth:'deep'});assert.ok(energy(pixels(canvas))<energy(lit)*.7);
  draw(1.1,still);const before=pixels(canvas);
  assert.ok(difference(lit,before)>2000);
  draw(1.1,Object.freeze({...still,tailKick:true}));
  assert.ok(difference(before,pixels(canvas))>1);
  draw(2.4,still);const settled=pixels(canvas);
  const reference=water.underwater(canvas,day,fish,view);
  reference(2.4,still);
  assert.deepEqual(pixels(canvas),settled,'bubble trail dissipates');
  water.underwater(canvas,{period:'night'},fish,view)(.75,still);
  assert.ok(energy(pixels(canvas))<energy(lit)*.5);
});
