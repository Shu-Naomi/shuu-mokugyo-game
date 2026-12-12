'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const path=require('node:path');
const scripts=require('./fixtures/current-game-scripts.cjs');
const foam=scripts.load('stream-foam');
const art=scripts.load('layered-scenery');
const views=scripts.load('scene-layers');
const up='stream-bridge-upstream';
const day={season:'summer',period:'day',weather:'cloudy'};
const capture=canvas=>canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
async function panel(kind,env=day){
  const def=views.get('surface-'+kind,env);
  const file=await loadImage(path.join(__dirname,'..',def.source));
  const scene=art.prepare(file,null,def,env,createCanvas);
  const source=createCanvas(scene.width,scene.height);
  art.compose(source,scene,{staticOnly:true});
  const saved=capture(source);
  const canvas=createCanvas(1,1);
  canvas.style={};canvas.ownerDocument={createElement:()=>createCanvas(1,1)};
  const draw=foam.create(canvas,source,kind,env);
  if(kind===up){
    const chunked=createCanvas(1,1);
    chunked.style={};chunked.ownerDocument=canvas.ownerDocument;
    const run=foam.create(chunked,source,kind,env,true);
    assert.equal(chunked.hidden,true);
    for(let i=0;chunked.hidden && i<300;i++)run(.5);
    assert.equal(chunked.hidden,false,'first frame ready');
    draw(.5);
    assert.deepEqual(capture(chunked),capture(canvas),'split preparation preserves every pixel');
  }
  draw(0);
  assert.equal(canvas.style.objectFit,'cover');
  assert.equal(canvas.style.objectPosition,'center bottom');
  return {at(t){draw(t);return capture(canvas)},intact(){assert.deepEqual(capture(source),saved)}};
}
function changes(first,last,[x,y,w,h]){
  let n=0;
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const k=(j*1024+i)*4;
    if(Math.abs(first[k]-last[k])+Math.abs(first[k+3]-last[k+3])>12)n++;
  }
  return n;
}
test('upstream at the bridge: two falling curtains, spray, riffles and rocky eddies move independently of shore and deck',async()=>{
  const view=await panel(up);
  const a=view.at(.41),b=view.at(1.18);
  for(const [zone,area,min] of [
    ['right fall',[682,88,29,57],720],['centre fall',[499,110,46,26],380],
    ['spray',[629,130,39,37],18],['ledge',[416,204,69,24],230],
    ['foam',[377,236,135,35],300],['eddy',[150,293,66,41],110]
  ]) assert.ok(changes(a,b,area)>min,zone);
  for(const fixed of [[0,0,1024,66],[247,294,58,21],[507,151,34,24],[815,92,170,75],[0,385,1024,127]])
    assert.equal(changes(a,b,fixed),0,'dry area '+fixed);
  assert.deepEqual(view.at(.41),a,'no drift or random input');
  view.intact();
});
test('the bright front of a cascade travels down, including in slow and uneven frames',async()=>{
  const view=await panel(up);
  for(const time of [.75,2.11,68.73]){
    const prev=view.at(time-.05),now=view.at(time),next=view.at(time+.05);
    // Remove the fixed shape, then correlate successive brightness changes.
    // The strongest correlation must be below the previous position.
    const scores=[];
    for(let dy=-13;dy<=13;dy++){
      let n=0;
      for(let y=100;y<136;y++)for(let x=680;x<708;x++){
        const i=(y*1024+x)*4,j=i+dy*4096;
        n+=(now[i]-prev[i])*(next[j]-now[j]);
      }
      scores.push(n);
    }
    const drift=scores.indexOf(Math.max(...scores))-13;
    assert.ok(drift>=2 && drift<=12,'downward flow: '+drift);
  }
});
test('bank and downstream use their own coordinates, preserve night lighting, and leave other locales alone',async()=>{
  const shore=await panel('mountain-stream',{...day,period:'night',weather:'rain'});
  const a=shore.at(1.6),b=shore.at(1.9);
  assert.ok(changes(a,b,[748,139,28,62])>470,'bank fall');
  // Measure the visible light contribution. Tiny droplets at alpha 1 or 2
  // lose RGB precision when the canvas is read back from premultiplied RGBA.
  for(let i=0;i<a.length;i+=4)assert.ok(a[i]*a[i+3]<110*255,'no daytime whites at night');
  assert.equal(changes(a,b,[0,450,1024,62]),0,'dry bank');
  const down=await panel('stream-bridge-downstream');
  const d=down.at(1),e=down.at(1.75);
  assert.ok(changes(d,e,[442,165,156,44])>340,'far rapids');
  assert.equal(changes(d,e,[0,221,1024,291]),0,'calm water and deck');
  for(const kind of ['lake','harbor','mountain-pond','marsh-bridge-north','mountain-marsh'])
    assert.equal(foam.supported(kind),false);
});
