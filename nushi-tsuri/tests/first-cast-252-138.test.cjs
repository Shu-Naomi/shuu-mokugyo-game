const {test}=require('node:test');
const assert=require('node:assert/strict');
const {boot,seed,read}=require('./game-harness.cjs');
const enter=require('./title-test-flow.cjs');
const slots=require('../save-slots.js');
const guide=require('../village-guide.js');
const click=(w,q)=>w.document.querySelector(q).click();
const landFuna=w=>w.eval('battle.f=fish.find(f=>f.id==="funa");battle.phase="fight";caught()');

for (const saved of [false,true]) test('title lesson: cancel, complete and enter '+(saved?'saved':'new')+' adventure without carrying progress',()=>{
  const initial=saved?{...seed(),money:707,practiceTutorialComplete:true,fightMode:'nushi'}:null;
  const a=boot(initial,undefined,{start:false,storage:{[slots.keys[2]]:{...seed(),money:999}}});
  const w=a.window;
  try {
    const before=read(w,'s'), storage=JSON.stringify(w.localStorage);
    for(const stage of ['prep','cast','caught']){
      click(w,'#titlePractice');
      assert.ok(read(w,'battle.practice && battle.tutorial && !gameStarted'));
      if(stage==='prep'){
        click(w,'#wait');
        assert.ok(w.document.querySelector('#tackle.open #castFightOptions'));
        assert.equal(read(w,'battle.phase'),'prep');
        click(w,'#tackle [data-close]');
        assert.ok(!w.document.querySelector('#tackle.open'));
      }else w.beginFishing();
      if(stage==='caught')landFuna(w);
      assert.equal(w.save(),false);
      click(w,stage==='caught'?'#catchClose':'#lessonExit');
      assert.ok(w.document.querySelector('#title.active'));
      assert.equal(read(w,'battle'),null);
      assert.deepEqual(read(w,'s'),before);
      assert.equal(JSON.stringify(w.localStorage),storage);
    }
    enter(w);
    if(!saved)click(w,'#lakeIntroSkip');
    assert.equal(read(w,'s.practiceTutorialComplete'),saved);
    if(saved)assert.equal(read(w,'s.money'),707);
    const worms=read(w,'s.baits.worm');
    w.renderSamShop();w.open('store');
    assert.equal(w.document.querySelector('#samLesson').hidden,saved);
    if(!saved){
      click(w,'#samLesson');landFuna(w);
      assert.equal(read(w,'s.baits.worm'),worms+3);
    }
    assert.deepEqual(a.errors,[]);
  } finally {a.dispose();}
});
test('quest note opens the target and returns to the board without accepting a reward',()=>{
  const a=boot(),w=a.window;
  try {
    w.openQuestBoard();
    const link=w.document.querySelector('[data-quest-fish]');
    const before=read(w,'s.money');
    link.click();
    assert.equal(w.document.querySelector('#lakeStory.open #lakeResearchFish').value,link.dataset.questFish);
    assert.ok(w.document.querySelector('#lakeResearchTitle').textContent.includes(read(w,'fish.find(f=>f.id==="'+link.dataset.questFish+'").name')));
    click(w,'#lakeStoryClose');
    assert.ok(w.document.querySelector('#questBoard.open'));
    assert.equal(read(w,'s.money'),before);
    assert.deepEqual(a.errors,[]);
  } finally {a.dispose();}
});
test('new species opens in its profile even after searching, empty bait is disabled',()=>{
  const a=boot({...seed(),baits:{worm:3}}),w=a.window;
  try{
    w.open('record');
    w.document.querySelector('#fishdexSearch').value='missing';
    w.close();
    w.eval('cast(fishingSpots[0]);wait()');
    const empty=w.document.querySelector('#baitOptions button:disabled');
    assert.ok(empty);empty.click();assert.equal(read(w,'s.selectedBait'),'worm');
    w.eval('close();beginFishing();pick=()=>fish.find(row=>row.id==="mahaze");battle.cast=72;launchSurfaceCast();settleSurfaceCast();clearInterval(timer);caught()');
    assert.match(w.document.querySelector('#catchDetail').textContent,/自動売却.*アスアル/);
    click(w,'#catchClose');click(w,'#cancelCastPreparation');
    w.open('record');
    assert.equal(w.document.querySelector('.fishdex-name').textContent,'マハゼ');
    assert.deepEqual(a.errors,[]);
  }finally{a.dispose();}
});
test('fight hint respects tension, feed cooldown, classic mode and opt-out',()=>{
  const a=boot(),w=a.window;
  try{
    const hint=w.document.querySelector('#fightHint');
    const cue=src=>{w.eval(src+';updateFightHint()');return hint.hidden?'':hint.textContent;};
    assert.match(cue('battle={phase:"fight",fightMode:"gauge",calm:true,ten:10}'),/巻く/);
    assert.match(cue('battle.ten=70'),/離す/);
    assert.match(cue('battle.ten=86'),/送る/);
    assert.match(cue('battle.lineFeedAt=Date.now()'),/離す/);
    assert.equal(cue('lakeEffects.fightHint=0'),'');
    assert.equal(cue('lakeEffects.fightHint=2;battle.fightMode="nushi"'),'');
    w.eval('battle=null');
  }finally{a.dispose();}
});
test('petting a dog shows the actual gain, remaining uses and three-dog progress',()=>{
  const a=boot({...seed(),lakeStory:{version:2,introVersion:2,introSeen:true},villageGuide:{...guide.create(),home:true,notebook:true}}),w=a.window;
  try{
    w.eval('playerHomeState.area="interior";openDogCare("grey")');
    const before=read(w,'s.dogAffinity.grey');
    click(w,'#dogCarePet');
    assert.equal(read(w,'s.dogAffinity.grey')-before,4);
    assert.match(w.document.querySelector('#dogCarePet').textContent,/＋4.*あと2回/);
    assert.match(w.document.querySelector('[data-dog-care-id="grey"]').textContent,/✓/);
    assert.match(w.document.querySelector('#dogCareCatchBest').textContent,/1 \/ 3/);
    assert.deepEqual(a.errors,[]);
  }finally{a.dispose();}
});

test('care preview and lesson report respect both caps without previewing a real reward',()=>{
  const a=boot(),w=a.window;
  try{
    w.eval('playerHomeState.area="interior";s.dogAffinity.grey=ShuPetLife.DOG_MAX-1;s.dogTricks.grey=ShuPetLife.TRICK_MAX-2;openDogCare("grey")');
    for(const [id,gain] of [['dogCarePet',1],['dogCareTrain',2]])
      assert.ok(w.document.getElementById(id).textContent.includes('＋'+gain));
    assert.equal(read(w,'s.dogAffinity.grey'),read(w,'ShuPetLife.DOG_MAX-1'));
    click(w,'#dogCareTrain');
    assert.match(w.document.querySelector('#dogCareMessage').textContent,/芸＋2・なつき度＋1/);
    assert.equal(read(w,'s.dogAffinity.grey'),read(w,'ShuPetLife.DOG_MAX'));
    assert.equal(read(w,'s.dogTricks.grey'),read(w,'ShuPetLife.TRICK_MAX'));
    assert.deepEqual(a.errors,[]);
  }finally{a.dispose();}
});
