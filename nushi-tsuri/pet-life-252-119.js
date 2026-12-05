/* Persistent pet specimens. Growth uses game days and integer 0.01 cm units. */
(function(root,factory){const api=factory(typeof module==="object"&&module.exports?require('./aquarium-mutations-252-119.js'):root.ShuAquariumMutations,typeof module==="object"&&module.exports?require('./pet-notebook.js'):root.ShuPetNotebook,typeof module==="object"&&module.exports?require('./player-options.js'):root.ShuPlayerOptions);if(typeof module==="object"&&module.exports)module.exports=api;else root.ShuPetLife=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(M,N,O){
  "use strict";
  const DOG_MAX=2000,TRICK_MAX=1000,CAPACITY=6,TANK_CAPACITY=5,BREED_DAYS=3,BOARDING_CAPACITY=2,MAX_FISH_ID=1e9;
  const TRICKS=["お手","おかわり","チンチン","伏せ","ハイタッチ"];
  const xpForLevel=level=>3*(level-1)**2;
  const fishLevel=xp=>Math.min(20,1+Math.floor(Math.sqrt(int(xp,0,1083)/3)));
  const hatchDays=id=>["yamame","nijimasu"].includes(id)?4:["koi","funa","moroko"].includes(id)?2:3;
  const TANK_PRICES=Object.freeze([0,400,900,1500,2400,3600]);
  const num=(v,fallback=0)=>Number.isFinite(Number(v))?Number(v):fallback;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,num(v,lo)));
  const int=(v,lo=0,hi=1e9)=>Math.floor(clamp(v,lo,hi));
  const record=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
  const RACE_TREATS=Object.freeze({
    launch:Object.freeze({name:"飛び出し粒",step:-1,effect:"序盤のスパートが得意になる"}),
    finish:Object.freeze({name:"ねばり粒",step:1,effect:"終盤のスパートが得意になる"}),
  });
  const RACE_TREAT_PRICE=60,RACE_TREAT_PACK=3,RACE_TREAT_MAX=99999;
  const trainingLevel=f=>int(num(f?.raceTraining,0),-2,2);
  const raceTrainingLabel=f=>["先行寄り・強","先行寄り・弱","バランス型","追い込み寄り・弱","追い込み寄り・強"][trainingLevel(f)+2];
  function raceTreatStock(raw){
    return {launch:int(raw?.launch,0,RACE_TREAT_MAX),finish:int(raw?.finish,0,RACE_TREAT_MAX),sampled:raw?.sampled===true};
  }
  const courses=[
    {id:"beginner",name:"初級",fee:100,prize:250,rivals:[42,29,18]},
    {id:"intermediate",name:"中級",fee:300,prize:700,rivals:[66,57,45]},
    {id:"advanced",name:"上級",fee:800,prize:1600,rivals:[88,79,70]},
  ];
  const kinds={bond:"なつき度コンテスト",tricks:"芸コンテスト",fish:"魚の品評会"};
  const sexOf=f=>f.sex==="male"?"male":f.sex==="female"?"female":Number(f.uid.slice(4))%2?"male":"female";
  const starInterval=generation=>Math.max(3,6-Math.min(3,int(generation,0,20)));
  const starLevel=f=>Math.min(5,1+Math.floor(int(f.careDays,0)/starInterval(f.generation)));
  // Larger species gain more length per cared-for day; lengths are 0.01 cm units.
  const dailyGrowth=spec=>Math.min(500,Math.max(100,Math.ceil(int(spec?.max)/5000)*100));
  const LEGEND_CAPACITY=8;
  const LEGEND_TANKS=Object.freeze([{id:6,key:"fresh",water:"淡水",name:"淡水ぬし総合水槽"},{id:7,key:"salt",water:"海水",name:"海水ぬし総合水槽"}]);
  const SHARK_TANK=8,SHARK_TANK_PRICE=18000;
  // A legacy collection could fill all six ordinary tanks with sharks and eggs.
  const SHARK_CAPACITY=CAPACITY*TANK_CAPACITY;
  const SHARK_SUPPLIES=Object.freeze({
    food:Object.freeze({name:"サメ用切り身フード",price:300,amount:10}),
    toy:Object.freeze({name:"サメ型トイ",price:180,amount:1}),
  });
  const isShark=M.isShark;
  const isLegend=spec=>!!spec&&(spec.id==="nushi"||spec.legendary===true);
  const legendTank=spec=>spec.waterLabel==="海水"?7:6;
  const tankLabel=tank=>tank===SHARK_TANK?"サメ専用水槽":LEGEND_TANKS.find(t=>t.id===tank)?.name||`水槽${tank+1}`;
  const tankCapacity=tank=>tank===SHARK_TANK?SHARK_CAPACITY:tank>=6?LEGEND_CAPACITY:TANK_CAPACITY;
  const tankIds=state=>[...Array.from({length:state.petLife.unlockedTanks},(_,i)=>i),...LEGEND_TANKS.filter(t=>state.petLife.legendTanks?.[t.key]).map(t=>t.id),...(state.petLife.sharkTank?[SHARK_TANK]:[])];
  const totalCapacity=state=>tankIds(state).reduce((n,t)=>n+tankCapacity(t),0);
  const frySize=spec=>Math.min(Math.max(10,Math.floor((spec.min||100)*.25)),150,(spec.min||100)-1);
  // Aquarium Buri start as Mojako; wild size tiers and adult breeding stay separate.
  const purchaseSize=spec=>spec.id==="buri"?frySize(spec):spec.start;
  // These centimetre boundaries are the aquarium's game progression, not
  // universal regional names or biological estimates of sexual maturity.
  const BURI_STAGES=Object.freeze([
    {id:"mojako",name:"モジャコ",alias:"ブリの稚魚",min:0,art:"buriMojako"},
    {id:"wakashi",name:"ワカシ",alias:"関西ではツバス",min:1000,art:"buriYoung"},
    {id:"inada",name:"イナダ",alias:"関西ではハマチ",min:3500,art:"buriYoung"},
    {id:"warasa",name:"ワラサ",alias:"関西ではメジロ",min:6000,art:"buri"},
    {id:"buri",name:"ブリ",alias:"大きく育った姿",min:8000,art:"buri"},
  ].map(Object.freeze));
  const growthStage=f=>f?.species==="buri"?BURI_STAGES.findLast(a=>num(f.length)>=a.min):null;
  const displayName=(f,catalog)=>growthStage(f)?.name||catalog.find(a=>a.id===f?.species)?.name||"魚";
  // Share the adventure's twelve-grapheme rules; identity always stays in uid.
  const nickname=f=>typeof f?.nickname==="string"&&f.nickname.length<=512&&O?.validName(f.nickname)?O.name(f.nickname):"";
  const individualName=(f,catalog)=>nickname(f)||displayName(f,catalog);
  const storedContestName=value=>value.length<=512&&O?.validName(value)?O.name(value):value.slice(0,40);
  const allFish=state=>[...(state.petLife?.fish||[]),...(state.petLife?.boarded||[])];
  function renameFish(state,uid,value){
    const f=allFish(state).find(a=>a.uid===uid);
    if(!f)return {ok:false,message:"名前を付ける魚が見つからないよ。"};
    if(typeof value!=="string"||value.length>512||value.trim()!==""&&!O?.validName(value))return {ok:false,message:"愛称は1〜12文字で入れてね。空欄で保存すると魚種名の表示に戻るよ。"};
    const next=value.trim()===""?"":O.name(value),previous=f.nickname,changed=next?previous!==next:Object.hasOwn(f,"nickname");
    if(next)f.nickname=next;else delete f.nickname;
    return {ok:true,changed,previous,nickname:next};
  }
  const maturityLength=spec=>spec?.id==="buri"?8000:spec?.start||Infinity;
  function normalizeGrowth(f,history,day){
    const current=growthStage(f);if(!current)return;
    const kept=[];let previous=-1,previousDay=-1,previousLength=-1;
    for(const a of Array.isArray(history)?history.slice(0,5):[]){
      const index=BURI_STAGES.findIndex(b=>b.id===a?.stage);
      if(index<=previous||index<0||!Number.isInteger(a.day)||a.day<previousDay||a.day<0||a.day>day||!Number.isInteger(a.length)||a.length<previousLength||a.length>f.length||growthStage({...f,length:a.length})?.id!==a.stage)continue;
      kept.push({stage:a.stage,day:a.day,length:a.length,initial:a.initial===true});previous=index;previousDay=a.day;previousLength=a.length;
    }
    if(kept.at(-1)?.stage!==current.id)kept.push({stage:current.id,day:Math.max(previousDay,int(day)),length:f.length,initial:true});
    f.growthHistory=kept;
  }
  function lifeStage(f,catalog){
    const spec=catalog.find(a=>a.id===f?.species);
    if(growthStage(f))return f.length<1000?"fry":f.length<maturityLength(spec)?"juvenile":"adult";
    return f&&spec&&f.origin==="bred"&&f.generation>0&&f.length<(spec.min||100)?"fry":f&&spec&&f.length<spec.start?"juvenile":"adult";
  }
  function normalize(state,catalog,dogIds,day,{legacy=true,deferSync=false}={}){
    const old=record(state.petLife),migrated=!(old.version>=1);
    M.acceptStored(state,old);
    state.dogAffinity=record(state.dogAffinity);state.dogTricks=record(state.dogTricks);
    for(const id of dogIds){
      state.dogAffinity[id]=migrated?int(state.dogAffinity[id],0,100)*20:int(state.dogAffinity[id],0,DOG_MAX);
      state.dogTricks[id]=int(state.dogTricks[id],0,TRICK_MAX);
    }
    const used=new Set(),legendUsed=new Set();
    const normalizeFish=(f,index,boarding=false)=>{
      const spec=catalog.find(s=>s.id===f?.species);
      if(!spec||!/^pet-\d+$/.test(f.uid)||(!Number.isSafeInteger(Number(f.uid.slice(4)))||Number(f.uid.slice(4))>MAX_FISH_ID)||used.has(f.uid)||(isLegend(spec)&&(!(state.caught?.[spec.id]>0)||legendUsed.has(spec.id))))return [];
      used.add(f.uid);if(isLegend(spec))legendUsed.add(spec.id);
      // A paused fish has one care boundary; repair malformed clocks without
      // charging time spent in boarding on the next load or withdrawal.
      const currentDay=boarding?int(f.lastDay??f.boardedDay,0,day):day;
      const generation=int(f.generation,0,20),bred=generation>0&&(f.origin==="bred"||old.version<5);
      const minimum=bred&&old.version>=5?frySize(spec):spec.id==="buri"&&f.origin==="shop"?purchaseSize(spec):spec.min||spec.start;
      const bornSize=int(f.bornSize,minimum,spec.max);
      const fish={uid:f.uid,species:spec.id,tank:isShark(spec.id)?SHARK_TANK:isLegend(spec)?legendTank(spec):old.version>=2?int(f.tank,0,CAPACITY-1):Math.min(index,CAPACITY-1),bornSize,length:int(f.length,bornSize,spec.max),origin:bred?"bred":isLegend(spec)?"legend":"shop",
        acquiredDay:int(f.acquiredDay,0,currentDay),lastDay:boarding?currentDay:int(f.lastDay,0,currentDay),
        fedDay:int(f.fedDay,-1,currentDay),changedDay:int(f.changedDay,-1,currentDay),
        raceTraining:trainingLevel(f),raceTreatDay:int(f.raceTreatDay??-1,-1,day),
        water:int(f.water,0,100),health:int(f.health,20,100),careDays:int(f.careDays,0,currentDay+1),
        generation,sex:sexOf(f)};
      fish.stars=int(f.stars??starLevel(fish),1,5);
      fish.xp=int(f.xp??fish.careDays*10,0,1083);fish.level=fishLevel(fish.xp);
      if(isShark(spec.id)&&f.sharkToyDay>=0)fish.sharkToyDay=int(f.sharkToyDay,0,currentDay);
      fish.mutation=M.normalize(f.mutation,!(old.version>=6));
      if(!bred && f.origin==='wild' && M.mutationForm(fish)?.wild &&
         Number.isSafeInteger(f.catchOrdinal) && f.catchOrdinal>0){
        fish.origin='wild';fish.catchOrdinal=f.catchOrdinal;
      }
      const name=nickname(f);if(name)fish.nickname=name;
      normalizeGrowth(fish,f.growthHistory,fish.lastDay);
      if(boarding)fish.boardedDay=currentDay;
      return [fish];
    };
    const specimens=(Array.isArray(old.fish)?old.fish:[]).slice(0,CAPACITY*TANK_CAPACITY+LEGEND_CAPACITY*2+SHARK_CAPACITY).flatMap((f,index)=>normalizeFish(f,index));
    const boarded=[],boardedCounts=new Map();
    for(const f of Array.isArray(old.boarded)?old.boarded:[]){
      if((boardedCounts.get(f?.species)||0)>=BOARDING_CAPACITY)continue;
      const fish=normalizeFish(f,0,true)[0];if(!fish)continue;
      boarded.push(fish);boardedCounts.set(fish.species,(boardedCounts.get(fish.species)||0)+1);
      if(boarded.length>=catalog.length*BOARDING_CAPACITY)break;
    }
    const daily=record(old.dogDaily),dogDaily=Object.fromEntries(dogIds.map(id=>[id,{
      day:int(daily[id]?.day,-1,day),pets:int(daily[id]?.pets,0,3),trained:daily[id]?.trained===true,
    }]));
    const validKey=key=>/^(bond|tricks|fish):(beginner|intermediate|advanced)$/.test(key);
    const entries=Object.fromEntries(Object.entries(record(old.entries)).filter(([k,v])=>validKey(k)&&Number.isFinite(Number(v))).map(([k,v])=>[k,int(v,0,day)]));
    const best=Object.fromEntries(Object.entries(record(old.best)).filter(([k])=>validKey(k)).map(([k,v])=>[k,int(v,0,100)]));
    const last=record(old.lastResult);
    const lastResult=kinds[last.kind]&&courses.some(c=>c.id===last.course)&&typeof last.name==="string"
      ? {kind:last.kind,course:last.course,name:storedContestName(last.name),day:int(last.day,0,day),score:int(last.score,0,100),
        subject:(last.kind==="fish"?catalog.some(f=>f.id===last.subject):dogIds.includes(last.subject))?last.subject:null,
        rank:int(last.rank,1,4),reward:int(last.reward,0,1600),marks:Array.isArray(last.marks)?last.marks.slice(0,5).map(Boolean):[],
        detail:typeof last.detail==="string"?last.detail.slice(0,160):"",
        judges:normalizeJudges(last.judges),audience:int(last.audience,-5,5),baseScore:int(last.baseScore??last.score,0,100),
        commands:Array.isArray(last.commands)?last.commands.filter(v=>TRICKS.includes(v)).slice(0,5):[]}:null;
    // v182's individual tanks retain their positions and every specimen's history.
    // Repair invalid assignments into compatible empty space without duplicating fish.
    const placed=[];
    for(const f of specimens){
      const legend=isLegend(catalog.find(s=>s.id===f.species));
      const fits=t=>placed.filter(a=>a.tank===t).length<tankCapacity(t)&&placed.filter(a=>a.tank===t).every(a=>waterKind(catalog,a.species)===waterKind(catalog,f.species));
      if(!fits(f.tank))f.tank=(isShark(f.species)?[SHARK_TANK]:legend?[legendTank(catalog.find(s=>s.id===f.species))]:Array.from({length:CAPACITY},(_,i)=>i)).find(fits);
      if(f.tank!==undefined)placed.push(f);
    }
    const tankSlots=Math.max(placed.filter(f=>f.tank<CAPACITY).reduce((total,f)=>Math.max(total,f.tank+1),1),
      old.version>=3?int(old.unlockedTanks,1,CAPACITY):(old.version>=1||legacy?CAPACITY:1));
    const breeding={};
    for(const [key,value] of Object.entries(record(old.breeding))){
      const match=/^(\d+):([a-zA-Z]+)$/.exec(key);
      if(!match)continue;
      const source=Number(match[1]),spec=catalog.find(f=>f.id===match[2]);
      if(!spec||isLegend(spec))continue;
      const tank=isShark(spec.id)?SHARK_TANK:source;
      if(source>=tankSlots&&!(source===SHARK_TANK&&isShark(spec.id)))continue;
      if((isShark(spec.id)||spec.id==="buri")&&![value?.mother,value?.father].every(uid=>placed.some(f=>f.uid===uid&&f.species===spec.id&&f.tank===tank&&f.length>=maturityLength(spec))))continue;
      const days=int(value?.days,0,BREED_DAYS),lastDay=int(value?.lastDay,0,day),nextKey=`${tank}:${spec.id}`;
      const previous=breeding[nextKey];
      if(previous&&(lastDay<previous.lastDay||lastDay===previous.lastDay&&days<=previous.days))continue;
      breeding[nextKey]={days,lastDay,mother:typeof value?.mother==="string"?value.mother.slice(0,24):"",father:typeof value?.father==="string"?value.father.slice(0,24):""};
    }
    const birth=record(old.lastBirth);
    const lastBirth=catalog.some(f=>f.id===birth.species)&&[...placed,...boarded].some(f=>f.uid===birth.uid)
      ? {uid:birth.uid,species:birth.species,tank:isShark(birth.species)?SHARK_TANK:int(birth.tank,0,CAPACITY-1),day:int(birth.day,0,day)}:null;
    const eggIds=new Set(),eggs=[];
    for(const e of Array.isArray(old.eggs)?old.eggs:[]){
      if(!/^egg-\d+$/.test(e?.uid)||eggIds.has(e.uid)||e.species==="nushi"||!catalog.some(f=>f.id===e.species&&!f.legendary))continue;
      const tank=isShark(e.species)?SHARK_TANK:int(e.tank,0,tankSlots-1),group=placed.filter(f=>f.tank===tank);
      if(group.length+eggs.filter(a=>a.tank===tank).length>=tankCapacity(tank)||[...group,...eggs.filter(a=>a.tank===tank)].some(f=>waterKind(catalog,f.species)!==waterKind(catalog,e.species)))continue;
      eggIds.add(e.uid);const laidDay=int(e.laidDay,0,day);
      const parents=old.version>=6&&/^pet-\d+$/.test(e.parents?.mother)&&/^pet-\d+$/.test(e.parents?.father)
        ?{mother:e.parents.mother,father:e.parents.father}:null;
      eggs.push({uid:e.uid,species:e.species,tank,laidDay,hatchDay:int(e.hatchDay,laidDay+1,laidDay+7),generation:int(e.generation,1,20),water:int(e.water??100,0,100),
        parents,mutation:M.normalize(e.mutation,!(old.version>=6))});
    }
    const legendTanks=Object.fromEntries(LEGEND_TANKS.map(t=>[t.key,catalog.some(f=>isLegend(f)&&legendTank(f)===t.id&&state.caught?.[f.id]>0)]));
    const legendClaims=Object.fromEntries(catalog.filter(isLegend).filter(f=>state.caught?.[f.id]>0).map(f=>[f.id,record(old.legendClaims)[f.id]===true||(f.id==="nushi"&&old.nushiClaimed===true)||[...placed,...boarded].some(a=>a.species===f.id)]));
    const selectedFish=placed.find(f=>f.uid===old.selected);
    const growth=record(old.lastGrowth),grown=[...placed,...boarded].find(f=>f.uid===growth.uid),from=BURI_STAGES.findIndex(a=>a.id===growth.from),to=BURI_STAGES.findIndex(a=>a.id===growth.to);
    const lastGrowth=grown&&growthStage(grown)?.id===growth.to&&from>=0&&to>from&&Number.isInteger(growth.day)&&growth.day>=0&&growth.day<=day&&grown.growthHistory?.some(a=>a.stage===growth.to&&a.day===growth.day&&!a.initial)
      ? {uid:grown.uid,from:growth.from,to:growth.to,day:growth.day}:null;
    state.petLife={version:M.VERSION,mutationSeed:M.validSeed(old.mutationSeed)?old.mutationSeed:null,
      mutationRuleVersion:old.version>=6&&Number.isInteger(old.mutationRuleVersion)&&old.mutationRuleVersion>0&&old.mutationRuleVersion<=0xffffffff?old.mutationRuleVersion:M.RULE_VERSION,
      mutationDiscoveries:old.version>=6?M.normalizeDiscoveries(old.mutationDiscoveries,day):[],
      fish:placed,boardingVersion:1,boarded,food:int(old.food??10,0,99999),raceTreats:raceTreatStock(old.raceTreats),unlockedTanks:tankSlots,breeding,lastBirth,lastGrowth,eggs,legendTanks,legendClaims,
      sharkTank:old.sharkTank===true||[...placed,...boarded,...eggs].some(f=>isShark(f.species)),
      sharkSupplies:{food:int(old.sharkSupplies?.food,0,99999),toy:int(old.sharkSupplies?.toy,0,99999)},
      nextEggId:Math.max(int(old.nextEggId,1),...eggs.map(e=>Number(e.uid.slice(4))+1)),contest:normalizeContest(old.contest,dogIds,placed,catalog,day),
      nextId:Math.max(int(old.nextId,1,MAX_FISH_ID+1),...[...specimens,...boarded].map(f=>Number(f.uid.slice(4))+1)),
      selected:placed.some(f=>f.uid===old.selected)?old.selected:placed[0]?.uid||null,
      selectedTank:selectedFish?.tank??int(old.selectedTank??placed[0]?.tank??0,0,SHARK_TANK),
      nushiClaimed:old.nushiClaimed===true||[...specimens,...boarded].some(f=>f.species==="nushi"),dogDaily,entries,best,lastResult};
    N?.normalize(state,catalog,day);if(!deferSync)sync(state,catalog,day);for(const t of tankIds(state))shareWater(state,t);
    if(!selectTank(state,state.petLife.selectedTank))selectTank(state,0);return state.petLife;
  }
  function sync(state,catalog,day){
    if(!state.petLife)return false;let changed=false;
    const p=state.petLife,laid=[];
    p.legendTanks||={fresh:false,salt:false};p.legendClaims||={};
    for(const t of LEGEND_TANKS)if(!p.legendTanks[t.key]&&catalog.some(f=>isLegend(f)&&legendTank(f)===t.id&&state.caught?.[f.id]>0)){p.legendTanks[t.key]=true;changed=true;}
    p.eggs||=[];
    for(const tank of tankIds(state).filter(t=>t<CAPACITY||t===SHARK_TANK)){
      const group=residents(state,tank),species=[...new Set(group.map(f=>f.species))];
      let available=tankCapacity(tank)-group.length-eggsIn(state,tank).length;
      for(const id of species){
        if(id==="nushi"||catalog.find(f=>f.id===id)?.legendary)continue;
        const key=`${tank}:${id}`,previous=p.breeding[key];
        const residentsOfSpecies=group.filter(f=>f.species===id);
        if(residentsOfSpecies.every(f=>f.lastDay>=day))continue;
        const adult=f=>f.length>=maturityLength(catalog.find(s=>s.id===id));
        // The water must still be at least 60% after the overnight 8% drain.
        const ready=f=>adult(f)&&day-f.lastDay===1&&f.fedDay===f.lastDay&&f.health>=70&&f.water>=68;
        const parent=(sex,previousUid)=>residentsOfSpecies.find(f=>f.uid===previousUid&&f.sex===sex&&ready(f))||residentsOfSpecies.find(f=>f.sex===sex&&ready(f));
        const mother=parent("female",previous?.mother);
        const father=parent("male",previous?.father);
        if(!mother||!father){if(previous){delete p.breeding[key];changed=true;}continue;}
        const continuing=previous?.lastDay===day-1&&previous.mother===mother.uid&&previous.father===father.uid;
        let days=Math.min(BREED_DAYS,(continuing?previous.days:0)+1);
        if(days>=BREED_DAYS&&available>0){laid.push({tank,id,mother,father});available--;days=0;}
        p.breeding[key]={days,lastDay:day,mother:mother.uid,father:father.uid};changed=true;
      }
    }
    for(const f of p.fish){
      const elapsed=day-f.lastDay,spec=catalog.find(s=>s.id===f.species);
      if(elapsed<=0||!spec)continue;
      const cared=f.fedDay===f.lastDay&&f.water>=40;
      normalizeGrowth(f,f.growthHistory,f.lastDay);
      const previousStage=growthStage(f);
      // A ration covers one day, never every skipped day.
      if(cared){f.length=Math.min(spec.max,f.length+dailyGrowth(spec));f.careDays++;f.stars=Math.max(f.stars,starLevel(f));}
      const nextStage=growthStage(f);
      if(previousStage&&nextStage.id!==previousStage.id){
        f.growthHistory.push({stage:nextStage.id,day,length:f.length,initial:false});
        p.lastGrowth={uid:f.uid,from:previousStage.id,to:nextStage.id,day};
      }
      f.health=int(f.health+(cared?3:0)-Math.max(0,elapsed-(cared?1:0))*4,20,100);
      f.water=int(f.water-elapsed*8,0,100);f.lastDay=day;changed=true;
    }
    for(const {tank,id,mother,father} of laid){
      const egg={uid:`egg-${p.nextEggId++}`,species:id,tank,laidDay:day,hatchDay:day+hatchDays(id),
        generation:Math.min(20,Math.max(mother.generation,father.generation)+1),water:Math.min(...residents(state,tank).map(f=>f.water)),
        parents:{mother:mother.uid,father:father.uid}};
      egg.mutation=M.draw(state,egg);p.eggs.push(egg);changed=true;
    }
    for(const egg of [...p.eggs]){
      if(egg.hatchDay>day||!Number.isInteger(p.nextId)||p.nextId>MAX_FISH_ID)continue;
      const group=residents(state,egg.tank);
      if(group.length>=tankCapacity(egg.tank))continue;
      const spec=catalog.find(s=>s.id===egg.species),uid=`pet-${p.nextId++}`;
      const initial=frySize(spec);
      const child={uid,species:egg.species,tank:egg.tank,bornSize:initial,length:initial,origin:"bred",acquiredDay:day,lastDay:day,
        fedDay:-1,changedDay:group.length?Math.max(...group.map(f=>f.changedDay)):-1,raceTraining:0,raceTreatDay:-1,water:group.length?Math.min(...group.map(f=>f.water)):egg.water,
        health:90,careDays:0,generation:egg.generation,sex:sexOf({uid}),stars:1,xp:0,level:1,mutation:M.normalize(egg.mutation)};
      normalizeGrowth(child,[],day);
      p.eggs=p.eggs.filter(e=>e.uid!==egg.uid);p.fish.push(child);
      M.discover(p,child,day);
      p.lastBirth={uid,species:egg.species,tank:egg.tank,day};changed=true;
    }
    if(N?.observe(state,catalog,day))changed=true;
    return changed;
  }
  const selected=state=>state.petLife.fish.find(f=>f.uid===state.petLife.selected)||null;
  const residents=(state,tank=state.petLife.selectedTank)=>state.petLife.fish.filter(f=>f.tank===tank);
  const eggsIn=(state,tank=state.petLife.selectedTank)=>(state.petLife.eggs||[]).filter(e=>e.tank===tank);
  const waterKind=(catalog,species)=>catalog.find(s=>s.id===species)?.waterLabel||"淡水";
  const canHouse=(state,species,catalog,tank)=>{
    const spec=catalog.find(f=>f.id===species);
    return !!spec&&Number.isInteger(tank)&&tankIds(state).includes(tank)&&(isShark(species)?tank===SHARK_TANK:isLegend(spec)?tank===legendTank(spec):tank<CAPACITY)&&residents(state,tank).length+eggsIn(state,tank).length<tankCapacity(tank)&&[...residents(state,tank),...eggsIn(state,tank)].every(f=>waterKind(catalog,f.species)===waterKind(catalog,species));
  };
  function clearBreeding(p,tank,species){delete p.breeding[`${tank}:${species}`];}
  function shareWater(state,tank){
    const group=residents(state,tank);if(!group.length)return;
    const water=Math.min(...group.map(f=>f.water)),changedDay=Math.max(...group.map(f=>f.changedDay));
    for(const f of group){f.water=water;f.changedDay=changedDay;}
  }
  function selectTank(state,tank){
    if(!Number.isInteger(tank)||!tankIds(state).includes(tank))return false;
    state.petLife.selectedTank=tank;
    if(!residents(state,tank).some(f=>f.uid===state.petLife.selected))state.petLife.selected=residents(state,tank)[0]?.uid||null;
    return true;
  }
  function moveFish(state,uid,tank,catalog,day){
    sync(state,catalog,day);const f=state.petLife.fish.find(f=>f.uid===uid);
    if(!f||f.tank===tank||!canHouse(state,f.species,catalog,tank))return {ok:false,message:isShark(f?.species)?"サメはサメ専用水槽で育てよう。":"同じ水の種類で、空きのある水槽を選ぼう（通常水槽は1槽5匹まで）。"};
    const oldTank=f.tank;f.tank=tank;clearBreeding(state.petLife,oldTank,f.species);clearBreeding(state.petLife,tank,f.species);
    shareWater(state,tank);selectTank(state,tank);state.petLife.selected=uid;
    return {ok:true,message:`${tankLabel(tank)}へお引っ越しした。エサや成長の記録もそのままだよ。`};
  }
  // A transfer is one save transaction. Rejected and failed saves restore all
  // pet/egg/notebook changes made by sync, never just half of the move.
  function boardingTransaction(state,work,persist){
    const previous=JSON.parse(JSON.stringify(state.petLife)),hadNotebook=Object.hasOwn(state,"petNotebook"),notebook=hadNotebook&&state.petNotebook!==undefined?JSON.parse(JSON.stringify(state.petNotebook)):undefined;
    const restore=()=>{state.petLife=previous;if(hadNotebook)state.petNotebook=notebook;else delete state.petNotebook;};
    let result;
    try{
      result=work();
      if(!result.ok){restore();return result;}
      if(persist!==undefined&&(typeof persist!=="function"||persist()!==true))throw Error("Save failed");
      return result;
    }catch{
      restore();return {ok:false,message:"保存できなかったよ。魚は元の場所にいるので、もう一度試してね。"};
    }
  }
  function boardFish(state,uid,catalog,day,persist){
    return boardingTransaction(state,()=>{
      const p=state.petLife,f=p.fish.find(a=>a.uid===uid);
      if(!f)return {ok:false,message:"預ける魚が水槽に見つからないよ。"};
      if(p.contest?.kind==="fish"&&p.contest.participant===uid)return {ok:false,message:"品評会が終わってから、この子を預けよう。"};
      p.boarded||=[];
      if(p.boarded.some(a=>a.uid===uid))return {ok:false,message:"この子はすでにお預かり中だよ。"};
      if(p.boarded.filter(a=>a.species===f.species).length>=BOARDING_CAPACITY)return {ok:false,message:"この魚種は2匹お預かり中だよ。通常色と希少色を合わせて2匹まで預けられるよ。"};
      sync(state,catalog,day);
      p.fish.splice(p.fish.indexOf(f),1);f.boardedDay=day;p.boarded.push(f);p.boardingVersion=1;
      clearBreeding(p,f.tank,f.species);selectTank(state,p.selectedTank);
      return {ok:true,message:`${individualName(f,catalog)} #${f.uid.slice(4)}を無料でお預かりしたよ。成長とお世話はお休み。いつでも迎えに来てね。`};
    },persist);
  }
  function withdrawFish(state,uid,tank,catalog,day,persist){
    return boardingTransaction(state,()=>{
      const p=state.petLife,f=(p.boarded||[]).find(a=>a.uid===uid);
      if(!f||p.fish.some(a=>a.uid===uid))return {ok:false,message:"お預かり中の魚が見つからないよ。"};
      sync(state,catalog,day);
      if(!canHouse(state,f.species,catalog,tank))return {ok:false,message:isShark(f.species)?"サメ専用水槽に卵を含めて1匹分の空きが必要だよ。":"同じ水の種類で、空きのある水槽を選ぼう。卵の分も空きが必要で、ぬしは専用水槽へ戻るよ。"};
      // Shift only care clocks, not the real dates in the fish's history.
      // Preserve -1 (never cared for), and a pending single-day ration.
      const elapsed=Math.max(0,day-f.boardedDay);
      for(const key of ["lastDay","fedDay","changedDay","sharkToyDay"])if(f[key]>=0)f[key]+=elapsed;
      delete f.boardedDay;f.tank=tank;
      p.boarded.splice(p.boarded.indexOf(f),1);p.fish.push(f);
      clearBreeding(p,tank,f.species);shareWater(state,tank);selectTank(state,tank);p.selected=uid;
      return {ok:true,message:`${individualName(f,catalog)} #${f.uid.slice(4)}が${tankLabel(tank)}へ帰ってきたよ。育てた記録もそのままだよ。`};
    },persist);
  }
  function acquire(state,species,catalog,day,tank=null){
    const p=state.petLife,spec=catalog.find(f=>f.id===species);
    if(!spec)return {ok:false,message:"この魚は迎えられない。"};
    if(!(state.caught?.[species]>0))return {ok:false,message:"まず自分で釣って図鑑に登録すると、この魚を迎えられるよ。"};
    if(isLegend(spec)&&(p.legendClaims?.[species]||(species==="nushi"&&p.nushiClaimed)))return {ok:false,message:"このぬしは一匹を迎え済みだよ。大切に育てよう。"};
    sync(state,catalog,day);
    if(tank===null)tank=[p.selectedTank,...tankIds(state)].find(t=>canHouse(state,species,catalog,t));
    if(!canHouse(state,species,catalog,tank)){
      if(isShark(species))return {ok:false,message:p.sharkTank?"空きのあるサメ専用水槽を選ぼう。":"アスアルのお店でサメ専用水槽を購入すると迎えられるよ。"};
      return {ok:false,message:isLegend(spec)?"このぬしは、同じ水のぬし専用総合水槽へ迎えよう。":"この水槽は満員か、水の種類が違うよ。通常水槽は1槽5匹まで迎えられる。"};
    }
    if(!Number.isFinite(state.money)||state.money<spec.price)return {ok:false,message:`${spec.price}円が必要だよ。`};
    if(!Number.isInteger(p.nextId)||p.nextId<1||p.nextId>MAX_FISH_ID)return {ok:false,message:"魚の個体番号が上限に達しているよ。いま育てている子は、そのまま大切にできるよ。"};
    state.money-=spec.price;
    const initial=isLegend(spec)?int(state.sizeRecords?.[species]?.hundredths??spec.start,spec.min||spec.start,spec.max):purchaseSize(spec);
    const f={uid:`pet-${p.nextId++}`,species,tank,bornSize:initial,length:initial,origin:isLegend(spec)?"legend":"shop",acquiredDay:day,lastDay:day,
      fedDay:-1,changedDay:-1,raceTraining:0,raceTreatDay:-1,water:100,health:90,careDays:0,generation:0,sex:null,stars:1,xp:0,level:1,mutation:M.normal()};
    f.sex=sexOf(f);p.fish.push(f);p.selected=f.uid;p.selectedTank=tank;shareWater(state,tank);
    normalizeGrowth(f,[],day);
    if(!isLegend(spec))N?.grant(state,catalog,day);N?.observe(state,catalog,day);
    clearBreeding(p,tank,species);if(isLegend(spec))p.legendClaims[species]=true;if(species==="nushi")p.nushiClaimed=true;
    return {ok:true,message:`${displayName(f,catalog)}（${cm(f.length)}cm）を飼育水槽へ迎えた。`,fish:f};
  }
  function acquireWild(state,species,ordinal,catalog,day,tank,persist){
    const record=state.fishCatchRecords?.[species]?.wildCatches?.find(row=>row.ordinal===ordinal);
    const form=record && M.form(species,record.kind), spec=catalog.find(f=>f.id===species);
    if(!form?.wild || record.claimed || !spec || !Number.isSafeInteger(record.hundredths) ||
       record.hundredths<spec.min || record.hundredths>spec.max)
      return {ok:false,message:'その釣果の個体は迎えられないよ。'};
    const money=state.money;
    const result=boardingTransaction(state,()=>{
      const added=acquire(state,species,catalog,day,tank);
      if(!added.ok)return added;
      const f=added.fish;
      Object.assign(f,{origin:'wild',catchOrdinal:ordinal,bornSize:record.hundredths,length:record.hundredths,
        mutation:{checked:true,kind:form.kind,ruleVersion:M.RULE_VERSION}});
      M.discover(state.petLife,f,day);
      record.claimed=true;
      return {ok:true,fish:f,message:`${form.title}（${cm(f.length)}cm）を飼育水槽へ迎えた。`};
    },persist);
    if(!result.ok){state.money=money;record.claimed=false;}
    return result;
  }
  function rehome(state,uid,catalog,day){
    const p=state.petLife,index=p.fish.findIndex(f=>f.uid===uid),f=p.fish[index];
    if(!f||isLegend(catalog.find(s=>s.id===f.species)))return {ok:false,message:"ぬしは一度だけ迎えられる大切な一匹だよ。総合水槽で育てよう。"};
    sync(state,catalog,day);p.fish.splice(index,1);clearBreeding(p,f.tank,f.species);selectTank(state,p.selectedTank);
    return {ok:true,message:`${individualName(f,catalog)} #${f.uid.slice(4)}をアスアルに託した。水槽に空きができたよ。`};
  }
  function buyTank(state){
    const p=state.petLife,next=p.unlockedTanks;
    if(next>=CAPACITY)return {ok:false,message:"水槽は6槽そろっているよ。"};
    const price=TANK_PRICES[next];
    if(!Number.isFinite(state.money)||state.money<price)return {ok:false,message:`水槽${next+1}の購入には${price}円が必要だよ。`};
    state.money-=price;p.unlockedTanks++;selectTank(state,next);
    return {ok:true,message:`水槽${next+1}を${price}円で購入した。飼える魚が5匹増えたよ。`,price};
  }
  function buySharkTank(state,persist){
    const p=state.petLife;
    if(p.sharkTank)return {ok:false,message:"サメ専用水槽はすでに設置してあるよ。"};
    if(!Number.isFinite(state.money)||state.money<SHARK_TANK_PRICE)return {ok:false,message:`サメ専用水槽には${SHARK_TANK_PRICE.toLocaleString("ja-JP")}円必要だよ。`};
    return commitCareChanges(persist,"サメ専用水槽を設置した。サメを迎えられるよ。",[
      [state,"money",state.money-SHARK_TANK_PRICE],[p,"sharkTank",true],[p,"selectedTank",SHARK_TANK],[p,"selected",null],
    ]);
  }
  function buySharkSupply(state,key,persist){
    if(!Object.hasOwn(SHARK_SUPPLIES,key))return {ok:false,message:"サメ用のお世話用品を選ぼう。"};
    const item=SHARK_SUPPLIES[key],p=state.petLife,stock=p.sharkSupplies;
    if(!Number.isFinite(state.money)||state.money<item.price)return {ok:false,message:`${item.price}円が必要だよ。`};
    if(stock[key]+item.amount>99999)return {ok:false,message:"これ以上持てないよ。"};
    return commitCareChanges(persist,`${item.name}を購入した。`,[
      [state,"money",state.money-item.price],[stock,key,stock[key]+item.amount],
    ]);
  }
  function giveSharkToy(state,uid,day,persist){
    const p=state.petLife,f=p.fish.find(a=>a.uid===uid);
    if(!f||f.tank!==SHARK_TANK||!isShark(f.species))return {ok:false,message:"サメ専用水槽で遊ぶ子を選ぼう。"};
    if(!Number.isSafeInteger(day)||day<0||f.sharkToyDay>=day)return {ok:false,message:"この子は今日もう遊んだよ。また明日ね。"};
    if(!p.sharkSupplies.toy)return {ok:false,message:"サメ型トイはアスアルのお店で買えるよ。"};
    const health=int(f.health+6,20,100),xp=int((f.xp||0)+8,0,1083);
    if(health===f.health&&xp===f.xp)return {ok:false,message:"この子は元気も経験値も満タンだよ。"};
    return commitCareChanges(persist,"サメ型トイを追いかけて遊んだ！",[
      [p.sharkSupplies,"toy",p.sharkSupplies.toy-1],[f,"sharkToyDay",day],[f,"health",health],[f,"xp",xp],[f,"level",fishLevel(xp)],
    ]);
  }
  function buyBackQuote(f,catalog){
    const spec=catalog.find(a=>a.id===f?.species);
    if(!f||!spec||isLegend(spec))return {eligible:false,price:0,reason:"ぬしは買い取れないよ。専用総合水槽で大切に育てよう。"};
    if(f.length<spec.start)return {eligible:false,price:0,reason:`まだ稚魚だよ。${cm(spec.start)}cmまで育てよう。`};
    if(f.careDays<3)return {eligible:false,price:0,reason:`あと${3-f.careDays}日、エサと水を大切にして育てよう。`};
    if(f.health<60)return {eligible:false,price:0,reason:"元気が60%以上になるまでお世話しよう。"};
    const ratio=Math.min(2,f.length/spec.start);
    const price=Math.max(50,Math.round(spec.price*ratio*(.6+f.stars*.15+f.generation*.1)/50)*50);
    return {eligible:true,price,reason:""};
  }
  function buyBack(state,uid,catalog,day){
    sync(state,catalog,day);
    const p=state.petLife,index=p.fish.findIndex(f=>f.uid===uid),f=p.fish[index];
    const quote=buyBackQuote(f,catalog);
    if(!quote.eligible)return {ok:false,message:quote.reason};
    if(!Number.isFinite(state.money))return {ok:false,message:"所持金を確認できないよ。"};
    p.fish.splice(index,1);clearBreeding(p,f.tank,f.species);selectTank(state,p.selectedTank);
    state.money+=quote.price;
    return {ok:true,price:quote.price,message:`${individualName(f,catalog)} #${f.uid.slice(4)}をアスアルが${quote.price}円で買い取ったよ。`};
  }
  function care(state,uid,action,day,catalog){
    sync(state,catalog,day);const p=state.petLife,f=p.fish.find(f=>f.uid===uid);
    if(!f)return {ok:false,message:"先にお世話する魚を選ぼう。"};
    const group=residents(state,f.tank);
    if(action==="feed"){
      const hungry=group.filter(a=>a.fedDay!==day);
      if(!hungry.length)return {ok:false,message:"今日はみんなエサを食べたよ。また明日ね。"};
      const sharks=f.tank===SHARK_TANK,stock=sharks?p.sharkSupplies:p;
      if(stock.food<hungry.length)return {ok:false,message:`この水槽には${sharks?SHARK_SUPPLIES.food.name:"エサ"}が${hungry.length}食必要だよ。アスアルのお店で買えるよ。`};
      stock.food-=hungry.length;for(const a of hungry){a.fedDay=day;a.health=int(a.health+2,20,100);addFishXP(a,6);}
      return {ok:true,fed:hungry.map(a=>a.uid),message:`${hungry.length}匹がエサをぱくっ。水質40%以上なら翌日、魚種に応じて1〜5cm成長するよ。`};
    }
    if(action==="water"){
      if(group.every(a=>a.changedDay===day)||group.every(a=>a.water>=100))return {ok:false,message:"水はきれいだよ。水換えは一日一回まで。"};
      for(const a of group){a.water=100;a.changedDay=day;a.health=int(a.health+2,20,100);addFishXP(a,4);}
      for(const egg of eggsIn(state,f.tank))egg.water=100;
      return {ok:true,message:"きれいな水に入れ替えた。魚が気持ちよさそうに泳いでいる。"};
    }return {ok:false,message:"お世話の方法を選ぼう。"};
  }
  function buyFood(state,count=1){
    if(!Number.isInteger(count)||count<1||count>10)return false;
    const price=count*100,amount=count*10;
    if(!Number.isFinite(state.money)||state.money<price||state.petLife.food+amount>99999)return false;
    state.money-=price;state.petLife.food+=amount;return true;
  }
  // Inventory, the daily slot and money are one save, including on storage failure.
  function commitCareChanges(persist,message,changes){
    const previous=changes.map(([object,key])=>({owned:Object.hasOwn(object,key),value:object[key]}));
    for(const [object,key,value] of changes)object[key]=value;
    try{
      if(persist!==undefined&&(typeof persist!=="function"||persist()!==true))throw Error("Save failed");
    }catch{
      changes.forEach(([object,key],i)=>{if(previous[i].owned)object[key]=previous[i].value;else delete object[key];});
      return {ok:false,message:"保存できなかったよ。もう一度試してね。"};
    }
    return {ok:true,message};
  }
  function claimRaceSamples(state,persist){
    const p=state.petLife,stock=raceTreatStock(p.raceTreats);
    if(stock.sampled)return {ok:false,message:"ダンの試食セットは受け取り済みだよ。"};
    if(stock.launch>=RACE_TREAT_MAX||stock.finish>=RACE_TREAT_MAX)return {ok:false,message:"おやつ袋に各1粒分の空きを作ろう。"};
    return commitCareChanges(persist,"ダンから飛び出し粒とねばり粒を1粒ずつもらった！",[
      [p,"raceTreats",{launch:stock.launch+1,finish:stock.finish+1,sampled:true}],
    ]);
  }
  function buyRaceTreat(state,type,persist){
    if(!Object.hasOwn(RACE_TREATS,type))return {ok:false,message:"買いたい育成おやつを選ぼう。"};
    const p=state.petLife,stock=raceTreatStock(p.raceTreats);
    if(!Number.isFinite(state.money)||state.money<RACE_TREAT_PRICE)return {ok:false,message:`${RACE_TREAT_PRICE}円が必要だよ。`};
    if(stock[type]+RACE_TREAT_PACK>RACE_TREAT_MAX)return {ok:false,message:"おやつ袋がいっぱいだよ。"};
    return commitCareChanges(persist,`${RACE_TREATS[type].name}を${RACE_TREAT_PACK}粒買った。`,[
      [p,"raceTreats",{...stock,[type]:stock[type]+RACE_TREAT_PACK}],[state,"money",state.money-RACE_TREAT_PRICE],
    ]);
  }
  function giveRaceTreat(state,uid,type,day,persist){
    const p=state.petLife,f=p.fish.find(a=>a.uid===uid);
    if(!f)return {ok:false,message:"水槽でおやつをあげる子を選ぼう。"};
    if(!Object.hasOwn(RACE_TREATS,type)||!Number.isSafeInteger(day)||day<0)return {ok:false,message:"今日あげるおやつを選ぼう。"};
    if(f.raceTreatDay>=day)return {ok:false,message:"この子は今日のおやつを食べたよ。"};
    const treat=RACE_TREATS[type],level=trainingLevel(f)+treat.step,stock=raceTreatStock(p.raceTreats);
    if(Math.abs(level)>2)return {ok:false,message:"この泳ぎ方はもう十分に身についたよ。"};
    if(!stock[type])return {ok:false,message:`${treat.name}が手元にないよ。`};
    return commitCareChanges(persist,`${treat.name}を食べた！　泳ぎ方は「${raceTrainingLabel({raceTraining:level})}」だよ。`,[
      [p,"raceTreats",{...stock,[type]:stock[type]-1}],[f,"raceTraining",level],[f,"raceTreatDay",day],
    ]);
  }
  function dogGauge(value,max=DOG_MAX){
    const points=int(value,0,max),level=Math.floor(points/100);
    return {points,level,progress:points===max?100:points%100,
      hearts:Array.from({length:10},(_,i)=>level>=i+11?"gold":level>=i+1?"red":"white")};
  }
  function addAffinity(state,id,amount){
    if(!(id in state.dogAffinity))return 0;const before=state.dogAffinity[id];
    const gain=Math.max(0,num(amount));
    state.dogAffinity[id]=int(before+(gain>0?Math.max(1,Math.floor(gain*.5)):0),0,DOG_MAX);return state.dogAffinity[id]-before;
  }
  function addTricks(state,id,amount){
    if(!(id in state.dogTricks))return 0;const before=state.dogTricks[id];
    state.dogTricks[id]=int(before+Math.max(0,num(amount)),0,TRICK_MAX);return state.dogTricks[id]-before;
  }
  function dogDay(state,id,day){
    if(!state.petLife.dogDaily[id]||state.petLife.dogDaily[id].day!==day)state.petLife.dogDaily[id]={day,pets:0,trained:false};
    return state.petLife.dogDaily[id];
  }
  function pet(state,id,day){if(!(id in state.dogAffinity))return 0;const d=dogDay(state,id,day);if(d.pets>=3)return 0;d.pets++;return addAffinity(state,id,8);}
  function train(state,id,day){if(!(id in state.dogTricks))return false;const d=dogDay(state,id,day);if(d.trained)return false;d.trained=true;addTricks(state,id,15);addAffinity(state,id,5);return true;}
  const forageCount=(state,id)=>1+Math.floor(int(state.dogAffinity[id],0,DOG_MAX)/500);
  const trickChance=(state,id)=>Math.min(.95,.35+Math.floor(int(state.dogTricks[id],0,TRICK_MAX)/100)*.06);
  function addFishXP(f,amount){f.xp=int((f.xp||0)+amount,0,1083);f.level=fishLevel(f.xp);}
  function fishScore(f){
    if(!f)return {score:0,detail:"魚を選ぼう。"};
    const level=(fishLevel(f.xp||0)-1)/19*35;
    const growth=Math.min(25,8+Math.max(0,f.length-f.bornSize)/Math.max(50,f.bornSize*.5)*11+Math.max(0,(f.stars||1)-1)*1.5);
    const health=f.health*.25,water=f.water*.15;
    return {score:Math.round(level+growth+health+water),detail:`Lv.${fishLevel(f.xp||0)} ${Math.round(level)}/35 ・ 成長と★ ${Math.round(growth)}/25 ・ 元気 ${Math.round(health)}/25 ・ 水質 ${Math.round(water)}/15 ・ 第${(f.generation||0)+1}世代`};
  }
  function normalizeJudges(value){
    return (Array.isArray(value)?value:[]).slice(0,3).map(a=>({owner:String(a.owner||"村人").slice(0,40),dog:String(a.dog||"相棒").slice(0,24),breed:String(a.breed||"ミックス").slice(0,24),
      art:/^[a-z]+$/.test(a.art||"")?a.art:"gen",dogArt:/^[a-z]+$/.test(a.dogArt||"")?a.dogArt:"shuu",score:int(a.score,0,100)}));
  }
  function normalizeContest(value,dogIds,fish,catalog,day){
    const a=record(value);if(!kinds[a.kind]||!courses.some(c=>c.id===a.course)||!["entrance","performance","judging"].includes(a.phase))return null;
    if(a.kind==="fish"?!catalog.some(f=>f.id===a.subject):!dogIds.includes(a.participant))return null;
    const commands=(Array.isArray(a.commands)?a.commands:[]).filter(v=>TRICKS.includes(v)).slice(0,5);
    if(new Set(commands).size!==commands.length)return null;
    return {kind:a.kind,course:a.course,participant:String(a.participant).slice(0,24),subject:String(a.subject).slice(0,24),name:storedContestName(String(a.name||"相棒")),day:int(a.day,0,day),phase:a.phase,
      baseScore:int(a.baseScore,0,100),chance:clamp(a.chance,0,.95),detail:String(a.detail||"").slice(0,160),audience:int(a.audience,-5,5),judges:normalizeJudges(a.judges),
      rolls:Array.from({length:5},(_,i)=>clamp(a.rolls?.[i],0,.999999999)),marks:(Array.isArray(a.marks)?a.marks:[]).slice(0,commands.length).map(Boolean),commands};
  }
  const villagers=[{owner:"源じい",art:"gen"},{owner:"ミナ",art:"mina"},{owner:"タケ",art:"take"},{owner:"ハル",art:"haru"}];
  const dogNames=["ポチ","ココ","ムギ","ソラ","ハナ","レオ","モモ","カイ"];
  const breeds=[{breed:"柴犬",dogArt:"shuu"},{breed:"ボーダーコリー",dogArt:"riku"},{breed:"黒柴",dogArt:"grey"},{breed:"ボーダーコリー",dogArt:"cloud"},{breed:"ラブラドール",dogArt:"jamie"},{breed:"ハスキー",dogArt:"chappie"}];
  function contestants(course,random){
    const roll=()=>clamp(random(),0,.999999999);
    if(course==="advanced")return [
      {owner:"リアオ・ダモディ",dog:"クロー",breed:"ボーダーコリー",art:"liao",dogArt:"crow",score:96+Math.floor(roll()*4)},
      {owner:"アスアル・マダケン",dog:"クラウド",breed:"ボーダーコリー",art:"asual",dogArt:"cloud",score:92+Math.floor(roll()*6)},
      {owner:"ダンサー・イチャピ",dog:"ジェイミー",breed:"ラブラドール",art:"dancer",dogArt:"jamie",score:88+Math.floor(roll()*8)}];
    const used=new Set(),names=new Set();return Array.from({length:3},()=>{
      const pool=villagers.filter(v=>!used.has(v.art)),person=pool[Math.floor(roll()*pool.length)];used.add(person.art);
      const choices=dogNames.filter(n=>!names.has(n)),dog=choices[Math.floor(roll()*choices.length)];names.add(dog);
      const breed=breeds[Math.floor(roll()*breeds.length)],score=(course==="beginner"?20:52)+Math.floor(roll()*(course==="beginner"?32:29));
      return {...person,dog,...breed,score};
    });
  }
  function beginContest(state,kind,courseId,participant,day,catalog,dogs,random=Math.random){
    const c=courses.find(c=>c.id===courseId),p=state.petLife,key=`${kind}:${courseId}`;
    if(!c||!kinds[kind])return {ok:false,message:"コースを選ぼう。"};
    if(p.contest)return {ok:false,message:"参加中のステージを先に終えよう。"};
    if(state.tournament)return {ok:false,message:"釣り大会を終えてから参加しよう。"};
    if(p.entries[key]===day)return {ok:false,message:"このコースは今日参加したよ。次の受付は明日。"};
    const dog=dogs.find(d=>d.id===participant),f=p.fish.find(f=>f.uid===participant);
    if((kind==="fish"&&!f)||(kind!=="fish"&&!dog))return {ok:false,message:"参加する子を選ぼう。"};
    if(!Number.isFinite(state.money)||state.money<c.fee)return {ok:false,message:`参加費${c.fee}円が必要だよ。`};
    sync(state,catalog,day);
    const stats=kind==="fish"?fishScore(f):{score:Math.round(state.dogAffinity[participant]/20),detail:`なつき度 ${Math.round(state.dogAffinity[participant]/20)}/100点`};
    const session={kind,course:courseId,participant,subject:kind==="fish"?f.species:dog.id,name:kind==="fish"?individualName(f,catalog):dog.name,
      day,phase:"entrance",baseScore:stats.score,detail:stats.detail,chance:kind==="tricks"?trickChance(state,participant):0,
      audience:Math.floor(clamp(random(),0,.999999999)*11)-5,judges:contestants(courseId,random),
      rolls:kind==="tricks"?Array.from({length:5},()=>clamp(random(),0,.999999999)):[],marks:[],commands:[]};
    state.money-=c.fee;p.entries[key]=day;p.contest=session;
    return {ok:true,session};
  }
  function commandTrick(state,trick){
    const a=state.petLife.contest;
    if(!a||a.kind!=="tricks"||a.phase!=="performance"||!TRICKS.includes(trick)||a.commands.includes(trick))return {ok:false,message:"まだ指示できない芸だよ。"};
    const success=a.rolls[a.commands.length]<a.chance;
    a.commands.push(trick);a.marks.push(success);if(a.commands.length===5)a.phase="judging";
    return {ok:true,success,trick};
  }
  function advanceContest(state){
    const a=state.petLife.contest;if(!a)return {ok:false};
    if(a.phase==="entrance"){a.phase="performance";return {ok:true};}
    if(a.phase==="performance"&&a.kind!=="tricks"){a.phase="judging";return {ok:true};}
    if(a.phase!=="judging")return {ok:false,message:"5つの芸を一つずつ指示しよう。"};
    const c=courses.find(c=>c.id===a.course),p=state.petLife,key=`${a.kind}:${a.course}`;
    const base=a.kind==="tricks"?a.marks.filter(Boolean).length*20:a.baseScore;
    const score=int(base+(a.kind==="tricks"?0:a.audience),0,100);
    const rank=1+a.judges.filter(v=>v.score>score).length,reward=score>0?Math.floor(c.prize*[1,.5,.25,0][rank-1]):0;
    state.money+=reward;p.best[key]=Math.max(p.best[key]||0,score);
    p.lastResult={kind:a.kind,course:a.course,name:a.name,subject:a.subject,day:a.day,score,baseScore:base,audience:a.audience,rank,reward,
      detail:a.kind==="tricks"?`5つの芸 ${a.marks.filter(Boolean).length}/5成功`:a.detail+` ・ 観客 ${a.audience>=0?"＋":""}${a.audience}`,
      marks:[...a.marks],commands:[...a.commands],judges:a.judges};p.contest=null;
    return {ok:true,result:p.lastResult};
  }
  // Compatibility API for scripts: the actual UI uses each saved stage above.
  function enter(state,kind,courseId,participant,day,catalog,dogs,random=Math.random){
    const result=beginContest(state,kind,courseId,participant,day,catalog,dogs,random);if(!result.ok)return result;
    advanceContest(state);
    if(kind==="tricks")for(const trick of TRICKS)commandTrick(state,trick);
    else advanceContest(state);
    return advanceContest(state);
  }
  const cm=v=>(v/100).toFixed(2);
  return Object.freeze({DOG_MAX,TRICK_MAX,CAPACITY,TANK_CAPACITY,BREED_DAYS,BOARDING_CAPACITY,allFish,boardFish,withdrawFish,TANK_PRICES,LEGEND_CAPACITY,LEGEND_TANKS,BURI_STAGES,growthStage,displayName,nickname,individualName,renameFish,maturityLength,isLegend,legendTank,tankIds,tankLabel,tankCapacity,totalCapacity,frySize,purchaseSize,lifeStage,courses,kinds,normalize,sync,selected,residents,canHouse,selectTank,moveFish,acquire,acquireWild,rehome,buyTank,buyBack,buyBackQuote,starInterval,dailyGrowth,care,buyFood,
    SHARK_TANK,SHARK_TANK_PRICE,SHARK_CAPACITY,SHARK_SUPPLIES,isShark,buySharkTank,buySharkSupply,giveSharkToy,
    RACE_TREATS,RACE_TREAT_PRICE,RACE_TREAT_PACK,RACE_TREAT_MAX,raceTrainingLabel,claimRaceSamples,buyRaceTreat,giveRaceTreat,
    dogGauge,addAffinity,addTricks,dogDay,pet,train,forageCount,trickChance,fishScore,enter,cm,TRICKS,fishLevel,xpForLevel,hatchDays,eggsIn,beginContest,advanceContest,commandTrick});
});
