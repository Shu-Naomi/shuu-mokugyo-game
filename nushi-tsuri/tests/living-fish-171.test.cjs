'use strict';
// Run SHU_TEST_ALL_ANGLES=1 node --test living-fish-171.test.cjs to sweep
// every sixteenth of a heading, including the small group-tank projection.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createCanvas, loadImage} = require('@napi-rs/canvas');
const current = require('./fixtures/current-game-scripts.cjs');
const Art = require('./fixtures/current-fish-art.cjs');
const Motion = current.load('fish-motion');
const Tank = current.load('aquarium-life');
const Plans = current.load('fish-anatomy');
const sheets = current.load('fish-materials');
const root = path.resolve(__dirname,'..');
const W = 448, H = 224;
const canvas = () => createCanvas(W,H).getContext('2d');
const images = new Map();
async function source(asset) {
  if (!images.has(asset)) images.set(asset, await loadImage(path.join(root,asset)));
  return images.get(asset);
}
const ids = Object.keys(sheets);
const speciesOf = key => key==='isakiAdult' ? 'isaki' : key;
const pixels = ctx => ctx.submitted || Buffer.from(ctx.getImageData(0,0,W,H).data);
const specialists = ['iwana','tenagaebi','zarigani','buri','hiramasa','kanpachi',
  'aosame','yoshikirizame','onagazame','hoojirozame','kurouzu'];

test('every remaining fish and colour form has measured anatomy, a bounded skin and offline assets', async () => {
  const normal = Object.keys(Art.species).filter(id=>!specialists.includes(id));
  assert.ok(specialists.every(id=>!Art.liveModel(id)), 'preserve dedicated renderers');
  for (const id of normal) assert.ok(Plans[Art.liveModel(id)], id);
  const extra = Object.keys(Art.aquarium).filter(id=>!['hoojirozameObsidian','aosameCoral',
    'yoshikirizameJade','onagazameViolet'].includes(id));
  assert.deepEqual(ids.slice().sort(), [...normal,...extra,'isakiAdult'].sort());
  assert.deepEqual(new Set(ids.map(k=>Art.liveModel(speciesOf(k)))), new Set(Object.keys(Plans)));
  for (const [id,alias] of Object.entries(Art.fightVariants)) assert.equal(Art.liveModel(alias),id);
  const worker = fs.readFileSync(path.join(root,'sw.js'),'utf8');
  for (const part of ['fish-anatomy','fish-materials','fish-body','fish-motion','fish-art'])
    assert.ok(worker.includes(current.url(part)),part);
  for (const [id,p] of Object.entries(Plans)) {
    assert.ok(Object.isFrozen(p) && Object.isFrozen(p.sections),id);
    assert.ok(p.sections.length>=15 && p.sections.length%3===0,id);
    for(let i=0;i<p.sections.length;i+=3){
      const [x,y0,y1]=p.sections.slice(i,i+3);
      assert.ok(x>=0 && x<=320 && (!i || x>p.sections[i-3]) && y1>y0,id+' section '+i);
    }
    assert.ok(Number.isInteger(p.jaw[0]) && p.jaw[0]<=320 && p.eye[2]>0,id);
    assert.ok(Motion.articulate(p.style,{scene:'tank'}),id+' muscle profile');
  }
  const blocks = new Map();
  for (const [id,s] of Object.entries(sheets)) {
    assert.ok(worker.includes('./'+s.file),id+' offline');
    const img = await source(s.file);
    assert.equal(img.width,s.width,id);
    assert.equal(img.height,s.height,id);
    const plan = Plans[Art.liveModel(speciesOf(id))];
    assert.equal(s.rows,s.h*(3+Number(!!plan.parr)+Number(!!plan.slits))+18+(plan.style==='hammer'?65:0));
    assert.ok(s.x>=0 && s.x+320<=s.width && s.y>=0 && s.y+s.rows<=s.height && s.scale>0,id);
    if(!blocks.has(s.file)) blocks.set(s.file,[]);
    for(const r of blocks.get(s.file))
      assert.ok(r.x+320<=s.x || r.x>=s.x+320 || r.y+r.rows<=s.y || r.y>=s.y+s.rows, id+' overlap');
    blocks.get(s.file).push(s);
  }
});

