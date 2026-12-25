'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const art=require('./fixtures/current-fish-art.cjs');

for(const id of ['yoshikirizame','yoshikirizameJade']){
  test(id+' banks in the direction of the turn without moving the hook',async()=>{
    const image=await loadImage(path.join(__dirname,'..',art.assets(id)[0]));
    const ctx=createCanvas(448,224).getContext('2d');
    const paint=(heading,swimFrame,swimDrive,turnBank)=>{
      const pose={swimFrame,swimDrive,swimEffort:1.6,turnBank,elevated:true};
      assert.ok(art.draw(ctx,image,id,7,heading,()=>image,pose));
      const [u,v]=art.fightLip(id,art.pose(id,7,heading,true));
      const lip=ctx.getImageData(Math.floor(u*448)-2,Math.floor(v*224)-2,5,5).data;
      assert.ok(lip[51]>=150,'hook on painted upper lip');
      return lip;
    };
    // Beyond the cheeks, only the two pectorals reach these columns.
    const tip=(x,w)=>{
      const bytes=ctx.getImageData(x,0,w,224).data;
      for(let i=bytes.length-1;i>0;i-=4)if(bytes[i]>100)return Math.floor(i/(4*w));
      assert.fail('missing pectoral');
    };
    for(const phase of [0,2,4,6]){
      const lip=paint(3,phase,.72,1);
      assert.ok(tip(80,84)>tip(284,84)+8);
      assert.deepEqual(paint(3,phase,.72,-1),lip);
      assert.ok(tip(284,84)>tip(80,84)+8);
    }
    const sweep=drive=>{
      const heights=[];
      for(let i=0;i<8;i++){
        paint(0,i,drive,0);
        heights.push(tip(0,140));
      }
      return Math.max(...heights)-Math.min(...heights);
    };
    assert.ok(sweep(.92)>sweep(.16)+8,'tail pushes harder during the run');
    assert.equal(sweep(0),0,'reduced motion');
    for(let i=0;i<=96;i++){
      const lip=paint(i/16,1.25,.2,1);
      assert.deepEqual(paint(i/16,5.75,.95,-1),lip,'registered through yaw '+i);
    }
  });
}
