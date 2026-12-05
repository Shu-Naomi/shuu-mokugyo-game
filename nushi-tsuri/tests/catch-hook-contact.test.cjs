const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {createCanvas, loadImage} = require('@napi-rs/canvas');
const {boot} = require('./game-harness.cjs');
const Art = require('./fixtures/current-fish-art.cjs');

test('the battle line queries the upper lip of the displayed shark colour',()=>{
  const app=boot(),w=app.window;
  let measured;
  const art=w.ShuFishArt;
  w.ShuFishArt={...art,fightLip(id,pose){measured=[id,pose.heading];return art.fightLip(id,pose);}};
  try {
    w.eval('cast();beginFishing();battle.cast=50;launchSurfaceCast();settleSurfaceCast();battle.f=fish.find(f=>f.id==="oomejirozame");startFight();clearInterval(timer);stopBattleFishArt();battle.fightMode="gauge";battle.turning={from:1,to:-1};');
    for(const variant of ['oomejirozameOrange','oomejirozame']){
      w.eval(variant==='oomejirozameOrange' ? 'battle.specimen={mutation:{checked:true,kind:"orange",ruleVersion:1}}' : 'battle.specimen={}');
      for(const yaw of [1.5,3,4.5]){
        w.eval('battle.turnSpriteFrame='+yaw+';renderBattleFish();battleMouthAndHook();');
        const canvas=w.document.querySelector('#battleFish canvas');
        assert.equal(canvas.dataset.artVariant,variant);
        assert.deepEqual(measured,[variant,yaw]);
      }
    }
  }finally{app.dispose();}
});

test('fight breathing moves the jaw while the upper lip and flank stay registered',async()=>{
  const ctx=createCanvas(448,224).getContext('2d');
  const images=new Map();
  for(const base of Object.keys(Art.species)){
    if(base==='ishidai')continue; // Uses its dedicated hand-registered jaw cells.
    const id=Art.fightVariants[base]||base,asset=Art.assets(id)[0];
    if(!images.has(asset))images.set(asset,await loadImage(path.join(__dirname,'..',asset)));
    const image=images.get(asset),motion={swimFrame:1.75,swimDrive:.74};
    const paint=(cells,frame)=>{
      Art.draw(ctx,image,id,cells,frame,()=>image,motion);
      return ctx.getImageData(0,0,448,224).data;
    };
    const closed=paint(8,0);
    const lip=Art.fightLip(id,Art.pose(id,8,0,true));
    const x=Math.floor(lip[0]*448),y=Math.floor(lip[1]*224);
    let previous=closed;
    for(const jaw of [1,2]){
      const frame=paint(3,jaw);
      assert.deepEqual(Art.fightLip(id,Art.pose(id,3,jaw,true)),lip,id+' fixed upper lip');
      assert.ok(frame[(y*448+x)*4+3]>=150,id+' hook touches the painted lip');
      let moving=0,outside=0;
      for(let i=0;i<frame.length;i+=4){
        if(frame[i]===previous[i] && frame[i+1]===previous[i+1] && frame[i+2]===previous[i+2] && frame[i+3]===previous[i+3])continue;
        moving++;
        if(Math.abs((i/4)%448-x)>42 || Math.abs(Math.floor(i/1792)-y)>36)outside++;
      }
      assert.ok(moving>0,id+' distinct breath '+jaw);
      assert.equal(outside,0,id+' body and fins remain on the same pixels');
      previous=frame;
    }
  }
});

test('opening the jaw at a lure keeps the pre-hook swimmer on the same body pose', async () => {
  const ctx=createCanvas(448,224).getContext('2d');
  for(const id of ['aji','funa','onagazame','tachiuo','raigyo']){
    const image=await loadImage(path.join(__dirname,'..',Art.assets(id)[0]));
    const swim={swimFrame:2.5}; // The lure approach has no fight drive.
    const draw=(cells,frame)=>{
      Art.draw(ctx,image,id,cells,frame,()=>image,swim);
      return ctx.getImageData(0,0,448,224).data;
    };
    const closed=draw(8,0),opened=draw(3,2);
    const lip=Art.fightLip(id,Art.pose(id,3,2,true));
    const x=Math.floor(lip[0]*448),y=Math.floor(lip[1]*224);
    let changed=0,bodyChanges=0;
    for(let i=0;i<closed.length;i+=4){
      if(closed[i]===opened[i]&&closed[i+1]===opened[i+1]&&closed[i+2]===opened[i+2]&&closed[i+3]===opened[i+3])continue;
      changed++;
      if(Math.abs((i/4)%448-x)>42 || Math.abs(Math.floor(i/1792)-y)>36)bodyChanges++;
    }
    assert.ok(changed>0,id+' opens its jaw at the lure');
    assert.equal(bodyChanges,0,id+' keeps its flank, dorsal fin and tail in place');
  }
});

