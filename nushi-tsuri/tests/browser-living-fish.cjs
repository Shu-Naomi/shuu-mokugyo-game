'use strict';
// Local Playwright integration. Use a scratch profile with five residents.
// Set FISH_EVIDENCE_DIR for optional screenshots, on desktop and touch.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium,firefox,webkit} = require('playwright');
const engine = process.env.SHU_TEST_BROWSER || 'chromium';
const browsers = {chromium,firefox,webkit};
assert.ok(Object.hasOwn(browsers,engine),'SHU_TEST_BROWSER must be chromium, firefox or webkit');
const {seed,saveKey} = require('./game-harness.cjs');
const {assertRelease} = require('./browser-release.cjs');
const adventure = require('./browser-start-adventure.cjs');
const sheets = require('./fixtures/current-game-scripts.cjs').load('fish-materials');
const folder = process.env.FISH_EVIDENCE_DIR;
const ids = ['nishikigoi','funa','namazu','nijimasu','unagi'];
const root = path.resolve(__dirname,'..');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png',
  '.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json',
  '.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const server = http.createServer((req,res)=>{
  try {
    const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/nushi-tsuri\//,'');
    const file=path.resolve(root,name||'index.html');
    if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile())throw Error('missing asset');
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
    fs.createReadStream(file).pipe(res);
  } catch {res.writeHead(404);res.end();}
});
function fixture(mode){
  return {...seed(),money:50000,soundEnabled:false,gameMinutes:600,fightMode:mode,
    ownedRods:['tideMaster'],selectedRod:'tideMaster',caught:Object.fromEntries(ids.map(k=>[k,1])),
    petLife:{version:6,unlockedTanks:1,selected:'pet-1',selectedTank:0,nextId:6,food:100,eggs:[],
      fish:ids.map((species,i)=>({uid:'pet-'+(i+1),species,tank:0,length:4000,bornSize:4000,
        origin:'shop',generation:0,sex:'male',acquiredDay:0,lastDay:0,fedDay:-1,changedDay:-1,
        water:100,health:90,careDays:0,stars:1,xp:0}))}};
}
// Place a subpixel DOM witness on the same coordinates as the opaque lip.
// This uses the browser's own transforms and the actual end of the line SVG,
// independently of the game's calculation in battleMouthAndHook.
function hookTrace(){
  const el=document.querySelector('#battleFish'),c=el.querySelector('canvas');
  const scene=document.querySelector('#fishScene'),marker=document.createElement('i');
  marker.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
  el.append(marker);
  const samples=[];
  const track=battle.artTickAt,pitch=battle.pitch,roll=battle.turnRoll,facing=battle.facing;
  for(const from of [1,-1]){
    battle.facing=from;
    battle.turning={from,to:-from,frame:0,frames:12,flipped:false};
    for(const at of [.24,1.73,2.125,3.4,4.36,5.91,6,6.09,7.14,8.5,9.8,10.875,11.76]){
      const tick=Math.floor(at);
      battle.artTickAt=battle.pausedAt-120*(at-tick);
      battle.turning.frame=tick;
      battle.turnRoll=11*Math.cos(at*.71);
      battle.pitch=6;
      renderBattleFish();
      syncBattleFishLine();
      const id=c.dataset.artVariant,heading=+el.dataset.spriteFrame;
      const p=ShuFishArt.bodyPose(id,7,heading,true);
      const [u,v]=ShuFishArt.fightLip(id,p);
      const alpha=c.getContext('2d').getImageData(Math.floor(u*c.width),Math.floor(v*c.height),1,1).data[3];
      marker.style.left=u*100+'%';marker.style.top=v*100+'%';
      const lip=marker.getBoundingClientRect(),view=battleWaterBounds(scene);
      const w=scene.clientWidth,h=scene.clientHeight;
      const sx=(lip.left-view.left)*w/view.width,sy=(lip.top-view.top)*h/view.height;
      const profile=fishMouthProfiles[battle.f.id];
      const eye=profile.tackleScale,angle=new DOMMatrix(getComputedStyle(el).transform);
      const roll=Math.atan2(-angle.c,angle.d),cos=Math.cos(roll),sin=Math.sin(roll);
      const dx=8*eye*Math.cos(heading*Math.PI/6)-(u-.5)*profile.inset/ShuFishArt.headOffset;
      const dy=profile.drop-4*eye;
      const [x,y]=document.querySelector('#linePath').getAttribute('d').split(' ').slice(-2).map(Number);
      const gap=Math.hypot(sx+cos*dx-sin*dy-x*w/1000,sy+sin*dx+cos*dy-y*h/500);
      samples.push({heading,alpha,gap});
    }
  }
  marker.remove();
  Object.assign(battle,{artTickAt:track,pitch,turnRoll:roll,facing,turning:null});
  renderBattleFish();syncBattleFishLine();
  return samples;
}
// A fixed button rectangle can pass the touch-size checks even when a tall
// Japanese font pushes the final line of the A/B instructions off the key.
async function checkFightHints(page,mode){
  const hud=await page.locator('#soundToggle,#menu').evaluateAll(keys=>keys.map(key=>{
    const r=key.getBoundingClientRect();
    return r.left>=0 && r.right<=innerWidth && r.width>0 && key.scrollWidth<=key.clientWidth+1;
  }));
  assert.deepEqual(hud,[true,true],mode+' sound and menu fit on screen');
  const hints=await page.locator('.fish-scene.fighting .battle-actions button').evaluateAll(keys=>keys.map(key=>{
    const box=key.getBoundingClientRect(),r=document.createRange();
    r.selectNodeContents(key.querySelector('small'));
    const text=r.getBoundingClientRect();
    return {label:key.innerText,overflow:key.scrollHeight-key.clientHeight,
      inset:Math.min(text.left-box.left,box.right-text.right,box.bottom-text.bottom),
      rows:[...r.getClientRects()].filter(p=>p.width>0).length};
  }));
  assert.equal(hints.length,2,mode);
  for(const h of hints){
    assert.ok(h.overflow<=1 && h.inset>=1,mode+' '+JSON.stringify(h));
    assert.equal(h.rows,mode==='rod'?1:2,mode+' '+h.label);
  }
}
// A large WebP can dispatch load before its first pixels are readable.
// Simulate that ordering and a damaged neighbour in the same download.
async function delayedFishSheet(){
  const first='minokasago',other='tobiuo',record=fishMaterial(first),neighbour=fishMaterial(other);
  if(record.file!==neighbour.file)throw Error('the probe needs two tiles on a shared sheet');
  const original=fishAtlasImage(record.file);
  await Promise.all([original,...ShuFishArt.assets(other).map(src=>fishAtlasImage(src))].map(img=>img.decode()));
  const sheet=document.createElement('canvas');
  sheet.width=sheet.naturalWidth=record.width;sheet.height=sheet.naturalHeight=record.height;
  let unlock,calls=0;
  const ready=new Promise(resolve=>{unlock=resolve;});
  sheet.complete=true;
  sheet.decode=()=>{calls++;return ready;};
  const frame=(el,id,n)=>{
    drawFishAtlasFrame(el,ShuFishArt.species[id].asset,7,n,id,null,{tank:true,seconds:.2,swimFrame:2});
    return el.querySelector('canvas');
  };
  const a=document.createElement('div'),b=document.createElement('div');
  const visible=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>160);
  fishAtlasImageCache.set(record.file,sheet);
  try{
    const fish=frame(a,first,0),second=frame(b,other,0);
    sheet.dispatchEvent(new Event('load'));
    frame(a,first,3);
    const early=!!(fish.dataset.artPaintKey||second.dataset.artPaintKey);
    const {x,y,rows}=record;
    sheet.getContext('2d').drawImage(original,x,y,320,rows,x,y,320,rows);
    unlock();await ready;
    const latest=fish.dataset.artPaintKey===fish.dataset.atlasKey&&visible(fish);
    const recovered=!!second.dataset.artPaintKey&&!second.dataset.artSheet&&visible(second);
    frame(a,first,4);
    return {early,calls,latest,recovered,packed:fish.dataset.artSheet===record.file&&visible(fish)};
  }finally{
    fishAtlasImageCache.set(record.file,original);
  }
}
// Change just the measured length while the animation clock is stopped.
// A different key alone does not prove that markings reached the skin.
async function measuredPixels([young,adult]){
  const id=battle.f.id;
  pauseBattle();
  const materials=[fishMaterial(id),fishMaterial(id,true)];
  await Promise.all(materials.map(m=>fishSheetImage(m).decode()));
  const tank=document.createElement('div');
  const pixels=el=>{
    const c=el.querySelector('canvas');
    if(!c.dataset.artPaintKey||c.dataset.artPaintKey!==c.dataset.atlasKey)
      throw Error('incomplete frame '+el.id+' '+id);
    return {sheet:c.dataset.artSheet,rgba:c.getContext('2d').getImageData(0,0,c.width,c.height).data};
  };
  const sample=length=>{
    const specimen={...battle.specimen,hundredths:length};
    battle.specimen=specimen;
    renderBattleFish();
    const fight=pixels(document.querySelector('#battleFish'));
    showCatchCard(battle.f,false,'','',specimen);
    const catchFish=pixels(document.querySelector('#catchFish'));
    hideCatchCard();
    drawAquariumSprite(tank,id,0,{seconds:1.25,yaw:0},{species:id,length});
    return [fight,catchFish,pixels(tank)];
  };
  const a=sample(young),b=sample(adult),repeat=sample(young);
  const changes=(p,q)=>{
    let count=0;
    for(let i=0;i<p.length;i+=4)if(p[i+3]&&q[i+3]&&
      (p[i]!==q[i]||p[i+1]!==q[i+1]||p[i+2]!==q[i+2]))count++;
    return count;
  };
  return a.map(({sheet,rgba},i)=>({sheet,adult:b[i].sheet,
    different:changes(rgba,b[i].rgba),repeat:changes(rgba,repeat[i].rgba)}));
}
// Keep the home tank open across OS changes. A frame can read .matches
// before the browser delivers change, so exercise both directions twice.
async function homeMotionChanges(page){
  await page.evaluate(()=>{
    endBattle();close();
    Object.assign(playerHomeState,{area:'interior',transitioning:false});
    Object.assign(s,{homeAquariumFishId:'nijimasu',homeAquariumSizeHundredths:1500,
      homeAquariumSpecimen:{uid:'catch-nijimasu-1',species:'nijimasu',measured:true,length:1500}});
    renderAquariumControls();open('aquariumModal');renderHomeAquarium();
  });
  const check=async reduced=>{
    await page.waitForFunction(still=>{
      const el=$('#aquariumPreviewFish');
      return motionPreference.matches===still && !!aquariumAnimationTimer!==still &&
        $('#aquariumLight').hidden===still && (!still||el.style.left==='50%');
    },reduced);
    const first=await page.evaluate(()=>aquariumElapsed);
    if(reduced){
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
      assert.equal(await page.evaluate(()=>aquariumElapsed),first);
    }else await page.waitForFunction(t=>aquariumElapsed>t,first);
  };
  await check(true);
  for(const still of [false,true,false,true]){
    await page.emulateMedia({reducedMotion:still?'reduce':'no-preference'});
    await check(still);
  }
}
async function run(browser,url,mobile){
  const viewport=mobile?{width:844,height:390}:{width:1280,height:720};
  // Playwright's Firefox supports a touch viewport, but not isMobile.
  const context=await browser.newContext({viewport,isMobile:mobile&&engine!=='firefox',hasTouch:mobile,deviceScaleFactor:mobile?2:1,
    locale:'ja-JP',serviceWorkers:'block',reducedMotion:'no-preference'});
  const errors=[];
  try{
    await context.addInitScript(({state,key})=>{
      localStorage.setItem(key,JSON.stringify(state));
      localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));
    },{key:saveKey,state:fixture(mobile?'rod':'gauge')});
    const page=await context.newPage();
    page.setDefaultTimeout(150000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url());});
    const press=q=>page.locator(q)[mobile?'tap':'click']();
    const shot=async name=>{
      if(folder)await page.screenshot({scale:'css',path:path.join(folder,page.viewportSize().width+'-'+name+'.png')});
    };
    const open=async()=>{
      await page.goto(url,{waitUntil:'load',timeout:180000});
      await assertRelease(page);
      await adventure(page,mobile);
      if(await page.locator('#lakeIntroSkip').isVisible())await press('#lakeIntroSkip');
      if(await page.locator('#journey.open').count())await adventure.chooseSolo(page,mobile);
    };
    // A missing auxiliary sheet must recover from the original artwork.
    if(mobile)await page.route(url+sheets.funa.file,route=>route.abort());
    await open();
    await adventure.openPetAquarium(page,mobile);
    const residents='#petTankStage [data-pet-fish] canvas[data-art-paint-key]';
    await page.waitForFunction(q=>document.querySelectorAll(q).length===5,residents);
    const rendered=await page.locator(residents).evaluateAll(nodes=>nodes.map(c=>({
      id:c.dataset.artSpecies,sheet:c.dataset.artSheet||null,key:c.dataset.artPaintKey,
      ink:c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>180),
    })));
    assert.deepEqual(rendered.map(r=>r.id).sort(),ids.slice().sort());
    for(const r of rendered){
      assert.ok(r.ink && r.key.includes('tank,'),r.id);
      assert.equal(r.sheet,mobile&&r.id==='funa'?null:sheets[r.id].file,r.id);
    }
    await shot('tank');
    await page.evaluate(()=>{
      window.bitesSeen=new Set();
      const root=document.getElementById('petTankStage').closest('.modal');
      const observer=new MutationObserver(()=>{
        for(const el of root.querySelectorAll('[data-pet-fish].pet-biting'))bitesSeen.add(el.dataset.petFish);
        if(bitesSeen.size===5)observer.disconnect();
      });
      observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
    });
    await press('[data-pet-action="feed"]');
    await page.waitForFunction(()=>window.bitesSeen.size===5);
    assert.equal(await page.evaluate(()=>s.petLife.food),95);
    await press('.pet-fish-roster [data-pet-inspect="pet-1"]');
    const single='#petInspectFish canvas[data-art-sheet]';
    await page.waitForSelector(single);
    const key=await page.locator(single).getAttribute('data-art-paint-key');
    await page.waitForFunction(([q,k])=>document.querySelector(q)?.dataset.artPaintKey!==k,[single,key]);
    await shot('inspect');
    const button=name=>'[data-observe="'+name+'"]';
    const original=await page.locator(single).boundingBox();
    await press(button('lens'));
    await press(button('slow'));
    await press(button('pause'));
    await page.waitForSelector(button('step'));
    const held=await page.locator(single).getAttribute('data-art-paint-key');
    await page.waitForTimeout(250);
    assert.equal(await page.locator(single).getAttribute('data-art-paint-key'),held);
    assert.ok((await page.locator(single).boundingBox()).width>original.width);
    await press(button('step'));
    await page.waitForFunction(([q,k])=>document.querySelector(q)?.dataset.artPaintKey!==k,[single,held]);
    await shot('closer');
    if(mobile){
      await page.setViewportSize({width:568,height:320});
      await page.waitForSelector('#petInspectStage.is-shallow');
      const fits=await page.locator('#petInspectStage').evaluate(stage=>{
        const fish=stage.querySelector('#petInspectFish').getBoundingClientRect();
        return [...stage.querySelectorAll('button')].filter(b=>b.getClientRects().length).every(b=>{
          const r=b.getBoundingClientRect();
          return r.width>=44 && r.height>=44 && (r.right<=fish.left||r.left>=fish.right);
        });
      });
      assert.ok(fits,'smallest controls stay clear of the fish');
      await shot('compact');
      await page.setViewportSize(viewport);
    }
    await press(button('pause'));
    await page.waitForSelector(button('step'),{state:'hidden'});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForSelector(button('slow'),{state:'hidden'});
    assert.equal(await page.locator('.pet-observe button:visible').count(),1);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.waitForSelector(button('slow'));
    await open();
    const id=mobile?'minokasago':'shumokuzame';
    const hook=(mode,species=id)=>page.evaluate(({id,mode})=>{
      if(battle)endBattle();
      s.fightMode=mode;
      cast();beginFishing();battle.cast=50;launchSurfaceCast();settleSurfaceCast();
      battle.f=fish.find(f=>f.id===id);
      battle.specimen=rollFishSpecimen(battle.f,()=>.8);
      battle.specimenVisualScale=fishVisualScale(battle.specimen);
      startFight();clearInterval(timer);releaseBattleAction();finishHookReveal();
      Object.assign(battle,{gillWash:null,x:57,y:47,facing:1,turning:null,mouthState:'closed',mouthOpen:0,
        renderAngle:0,visualOffsetX:0,visualOffsetY:0,strokeRate:8,ten:48,swimDrive:.85,previousSwimDrive:.85});
      renderBattleFish();drawBattle();
    },{id:species,mode});
    const primary=mobile?'rod':'gauge';
    await hook(primary);
    const target='#battleFish canvas[data-art-paint-key]';
    await page.waitForFunction(([q,id])=>document.querySelector(q)?.dataset.artVariant===id,[target,id]);
    await shot('fight');
    await checkFightHints(page,primary);
    const paused=await page.evaluate(()=>{
      pauseBattle();battle.artTickAt=battle.pausedAt-120;
      battle.turning={from:1,to:-1,frame:5,frames:12,flipped:false};
      battle.mouthState='open';battle.mouthOpen=1;
      renderBattleFish();drawBattle();
      const el=document.getElementById('battleFish'),c=el.querySelector('canvas'),id=c.dataset.artVariant;
      const pose=ShuFishArt.bodyPose(id,7,+el.dataset.spriteFrame,true),lip=ShuFishArt.fightLip(id,pose);
      const alpha=c.getContext('2d').getImageData(Math.floor(448*lip[0]),Math.floor(224*lip[1]),1,1).data[3];
      return {alpha,heading:pose.heading,key:c.dataset.artPaintKey,sheet:c.dataset.artSheet};
    });
    assert.equal(paused.heading,3);assert.ok(paused.alpha>=150,id+' front lip '+JSON.stringify(paused));assert.equal(paused.sheet,sheets[id].file);
    assert.ok(paused.key.includes('fight,'));
    await shot('front');
    await page.waitForTimeout(270);
    assert.equal(await page.locator(target).getAttribute('data-art-paint-key'),paused.key,'pause freezes the paint clock');
    const light=await page.evaluate(()=>{
      const depth=battle.depth,x=battle.x,y=battle.y;
      const read=(zone,x,y)=>{
        Object.assign(battle,{depth:zone,x,y});renderBattleFish();
        const c=document.querySelector('#battleFish canvas');
        const p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        let blue=0,alpha=0;
        for(let j=0;j<p.length;j+=4){blue+=p[j+2];alpha+=p[j+3];}
        return {blue,alpha};
      };
      const levels=[read('shallow',50,68),read('mid',50,68),read('deep',50,28),
        read('deep',50,68),read('deep',78,68)];
      read(depth,x,y);
      return levels;
    });
    assert.equal(new Set(light.map(p=>p.alpha)).size,1,'light does not move the jaws or fins');
    assert.deepEqual(light[0],light[1]);assert.deepEqual(light[3],light[4]);
    assert.ok(light[0].blue<light[2].blue&&light[2].blue<light[3].blue,'the deep-water tint follows depth');
    const trace=await page.evaluate(hookTrace);
    for(const [i,p] of trace.entries()){
      assert.ok(p.alpha>=150,id+' lip '+JSON.stringify(p));
      assert.ok(p.gap<1,id+' tackle drift '+JSON.stringify(p));
      if(i%13)assert.ok((p.heading-trace[i-1].heading)*(i<13?1:-1)>0,'continued turn');
    }
    console.log(id,trace.length,'hook positions, maximum error',Math.max(...trace.map(p=>p.gap)).toFixed(3),'CSS px');
    const wakeKey=await page.locator(target).getAttribute('data-art-paint-key');
    await page.evaluate(()=>resumeBattle());
    await page.waitForFunction(([q,k])=>document.querySelector(q)?.dataset.artPaintKey!==k,[target,wakeKey]);
    await page.emulateMedia({reducedMotion:'reduce'});
    // A media emulation request can reach the layout and the event loop at
    // different times. Compare actual canvas pixels once both see the change.
    await page.waitForFunction(()=>motionPreference.matches&&matchMedia('(prefers-reduced-motion: reduce)').matches);
    const still=await page.evaluate(()=>{
      battle.turning=null;renderBattleFish();
      const c=document.querySelector('#battleFish canvas');
      const pixels=()=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      const first=pixels(),before=c.dataset.artPaintKey;
      battle.fightArtStartedAt-=1440;battle.frame+=3;battle.mouthOpen=0;renderBattleFish();
      const second=pixels();
      let changes=0;
      for(let i=0;i<first.length;i+=4) {
        if(first[i]!==second[i]||first[i+1]!==second[i+1]||first[i+2]!==second[i+2]||first[i+3]!==second[i+3])changes++;
      }
      return {changes,before,after:c.dataset.artPaintKey};
    });
    assert.ok(still.before.includes('fight,0,')&&still.after.includes('fight,0,'),JSON.stringify(still));
    assert.equal(still.changes,0,'reduced motion keeps a stable picture '+JSON.stringify(still));
    if(mobile)await page.setViewportSize({width:568,height:320});
    for(const mode of ['nushi',mobile?'gauge':'rod']){
      await hook(mode);
      await checkFightHints(page,mode);
      await shot('controls-'+mode);
    }
    if(mobile)assert.deepEqual(await page.evaluate(delayedFishSheet),
      {early:false,calls:1,latest:true,recovered:true,packed:true});
    for(const [species,lengths] of [['isaki',[2399,2400]],['nijimasu',[1500,2200]]]){
      await hook('gauge',species);
      const rows=await page.evaluate(measuredPixels,lengths);
      for(const row of rows){
        assert.equal(row.sheet,sheets[species].file);
        assert.equal(row.adult,sheets[species==='isaki'?'isakiAdult':species].file);
        assert.ok(row.different>120,species+' visible change '+JSON.stringify(row));
        assert.equal(row.repeat,0,'no stale skin from the previous specimen');
      }
      const marks=await page.evaluate(hookTrace);
      for(const p of marks)assert.ok(p.alpha>=150&&p.gap<1,species+' '+JSON.stringify(p));
      console.log(species,'changed pixels in fight, landing and tank',rows.map(r=>r.different),
        marks.length,'hook positions, maximum error',Math.max(...marks.map(p=>p.gap)).toFixed(3),'CSS px');
    }
    await homeMotionChanges(page);
    assert.deepEqual(errors,[]);
    console.log(viewport.width+'px',id,'five bites, focus, lens, single step, hooked turn, pause, home tank and reduced motion OK');
  } finally {await context.close();}
}
async function main(){
  if(folder)fs.mkdirSync(folder,{recursive:true});
  const executablePath=process.env['PLAYWRIGHT_'+engine.toUpperCase()+'_EXECUTABLE']||undefined;
  const browser=await browsers[engine].launch({headless:true,executablePath,timeout:150000});
  console.log(engine,browser.version());
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const url='http://127.0.0.1:'+server.address().port+'/nushi-tsuri/';
    for(const mobile of [false,true])await run(browser,url,mobile);
  } finally {
    server.closeAllConnections?.();
    server.close();
    await browser.close();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