function render(ctx,key,scene,heading,frame,extra={},packed=true) {
  const base = speciesOf(key), fighting=scene==='fight', hanging=scene==='landing';
  const id = fighting ? Art.fightVariants[base]||base : base;
  const sheet = packed ? sheets[key] : null;
  const file = sheet?.file || (key==='isakiAdult'?'assets/aquarium-isaki-adult-v230.png':Art.assets(base)[0]);
  const waterPose = {scene,seconds:frame*.127,frame,drive:.91,effort:2.16,pace:.84,parr:.76,
    line:.94,bend:.65*Math.cos(frame),thrash:fighting,jaw:.72,load:.15,
    yaw:heading*Math.PI/6,course:1,...extra};
  const state = {sheet,waterPose,swimFrame:frame};
  if (fighting) state.swimDrive=waterPose.drive;
  if (hanging) state.landingLoad=waterPose.load;
  const cells=extra.reverse||hanging?8:7, view=cells===7?heading:frame;
  const label = [key,scene,heading,frame].join('/');
  assert.ok(Art.draw(ctx,images.get(file),id,cells,view,f=>images.get(f),state),label);
  const pose = Art.bodyPose(id,cells,view,fighting||hanging);
  return {data:pixels(ctx),label,lip:fighting||hanging?Art.fightLip(id,pose):pose.target};
}

test('an empty first read cannot be cached as a fish or erase the previous pose',async()=>{
  const id='minokasago',sheet=sheets[id],src=await source(sheet.file);
  const delayed=createCanvas(sheet.width,sheet.height),ctx=canvas();
  const motion={sheet,swimDrive:.8,waterPose:{scene:'fight',seconds:.8,drive:.8,line:.55}};
  const paint=()=>Art.draw(ctx,delayed,id,7,3,null,motion);
  ctx.fillStyle='#234';ctx.fillRect(0,0,2,2);
  assert.equal(paint(),false,'transparent read must not count as a painted model');
  assert.equal(pixels(ctx)[3],255,'leave the destination alone');
  delayed.getContext('2d').drawImage(src,0,0);
  assert.equal(paint(),true,'the same image is usable after decoding');
  const [u,v]=Art.fightLip(id,Art.bodyPose(id,7,3,true));
  assert.ok(ctx.getImageData(Math.floor(W*u),Math.floor(H*v),1,1).data[3]>=150);
  assert.equal(pixels(ctx)[3],0);
});

