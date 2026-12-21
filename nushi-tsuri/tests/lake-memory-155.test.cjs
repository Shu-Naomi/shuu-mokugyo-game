'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Story=require('./fixtures/current-game-scripts.cjs').load('lake-story');

const waters=['streamNushi','coastNushi','caveNushi'];
const allThree=Object.fromEntries(waters.map(id=>[id,1]));
function adventure(caught={},extra={}){
  const s={caught:{...caught},...extra};
  Story.normalize(s);
  return s;
}
const reload=s=>adventure({},JSON.parse(JSON.stringify(s)));
const available=s=>Story.chapters(s).map(p=>p.id);
function scenes(s,id){
  const first=Story.frame(s,id,0);
  assert.ok(first,id+' should be playable');
  const rows=Array.from({length:first.total},(_,i)=>Story.frame(s,id,i));
  assert.equal(new Set(rows.map(row=>row.key)).size,rows.length);
  for(const [index,row] of rows.entries()){
    assert.equal(row.index,index);
    assert.equal(row.last,index===rows.length-1);
  }
  return rows;
}

test('each of the six routes reveals only its own clues until all three catches are recorded',()=>{
  for(const first of waters)for(const second of waters.filter(f=>f!==first)){
    const order=[first,second,waters.find(f=>f!==first&&f!==second)];
    let s=adventure();
    for(const [i,fish] of order.entries()){
      s.caught[fish]=1;
      s=reload(s);
      const pages=available(s);
      for(const [j,id] of order.entries())
        assert.equal(pages.includes(Story.catchChapter(id)),j<=i,order+' at '+fish);
      assert.equal(pages.includes('confluence'),i===2);
      assert.equal(pages.includes('photo'),i===2);
      assert.ok(!pages.includes('ending'));
      assert.equal(Story.frame(s,'ending',0),null);
    }
    assert.equal(Story.nextStory(s),'confluence');
    Story.markRead(s,'confluence');
    assert.equal(Story.nextStory(reload(s)),'photo');
  }
});

test('locations, practice completion and stale read flags cannot grant a photograph or finale',()=>{
  const s=adventure({starNushi:0,caveNushi:-2,streamNushi:'invalid'},{
    practiceTutorialComplete:true,fishCatchRecords:{starNushi:{last:{spotId:'lake-deep'}}},
    lakeStory:{selected:'ending',read:['photo','ending','confluence','current-memory'],
      photoSeen:true,homeSeen:true,bookmark:{id:'ending',key:'answer',includePhoto:true}}
  });
  for(const region of ['stream','coast','cave','offshore'])Story.visit(s,region);
  assert.deepEqual(available(s).sort(),['arrival','cave','coast','stream']);
  assert.deepEqual(s.lakeStory.read,[]);
  assert.equal(Story.nextStory(s),'arrival');
  assert.equal(Story.completed(s),false);
  assert.ok(!s.lakeStory.photoSeen&&!s.lakeStory.homeSeen&&!s.lakeStory.bookmark);
  const before=JSON.stringify(s);
  for(const id of ['photo','ending']){
    assert.equal(Story.frame(s,id,0),null);
    assert.equal(Story.remember(s,id,0),null);
    assert.equal(Story.markRead(s,id),false);
  }
  assert.equal(JSON.stringify(s),before);
});

test('an older completed journal keeps its achievement and can still see both new scenes',()=>{
  const old={caught:{starNushi:1},money:800,baits:{worm:7},gameMinutes:1220,
    lakeStory:{version:2,introSeen:true,visited:{coast:true},read:['arrival','ending'],selected:'ending'}};
  const s=reload(old);
  assert.ok(Story.completed(s)&&s.lakeStory.introSeen&&s.lakeStory.visited.coast);
  assert.equal(s.lakeStory.selected,'ending');
  assert.deepEqual(s.lakeStory.read,old.lakeStory.read);
  assert.equal(Story.nextStory(s),'ending');
  const rows=scenes(s,'ending');
  assert.ok(rows.some(r=>r.key==='zero')&&rows.some(r=>r.key==='answer'));
  assert.deepEqual(reload(s),s);
  for(const row of rows)Story.remember(s,'ending',row.index);
  assert.ok(reload(s).lakeStory.homeSeen);
  const {lakeStory,...rest}=s;
  assert.deepEqual(rest,{caught:old.caught,money:800,baits:{worm:7},gameMinutes:1220});
});

