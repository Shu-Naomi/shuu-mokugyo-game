'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const art=require('./fixtures/current-fish-art.cjs');

async function subject(id){
  const sheet=await loadImage(path.join(__dirname,'..',art.assets(id)[0]));
  const ctx=createCanvas(448,224).getContext('2d');
  return (heading,phase,drive)=>{
    const motion={swimFrame:phase,swimDrive:drive,swimEffort:1+drive*1.8,elevated:true};
    assert.ok(art.draw(ctx,sheet,id,7,heading,()=>sheet,motion));
    return ctx;
  };
}
function column(ctx,x){
  const data=ctx.getImageData(x,0,1,224).data;
  let top=224,bottom=-1;
  for(let y=0;y<224;y++)if(data[4*y+3]>100){
    top=Math.min(top,y);bottom=y;
  }
  assert.ok(bottom>top);
  return {height:bottom-top+1,mid:(top+bottom)/2};
}
test('adult Seriola flank markings stay distinct at the pectoral root',async()=>{
  const heights=[];
  for(const id of ['hiramasa','buri','kanpachi']){
    const draw=await subject(id),ctx=draw(0,0,0);
    heights.push(column(ctx,245).height);
    // On the 448px art canvas the stripe lies above a strip of silver
    // scales in buri. It crosses the golden pectoral base in hiramasa.
    const patch=ctx.getImageData(280,127,14,6).data;
    let silver=0,gold=0;
    for(let i=0;i<patch.length;i+=4){
      const r=patch[i],g=patch[i+1],b=patch[i+2];
      if(Math.min(r,g,b)>140 && Math.max(r,g,b)-Math.min(r,g,b)<45)silver++;
      if(r>b+39 && g>b+18)gold++;
    }
    if(id==='buri')assert.ok(silver>48 && gold<12);
    if(id==='hiramasa')assert.ok(gold>45 && silver<12);
  }
  assert.ok(heights[0]+8<heights[1] && heights[1]+6<heights[2]);
});

test('tail excursions differ under load and both turns stay on the hook',async()=>{
  const travel=[];
  for(const id of ['hiramasa','buri','kanpachi']){
    const draw=await subject(id);
    function range(drive){
      const ys=Array.from({length:24},(_,i)=>column(draw(0,i/3,drive),144).mid);
      return Math.max(...ys)-Math.min(...ys);
    }
    assert.equal(range(0),0);
    const run=range(.93);
    assert.ok(run>range(.12)+3);
    travel.push(run);
    for(let i=0;i<=96;i++){
      const yaw=i/16,[u,v]=art.fightLip(id,art.pose(id,7,yaw,true));
      const lip=(t,d)=>draw(yaw,t,d).getImageData(Math.floor(u*448)-2,Math.floor(v*224)-2,5,5).data;
      const held=lip(.25,.15);
      assert.ok(held[51]>=150,id+' lip at '+yaw);
      assert.deepEqual(held,lip(5.5,1),id+' registration at '+yaw);
    }
  }
  assert.ok(travel[0]<travel[1] && travel[1]<travel[2]);
});