// Follow the fish out from the actual upper lip. All opaque pixels, even
// barbels, separate jaw lobes and the extreme tips of rays, must be attached.
const queue = new Int32Array(W*H);
function silhouette({data,lip,label},W=448,H=W/2) {
  const neighbors=[-W-1,-W,-W+1,-1,1,W-1,W,W+1];
  const start=Math.floor(lip[0]*W)+W*Math.floor(lip[1]*H);
  assert.ok(data[start*4+3]>=150,label+' mouth');
  let area=0;
  for(let i=3;i<data.length;i+=4) if(data[i])area++;
  assert.ok(area>750*(W/448)**2,label+' area '+area);
  queue[0]=start;
  data[start*4+3]=0;
  let count=1;
  for(let i=0;i<count;i++){
    const p=queue[i],x=p%W;
    if(x<2||x>=W-2||p<2*W||p>=W*(H-2)) assert.fail(label+' clipped');
    for(const d of neighbors){
      const q=p+d;
      if(data[q*4+3]){data[q*4+3]=0;queue[count++]=q;}
    }
  }
  assert.equal(count,area,label+' loose pixels');
}
test('fights, tank turns, small residents and the lift keep an intact silhouette around the lip',async()=>{
  const ctx=canvas();
  const all=process.env.SHU_TEST_ALL_ANGLES==='1';
  // Inspect the submitted ImageData directly for this sweep. A fresh
  // native bitmap readback on every angle uses many GB in a full run.
  let allocations=0;
  const allocate=ctx.createImageData.bind(ctx);
  ctx.createImageData=(w,h)=>{allocations++;return allocate(w,h);};
  ctx.submitted=new Uint8ClampedArray(W*H*4);
  ctx.putImageData=(img,x,y)=>{
    assert.equal(x,0);assert.equal(y,0);assert.equal(img.width,W);assert.equal(img.height,H);
    ctx.submitted.set(img.data);
  };
  for(const key of ids){
    await source(sheets[key].file);
    const detailed=all||['tobiuo','hirame','minokasago','shumokuzame','unagi','namazu'].includes(key);
    const steps=detailed?Array.from({length:97},(_,i)=>i):[0,22,48,71,96];
    for(const step of steps){
      const angle=step/16,frame=(step*.273)%8;
      silhouette(render(ctx,key,'fight',angle,frame));
      if(all) silhouette(render(ctx,key,'fight',angle,frame,{deepLight:.9}));
      silhouette(render(ctx,key,'tank',angle,frame));
      if(all||step===48) silhouette(render(ctx,key,'tank',angle,frame,{small:true}));
    }
    silhouette(render(ctx,key,'landing',0,2.58));
    assert.ok(Art.drawPortrait(ctx,images.get(sheets[key].file),speciesOf(key),true,sheets[key]),key);
    const guide=pixels(ctx);
    let left=W,right=-1,top=H,bottom=-1;
    for(let i=0;i<W*H;i++)if(guide[4*i+3]){
      const x=i%W,y=i/W|0;
      left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
    }
    assert.ok(right>left && bottom>top && left>6 && top>6 && right<W-6 && bottom<H-6,key+' portrait');
  }
  assert.equal(allocations,2,'one reusable output for each resolution across all species');
});

test('native tank thumbnails retain jaw contact and fins at both display sizes',async()=>{
  const all=process.env.SHU_TEST_ALL_ANGLES==='1';
  const steps=all?Array.from({length:97},(_,i)=>i):[0,25,48,69,96];
  for(const width of [112,224]){
    const g=createCanvas(width,width/2).getContext('2d');
    let previous,count=0;
    g.submitted=new Uint8ClampedArray(width*width*2);
    g.putImageData=(image,x,y)=>{
      assert.equal(image.width,width);assert.equal(image.height,width/2);
      assert.equal(x,0);assert.equal(y,0);
      if(previous&&previous!==image)assert.fail('reallocated thumbnail for '+width);
      previous=image;
      g.submitted.set(image.data);count++;
    };
    for(const key of ids){
      await source(sheets[key].file);
      for(const step of steps){
        const pose=render(g,key,'tank',step/16,(step*.271)%8,{small:true});
        pose.label+=' '+width+'px';
        silhouette(pose,width);
      }
    }
    assert.equal(count,steps.length*ids.length);
  }
});

test('split layers agree with rebuilding the drawing on a missing sheet, including eyes, fins and rare scales',async()=>{
  const a=canvas(),b=canvas();
  // Distinct extraction paths, including the two isaki drawings and a shark palette.
  for(const key of ['koi','mejina','nijimasu','isaki','isakiAdult','minokasago','tobiuo','tachiuo',
    'hirame','shumokuzameCobalt','torafuzamePearl','buriYoung','unagiAlbino','tanagoGold','hoshikagami']){
    const file=key==='isakiAdult'?'assets/aquarium-isaki-adult-v230.png':Art.assets(key)[0];
    await source(file);await source(sheets[key].file);
    for(const angle of [0,1.6,3,5.4]){
      const x=render(a,key,'tank',angle,3.28).data,y=render(b,key,'tank',angle,3.28,{},false).data;
      let alpha=0,colours=0;
      for(let i=0;i<x.length;i+=4){
        if(x[i+3]!==y[i+3])alpha++;
        // Premultiplication on a canvas round trip can round a channel.
        if(Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2]))>5)colours++;
      }
      assert.equal(alpha,0,key+' edge at '+angle);
      assert.ok(colours<=5,key+' colour difference on '+colours+' pixels at '+angle);
    }
  }
});

