const {loadTurnCoverage}=require('./fixtures/turn-coverage.cjs');
const { expectedPrecache } = require('./browser-release.cjs');
const currentScripts = require('./fixtures/current-game-scripts.cjs');
const roster = require('./fixtures/fish-roster-counts.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const Art=require('./fixtures/current-fish-art.cjs'),{boot,read}=require('./game-harness.cjs');

test('all fish paint complete, unclipped silhouettes in every swim, turn and jaw pose',async()=>{
  const images=new Map(),canvas=createCanvas(448,224),ctx=canvas.getContext('2d');
  const checkCoverage=await loadTurnCoverage();
  assert.equal(Object.keys(Art.species).length,roster.total);
  for(const [id,species]of Object.entries(Art.species)){
    for(const asset of Art.assets(id))if(!images.has(asset))images.set(asset,await loadImage(path.join(__dirname,'..',asset)));
    const image=images.get(species.asset);
    for(const cells of [8,7,3])for(let frame=0;frame<cells;frame++){
      assert.equal(Art.draw(ctx,image,id,cells,frame,src=>images.get(src)),true);
      const data=ctx.getImageData(0,0,448,224).data;let opaque=0,edge=0;
      for(let n=0;n<448*224;n++)if(data[n*4+3]>100){
        opaque++;const x=n%448,y=Math.floor(n/448);if(x<2||x>445||y<2||y>221)edge++;
      }
      checkCoverage(id,cells===7?frame:null,opaque);
      assert.equal(edge,0,`${id} ${cells}/${frame}: no clipping`);
    }
  }
});

test('real tail beats change the rear projection while every fish keeps its head still',async()=>{
  const images=new Map();
  for(const [id,species]of Object.entries(Art.species)){
    for(const asset of Art.assets(id))if(!images.has(asset))images.set(asset,await loadImage(path.join(__dirname,'..',asset)));
    const canvas=createCanvas(448,224),ctx=canvas.getContext('2d'),image=images.get(species.asset);
    Art.draw(ctx,image,id,8,2,src=>images.get(src));const first=Buffer.from(ctx.getImageData(0,0,448,224).data);
    Art.draw(ctx,image,id,8,6,src=>images.get(src));const second=Buffer.from(ctx.getImageData(0,0,448,224).data);
    assert.notDeepEqual(first,second,id+' has an actual animated tail');
    // The long forelimbs of the two crustaceans extend well past the
    // mouth. Inspect the actual head around the hook, and the claws apart.
    const face={tenagaebi:[230,110,39,36],zarigani:[269,119,31,31]}[id];
    function region(pixels,[x,y,w,h]){
      const strips=[];
      for(let j=y;j<y+h;j++)strips.push(pixels.subarray((j*448+x)*4,(j*448+x+w)*4));
      return Buffer.concat(strips);
    }
    const box=face||[345,0,103,224],head=region(first,box);
    assert.ok(head.some((v,i)=>i%4===3&&v>=150),id+' measures an opaque head');
    assert.ok(head.equals(region(second,box)),id+' has a stationary head and lip');
    if(face){
      const claws=[345,0,103,224];
      assert.ok(!region(first,claws).equals(region(second,claws)),id+' moves its claws independently');
    }
  }
});

test('battle, catch, aquarium and dex use the new species cells and seven headings without mutating progress',()=>{
  const app=boot(),w=app.window;
  const checkHeading=require('./fixtures/fish-heading.cjs')(w);
  try{
    w.eval('cast(fishingSpots[0]);beginFishing();clearInterval(timer);battle.cast=50;launchSurfaceCast();settleSurfaceCast();startFight();clearInterval(timer);finishHookReveal()');
    const before=read(w,'s');
    // A head-on Kurouzu uses a native turn canvas under the high-resolution jaw.
    // Track the actual inputs to the visible canvas so both layers are covered.
    const ctx=w.eval("fishAtlasCanvas($('#battleFish'))").getContext('2d');
    const drawImage=ctx.drawImage, layers=[];
    ctx.drawImage=function(source,...args){
      layers.push(source);
      return drawImage.call(this,source,...args);
    };
    for(const id of read(w,'fish.map(f=>f.id)')){
      for(const mode of ['swim','turn','mouth']){
        layers.length=0;
        w.eval(`Object.assign(battle,{f:fish.find(f=>f.id==='${id}'),mouthState:'${mode==='mouth'?'open':'closed'}',turning:${mode==='turn'?'{from:1,to:-1}':'null'},turnSpriteFrame:3,sandLifted:true});renderBattleFish()`);
        const el=w.document.querySelector('#battleFish'),c=el.querySelector('canvas');
        assert.equal(el.dataset.spriteMode,mode);assert.equal(c.dataset.artSpecies,id);
        const strike=id==='kurouzu' && mode==='turn';
        assert.equal(c.width,strike?896:448);assert.equal(c.height,strike?448:224);
        assert.equal(c.style.display,'block');
        assert.doesNotMatch(w.getComputedStyle(el).backgroundImage,/url\(/);
        if(strike){
          const [body,skull,jaw]=layers;
          assert.ok(body instanceof w.HTMLCanvasElement);
          assert.equal(body.width,448);assert.equal(body.height,224);
          assert.equal(skull.src,w.ShuWhiteShark.lordAtlas);
          assert.equal(jaw,skull);
          checkHeading(body,Art.fightVariants[id] || id,true,3);
        }else if(mode==='turn')checkHeading(c,Art.fightVariants[id] || id,true,3);
      }
      w.eval(`renderCatchFishLife(fish.find(f=>f.id==='${id}'),5);drawAquariumSprite($('#homeAquariumFish'),'${id}',4,{spriteMode:'turn',yaw:Math.PI/2,turnFrame:2})`);
      const catchFish=w.document.querySelector('#catchFish'),catchCanvas=catchFish.querySelector('canvas');
      if(id==='shiokakure'){
        assert.match(catchFish.style.backgroundImage,/shiokakure-catch\.png/);
        assert.equal(catchCanvas.style.display,'none');
      }else assert.equal(catchCanvas.dataset.artSpecies,id);
      checkHeading(w.document.querySelector('#homeAquariumFish canvas'),id,true,3);
    }
    assert.deepEqual(read(w,'s'),before);assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});

test('new fish sources and painter are available offline; original fight strengths remain intact',()=>{
  const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8')+fs.readFileSync(path.join(__dirname,'..',expectedPrecache),'utf8');
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const scriptName = currentScripts.file('fish-art').replaceAll('.', '\\.');
  const painter=html.match(new RegExp('<script src="('+scriptName+'\\?v=[^"]+)"','u'))?.[1]?.replace(/&amp;/g,'&');
  assert.ok(painter,'the page loads a versioned fish painter');
  assert.ok(sw.includes(painter),'the offline cache includes the painter used by the page');
  for(const asset of new Set([...Object.keys(Art.species),...Object.keys(Art.aquarium)].flatMap(id=>Art.assets(id))))assert.ok(sw.includes(asset),asset);
  const app=boot();try{
    assert.deepEqual(read(app.window,'fish.map(f=>f.id).sort()'),Object.keys(Art.species).sort());
    assert.equal(read(app.window,'fish.find(f=>f.id==="shirogisu").resistance'),84);
    assert.equal(read(app.window,'fish.find(f=>f.id==="nushi").resistance'),210);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});
