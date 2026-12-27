'use strict';
const { test }=require('node:test');
const assert=require('node:assert/strict');
const scripts=require('./fixtures/current-game-scripts.cjs');
const Story=scripts.load('lake-story');
scripts.load('lake-memory-art');
const {boot,seed,read,saveKey}=require('./game-harness.cjs');

function restored(source){
  const state=structuredClone(source);
  Story.normalize(state);
  return state;
}
const morning=()=>restored({
  ...seed(),caught:{starNushi:1},playerName:'みなと',
  lakeStory:{version:2,selected:'ending',introSeen:true,read:['ending','photo'],photoSeen:true,homeSeen:true},
});
const visible=s=>Story.chapters(s).some(p=>p.id==='referee');
const keys=['pier','judge','bite','pillow','floats','result'];

test('the invitation needs both a real catch and the last illustrated page, even with an old completed journal',()=>{
  for(const value of [0,-1,undefined,'invalid']){
    const s=morning();
    s.lakeStory.read.push('referee');s.lakeStory.refereeSeen=true;
    s.lakeStory.selected='referee';s.lakeStory.bookmark={id:'referee',key:'judge'};
    s.caught.starNushi=value;Story.normalize(s);
    assert.ok(!visible(s)&&!s.lakeStory.refereeSeen&&!s.lakeStory.bookmark);
    assert.ok(!s.lakeStory.read.includes('referee'));
    assert.equal(Story.markRead(s,'referee'),false);
    assert.equal(Story.frame(s,'referee',0),null);
    assert.equal(Story.remember(s,'referee',0),null);
  }
  const old=morning();
  delete old.lakeStory.homeSeen;
  old.lakeStory.refereeSeen=true;
  const state=restored(old);
  assert.ok(Story.completed(state));
  assert.equal(Story.nextStory(state),'ending');
  const n=Story.frame(state,'ending',0).total;
  for(let i=0;i<n;i++){
    const scene=Story.remember(state,'ending',i);
    assert.equal(visible(restored(state)),scene.last);
    if(scene.last)assert.equal(scene.key,'white');
  }
  assert.equal(Story.nextStory(restored(state)),'referee');
  assert.equal(Story.frame(state,'ending',0).total,n);
});

test('all six moments resume by key, without restarting the finale, paying out or playing the ending theme',()=>{
  let state=morning();
  const {lakeStory,...before}=structuredClone(state);
  assert.ok(Story.unfinished(state,'referee'));
  assert.ok(Story.markRead(state,'referee'));
  for(const [index,key] of keys.entries()){
    const frame=Story.remember(state,'referee',index);
    assert.equal(frame.key,key);
    assert.equal(frame.total,keys.length);
    assert.equal(frame.music,false);
    assert.equal(frame.includePhoto,false);
    state=restored(state);
    assert.equal(state.lakeStory.selected,'referee');
    assert.equal(!!state.lakeStory.refereeSeen,frame.last);
    assert.ok(Story.completed(state)&&state.lakeStory.homeSeen);
    if(!frame.last){
      assert.equal(Story.nextStory(state),'referee');
      assert.equal(Story.position(state,'referee'),index);
      assert.deepEqual(Story.frame(state,'referee',index),frame);
    }
  }
  const {lakeStory:after,...resources}=state;
  assert.deepEqual(resources,before);
  assert.deepEqual(after.read,[...lakeStory.read,'referee']);
  assert.equal(after.bookmark,undefined);
  assert.equal(Story.unfinished(state,'referee'),false);
  assert.notEqual(Story.nextStory(state),'referee');
  assert.match(Story.dialogue(state,'sam'),/同じ審判/);
  state.lakeStory.bookmark={id:'referee',key:'white',includePhoto:true};
  assert.equal(restored(state).lakeStory.bookmark,undefined);
});

test('the current dog, player and display names are resolved again when resuming or rereading',()=>{
  const state=morning();
  state.dogNames={shuu:'ころ',riku:'なぎ',grey:'みやび'};
  for(const [dog,name] of Object.entries(state.dogNames)){
    state.dog=dog;
    assert.ok(Story.frame(state,'referee',1).line.includes(name));
    assert.equal(Story.frame(state,'referee',2).speaker,'みなと');
    Story.remember(state,'referee',3);
    const s=restored(state);
    s.dogNames[dog]='空$&';
    assert.equal(Story.frame(s,'referee',Story.position(s,'referee')).speaker,'空$&');
    assert.equal(Story.frame(s,'referee',5).speaker,'みなとの手帳');
    assert.match(Story.frame(s,'referee',5).line,/優勝　空\$&。釣果、二名/);
    assert.equal(Story.frame(s,'referee',6),null);
  }
});

