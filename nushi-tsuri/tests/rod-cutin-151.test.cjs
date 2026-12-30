'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const scripts=require('./fixtures/current-game-scripts.cjs');
const fishing=scripts.load('fishing-duel'),regional=scripts.load('regional-nushi');
const species=scripts.load('rod-species'),duel=scripts.load('rod-duel');
const cutin=scripts.load('rod-cutin'),sound=scripts.load('rod-sound');

function cast(id){
  const equipment=fishing.rod({},'tideMaster',{tideMaster:{power:38,control:1.95}});
  const b={f:{id},equipment,startMeters:25,x:42,y:50,swimTick:0,mood:{}};
  duel.begin(b,{seed:451,species:species.get(id),strength:fishing.fishStrength[id],
    minimum:fishing.minStrength[id],legend:regional.legendary(id)});
  return b;
}
function until(b,goal){
  for(let i=0;i<80;i++){
    if(goal(b.rodDuel))return;
    assert.notEqual(duel.step(b),'break');
  }
  assert.fail(b.f.id+' stalled in '+b.rodDuel.phase);
}

test('all signature names appear on the opening tell only, never during later arrows or terrain',()=>{
  const ids=Object.keys(fishing.fishStrength);
  assert.equal(ids.length,require("./fixtures/fish-roster-counts.cjs").total);
  for(const id of ids){
    const b=cast(id),d=b.rodDuel;
    let openings=0;
    for(let n=0;n<900&&d.cycle<5;n++){
      if(d.phase==='tell'&&d.elapsed===0){
        const first=d.cycle===1&&d.part===0;
        const surge=d.boss&&d.event==='maelstrom'&&d.part===0;
        assert.equal(cutin.reveal(d),first?'species':surge?'maelstrom':null,id);
        if(first){
          openings++;
          assert.equal(d.name,species.get(id).name,id);
        }
      }
      if(duel.just(d))assert.equal(duel.counter(b,d.dir),true,id);
      if(d.phase!=='shift'&&(d.answer||d.phase!=='tell'||d.part>0||d.progress>=d.justStart)){
        assert.equal(cutin.reveal(d),null,id);
      }
      assert.notEqual(duel.step(b),'break',id);
    }
    assert.equal(openings,1,id);
    assert.equal(d.cycle,5,id);
  }
});

// Exercise real canvases and artwork without installing a global document.
async function display(id){
  const art=scripts.load('fish-art'),shark=scripts.load('white-shark');
  const variant=key=>art.fightVariants[key]||key;
  const images=new Map();
  const files=art.assets(variant(id));
  if(id==='kurouzu')files.push(shark.lordAtlas);
  for(const file of files)images.set(file,await loadImage(path.join(__dirname,'..',file)));
  const scene={append(el){if(el.id==='rodTrench')this.trench=el;else this.wrap=el;}};
  const document={head:{append(){}},getElementById:()=>scene,
    createElement:tag=>tag==='canvas'?createCanvas(1,1):
      {dataset:{},style:{setProperty(){}},append(){},setAttribute(){}}};
  const sandbox={document,ShuFishArt:art,ShuWhiteShark:shark,ShuRegional:regional,
    ShuRiverFish:scripts.load('river-fish'),ShuAquariumMutations:scripts.load('aquarium-mutations')};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',scripts.file('rod-cutin')),'utf8'),sandbox);
  const ui=sandbox.ShuRodCutin.create(asset=>images.get(asset),variant);
  return {scene,ui,images,sync:(b,level=2)=>ui.sync(b,level,id)};
}

test('answer, mistake and just timing clear the banner without changing the fight or playing twice',async()=>{
  const {scene,sync}=await display('bass');
  for(const trigger of ['answer','mistake','just']){
    const b=cast('bass'),d=b.rodDuel;
    until(b,duel.pending);
    const before=structuredClone(b);
    assert.equal(sync(b),'cutin');
    assert.equal(scene.wrap.dataset.move,species.get('bass').name);
    assert.equal(scene.wrap.hidden,false);
    assert.equal(sync(b),undefined);
    assert.deepEqual(b,before);
    if(trigger==='just')until(b,duel.just);
    else duel.counter(b,trigger==='answer'?d.dir:'left');
    assert.equal(cutin.reveal(d),null);
    assert.equal(sync(b),undefined);
    assert.equal(scene.wrap.hidden,true);
  }
});

test('pausing, disabling effects or missing art cannot replay a banner on the same tell',async()=>{
  const {scene,sync,ui,images}=await display('bass');
  for(const action of ['pause','hide','off','missing']){
    const b=cast('bass');
    until(b,duel.pending);
    if(action==='missing')images.clear();
    assert.equal(sync(b,action==='off'?0:2),['off','missing'].includes(action)?undefined:'cutin');
    if(action==='pause')b.pausedAt=1;
    if(action==='hide')ui.hide();
    assert.equal(sync(b),undefined);
    assert.equal(scene.wrap.hidden,true);
    b.pausedAt=0;
    assert.equal(sync(b),undefined);
    assert.equal(scene.wrap.hidden,true);
  }
  ui.close();
});

