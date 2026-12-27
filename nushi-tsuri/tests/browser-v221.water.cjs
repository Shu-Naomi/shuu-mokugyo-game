const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {seed,saveKey}=require('./game-harness.cjs'),{cases,findRoute}=require('./water-routes-v220.cjs');
// v221 tests the sparse crests. Later, separate canvases began refracting
// the whole wet part of the painting. Verify both the crest pass and the
// live composite. Project the actual refraction alpha through its CSS crop
// so a change on land still counts against the original 3.5% limit.
async function waterMask(surface){
 const data=await surface.evaluate(view=>{
  const mask=document.createElement('canvas'),ctx=mask.getContext('2d');
  mask.width=view.clientWidth;mask.height=view.clientHeight;
  for(const layer of view.querySelectorAll('#castBreakers,#streamWhitewater')){
   if(layer.hidden)continue;
   const scale=Math.max(mask.width/layer.width,mask.height/layer.height);
   const [x,y]=getComputedStyle(layer).objectPosition.split(' ').map(n=>parseFloat(n)/100);
   const w=layer.width*scale,h=layer.height*scale;
   ctx.drawImage(layer,(mask.width-w)*x,(mask.height-h)*y,w,h);
  }
  ctx.globalCompositeOperation='source-in';ctx.fillRect(0,0,mask.width,mask.height);
  return mask.toDataURL();
 });
 return loadImage(data);
}
function difference(a,b,maskA,maskB){
 assert.equal(a.length,b.length);
 let changed=0,dry=0,outside=0;
 for(let i=0;i<a.length;i+=4){
  const shore=!maskA?.[i+3]&&!maskB?.[i+3];
  if(shore)dry++;
  if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))<3)continue;
  changed++;if(shore)outside++;
 }
 return {fraction:changed*4/a.length,outside:outside*4/a.length,dry:dry*4/a.length};
}
module.exports=async function castingWater(url,mobile=false){
 const browser=await chromium.launch({headless:true}),errors=[],failed=[],results=[];
 const viewport=mobile?{width:844,height:390}:{width:1280,height:720};
 try{
  for(const [sample,clock]of [[cases[0],780],[cases[0],1020],[cases[1],780],[cases[3],780],[cases[5],780],[cases[8],780],[cases[10],780]]){
   const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,locale:'ja-JP'}),state={...seed(),hp:100,gameMinutes:clock,soundEnabled:false,
    mapRegion:sample.region,x:sample.start[0],y:sample.start[1],boatActive:false,baits:{worm:20},ownedRods:['bamboo','clearStream'],selectedRod:'clearStream',
    ownedVehicles:['canoe'],equipment:{vehicle:'canoe'}};
   await context.addInitScript(({key,state})=>{localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('nushi-inugoya-options-v1','{"textSpeed":"instant"}');},{key:saveKey,state});
   const page=await context.newPage(),press=q=>page.locator(q)[mobile?'tap':'click']();
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/nushi-tsuri/'))failed.push(r.url());});
   try{
    await page.goto(url,{waitUntil:'load'});await require('./browser-start-adventure.cjs')(page,mobile);if(await page.locator('#lakeIntroSkip').isVisible())await press('#lakeIntroSkip');
    assert.equal(await page.evaluate(()=>s.mapRegion),sample.region,'saved fishing region is ready');
    const route=await page.evaluate(({fn,type})=>(0,eval)('('+fn+')')(window,type),{fn:findRoute.toString(),type:sample.type});
    for(const direction of route.path){
     await page.waitForFunction(()=>!forageDiscoveryInProgress&&!rescueInProgress&&!playerHomeState.transitioning);
     if(mobile)await press('[data-move="'+direction+'"]');else await page.keyboard.press({up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'}[direction]);
    }
    await page.waitForFunction(()=>!forageDiscoveryInProgress&&!rescueInProgress&&!playerHomeState.transitioning);
    const before=await page.evaluate(()=>JSON.stringify({baits:s.baits,caught:s.caught,clock:s.gameMinutes,money:s.money,hp:s.hp}));
    await press('#action');assert.equal(await page.evaluate(()=>battle?.phase),'prep');
    await page.waitForFunction(()=>{const c=document.querySelector('.scenery-motion[data-for="castBackdrop"]');return c?.dataset.waterStyle&&Number(c.dataset.waterSamples)>5;});
    const read=()=>page.evaluate(()=>{
     const c=document.querySelector('.scenery-motion[data-for="castBackdrop"]'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
     let hash=2166136261,visible=0;for(let i=3;i<d.length;i+=4){if(d[i])visible++;hash=Math.imul(hash^d[i-3]^d[i-2]^d[i-1]^d[i],16777619);}
     const r=c.getBoundingClientRect();return {hash:hash>>>0,visible,frame:c.dataset.waterFrame,style:c.dataset.waterStyle,samples:Number(c.dataset.waterSamples),locale:document.querySelector('#castBackdrop').dataset.locale,width:r.width,height:r.height};
    });
    // Forage completion precedes its 3.2s notification timeout. The toast alone
    // changes 5.1% of the surface, unrelated to the unchanged water bounds.
    await page.waitForFunction(()=>!document.querySelector('#rescueToast').classList.contains('show'));
    const first=await read();assert.ok(first.visible>100&&first.width>300&&first.height>80);
    const surface=page.locator('.cast-surface');
    const live=async()=>loadImage(await surface.screenshot({animations:'disabled'}));
    const crests=async()=>loadImage(await surface.screenshot({animations:'disabled',
     style:'#castBreakers,#streamWhitewater,#castWaterDetail{visibility:hidden!important}'}));
    const firstImage=await live(),mask=await waterMask(surface),firstCrests=await crests();
    await page.waitForFunction(previous=>{
     const c=document.querySelector('.scenery-motion[data-for="castBackdrop"]');return c.dataset.waterFrame!==previous;
    },first.frame);
    const second=await read();assert.notEqual(second.hash,first.hash,'visible pixel waves change between phases');
    const pixels=image=>{const c=createCanvas(firstImage.width,firstImage.height),ctx=c.getContext('2d');ctx.drawImage(image,0,0,c.width,c.height);return ctx.getImageData(0,0,c.width,c.height).data;};
    const firstPixels=pixels(firstImage),minimum=['marsh','underground'].includes(sample.type)?.0001:.0005,changes=[];
    const crestPixels=pixels(firstCrests),firstMask=pixels(mask);
    let images,visibleChange=0,crestChange=0;
    // The calm crests occupy a sparse part of the scene. Compare several slower
    // phases rather than rewarding widespread high-contrast texture changes.
    for(let attempt=0;attempt<3;attempt++){
     const frame=(await read()).frame;
     await page.waitForFunction(previous=>document.querySelector('.scenery-motion[data-for="castBackdrop"]').dataset.waterFrame!==previous,frame);
     await page.waitForTimeout(300);
     const secondImage=await live(),secondMask=pixels(await waterMask(surface));
     const {fraction:changed,outside,dry}=difference(firstPixels,pixels(secondImage),firstMask,secondMask);
     const calm=difference(crestPixels,pixels(await crests())).fraction;
     changes.push({frame:(await read()).frame,changed,calm,outside,dry});
     assert.ok(dry>.2&&outside<.035,'refraction stays in the water '+JSON.stringify(changes));
     crestChange=Math.max(crestChange,calm);
     if(!images||changed>visibleChange){images=[firstImage,secondImage];visibleChange=changed;}
     if(visibleChange>=minimum&&crestChange>=minimum)break;
    }
    console.log('V223_WATER_MEASUREMENT '+JSON.stringify({mobile,clock,locale:first.locale,changes,visibleChange,minimum,crestChange,maximum:.035}));
    if(crestChange>=.035)console.log('V223_WATER_FAILURE_FRAMES '+JSON.stringify(images.map(image=>{const c=createCanvas(image.width,image.height);c.getContext('2d').drawImage(image,0,0);return c.toBuffer('image/png').toString('base64');})));
    assert.ok(crestChange<.035,'calm crests leave most painted reflection unchanged');
    assert.ok(crestChange>=minimum,'calm crests are visible '+first.locale);
    console.log('V223_WATER_SAMPLE '+JSON.stringify({mobile,locale:first.locale,style:first.style,changes,visibleChange,minimum}));
    if(mobile&&clock===780&&['lake','reef'].includes(sample.type)){
     const frames=[];
     for(let phase=0;phase<10;phase++){
      const picture=await loadImage(await surface.screenshot({animations:'disabled'}));
      const crop=createCanvas(Math.floor(picture.width/2),Math.floor(picture.height/2));
      crop.getContext('2d').drawImage(picture,-Math.floor(picture.width/4),-Math.floor(picture.height/5));
      frames.push(crop.toBuffer('image/jpeg',88).toString('base64'));
      if(phase<9)await page.waitForTimeout(700);
     }
     console.log('V223_WATER_SEQUENCE '+JSON.stringify({mobile,locale:first.locale,intervalMs:700,frames}));
    }
    assert.equal(await page.evaluate(()=>JSON.stringify({baits:s.baits,caught:s.caught,clock:s.gameMinutes,money:s.money,hp:s.hp})),before,'watching water consumes no gameplay resources');
    results.push({region:sample.region,type:sample.type,clock,style:first.style,samples:first.samples,changed:true,visibleChange});
    if((!mobile&&['lake','stream','reef'].includes(sample.type))||(mobile&&clock===780&&sample.type==='lake'))
     console.log('V221_SCREENSHOT '+JSON.stringify({mobile,screen:'water-'+first.locale+'-'+clock,base64:(await page.screenshot({type:'jpeg',quality:76})).toString('base64')}));
    if(clock===780&&['lake','river','stream','marsh','underground','reef'].includes(sample.type))
     console.log('V223_WATER_FRAMES '+JSON.stringify({mobile,screen:first.locale,frames:images.map(image=>{
      const c=createCanvas(image.width,image.height);c.getContext('2d').drawImage(image,0,0);return c.toBuffer('image/jpeg',85).toString('base64');
     })}));
    assert.ok(visibleChange>=minimum,'final visible casting scenery changes enough to see: '+first.locale+' '+visibleChange);
    if(results.length===1){
     await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>{
      const c=document.querySelector('.scenery-motion[data-for="castBackdrop"]'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return d.every(x=>x===0);
     });
     await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForFunction(()=>{
      const c=document.querySelector('.scenery-motion[data-for="castBackdrop"]'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return d.some((x,i)=>i%4===3&&x>0);
     });
    }
    await press('#pull');assert.equal(await page.evaluate(()=>battle.phase),'cast');
    await press('#wait');
    assert.equal(await page.evaluate(()=>battle?.phase),'prep');
    await press('#cancelCastPreparation');
    assert.equal(await page.evaluate(()=>battle),null);const frame=await read();await page.waitForTimeout(450);assert.equal((await read()).hash,frame.hash,'closed casting scenery no longer animates');
   }finally{await context.close();}
  }
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  console.log('V221_CAST_WATER_PASS '+JSON.stringify({mobile,results,reducedMotion:true,resumed:true,closedStops:true,errors,failed}));
 }finally{await browser.close();}
};
