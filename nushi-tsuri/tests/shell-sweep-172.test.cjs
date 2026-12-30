'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const game=require('./fixtures/current-game-scripts.cjs');
const art=require('./fixtures/current-fish-art.cjs');
const plans=game.load('fish-anatomy');
const tiers=game.load('fish-materials');
const width=448,height=224;

test('new paintings preserve the measured species lengths and use their own contact points',async()=>{
  const lengths={moroko:320,tsukibai:359,hanagoromo:312,inahomori:355,
    nekozame:334,mitsukurizame:363,torafuzame:358,kawabatamoroko:320,
    nattereri:312,hariyo:319,hotokedojo:346,itachizame:331};
  for(const [key,length]of Object.entries(lengths)){
    assert.equal(plans[key].length,length,key+' display length');
    if(key==='moroko'){
      assert.deepEqual(art.assets(key),['assets/fish-moroko-v215.png']);
      continue;
    }
    assert.deepEqual(art.assets(key),['assets/fish-'+key+'-252-172.png']);
    const [u,v]=art.sourceHead(key,0);
    assert.equal(u,plans[key].jaw[0]/320,key);
    assert.equal(v,plans[key].jaw[1]/tiers[key].h,key);
  }
  assert.equal(art.liveModel('itachizameAmber'),'itachizame');
  assert.equal(await require('./fish-plates.cjs')(),11);
});

test('source markings and fin outlines remain distinct at native resolution',async()=>{
  const profile=async id=>{
    const picture=await loadImage(path.resolve(__dirname,'..',art.assets(id)[0]));
    const c=createCanvas(picture.width,picture.height).getContext('2d');
    c.drawImage(picture,0,0);
    const data=c.getImageData(0,0,picture.width,picture.height).data;
    const at=(x,y,k)=>data[4*(x+y*picture.width)+k];
    function mean(x,y,k){
      let sum=0;
      for(let u=x-2;u<=x+2;u++)for(let v=y-1;v<=y+1;v++)sum+=at(u,v,k);
      return sum/15;
    }
    function pixels(x,start=0,end=picture.height){
      let count=0;
      for(let y=start;y<end;y++)if(at(x,y,3))count++;
      return count;
    }
    return {mean,pixels,height:picture.height};
  };
  const stickle=await profile('hariyo');
  let spines=0;
  for(let x=135;x<=230;x++)if(stickle.pixels(x,0,11)&&!stickle.pixels(x-1,0,11))spines++;
  assert.equal(spines,3,'three separate dorsal spines');
  assert(stickle.pixels(43)<stickle.pixels(156)*.3,'narrow caudal peduncle');
  const brook=await profile('hotokedojo'),gold=await profile('kawabatamoroko');
  assert(brook.pixels(9)>brook.pixels(43),'rounded caudal margin');
  assert(gold.pixels(9)<gold.pixels(43),'forked caudal margin');
  assert(gold.mean(197,46,1)+45<gold.mean(197,65,1),'lateral stripe above silver flank');
  const red=await profile('nattereri');
  assert(red.pixels(156)>2*gold.pixels(156),'deep piranha body');
  assert(red.mean(194,142,0)>red.mean(194,142,1)*2,'red ventral scales');
  const goblin=await profile('mitsukurizame'),horn=await profile('nekozame');
  assert(goblin.pixels(300)<10&&plans.mitsukurizame.jaw[0]<285,'thin rostrum extends beyond the jaw');
  assert(horn.pixels(210,0,40)>30&&horn.pixels(116,0,40)>5,'two tall dorsals');
  assert(plans.itachizame.fin[0]-plans.itachizame.fin[2]>40,'swept pectoral');
  const eel=await profile('tsukibai'),rice=await profile('inahomori'),flower=await profile('hanagoromo');
  assert(eel.height<rice.height&&rice.height*2<flower.height,'distinct regional profiles');
});

test('an outward beat on an oblique eel keeps the tail in view on both flanks',async()=>{
  const id='tsukibai',image=await loadImage(path.resolve(__dirname,'..',art.assets(id)[0]));
  const c=createCanvas(width,height).getContext('2d');
  // The legacy atlas clock adds a stroke to an already flexed projection.
  // Check intermediate angles and forcing the tail away from the jaw.
  for(const h of [.25,.5,.625,.75,.875,1,1.125,1.25])for(const heading of [h,6-h]){
    const widths=new Set();
    for(const motion of [undefined,{swimFrame:1},{swimFrame:3},{swimFrame:6},
        {swimFrame:0,swimDrive:1,swimEffort:2.8,elevated:true,resistanceBend:-1.6}]){
      assert(art.draw(c,image,id,7,heading,()=>image,motion));
      const data=c.getImageData(0,0,width,height).data;
      const msg=heading+' / '+(motion?.swimFrame??'rest');
      let left=width,right=-1,top=height,bottom=-1;
      for(let i=3;i<data.length;i+=4){
        if(data[i]<=100)continue;
        const x=(i>>2)%width,y=(i>>2)/width|0;
        if(x<left)left=x;if(x>right)right=x;
        if(y<top)top=y;if(y>bottom)bottom=y;
      }
      assert(Math.min(left,width-1-right,top,height-1-bottom)>=4,'tail margin '+msg);
      assert(right-left>220,'entire silhouette '+msg);
      widths.add(right-left);
    }
    assert(widths.size>=3,'stroke must remain visible '+heading);
  }
});

