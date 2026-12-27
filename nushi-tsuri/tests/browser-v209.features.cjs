const {prepareFightFrames,fightCoverage}=require('./browser-fight-frames.cjs');
// Exercise the new artwork and care/recipe controls in the real browser.
const roster = require('./fixtures/fish-roster-counts.cjs');
const currentScripts = require('./fixtures/current-game-scripts.cjs');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {seed,saveKey}=require('./game-harness.cjs');
const {pressProduct}=require('./compact-ui-helpers.cjs');
module.exports=async function features(url,mobile){
  const browser=await chromium.launch({headless:true}),errors=[],failedAssets=[];
  const context=await browser.newContext({viewport:mobile?{width:844,height:390}:{width:1280,height:720},
    isMobile:mobile,hasTouch:mobile,locale:'ja-JP',serviceWorkers:'block'});
  await context.addInitScript(({key,state})=>{localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));
  },{key:saveKey,state:{...seed(),x:10,y:79,direction:'left',hp:80,soundEnabled:false,
    cookingIngredients:{shirogisuFillet:1,ayuFillet:1,madaiFillet:1},items:{wildGreens:2},baits:{shell:1},
    dogTreats:{samBiscuit:3},ownedDogToys:['rubberBall']}});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{
    const path = new URL(r.url()).pathname;
    if(r.status()>=400 && (/\/assets\/fish-.*\.(png|webp)/.test(path) || path.endsWith('/'+currentScripts.file('fish-art'))))failedAssets.push(r.url());
  });
  const press=selector=>pressProduct(page,selector,mobile);
  const settle=async()=>{
    // Each half of the doorway fade schedules the next one. Keep both
    // callbacks in order even on a device painting a slow first interior.
    const half=await page.evaluate(()=>PLAYER_HOME_TRANSITION_MS+1);
    assert.equal(await page.evaluate(()=>playerHomeState.transitioning),true);
    await page.clock.fastForward(half);
    assert.equal(await page.evaluate(()=>playerHomeState.transitioning),true);
    await page.clock.fastForward(half);
    assert.equal(await page.evaluate(()=>playerHomeState.transitioning),false);
  };
  const careIdle=async()=>{
    await page.clock.fastForward(3800);
    assert.equal(await page.evaluate(()=>dogCareIsBusy()),false,'care returns to idle');
  };
  const careBeat=async(ms,mode,caption)=>{
    await page.clock.fastForward(ms);
    assert.equal(await page.evaluate(()=>dogCareScene.mode),mode);
    assert.match(await page.locator('#dogCareSceneLabel').innerText(),caption);
  };
  async function enterHome(){
    await require('./browser-walk-village-route.cjs')(page,mobile,'(x,y,d)=>!isAtPlayerHomeMapEntrance(x,y)&&((n)=>isAtPlayerHomeMapEntrance(n.x,n.y))(ShuWorldLife.moveTarget(x,y,"left",4,isWalkableWorld,ShuVillageReference.enabled))',{label:'current home west approach'});
    await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+5000)));
    await press('[data-move="left"]');await settle();assert.equal(await page.evaluate(()=>playerHomeState.area),'exterior');
    const route=await page.evaluate(()=>{
      const queue=[{x:playerHomeState.x,y:playerHomeState.y,path:[]}],seen=new Set();
      for(let i=0;i<queue.length;i++){
        const p=queue[i],key=p.x+','+p.y;if(seen.has(key))continue;seen.add(key);
        if(nearbyPlayerHomeEvent('exterior',p.x,p.y)?.id==='front-door')return p.path;
        for(const d of ['left','right','up','down']){const n=playerHomeMoveTarget('exterior',p.x,p.y,d);if(n.x!==p.x||n.y!==p.y)queue.push({...n,path:[...p.path,d]});}
      }throw Error('No exterior path to the home front door');
    });
    for(const d of route){const expected=await page.evaluate(d=>playerHomeMoveTarget('exterior',playerHomeState.x,playerHomeState.y,d),d);await press('[data-move="'+d+'"]');assert.deepEqual(await page.evaluate(()=>({x:playerHomeState.x,y:playerHomeState.y})),expected,'actual home doorstep movement '+d);}
    assert.equal(await page.evaluate(()=>nearbyPlayerHomeEvent()?.id),'front-door');
    await press('#action');await settle();assert.equal(await page.evaluate(()=>playerHomeState.area),'interior');
  }
  const screenshot=async name=>console.log(name+'_SCREENSHOT '+(mobile?'mobile':'desktop')+
    ' data:image/jpeg;base64,'+(await page.screenshot({type:'jpeg',quality:75})).toString('base64'));
  async function walkHome(target){
    assert.equal(await page.evaluate(target=>{
      const queue=[{x:playerHomeState.x,y:playerHomeState.y,path:[]}],seen=new Set();
      for(let i=0;i<queue.length;i++){
        const p=queue[i],key=p.x+','+p.y;if(seen.has(key))continue;seen.add(key);
        const event=nearbyPlayerHomeEvent('interior',p.x,p.y),dog=nearbyHomeDog(p.x,p.y);
        if(target==='door'?event?.id==='interior-door':!event&&dog?.dogId===target){
          for(const direction of p.path)if(!movePlayerHome(direction))throw Error('Blocked home path');return true;
        }
        for(const direction of ['left','right','up','down']){
          const next=playerHomeMoveTarget('interior',p.x,p.y,direction);
          if(next.x!==p.x||next.y!==p.y)queue.push({...next,path:[...p.path,direction]});
        }
      }return false;
    },target),true,'reachable home '+target);
  }
  try{
    await page.clock.install();
    await page.addLocatorHandler(page.locator('#fieldMenu.show #fieldMenuClose'),close=>close[mobile?'tap':'click']());
    await page.goto(url,{waitUntil:'domcontentloaded'});await require('./browser-start-adventure.cjs')(page,mobile);
    const legacyRaw=await page.evaluate(key=>localStorage.getItem(key),saveKey);
    // Material-specific dishes are made and eaten through the kitchen UI.
    await page.evaluate(()=>openLocationInterior('diner'));
    await press('#locationInterior [data-location-category="recipes"]');
    for(const meal of ['shirogisuTempura','ayuShioyaki','madaiUshiojiru']){
      const selector=`#locationInterior [data-cook-recipe="${meal}"]`;assert.equal(await page.locator(selector).isDisabled(),false);
      await press(selector);assert.equal(await page.evaluate(id=>s.preparedMeals[id],meal),1);
      assert.equal(await page.locator(selector).isDisabled(),true,'one portion cooks once');
    }
    assert.deepEqual(await page.evaluate(()=>({fish:s.cookingIngredients,greens:s.items.wildGreens,shell:s.baits.shell})),
      {fish:{fishFillet:0,shirogisuFillet:0,ayuFillet:0,madaiFillet:0},greens:0,shell:0});
    await press('#locationInterior [data-location-category="meals"]');
    await press('#locationInterior [data-eat-prepared-meal="shirogisuTempura"]');assert.equal(await page.evaluate(()=>s.hp),100);
    await page.evaluate(()=>{s.hp=30;});await press('#locationInterior [data-eat-prepared-meal="ayuShioyaki"]');
    assert.equal(await page.evaluate(()=>s.hp),55);await press('#locationInterior [data-eat-prepared-meal="madaiUshiojiru"]');
    assert.equal(await page.evaluate(()=>s.hp),90);assert.equal(await page.evaluate(()=>mealEffectBonus('dogDiscovery')),.35);
    await screenshot('COOKING');await press('#locationInterior [data-close]');
    await page.reload({waitUntil:'domcontentloaded'});await require('./browser-start-adventure.cjs')(page,mobile);
    assert.equal(await page.evaluate(()=>s.hp),90);assert.equal(await page.evaluate(()=>s.preparedMeals.madaiUshiojiru),0);
    assert.equal(await page.evaluate(()=>mealEffectBonus('dogDiscovery')),.35);
    // Reach a roaming dog and open its care screen with the field A button.
    await enterHome();
    // Advance the scene timer between real taps. A slow screenshot must
    // not consume the catch window or let a dog walk away during a tap.
    await page.clock.fastForward(5000);
    await walkHome('riku');await press('#action');assert.equal(await page.evaluate(()=>dogCareSelectedId),'riku');
    assert.equal(await page.evaluate(()=>s.dog),'shuu','opening care does not choose a companion');
    await page.evaluate(()=>dogIdleImage.decode());
    const careArt=await page.evaluate(()=>['shuu','riku','grey'].map((id,row)=>{
      const actual=document.createElement('canvas'),original=document.createElement('canvas');
      actual.width=original.width=320;actual.height=original.height=180;
      const ctx=actual.getContext('2d'),ref=original.getContext('2d');
      ctx.imageSmoothingEnabled=ref.imageSmoothingEnabled=false;
      drawDogCareCloseup(ctx,id,'idle',0,10000);
      const size=id==='riku'?220:188,scale=size/320,paw={shuu:298,riku:232,grey:300}[id];
      ref.setTransform(scale,0,0,scale,144-size/2,166-paw*scale);
      ref.drawImage(dogIdleImage,0,row*320,320,320,0,0,320,320);
      const pixels=ctx.getImageData(0,0,320,180).data,source=ref.getImageData(0,0,320,180).data;
      let altered=0;for(let i=0;i<pixels.length;i++)if(pixels[i]!==source[i])altered++;
      return {id,altered};
    }));
    for(const portrait of careArt)assert.equal(portrait.altered,0,portrait.id+' intact original portrait');
    const petReaction=await page.evaluate(()=>{
      if(typeof dogCarePetHand!=='undefined'||typeof drawDogCareStrokingHand!=='undefined')throw Error('old petting hand still exists');
      const saved={...dogCareScene},paint=drawDogCareHand;let samples=0;
      drawDogCareHand=()=>{throw Error('petting drew a human hand');};
      try{for(const dog of ['shuu','riku','grey'])for(const p of [0,.5,1]){
        dogCareScene={mode:'pet',dogId:dog,startedAt:10000,duration:3600,frame:0};drawDogCareScene(10000+p*3600);
        if(document.querySelector('#dogCareSceneCanvas').dataset.handPhase!==undefined)throw Error('petting hand phase');samples++;
      }return {samples};}finally{drawDogCareHand=paint;dogCareScene=saved;drawDogCareScene();}
    });assert.equal(petReaction.samples,9);
    const layout=await page.locator('#dogCare').evaluate(el=>{
      const bounds=el.getBoundingClientRect(),stage=document.querySelector('#dogCareStage').getBoundingClientRect(),
        hero=el.querySelector('.dog-care-hero').getBoundingClientRect();
      return {inside:bounds.top>=-1&&bounds.bottom<=innerHeight+1,horizontal:el.scrollWidth<=el.clientWidth+1,
        wide:stage.width>=innerWidth*.4,height:stage.height,stageInside:stage.top>=hero.top&&stage.bottom<=hero.bottom,
        buttons:[...el.querySelectorAll('.dog-care-footer button')]
          .every(b=>{const r=b.getBoundingClientRect();return r.top>=bounds.top&&r.bottom<=bounds.bottom+1&&r.width>=100;})};
    });
    await screenshot('DOG_LAYOUT');
    assert.ok(layout.inside&&layout.horizontal&&layout.wide&&layout.stageInside&&layout.buttons&&layout.height>=100,'care layout '+JSON.stringify(layout));
    let rotationResume=null;
    if(mobile){
      await page.setViewportSize({width:390,height:844});
      assert.equal(await page.locator('.landscape-warning').isVisible(),true,'portrait phone asks for landscape');
      await screenshot('DOG_PORTRAIT_HINT');
      await page.setViewportSize({width:844,height:390});
      assert.equal(await page.locator('.landscape-warning').isVisible(),false);
      assert.equal(await page.locator('#dogCare').isVisible(),true);
      assert.equal(await page.evaluate(()=>dogCareSelectedId),'riku','rotation preserves the care screen');
      await press('#dogCarePet');
      await careBeat(720,'pet',/目を細め/);
      await screenshot('DOG_ROTATION_RETURN');await careIdle();
      rotationResume={portraitHint:true,carePreserved:true,petAfterRotation:true};
    }
    // Petting, eating, coming when called, and the two training gestures.
    for(const id of ['riku','shuu','grey']){
      await press(`[data-dog-care-id="${id}"]`);await press('#dogCarePet');
      assert.equal(await page.locator('#dogCareTakeFishing').isDisabled(),true,'busy motion cannot change companion');
      await careBeat(720,'pet',/目を細め/);
      await screenshot(id==='riku'?'DOG_PET':'DOG_PET_'+id.toUpperCase());await careIdle();
      const before=await page.evaluate(()=>s.dogTreats.samBiscuit);await press('[data-give-dog-treat="samBiscuit"]');
      await careBeat(1620,'treat',/もぐもぐ/);
      assert.equal(await page.evaluate(()=>s.dogTreats.samBiscuit),before-1);if(id==='riku')await screenshot('DOG_TREAT');
      await careIdle();assert.equal(await page.locator('[data-give-dog-treat="samBiscuit"]').isDisabled(),true);
      await press('#dogCareCall');await careBeat(360,'call',/おいで/);
      await careBeat(1020,'call',/来てくれた/);
      if(id==='riku')await screenshot('DOG_RETURN');
      await careIdle();
      const tricks=await page.evaluate(id=>s.dogTricks[id],id);
      await press('#dogCareTrain');await careBeat(600,'train',/お手/);
      await careBeat(1020,'train',/伏せ/);
      await careBeat(600,'train',/上手だね/);
      await careIdle();assert.equal(await page.locator('#dogCareTrain').isDisabled(),true);
      assert.equal(await page.evaluate(id=>s.dogTricks[id],id),tricks+15);
    }
    // Catch three genuine throws by tapping the stage as each target lights up.
    await press('[data-dog-care-id="riku"]');await press('[data-play-dog-toy="rubberBall"]');
    for(let i=0;i<3;i++){
      await page.clock.fastForward(1260);
      assert.ok(await page.evaluate(i=>dogCatchGame?.throwIndex===i&&dogCatchGame.phase==='throw'&&
        dogCatchPosition(dogCatchGame,Date.now()).ready,i));
      await press('#dogCareStage');
      assert.equal(await page.evaluate(()=>dogCatchGame.phase),'result');
      assert.match(await page.locator('#dogCareSceneLabel').innerText(),/持って帰る/);
      await page.clock.fastForward(720);
    }
    await careIdle();assert.equal(await page.evaluate(()=>s.dogCatchBest.riku),3);
    await press('#dogCareTakeFishing');assert.equal(await page.evaluate(()=>s.dog),'riku');
    assert.equal(await page.locator('[data-home-dog]').count(),3);await walkHome('riku');await press('#action');
    await press('#dogCareStayHome');assert.equal(await page.evaluate(()=>s.dogFollowing),false);
    await page.clock.resume();
    assert.equal(await page.locator('[data-home-dog]').count(),3);await page.reload({waitUntil:'domcontentloaded'});await require('./browser-start-adventure.cjs')(page,mobile);
    assert.equal(await page.evaluate(()=>s.dogFollowing),false);assert.equal(await page.locator('#dog').isVisible(),false);
    await enterHome();await walkHome('riku');await press('#action');await press('#dogCareTakeFishing');
    await walkHome('door');await press('#action');await settle();
    await page.evaluate(()=>transitionPlayerHome('map'));await settle();
    assert.equal(await page.locator('.companion:visible').count(),1);assert.match(await page.locator('#dog').getAttribute('class'),/riku/);
    // Render every species swimming, turning through seven headings and opening its mouth.
    await page.evaluate(prepareFightFrames);
    const fishResult=await page.evaluate(()=>{
      const results=[];
      for(const mode of ['gauge','nushi']){
        s.fightMode=mode;openPracticePond();beginFishing();battle.cast=50;
        launchSurfaceCast();settleSurfaceCast();battle.biteAt=Date.now();syncBitePhase();pull();clearInterval(timer);timer=0;finishHookReveal();
        for(const id of Object.keys(ShuFishArt.species))for(const heading of [null,0,1,2,3,4,5,6,'mouth']){
          Object.assign(battle,{f:fish.find(f=>f.id===id),specimen:null,mouthState:heading==='mouth'?'open':'closed',
            turning:typeof heading==='number'?{from:1,to:-1}:null,turnSpriteFrame:typeof heading==='number'?heading:0,
            sandLifted:true,x:50,y:58,facing:1,frame:2});renderBattleFish();drawBattle();
          const {canvas,pixels,visible:opaque}=readFightFrame(id,heading);
          let tallFins=null;
          if(heading===null&&['moroko','ayu','shirogisu'].includes(id)){
            const top=[];let left=448,right=0;
            for(let x=0;x<448;x++){
              let y=0;while(y<224&&pixels[(y*448+x)*4+3]<100)y++;
              top[x]=y;if(y<224){left=Math.min(left,x);right=Math.max(right,x);}
            }
            const a=Math.round(left+(right-left)*.2),b=Math.round(left+(right-left)*.8);
            let run=0;tallFins=0;
            for(let x=a;x<=b+1;x++){
              const back=top[a]+(top[b]-top[a])*(x-a)/(b-a);
              if(x<=b&&back-top[x]>(right-left)*.05)run++;
              else if(run){if(run>=8)tallFins++;run=0;}
            }
          }
          const hook=battleMouthAndHook();results.push({mode,id,heading,opaque,art:canvas.dataset.artSpecies,
            hook:[hook.rootX,hook.rootY,hook.lineX,hook.lineY],atlas:canvas.dataset.atlasKey,tallFins});
        }
        close();
      }return results;
    });
    const fishCount=await page.evaluate(()=>fish.length);
    assert.equal(fishCount,roster.total);
    assert.equal(fishResult.length,fishCount*9*2);
    const checkCoverage=await fightCoverage();
    for(const r of fishResult){assert.equal(r.art,r.id);checkCoverage(r.id,r.heading,r.opaque);assert.ok(r.hook.every(Number.isFinite));
      if(r.tallFins!==null)assert.equal(r.tallFins,r.id==='shirogisu'?2:1,r.id+' actual dorsal silhouette');}
    await page.evaluate(()=>{s.fightMode='nushi';openPracticePond();beginFishing();battle.cast=50;launchSurfaceCast();settleSurfaceCast();
      battle.biteAt=Date.now();syncBitePhase();pull();clearInterval(timer);timer=0;finishHookReveal();battle.f=fish.find(f=>f.id==='nushi');
      battle.turning={from:1,to:-1};battle.turnSpriteFrame=3;battle.x=50;battle.y=58;drawBattle();});
    // A synchronous sweep can occupy the renderer for longer than the
    // dive. Run the real transition timer on the paused test clock.
    const dive=async()=>{
      const diving=()=>page.evaluate(()=>document.querySelector('#fishScene').classList.contains('surface-diving'));
      assert.equal(await diving(),true);
      await page.clock.fastForward(361);
      assert.equal(await diving(),false);
    };
    await dive();await screenshot('FISH_TURN');assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
    for(const id of ['moroko','ayu','shirogisu']){
      await page.evaluate(id=>{Object.assign(battle,{f:fish.find(f=>f.id===id),turning:null,mouthState:'closed',frame:0});
        startFight();finishHookReveal();renderBattleFish();drawBattle();},id);
      assert.ok((await page.locator('#battleFish').getAttribute('class')).includes('fish-'+id));
      assert.equal(await page.locator('#fishName').innerText(),await page.evaluate(id=>fish.find(f=>f.id===id).name,id));
      await dive();
      await screenshot('FISH_'+id.toUpperCase());
    }
    await page.clock.resume();
    assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),saveKey),legacyRaw,'home care and cooking leave legacy save unchanged');
    console.log('V214_FEATURE_SMOKE_PASS '+JSON.stringify({mobile,fish:fishCount,poses:fishResult.length,fightModes:2,recipes:3,
      speciesArt:fishResult.filter(r=>r.tallFins!==null).map(({mode,id,tallFins})=>({mode,id,tallFins})),
      dogs:3,careArt,petReaction,catchScore:3,companion:true,stayHomeReload:true,layout,rotationResume,errors}));
  }finally{await browser.close();}
};