function plate(art,state,time=null){
  let pixels;
  const canvas={getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData:img=>{pixels=img.data;},
  })};
  assert.ok(globalThis.ShuLakeMemoryArt.paint(canvas,art,Object.freeze(state),time));
  assert.equal(canvas.width,320);assert.equal(canvas.height,180);
  assert.ok(pixels.every((v,i)=>i%4!==3||v===255),art);
  return Buffer.from(pixels.buffer);
}

function area(pixels,[x,y,w,h]){
  const rows=[];
  for(let j=y;j<y+h;j++)rows.push(pixels.subarray(4*(j*320+x),4*(j*320+x+w)));
  return Buffer.concat(rows);
}
function count(pixels,rect,match){
  const part=area(pixels,rect);
  let n=0;
  for(let i=0;i<part.length;i+=4)if(match(part[i],part[i+1],part[i+2]))n++;
  return n;
}
test('the three dogs at the cottage keep their own scarf or collar on the pier',()=>{
  const colors={
    riku:[[91,111,16,10],(r,g,b)=>g>84&&g>r*2&&Math.abs(g-b)<19],
    shuu:[[157,132,18,6],(r,g,b)=>b>85&&b>g*1.45&&g>r*2],
    grey:[[215,111,17,6],(r,g,b)=>b>77&&r>g*1.45&&b>g*1.45],
  };
  const home=plate('home',{});
  assert.ok(count(home,[159,139,10,6],(r,g,b)=>r>201&&g>120&&b<65)>10,'gold tag');
  assert.ok(count(home,[220,118,8,7],(r,g,b)=>b>133&&r-b<41)>9,'silver tag');
  for(const selected of Object.keys(colors)){
    const pier=plate('pier',{dog:selected});
    for(const [dog,[rect,color]] of Object.entries(colors)){
      assert.ok(count(home,rect,color)>25,dog);
      assert.equal(count(pier,[123,116,14,10],color)>10,dog===selected,selected+' / '+dog);
    }
    assert.equal(count(pier,[149,148,9,6],(r,g,b)=>r>230&&g>210&&b>190)>22,selected==='riku');
  }
});

test('the old photograph is Grandpa. The child, heads, ears, corks and water move independently of the page',()=>{
  const s=morning();
  assert.match(Story.frame(s,'photo',1).line,/魚印の緑の帽子。じいちゃん/);
  for(const [art,rect,fixed] of [
    ['nap',[94,32,58,80],[2,2,300,3]],['home',[145,93,42,34],[157,162,18,7]],
    ['pier',[149,43,50,45],[30,150,35,15]],['dive',[77,80,19,32],[102,21,16,5]],
    ['rise',[208,45,12,37],[110,16,13,7]],['pillow',[148,53,54,43],[108,139,20,9]],
    ['ledger',[107,103,17,23],[58,43,49,62]],['star',[106,99,68,59],[93,24,17,18]],
  ]){
    const a=plate(art,s,0),b=plate(art,s,1.5);
    assert.ok(area(a,fixed).equals(area(b,fixed)),art+' stationary contact');
    assert.ok(!area(a,rect).equals(area(b,rect)),art+' moving detail');
    assert.ok(a.equals(plate(art,s,0)),art+' deterministic replay');
  }
});

test('closing a page, leaving the tab or enabling reduced motion stops the journal clock',t=>{
  const art=globalThis.ShuLakeMemoryArt;
  const events=new EventTarget(),media=new EventTarget(),queue=new Map();
  let rendered=0,id=0;
  const canvas={isConnected:true,ownerDocument:events,getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData(){rendered++;},
  })};
  for(const [key,fn] of Object.entries({
    requestAnimationFrame:cb=>{queue.set(++id,cb);return id;},
    cancelAnimationFrame:key=>queue.delete(key),
    matchMedia:()=>media,
  })){
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
    globalThis[key]=fn;
  }
  function tick(ms){
    assert.equal(queue.size,1);
    const [key,callback]=queue.entries().next().value;
    queue.delete(key);callback(ms);
  }
  assert.ok(art.play(canvas,'home'));
  tick(10);tick(90);assert.equal(rendered,2);
  events.hidden=true;events.dispatchEvent(new Event('visibilitychange'));assert.equal(queue.size,0);
  events.hidden=false;events.dispatchEvent(new Event('visibilitychange'));tick(500);assert.equal(rendered,2);
  media.matches=true;media.dispatchEvent(new Event('change'));assert.equal(queue.size,0);
  assert.equal(rendered,3);
  art.play(canvas,'pier');assert.equal(rendered,4);assert.equal(queue.size,0);
  media.matches=false;media.dispatchEvent(new Event('change'));tick(600);
  art.play(canvas,'pillow');tick(700);
  art.stop(canvas);media.dispatchEvent(new Event('change'));assert.equal(queue.size,0);
});