test('blue surface light reaches a deep fight and a lure chase without changing the outline or tank colours',async()=>{
  const g=canvas();
  for(const key of ['shumokuzame','nishiondenzame','minokasago','tachiuo','shumokuzameCobalt']){
    await source(sheets[key].file);
    const draw=(scene,level,angle)=>render(g,key,scene,angle,2.4,{deepLight:level}).data;
    for(const scene of ['fight','lure'])for(const angle of [0,3,5.36]){
      const flat=draw(scene,0,angle),high=draw(scene,.45,angle),low=draw(scene,1,angle);
      let fish=0,red=0,blue=0,flashes=0;
      for(let i=0;i<flat.length;i+=4){
        if(flat[i+3]!==low[i+3]||flat[i+3]!==high[i+3])assert.fail(key+' changed a silhouette');
        if(flat[i+3]!==255)continue;
        fish++;red+=low[i]-flat[i];blue+=low[i+2]-flat[i+2];
        for(let j=i;j<i+3;j++){
          if(flat[j]>high[j]||high[j]>low[j])assert.fail(key+' discontinuous light');
          if(flat[j]<230&&low[j]===255)flashes++;
        }
      }
      assert.ok(fish>400&&blue>red&&blue>fish*12,key+' reflected light');
      assert.equal(flashes,0,key+' no clipped midtones');
    }
    for(const scene of ['tank','landing'])
      assert.ok(draw(scene,1,2).equals(draw(scene,0,2)),key+' '+scene);
  }
});

test('a live turn follows a smooth arc from one side to the other without atlas jitter',()=>{
  for(const key of ids)for(const fight of [false,true]){
    const base=speciesOf(key),id=fight?Art.fightVariants[base]||base:base;
    const lip=p=>fight?Art.fightLip(id,p):p.target;
    const at=a=>lip(Art.bodyPose(id,7,a,fight));
    const side=lip(Art.pose(id,8,0,fight));
    assert.deepEqual(at(0),side,id+' right');
    assert.ok(Math.abs(at(6)[0]+side[0]-1)<1e-12,id+' left');
    const center=lip(Art.pose(id,7,3,fight));
    assert.ok(Math.abs(at(3)[1]-center[1])<1e-12 && Math.abs(at(3)[0]-.5)<1e-12,id+' centre');
    let prev=side,step;
    for(let i=1;i<=96;i++){
      const p=at(i/16),v=[(p[0]-prev[0])*W,(p[1]-prev[1])*H];
      assert.ok(v[0]<0 && Math.hypot(...v)<5.1,id+' forward travel '+i);
      if(step)assert.ok(Math.hypot(v[0]-step[0],v[1]-step[1])<.18,id+' acceleration '+i);
      prev=p;step=v;
    }
    assert.ok(at(1.842)[0]>at(1.844)[0],id+' subframe rotation');
  }
});

test('a lure chase keeps the same upper lip and spine across swim, turn and bite cells',async()=>{
  const g=canvas();
  for(const key of ids){
    const sheet=sheets[key],img=await source(sheet.file);
    const base=speciesOf(key),id=Art.fightVariants[base]||base;
    // The animation clock, rather than the discrete atlas cell, controls
    // the gape. Holding the clock still must yield the same picture.
    const state={sheet,swimFrame:2.45,waterPose:{scene:'lure',seconds:1.67,frame:2.45,
      jaw:.65,pace:.91,feed:.63,bite:0,yaw:0,course:0}};
    function view(cells,index){
      assert.ok(Art.draw(g,img,id,cells,index,null,state),key);
      return pixels(g);
    }
    const swim=view(8,2.45);
    assert.ok(swim.equals(view(7,0)),key+' entering turn');
    assert.ok(swim.equals(view(3,1)),key+' opening jaw');
    const lip=Art.fightLip(id,Art.pose(id,8,2.45,true));
    assert.ok(swim[4*(Math.floor(lip[0]*W)+W*Math.floor(lip[1]*H))+3]>=150,key+' contact');
  }
});

