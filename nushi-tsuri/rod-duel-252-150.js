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
    d.fatigue=clamp(d.fatigue+points/100,0,1);
    const amount=before-stamina(d);
    if(amount)d.damage={amount,dir,at:d.tick};
  }
  function canFlick(b){
    const d=b?.rodDuel;
    if(!d||b.pausedAt||b.awaitFightRelease||d.finale||d.flicked||!stamina(d)||
       (d.weak&&b.retrieval>=.59))return false;
    // A guard on the last arrow opens the counter immediately. The same
    // opening lasts into 'open', even if the player guarded very early.
    if(d.phase==='calm')return d.cycle!==0||d.elapsed>=6;
    if(d.phase==='open')return true;
    return (d.phase==='tell'||d.phase==='run')&&d.answer==='turn'&&d.part+1===d.total;
  }
  function flick(b,dir,angle){
    if(!canFlick(b)||!Object.hasOwn(reverse,dir))return false;
    const d=b.rodDuel,guarded=d.answer==='turn',perfect=guarded&&d.boost>1;
    d.flicked=true;
    damage(d,perfect?22:guarded?15:8,dir);
    d.damage.perfect=perfect;
    d.damage.angle=Number.isFinite(angle)?angle:-Math.PI/4;
    d.bendX=dir==='left'?-1:dir==='right'?1:0;
    d.bendY=dir==='up'?-1:dir==='down'?1:0;
    flash(d,perfect?'ジャスト反撃！':guarded?'反撃！':'フリック！',perfect?'perfect':'good',7);
    d.notice.effect=perfect?'riposte':'slash';
    d.hitStop=1;
    return true;
  }
  function begin(b,{species,strength,minimum=0,pull=1,meal=1,legend=false,hookMs}){
    const gear=b.equipment;
    const force=clamp(strength*pull,.35,7.8);
    const easy=b.practice||strength<=1.15;
    const distance=clamp((b.startMeters||18)/18,.76,1.4);
    const d=b.rodDuel={
      terrain:terrain(b),species,easy,legend,force,
      weak:!b.practice&&gear.strength<minimum,
      load:clamp((1+force*.12)*meal/Math.sqrt(gear.control),.72,1.95),
      rate:clamp(1+(gear.power-16)*.012,.84,1.36)/((28+force*19)*Math.sqrt(distance)),
      event:'basic',name:'寄せる',motion:'sweep',dir:null,chain:0,peak:0,
      tick:0,serial:0,cycle:0,part:0,total:1,answer:null,fatigue:0,feedReady:0,
      finale:false,vortexCleared:false,finalHits:0,attempt:0,lock:0,hitStop:0,
      readyTicks:(easy?18:legend?12:15)+Math.min(4,b.calmBoost||0),
      bendX:0,bendY:0,flicked:false,damage:null
    };
    phase(d,'calm',legend||b.whiteShark?22:15);
    if(hookMs>=0&&hookMs<=480){
      win(d,'アワセ',true);
      damage(d,10,null);
    }
    b.retrieval=0;b.retrievalDelta=0;b.ten=clamp(b.ten||18,3,90);
    return d;
  }
  function tell(b,next=false){
    const d=b.rodDuel;
    d.answer=null;d.lock=0;d.missed=false;d.flicked=false;
    if(!next){d.part=0;d.total=1;}
    if(d.finale){
      d.event='vortex';d.name='黒潮大渦';d.total=3;
      d.dir=(d.attempt%2?['right','down','left']:['left','down','right'])[d.part];
      d.motion=d.part===1?'dive':'rush';
    }else if(next){
      d.dir=reverse[d.dir];
    }else{
      const turn=d.cycle++%3;
      if(turn===0||d.easy){
        d.event='species';d.name=d.species.name;d.motion=d.species.motion;
        d.dir=d.species.dir;d.total=d.easy?1:d.species.repeat;
      }else if(turn===1){
        d.event='terrain';
        [d.name,d.dir,d.motion]=hazards[d.terrain];
        if(d.dir!=='up')d.dir=b.x>50?'right':'left';
      }else{
        d.event='basic';d.name='横走り';d.motion='sprint';d.dir=b.x>50?'right':'left';
      }
    }
    phase(d,'tell',d.finale?11+Math.min(6,d.attempt*2):d.readyTicks);
  }
  function pending(d){return !d.answer&&(d.phase==='tell'||(d.phase==='run'&&d.elapsed<=2));}
  function just(d){return pending(d)&&(d.phase==='run'||d.progress>=.64);}
  function counter(b,key){
    const d=b.rodDuel;
    if(!d||d.phase==='land'||d.phase==='final'||d.tick<d.lock)return false;
    const feed=key==='feed',perfect=just(d);
    if(feed){
      if(d.weak&&d.tick<d.releaseUntil)return 'release';
      if(d.tick<d.feedReady)return false;
      if(d.weak)d.releaseUntil=d.tick+24;
      if(!pending(d)&&b.ten<18&&!d.weak){flash(d,'張りは十分ゆるいよ','info',7);return false;}
      d.feedReady=d.tick+6;
      b.ten=Math.max(3,b.ten-36);
      if(!perfect)b.retrieval=Math.max(0,b.retrieval-.026);
      d.bendY=1;
      if(!pending(d)){flash(d,d.weak?'もう一度 B で逃がす':'糸を送った','feed');return true;}
    }else{
      if(!pending(d)||!Object.hasOwn(reverse,key))return false;
      d.bendX=key==='left'?-1:key==='right'?1:0;
      d.bendY=key==='up'?-1:key==='down'?1:0;
      if(key!==d.dir){
        d.chain=0;d.lock=d.tick+3;d.missed=true;
        b.ten=Math.min(96,b.ten+7);
        flash(d,'逆だ！ 矢印の方向へ','miss',5);return true;
      }
    }
    const accurate=perfect&&!d.missed;
    d.answer=feed?'feed':'turn';
    d.boost=accurate?1.3:feed?.7:1;
    b.ten=Math.max(3,b.ten-(accurate?20:10));
    if(!feed||accurate){
      if(d.finale)d.finalHits++;
      win(d,feed?'糸送り':'ガード！',accurate);
      if(!feed)d.notice.effect=accurate?'parry':'guard';
    }else{
      d.chain=0;flash(d,'糸を送ってしのいだ','feed');
    }
    return true;
  }
  function nextPhase(b){
    const d=b.rodDuel;
    if(d.phase==='calm'||d.phase==='final')return tell(b);
    if(d.phase==='tell')return phase(d,'run',d.easy?5:7);
    if(d.phase==='run'){
      if(!d.answer){
        d.chain=0;
        flash(d,d.event==='terrain'?hazards[d.terrain][3]:'走られた！','miss',7);
      }
      if(d.part+1<d.total){d.part++;return tell(b,true);}
      if(d.finale){
        if(d.finalHits<2){
          d.finalHits=0;d.attempt++;d.part=0;
          flash(d,'もう一度！ ３回中２回決めよう','info',11);
          return phase(d,'final',13);
        }
        d.finale=false;d.vortexCleared=true;d.event='basic';damage(d,100,null);
        b.ten=5;d.boost=1.65;flash(d,'黒潮大渦を突破！','breakthrough',15);
        return phase(d,'open',30);
      }
      if(d.answer)return phase(d,'open',15+Math.round(d.fatigue*6));
      return phase(d,'calm',d.easy?17:10);
    }
    if(d.phase==='open')tell(b);
  }
  function step(b){
    const d=b.rodDuel;
    d.tick++;
    if(d.hitStop){d.hitStop--;return 'stop';}
    if(d.phase==='land')return 'land';
    d.elapsed++;
    d.progress=clamp(d.elapsed/d.duration,0,1);
    if(d.elapsed>=d.duration)nextPhase(b);
    const running=d.phase==='run',open=d.phase==='open',active=d.phase==='calm'||open;
    const previous=b.retrieval,shocked=running&&!d.answer;
    let distance=0;
    if(shocked){
      const terrain=d.event==='terrain';
      const abrasion=terrain&&['weed','reef'].includes(d.terrain);
      const drag=terrain&&['mud','rapid','tide'].includes(d.terrain);
      b.ten+=d.load*(d.easy?.95:1.8)*(b.reeling?3.6:1)*(abrasion?1.36:1);
      distance=-(d.easy?.002:.004)*(drag?2:1);
      if(terrain&&d.terrain==='dark')d.fatigue-=.018;
    }else if(d.phase!=='final'&&b.reeling){
      const gain=open?1.63*d.boost:active?1:d.answer?.68:d.easy?.52:.18;
      distance=d.rate*gain*(1+d.fatigue*.36+Math.min(6,d.chain)*.046);
      b.ten+=d.load*(open?-.55:active?.72:d.answer?.38:d.easy?.86:2.05);
      d.fatigue+=distance*.53;
    }else{
      b.ten-=1.85;
      if(active){d.fatigue-=.006;distance=open?0:-.0008;}
    }
    d.fatigue=clamp(d.fatigue,0,1);
    b.ten=clamp(b.ten,3,b.practice?88:110);
    if(b.ten>=100)return 'break';
    b.retrieval=clamp(previous+distance,0,d.weak?.6:1);
    if(b.f.id==='hirame'&&!b.sandLifted&&(b.retrieval>=.1||d.answer==='turn')){
      b.sandLifted=true;b.liftTick=b.swimTick;
    }
    if(b.f.id==='kurouzu'&&!d.weak&&!d.vortexCleared){
      const threshold=Math.max(0,1-5/Math.max(1,b.startMeters));
      if(!d.finale&&b.retrieval>=threshold){
        d.finale=true;d.event='vortex';d.motion='rush';d.name='黒潮大渦';
        d.dir=null;d.answer=null;d.notice=null;
        phase(d,'final',18);
      }
      if(d.finale)b.retrieval=threshold;
    }
    b.retrievalDelta=b.retrieval-previous;
    if(b.retrieval>=1){phase(d,'land',1);return 'land';}
    d.bendX*=.8;d.bendY*=.8;
    return 'move';
  }
  // Compute the fish's swimming thrust separately from the spring of the line.
  function course(b){
    const d=b.rodDuel;
    const sign=d.dir==='left'?1:d.dir==='right'?-1:0;
    const run=d.phase==='run',tell=d.phase==='tell';
    const effort=(1-d.fatigue*.5)*(d.answer?-.45:1);
    const vertical=d.motion==='leap'?-1:d.dir==='up'||d.dir==='down'?1:0;
    const kick=d.motion==='rush'?5.3:d.motion==='coil'?2.8:4.2;
    const surge=run?kick*effort:tell?-.7:0;
    const sway=d.motion==='coil'?Math.sin(d.tick*1.4)*1.6:Math.sin(d.tick*.31)*.6;
    b.targetVx=sign?sign*surge:sway;
    b.targetVy=vertical?vertical*surge:(run?sway:Math.cos(d.tick*.38)*.48);
    if(d.phase==='final'){b.targetVx=(50-b.x)*.22;b.targetVy=(43-b.y)*.22;}
    if(d.phase==='land')b.targetVx=b.targetVy=0;
    b.calm=!run||!!d.answer;
    Object.assign(b.mood,{motion:'rod',calm:b.calm,danger:!b.calm,name:d.name});
  }
  root.ShuRodDuel=Object.freeze({begin,terrain,step,counter,pending,just,course,stamina,canFlick,flick});
  if(typeof module==='object'&&module.exports)module.exports=root.ShuRodDuel;
})(globalThis);
