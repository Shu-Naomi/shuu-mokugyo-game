// Run from the game root: node tools/rod-fight-simulation.cjs [species] [samples]
// Each policy faces the same seeds. These are synthetic inputs, NOT player
// statistics. Time runs from the end of hooking to landing (no result screen).
'use strict';
const scripts=require('../tests/fixtures/current-game-scripts.cjs');
const fishing=scripts.load('fishing-duel'),regional=scripts.load('regional-nushi');
const species=scripts.load('rod-species'),duel=scripts.load('rod-duel');
const profiles={
  early:'240ms guard, no B or attack',
  timing:'600ms guard, no B or attack',
  mixed:'variable timing, misses and greedy triples',
  careful:'mostly gold, heed the two-hit limit',
  perfect:'all gold and safe combos'
};

function trial(id,seed,policy){
  const rank=duel.rankOf(id);
  let state=seed;
  // A separate stream models input timing and mistakes. It cannot inspect
  // future fish actions or consume the game’s own random draws.
  function random(){
    state=(Math.imul(state,1103515245)+12345)>>>0;
    return state/4294967296;
  }
  const gear=rank>=4?{strength:4.8,power:38,control:1.95}:
    rank>=2?{strength:2.8,power:28,control:1.65}:{strength:1,power:16,control:1};
  const b={f:{id},equipment:gear,startMeters:rank===1?18:rank<4?22:29,
    x:88,y:59,mood:{},ten:18,offshoreType:rank>3?'east':null,waterZone:rank>3?'sea':'lake'};
  const d=duel.begin(b,{species:species.get(id),strength:fishing.fishStrength[id],
    minimum:fishing.minStrength[id],legend:regional.legendary(id),hookMs:600,seed});
  const mixed=policy==='mixed',careful=policy==='careful';
  let blockAt=0,last=-5,limit=0;
  for(let t=0;t<1900;t++){
    if(d.phase==='fake'&&!d.elapsed&&mixed&&random()<.5)duel.counter(b,d.dir);
    b.reeling=!!((d.phase==='open'||d.phase==='calm'||d.answer==='turn')&&!d.finale);
    if(d.phase==='tell'&&!d.answer){
      if(d.elapsed===d.leadTicks){
        if(mixed)blockAt=Math.round(4+4*random());
        else if(policy==='early')blockAt=2;
        else if(policy==='timing')blockAt=5;
        else if(careful&&random()<.24)blockAt=3;
        else blockAt=Math.round(d.justStart*d.duration);
        if(mixed||policy==='early'||policy==='timing'||blockAt===3)blockAt+=d.leadTicks;
        if((mixed&&random()<.105)||(careful&&random()<.035))blockAt=Infinity;
      }
      if(d.elapsed===blockAt){
        duel.counter(b,d.dir);
        limit=mixed?(random()>.18?3:0):d.windowKind==='risk'?2:3;
      }
    }
    if(d.phase==='finish'&&d.elapsed===4)duel.flick(b,'up');
    else if((mixed||careful||policy==='perfect')&&d.answer==='turn'&&d.hits<limit&&
      duel.canFlick(b)&&d.tick-last>=3){
      b.reeling=false;duel.flick(b,'right');last=d.tick;
    }
    if((careful||mixed)&&d.phase==='open'&&b.ten>65){duel.counter(b,'feed');b.reeling=false;}
    const result=duel.step(b);
    if(result==='land'||result==='break')return {result,seconds:d.tick*.12};
  }
  return {result:'timeout'};
}

const id=process.argv[2]||'kurouzu',samples=Number(process.argv[3]||1000);
if(!Object.hasOwn(fishing.fishStrength,id)||!Number.isSafeInteger(samples)||samples<1){
  throw new Error('Specify a known fish ID and a positive integer number of trials.');
}
for(const [policy,description] of Object.entries(profiles)){
  let wins=0,seconds=0,timeouts=0;
  for(let i=0;i<samples;i++){
    const run=trial(id,Math.imul(i+1,2654435761)>>>0,policy);
    if(run.result==='land'){wins++;seconds+=run.seconds;}
    if(run.result==='timeout')timeouts++;
  }
  console.log(JSON.stringify({id,policy,description,samples,wins,timeouts,
    meanWinSeconds:wins?+(seconds/wins).toFixed(1):null}));
}
