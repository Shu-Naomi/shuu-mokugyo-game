// The rod fight is advanced by the fishing clock, one 120 ms tick at a time.
// A paused game spends neither the telegraph nor the player's input window.
(function(root){
  'use strict';
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const reverse={left:'right',right:'left',up:'up',down:'down'};
  const hazards={
    weed:['沈木と水草','up','anchor','水草に絡んだ'],
    rapid:['早瀬','left','sweep','早瀬に流された'],
    mud:['泥煙','up','anchor','泥に潜られた'],
    reef:['岩礁','up','dive','岩に糸が擦れた'],
    tide:['横潮','right','sprint','潮に乗られた'],
    dark:['暗がり','left','sweep','暗がりに逃げた']
  };
  function terrain(b){
    if(b.offshoreType)return 'tide';
    if(b.mountainType==='underground')return 'dark';
    if(/marsh/i.test(b.mountainType)||b.waterZone==='swamp')return 'mud';
    if(b.waterZone==='river')return 'rapid';
    return b.waterZone==='sea'?'reef':'weed';
  }
  function phase(d,name,ticks){
    d.phase=name;d.duration=ticks;d.elapsed=0;d.progress=0;
  }
  function flash(d,text,kind='good',ticks=10){
    d.notice={text,kind,until:d.tick+ticks,id:++d.serial};
  }
  function win(d,action,perfect){
    d.chain++;d.peak=Math.max(d.peak,d.chain);
    flash(d,(perfect?'PERFECT!  ':'')+action,perfect?'perfect':'good');
    if(perfect)d.hitStop=1;
  }
  // The stamina bar and hit numbers share a 100-point scale. Reeling still
  // tires a fish gradually. Only a discrete hit gets a damage pop-up.
  function stamina(d){return Math.round((1-d.fatigue)*100);}
  function damage(d,points,dir){
    const before=stamina(d);
    // Reserve the last point for the final gesture, including during retries.
    d.fatigue=clamp(d.fatigue+points/100,0,d.boss&&d.phase!=='finish'?.99:1);
    const amount=before-stamina(d);
    if(amount)d.damage={amount,dir,at:d.tick,angle:-Math.PI/4};
  }
  // Ranks are encounter profiles, independent of tackle strength. Even a small
  // leaper keeps its signature. A giant gets more combinations, not a new species.
  const ranks=new Map();
  [
    'moroko funa aji ayu mebaru shirogisu kajika wakasagi dojo oikawa tanago motsugo medaka kamatsuka mahaze aburahaya kawayoshinobori donko juzukakehaze tenagaebi zarigani',
    'koi yamame namazu unagi kasago bora iwana amago isaki ugui kawahagi kawamutsu herabuna sayori gigi bluegill oyanirami akakamasu takabe houraihimeji umazurahagi akaza nishikigoi gonzui harisenbon kanehira hasu tobiuo matsukasauo',
    'bass kurodai suzuki hirame nijimasu ainame madai nigoi raigyo himemasu masaba magochi ishidai utsubo shimaaji ishigakidai akahata kuromejina browntrout laketrout kijihata kokuchibasu mejina maanago biwamasu tachiuo minokasago',
    'buri hiramasa kanpachi shiokakure hoshikagami aouo sougyo itou katsuo suma kihada binnaga shiira akame biwakoounamazu',
    'aosame yoshikirizame oomejirozame itachizame onagazame torafuzame shumokuzame nishiondenzame hoojirozame',
    'nushi streamNushi coastNushi caveNushi',
    'starNushi kurouzu'
  ].forEach((ids,i)=>ids.split(' ').forEach(id=>ranks.set(id,i+1)));
  function rankOf(id){return ranks.get(id)||2;}
  const strikes=[[8,5,8],[15,7,10],[22,9,13]];
  const directions=['left','right','up','down'];
  const counterMoves=['fake','wind','brace'];
  function begin(b,{species,strength,minimum=0,pull=1,meal=1,legend=false,hookMs,seed}){
    const gear=b.equipment,id=b.f.id;
    const rank=b.practice?1:rankOf(id);
    const force=clamp(strength*pull,.35,7.8);
    const distance=clamp((b.startMeters||18)/18,.76,1.4);
    const giant=!b.practice&&(b.specimen?.tierId==='giant'||pull>=1.7);
    const boss=id==='kurouzu'&&!b.practice;
    const d=b.rodDuel={
      terrain:terrain(b),species,easy:rank===1,legend,force,rank,boss,giant,stage:1,
      weak:!b.practice&&gear.strength<minimum,
      // Strong ordinary fish resist underpowered rods until exhausted.
      // Small fish, lessons, legendary limits and the final boss are separate.
      resistance: !b.practice&&!legend&&!minimum&&rank>=3&&rank<=5&&gear.strength>0 ?
        clamp((force-gear.strength*1.30)/force,0,.65) : 0,
      secondWind:false,
      load:clamp((1+force*.12)*meal/Math.sqrt(gear.control),.72,1.95),
      rate:clamp(1+(gear.power-16)*.012,.84,1.36)/((28+force*19)*Math.sqrt(distance))*
        (boss?.39:[0,1,1,.89,.70,.53,.53,.47][rank]),
      armor:boss?.18:[0,1,1,1,.57,.36,.30,.24][rank],
      event:'basic',name:'寄せる',motion:'sweep',dir:null,chain:0,peak:0,justChain:0,
      tick:0,serial:0,cycle:0,part:0,total:1,answer:null,fatigue:0,feedReady:0,
      finale:false,vortexCleared:false,finalHits:0,required:4,attempt:0,lock:0,hitStop:0,
      seed:(seed??Math.floor(Math.random()*4294967296))>>>0,zone:-1,
      exhausted:false,chased:false,leadTicks:0,justStart:0,justEnd:0,hits:0,struckAt:-1,windowKind:'safe',
      memory:{early:[],triples:[]},read:'',feint:false,stunned:false,ultimate:false,
      bendX:0,bendY:0,damage:null
    };
    if(d.resistance){
      d.resistAt=.93-.38*d.resistance;
      d.rate*=1-.65*d.resistance;
      d.armor*=1-.55*d.resistance;
      d.load*=1+.36*d.resistance;
    }
    phase(d,'calm',b.whiteShark?22:legend?14:12);
    if(hookMs>=0&&hookMs<=480){
      win(d,'アワセ',true);
      damage(d,Math.round(10*d.armor),null);
    }
    b.retrieval=0;b.retrievalDelta=0;b.ten=clamp(b.ten||18,3,90);
    return d;
  }
  function choose(d,count){
    d.seed=(Math.imul(1664525,d.seed)+1013904223)>>>0;
    return Math.floor(d.seed/4294967296*count);
  }
  // Only completed choices enter these short, per-fight histories. Roll each
  // response before showing the tell. Drawing and pointer moves never reroll.
  function observe(history,value){
    history.push(value?1:0);
    if(history.length>4)history.shift();
  }
  function repeated(history){return history.reduce((sum,n)=>sum+n,0)>=2;}
  function planOpening(d){
    d.windowKind='safe';
    if(d.rank<5||d.finale||d.event==='counter'||d.stunned||d.ultimate||
       (d.boss&&d.stage===1)||d.cycle<=1)return;
    const learned=repeated(d.memory.triples);
    const roll=choose(d,100);
    if(roll<(learned?78:34)+(d.stage===3?8:0)){
      d.windowKind=roll<(learned?18:9)?'counter':'risk';
      d.read=learned?'連斬読み':'';
    }
  }
  function rush(d,available){
    d.dir=available[choose(d,available.length)];
    d.motion=d.dir==='down'?'dive':d.dir==='up'?'leap':'sprint';
  }
  function telegraph(b){
    const d=b.rodDuel,first=d.cycle===1&&d.part===0&&!d.finale;
    const reveal=first||d.event==='maelstrom'&&!d.part;
    const bonus=Math.min(4,b.calmBoost||0);
    const retry=d.finale?Math.min(4,d.attempt):0;
    const high=d.rank>=5;
    const base=d.finale?(d.part?7:10):reveal?(d.easy?14:d.legend?11:12):
      d.easy?12:d.rank>=4?(d.stage===3?7:8):d.part?8:9;
    // No input is due behind a banner. The extra beats are outside the
    // actual read: allow the nose to settle, then open the gold window.
    const intro=d.boss&&(first||(d.event==='maelstrom'&&!d.part&&!d.maelstromSeen));
    if(intro&&d.event==='maelstrom')d.maelstromSeen=true;
    d.leadTicks=intro?5:0;
    d.side=b.facing===-1?-1:1;
    let read=base+choose(d,reveal?2:high?4:3)+bonus+retry+(d.boss?2:0);
    // A reroll must never cancel the extra time granted for a retry.
    if(d.finale&&!d.part){
      d.firstRushTicks??=read-retry;
      read=d.firstRushTicks+retry;
    }
    const ticks=d.leadTicks+read;
    const width=(d.easy?5:reveal?4:high?2:3)+Math.floor((bonus+retry)/2)+(d.boss?1:0);
    const latest=ticks-width;
    // A learned windup delays the strike as well as the approach. The eye
    // and the gold window still use the same committed clock.
    const held=d.boss&&d.read==='早押し読み';
    const minimum=held?6:d.boss||reveal?5:3;
    const earliest=Math.min(latest,d.leadTicks+Math.max(minimum,Math.round(read*.26)));
    d.zone=d.zone<0?choose(d,3):(d.zone+1+choose(d,2))%3;
    const start=Math.round(earliest+(latest-earliest)*d.zone/2);
    d.justStart=start/ticks;d.justEnd=(start+width)/ticks;
    d.feint=false;d.chased=false;
    phase(d,'tell',ticks);
  }
  function wave(b){
    const d=b.rodDuel;
    d.part=0;d.total=1;
    if(d.finale){
      d.event='vortex';d.name='深淵喰らい';d.total=5;
      return rush(d,directions);
    }
    const turn=d.cycle++%3;
    const signature=turn===0||d.awakened||b.practice||d.easy;
    const max=[0,1,2,3,3,4,4,5][d.rank]+(d.giant?1:0);
    if(d.boss&&d.stage>=2){
      d.event=d.stage===2?'maelstrom':'rage';
      d.name=d.stage===2?'黒潮大渦':'逆鱗連牙';
      d.total=d.stage+1+choose(d,3);
      rush(d,directions);
    }else if(signature){
      d.event='species';d.name=d.species.name;d.motion=d.species.motion;
      d.dir=d.species.dir;
      const count=b.practice?1:d.species.repeat;
      d.total=d.boss?2+choose(d,2):count+choose(d,Math.max(1,max+1-count));
      if(d.awakened){
        d.total=Math.min(6,Math.max(count+1,d.total+1));
        d.name='真・'+d.name;d.awakened=false;
      }
    }else if(turn===1){
      d.event='terrain';
      [d.name,d.dir,d.motion]=hazards[d.terrain];
      if(d.dir!=='up')d.dir=b.x>50?'right':'left';
      if(d.rank>=4)d.total=d.boss?2+choose(d,2):2+choose(d,Math.min(3,max-1));
    }else{
      d.event='flurry';d.name='連続攻撃';
      d.total=d.boss?2+choose(d,2):2+choose(d,Math.max(1,max-1));
      rush(d,directions);
    }
  }
  function tell(b,next=false){
    const d=b.rodDuel;
    d.answer=null;d.lock=0;d.missed=false;d.hits=0;d.read='';d.windowKind='safe';
    if(d.boss)d.side=b.facing===-1?-1:1;
    if(!next)wave(b);
    else if(d.event==='species'&&d.part<d.species.repeat)d.dir=reverse[d.dir];
    else{
      if(!d.finale&&d.event!=='maelstrom'&&d.event!=='rage'){
        d.event='flurry';d.name='追い打ち';
      }
      rush(d,directions.filter(key=>key!==d.dir));
    }
    // Preserve the complete journal opener. For a feint, the true direction
    // is already committed; biting on the decoy never changes it.
    const teach=d.cycle===1&&d.event==='species';
    const heavy=d.rank===2&&(d.species.motion==='anchor'||b.f.id==='namazu');
    const adapt=d.rank>=4&&!teach&&!d.finale;
    const early=adapt&&repeated(d.memory.early);
    if(!d.finale&&!teach&&((heavy&&!d.part)||(adapt&&choose(d,100)<(early?48:9)))){
      d.read=early?'早押し読み':'';
      return phase(d,'wind',4+choose(d,4));
    }
    if(!teach&&d.rank>=5&&(!d.finale||d.part===2)&&
       choose(d,100)<(d.stage===3?34:20)){
      d.realDir=d.dir;d.dir=reverse[d.dir]===d.dir?(d.dir==='up'?'down':'up'):reverse[d.dir];
      d.feint=true;
      return phase(d,'fake',5);
    }
    telegraph(b);
  }
  function pending(d){
    return !d.answer&&((d.phase==='tell'&&d.elapsed>=(d.leadTicks||0))||
      (d.phase==='run'&&d.elapsed<=1));
  }
  function just(d){return !d.answer&&d.phase==='tell'&&d.progress>=d.justStart&&d.progress<d.justEnd;}
  function canFlick(b,starting=false){
    const d=b?.rodDuel;
    if(!d||b.pausedAt||b.awaitFightRelease||(!starting&&d.struckAt===d.tick))return false;
    if(d.phase==='finish')return true;
    if(d.finale||d.exhausted||d.hits>=3||stamina(d)<=(d.boss?1:0)||d.windowKind==='counter'||(d.weak&&b.retrieval>=.59))return false;
    if(d.phase==='calm')return d.cycle!==0||d.elapsed>=6;
    if(d.phase==='open')return true;
    return (d.phase==='tell'||d.phase==='run')&&d.answer==='turn'&&d.part+1===d.total;
  }
  function resetChain(d){d.chain=0;d.justChain=0;}
  function brace(d){
    d.windowKind='counter';d.answer=null;d.name='反撃注意';d.motion='rush';
    d.hits=0;d.lock=0;d.missed=false;
    rush(d,directions);phase(d,'brace',5);
  }
  function flick(b,dir,angle){
    if(!canFlick(b)||!Object.hasOwn(reverse,dir))return false;
    const d=b.rodDuel,guarded=d.answer==='turn',perfect=guarded&&d.boost>1;
    d.struckAt=d.tick;
    if(d.phase==='finish'){
      damage(d,100,dir);
      Object.assign(d.damage,{strike:3,perfect:true,angle:Number.isFinite(angle)?angle:-Math.PI/4});
      d.vortexCleared=true;d.finale=false;d.name='黒渦を制した！';d.event='victory';
      d.hits=3;b.ten=5;b.reeling=false;
      flash(d,'深淵を一閃！','breakthrough',12);d.notice.effect='finish';
      phase(d,'victory',17);
      return true;
    }
    if(d.windowKind==='risk'&&d.hits===2){
      observe(d.memory.triples,true);resetChain(d);
      b.retrieval=Math.max(0,b.retrieval-.065);b.ten+=22*d.load;
      flash(d,'欲張った！ 糸を奪われた','miss',7);d.notice.effect='punish';
      brace(d);
      return true;
    }
    if(!d.hits&&guarded&&d.species.tactic==='chase'&&(d.phase!=='open'||d.elapsed<5))d.chased=true;
    const points=strikes[perfect?2:guarded?1:0][d.hits];
    const bonus=d.event==='counter'&&perfect?1.65:d.stunned?1.25:1;
    damage(d,Math.max(1,Math.round(points*d.armor*bonus)),dir);
    d.damage.strike=++d.hits;
    d.damage.perfect=perfect;
    d.damage.angle=Number.isFinite(angle)?angle:-Math.PI/4;
    d.bendX=dir==='left'?-1:dir==='right'?1:0;
    d.bendY=dir==='up'?-1:dir==='down'?1:0;
    const first=perfect?'ジャスト反撃！':guarded?'反撃！':'フリック！';
    flash(d,d.hits===1?first:d.hits===2?'２連斬！':'３連斬！',perfect?'perfect':'good',7);
    d.notice.effect=d.hits===1?(perfect?'riposte':'slash'):'slash'+d.hits;
    if(d.hits===3){
      d.hitStop=1;d.advance=(perfect?.052:.032)*(d.rank>=5?.65:1)*bonus;
      b.ten=Math.max(3,b.ten-12);
    }
    return true;
  }
  function counter(b,key){
    const d=b.rodDuel;
    if(!d||b.pausedAt||['land','shift','final','finish','victory'].includes(d.phase)||d.tick<d.lock)return false;
    const feed=key==='feed',perfect=just(d);
    if(feed){
      if(d.weak&&d.tick<d.releaseUntil)return 'release';
      if(d.tick<d.feedReady)return false;
      if(d.weak)d.releaseUntil=d.tick+24;
      if(!pending(d)&&b.ten<18&&!d.weak){flash(d,'張りは十分ゆるいよ','info',7);return false;}
      d.feedReady=d.tick+6;
      b.ten=Math.max(3,b.ten-36);
      if(!perfect&&!d.finale)b.retrieval=Math.max(0,b.retrieval-.026);
      d.bendY=1;
      if(!pending(d)){flash(d,d.weak?'もう一度 B で逃がす':'糸を送った','feed');return true;}
    }else{
      if(!Object.hasOwn(reverse,key))return false;
      const premature=counterMoves.includes(d.phase);
      if(!pending(d)&&!premature)return false;
      d.bendX=key==='left'?-1:key==='right'?1:0;
      d.bendY=key==='up'?-1:key==='down'?1:0;
      if(premature||key!==d.dir){
        resetChain(d);d.lock=d.tick+2;d.missed=true;
        b.ten+=d.rank>=5?18:7;
        const message=d.boss?(premature?'早い！ 目の光を待とう':'逆だ！ 鼻先を見よう'):
          (premature?'早い！ 矢印を待とう':'逆だ！ 矢印の方向へ');
        flash(d,message,'miss',5);
        return true;
      }
    }
    const accurate=perfect&&!d.missed;
    d.answer=feed?'feed':'turn';
    const ahead=!feed&&d.phase==='tell'&&d.progress<d.justStart;
    if(!d.finale)observe(d.memory.early,ahead);
    d.boost=accurate?(d.rank>=4?1.55:1.3):feed?.7:1;
    b.ten=Math.max(3,b.ten-(accurate?20:d.rank>=5?2:10));
    if(!feed||accurate){
      if(d.finale)d.finalHits++;
      win(d,feed?'糸送り':'ガード！',accurate);
      if(!feed)d.notice.effect=accurate?'parry':'guard';
      d.justChain=accurate?d.justChain+1:0;
      if(accurate&&!d.finale){
        // A perfect input takes line immediately, offsetting time spent waiting
        // for gold. Missing the gold is survivable but does not cancel all load.
        if(!feed)d.advance=(d.rank>=5?.008:.02)*(d.event==='counter'?2:1);
        if(d.justChain%5===3){
          d.stunned=true;
          flash(d,'３連ジャスト！ 体勢崩し','perfect',7);d.notice.effect='stun';
        }else if(d.justChain%5===0){
          d.ultimate=true;
          d.advance=(d.advance||0)+(d.rank>=5?.045:.08);
          damage(d,Math.round(32*d.armor),d.dir);
          flash(d,'５連ジャスト！ 必殺・潮返し','breakthrough',9);d.notice.effect='ultimate';
        }
      }
      if(!feed&&d.rank>=5&&!accurate&&!d.finale){
        b.ten+=(ahead?9:6)*d.load;
        if(ahead)b.retrieval=Math.max(0,b.retrieval-.006);
      }
      if(d.part+1===d.total)planOpening(d);
    }else{
      resetChain(d);flash(d,'糸を送ってしのいだ','feed');
    }
    return true;
  }
  function lastStand(d){
    if(d.secondWind)return finalRush(d);
    d.secondWind=true;
    d.exhausted=false;d.fatigue=0;d.advance=0;d.damage=null;d.damageUntil=d.tick;
    d.hits=0;d.answer=null;d.dir=null;d.notice=null;d.lock=0;
    d.stunned=false;d.ultimate=false;d.windowKind='safe';d.read='';
    d.event='revive';d.name='最後の抵抗！ HP全回復';
    phase(d,'shift',18);
  }
  function finalRush(d){
    d.exhausted=false;d.finale=true;d.event='vortex';d.motion='rush';d.name='深淵喰らい';
    d.dir=null;d.answer=null;d.notice=null;d.part=0;d.total=5;d.finalHits=0;
    d.hits=0;d.read='';d.windowKind='safe';d.feint=false;
    phase(d,'final',18);
  }
  // Each signature has a different best time to switch from attacks to
  // winding. The follow-up directions may vary, but the species never does.
  function reelBonus(d){
    if(d.phase!=='open'||d.answer!=='turn'||d.exhausted)return false;
    if(d.windowKind==='risk')return d.hits===2;
    switch(d.species.tactic){
      case 'lift':return d.elapsed<6;
      case 'land':return d.elapsed>=5;
      case 'pair':return d.hits===2;
      case 'chase':return d.chased;
      default:return false;
    }
  }
  // At zero stamina no ordinary fish may ready another attack. Hold the
  // opening until the player winds it in. Weak tackle still stops at 60%.
  // Black Current loses speed before its final rush but keeps its last HP.
  function slowDown(b){
    const d=b.rodDuel;
    if(d.exhausted||d.finale||d.phase==='land'||d.phase==='victory')return;
    if(d.boss&&!d.weak){
      if(d.stage!==3 || (d.secondWind && stamina(d)>1))return;
      if(d.phase==='open'&&d.answer){
        const replied=d.hits===(d.windowKind==='risk'?2:3);
        if(stamina(d)>1&&(b.retrieval<limit(b)-.10||(!replied&&d.elapsed<d.duration-1)))return;
      }else if(d.phase!=='calm'||b.retrieval<limit(b))return;
    }else if(stamina(d)>0)return;
    d.exhausted=true;d.event='spent';d.name='失速';d.answer=null;d.dir=null;
    d.feint=false;d.windowKind='safe';d.read='';d.lock=0;
    phase(d,'open',9);
  }
  function endOpening(b){
    const d=b.rodDuel;
    if(d.phase==='open'||d.phase==='calm')observe(d.memory.triples,d.hits===3);
    d.stunned=false;d.ultimate=false;
    d.hits=0;d.read='';d.answer=null;d.windowKind='safe';
    // Finish any promised counter before changing phase. No phase can skip
    // the following phase, even with an upgraded rod or a finishing strike.
    const change=d.boss?(d.stage===1&&d.fatigue>=.30||d.stage===2&&d.fatigue>=.70):
      d.rank>=6&&d.stage===1&&d.fatigue>=.50;
    if(change){
      d.stage++;d.awakened=!d.boss;
      d.name=d.boss?(d.stage===2?'深海の暴君':'黒渦の逆鱗'):'覚醒・'+d.species.name;
      d.dir=null;d.notice=null;d.event='shift';
      return phase(d,'shift',d.boss?14:10);
    }
    if(d.boss&&d.stage===3&&!d.weak&&b.retrieval>=limit(b)&&
       (!d.secondWind||stamina(d)<=1))return lastStand(d);
    tell(b);
  }
  function nextPhase(b){
    const d=b.rodDuel;
    if(d.phase==='calm'||d.phase==='open')return endOpening(b);
    if(d.phase==='shift'||d.phase==='final')return tell(b);
    if(d.phase==='fake'){d.dir=d.realDir;return telegraph(b);}
    if(d.phase==='wind')return telegraph(b);
    if(d.phase==='brace'){
      d.part=0;d.total=1;d.event='counter';d.name='逆襲';d.windowKind='safe';d.read='';
      return telegraph(b);
    }
    if(d.phase==='tell')return phase(d,'run',d.answer?2:d.easy?5:6);
    if(d.phase==='finish'){
      resetChain(d);d.attempt++;
      finalRush(d);flash(d,'魚をフリックして決めよう','info',10);return;
    }
    if(d.phase==='victory'){b.retrieval=1;return phase(d,'land',1);}
    if(d.phase==='run'){
      if(!d.answer){
        resetChain(d);
        flash(d,d.event==='terrain'?hazards[d.terrain][3]:'走られた！','miss',7);
      }
      if(d.part+1<d.total){d.part++;return tell(b,true);}
      if(d.finale){
        if(d.finalHits<d.required){
          d.attempt++;finalRush(d);
          flash(d,'もう一度！ ５回中４回決めよう','info',11);return;
        }
        d.name='最後の一撃';d.answer=null;d.notice=null;d.dir=null;
        return phase(d,'finish',22);
      }
      if(d.windowKind==='counter')return brace(d);
      if(d.answer)return phase(d,'open',12+(d.stunned?4:0)+(d.rank>=4?2:0));
      return phase(d,'calm',d.easy?12:8);
    }
  }
  function limit(b){return Math.max(0,1-5/Math.max(1,b.startMeters));}
  function step(b){
    const d=b.rodDuel;
    d.tick++;
    if(d.hitStop){d.hitStop--;return 'stop';}
    if(d.phase==='land')return 'land';
    // A last-tick flick can exhaust the fish just before its next move.
    slowDown(b);
    d.elapsed=Math.min(d.elapsed+1,d.duration);
    d.progress=d.elapsed/d.duration;
    if(d.exhausted){
      if(d.boss&&!d.weak&&d.elapsed>=d.duration&&b.retrieval>=limit(b))lastStand(d);
    }else if(d.elapsed>=d.duration||(d.answer&&d.phase==='tell'))nextPhase(b);
    if(d.phase==='land')return 'land';
    const running=d.phase==='run',open=d.phase==='open',active=d.phase==='calm'||open;
    const previous=b.retrieval,shocked=running&&!d.answer;
    const suspended=['shift','final','finish','victory'].includes(d.phase)||
      (d.phase==='tell'&&d.elapsed<d.leadTicks);
    let distance=d.advance||0;d.advance=0;
    if(shocked){
      const terrain=d.event==='terrain';
      const abrasion=terrain&&['weed','reef'].includes(d.terrain);
      const drag=terrain&&['mud','rapid','tide'].includes(d.terrain);
      const strain=d.boss?5.3:[0,.95,1.8,1.8,3.65,4.25,5,5][d.rank];
      b.ten+=d.load*strain*(b.reeling?3.6:1)*(abrasion?1.36:1);
      distance-=(d.easy?.002:d.rank>=5?.006:.004)*(drag?2:1);
      if(terrain&&d.terrain==='dark')d.fatigue-=.018;
    }else if(!suspended&&b.reeling){
      const gain=d.exhausted?4.6:open?1.63*d.boost*(reelBonus(d)?1.55:1):
        active?1:d.answer?.68:d.easy?.52:.18;
      distance+=d.rate*gain*(1+d.fatigue*.36+Math.min(6,d.chain)*.046);
      b.ten+=d.load*(open?-.55:active?.72:d.answer?.38:d.easy?.86:2.05);
    }else{
      b.ten-=d.rank>=5?(active?.65:.38):1.85;
      if(active&&d.rank<4){if(stamina(d)>0)d.fatigue-=.006;distance-=open?0:.0008;}
    }
    d.fatigue=clamp(d.fatigue+Math.max(0,distance)*(d.rank>=4?.32:.53),0,1);
    b.ten=clamp(b.ten,3,b.practice?88:110);
    if(b.ten>=100)return 'break';
    b.retrieval=clamp(previous+distance,0,d.weak?.6:1);
    if(b.f.id==='hirame'&&!b.sandLifted&&(b.retrieval>=.1||d.answer==='turn')){
      b.sandLifted=true;b.liftTick=b.swimTick;
    }
    if(d.resistance && !d.exhausted && !d.weak){
      // At the end of the line, winding still expends stamina. Keep a
      // visible last stretch to reel in after the fish is spent.
      b.retrieval=Math.min(b.retrieval,d.resistAt);
    }
    if(d.rank>=6&&!d.boss&&!d.weak){
      d.fatigue=Math.max(d.fatigue,.86*b.retrieval);
    }
    if(d.boss&&!d.weak&&d.phase!=='victory'){
      // Winding and slashing both tire the boss. A cautious player still
      // reaches both thresholds. Keep the last five metres for the finisher.
      b.retrieval=d.finale?limit(b):Math.min(limit(b),b.retrieval);
      // The first health bar can follow distance. Applying that floor again
      // after the comeback would immediately erase 81 of the recovered HP.
      d.fatigue=d.secondWind ? Math.min(.99,d.fatigue) :
        Math.min(.99,Math.max(d.fatigue,limit(b) ? .81*b.retrieval/limit(b) : .81));
    }
    b.retrievalDelta=b.retrieval-previous;
    if(b.retrieval>=1){phase(d,'land',1);return 'land';}
    slowDown(b);
    d.bendX*=.8;d.bendY*=.8;
    return 'move';
  }
  // The seven native yaw poses run from right profile (0), through head-on
  // (3), to left profile (6). Keep the vertical turn on one flank throughout.
  function readPose(d,course,fraction=0,reduced=false){
    if(!d?.boss)return null;
    const fake=d.phase==='fake',run=d.phase==='run',tell=d.phase==='tell';
    const lead=tell?(d.leadTicks||0):0;
    if(!(fake||run||tell)||d.elapsed<lead)return null;
    const t=d.elapsed-lead+clamp(fraction,0,1);
    const ease=n=>{const u=clamp(n,0,1);return u*u*(3-2*u);};
    const side=d.dir==='left'?-1:d.dir==='right'?1:0;
    const rise=d.dir==='up'?-1:d.dir==='down'?1:0;
    const flank=side||d.side||(course>3?-1:1);
    const yaw=rise ? .45 : .12;
    const target=flank<0?6-yaw:yaw;
    // A feint coils and falls back without striking. Hold a real charge
    // through both late guard ticks, even while changing swimming course.
    const power=reduced ? 1 : fake ? .86*Math.sin(Math.PI*clamp(t/d.duration,0,1)):
      run?1-ease(d.answer?t/2:(t-2)/(d.duration-2)):ease(t/2.7);
    const glint=just(d);
    const drive=run ? (d.answer ? -.5 : 1) : fake ? 0 : ease((t+lead-d.justStart*d.duration+.4)/1.1);
    const thrust=reduced?0:power*(drive*19-5);
    const bend=reduced?0:power*flank*(1.16-2.38*drive+.22*Math.sin(t*1.6));
    return {reading:true,frame:course+(target-course)*power,
      angle:flank*(rise?rise*65:-4)*power,bend,x:side*thrust,y:rise*thrust,
      approach:reduced?0:.085*power,power,glint};
  }
  // Compute the fish's swimming thrust separately from the spring of the line.
  function course(b){
    const d=b.rodDuel;
    const sign=d.dir==='left'?1:d.dir==='right'?-1:0;
    const run=d.phase==='run',tell=d.phase==='tell';
    const effort=(1-d.fatigue*.5)*(d.answer?-.45:1);
    const vertical=d.motion==='leap'?-1:d.dir==='up'||d.dir==='down'?1:0;
    const kick=d.motion==='rush'?5.3:d.motion==='coil'?2.8:4.2;
    const surge=run?kick*effort:d.feint?2.4:tell?-.7:0;
    const sway=d.motion==='coil'?Math.sin(d.tick*1.4)*1.6:Math.sin(d.tick*.31)*.6;
    b.targetVx=sign?sign*surge:sway;
    b.targetVy=d.feint?(d.dir==='up'?2.5:d.dir==='down'?-2.5:0):vertical?vertical*surge:(run?sway:Math.cos(d.tick*.38)*.48);
    if(d.finale||d.phase==='victory'){b.targetVx=(50-b.x)*.22;b.targetVy=(43-b.y)*.22;}
    if(d.boss&&(pending(d)||run||d.feint)){
      // Follow the nose (including through the last five metres). A parry
      // sends the fish recoiling down its actual axis of approach.
      const forward=d.feint?1.4:run?kick*effort:just(d)?3.5:1.1;
      b.targetVx=-sign*forward;
      b.targetVy=sign?0:(d.dir==='up'?-1:1)*forward;
    }
    const spent=d.exhausted||d.phase==='land';
    // Keep the original facing through a short tail-first kick. The shared
    // movement step increments moodTick before the first frame is painted.
    const prawn=b.f.id==='tenagaebi'&&!spent;
    const kickBack=prawn&&run&&!b.turning;
    if(prawn){
      const push=kickBack?(d.answer?1.6:3.4)*Math.max(0,1-d.elapsed*.26):0;
      b.targetVx=-(b.facing||1)*push;
      b.targetVy=-.15*push;
      if(kickBack)b.moodTick=d.elapsed;
    }
    if(spent)b.targetVx=b.targetVy=0;
    b.calm=!run||!!d.answer;
    Object.assign(b.mood,{motion:kickBack?'tailflip':'rod',calm:b.calm,danger:!b.calm,name:d.name});
  }
  root.ShuRodDuel=Object.freeze({begin,rankOf,terrain,step,counter,pending,just,readPose,course,reelBonus,stamina,canFlick,flick});
  if(typeof module==='object'&&module.exports)module.exports=root.ShuRodDuel;
})(globalThis);
