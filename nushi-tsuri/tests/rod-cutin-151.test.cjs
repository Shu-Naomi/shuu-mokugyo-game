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
  duel.begin(b,{species:species.get(id),strength:fishing.fishStrength[id],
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

test('all 107 signature names appear on the opening tell only, never during later arrows or terrain',()=>{
  const ids=Object.keys(fishing.fishStrength);
  assert.equal(ids.length,107);
  for(const id of ids){
    const b=cast(id),d=b.rodDuel;
    let openings=0;
    for(let n=0;n<500&&d.cycle<5;n++){
      if(duel.pending(d)&&d.elapsed===0){
        const first=d.cycle===1&&d.part===0;
        assert.equal(cutin.reveal(d),first?'species':null,id);
        if(first){
          openings++;
          assert.equal(d.name,species.get(id).name,id);
        }
        assert.equal(duel.counter(b,d.dir),true,id);
      }
      assert.equal(cutin.reveal(d),null,id);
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
  const scene={append(el){this.wrap=el;}};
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

test('the first five-metre vortex has a distinct reveal and a failed attempt does not replay it',async()=>{
  const {scene,sync}=await display('kurouzu');
  const b=cast('kurouzu'),d=b.rodDuel,events=[];
  for(let tick=0;tick<600&&!d.vortexCleared;tick++){
    const cue=sync(b);
    if(cue)events.push([cue,scene.wrap.dataset.move,d.attempt]);
    assert.equal(sync(b),undefined);
    if(d.finale&&d.phase==='tell')assert.equal(scene.wrap.hidden,true);
    b.reeling=!d.finale&&!duel.pending(d);
    if(duel.pending(d)&&(!d.finale||d.attempt||!d.part))duel.counter(b,d.dir);
    assert.notEqual(duel.step(b),'break');
  }
  assert.equal(d.vortexCleared,true);
  assert.equal(d.attempt,1);
  assert.deepEqual(events,[['cutin',species.get('kurouzu').name,0],['abyssCutin','黒潮大渦',0]]);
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