test('a loaded fight and a drifting resident have independent controls, with no reset or new random draws',()=>{
  const styles=new Set(Object.values(Plans).map(p=>p.style));
  for(const style of styles){
    const base=Object.freeze({frame:3.75,seconds:2.54,individual:2,pace:.86});
    const calm=Motion.articulate(style,{scene:'tank',...base});
    const fed=Motion.articulate(style,{scene:'tank',...base,bite:1});
    const pull=Motion.articulate(style,{scene:'fight',...base,drive:1,line:1,effort:2.5,thrash:true});
    const rest=Motion.articulate(style,{scene:'fight',...base,drive:.08,line:0,effort:1,fatigue:1});
    assert.deepEqual(calm,Motion.articulate(style,{scene:'tank',...base,drive:1,effort:2.7,
      thrash:true,bend:.95,line:1,fatigue:1}),style);
    assert.deepEqual(pull,Motion.articulate(style,{scene:'fight',...base,drive:1,line:1,
      effort:2.5,thrash:true,bite:1,feed:1,individual:4,pace:.02}),style);
    assert.ok(fed.lookUp>calm.lookUp && fed.lookAhead>calm.lookAhead,style+' watches the pellet');
    assert.ok(calm.drive>fed.drive && calm.brake<fed.brake && fed.open===1,style+' on food');
    assert.ok(pull.amplitude>rest.amplitude && pull.drive>rest.drive,style+' under load');
    assert.ok(pull.amplitude>calm.amplitude && pull.shake!==0 && calm.shake===0,style);
    const chase=jaw=>Motion.articulate(style,{scene:'lure',...base,jaw});
    assert.equal(chase(0).drive,chase(1).drive,style+' can breathe during a chase');
    assert.ok(chase(0).open<chase(1).open);
    for(const scene of ['fight','tank','landing']){
      const pose=frame=>Motion.articulate(style,{scene,...base,frame});
      assert.ok(Math.abs(pose(0).phase+2*Math.PI-pose(8).phase)<1e-12,style+' phase wrap');
      const freeze=frame=>Motion.articulate(style,{scene,...base,frame,seconds:frame,thrash:true,
        yaw:1.4,course:-1,line:.84,bite:.97,jaw:.85,reduced:true});
      assert.deepEqual(freeze(2),freeze(192),style+' reduced motion');
    }
  }
});

test('a predator exposes distinct upper teeth over a shaded throat and covers them when the jaw closes',async()=>{
  const g=canvas();
  for(const id of ['itachizame','oomejirozame','utsubo']){
    await source(sheets[id].file);
    function palate(jaw){
      const {lip,data}=render(g,id,'fight',3,2,{jaw,seconds:1.53,drive:.7,effort:1.7,
        line:.76,thrash:false,course:0,bend:0});
      const x=Math.round(lip[0]*W),y=Math.round(lip[1]*H);
      const row=dy=>Array.from({length:30},(_,i)=>data[4*((y+dy)*W+x-15+i)+1]);
      const tips=row(2).map(v=>v>175?'*':'.').join('').match(/\*+/g)?.length||0;
      const throat=row(4).filter(v=>v<74).length;
      return {tips,throat};
    }
    const open=palate(1),shut=palate(.02);
    assert.ok(open.tips>=4 && open.throat>=24,id+' distinct cusps');
    assert.ok(shut.tips<open.tips && shut.throat<open.throat,id+' covers teeth');
    assert.deepEqual(palate(1),open,id+' repeated gape');
  }
});