// Step halfway between the old 1/16 samples. An unchanged frame every other
// step or a discontinuity on switching source cells is perceptible in motion.
for(const id of ['tenagaebi','zarigani'])test(id+' rotates through subframes without holds or jumps',async()=>{
  const image=await loadImage(path.resolve(__dirname,'..',art.assets(id)[0]));
  const c=createCanvas(width,height).getContext('2d');
  let prev,previousDelta;
  for(let i=0;i<=192;i++){
    const heading=i/32;
    assert.equal(art.pose(id,7,heading).heading,heading);
    assert(art.draw(c,image,id,7,heading,()=>image,{swimDrive:.5,swimFrame:3.8}));
    const rgba=c.getImageData(0,0,width,height).data;
    const [u,v]=art.fightLip(id,art.pose(id,7,heading,true));
    assert(rgba[4*(Math.floor(u*width)+width*Math.floor(v*height))+3]>185,id+' mouth '+heading);
    let mass=0,x=0,y=0,delta=0,edge=0;
    for(let p=0,j=3;p<width*height;p++,j+=4){
      const a=rgba[j];
      if(prev)delta+=Math.abs(a-prev.rgba[j]);
      if(!a)continue;
      const px=p%width,py=p/width|0;
      if(!px||!py||px===width-1||py===height-1)edge+=a;
      x+=px*a;y+=py*a;mass+=a;
    }
    assert(mass>1500*255,id+' coverage '+heading);
    assert.equal(edge,0,id+' cropped at '+heading);
    x/=mass;y/=mass;
    if(prev){
      const label=id+' at '+heading;
      assert(delta/mass>.01&&delta/mass<.18,label+' outline '+delta/mass);
      const dx=x-prev.x,dy=y-prev.y;
      if(previousDelta)assert(Math.hypot(dx-previousDelta.x,dy-previousDelta.y)<1,label+' acceleration');
      previousDelta={x:dx,y:dy};
    }
    prev={rgba,x,y};
  }
  // The aquarium switches to a CSS mirror of the resting side when a
  // complete turn ends. There must be no second change of registration.
  const flip=prev.rgba;
  assert(art.draw(c,image,id,8,0,()=>image,{swimDrive:.5,swimFrame:3.8}));
  const side=c.getImageData(0,0,width,height).data;
  let total=0;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)
    total+=Math.abs(side[4*(y*width+x)+3]-flip[4*(y*width+width-x-1)+3]);
  assert(total<12*255,id+' mirrored endpoint '+total/255);
});

test('the catch card samples subframes and cancels both shell drawings on dismissal',()=>{
  const {boot}=require('./game-harness.cjs');
  const app=boot();
  try{
    const observed=app.window.eval(`(()=>{
      let rid=500,now=performance.now();const callbacks=new Map(),renders=[];
      const before=requestAnimationFrame,clear=cancelAnimationFrame,render=renderCatchFishLife;
      const original=motionPreference.matches,media=window.matchMedia;
      try{
        window.requestAnimationFrame=cb=>{callbacks.set(++rid,cb);return rid};
        window.cancelAnimationFrame=id=>callbacks.delete(id);
        renderCatchFishLife=(f,step,elapsed=0)=>renders.push([f.id,elapsed]);
        now=performance.now();
        startCatchFishLife(fish.find(f=>f.id==='zarigani'));
        for(let i=1;i<9;i++){
          const cb=callbacks.get(catchShellFrame);callbacks.delete(catchShellFrame);
          cb(now+i*1000/60);
        }
        const old=catchShellFrame;
        startCatchFishLife(fish.find(f=>f.id==='tenagaebi'));
        const noOld=!callbacks.has(old),next=catchShellFrame;
        hideCatchCard();
        const stopped=!callbacks.has(next)&&!catchShellFrame;
        motionPreference.matches=true;
        window.matchMedia=query=>query===motionQuery?motionPreference:media.call(window,query);
        startCatchFishLife(fish.find(f=>f.id==='tenagaebi'));
        return {noOld,stopped,reduced:!catchShellFrame,paint:renders.filter(a=>a[0]==='zarigani').length};
      }finally{
        stopCatchAnimation();
        motionPreference.matches=original;window.matchMedia=media;
        window.requestAnimationFrame=before;window.cancelAnimationFrame=clear;
        renderCatchFishLife=render;
      }
    })()`);
    assert.equal(observed.noOld,true);assert.equal(observed.stopped,true);
    assert.equal(observed.reduced,true);assert(observed.paint>=8,observed.paint);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});