test('the hanging hook is seated in the painted jaw for every catch sprite and jaw state', async () => {
  const app = boot(), w = app.window;
  const sprite = w.document.querySelector('#catchFish');
  let previousAsset, image;
  const ctx = createCanvas(448, 224).getContext('2d');
  try {
    const entries = Object.entries(Art.species).sort((a,b) => a[1].asset.localeCompare(b[1].asset));
    for (const [id, definition] of entries) {
      const dedicated = id === 'shiokakure';
      const asset = dedicated ? 'assets/shiokakure-catch.png' : definition.asset;
      if (asset !== previousAsset) image = await loadImage(path.join(__dirname, '..', asset));
      previousAsset = asset;
      // Steps 0, 4 and 5 exercise the closed, half-open and open jaws.
      for (const [step, cells, frame] of [[0,8,0], [4,3,1], [5,3,2]]) {
        if (dedicated) {
          ctx.canvas.width = 224; ctx.canvas.height = 124;
          ctx.drawImage(image, frame * 224, 0, 224, 124, 0, 0, 224, 124);
        } else {
          ctx.canvas.width = 448; ctx.canvas.height = 224;
          const motion=w.landingPose(id,step*130);
          Art.draw(ctx, image, id, cells, frame, () => image, motion);
          w.paintedCatchLip(ctx, id, cells, frame, Boolean(motion));
        }
        w.renderCatchFishLife({id}, step);
        const x = parseFloat(sprite.style.getPropertyValue('--lip-x')) * ctx.canvas.width / 100;
        const y = parseFloat(sprite.style.getPropertyValue('--lip-y')) * ctx.canvas.height / 100;
        assert.ok(Number.isFinite(x) && Number.isFinite(y), id+' hanging pivot');
        const alpha = ctx.getImageData(Math.floor(x),Math.floor(y),1,1).data[3];
        assert.ok(alpha >= 150, id + ' paints its lip at the hook on step ' + step);
      }
    }
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test('landed fish shorten their projected tails in depth and keep their dorsal outlines level', async () => {
  const {silhouette,sourceMarks,trackColumns,range}=require('./projected-fish-silhouette.cjs');
  const app=boot(), w=app.window, ctx=createCanvas(448,224).getContext('2d');
  let painted;
  w.ShuFishArt={...w.ShuFishArt,draw(canvas,image,id,cells,frame,resolveImage,motion){
    painted={id,cells,frame,motion};return true;
  }};
  try {
    for(const id of ['funa','unagi','hirame','minokasago','tachiuo','katsuo','binnaga','aosame',
      'onagazame','torafuzame','shumokuzame','nishiondenzame','harisenbon']){
      const image=await loadImage(path.join(__dirname,'..',Art.assets(id)[0]));
      const tipPositions=[];
      let marks,tail,head,firstHead,tracked=0;
      for(let ms=0;ms<=1000;ms+=80){
        painted=null;
        w.renderCatchFishLife({id},0,ms); // Fixed jaw isolates one continuous tail stroke.
        assert.equal(painted?.id,id,id+' redraws on the catch clock');
        const {cells,frame,motion}=painted;
        Art.draw(ctx,image,id,cells,frame,()=>image,motion);
        const pixels=silhouette(ctx);
        tipPositions.push(pixels.left);
        if(!marks){
          marks=sourceMarks(pixels);tail=pixels.left;head=Art.pose(id,8,0,true).target[0]*448;
          firstHead=ctx.getImageData(Math.floor(head)-10,110,20,48).data;
        }
        const {samples}=trackColumns(pixels,marks,head,tail,.60,1);
        for(const sample of samples)assert.equal(sample.y,0,id+' does not flap the dorsal edge up or down');
        tracked+=samples.length;
        assert.deepEqual(ctx.getImageData(Math.floor(head)-10,110,20,48).data,firstHead,id+' holds the jaw at the hook');
      }
      assert.ok(tracked>20,id+' visible identifiable tail markings');
      assert.ok(range(tipPositions)>=6,id+' lateral stroke is visible in the side projection');
    }
    w.matchMedia=()=>({matches:true});
    assert.deepEqual({...w.landingPose('aosame',250)},{swimFrame:0,landingLoad:0});
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('the line and tackle follow the displayed fish throughout its landing transition', () => {
  const app = boot(), w = app.window;
  const scene = w.document.querySelector('#fishScene'), sprite = w.document.querySelector('#battleFish');
  try {
    for (const [el, width, height] of [[scene,800,320],[sprite,160,80]]) {
      for (const [prop, value] of Object.entries({offsetWidth:width,offsetHeight:height,clientWidth:width,clientHeight:height})) {
        Object.defineProperty(el,prop,{value,configurable:true});
      }
    }
    w.eval("cast(fishingSpots[0]);beginFishing();clearInterval(timer);battle.cast=50;launchSurfaceCast();settleSurfaceCast();startFight();clearInterval(timer);finishHookReveal();surfaceCatch();");
    const movement = w.getComputedStyle(sprite).transition;
    assert.match(movement, /left/);
    assert.match(movement, /top/);
    assert.doesNotMatch(movement, /transform|\ball\b/, 'mirror the new landing drawing immediately at the end of a left turn');
    const style = w.getComputedStyle.bind(w);
    w.getComputedStyle = el => el === sprite ? {transform:'matrix(1,0,0,1,0,0)'} : style(el);
    w.DOMMatrix = class { constructor() {Object.assign(this,{a:1,b:0,c:0,d:1});} };
    scene.getBoundingClientRect = () => ({left:0,top:0,width:800,height:320});
    let lastX;
    for (const [left,top] of [[320,90],[200,50],[70,-24]]) {
      sprite.getBoundingClientRect = () => ({left,top,width:160,height:80});
      w.syncBattleFishLine();
      const anchor = w.battleMouthAndHook();
      assert.ok(w.document.querySelector('#linePath').getAttribute('d').endsWith(anchor.lineX+' '+anchor.lineY));
      assert.equal(parseFloat(w.document.querySelector('#fishTackleBack').style.left), anchor.rootX/10);
      if (lastX !== undefined) assert.ok(lastX - anchor.lineX > 100);
      lastX = anchor.lineX;
    }
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test('painted turn headings keep their width when control passes to the reflected swimming sprite', () => {
  const app = boot(), w = app.window;
  try {
    const sprite = w.document.querySelector('#battleFish');
    // Shio-kakure previously had a separate transition rule. Check both
    // its cascade and a fish that uses the shared battle styles.
    for (const id of ['kasago','shiokakure']) for (const state of ['', 'turning', 'gill-wash']) {
      sprite.className = 'battle-fish fish-' + id + ' ' + state;
      const style = w.getComputedStyle(sprite);
      assert.doesNotMatch(style.transition, /transform|\ball\b/, id + ' ' + state);
      assert.doesNotMatch(style.transitionProperty, /transform|\ball\b/, id + ' ' + state);
    }
  } finally { app.dispose(); }
});

test('the hook eye passes continuously across the jaw in both turn directions', () => {
  const app = boot(), w = app.window;
  try {
    w.eval('cast(fishingSpots[0]);beginFishing();clearInterval(timer);battle.f=fish.find(f=>f.id==="ishidai");startFight();clearInterval(timer);finishHookReveal()');
    const scene = w.document.querySelector('#fishScene'), sprite = w.document.querySelector('#battleFish');
    for (const [el, width, height] of [[scene,741,290],[sprite,150,75]]) {
      for (const [prop,value] of Object.entries({clientWidth:width,clientHeight:height,offsetWidth:width,offsetHeight:height})) {
        Object.defineProperty(el,prop,{value,configurable:true});
      }
    }
    sprite.dataset.spriteMode = 'turn';
    delete sprite.dataset.hookPoseFrame;
    for (const direction of [1,-1]) {
      let lastEye;
      for (let i = -4; i <= 4; i++) {
        sprite.dataset.spriteFrame = String(3 + direction * i / 16);
        w.syncBattleFishLine();
        const anchor = w.battleMouthAndHook();
        const eye = (anchor.lineX - anchor.rootX) * scene.clientWidth / 1000;
        if (lastEye !== undefined) assert.ok(Math.abs(eye - lastEye) < 1, 'eye moved less than one CSS pixel relative to the lip');
        lastEye = eye;
        assert.ok(w.document.querySelector('#linePath').getAttribute('d').endsWith(anchor.lineX+' '+anchor.lineY));
      }
    }
  } finally { app.dispose(); }
});