test('reading the photograph first skips its automatic reprise but leaves it available for replay',()=>{
  let s=adventure(allThree);
  Story.markRead(s,'confluence');
  const photo=scenes(s,'photo');
  assert.match(photo.find(row=>row.key==='zero').line,/釣果、ゼロ/);
  assert.match(photo.find(row=>row.key==='today').line,/あの子が遊びに来ている/);
  assert.equal(Story.remember(s,'photo',-1),null);
  assert.equal(Story.remember(s,'photo',photo.length),null);
  for(const row of photo){
    Story.remember(s,'photo',row.index);
    s=reload(s);
    assert.equal(!!s.lakeStory.photoSeen,row.last);
    if(!row.last){
      assert.equal(Story.nextStory(s),'photo');
      assert.equal(Story.position(s,'photo'),row.index);
    }
  }
  assert.equal(s.lakeStory.bookmark,undefined);
  s.caught.starNushi=1;
  assert.equal(Story.nextStory(s),'ending');
  assert.equal(Story.frame(s,'ending',0).key,'night');
  assert.deepEqual(scenes(s,'photo'),photo);
});

test('a deferred photograph stays in the finale across saves, even just after the pencil page',()=>{
  let s=adventure({...allThree,starNushi:1});
  const rows=scenes(s,'ending');
  assert.equal(rows[0].key,'drawer');
  assert.equal(rows.findIndex(r=>r.key==='night'),scenes(s,'photo').length);
  const answer=rows.find(r=>r.key==='answer');
  assert.match(answer.line,/ここが、私の家/);
  for(const row of rows){
    assert.equal(row.music,row.index>=answer.index);
    assert.deepEqual(Story.remember(s,'ending',row.index),row);
    s=reload(s);
    if(!row.last){
      assert.equal(Story.nextStory(s),'ending');
      const index=Story.position(s,'ending');
      assert.deepEqual(Story.frame(s,'ending',index),row);
      assert.ok(!s.lakeStory.homeSeen);
    }
  }
  assert.ok(s.lakeStory.photoSeen&&s.lakeStory.homeSeen);
  assert.equal(s.lakeStory.bookmark,undefined);
  assert.equal(s.lakeStory.read.filter(id=>id==='photo').length,1);
  assert.equal(Story.frame(s,'ending',0).key,'night');
  s.lakeStory.bookmark={id:'ending',key:'removed-scene'};
  assert.equal(reload(s).lakeStory.bookmark,undefined);
});

test('the current player, chosen companion and all three pets have their own names on replay',()=>{
  const names={shuu:'小麦',riku:'風太',grey:'夜空'};
  for(const dog of Object.keys(names)){
    const s=adventure({starNushi:1},{playerName:'みなと',dog,dogNames:names});
    const rows=scenes(s,'ending'),get=key=>rows.find(r=>r.key===key);
    assert.equal(get('found').speaker,'みなと');
    assert.equal(get('paw').speaker,names[dog]);
    for(const name of Object.values(names))assert.ok(get('box').line.includes(name));
    Story.remember(s,'ending',get('paw').index);
    s.dogNames={...names,[dog]:'そら'};
    assert.equal(Story.frame(reload(s),'ending',Story.position(s,'ending')).speaker,'そら');
  }
});

test('ordinary catches and each optional legend have separate stories and never count as the final catch',()=>{
  const side={nushi:'lake-memory',hoshikagami:'mirror-memory',shiokakure:'coral-memory',kurouzu:'current-memory'};
  const s=adventure({funa:1});
  assert.ok(available(s).includes('rivals'));
  assert.equal(Story.catchChapter('funa'),null);
  assert.equal(Story.catchChapter('constructor'),null);
  for(const [fish,id] of Object.entries(side)){
    assert.equal(Story.catchChapter(fish),id);
    assert.equal(Story.markRead(s,id),false);
    s.caught[fish]=1;
    assert.ok(Story.markRead(s,id));
    assert.ok(!Story.markRead(s,id));
    assert.ok(reload(s).lakeStory.read.includes(id));
  }
  assert.ok(!available(s).includes('confluence'));
  assert.equal(Story.frame(s,'photo',0),null);
  assert.equal(Story.frame(s,'ending',0),null);
  assert.equal(Story.completed(s),false);
});

test('Dan remembers the first timed race independently of the lake finale',()=>{
  const s=adventure({funa:1},{villageFishGames:{raceBests:[]}});
  assert.ok(!available(s).includes('mill-memory'));
  s.villageFishGames.raceBests.push({species:'funa',timeCs:1425,course:'short',uid:'funa1'});
  assert.ok(available(reload(s)).includes('mill-memory'));
  assert.ok(!available(s).includes('ending'));
});

const {boot,seed,read,saveKey}=require('./game-harness.cjs');
const resources=w=>read(w,'[s.caught,s.hp,s.money,s.gameMinutes,s.baits,s.ownedRods,s.fishCatchRecords,s.dogAffinity]');
function reader(t,state){
  const app=boot({...seed(),...state}),w=app.window;
  t.after(()=>{app.dispose();assert.deepEqual(app.errors,[]);});
  const q=id=>w.document.getElementById(id),click=id=>q(id).click();
  return {w,q,click,step:()=>read(w,'lakeMemory?.key||null')};
}

