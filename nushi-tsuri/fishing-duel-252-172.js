/* v228: tackle choices and readable slack / pull / brace windows. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.ShuFishing=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,Number(n)||0));
  const record=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
  const modes={gauge:"テンション方式",nushi:"クラシック方式",rod:"竿さばき"};
  const roles={bamboo:"小魚との練習に。強い魚には力不足",youngBamboo:"小型魚をしなやかに寄せる",
    clearStream:"流れの速い川・中型魚向け",starGazer:"星の加護で張力を抑える万能竿",
    moroko:"小さなアタリを捉える精密竿",shoreReed:"海の大型魚向けの丈夫な竿",
    tideMaster:"ヌシに挑む最上位の力と粘り",lureRod:"湖や渓流でルアーを操る専用ロッド",kuroshioLure:"沖の大型回遊魚を引き寄せる強力なルアー専用ロッド"};
  const strengths={bamboo:1,youngBamboo:1.25,clearStream:1.9,starGazer:2.8,moroko:2.3,shoreReed:3.3,tideMaster:4.8,lureRod:2.6,kuroshioLure:4.4};
  const fishStrength={tanago:.45,motsugo:.4,medaka:.25,kamatsuka:.85,nigoi:2.65,raigyo:3,moroko:.7,funa:1,wakasagi:.5,dojo:.65,isaki:1.65,ugui:1.35,oikawa:.65,kawahagi:1.6,ayu:1.1,yamame:1.3,iwana:1.5,amago:1.4,kajika:.8,aji:.9,kasago:1.2,mebaru:1.1,
    shirogisu:.9,bass:2,nijimasu:2.1,namazu:2.3,unagi:1.9,bora:2.1,koi:2.9,
    kurodai:2.8,suzuki:3.3,hirame:3,ainame:2.3,madai:3.2,nushi:4.4,streamNushi:3.2,coastNushi:3.8,caveNushi:4.4,starNushi:6,kurouzu:6.25};
  Object.assign(fishStrength,{hoshikagami:2.9,nishikigoi:1.8,mejina:1.7,shiokakure:2.8});
  const minStrength={tsukibai:2.65,hanagoromo:2.35,inahomori:2.25,hoshikagami:2.4,shiokakure:2.4,nushi:3.5,streamNushi:2.4,coastNushi:3,caveNushi:3.4,starNushi:4,kurouzu:4};
  const spoon={tanago:.05,motsugo:.10,medaka:.01,kamatsuka:.08,nigoi:1.4,raigyo:3.8,moroko:.2,funa:.35,wakasagi:.12,dojo:.08,isaki:1.15,ugui:1.3,oikawa:.25,kawahagi:.06,koi:.45,ayu:.35,yamame:2.3,iwana:2.4,amago:2.25,kajika:.15,nijimasu:2.5,bass:4.8,
    namazu:1.5,unagi:.55,aji:1.8,mebaru:1.6,kasago:1.4,suzuki:3.1,hirame:2.2,
    kurodai:1.1,bora:.45,shirogisu:.65,ainame:1.7,madai:1.2,nushi:.18,streamNushi:.7,coastNushi:.5,caveNushi:.3,starNushi:.18,kurouzu:0};
  Object.assign(spoon,{nishikigoi:.1,mejina:.1,hoshikagami:.1,shiokakure:1.2});
  // One step is the shared 120 ms battle tick. No wall-clock catch-up on a
  // suspended phone, and presentation randomness never changes the specimen.
  // Coordinates describe each fish's mouth as a percentage of the underwater view.
  // The first resident is the catch already selected for this cast.
  const swimLanes=[
    {x:79,y:32,facing:1,pace:.26},
    {x:24,y:49,facing:-1,pace:.19},
    {x:45,y:23,facing:1,pace:.32}
  ];
  // The cast still determines the local pool. A soft plastic favors ambush fish
  // along deep or rocky banks, while a spoon keeps its original strike weights.
  const bottomFish={bass:2.8,kokuchibasu:4,kijihata:4,akahata:3,magochi:3,donko:1.8,kajika:1.6,gigi:1.3,mahaze:1.4};
  function lureWeight(lureId,id,spotId){
    if(spoon[id]===0)return 0;
    if(lureId!=='softWorm')return spoon[id]||.1;
    if(!bottomFish[id])return .12+(spoon[id]||.1)*.24;
    const nearCover=/-deep$|^offshore-west-|^coast-reef-|^mountain-highPond-/.test(spotId);
    return bottomFish[id]*(nearCover?1.4:1);
  }
  function newLure(distance=20,residentIds=['funa'],lureId='silverSpoon'){
    const residents=residentIds.slice(0,swimLanes.length).map((id,index)=>{
      const lane=swimLanes[index];
      const phase=(id.length+distance+index)*.8;
      const x=lane.x+Math.sin(phase)*2, homeY=lane.y+Math.cos(phase)*3;
      return {id,x,y:homeY,homeY,phase,pace:lane.pace,facing:lane.facing,heading:lane.facing};
    });
    const focus=residents[0];
    return {
      lureId,distance:clamp(distance,1,100), speed:0, depth:.42, travel:0, ticks:0,
      x:68,y:41,attraction:0,chase:0,inContact:false,noticing:false,
      residents,fishX:focus.x,fishY:focus.y
    };
  }
  function turnResident(fish,facing){
    fish.facing=facing;
    fish.heading+=clamp(facing-fish.heading,-.32,.32);
  }
  function patrolResident(fish,ticks){
    const facing=fish.x>=89?-1:fish.x<=11?1:fish.facing;
    turnResident(fish,facing);
    fish.x+=fish.heading*fish.pace;
    const depth=fish.homeY+Math.sin(ticks*.045+fish.phase)*2.6;
    fish.y+=clamp(depth-fish.y,-.24,.24);
  }
  function stepLureBystanders(lure){
    lure.ticks++;
    for(let i=1;i<lure.residents.length;i++)patrolResident(lure.residents[i],lure.ticks);
  }
  function stepLure(lure,held,interested=false,tapped=false){
    stepLureBystanders(lure);
    const active=held||tapped;
    lure.speed=clamp(lure.speed+(active?(tapped?.28:.16):-.24),0,1);
    lure.travel=clamp(lure.travel+lure.speed*.08/lure.distance,0,1);
    const soft=lure.lureId==='softWorm';
    const depthChange=soft?(tapped?-.065:held?-.008*lure.speed:.022):(active?-.006*lure.speed:.009);
    lure.depth=clamp(lure.depth+depthChange,.18,.82);
    lure.x=68-lure.travel*46+Math.sin(lure.ticks*.55)*lure.speed*.65;
    lure.y=20+lure.depth*50+Math.sin(lure.ticks*.7)*lure.speed*.45;
    lure.motion=lure.speed>.75?'fast':lure.speed>.05?'slow':'sink';

    const result={recovered:lure.travel>=1,reveal:false,bite:false,depart:false};
    const focus=lure.residents[0];
    if (!interested) {
      // First the flash interrupts the patrol. The fish turns to watch a few
      // lengths from the spoon before sustained movement persuades it to follow.
      const spoonInterest=lure.speed*.036+(tapped?.082:0)-(lure.speed===0?.003:0);
      const bottomHop=tapped && lure.depth>=.58 && lure.speed<.65;
      const interest=soft?(bottomHop?.21:active&&lure.depth>.58?.012:-.003):spoonInterest;
      lure.attraction=clamp(lure.attraction+interest,0,1);
      lure.noticing=lure.attraction>=.24;
      if(lure.noticing){
        const dx=lure.x-focus.x;
        turnResident(focus,Math.abs(dx)>.75?Math.sign(dx):focus.facing);
        if(Math.abs(dx)>8)focus.x+=focus.heading*.12;
        focus.y+=clamp(lure.y-focus.y,-.08,.08);
      }else{
        patrolResident(focus,lure.ticks);
      }
      result.reveal=lure.attraction>=1;
    }else{
      // Follow from this resident's current position. A quick retrieve keeps
      // the mouth behind the spoon; a pause lets it close the remaining gap.
      lure.chase++;
      const trail=clamp((lure.speed-.55)/.45,0,1)*10;
      const dx=lure.x+trail-focus.x,dy=lure.y-focus.y;
      turnResident(focus,Math.abs(dx)>.75?Math.sign(dx):focus.facing);
      const distance=Math.hypot(dx,dy*.5);
      const swimStep=.65+.75*Math.min(lure.chase/20,1);
      const fraction=distance>swimStep?swimStep/distance:1;
      focus.x+=dx*fraction;
      focus.y+=dy*fraction;
      const touching=trail===0 && fraction===1;
      // Show the last swimming step before opening the player's hook window.
      result.bite=touching && lure.inContact;
      lure.inContact=touching;
      result.depart=lure.chase>=60 && !touching && lure.speed>.8;
      if(result.depart){
        lure.attraction=0; lure.chase=0; lure.inContact=false; lure.noticing=false;
        turnResident(focus,focus.x>=lure.x?1:-1);
      }
    }
    lure.fishX=focus.x; lure.fishY=focus.y;
    return result;
  }
  Object.assign(fishStrength,{kawamutsu:.75,herabuna:1.4,himemasu:1.7,mahaze:.6,sayori:.8,masaba:1.9,gigi:1.5});
  Object.assign(spoon,{kawamutsu:.8,herabuna:.08,himemasu:2.6,mahaze:.25,sayori:.2,masaba:2.2,gigi:.7});
  Object.assign(fishStrength,{bluegill:1.05,aburahaya:.62,magochi:2.1});
  Object.assign(spoon,{bluegill:1.6,aburahaya:.65,magochi:2.4});
  Object.assign(fishStrength,{oyanirami:1.12,akakamasu:2.05,ishidai:2.8});
  Object.assign(spoon,{oyanirami:1.8,akakamasu:3.2,ishidai:.4});
  Object.assign(fishStrength,{kawayoshinobori:.48,utsubo:3.1,buri:3.55,donko:.95});
  Object.assign(spoon,{kawayoshinobori:.12,utsubo:.5,buri:3.4,donko:.45});
  Object.assign(fishStrength,{hiramasa:4,kanpachi:4.15,shimaaji:3.5,ishigakidai:3.8,akahata:2.25});
  Object.assign(spoon,{hiramasa:3.8,kanpachi:3.6,shimaaji:3.2,ishigakidai:.15,akahata:2.4});
  Object.assign(fishStrength,{tenagaebi:.55,zarigani:.68,aouo:3.15,sougyo:2.8,maanago:1.75,gonzui:.8,itou:3.25});
  Object.assign(spoon,{tenagaebi:0,zarigani:0,aouo:.045,sougyo:.035,maanago:.45,gonzui:.25,itou:3.2});
  Object.assign(fishStrength,{kijihata:1.95,umazurahagi:1.05,akaza:.65,kokuchibasu:1.9,juzukakehaze:.45});
  Object.assign(spoon,{kijihata:1.1,umazurahagi:.2,akaza:.18,kokuchibasu:1.45,juzukakehaze:.12});
  Object.assign(fishStrength,{laketrout:2.1,browntrout:2.4,takabe:1.05,kuromejina:2.7,houraihimeji:1.65});
  Object.assign(spoon,{laketrout:3.0,browntrout:3.1,takabe:.25,kuromejina:.18,houraihimeji:.4});
  Object.assign(fishStrength,{katsuo:2.9,suma:3.05,kihada:4.3,binnaga:3.8,aosame:4.6,yoshikirizame:4.0,shiira:3.35});
  Object.assign(spoon,{katsuo:3.5,suma:3.4,kihada:3.6,binnaga:3.25,aosame:1.65,yoshikirizame:1.35,shiira:4.1});
  Object.assign(fishStrength,{oomejirozame:4.45,akame:3.35,harisenbon:1.08});
  Object.assign(spoon,{oomejirozame:1.25,akame:3.35,harisenbon:.08});
  Object.assign(fishStrength,{kanehira:.55,hasu:1.55,biwamasu:2.85,biwakoounamazu:4.15,tobiuo:1.45,tachiuo:2.9,minokasago:1.85,matsukasauo:1.05});
  Object.assign(spoon,{kanehira:.035,hasu:3.3,biwamasu:3.7,biwakoounamazu:1.05,tobiuo:.7,tachiuo:3.9,minokasago:1.35,matsukasauo:.12});
  Object.assign(bottomFish,{biwakoounamazu:1.7,minokasago:2.35});
  // The bridge predator pursues a moving spoon. A full-size lure passes
  // over the mouth of the two micro-hook fish and the spring-fed loach.
  Object.assign(fishStrength,{nattereri:1.95,kawabatamoroko:.39,hariyo:.41,hotokedojo:.52});
  Object.assign(spoon,{nattereri:2.45,kawabatamoroko:0,hariyo:0,hotokedojo:0});
  Object.assign(fishStrength,{tsukibai:3.67,hanagoromo:3.09,inahomori:2.91,nekozame:2.86,mitsukurizame:4.45});
  Object.assign(spoon,{tsukibai:.55,hanagoromo:.15,inahomori:.19,nekozame:.09,mitsukurizame:.35});
  Object.assign(fishStrength,{itachizame:4.9,onagazame:4.45,torafuzame:3.05,shumokuzame:4.2,nishiondenzame:5.1,hoojirozame:5});
  Object.assign(spoon,{itachizame:.65,onagazame:3.8,torafuzame:.04,shumokuzame:1.1,nishiondenzame:0,hoojirozame:.76});
  function rodMethod(id){
    return id==="lureRod"||id==="kuroshioLure"?"lure":"bait";
  }
  function equipRod(s,id){
    if(!s.ownedRods.includes(id))return false;
    s.selectedRod=id;
    s.fishingMethod=rodMethod(id);
    if(!["silverSpoon","softWorm"].includes(s.selectedLure)||!(s.lures?.[s.selectedLure]>0))
      s.selectedLure=s.lures?.silverSpoon>0?"silverSpoon":s.lures?.softWorm>0?"softWorm":"silverSpoon";
    return true;
  }
  function normalize(s,rods){
    s.fightMode=typeof s.fightMode==="string"&&Object.prototype.hasOwnProperty.call(modes,s.fightMode)?s.fightMode:"gauge";
    const copies=record(s.rodCopies),levels=record(s.rodLevels);
    s.rodCopies={};s.rodLevels={};
    for(const id of Object.keys(rods)){
      const owned=s.ownedRods.includes(id),count=Math.floor(clamp(copies[id],0,999999));
      s.rodCopies[id]=Math.max(owned?1:0,count);
      s.rodLevels[id]=Math.floor(clamp(levels[id],0,id==="starGazer"?5:0));
      if(s.rodCopies[id]>0&&!owned)s.ownedRods.push(id);
    }
    equipRod(s,s.ownedRods.includes(s.selectedRod)?s.selectedRod:"bamboo");
    return s;
  }
  function grantRod(s,id){
    const count=s.rodCopies[id]||0;s.rodCopies[id]=count+1;
    if(!s.ownedRods.includes(id))s.ownedRods.push(id);
    return count===0;
  }
  function duplicate(s,action){
    const count=s.rodCopies.starGazer||0;
    if(count<2)return {ok:false,message:"最後の一本は大切に取っておこう。"};
    if(action==="sell"){
      s.rodCopies.starGazer--;s.money+=12000;
      return {ok:true,message:"星見の竿の余分な一本を12000円で買い取ってもらった。"};
    }
    if(action==="upgrade"&&(s.rodLevels.starGazer||0)<5){
      s.rodCopies.starGazer--;s.rodLevels.starGazer=(s.rodLevels.starGazer||0)+1;
      return {ok:true,message:`余分な一本を重ね、星見の竿を＋${s.rodLevels.starGazer}へ強化した。`};
    }
    return {ok:false,message:"強化は＋5まで。余分な竿は保管もできるよ。"};
  }
  function rod(s,id,rods){
    const base=rods[id]||rods.bamboo,level=s.rodLevels?.[id]||0;
    return {...base,power:base.power+level*2,control:base.control+level*.08,
      strength:(strengths[id]||1)+level*.25,level,role:roles[id]||roles.bamboo};
  }
  // Species choose a fresh pulling budget once per turn. Re-pressing cannot
  // reroll or refill it; the first timely press still gets that whole budget.
  const nushiTiming=Object.freeze({slack:2400,warning:1440,reaction:720,breakHold:1080,run:1800});
  const rhythms={
    gentle:{pull:[2800,6400],run:[1800,3000],speed:1.15,shake:.85,tempo:.8},
    shoal:{pull:[2400,5600],run:[1500,2500],speed:1.35,shake:1,tempo:1.3},
    // Brown trout keeps the dart speed/head shakes, but offers a full
    // pull window between short bursts, including medium-size fish on clearStream.
    trout:{pull:[2400,4800],run:[1800,3000],speed:1.8,shake:1.15,tempo:1.25},
    dart:{pull:[1600,4400],run:[2100,3800],speed:1.8,shake:1.15,tempo:1.25},
    heavy:{pull:[2200,6000],run:[2400,4400],speed:1.5,shake:1.3,tempo:.85},
    ambush:{pull:[1800,5000],run:[2100,4100],speed:1.95,shake:1.4,tempo:1.1},
    bottom:{pull:[2000,5600],run:[2000,3800],speed:1.35,shake:1.2,tempo:1},
    bottomAmbush:{pull:[2800,5800],run:[1800,2900],speed:1.45,shake:1.1,tempo:1.3},
    timid:{pull:[2800,5400],run:[1800,3000],speed:1.65,shake:1.2,tempo:.85},
    legendary:{pull:[1600,5200],run:[2600,4800],speed:2.25,shake:1.6,tempo:1.05},
    pelagic:{pull:[2200,5600],run:[2600,4200],speed:2.1,shake:1.15,tempo:1.2},
    reefRunner:{pull:[2200,5800],run:[2400,4400],speed:1.95,shake:1.65,tempo:1.05},
    tigerShark:{pull:[2400,5700],run:[2450,4100],speed:1.85,shake:1.55,tempo:.90},
    whiteShark:{pull:[3200,6400],run:[1950,3150],speed:2.12,shake:1.48,tempo:1.08},
    sleeperShark:{pull:[3200,6400],run:[3200,4900],speed:1.25,shake:.8,tempo:.65}
  };
  const speciesRhythms={};
  for(const [kind,ids]of Object.entries({
    gentle:'kanehira tenagaebi zarigani juzukakehaze tanago motsugo medaka moroko funa wakasagi dojo oikawa herabuna',
    trout:'biwamasu itou kokuchibasu browntrout laketrout',
    dart:'hasu tobiuo shiira ayu yamame iwana amago nijimasu shirogisu aji ugui kawamutsu himemasu sayori masaba bluegill aburahaya akakamasu buri',
    shoal:'gonzui takabe suma',
    heavy:'biwakoounamazu oomejirozame yoshikirizame nishikigoi mejina hoshikagami aouo sougyo koi nigoi namazu bora kurodai madai ishidai',
    ambush:'mitsukurizame tachiuo akame raigyo bass suzuki unagi oyanirami utsubo',
    bottom:'akaza umazurahagi kamatsuka kajika kasago mebaru hirame ainame isaki kawahagi mahaze gigi magochi kawayoshinobori houraihimeji',
    bottomAmbush:'nekozame minokasago maanago kijihata donko torafuzame',
    timid:'matsukasauo harisenbon shiokakure',
    legendary:'tsukibai hanagoromo inahomori nushi streamNushi coastNushi caveNushi starNushi kurouzu',
    pelagic:'hiramasa shimaaji katsuo kihada binnaga aosame onagazame',reefRunner:'kanpachi ishigakidai akahata kuromejina shumokuzame',
    tigerShark:'itachizame',sleeperShark:'nishiondenzame',whiteShark:'hoojirozame'
  }))for(const id of ids.split(' '))speciesRhythms[id]=kind;
  for(const p of Object.values(rhythms)){Object.freeze(p.pull);Object.freeze(p.run);Object.freeze(p);}
  function rhythm(id){return rhythms[speciesRhythms[id]]||rhythms.heavy;}
  // Only active runs spend the fish's stamina. A paused clock or an ignored
  // slack window cannot tire it out. Even a tired fish continues taking line.
  // Game tuning, not biological endurance estimates. Every species lasts
  // longer than the former shared 100 ticks; strength and swimming style both
  // matter. Progress starts after a fresh reserve, then fades gradually.
  // Boss force already makes missed ground costly; a lower base avoids
  // multiplying their fight length while still exceeding old endurance.
  const enduranceBase={gentle:160,shoal:160,dart:220,heavy:300,ambush:250,bottom:210,bottomAmbush:220,legendary:60,pelagic:360,reefRunner:280};
  // These strong sea fish need a margin below the three-minute safe-play
  // window. Both retain more than three times the old stamina; real water FX
  // are included in their reproducible calibration cases.
  const enduranceOverrides={kanehira:118,hasu:187,biwamasu:243,biwakoounamazu:315,tobiuo:175,tachiuo:229,minokasago:172,matsukasauo:140,oomejirozame:325,akame:250,harisenbon:140,katsuo:245,suma:235,kihada:330,binnaga:295,aosame:340,yoshikirizame:310,shiira:260,tenagaebi:118,zarigani:129,aouo:285,sougyo:250,maanago:175,gonzui:145,itou:265,kijihata:215,umazurahagi:160,akaza:145,kokuchibasu:205,juzukakehaze:135,shiokakure:190,hiramasa:400,kanpachi:380,laketrout:200,browntrout:250};
  Object.assign(enduranceOverrides,{tsukibai:302,hanagoromo:269,inahomori:257,nekozame:213,mitsukurizame:337});
  Object.assign(enduranceOverrides,{itachizame:349,onagazame:323,torafuzame:234,shumokuzame:305,nishiondenzame:375,hoojirozame:356});
  const endurance=Object.freeze(Object.fromEntries(Object.keys(fishStrength).map(id=>
    [id,enduranceOverrides[id]??Math.round((enduranceBase[speciesRhythms[id]]||300)+fishStrength[id]*(speciesRhythms[id]==="legendary"?25:40))])));
  const fatigue=b=>clamp(((b.nushiRunTicks||0)/(endurance[b.f.id]||360)-.2)/.8,0,1);
  function hookState(b){
    const wear=b.nushiHookWear||0;
    return wear>=.7?"危険":wear>=.3?"緩みかけ":"安定";
  }
  function stepHook(b,mood,equipment,unsafe){
    if(b.fightMode!=="nushi")return;
    // One charge per resistance episode. Releasing/re-pressing cannot farm
    // recovery or reset wear. Timely yielding during the run restores it slowly.
    const window=b.nushiWindow;
    if(window&&window!==b.nushiHookWindow){
      b.nushiHookWindow=window;b.nushiHookCharged=false;
    }
    if(b.reeling&&unsafe&&!b.nushiHookCharged){
      const protection=clamp(equipment.control||1,1,2);
      const previous=b.nushiHookWear||0;
      b.nushiHookWear=clamp(previous+.28*rhythm(b.f.id).shake/protection,0,previous<.7?.95:1);
      b.nushiHookCharged=true;
    }else if(!b.reeling&&!mood.calm&&b.nushiYielded&&!b.nushiHookCharged){
      b.nushiHookWear=Math.max(0,(b.nushiHookWear||0)-.001);
    }
    b.nushiHookLost=!b.practice&&b.nushiHookWear>=1;
  }
  function escapePace(b,mood,tick=b.moodTick||0){
    const profile=rhythm(b.f.id),surge=.72+.56*Math.sin(tick*.64*profile.tempo)**2;
    return clamp((1.4+(mood.speedX||.6)*.48)*profile.speed,2.25,6.2)*surge*(1-.25*fatigue(b));
  }
  function remainingMeters(b){return Math.max(0,(b.startMeters??20)*(1-(b.retrieval||0)));}
  function beginWindow(b,mood,duration,now,rng=Math.random){
    b.nushiWindow=null;
    if(b.fightMode!=="nushi")return now+duration;
    const profile=rhythm(b.f?.id),range=mood.calm?profile.pull:profile.run;
    const budget=Math.round(range[0]+clamp(rng(),0,1)*(range[1]-range[0]));
    if(!mood.calm)return now+budget;
    const warnAt=now+Math.max(nushiTiming.slack,budget);
    b.nushiWindow={moodId:mood.id,openedAt:now,warnAt,endsAt:warnAt+nushiTiming.warning,
      pullBudget:budget,accepted:false,warning:false,warningShownAt:null};
    return b.nushiWindow.endsAt;
  }
  function acceptPull(b,now){
    if(b.fightMode==="nushi")b.nushiYielded=false;
    const window=b.nushiWindow;
    if(b.fightMode!=="nushi"||!b.mood?.calm||!window||
      window.moodId!==b.mood.id||now>=window.warnAt)return false;
    // Only the first correct press can secure a pull. Repeated presses never
    // refill its deadline, and a hold carried over from a run is not a press.
    if(!window.accepted){
      window.accepted=true;window.pullStartedAt=now;
      window.warnAt=Math.max(window.warnAt,now+window.pullBudget);
      window.endsAt=window.warnAt+nushiTiming.warning;
      b.nextMood=window.endsAt;
    }
    return true;
  }
  function releasePull(b,now){
    const window=b.nushiWindow;
    if(b.fightMode!=="nushi"||!b.reeling||!b.mood?.calm||!window?.accepted||now>=window.endsAt)return false;
    b.nushiYielded=true;
    return true;
  }
  function windowPhase(b,now){
    if(b.fightMode!=="nushi")return null;
    if(b.gillWash)return "leap";
    if(!b.mood?.calm)return "running";
    const window=b.nushiWindow;
    if(window&&window.moodId===b.mood.id){
      window.warning=now>=window.warnAt;
      if(window.warning){
        // Even a delayed first paint must show the release cue before a run.
        if(window.warningShownAt===null){
          window.warningShownAt=now;
          window.endsAt=Math.max(window.endsAt,now+nushiTiming.warning);
          b.nextMood=window.endsAt;
        }
        return "warning";
      }
    }
    return b.reeling&&(!window||window.accepted)?"pulling":"slack";
  }
  function shiftWindow(b,duration){
    if(!b?.nushiWindow)return;
    for(const key of ["openedAt","warnAt","endsAt","pullStartedAt","warningShownAt"])
      if(Number.isFinite(b.nushiWindow[key]))b.nushiWindow[key]+=duration;
  }
  function step(b,mood,equipment,pullMultiplier=1,now=Date.now()){
    const before=b.retrieval||0;
    if(!mood.calm)b.nushiRunTicks=(b.nushiRunTicks||0)+1;
    const force=(fishStrength[b.f.id]||1.5)*clamp(pullMultiplier,.65,1.8)*(1-.45*fatigue(b));
    const ratio=force/equipment.strength;
    const running=!mood.calm;
    const window=b.nushiWindow?.moodId===mood.id?b.nushiWindow:null;
    const canPull=!window||window.accepted&&!window.warning;
    // The first head shakes are a visible release cue, with a reaction margin.
    // Sustained force against a run/resistance breaks even an overpowered rod.
    const resisting=Boolean(window?.warning);
    const unsafe=running||(resisting&&window.warningShownAt!==null&&now-window.warningShownAt>=nushiTiming.reaction);
    stepHook(b,mood,equipment,unsafe);
    if(b.reeling){
      if(unsafe){
        b.nushiStrain=(b.nushiStrain||0)+120*(resisting?1.8:clamp(ratio,.85,1.5));
        b.ten+=Math.max(10,14*ratio/equipment.control);
        if(b.nushiStrain>=nushiTiming.breakHold&&!b.practice)b.ten=110;
      }else if(canPull&&!resisting){
        b.ten+=1.4*ratio/equipment.control;
        const strengthGate=clamp((equipment.strength/force-.25)/.8,0,1.5);
        const sand=b.f.id==="hirame"&&!b.sandLifted?.45:1;
        b.retrieval=before+.0105*(equipment.power/20)*strengthGate/(b.distanceFactor||1)*sand;
      }
    }else{
      b.nushiStrain=0;
      b.ten=Math.max(3,b.ten-(running?2.8:4.2)*equipment.control);
    }
    // The fish pays out real line on every rightward run, even after a timely
    // release and beyond the original cast distance. The same pace drives its
    // swimming pose; a camera at the screen edge never stops the distance.
    if(running){
      const meters=escapePace(b,mood,(b.moodTick||0)+1)*.06*(b.reeling?1.5:b.nushiYielded?.85:1);
      b.retrieval=before-meters/Math.max(.1,b.startMeters??20);
    }
    // Starter gear is never sufficient for the nushi, even at the best timing.
    if(!b.practice&&equipment.strength<(minStrength[b.f.id]||0))b.retrieval=Math.min(.6,b.retrieval);
    b.retrieval=Math.min(1,b.retrieval??before);b.retrievalDelta=b.retrieval-before;
    b.ten=clamp(b.ten,3,b.practice?88:110);b.lineSlack=!running&&!window?.warning&&!b.reeling;
    return {running,weak:ratio>1.5,canLand:b.retrieval>=.999};
  }
  return Object.freeze({modes,roles,strengths,fishStrength,minStrength,spoon,lureWeight,rodMethod,equipRod,normalize,grantRod,duplicate,rod,
    nushiTiming,rhythm,endurance,fatigue,hookState,escapePace,remainingMeters,beginWindow,acceptPull,releasePull,windowPhase,shiftWindow,step,newLure,stepLure,stepLureBystanders});
});