test('motion survives side-to-front-to-side turns, and a flounder rests on the sand until lift',async()=>{
  const g=canvas();
  for(const key of ['funa','nishikigoi','hirame','unagi','namazu','harisenbon','shumokuzame','minokasago','tobiuo']){
    await source(sheets[key].file);
    for(const scene of ['fight','tank']){
      const at=(a,t,o)=>render(g,key,scene,a,t,o).data;
      const side=at(0,2);
      assert.ok(!side.equals(at(0,6)),key+' moving side');
      assert.ok(!at(3,2).equals(at(3,6)),key+' moving front');
      assert.ok(at(2.25,1,{reduced:true}).equals(at(2.25,6,{reduced:true})),key+' reduced');
      const left=at(6,2.18),right=at(0,2.18,{reverse:true});
      let diff=0;
      for(let i=0;i<W*H;i++){
        const j=i+W-1-2*(i%W);
        if(left[i*4+3]!==right[j*4+3])diff++;
      }
      assert.ok(diff<12,key+' '+scene+' end of turn ('+diff+')');
    }
  }
  const grounded=(frame,lift)=>render(g,'hirame','fight',0,frame,{flatLift:lift}).data;
  const rear=p=>Buffer.concat(Array.from({length:H},(_,y)=>p.subarray(y*4*W,(y*W+180)*4)));
  const a=grounded(.13,0),b=grounded(4.37,0);
  assert.ok(rear(a).equals(rear(b)),'tail lies still in sand');
  assert.ok(!a.equals(b),'gills still move');
  assert.ok(!rear(grounded(.13,1)).equals(rear(grounded(4.37,1))),'raises tail');
  assert.equal(Motion.travelClock('donko',.12),Motion.travelClock('donko',1.2));
  assert.ok(Motion.travelClock('donko',3.9)>Motion.travelClock('donko',1.2));
});

test('a crowded school uses the whole tank and never hides the same neighbour for a full pass',()=>{
  // A repeated species can have the same depth and stroke cadence. The
  // previous layout could keep two zebra sharks superimposed for 50 s.
  const amount=30,fish=Array.from({length:amount},(_,i)=>({
    uid:'zebra-'+i,species:'torafuzame',length:21000+i*100,
  }));
  const catalog=[{id:'torafuzame',max:26499}];
  const dimensions=Tank.dimensions(fish,catalog);
  assert.deepEqual(Tank.dimensions(fish.map(f=>({...f,length:15000})),catalog),dimensions);
  assert.ok(dimensions.widthCm>Tank.dimensions(fish.slice(0,5),catalog).widthCm);
  assert.ok(dimensions.rulerCm/dimensions.widthCm>=.075);
  const span=new Float64Array(amount**2);
  let longest=0;
  for(let k=0;k<=480;k++){
    const list=Tank.layout(fish,catalog,803,530,k/8,()=>2).poses;
    for(let i=0;i<amount;i++){
      const a=list[i];
      for(let j=0;j<i;j++){
        const b=list[j];
        const x=Math.max(0,1-Math.abs(a.x-b.x)/((a.width+b.width)*.35));
        const y=Math.max(0,1-Math.abs(a.y-b.y)/((a.height+b.height)*.215));
        const key=i*amount+j;
        span[key]=x*y>.52?span[key]+1/8:0;
        longest=Math.max(longest,span[key]);
      }
    }
  }
  assert.ok(longest<4,'persistent overlap for '+longest+' seconds');
});

const restingResidents=['kasago','hirame','kajika','dojo','mahaze','magochi','kawayoshinobori','akahata',
  'donko','kijihata','akaza','juzukakehaze','kamatsuka','shiokakure'];

test('a bottom dweller rests between turns, then completes the arc with a continuous tail beat',()=>{
  for(const id of restingResidents){
    const {speed,turnSeconds}=Tank.gait(id),wall=4.2/speed;
    let quiet=0,previous=Tank.inspection(id,0);
    assert.equal(Tank.isBottomDweller(id),true,id);
    for(let tick=1;tick<=Math.floor(wall*60);tick++){
      const p=Tank.inspection(id,tick/60);
      assert.equal(p.yaw,0,id);
      assert.ok(p.x>=previous.x-1e-8 && p.swimFrame>previous.swimFrame,id+' moves forward');
      if(p.pace===0&&previous.pace===0){
        assert.equal(p.x,previous.x,id+' settled');
        assert.equal(p.y,previous.y,id+' stays level');
        quiet++;
      }
      previous=p;
    }
    assert.ok(quiet>=30,id+' takes time to settle before turning');
    const fish=Array.from({length:6},(_,i)=>({uid:id+i,species:id,length:1800}));
    // Probe at the real time for a turn, independent of the route clock.
    // Check the single-fish lens plus every starting offset in a group.
    for(let index=-1;index<6;index++){
      const single=index===-1,rate=.12*(1+index*.075)*speed;
      const duration=single?turnSeconds:Math.max(.48/rate,turnSeconds);
      const straight=single?wall:Math.PI/rate-duration,leg=straight+duration;
      const offset=single?0:index*2.399/rate+straight/2;
      const pose=t=>single?Tank.inspection(id,t):Tank.layout(fish,[],720,350,t,()=>2).poses[index];
      const first=Math.ceil((offset-straight)/leg);
      for(const lap of [first,first+1]){
        const start=lap*leg+straight-offset;
        let last=-Infinity;
        for(let step=0;step<=24;step++){
          const u=step/24,p=pose(start+duration*u),mix=u*u*(3-2*u);
          const expected=(lap%2?1-mix:mix)*Math.PI;
          assert.ok(Math.abs(p.yaw-expected)<1e-8 && p.pace>0,id+' uninterrupted arc '+index);
          assert.ok(p.swimFrame>last,id+' keeps its stroke in a turn');
          last=p.swimFrame;
        }
      }
    }
  }
});

