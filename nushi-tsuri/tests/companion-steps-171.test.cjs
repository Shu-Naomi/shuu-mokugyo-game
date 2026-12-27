'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
const scripts=require('./fixtures/current-game-scripts.cjs');

const dogs=['shuu','riku','grey'];
const game=file=>path.join(__dirname,'..',file);
const art=(async()=>{
  const scope={Path2D};
  vm.runInNewContext(fs.readFileSync(game(scripts.file('shu-companion')),'utf8'),scope);
  const other={};
  for(const id of dogs)other[id]=await loadImage(game('assets/'+id+'-walk.png'));
  const idle=await loadImage(game('assets/dog-idles.png'));
  scope.ShuCompanion.bind(()=>({walk:other.shuu,other,idle}));
  return scope.ShuCompanion;
})();

// Leave transparent space *below* ground, or the bottom of the canvas can
// silently clip the old stray marks from the grey Shiba's middle frame.
function image(w,floor,draw){
  const c=createCanvas(w,floor+72),ctx=c.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  draw(ctx);
  const data=ctx.getImageData(0,0,w,c.height).data;
  let top=floor,bottom=0,cream=0,tip=0,blue=0,purple=0,teal=0;
  for(let i=0;i<data.length;i+=4){
    if(data[i+3]<128)continue;
    const y=Math.floor(i/4/w),x=i/4%w;
    const r=data[i],g=data[i+1],b=data[i+2];
    top=Math.min(top,y);bottom=Math.max(bottom,y);
    if(y>floor-156&&y<floor-48&&r>200&&g>156&&b>90)cream++;
    if(x>w/2+54&&r>175&&g>150&&b>118)tip++;
    if(b>r+31&&b>g+12)blue++;
    if(b>g+16&&r>g+6)purple++;
    if(g>r+20&&b>r+14)teal++;
  }
  return {top,bottom,cream,tip,blue,purple,teal,data:Buffer.from(data)};
}

test('each stride keeps the real feet, curl, scarf and brush on the walking grid',async()=>{
  const C=await art;
  for(const id of dogs)for(let col=0;col<4;col++){
    const tops=[];
    for(const frame of [0,1,2,3,null]){
      const label=id+' heading '+col+' step '+frame;
      const pic=image(320,320,ctx=>assert.ok(C.trail(ctx,id,col,frame,160,320,320)));
      assert.equal(pic.bottom,319,label);
      tops.push(pic.top);
      if(col!==3)continue;
      if(id==='shuu')assert.ok(pic.cream>2000&&pic.blue>450,label);
      if(id==='grey')assert.ok(pic.cream>1100&&pic.purple>600,label);
      if(id==='riku')assert.ok(pic.tip>500&&pic.teal>800,label);
    }
    assert.ok(Math.max(...tops)-Math.min(...tops)<=14,id+' has no shrunken middle cell');
  }
  const back=image(320,300,ctx=>C.draw(ctx,{walk:true,back:1,step:0}));
  assert.ok(back.cream>2000&&back.blue>450,'the free-roaming Shiba also keeps its tail between steps');
});

test('shoreline gestures leave the paws planted and the lake intact',async()=>{
  const C=await art;
  const heights={};
  for(const id of dogs){
    const pose=t=>image(180,124,ctx=>assert.ok(C.watch(ctx,id,90,124,100,0,false,t,'wag')));
    const a=pose(.13),b=pose(.39);
    assert.ok(Math.abs(a.bottom-123)<=1);
    assert.equal(a.bottom,b.bottom);
    assert.ok(!a.data.equals(b.data),id+' still moves above its ankles');
    assert.ok(a.data.subarray(119*180*4).equals(b.data.subarray(119*180*4)),id+' paws');
    heights[id]=a.bottom-a.top;
    const c=createCanvas(180,152),ctx=c.getContext('2d');
    ctx.fillStyle='#316987';ctx.fillRect(0,0,c.width,c.height);
    C.watch(ctx,id,90,124,100,0,false,.49,'ears');
    assert.ok(ctx.getImageData(0,0,c.width,c.height).data.every((v,i)=>i%4!==3||v===255));
  }
  assert.ok(heights.riku>heights.grey&&heights.grey>heights.shuu);
});

test('a missed catch keeps the side step in scale and the feet planted on either side of the angler',async()=>{
  const C=await art;
  for(const id of dogs)for(const mirror of [false,true]){
    const frame=ms=>image(320,248,ctx=>{
      ctx.canvas.dataset={};
      assert.ok(C.fieldMiss(ctx.canvas,id,ms,mirror,false));
    });
    const rear=frame(130),look=frame(950);
    for(const ms of [475,555,1500,1550,3100,3230]){
      const step=frame(ms),label=id+' at '+ms;
      assert.ok(Math.abs(step.bottom-rear.bottom)<=2,label+' paws');
      assert.ok(Math.abs(step.top-look.top)<=20,label+' shoulder height');
      // In particular, keep the collie’s white tail tip inside the map cell.
      for(let y=0;y<320;y++){
        const offset=y*320*4;
        assert.ok(step.data[offset+3]<128 && step.data[offset+319*4+3]<128,label+' edges');
      }
    }
  }
});

test('reduced motion holds the Shiba still while waiting on the path or by the water',async()=>{
  const C=await art;
  const field=createCanvas(320,320),layer=createCanvas(1280,720);
  field.dataset={};layer.dataset={};layer.style={};
  const ctx=layer.getContext('2d');
  const b={phase:'prep'},model={box:{x:200,y:120,scale:1}};
  function sample(t){
    C.map(field,null,t,true);
    ctx.clearRect(0,0,1280,720);
    C.surface(ctx,layer,{width:640},model,b,'',{},t,0,true,{x:50});
    return [field,layer].map(c=>Buffer.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data));
  }
  const first=sample(6000);
  for(const t of [6800,12300,42600]){
    sample(t).forEach((pixels,i)=>assert.ok(pixels.some(v=>v)&&first[i].equals(pixels)));
  }
});