test('each black current transition, final rush and victory plays exactly once across a retry',async()=>{
  const {scene,sync,ui}=await display('kurouzu');
  const b=cast('kurouzu'),d=b.rodDuel,events=[];
  for(let tick=0;tick<1400&&d.phase!=='land';tick++){
    const cue=sync(b);
    if(cue)events.push([cue,scene.wrap.dataset.move,d.attempt]);
    assert.equal(sync(b),undefined);
    if(duel.just(d)||d.phase==='finish'||d.phase==='final'&&d.elapsed>=8){
      assert.equal(scene.wrap.hidden,true);
    }
    if(d.stage>=2)assert.equal(scene.trench.hidden,false);
    if(d.phase==='finish'){
      assert.ok(duel.flick(b,'right'));
      continue;
    }
    b.reeling=!d.finale&&(d.phase==='open'||d.phase==='calm'||d.phase==='run'&&d.answer==='turn');
    if(duel.just(d)&&(!d.finale||d.attempt||d.part<3))duel.counter(b,d.dir);
    assert.notEqual(duel.step(b),'break');
  }
  assert.equal(d.vortexCleared,true);
  assert.equal(d.phase,'land');
  assert.equal(d.attempt,1);
  assert.deepEqual(events,[['cutin',species.get('kurouzu').name,0],
    ['abyssCutin','深海の暴君',0],['abyssCutin','黒潮大渦',0],['abyssCutin','黒渦の逆鱗',0],
    ['abyss','深淵喰らい',0],['victory','黒渦を制した！',1]]);
  ui.close();
  assert.ok(scene.wrap.hidden&&scene.trench.hidden);
});

test('reduced motion and pause remove all storm layers without replaying the shift',async()=>{
  const {scene,sync,ui}=await display('kurouzu');
  const b=cast('kurouzu'),d=b.rodDuel;
  Object.assign(d,{phase:'shift',stage:3,duration:14,name:'黒渦の逆鱗'});
  const before=structuredClone(b);
  assert.equal(sync(b),'abyssCutin');
  assert.equal(scene.wrap.dataset.theme,'wrath');
  assert.deepEqual(b,before);
  assert.equal(sync(b,0),undefined);
  assert.ok(scene.wrap.hidden&&scene.trench.hidden);
  assert.equal(sync(b,1),undefined);
  assert.ok(scene.wrap.hidden&&!scene.trench.hidden);
  b.pausedAt=1;
  assert.equal(sync(b),undefined);
  assert.ok(scene.wrap.hidden&&scene.trench.hidden);
  ui.close();
});

test('red eyes travel with the painted side, oblique and double-resolution frontal sockets',()=>{
  for(const [frame,x,y,k] of [[0,351,125,1],[1,308,129,1],[2,246,136,1],[3,178,140,2],
      [3,270,140,2],[4,201,136,1],[5,139,129,1],[6,96,125,1]]){
    const ctx=createCanvas(448*k,224*k).getContext('2d');
    cutin.glare(ctx,7,frame);
    assert.ok(ctx.getImageData(x*k,y*k,1,1).data[0]>190);
    assert.equal(ctx.getImageData(224*k,157*k,1,1).data[3],0,'hook remains visible');
    assert.equal(ctx.getTransform().a,1);
  }
});

test('both stings are distinct, finite, below clipping and end quietly before the guard',()=>{
  const samples=['cutin','abyssCutin'].map(kind=>sound.synth(kind));
  for(const pcm of samples){
    assert.ok(pcm.length>.2*sound.rate&&pcm.length<sound.rate);
    assert.ok(pcm.every(Number.isFinite));
    const peak=Math.max(...pcm.map(Math.abs));
    assert.ok(peak>.03&&peak<.8);
    assert.ok(Math.abs(pcm[0])<.001&&Math.abs(pcm.at(-1))<.001);
  }
  const n=Math.floor(sound.rate*.2);
  assert.notDeepEqual(samples[0].slice(0,n),samples[1].slice(0,n));
});

test('gold at the near eye stays legible as a solid iris without bloom in quiet mode',()=>{
  for(const [frame,x] of [[0,351],[6,96]]){
    for(const quiet of [false,true]){
      const ctx=createCanvas(448,224).getContext('2d');
      cutin.glare(ctx,7,frame,true,quiet);
      const [r,g,,a]=ctx.getImageData(x,125,1,1).data;
      assert.ok(r>240&&g>200&&a>220);
      if(quiet)assert.equal(ctx.getImageData(x+15,125,1,1).data[3],0);
    }
  }
});
