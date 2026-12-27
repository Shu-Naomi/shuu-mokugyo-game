'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {load}=require('./fixtures/current-game-scripts.cjs');
const F=load('village-figures'),R=load('rival-anglers'),N=load('tournament-npcs'),W=load('world-life');
const {boot}=require('./game-harness.cjs');
const images=new Map();
function image(name){
  if(!images.has(name))images.set(name,loadImage(path.resolve(__dirname,'..',name)));
  return images.get(name);
}
const pixels=c=>Buffer.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data);
function stats(c){
  const w=c.width,h=c.height,p=pixels(c);
  const rows=new Array(h).fill(0);
  let l=w,r=0,t=h,b=0;
  for(let k=0;k<w*h;k++)if(p[k*4+3]>127){
    const x=k%w,y=Math.floor(k/w);
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);rows[y]++;
  }
  return {l,t,r,b,w:r-l+1,h:b-t+1,rows};
}
function reflect(buffer,width){
  const result=Buffer.alloc(buffer.length);
  for(let i=0;i<buffer.length;i+=4){
    const x=i/4%width;
    result.writeUInt32LE(buffer.readUInt32LE(i),i+4*(width-1-2*x));
  }
  return result;
}
function checkMotion(canvas,label,walking=false){
  const initial=pixels(canvas),feet=initial.subarray(4*canvas.width*92);
  const seen=new Set();
  for(let i=1;i<=40;i++){
    if(!F.advance(canvas,i*.17))continue;
    const frame=pixels(canvas);
    assert.ok(feet.equals(frame.subarray(4*canvas.width*92)),label+' planted boots');
    const {l,t,r,b}=stats(canvas);
    assert.ok(l>0&&t>0&&r<canvas.width-1&&b<canvas.height-1,label+' breathing room');
    seen.add(frame.toString('base64'));
  }
  if(walking)assert.equal(seen.size,0,label);
  else assert.ok(seen.size>=3,label+' has independently moving parts');
  F.advance(canvas,0);
  assert.ok(initial.equals(pixels(canvas)),label+' reduced motion');
  assert.equal(F.advance(canvas,0),false,label+' no duplicate redraw');
}

test('the two heroes retain the aspect ratio of each source pose, both strides, boots and pack',async()=>{
  for(const avatar of ['boy','girl'])for(const column of [0,1,2]){
    const label=avatar+' '+column;
    const canvas=createCanvas(92,116);
    for(const walk of [false,true]){
      const corrected=walk&&column===0&&avatar==='girl';
      const source=await image('assets/player-'+avatar+(corrected?'-front-walk-v252-8':walk?'-walk-v35-final':'')+'.png');
      const poses=[];
      for(const step of walk?[0,1]:[0]){
        assert.ok(F.hero(canvas,source,avatar,column,walk,step),label);
        const {w,h,b,l,r}=stats(canvas);
        assert.ok(b>=105&&b<=108,label+' ground '+b);
        assert.ok(h>=82&&h<=93&&w>=29&&w<=45,label+' size '+w+'x'+h);
        assert.ok(l>14&&r<76,label+' no neighbouring cells');
        if(!walk&&column===0){
          const [ow,oh]=avatar==='boy'?[143,338]:[133,318];
          assert.ok(Math.abs(w/h-ow/oh)<.022,label+' undistorted');
        }
        if(!walk&&column===0)checkMotion(canvas,label);
        poses.push(pixels(canvas));
      }
      if(walk)assert.ok(!poses[0].equals(poses[1]),label+' alternating steps');
    }
  }
});

test('all eight anglers keep their different standing heights, independently of their rods or profiles',async()=>{
  // Measured crown-to-boot spans of the original standing cells, in the
  // runtime 96 by 128 canvas. Staff tips are outside these measurements.
  const heights={sam:124,liao:104,asual:118,dancer:113,gen:105,mina:106,take:115,haru:86};
  const ids=[R.host,...R.anglers,...N.roster].map(p=>p.id);
  assert.deepEqual(ids.sort(),Object.keys(heights).sort());
  for(const id of ids){
    const rival=R.byId(id),sam=id==='sam';
    const atlas=await image(sam?R.hostAsset:rival?R.asset:N.asset);
    const frames=sam?R.hostFrames:rival?R.frames[rival.column]:N.frames[N.byId(id).column];
    const canvas=createCanvas(96,128);
    for(const k of [0,1]){
      const label=id+' '+k;
      assert.ok(F.draw(canvas,atlas,frames[k],id,k));
      const layers=F.rig(canvas,atlas,frames[k],id,k);
      const head=stats(layers.head),body=stats(layers.body),size=body.b-head.t+1;
      assert.ok(Math.abs(size-heights[id])<=(k?2:4),label+' visible height '+size);
      assert.ok(body.b>=124&&body.b<=126,label+' foot line');
      assert.ok(head.w/size>.30&&head.w/size<.45,label+' head width');
      // The chin is the lower edge in the central face column. The tips
      // of a tied scarf or a lock of hair can hang below the chin.
      const x=Math.floor(layers.p.headX),ink=pixels(layers.head);
      let lowest=head.t;
      for(let y=head.t;y<=head.b;y++)if(ink[(y*96+x)*4+3])lowest=y;
      const ratio=(lowest-head.t+1)/size;
      assert.ok(ratio>.328&&ratio<.395,label+' chin '+ratio);
      assert.ok(stats(canvas).l>0&&stats(canvas).r<95,label+' rod and pack');
      checkMotion(canvas,label);
      const front=pixels(canvas);
      assert.ok(F.draw(canvas,atlas,frames[k],id,k,true));
      assert.ok(reflect(front,96).equals(pixels(canvas)),label+' turns as a unit');
    }
  }
});

