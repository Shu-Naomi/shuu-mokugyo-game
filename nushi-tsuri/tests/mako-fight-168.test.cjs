'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const art=require('./fixtures/current-fish-art.cjs');

async function mako(id){
  const image=await loadImage(path.join(__dirname,'..',art.assets(id)[0]));
  const ctx=createCanvas(448,224).getContext('2d');
  const paint=(heading,swimFrame,swimDrive,turnBank=0)=>{
    const pose={swimFrame,swimDrive,swimEffort:1.6,turnBank,elevated:true};
    assert.ok(art.draw(ctx,image,id,7,heading,()=>image,pose));
    const [u,v]=art.fightLip(id,art.pose(id,7,heading,true));
    const x=Math.floor(u*448),y=Math.floor(v*224);
    const lip=ctx.getImageData(x-2,y-2,5,5).data;
    assert.ok(lip[51]>=150,id+' hook on painted upper lip at '+heading);
    return {x,y,lip};
  };
  const pixels=()=>new Uint32Array(ctx.getImageData(0,0,448,224).data.buffer);
  const bottom=(x,width)=>{
    const data=ctx.getImageData(x,0,width,224).data;
    for(let i=data.length-1;i>=0;i-=4)if(data[i]>100)return Math.floor(i/(4*width));
    assert.fail(id+' missing fin in columns '+x+'..'+(x+width-1));
  };
  return {paint,pixels,bottom};
}

for(const id of ['aosame','aosameCoral']){
  test(id+' keeps its upper jaw on the hook throughout the turn and mirrors the resting silhouette',async()=>{
    const {paint,pixels}=await mako(id);
    for(let i=0;i<=96;i++){
      const heading=i/16;
      const lip=paint(heading,1.25,.15,1);
      assert.deepEqual(paint(heading,5.75,.95,-1),lip,'fixed jaw at '+heading);
      if(i>=48)continue;
      paint(heading,2,0);
      const a=pixels();
      paint(6-heading,6,0);
      const b=pixels();
      for(let row=0;row<448*224;row+=448){
        for(let x=0;x<448;x++){
          if(a[row+x]!==b[row+447-x])assert.fail('asymmetric resting pose at '+heading);
        }
      }
    }
  });

  test(id+' banks into the turn, drives its tail harder under load and rests at zero drive',async()=>{
    const {paint,pixels,bottom}=await mako(id);
    // In the nose-on projection only the pectoral blades reach these columns.
    for(const phase of [0,2,4,6]){
      const lip=paint(3,phase,.95,1);
      assert.ok(bottom(0,170)>bottom(278,170)+4,'left fin dips');
      assert.deepEqual(paint(3,phase,.95,-1),lip);
      assert.ok(bottom(278,170)>bottom(0,170)+4,'right fin dips');
    }
    const sweep=drive=>{
      const heights=[];
      for(let phase=0;phase<8;phase++){
        paint(0,phase,drive);
        heights.push(bottom(0,136));
      }
      return Math.max(...heights)-Math.min(...heights);
    };
    assert.ok(sweep(.95)>sweep(.15)+6,'the rear stroke grows during a run');
    paint(3,1,0,1);
    const still=pixels();
    paint(3,5,0,-1);
    const rest=pixels();
    assert.ok(still.every((value,i)=>value===rest[i]),'zero drive keeps the same pose');
  });
}