test('the home aquarium settles between runs without coasting backwards or freezing the gills',()=>{
  for(const id of [...restingResidents,'moroko','tobiuo','shumokuzame']){
    const {speed,turnSeconds}=Tank.gait(id),floor=Tank.isBottomDweller(id);
    const travel=(floor?18:14)/speed,turn=Math.max(2.7,turnSeconds);
    const at=s=>{
      const {time,rate}=Motion.homeClock(id,s,travel,turn);
      const pass=Tank.swimPass(time,travel,turn,.54);
      const fins=Tank.finPose(id,pass,s,0,rate);
      const frame=Motion.phase(id,s,speed,floor,0,time);
      return {pass,fins,frame,rate,time};
    };
    let a=at(0),still=null,breathing=false;
    for(let i=1;i<=1600;i++){
      const b=at(i/20);
      assert.ok(b.time>=a.time-1e-10 && b.time-a.time<=.0500001,id+' unhurried');
      assert.ok(Math.abs(b.rate-a.rate)<.03,id+' gradual stop and restart');
      if(b.pass.yaw>0 && b.pass.yaw<Math.PI)assert.equal(b.rate,1,id+' keeps turning');
      if(b.rate===0){
        assert.equal(b.fins.pace,0,id+' fins brake at rest');
        if(!still)still=b;
        assert.ok(Math.abs(still.pass.across-b.pass.across)<1e-11,id+' rests in one place');
        if(!breathing && b.fins.seconds-still.fins.seconds>.5){
          const pose=p=>Motion.articulate(Plans[id].style,{...p.fins,scene:'tank',frame:p.frame});
          breathing=Math.abs(pose(b).breath-pose(still).breath)>.02;
        }
      }else still=null;
      a=b;
    }
    assert.equal(breathing,restingResidents.includes(id),id+' breath');
  }
});

test('a feeding fish turns nose first, brakes, swallows and returns without reversing across the glass',()=>{
  const fish=['moroko','nijimasu','koi','unagi','biwakoounamazu'].map((species,i)=>
    ({uid:'pet-'+i,species,length:[1400,4100,7600,8200,13000][i]}));
  const layout=(time,feed)=>Tank.layout(fish,[],720,378,time,()=>2,feed).poses;
  for(const at of [0,1.37,5.48,12.33,23.29]){
    let prev=layout(at);
    const origins=Object.fromEntries(prev.map(p=>[p.uid,p]));
    const feed={at,origins,ids:fish.map(p=>p.uid)};
    const drift=fish.map(()=>0);
    for(let step=1;step<=375;step++){
      const current=layout(at+step*.01,feed);
      for(const [i,p] of current.entries()){
        const a=prev[i],label=p.species+' '+at+' '+step;
        const forward=(p.x-a.x)*Math.cos((p.yaw+a.yaw)*.5);
        drift[i]+=Math.max(0,-forward);
        assert.ok(Math.abs(a.yaw-p.yaw)<.12,label+' heading');
        assert.ok(Math.abs(a.x-p.x)<4.5,label+' speed');
        if(p.bite)assert.ok(p.pace<.001,label+' braking');
        const until=Tank.biteTime(i,fish.length)-step*.01;
        if(until>=0&&until<.45)assert.equal(p.attention,1,label+' fixation');
      }
      prev=current;
    }
    for(const d of drift)assert.ok(d<.25,'backwards distance in px '+d);
    assert.deepEqual(prev,layout(at+3.75));
  }
});