test('each resident uses four distinct cells and the gait stays on the original paths',async()=>{
  const atlas=await image('assets/village-residents-v238.png');
  const canvas=createCanvas(96,128);
  for(const sprite of new Set(W.residents.map(d=>d.sprite))){
    const poses=new Set();
    for(const frame of [0,1,2,3]){
      const label=sprite+' '+frame;
      assert.ok(W.drawResident(canvas,atlas,sprite,{frame,facing:'right'}));
      const info=stats(canvas);
      assert.ok(info.h>=112&&info.h<=118&&info.b>=124&&info.b<=126,label+' anchored');
      const original=pixels(canvas);
      poses.add(original.toString('base64'));
      checkMotion(canvas,label,frame===1||frame===2);
      assert.ok(W.drawResident(canvas,atlas,sprite,{frame,facing:'left'}));
      assert.ok(reflect(original,96).equals(pixels(canvas)),label+' direction');
    }
    assert.equal(poses.size,4);
  }
  assert.equal(W.drawResident(canvas,atlas,9,{frame:0}),false);
  assert.equal(F.draw(canvas,{complete:false},R.hostFrames[0],'sam',0),false);
  assert.equal(F.draw(canvas,atlas,R.hostFrames[0],'unknown',0),false);
});

test('the game uses the live poses for both facing directions, keeping Chappie on his own sheet',async()=>{
  const app=boot(),w=app.window;
  try{
    const actual=createCanvas(96,128),expected=createCanvas(96,128);
    for(const [id,asset,pair] of [
      ['sam',R.hostAsset,R.hostFrames],['liao',R.asset,R.frames[R.byId('liao').column]],
      ['mina',N.asset,N.frames[N.byId('mina').column]],
    ]){
      const atlas=await image(asset);
      for(const [talking,facing] of [[true,'left'],[false,'left'],[false,'right']]){
        const pose=Number(talking),flip=!talking&&facing===(id==='sam'?'left':'right');
        assert.ok(w.drawVillager(actual,atlas,id,{talking,facing}));
        F.draw(expected,atlas,pair[pose],id,pose,flip);
        assert.ok(pixels(actual).equals(pixels(expected)),id+' '+facing);
      }
    }
    const dogs=await image(R.dogAsset),options={sitting:true,facing:'left'};
    for(const c of [actual,expected]){c.width=128;c.height=96;}
    assert.ok(w.drawVillager(actual,dogs,'chappie',options));
    R.draw(expected,dogs,'chappie',options);
    assert.ok(pixels(actual).equals(pixels(expected)));
    const view=w.document.querySelector('.shopkeeper-sam-svg');
    w.renderSamShop();
    const jacket=view.querySelector('.sam-jacket use').getAttribute('transform');
    const head=view.querySelector('.sam-head use').getAttribute('transform');
    assert.match(head,/scale\(1\./);
    assert.match(jacket,/scale\(0\./);
    w.renderSamShop();
    assert.equal(view.querySelector('.sam-head use').getAttribute('transform'),head,'no cumulative scaling');
    w.eval('s.caught.funa=1; openLakeStory("rivals")');
    const friends=w.document.querySelector('.lake-old-friends');
    assert.ok(friends&&!friends.hidden);
    assert.match(friends.textContent,/じいちゃん\s*サム/);
    assert.equal(w.eval('grandfatherImage.src'),F.grandfather.asset);
    assert.notEqual(F.grandfather.asset,R.hostAsset);
    w.renderLakeStory('arrival');
    assert.equal(w.document.querySelector('.lake-old-friends'),null);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});

test('Grandfather carries the reel on the left and bends the rod without shifting his boots',async()=>{
  const {asset,frame,id}=F.grandfather,atlas=await image(asset);
  const c=createCanvas(96,128);
  assert.ok(F.draw(c,atlas,frame,id,0));
  const layers=F.rig(c,atlas,frame,id,0);
  const head=stats(layers.head),pole=stats(layers.rod),body=stats(layers.body);
  assert.equal(body.b-head.t+1,113);
  assert.ok(head.h>=39&&head.h<=42&&head.w<42);
  assert.ok(pole.r<head.l&&pole.b>head.b&&pole.t>1);
  checkMotion(c,id);
});

test('landing companions keep their own ears and tails and stand on the same foot line',()=>{
  load('lake-memory-art');
  const {companion}=globalThis.ShuLakeMemoryArt;
  const canvas=createCanvas(320,320);
  const sizes={};
  for(const id of ['shuu','grey','riku']){
    assert.ok(companion(canvas,id));
    const first=pixels(canvas),initial=stats(canvas);
    sizes[id]=initial.h;
    assert.equal(canvas.width,100);
    // Ignore the loose tip of Riku's tail, which hangs over the edge.
    const forepaws=p=>p.subarray(4*(94*100+32),4*(94*100+56));
    assert.ok(forepaws(first).some((v,i)=>i%4===3&&v>127));
    const faces=new Set(),tails=new Set();
    for(let k=0;k<66;k++){
      companion(canvas,id,k/12);
      const frame=pixels(canvas),info=stats(canvas);
      assert.ok(forepaws(first).equals(forepaws(frame)),id+' planted paws');
      assert.ok(info.t>0&&info.l>0&&info.r<99&&info.b<=98,id+' all fur fits');
      faces.add(frame.subarray(0,100*4*47).toString('base64'));
      tails.add(frame.subarray(100*4*67).toString('base64'));
    }
    assert.ok(faces.size>=4&&tails.size>=3,id+' ears, eyes and tail move');
    companion(canvas,id);
    assert.ok(first.equals(pixels(canvas)),id+' reduced motion');
  }
  assert.ok(sizes.shuu<sizes.grey&&sizes.grey<sizes.riku);
  assert.equal(companion(canvas,'unknown'),false);
});
