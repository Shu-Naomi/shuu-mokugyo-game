const test=require('node:test');
const assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {load}=require('./fixtures/current-game-scripts.cjs');
const camera=load('white-shark');
const art=require('./fixtures/current-fish-art.cjs');

test('both sharks open on-axis, close before turning and finish on the original clock',()=>{
  for(const boss of [false,true])for(const lure of [false,true]){
    const scene={clientWidth:640,clientHeight:320,classList:{add(){},remove(){}}};
    const state=camera.begin(scene,createCanvas(640,320),100,lure,boss);
    let peak=0,far=0;
    for(let ms=0;ms<1790;ms+=10){
      const shot=camera.tick(state,ms+100,5,false);
      if(shot.gape>0)assert.equal(shot.heading,3);
      if(ms===1110)assert.equal(shot.gape,1);
      const pose={displayScale:1,rotation:0,offsetX:0,offsetY:0};
      camera.frame(pose,shot,{offsetWidth:208,offsetHeight:104},scene,65,50);
      if(ms===520)far=pose.displayScale;
      peak=Math.max(peak,pose.displayScale);
    }
    assert.ok(peak>far*8);
    assert.equal(camera.tick(state,1890,5,false),null);
  }
});

test('the lord has two separate ember eyes and the opening jaw leaves both sockets and hook point fixed',async()=>{
  const im=await loadImage(require('path').join(__dirname,'../assets/fish-hoojirozame-252-125.webp'));
  const ctx=createCanvas(448,224).getContext('2d');
  art.draw(ctx,im,'kurouzu',7,3,()=>im,{swimFrame:1,swimDrive:.2});
  const head=()=>ctx.getImageData(170,110,108,43).data;
  const original=head();
  for(const x of [182,265]){
    const eye=ctx.getImageData(x-5,134,11,9).data;
    const embers=eye.filter((r,i)=>i%4===0&&r>160&&eye[i+1]<185).length;
    assert.ok(embers>3 && embers<40, String(embers));
  }
  const lip=()=>art.fightLip('kurouzu',art.pose('kurouzu',7,3));
  const anchor=lip();
  const chin=()=>ctx.getImageData(224,211,1,1).data[3];
  assert.equal(chin(),0);
  camera.drawJaws(ctx,1,true);
  assert.ok(chin()>240);
  assert.deepEqual(head(),original);
  assert.deepEqual(lip(),anchor);
});