test('all thirty residents can reach food inside the glass and return to their individual route',()=>{
  const fish=Array.from({length:30},(_,i)=>Object.freeze({
    uid:'shark-'+i,species:i%2?'itachizame':'shumokuzame',length:22800+i*31,
  }));
  const catalog=['itachizame','shumokuzame'].map(id=>({id,max:55000}));
  for(const [w,h] of [[780,486],[306,164]]){
    const at=(s,feed)=>Tank.layout(fish,catalog,w,h,s,()=>2,feed,false,Art.pose).poses;
    const origins=Object.fromEntries(at(7).map(p=>[p.uid,p]));
    const feed={ids:fish.map(f=>f.uid),at:7,origins};
    const first=at(7,feed);
    for(const [i,f] of fish.entries()){
      const p=first[i],o=origins[f.uid];
      assert.equal(p.x,o.x);assert.equal(p.y,o.y);
      const time=7+Tank.biteTime(i,fish.length);
      assert.ok(time<=9.36);
      const before=at(time-.001,feed)[i],bite=at(time+.02,feed)[i];
      assert.ok(before.food && !bite.food && bite.bite && bite.gape>.9);
      assert.ok(before.food.x>=0 && before.food.x<=w && before.food.y>=0 && before.food.y<=h);
      assert.ok(Math.abs(before.food.x-(bite.x+bite.facing*bite.width*.32))<.5,'pellet x');
      assert.ok(Math.abs(before.food.y-(bite.y+bite.height*.12))<.5,'pellet y');
      assert.ok(bite.x-bite.width/2>=0 && bite.x+bite.width/2<=w);
      assert.ok(bite.y-bite.height/2>=0 && bite.y+bite.height/2<=h);
    }
    assert.deepEqual(at(11,feed),at(11));
    assert.deepEqual(at(6,feed),at(6));
    for (const species of ['tenagaebi','zarigani']){
      const one=[{uid:'shell',species,length:2000}], cue={ids:['shell'],at:0};
      const time=Tank.biteTime(0,1);
      const p=Tank.layout(one,[],w,h,time-.001,()=>2,cue,false,Art.pose).poses[0];
      const lip=Art.pose(species,8,0).target;
      assert.ok(Math.abs(p.food.x-p.x-p.width*p.facing*(lip[0]-.5))<.5,species+' pellet');
    }
  }
});

test('zebra shark tail has a lit tapered tip and separate forehead spots on both colour forms',async()=>{
  const ctx=canvas();
  for(const key of ['torafuzame','torafuzamePearl']){
    await source(sheets[key].file);
    for(let frame=0;frame<8;frame+=.5){
      const {data,label}=render(ctx,key,'landing',0,frame);
      let left=W,max=0;
      for(let i=3;i<data.length;i+=4)if(data[i])left=Math.min(left,(i-3)/4%W);
      for(let y=0;y<H;y++)for(let x=left;x<left+4;x++)max=Math.max(max,data[4*(x+y*W)]);
      assert.ok(max>120,label+' should not have a black spur at the tip');
    }
    const {data,lip}=render(ctx,key,'fight',3,4.1);
    let speckled=0;
    for(let y=Math.round(lip[1]*H)-32;y<=Math.round(lip[1]*H)-5;y++){
      for(let x=Math.round(lip[0]*W)-12;x<=Math.round(lip[0]*W)+12;x++){
        const i=4*(y*W+x);
        if(data[i-12]>data[i]+50 && data[i+12]>data[i]+50){speckled++;break;}
      }
    }
    assert.ok(speckled>=12,key+' horizontal bands in place of pigment cells');
  }
});
