'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const A=require('./fixtures/current-fish-art.cjs');
const {silhouette}=require('./projected-fish-silhouette.cjs');

async function subject(id){
  const ctx=createCanvas(448,224).getContext('2d');
  const asset=(A.species[id]||A.aquarium[id]).asset;
  const im=await loadImage(path.join(__dirname,'..',asset));
  return (a,frame,drive)=>{
    assert.ok(A.draw(ctx,im,id,7,a,()=>im,{swimFrame:frame,elevated:true,swimDrive:drive}));
    return silhouette(ctx);
  };
}
function band(s,portion){
  const x=Math.round(s.left+(1-portion)*(s.width-1));
  let first=224,last=-1;
  for(let y=0;y<224;y++)if(s.bytes[(y*448+x)*4+3]>100){first=Math.min(first,y);last=y;}
  assert.ok(last>=first,'continuous spine at '+portion);
  return {first,last,mid:(first+last)/2};
}
const range=a=>Math.max(...a)-Math.min(...a);
test('neutral spines no longer hold a tail hooked over the back; cutlassfish has one taper and a rippling dorsal edge',async()=>{
  for(const id of ['tachiuo','utsubo','torafuzame']){
    const draw=await subject(id),tip=[],fin=[],belly=[];
    for(let i=0;i<16;i++){
      const s=draw(0,i/2);
      assert.equal(s.edge,0);
      assert.ok(s.width>264,id+' full length');
      tip.push(band(s,.92).mid);
      const back=band(s,.35);fin.push(back.first);belly.push(back.last);
      if(id==='tachiuo'){
        for(let t=.3;t<.8;t+=.02){
          const slice=band(s,t);
          assert.ok(slice.last-slice.first<49,'no folded tail under the trunk');
        }
      }
    }
    const mean=tip.reduce((a,b)=>a+b)/tip.length;
    assert.ok(Math.abs(mean-139)<22,id+' tail centre '+mean);
    assert.ok(range(tip)>5,id+' tail keeps moving');
    if(id==='tachiuo')assert.ok(range(fin)>range(belly)+2,'the crest travels along the dorsal blade');
  }
});

// Flood-fill from the largest component; tiny antialiased edge samples do
// not count as detached fins. This is independent of the renderer's mask.
function detached(s){
  const v=new Uint8Array(448*224),q=new Int32Array(v.length);
  for(let i=0;i<v.length;i++)v[i]=+(s.bytes[i*4+3]>100);
  const sizes=[];
  for(let i=0;i<v.length;i++){
    if(!v[i])continue;
    q[0]=i;v[i]=0;let size=1;
    for(let j=0;j<size;j++){
      const at=q[j];
      for(const step of [-449,-448,-447,-1,1,447,448,449]){
        if(v[at+step]){v[at+step]=0;q[size++]=at+step;}
      }
    }
    sizes.push(size);
  }
  return sizes.sort((a,b)=>b-a)[1]||0;
}
test('paired fins remain attached through 97 projected headings, both travel directions, original and coloured sharks',async()=>{
  for(const id of ['aosame','yoshikirizame','torafuzame','yoshikirizameJade','aosameCoral','torafuzamePearl']){
    const draw=await subject(id);
    let last;
    for(let i=0;i<=96;i++){
      const s=draw(i/16,i/7);
      const label=id+' step '+i;
      assert.equal(s.edge,0,label);
      assert.ok(s.count>3500,label);
      const stray=detached(s);
      assert.ok(stray<30,label+' loose pixels '+stray);
      if(last)assert.ok(Math.abs(s.count/last-1)<.22,label+' volume');
      last=s.count;
    }
  }
});
test('the elevated swimming wave does not displace the contact point during a fight',async()=>{
  for(const id of ['tachiuo','torafuzame','utsubo','aosame','yoshikirizame']){
    const draw=await subject(id);
    for(const a of [0,1.5,2.625,3,3.375,4.5,6]){
      let saved;
      for(const phase of [0,2,4,6,8]){
        const s=draw(a,phase,.84),[u,v]=A.fightLip(id,A.pose(id,7,a,true));
        const at=(Math.floor(v*224)*448+Math.floor(u*448))*4;
        const face=s.bytes.subarray(at-4,at+8);
        assert.ok(s.bytes[at+3]>100,id+' hook '+a);
        if(saved)assert.deepEqual(face,saved,id+' stable hook '+a);
        saved=face;
      }
    }
  }
});