test('read the drawer in the journal, save mid-page, resume and reach the lake hint',t=>{
  const {w,q,click,step}=reader(t,{caught:allThree});
  const before=resources(w);
  w.openLakeStory();
  assert.equal(q('lakeStoryPageTitle').textContent,'三つの水音');
  q('lakeStoryPage').querySelector('footer button:last-child').click();
  assert.equal(step(),'drawer');
  assert.equal(q('memoryArt').width,320);
  click('memoryNext');click('memoryNext');click('memoryNext');
  assert.equal(step(),'zero');
  assert.match(q('memoryLine').textContent,/釣果、ゼロ/);
  w.backAction();
  assert.equal(step(),null);
  assert.deepEqual(resources(w),before);
  const restored=reader(t,JSON.parse(w.localStorage.getItem(saveKey)));
  restored.w.openLakeStory();
  assert.equal(restored.step(),'zero');
  for(let i=0;i<4;i++)restored.click('memoryNext');
  assert.equal(restored.step(),null);
  assert.match(restored.q('lakeStoryPage').textContent,/沖の深場/);
  assert.equal(restored.q('lakeStoryIndex').hidden,false);
  assert.equal(restored.w.document.querySelector('[data-story-page="ending"]'),null);
  assert.deepEqual(resources(restored.w),before);
});

test('a late reader can go back through all 19 frames, replay the finale, mute and return to Sam',t=>{
  const {w,click,step,q}=reader(t,{caught:{...allThree,starNushi:1},soundEnabled:true,
    lakeStory:{version:2,introSeen:true,read:['ending'],selected:'ending'}});
  const before=resources(w);
  w.renderSamShop();w.open('store');click('samStoryOffer');
  assert.equal(step(),'drawer');
  const seen=[];
  let starts=0,stops=0;
  w.ShuLakeMemoryMusic.play=()=>{starts++;return true;};
  w.ShuLakeMemoryMusic.suspend=()=>{stops++;};
  w.eval('gameAudio.unlocked=true');
  for(let i=0;i<19;i++){
    if(i)click('memoryNext');
    seen.push(step());
    if(step()==='box')assert.equal(starts,0);
    if(step()==='answer'){
      assert.match(q('memoryLine').textContent,/ここが、私の家/);
      w.syncSceneSound();w.syncSceneSound();
      assert.equal(starts,1);
    }
  }
  assert.equal(new Set(seen).size,19);
  assert.equal(step(),'white');
  assert.equal(read(w,'s.lakeStory.homeSeen'),true);
  assert.equal(starts,1);
  w.setSoundEnabled(false);
  assert.equal(stops,1);
  for(let i=17;i>=0;i--){
    click('memoryPrev');assert.equal(step(),seen[i]);
  }
  for(let i=0;i<19;i++)click('memoryNext');
  assert.equal(step(),null);
  q('lakeStoryPage').querySelector('.memory-replay').click();
  assert.equal(step(),'night');
  click('memoryIndex');click('lakeStoryResearch');
  assert.equal(q('lakeResearchPanel').hidden,false);
  w.backAction();
  assert.ok(q('store').classList.contains('open'));
  assert.equal(starts,1);
  assert.deepEqual(resources(w),before);
});

test('the first ordinary catch opens Sam’s anecdote once, then returns to fishing',t=>{
  const {w,q,click}=reader(t,{caught:{}});
  w.eval('cast();beginFishing();battle.f=fish.find(f=>f.id==="funa");caught()');
  assert.equal(q('catchStoryButton').hidden,false);
  const before=resources(w);
  click('catchStoryButton');
  assert.match(q('lakeStoryPage').textContent,/審判/);
  click('lakeStoryClose');
  assert.equal(read(w,'battle.phase'),'prep');
  assert.deepEqual(resources(w),before);
  w.eval('beginFishing();battle.f=fish.find(f=>f.id==="funa");caught()');
  assert.equal(q('catchStoryButton').hidden,true);
});

test('stopping before the discovery keeps it out of the summary, and a finished book does not force a replay',t=>{
  const {w,q,click,step}=reader(t,{caught:allThree});
  w.openLakeStory('photo');
  assert.equal(step(),'drawer');
  click('memoryIndex');
  assert.doesNotMatch(q('lakeStoryPage').textContent,/あの子が遊びに来ている/);
  q('lakeStoryPage').querySelector('.memory-replay').click();
  for(let i=0;i<6;i++)click('memoryNext');
  assert.equal(step(),'pencil');
  w.backAction();
  w.openLakeStory('photo');
  assert.equal(step(),null);
  assert.match(q('lakeStoryPage').textContent,/あの子が遊びに来ている/);
  q('lakeStoryPage').querySelector('.memory-replay').click();
  assert.equal(step(),'drawer');
  w.backAction();
});
