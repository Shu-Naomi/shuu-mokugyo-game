const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const source = fs.readFileSync(path.join(__dirname,'../tools/templates/game-index.html'),'utf8');
const regions = require('../regional-nushi-252-142.js');
const tackle = require('../tackle-balance-252-98.js');
const ids = ["sam","liao","dancer","asual"];

// Evaluate the actual runtime rules without relying on layout or browser timers.
function load(){
  const s={mapRegion:"village", journey:{trial:null,wins:[],special:0},
    caught:{streamNushi:1,caveNushi:1,coastNushi:1}, baits:{worm:1},
    selectedBait:"worm",selectedHook:"large",ownedHooks:["large"],selectedRod:"bamboo",ownedRods:["bamboo"]};
  const battle={waterZone:'lake',spot:'lake-deep',method:'bait',hook:'large',bait:'worm'};
  const logs=[];
  function extract(name){
    const start=source.indexOf('      function '+name+'(');
    assert.notEqual(start,-1,name);
    const end=source.indexOf('\n      }',start);
    return source.slice(start,end+8);
  }
  const methods=['journeyTrialRule','normalizeJourneyTrial','journeyTrialScore','journeyTrialScores',
    'journeyTrialInfo','journeyStartTrial','journeyFinishTrial','journeyStarLake','journeyStarProblem',
    'pick','commitCastResources'];
  const get = new Function('s','b','ShuRegional','ShuTackle','log',`
    let battle=null;
    const fish=ShuRegional.fish.concat([{id:"nushi"}]);
    const fishingSpotById=id=>({id}),gameClockAt=()=>({period:s.period||"night"});
    const sceneGameMinutes=()=>0,rodCastProfile=()=>({max:72}),castDepthLimits=()=>[34,68];
    const ShuFishing={rodMethod:()=>"bait"},ShuWeather={forecast:()=>({id:"sunny"})};
    const $=()=>({}),render=()=>{},advanceGameTime=()=>{},applyCastTimeTheme=()=>{},save=()=>{};
    ${methods.map(extract).join('\n')}
    return {s,b,setup:()=>battle=b,stop:()=>battle=null,${methods.join(',')}};
  `);
  return {...get(s,battle,regions,tackle,l=>logs.push(l)),logs};
}
function round(a,size){
  Object.assign(a.b,{baitCommitted:false,trialCast:false});
  a.setup();
  assert.equal(a.commitCastResources(),true);
  assert.equal(a.b.trialCast,true);
  assert.equal(a.s.journey.trial.inFlight,true);
  const result=a.journeyFinishTrial(size?{hundredths:size}:null);
  assert.equal(a.journeyFinishTrial({hundredths:99999}),"");
  a.stop();
  return result;
}
test("four angler records, exact ties, losses, rematches and one reward per victory",()=>{
  const a=load(),j=a.s.journey;
  a.s.baits.worm=56;
  for(const [id,tie] of Object.entries({
    sam:[0,0,1800],liao:[2110,1800,0,2000],dancer:[0,200,4650,1350],asual:[0,0,5500]})){
    for(const delta of [-1,0,1,1]){
      assert.equal(a.journeyStartTrial(id),true);
      assert.equal(a.journeyStartTrial("sam"),false);
      for(const size of tie.slice(0,-1))round(a,size);
      const before=j.special;
      const line=round(a,tie.at(-1)+delta);
      assert.match(line, delta>0?/勝利/:delta===0?/引き分け/:/惜敗/);
      assert.equal(j.special,before+Number(delta>0));
      assert.equal(j.trial,null);
    }
  }
  assert.deepEqual(j.wins,ids);
  assert.equal(j.special,8);
});
test("practice and tournaments cannot spend a trial cast, interrupted throws count once",()=>{
  const a=load(),j=a.s.journey;
  a.s.tournament={id:"lakeFuna"};
  assert.equal(a.journeyStartTrial('sam'),false);
  a.s.tournament=null;
  assert.equal(a.journeyStartTrial('sam'),true);
  a.setup();a.b.practice=true;
  assert.equal(a.commitCastResources(),true);
  assert.equal(j.trial.inFlight,false);
  assert.equal(a.journeyFinishTrial({hundredths:7000}),"");
  a.b.practice=false;
  a.commitCastResources();a.commitCastResources();
  assert.equal(a.s.baits.worm,0);
  j.trial=a.normalizeJourneyTrial(JSON.parse(JSON.stringify(j.trial)));
  a.journeyFinishTrial();
  assert.deepEqual(j.trial.casts,[0]);
  assert.match(a.journeyTrialInfo('sam'),/1投終了/);
  for(const trial of [{id:'sam',casts:[NaN]},{id:'sam',casts:[2,3,4]},{id:'other',casts:[]}])assert.equal(a.normalizeJourneyTrial(trial),null);
});
test("star bait needs four rivals, three regional lords and the lake at night; spends once",()=>{
  const a=load(),j=a.s.journey;
  a.setup();j.special=2;
  j.wins=ids.slice(1);
  assert.ok(!a.journeyStarLake(a.b));
  j.wins=ids;
  for(const patch of [{practice:true},{mountainType:'underground'},{waterZone:'river'}])
    assert.ok(!a.journeyStarLake({...a.b,...patch}));
  a.s.period='day';assert.ok(!a.journeyStarLake(a.b));
  a.s.period='night';a.s.caught.caveNushi=0;assert.ok(!a.journeyStarLake(a.b));
  a.s.caught.caveNushi=1;assert.ok(a.journeyStarLake(a.b));
  a.s.selectedHook='medium';assert.match(a.journeyStarProblem(),/ハリ大/);
  a.s.selectedHook='large';assert.equal(a.journeyStarProblem(),'');
  a.b.starBond=true;a.b.bait='starBond';
  a.commitCastResources();a.commitCastResources();
  assert.equal(j.special,1);
  assert.equal(a.s.baits.worm,1);
  assert.equal(a.pick(90,'lake-deep').id,'starNushi');
});
test("ordinary secret bait keeps its original effect in legacy saves, including opt-in",()=>{
  const a=load();
  a.s.selectedBait="nushiSecret";
  assert.equal(a.pick(90,'lake-deep').id,'nushi');
  a.s.journey.legacy=true;
  assert.equal(a.pick(90,'lake-deep').id,'starNushi');
  a.s.journey=null;
  assert.equal(a.pick(90,'lake-deep').id,'starNushi');
});
