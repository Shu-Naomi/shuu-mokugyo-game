// node --test tests/fish-face-161.test.cjs
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const art=require('../fish-art-252-161.js');
let canvas;
try{canvas=require('@napi-rs/canvas');}catch(error){
  if(error.code!=='MODULE_NOT_FOUND')throw error;
}
const pixels={skip:canvas?false:'Install @napi-rs/canvas to compare the actual art'};

// Find connected dark patches near eye level. Ignore thin outlines, isolated
// scale marks and the long dark streaks left by distorted pupils.
function pupils(ctx,mouthX,eyeY){
  const {width,data}=ctx.getImageData(mouthX-56,eyeY-12,113,25);
  const dark=new Uint8Array(data.length/4),eyes=[];
  for(let i=0;i<data.length;i+=4)
    dark[i/4]=data[i+3]>160&&data[i]+data[i+1]+data[i+2]<105;
  for(let i=0;i<dark.length;i++){
    if(!dark[i])continue;
    const patch=[i];
    dark[i]=0;
    let left=width,right=0,top=25,bottom=0;
    for(const p of patch){
      const x=p%width,y=Math.floor(p/width);
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const j=p+dy*width+dx;
        if(x+dx>=0&&x+dx<width&&dark[j]){dark[j]=0;patch.push(j);}
      }
    }
    const w=right-left+1,h=bottom-top+1,y=(top+bottom)/2-12;
    if(Math.abs(y)<=3&&w>=3&&w<=8&&h>=5&&h<=13&&patch.length>=12&&patch.length>.45*w*h)
      eyes.push({x:(left+right)/2-56,y});
  }
  return eyes.sort((a,b)=>a.x-b.x);
}

// Approximate eye height above the lip and frontal eye spacing at 448 × 224.
for(const [id,rise,span] of [['namazu',14,65],['tanago',12,49],['browntrout',6,55]]){
  test(id+' keeps the hook on the fish and both eyes intact through the front turn',pixels,async()=>{
    const image=await canvas.loadImage(path.join(__dirname,'..',art.assets(id)[0]));
    const ctx=canvas.createCanvas(448,224).getContext('2d');
    for(let step=0;step<=96;step++){
      const yaw=step/16,label=id+' yaw '+yaw;
      const motion={swimFrame:15.3+(step-48)/6,swimDrive:.42,elevated:true,swimEffort:1};
      ctx.clearRect(0,0,448,224);
      assert.ok(art.draw(ctx,image,id,7,yaw,()=>image,motion),label);
      const [u,v]=art.fightLip(id,art.pose(id,7,yaw,true));
      const x=Math.floor(u*448),y=Math.floor(v*224);
      assert.ok(ctx.getImageData(x,y,1,1).data[3]>=150,label+' hook contact');
      // Includes 2.625 and 3.375 as well as their neighboring poses.
      if(step<41||step>55)continue;
      const eyes=pupils(ctx,x,y-rise);
      assert.equal(eyes.length,2,label+' distinct pupils');
      const [a,b]=eyes;
      assert.ok(a.x<0&&b.x>0&&Math.abs(a.y-b.y)<=3,label+' eye alignment');
      assert.ok(b.x-a.x>=.8*span&&b.x-a.x<=1.1*span,label+' eye spacing');
    }
  });
}
