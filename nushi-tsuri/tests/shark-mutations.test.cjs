const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {createCanvas, loadImage} = require('@napi-rs/canvas');
const {boot, read, seed, saveKey} = require('./game-harness.cjs');
const scripts = require('./fixtures/current-game-scripts.cjs');
const M = scripts.load('aquarium-mutations');
const Art = scripts.load('fish-art');

const sharks = {
  nekozame:'ochre',mitsukurizame:'lilac',
  hoojirozame:'obsidian',
  oomejirozame:'orange', aosame:'coral', yoshikirizame:'jade', itachizame:'amber',
  onagazame:'violet', torafuzame:'pearl', shumokuzame:'cobalt', nishiondenzame:'silver',
};

test('all shark colours use one specimen roll and the saved egg draw, and survive catch registration and reload', () => {
  const app=boot(seed());
  let saved;
  try {
    const w=app.window;
    assert.deepEqual(read(w,'fish.filter(f=>/[ザサ]メ$/.test(f.name)).map(f=>f.id).sort()'),Object.keys(sharks).sort());
    const state={petLife:{mutationSeed:'a'.repeat(32)}};
    M.confirmSaved(state);
    for(const [id,kind] of Object.entries(sharks)){
      assert.equal(M.isShark(id),true);
      const form=M.form(id,kind), egg={uid:'egg-1',species:id,parents:{mother:'pet-2',father:'pet-1'},generation:2,laidDay:1};
      assert.equal(M.draw(state,egg,()=>[0]).kind,kind);
      assert.equal(M.draw(state,egg,()=>[1]).kind,'normal');
      assert.equal(M.sharkSpeciesForArt(form.artId),id);
      assert.equal(M.wildMutation(id,()=>.001),null);
      w.sharkId=id;
      w.eval(`{
        const f=fish.find(row=>row.id===sharkId), draws=[.5,.5,.00099];
        const specimen=rollFishSpecimen(f,()=>draws.shift());
        battle={phase:'fight',f,spot:'offshore-east-deep',rod:'tideMaster',method:'bait',bait:'liveMinnow',hook:'large',fightMode:'gauge',castLocale:'offshore-east',specimen};
        drawFishAtlasFrame(document.querySelector('#battleFish'),fishAssets[f.id],8,0,f.id);
      }`);
      assert.equal(w.document.querySelector('#battleFish canvas').dataset.artVariant,form.artId);
      w.eval('caught()');
      assert.equal(w.document.querySelector('#catchFish canvas').dataset.artVariant,form.artId);
      assert.equal(w.document.querySelector('#catchTitle').textContent,form.title);
      assert.equal(read(w,'s.fishCatchRecords[sharkId].wildCatches.at(-1).kind'),kind);
    }
    w.eval('save()');
    saved=JSON.parse(w.localStorage.getItem(saveKey));
  } finally {app.dispose();}
  const resumed=boot(saved);
  try {
    for(const [id,kind] of Object.entries(sharks)){
      resumed.window.sharkId=id;
      assert.equal(read(resumed.window,'s.fishCatchRecords[sharkId].wildCatches.at(-1).kind'),kind);
      assert.equal(read(resumed.window,'aquariumCatchOptions(sharkId).at(0).fish.mutation.kind'),kind);
    }
  } finally {resumed.dispose();}
});

test('each palette preserves its entire authored shark silhouette and hook point across fight and tank poses',async()=>{
  for(const [id,kind] of Object.entries(sharks)){
    const variant=M.form(id,kind).artId;
    if(id==='oomejirozame') continue; // The original orange form has a dedicated painted atlas.
    const image=await loadImage(path.join(__dirname,'..',Art.assets(id)[0]));
    const ctx=createCanvas(448,224).getContext('2d');
    for(const [cells,frame,drive] of [[8,3,undefined],[7,2.5,1],[3,2,1]]){
      const render=art=>{
        assert.equal(Art.draw(ctx,image,art,cells,frame,()=>image,{swimDrive:drive,swimFrame:3}),true);
        return ctx.getImageData(0,0,448,224).data;
      };
      const ordinary=render(id), rare=render(variant);
      assert.deepEqual(Art.pose(id,cells,frame,!!drive),Art.pose(variant,cells,frame,!!drive));
      let visible=0, changed=0, differentAlpha=0;
      for(let i=0;i<rare.length;i+=4){
        if(ordinary[i+3]!==rare[i+3])differentAlpha++;
        if(rare[i+3]<180)continue;
        visible++;
        if(Math.abs(rare[i]-ordinary[i])+Math.abs(rare[i+1]-ordinary[i+1])+Math.abs(rare[i+2]-ordinary[i+2])>30)changed++;
      }
      assert.equal(differentAlpha,0,id+' retains its silhouette in pose '+cells);
      assert.ok(visible>500 && changed/visible>.65,id+' has a distinct palette in pose '+cells);
    }
  }
});
