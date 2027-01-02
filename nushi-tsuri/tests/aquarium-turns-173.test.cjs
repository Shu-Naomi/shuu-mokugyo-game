'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const current=require('./fixtures/current-game-scripts.cjs');
const Art=require('./fixtures/current-fish-art.cjs');
const motion=current.load('fish-motion'),sheets=current.load('fish-materials');

test('a turn travels nose to wrist in either direction without driving the hook or the idle pose',()=>{
  for(const style of ['carp','eel','shark','rock','puffer','jack','salmon']){
    for(const course of [-1,1]){
      const at=(i,sharpness)=>motion.follow(style,course===1?i:6-i,{scene:'tank',course,sharpness});
      let lastFront=0,lastTail=0;
      for(let i=1;i<96;i++){
        const t=i/16,p=at(t,.94),s=at(t,.03);
        assert.ok(p&&s);
        const face=t*Math.PI/6+p.lead*course,tail=t*Math.PI/6+p.lag*course;
        assert.ok(face+1e-9>=lastFront&&tail+1e-9>=lastTail&&face>=tail,style+' '+i);
        assert.ok(p.look>s.look);
        lastFront=face;lastTail=tail;
      }
      const hard=at(3,1),glide=at(3,0);
      assert.ok(Math.abs(hard.lead-hard.lag)>Math.abs(glide.lead-glide.lag));
      assert.equal(at(6),null);assert.equal(at(0),null);
      assert.equal(motion.follow(style,3,{scene:'tank',reduced:true,course}),null);
      assert.equal(motion.follow(style,3,{scene:'fight',course}),null);
    }
  }
});
test('wide turns keep the caudal fin, a solid jaw and a visible flank for both schools and close inspection',async()=>{
  const loaded=new Map();
  for(const id of ['buri','kanpachi','hiramasa','aosame','yoshikirizame','onagazame','hoojirozame','kurouzu','unagi']){
    const model=Art.waterModel(id,'tank');
    assert.ok(model,id);
    const sheet=sheets[id],asset=sheet?.file||Art.assets(id)[0];
    if(!loaded.has(asset))loaded.set(asset,await loadImage(path.join(__dirname,'..',asset)));
    const image=loaded.get(asset);
    for(const W of [448,112]){
      const g=createCanvas(W,W/2).getContext('2d');
      for(const course of [-1,1])for(const step of [0,1.6,2.3,3,3.87,4.6,6]){
        const heading=course===1?step:6-step,yaw=heading*Math.PI/6;
        const waterPose={scene:'tank',seconds:1.5,frame:1.9,heading,yaw,pace:.89,course,sharpness:.86,small:W<448};
        const which=[id,W,course,step].join('/');
        assert.ok(Art.draw(g,image,id,7,heading,null,{sheet,waterPose,swimFrame:1.9}),which);
        const {data}=g.getImageData(0,0,W,W/2);
        let x0=W,x1=-1,area=0;
        for(let i=0;i<data.length;i+=4)if(data[i+3]>80){
          const x=(i>>2)%W,y=Math.floor(i/4/W);
          assert.ok(x>=1&&x<W-1&&y>=1&&y<W/2-1,which+' clipped');
          x0=Math.min(x0,x);x1=Math.max(x1,x);area++;
        }
        assert.ok(area>W*W*.006,which+' empty');
        if(step===3)assert.ok(x1-x0>W*.21,which+' tail folded behind face '+(x1-x0));
        const [x,y]=Art.bodyPose(id,7,heading,false,'tank').target;
        assert.ok(data[(Math.trunc(y*W/2)*W+Math.trunc(x*W))*4+3]>76,which+' lip');
      }
    }
  }
});

test('edge-on caudal rays do not detach and cause a zoom pulse as the tail crosses the glass',async()=>{
  const Tank=current.load('aquarium-life');
  const g=createCanvas(448,224).getContext('2d');
  let coverage,top;
  g.putImageData=image=>{
    const a=image.data;
    coverage=0;top=224;
    for(let i=3;i<a.length;i+=4)if(a[i]>96){
      if(!coverage)top=Math.floor(i/1792);
      coverage++;
    }
  };
  for(const id of ['kurouzu','buri','hoojirozame','onagazame','hiramasa']){
    const image=await loadImage(path.join(__dirname,'..',Art.assets(id)[0]));
    const {speed,turnSeconds:turn}=Tank.gait(id),travel=4.2/speed;
    for(const side of [0,1]){
      let last;
      for(let n=43;n<=74;n++){
        const t=(travel+turn)*side+travel+turn*n/100;
        const pose=Tank.inspection(id,t),frame=pose.swimFrame;
        const waterPose={...pose,scene:'tank',frame};
        coverage=0;
        assert.ok(Art.draw(g,image,id,7,pose.yaw*6/Math.PI,null,{waterPose,swimFrame:frame}));
        assert.ok(coverage>1500,id);
        if(last){
          const label=id+' '+side+' step '+n;
          assert.ok(Math.abs(top-last.top)<=15,label+' missing top lobe');
          assert.ok(Math.abs(coverage/last.coverage-1)<.205,label+' area jump');
        }
        last={top,coverage};
      }
    }
  }
});