test('the five pixel illustrations cover the full page and follow both outfits and all three dogs',()=>{
  const state=morning();
  const plates=Array.from(new Set(keys.map((_,i)=>Story.frame(state,'referee',i).art)));
  assert.deepEqual(plates,['pier','dive','pillow','rise','ledger']);
  const pictures=new Map();
  for(const art of plates){
    const variants=new Set();
    for(const dog of ['shuu','riku','grey'])for(const avatar of ['girl','boy']){
      const bits=plate(art,{dog,avatar}).toString('base64');
      variants.add(bits);
      if(!pictures.has(art))pictures.set(art,bits);
    }
    assert.equal(variants.size,['pier','pillow','ledger'].includes(art)?6:1,art);
  }
  assert.equal(new Set(pictures.values()).size,5);
});

test('the ending returns to its own page, then the player can open, leave and finish the optional story from Sam',t=>{
  const state=morning();
  delete state.lakeStory.homeSeen;
  state.dogNames={shuu:'<b>まる</b>'};
  const app=boot(state),w=app.window;
  t.after(()=>{app.dispose();assert.deepEqual(app.errors,[]);});
  const q=selector=>w.document.querySelector(selector),click=id=>q('#'+id).click();
  const resources=()=>read(w,'[s.caught,s.money,s.hp,s.gameMinutes,s.baits,s.fishCatchRecords,s.dogAffinity,s.petLife,s.journey]');
  const before=resources();
  let plays=0;
  w.renderSamShop();w.open('store');click('samStoryOffer');
  assert.equal(read(w,'lakeMemory.key'),'night');
  assert.equal(q('[data-story-page="referee"]'),null);
  for(let i=1;i<12;i++)click('memoryNext');
  assert.equal(read(w,'lakeMemory.key'),'white');
  assert.equal(q('#memoryNext').textContent,'手帳に戻る');
  click('memoryNext');
  assert.equal(q('#lakeStoryPageTitle').textContent,'星の帰る場所');
  assert.equal(read(w,'lakeMemory'),null);
  assert.equal(read(w,'!!s.lakeStory.refereeSeen'),false);
  w.ShuLakeMemoryMusic.play=()=>{plays++;return true;};
  w.eval('s.soundEnabled=true;gameAudio.unlocked=true');
  q('#lakeStoryPage [data-story-page="referee"]').click();
  assert.equal(q('#lakeStoryPageTitle').textContent,'桟橋の審判');
  assert.equal(q('#memoryPrev').disabled,true);
  assert.equal(q('#memoryTrack').hidden,true);
  click('memoryNext');click('memoryNext');click('memoryNext');
  assert.equal(q('#memorySpeaker').textContent,'<b>まる</b>');
  assert.equal(q('#memorySpeaker b'),null);
  assert.equal(q('#lakeStoryPage').dataset.scene,'pillow');
  click('memoryIndex');
  assert.doesNotMatch(q('#lakeStoryPage').textContent,/優勝の額|釣果、二名/);
  w.backAction();
  assert.ok(q('#store.open'));
  assert.equal(JSON.parse(w.localStorage.getItem(saveKey)).lakeStory.bookmark.key,'pillow');
  click('samStoryOffer');
  assert.equal(read(w,'lakeMemory.key'),'pillow');
  for(const [key,expected] of [['ArrowLeft','bite'],['ArrowRight','pillow'],['z','floats'],['ArrowRight','result']]){
    q('#memoryNext').dispatchEvent(new w.KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
    assert.equal(read(w,'lakeMemory.key'),expected);
  }
  assert.equal(q('#lakeStoryPage').dataset.scene,'ledger');
  click('memoryNext');
  assert.match(q('#lakeStoryPage').textContent,/優勝の額/);
  assert.ok(!q('#lakeStoryPage p b'),'pet names are text, not markup');
  assert.equal(JSON.parse(w.localStorage.getItem(saveKey)).lakeStory.refereeSeen,true);
  q('#lakeStoryPage .memory-replay').click();
  assert.equal(read(w,'lakeMemory.key'),'pier');
  click('lakeStoryClose');assert.ok(q('#store.open'));
  assert.equal(plays,0);
  assert.deepEqual(resources(),before);
});
