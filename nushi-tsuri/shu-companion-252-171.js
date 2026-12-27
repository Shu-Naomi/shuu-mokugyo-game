// All clocks, including the gesture generator, are cosmetic and session-local.
(function(root){
'use strict';
const pi=Math.PI, sin=Math.sin, cos=Math.cos, round=Math.round;
const clamp=t=>Math.max(0,Math.min(1,t));
function ramp(a,b,t){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
const wave=(a,b,t)=>t<=a||t>=b?0:sin(pi*(t-a)/(b-a));
// Use the same decoded, full-resolution cells as the field, the house and dog
// care. All pivots are measured in the original 320px cells, feet at y=300.
let sheets;
function bind(source){sheets=source}
const masks=new Map();
function mask(d){
  if(!masks.has(d))masks.set(d,new root.Path2D(d));
  return masks.get(d);
}
const headLine='M70 99 Q95 168 160 162 Q225 168 250 99';
const headMask=headLine+' L250 0 H70Z';
const chestMask='M83 131 L115 153 Q160 173 205 153 L237 131 V320 H83Z';
const tailMask='M0 0H127V143Q83 143 76 184Q43 177 25 151H0Z';
const rightLeg='M182 211 Q196 213 205 197 L208 238 L201 270 V310 H168 L163 259Z';
const shuuCurl='M124 187 Q141 135 183 144 Q217 154 212 203 Q207 222 187 220 L176 243 Q127 245 124 187Z';
function curl(ctx,image,grey,wag){
  ctx.save();
  if(grey){
    ctx.translate(157,201);ctx.rotate(wag);ctx.translate(-157,-201);
    ctx.clip(mask('M119 157Q152 105 191 145L196 183L181 201L153 213L120 191Z'));
    ctx.drawImage(image,960,320,320,260,0,0,320,260);
  }else{
    ctx.translate(158,235);ctx.rotate(wag);ctx.translate(-160,-229);
    ctx.clip(mask(shuuCurl));
    ctx.drawImage(image,960,0,320,320,0,0,320,320);
  }
  ctx.restore();
}
function draw(c,p){
  const atlas=sheets?.();
  if(!atlas)return;
  const {idle,walk,lids}=atlas;
  const ready=img=>img?.complete && img.naturalWidth>0;
  if(!ready(idle)||!ready(walk)){
    if(ready(idle))c.drawImage(idle,0,0,320,320,0,0,320,320);
    else if(ready(walk))c.drawImage(walk,640,320,320,320,0,17,320,320);
    return;
  }
  const {step=0,side=0,back=0,turn=0,tilt=0,look=0,blink=false,smile=false,
    ear=0,flick=0,wag=0,down=0,stretch=0,paw=0,fear=0,startle=0,yawn=0,
    breath=0,leap=0,stand=0,shake=0,peek=0}=p;
  function cell(img,col,row,clip){
    if(clip){c.save();c.clip(mask(clip))}
    c.drawImage(img,col*320,row*320,320,320,0,0,320,320);
    if(clip)c.restore();
  }
  function joint(x,y,dx,dy,a,paint){
    c.save();c.translate(x+dx,y+dy);if(a)c.rotate(a);c.translate(-x,-y);
    paint();c.restore();
  }
  function oval(x,y,w,h,color){
    c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.fillStyle=color;c.fill();
  }
  function mouth(open){
    if(open<.08)return;
    const depth=6+open*24;
    oval(160,145+depth*.34,12+open*3,depth*.61,'#40201b');
    oval(160,147+depth*.54,8+open*2,depth*.39,'#ed9382');
    oval(157,148+depth*.48,4,2,'#ffc39b');
  }
  function wagTail(x,y,rot){
    // Cream-tipped curl on the right-facing walking cell.
    joint(79,162,x-79,y-162,rot,()=>cell(walk,2,1,tailMask));
  }
  function face(){
    const tuck=clamp(ear),twitch=flick;
    if(tuck||twitch||startle){
      // Behind the temples so the hinges are covered by cheek fur.
      joint(126,67,0,0,-.99*tuck-twitch+.15*startle,()=>cell(idle,0,0,'M97 18L115 10L147 46L121 64L104 80L95 62Z'));
      joint(194,67,0,0,.99*tuck-.15*startle,()=>cell(idle,0,0,'M223 18L205 10L173 46L199 64L216 80L225 62Z'));
      cell(idle,0,0,headLine+' L236 87 L206 65 Q160 26 114 65 L84 87Z');
    }else cell(idle,0,0,headMask);
    if(blink||smile||yawn>.35){
      lids(c,idle,'shuu',0,1);
      if(smile){
        c.strokeStyle='#47271c';c.lineWidth=3;c.lineCap='round';
        for(const x of [135,184]){
          c.beginPath();c.moveTo(x-9,108);c.quadraticCurveTo(x,102,x+9,108);c.stroke();
        }
      }
    }
    if(startle>.6)oval(160,148,6,7,'#351a13');
    else mouth(Math.max(yawn,smile?.37:0));
  }
  function profile(){
    // The original casting stance is drawn unmodified while aiming. During
    // travel both sides use their own feet, with a shorter contact for a trot.
    const left=side<0,col=left?1:2,phase=sin(step);
    const row=p.walk&&Math.abs(phase)>(p.run?.26:.53)?(phase<0?2:0):1;
    const dy=300-(row===2?286:283);
    const angle=(left?-1:1)*(-look*.19+fear*.16+(p.walk?.045*cos(step*2):0));
    const lift=p.run&&row!==1?Math.abs(phase)*7:0;
    c.save();c.translate(0,dy-lift);
    if(!angle&&!ear&&!back&&!wag&&!p.walk){
      cell(walk,col,row);
    }else{
      const body=left?'M0 169 L72 169 Q142 156 164 108 H320V320H0Z':
        'M0 107 H156 Q178 156 248 169 H320 V320 H0Z';
      const head=left?'M0 170 L72 170 Q145 161 170 108 V0H0Z':
        'M150 108 Q175 161 248 170 H320 V0 H150Z';
      c.save();
      if(!left&&wag)c.clip(mask('M0 185 L69 179 Q76 141 124 143 V0 H320 V320 H0Z'));
      cell(walk,col,row,body);c.restore();
      if(!left&&wag)wagTail(79,162,.25*wag);
      const pivot=left?111:209;
      oval(pivot,145,28,19,'#b05d22');
      joint(pivot,152,0,3*fear,angle,()=>{
        if(back>0){
          joint(160,140,pivot-160,22,left?-.07:.07,()=>cell(walk,3,1,'M0 0H320V114Q160 174 0 114Z'));
        }else if(back<0){
          joint(160,140,pivot-160,6,0,face);
        }else if(ear){
          c.save();c.clip(mask(head));
          const hinge=left?106:214;
          // A folded far ear sits behind the near ear in profile.
          joint(hinge,79,0,3,(left?1:-1)*ear*.9,()=>cell(walk,col,row,left?
            'M99 79 L101 33 L116 33 Q135 48 133 93Z':
            'M221 79 L219 33 L204 33 Q185 48 187 93Z'));
          cell(walk,col,row,left?'M0 112 Q73 22 146 93 L190 190 H0Z':'M130 190 L174 93 Q247 22 320 112 V190Z');
          c.restore();
        }else cell(walk,col,row,head);
      });
    }
    c.restore();
  }
  // Rear-view sit. The neck follows the float, independently of the haunches.
  // Only the great white and the tide lord unwinds the tail and makes the dog duck.
  if(p.sea){
    const shy=p.lower||0,dir=p.sea,lean=dir*(12+peek*74),drop=round(39*shy+6*breath-9*startle);
    c.save();c.translate(5*shake,0);
    const glance=peek>.12;
    const seated=p.mode==='water'||shy>.6;
    joint(160,286,0,14,0,()=>cell(walk,3,1,seated?
      'M102 171Q160 118 218 171V224H102Z':'M102 171Q160 118 218 171V320H102Z'));
    if(seated){
      // Tuck the hocks into the coat, leaving the cream toes at ground level.
      for(const sign of [-1,1]){
        c.save();c.translate(160,0);c.scale(sign,1);
        c.drawImage(walk,960+113,320+263,33,23,30,277,36,22);
        const hip=mask('M-2 217Q30 195 49 226Q77 252 60 283L61 288Q36 300 -2 293Z');
        c.strokeStyle='#582a14';c.lineWidth=3;c.stroke(hip);c.clip(hip);
        c.drawImage(walk,960+120,320+174,76,50,-5,210,80,87);
        c.fillStyle='#5d220c50';c.fill(mask('M24 248Q20 276 69 280V300H-5V284Q24 276 24 248'));
        c.restore();
      }
      c.drawImage(walk,960+137,320+168,46,48,137,209,46,84);
    }
    // The middle back cell has no tail. Borrow the intact cream curl
    // from the next step, leaving the hind paws planted.
    if(!glance){
      c.drawImage(walk,960+130,320+150,62,23,129,155,62,30);
    }else{
      c.save();c.translate(160+lean*.48,159+drop*.52);c.rotate(dir*(.22+.65*peek));
      c.beginPath();c.ellipse(0,0,36,42+peek*25,0,0,pi*2);c.clip();
      c.drawImage(walk,960+123,320+163,72,45,-36,-68,72,136);
      c.fillStyle='#122e4c';c.fillRect(-36,-17,72,17);
      c.fillStyle='#23619e';c.fillRect(-36,-14,72,10);c.restore();
    }
    if(shy>.02){
      // The outer cream curl unrolls down the flank. Use the coat texture
      // itself for both the dark guard hairs and the pale underside.
      c.save();c.translate(162,211);c.rotate(-1.13*(1-(p.unfurl??1))+.048*shake);
      const plume=mask('M-11 -11Q12 -34 49 6Q78 43 123 52L107 59L115 62Q75 81 39 49L42 55Q15 28 5 21L2 27Z');
      c.strokeStyle='#52240f';c.lineWidth=3;c.stroke(plume);c.clip(plume);
      c.drawImage(walk,640+93,320+162,101,48,-14,-26,145,104);
      c.clip(mask('M45 19L60 31L58 21L72 31L71 23L90 29L89 19H130V88H55Z'));
      c.drawImage(walk,960+132,159,24,48,36,16,94,57);c.restore();
    }else joint(160,224,0,13,.23*wag+.03*breath,()=>cell(walk,3,0,shuuCurl));
    // A moving shoulder connects the head to the body during a cautious peek.

    joint(160,140,lean,11+drop,dir*(.08+peek*.11),()=>{
      // Keep both ears and the back of the skull visible at every bearing.
      // A small yaw shifts the far ear and neck, never exposing a profile.
      c.save();c.translate((p.yaw||0)*12, -7*look);
      c.transform(1,0,-.075*(p.yaw||0),1,.075*140*(p.yaw||0),0);
        if(ear<.05&&!startle&&!flick)cell(walk,3,1,'M88 0H232V151Q160 173 88 151Z');
        else{
          for(const sign of [-1,1]){
            joint(160+sign*38,70,0,4,sign*(1.24*ear-.16*startle)+flick,
              ()=>cell(walk,3,1,sign<0?'M104 28H120L149 62L108 83Z':'M216 28H200L171 62L212 83Z'));
          }
          cell(walk,3,1,'M88 113 Q101 57 160 57 Q219 57 232 113 V151Q160 173 88 151Z');
        }
      c.restore();
    });
    c.restore();return;
  }
  if(side){profile();return}
  if(p.walk||back>0||stand>.53){
    const phase=sin(step),row=Math.abs(phase)>(p.run?.25:.48)?(phase<0?2:0):1;
    const bottom=back>0?[295,289,294][row]:[293,289,293][row];
    c.save();c.translate(0,300-bottom-(p.run?6*Math.abs(phase):0));
    cell(walk,back>0?3:0,row);
    if(back>0&&row===1)curl(c,walk,false,.09*cos(step));
    c.restore();return;
  }
  const low=Math.max(.69*stretch,down),fold=round(78*low+34*fear);
  const sway=round(6*shake),rise=round(3*breath+6*startle);
  if(!p.tuck){
    c.save();c.translate(320,0);c.scale(-1,1);
    wagTail(101,238+12*down-30*stretch,-.21+.56*wag+.028*breath);
    c.restore();
  }
  // Stationary hind paws, independent forelegs and a chest that moves
  // behind the chin. Do not compress the portrait for low poses.
  const lift=paw>.04||leap>.03||low>.08;
  c.save();
  c.beginPath();c.rect(0,0,320,301);c.clip();
  if(lift){
    // Fur over the haunches behind the moving front paws.
    c.save();c.beginPath();c.ellipse(160,239,53,47,0,0,pi*2);c.clip();
    c.drawImage(walk,640+128,320+148,55,72,106,190,108,98);
    c.fillStyle='#54200447';c.fillRect(106,190,108,98);c.restore();
    cell(idle,0,0,'M0 163 H320 V320 H201 V242 L184 218 H136 L119 242 V320 H0Z');
    joint(135,219,-20*low,-24*leap,.12*low+.2*leap,()=>{
      c.translate(320,0);c.scale(-1,1);cell(idle,0,0,rightLeg);
    });
    joint(185,219,16*low+4*paw,-22*leap-16*paw,-.16*low-.24*leap-.98*paw,()=>{
      cell(idle,0,0,rightLeg);
      if(paw>.7){
        oval(184,284,10,7,'#613526');
        for(let j=-1;j<=1;j++)oval(184+j*8,274+Math.abs(j)*2,3,4,'#673b29');
      }
    });
  }else cell(idle,0,0,chestMask);
  c.restore();
  if(fold>0){
    c.save();c.beginPath();c.ellipse(160,154+fold*.28,51,fold*.32+16,0,0,2*pi);c.clip();
    c.drawImage(walk,783,471,60,53,105,132,110,52+fold*.55);c.restore();
  }else oval(160,153,48,19,'#b45b23');
  joint(160,217,sway,round(fold*.52-rise*.48),shake*.04,()=>{
    cell(idle,0,0,'M109 149 Q160 171 211 149 V183L192 214L160 237L128 214L109 185Z');
  });
  const dx=round(11*shake+50*peek+turn*16),dy=fold-rise-round(10*look+6*yawn);
  if(peek)oval(160+dx*.5,145+dy,38,26,'#b56022');
  joint(160,147,dx,dy,tilt+shake*.19+turn*.09,()=>{
    if(Math.abs(turn)>.32&&!ear&&!blink&&!smile){
      // The original three-quarter looking-up frame is the fourth idle cell.
      c.save();if(turn>0){c.translate(320,0);c.scale(-1,1)}
      c.translate(53,14);cell(idle,3,0,'M19 0H184V96L176 132Q107 182 19 148Z');c.restore();
    }else face();
  });
}
function stamp(ctx,p,x,y,size){
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.translate(round(x),round(y));ctx.scale(size/320,size/320);ctx.translate(-160,-300);
  draw(ctx,p);ctx.restore();
}
// Separate from the lake's RNG, including during a bite window.
let seed=Date.now()>>>0;
function roll(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function clock(){return {since:0,next:0,blink:0,gesture:'',lastTap:-1}}
const shore=clock(),field=clock();
function reset(k,now){
  k.tapped=-Infinity;k.lastTap=-1;k.since=now;k.next=now+1900+roll()*2600;k.blink=now+900+roll()*2200;
  k.gesture='';k.sleep=now+31000+roll()*12000;
}
const lengths={ear:490,wag:1250,tilt:1440,look:1170,scan:2200,yawn:1700,stretch:1990,down:8200,paw:1480,smile:1220};
function gesture(k,id,now){
  k.gesture=id;k.at=now;k.next=now+lengths[id]+2500+roll()*4400;
}
function pet(k,now){
  if(now-k.tapped<380)return;
  k.lastTap=(k.lastTap+1)%2;
  k.tapped=now;k.sleep=now+36000;
  gesture(k,['paw','smile','tilt','look','wag'][k.lastTap],now);
}
function idle(k,now){
  if(!k.since)reset(k,now);
  if(now>k.blink+145)k.blink=now+2200+roll()*3900;
  if(now>=k.next){
    const opt=Object.keys(lengths).slice(0,7).filter(id=>id!==k.gesture);
    const id=now>k.sleep?'down':opt[Math.floor(roll()*opt.length)];
    gesture(k,id,now);if(id==='down')k.sleep=now+41000;
  }
  const time=now-k.at, t=time/lengths[k.gesture],v=ramp(0,.25,t)-ramp(.73,1,t);
  const p={breath:sin(now/520),blink:now>=k.blink,mode:'sit'};
  if(t>=0&&t<1){
    p.mode=k.gesture;
    switch(k.gesture){
      case 'ear':p.flick=.35*wave(0,1,t);break;
      case 'wag':p.wag=v*sin(time/88);break;
      case 'tilt':p.tilt=-.34*v;break;
      case 'look':p.turn=-.48*v;p.look=v;break;
      case 'scan':p.turn=-.55*v*cos(pi*t);break;
      case 'yawn':p.yawn=v;p.look=v;break;
      case 'stretch':p.stretch=v;p.blink=v>.7;break;
      case 'down':p.down=ramp(0,.08,t)-ramp(.9,1,t);p.blink=t>.22&&t<.82;break;
      case 'paw':p.paw=v;p.tilt=-v*.17;break;
      case 'smile':p.smile=v>.2;p.wag=sin(time/71)*v;break;
    }
  }
  return p;
}
let result=null,session,canPet=false;
function react(data,now=Date.now(),owner){
  reset(shore,now);result=data?{data,start:now,owner}:null;
  if(data?.miss)canPet=false;
}
// This is a visual beat on the returned shore, not a forage discovery.
// The next cast owns a new battle object and immediately supersedes it.
function missPose(b,now){
  if(!result?.data.miss)return null;
  const pose=b===result.owner && b.phase==='prep' && reaction(result.data,now-result.start);
  if(!pose)react(null,now);
  return pose;
}
function reaction(d,t){
  if(d.miss){
    if(t<420)return {mode:'miss',sea:1,ear:.38*ramp(0,380,t)};
    if(t<620)return {mode:'miss-turn',step:ramp(420,620,t)};
    if(t<1450)return {mode:'miss-look',look:wave(620,1450,t)};
    if(t<1610)return {mode:'miss-lower',step:ramp(1450,1610,t)};
    if(t<3050)return {mode:'miss-dig',time:t-1610};
    if(t<3300)return {mode:'miss-return',step:ramp(3050,3300,t)};
    return null;
  }
  const p={mode:'happy',smile:true,wag:sin(t/80),x:45};
  const white=d.id==='hoojirozame'||d.id==='kurouzu', shark=white||d.shark, big=d.tier==='giant';
  const extra=shark&&(d.record||d.nushi||big||d.mutation);
  const total=white?2550:shark?1580:d.record?2060:d.nushi?2180:1500;
  if(t>total+(extra?630:0))return null;
  if(shark&&t<total){
    const start=white?740:250,end=white?1650:1130, out=ramp(start,end,t);
    const peek=white?wave(0,start,t):0;
    Object.assign(p,{mode:white?'emerge':'relief',x:(white?6:24)+(white?39:21)*out,peek,tuck:white&&out<.1,
      y:white?-6*(1-out):0,turn:peek*.56*cos(t/155),walk:out>0&&out<1,side:out>0&&out<1?1:0,
      ear:.85*(1-out),fear:.87*(1-out),step:out*3*pi,smile:t>end+340,
      shake:white?sin(t/31)*wave(1660,2220,t):0,wag:t>end?sin(t/85):0});
    if(white&&t<=start)Object.assign(p,{sea:1,lower:1,x:6+9*peek,y:-4,turn:0});
    return p;
  }
  if(extra){p.mode='bonus';p.ear=.4+.35*sin(t/54);p.mark=d.mutation;p.leap=wave(total,total+540,t);return p}
  if(d.nushi){
    p.mode='nushi';const rush=ramp(0,520,t)-ramp(1650,2180,t);
    p.x=45-21*rush;p.wag=1.3*sin(t/52);p.turn=-.5*rush;p.look=rush;
    if(rush>0&&rush<1)Object.assign(p,{side:t<520?-1:1,step:2*pi*rush,walk:true,run:true});
  }else if(d.record){
    const a=2*pi*ramp(0,1900,t);
    Object.assign(p,{mode:'record',x:45*cos(a),y:11*sin(a),front:sin(a)>0,walk:t<1900,
      run:true,step:6*a,side:t>=1900||Math.abs(sin(a))<.19?0:-Math.sign(sin(a)),
      back:t<1900&&Math.abs(cos(a))>.45?-Math.sign(cos(a)):0});
  }else if(big){p.mode='giant';p.leap=wave(40,580,t)+wave(670,1230,t)}
  else if(d.first){p.mode='first';p.tilt=-.38*wave(0,1450,t);p.smile=false;p.look=wave(0,1350,t)}
  if(d.tier==='large')p.ear=.42+.38*sin(t/58);
  if(d.mutation){p.mark=t<1350;p.startle=1-ramp(380,760,t);if(t<600)p.smile=false}
  return p;
}
function sensor(cue,fish,ms){
  const white=cue==='hide',shark=white||fish.shark||cue==='back';
  const p={mode:cue,x:45,breath:sin(ms/440)};
  if(shark){
    const run=ramp(white?205:0,white?655:445,ms);
    const peek=white?wave(0,1300,(ms-920)%2750):0;
    Object.assign(p,{x:45-(white?44:21)*run,peek,tuck:white&&run>.85,y:white?-6*run:0,
      startle:white?1-ramp(170,275,ms):0,ear:ramp(white?155:0,white?270:95,ms),
      walk:run>0&&run<1,side:run>0&&run<1?-1:0,run:true,step:run*2.5*pi,
      turn:white?peek*.44:.52*wave(0,980,(ms-640)%2210),fear:run,down:white?.46*run:0,
      shake:run*.27*sin(ms/37)*wave(0,670,ms%1460)});
  }else if(cue==='watch'){p.side=1;p.look=.68;p.stand=1}
  if(cue==='wag'||fish.form)p.wag=sin(ms/57);
  if(cue==='ears'||['large','giant'].includes(fish.battle?.specimen?.tierId)){
    p.mark=true;
    if(!white||ms>210)p.ear=(shark?.71:.44)+.38*sin(ms/47);
    p.flick=.18*cos(ms/47);
  }
  if(white){
    if(fish.fish?.id==='kurouzu'){
      p.peek*=.46;p.shake*=1.85;
    }
    p.lower=ramp(205,655,ms);
    p.unfurl=ramp(615,1040,ms);
    if(!p.walk){
      p.sea=1;p.x=45-39*p.lower+9*p.peek;p.y=-4*p.lower;
    }
  }else if(!p.walk){
    p.sea=1;p.glance=!!shark||cue==='watch'||(ms%4700>3420);
  }
  return p;
}
// Idle atlas: each row has its own paw line, muzzle and coat markings.
// All three look up to the left (towards the angler). Mirror only the
// digging cell so the nose lowers on the same side as the glance.
const forageCells={
  shuu:{row:0,look:288,dig:269,paw:[171,259]},
  riku:{row:1,look:295,dig:270,paw:[179,260]},
  grey:{row:2,look:296,dig:277,paw:[177,265]}
};
function paintMiss(c,p,id,x,y,size,subtle){
  const {idle,other}=sheets(),walk=other?.[id],cell=forageCells[id];
  if(!cell || !walk?.naturalWidth)return false;
  if(!idle?.naturalWidth||p.sea)return watch(c,id,x,y,size,0,false);
  if(p.mode!=='miss-look' && p.mode!=='miss-dig'){
    // Use the same paw anchors as the walking sprite. Riku's side cell
    // has extra headroom and a long tail, which must fit the map canvas.
    const stride=subtle||p.step>=.5?null:0;
    return trail(c,id,1,stride,x,y,id==='riku'?size*1.34:size);
  }
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.translate(x,y);c.scale(size/320,size/320);
  const sy=cell.row*320;
  if(p.mode==='miss-look'){
    // A slight lean towards the angler, keeping the feet planted.
    const tilt=subtle?0:.052*p.look;
    c.translate(-160,-cell.look);
    c.transform(1,0,tilt,1,-tilt*cell.look,0);
    c.drawImage(idle,960,sy,320,320,0,0,320,320);
  }else{
    const cycle=p.time/360, a=2*pi*cycle;
    const strength=subtle?0:ramp(0,100,p.time)*(1-ramp(1320,1440,p.time));
    c.scale(-1,1);c.translate(-160,-cell.dig);
    const [px,py]=cell.paw;
    // A planted hind leg, moving shoulder, and a scoop back along the
    // ground followed by a lifted return. Replace, never double, the paw.
    const scoop=strength*sin(a),lift=strength*Math.max(0,-cos(a));
    const paw='M'+(px-34)+' '+(py-34)+'q13 -12 25 -3l30 24q18 23 -4 27q-25 3 -51 -48Z';
    c.beginPath();c.ellipse(px,py,48,17,0,0,2*pi);
    c.fillStyle='#643a21';c.fill();
    c.translate(54,230);c.rotate(.042*strength*sin(2*a));c.translate(-54,-230);
    c.save();
    c.clip(mask('M0 0H320V320H0Z'+paw),'evenodd');
    c.drawImage(idle,640,sy,320,320,0,0,320,320);
    c.restore();
    c.save();c.translate(px-34,py-33);c.rotate(-.37*scoop-.13*lift);
    c.translate(34-px,33-py-8*lift);c.clip(mask(paw));
    c.drawImage(idle,640,sy,320,320,0,0,320,320);
    c.restore();
    if(strength>0){
      // Small clods arc back from each stroke; no random rolls or sounds.
      for(let i=0;i<5;i++){
        const u=(cycle*2+i*.19)%1;
        c.fillStyle=['#532f19','#90502a','#c48144'][i%3];
        const r=(10-i)*strength*(1-u*u);
        c.fillRect(px-14-u*(95+13*i),py+4-u*(1-u)*(118+19*i),r,r);
      }
    }
  }
  c.restore();
  return true;
}
// Tournament casts and the last cast of a trial return to the map.
function fieldMiss(canvas,id,elapsed,mirror,subtle){
  const pose=reaction({miss:true},elapsed);
  if(!pose || !sheets()?.other?.[id]?.naturalWidth)return false;
  const ctx=canvas.getContext('2d');
  ctx.save();ctx.clearRect(0,0,canvas.width,canvas.height);
  if(mirror){ctx.translate(canvas.width,0);ctx.scale(-1,1)}
  paintMiss(ctx,pose,id,canvas.width/2,canvas.height*.94,canvas.width*.96,subtle);
  ctx.restore();canvas.dataset.pose=pose.mode;
  return true;
}
function surface(ctx,layer,actor,model,b,show,fish,now,ms,subtle,point,miss,dogId='shuu'){
  if(!model?.box)return;
  if(session!==b){session=b;reset(shore,now)}
  if(b.phase!=='prep')result=null;
  const unit=640/actor.width,box=model.box,z=unit*box.scale;
  const gx=(box.x+62*box.scale)*unit,gy=(box.y+102*box.scale)*unit;
  let p;
  if(miss)p=miss;
  else if(show)p=sensor(show,fish,subtle?1060:ms);
  else if(b.phase==='cast')p={mode:'aim',sea:1,look:.55};
  else if(b.phase==='cast-flight'){
    p={mode:'track',sea:1,look:clamp((gy-model.bobber.y*unit)/z/100)};
  }else if(result){
    p=reaction(result.data,now-result.start);
    if(!p)react(null,now);
  }
  canPet=!p&&['prep','wait'].includes(b.phase);
  if(!p){
    p=subtle?{mode:'sit'}:idle(shore,now);
    const at=now-shore.tapped;
    if(canPet&&at>=0&&at<1480){
      p.mode=shore.lastTap===0?'paw':'pet';p.pair=at/1480;
    }else{
      p.sea=1;p.mode='water';
    }
  }
  if(p.sea || p.lower!=null){
    const flying=b.phase==='cast-flight'||b.phase==='cast';
    const target=flying&&model.bobber?model.bobber.x*unit:point?.x*6.4;
    const bearing=Number.isFinite(target)?target:320;
    const dx=bearing-gx;
    // Pick a side before running. Never teleport across the boots at the
    // end of a leftward retreat. A short diagonal step is still visible.
    if(p.lower!=null && dx<0){
      p.x=45-51*p.lower-9*(p.peek||0);
    }
    const yaw=(bearing-gx-(p.x??45)*z)/(120*z);
    p.yaw=Math.max(-1,Math.min(1,yaw));
    if(!p.walk){p.sea=yaw<0?-1:1;p.side=0}
    if(p.mode==='water')p.wag=p.wag||.22*sin(now/490);
  }
  if(subtle){p.unfurl=1;p.shake=0;p.leap=0;p.wag=0;p.x=show?p.x:45;p.walk=false;if(p.mode!=='aim'&&p.mode!=='track')p.side=0;p.front=false}
  layer.dataset.dog=dogId;layer.dataset.pose=p.mode;
  layer.style.zIndex=p.front?'8':'5';
  layer.dataset.facing=p.sea?(p.sea>0?'water-right':'water-left'):p.pair!=null?'partner':p.side?'side':'front';
  if(p.pair!=null&&paintPair(ctx,layer,gx,gy,z,p.pair,p.mode==='paw'))return;
  delete layer.dataset.paired;
  const size=round(56*z),x=round(Math.max(size/2,Math.min(640-size/2,gx+(p.mode==='aim'?44:(p.x??45))*z)));
  const y=round(Math.min(layer.height/2-3,gy+(2+(p.y||0))*z));
  ctx.fillStyle='#1a182567';ctx.beginPath();ctx.ellipse(x,y,size*.31,size*.052,0,0,pi*2);ctx.fill();
  const top=y-(p.leap||0)*z*15;
  if(miss&&!p.sea)layer.dataset.facing=p.mode==='miss-dig'?'ground':'partner';
  if(!miss || (p.sea&&dogId==='shuu'))stamp(ctx,p,x,top,size);
  else if(!paintMiss(ctx,p,dogId,x,top,size,subtle)){
    // The idle sheet can decode before the companion's walk atlas.
    const idle=sheets()?.idle,cell=forageCells[dogId];
    if(idle?.naturalWidth && cell)
      ctx.drawImage(idle,960,cell.row*320,320,320,x-size/2,top-cell.look*size/320,size,size);
  }
  if(p.mark){
    const mx=round(Math.max(x+size*.21,gx+30*z)),my=round(top-size*.92);
    ctx.fillStyle='#46221d';ctx.fillRect(mx-4,my-15,9,13);ctx.fillRect(mx-3,my-2,7,7);
    ctx.fillStyle='#ffef78';ctx.fillRect(mx-2,my-13,5,9);ctx.fillRect(mx-1,my,3,3);
  }
  shore.bounds={x,y,size,layer};
}
function paintPair(ctx,layer,gx,gy,z,t,paw){
    if(!sheets()?.pair)return false;
    const h=round(77*z),w=h*1.25;
    // Keep the full companion and boots above the lower screen edge.
    gx=Math.max(w-76*z,Math.min(640-76*z,gx));
    gy=Math.min(gy,layer.height/2-2*z-2);
    ctx.save();ctx.translate(gx+76*z,gy+2*z);ctx.scale(-w/200,h/160);ctx.translate(0,-160);
    const drawn=sheets().pair(ctx,t,paw);
    ctx.restore();
    if(drawn){layer.dataset.paired='yes';return true}
    return false;
}
// Companions with their own original casting cells use the same owner gesture.
function partner(ctx,layer,b,x,y,size,gx,gy,z,now,cue){
  if(session!==b){session=b;reset(shore,now)}
  canPet=!cue&&['prep','wait'].includes(b.phase);
  shore.bounds={x,y,size,layer};
  const t=(now-shore.tapped)/1480;
  if(canPet&&t>=0&&t<1&&paintPair(ctx,layer,gx,gy,z,t,shore.lastTap===0)){
    layer.dataset.pose=shore.lastTap===0?'paw':'pet';return true;
  }
  layer.dataset.pose=cue||'stand';return false;
}
function tap(ev,b){
  const r=shore.bounds;
  if(!canPet||session!==b||!r||r.layer.hidden||!['prep','wait'].includes(b.phase))return false;
  const rect=r.layer.getBoundingClientRect();
  const dx=(ev.clientX-rect.left)*640/rect.width-r.x,dy=r.y-(ev.clientY-rect.top)*r.layer.height/2/rect.height;
  if(!(Math.abs(dx)<.44*r.size&&dy>=0&&dy<r.size))return false;
  pet(shore,Date.now());delete r.layer.dataset.frame;return true;
}
let stride=0,lastMove=0,heading={},prior;
function map(canvas,motion,now=Date.now(),reduced=false){
  if(prior&&now===prior.now)return;
  const ctx=canvas.getContext('2d'),progress=motion?.animation?.effect?.getComputedTiming().progress;
  const path=motion?.path;
  let p;
  if(path&&progress!=null&&progress<1){
    const i=path.findIndex(pt=>pt.offset>progress);
    if(i>0){
      const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y,frac=(progress-a.offset)/(b.offset-a.offset);
      const x=a.x+frac*dx,y=a.y+frac*dy;
      const dist=prior?Math.hypot(x-prior.x,y-prior.y):0;
      const run=prior&&dist/Math.max(1,now-prior.now)>.010;
      stride+=dist*(run?1.55:2.32);
      prior={x,y,now};lastMove=now;
      heading={side:Math.abs(dx)>.4*Math.abs(dy)?Math.sign(dx):0,back:Math.abs(dy)>.38*Math.abs(dx)?-Math.sign(dy):0};
      p={...heading,walk:true,run,step:stride,mode:run?'trot':'walk',wag:.35*sin(stride)};
    }
  }
  if(!p){
    if(prior){prior=null;reset(field,now)}
    const t=now-lastMove;
    if(reduced)p={mode:'sit'};
    else p=t<270?{stand:1-ramp(0,270,t),turn:(heading.side||0)*.55*(1-ramp(0,270,t)),mode:'stop'}:idle(field,now);
  }
  ctx.clearRect(0,0,canvas.width,canvas.height);
  // Use the complete low silhouette instead of folding the face through
  // the forelegs. Keep clearance at the paw line in every standing pose.
  const idleSheet=sheets()?.idle;
  if(p.down>.45 && idleSheet?.naturalWidth){
    ctx.drawImage(idleSheet,320,0,320,240,0,canvas.height*.23,canvas.width,canvas.height*.75);
  }else stamp(ctx,p,canvas.width/2,canvas.height*.985,canvas.width*.97);
  canvas.dataset.pose=p.mode;
}
// The three PNGs use different cell sizes, centres and ground lines.
// Keep a single registration for the house, the path and the far bank.
const pads={
  shuu:[[292,283,283,295],[289,283,283,289],[293,286,286,294]],
  riku:[[357,342,342,353],[287,286,286,285],[230,221,221,230]],
  grey:[[300,296,296,300],[299,299,299,247],[299,294,294,300]],
};
// Riku's tapered brush. One cell is the same size as a tuft on a hind leg.
// The white tip follows the root a fraction of a step later.
const plume=[
  '    aaaaaa',
  '   aa4aaaaaa',
  '  aaa44aa4aaa',
  '  aa44aaa44aaao',
  ' aaaaaaaaaa4aa2oo',
  ' aaaaaa2aaaa4422o',
  ' aaa2aaa2aaa44222o',
  ' aaaa2aaaa2aaaa222oo',
  ' 2aaa22aaaa22aa2a222o',
  ' 22aaa2aa2aaaaa222222o',
  ' 22aaaa2222aaa2a22222o',
  ' 222aaa2a2222aa222a22o',
  ' 2222aaa2a222222222a22oo',
  '  2d22aa222a222222222222o',
  '  2dd222a222a222222222222oo',
  '  2dd2222222a22222222222222o',
  '  o2dd222d222a22222222222222oo',
  '   o2dd222d22222222222222h2222ooo     oo',
  '   o22d222dd2222222222222h6h2222hooooo6oo  oo',
  '   oo22d2d2ddd2222222d2222h66hh2266hh686hoohho',
  '    oo2d22ddddd222d222d2h2266666h68886886866ho',
  '    oo22d22dddddd2dd222hh622666886888888886ho',
  '      oo2dd2ddd2dd2dd222h66666668888888888ho',
  '       oodd2dddd2ddddd222h6668866888888866ho',
  '        oodd2ddddddddddhh2266668888668866ho',
  '         ooddd2dddddddddh6666h666686666hho',
  '           oo2dddddddddddhh666666666hhhho',
  '            oooo2dddddddddhh666h66hhhhoo',
  '               ooooddddddddhhhhhhhhhooo',
  '                 ooooodddddddhhhhooo',
  '                     oooooooooooo',
];
const shades={o:'#141216',d:'#211f22',2:'#282628',a:'#353233',4:'#484443',h:'#ae9884',6:'#efd9c3',8:'#fff4df'};
// Draw the coat under all the highlights in one pass. Adjacent ribbons
// share a boundary, even at a fractional scale on the bank.
const tuftWidth=Math.max(...plume.map(line=>line.length));
const ribbons=Array.from('od2a4h68',key=>{
  const runs=[];
  for(let x=0;x<tuftWidth;x++){
    let first=null;
    for(let y=0;y<=plume.length;y++){
      const cell=plume[y]?.[x];
      if(cell&&cell!==' '&&(key==='o'||cell===key))first??=y;
      else if(first!==null){runs.push([x-6,first-3,y-first]);first=null}
    }
  }
  return [shades[key],runs];
});
function brush(c,root,tip){
  for(const [tone,runs]of ribbons){
    c.fillStyle=tone;c.beginPath();
    for(const [x,y,n]of runs){
      const f=clamp(x/38),lift=round(f*(root+(tip-root)*f));
      c.rect(x*3,(y-lift)*3,3,n*3);
    }
    c.fill();
  }
}
// In the back cells the tucked white tip covers the far hind foot.
// Expose the matching opposite-stride paw under the moving tail.
function collieBack(c,img,row,paw,root,tip){
  const u=362,other=2-row;
  c.save();c.beginPath();c.rect(0,0,u,paw-51);c.rect(0,paw-51,133,51);c.clip();
  c.drawImage(img,3*u,row*u,u,paw,0,0,u,paw);c.restore();
  c.save();c.translate(300,0);c.scale(-1,1);
  c.drawImage(img,3*u+88,other*u+pads.riku[other][3]-74,45,74,88,paw-74,45,74);
  c.restore();
  c.save();c.translate(150,paw-93);brush(c,root,tip);c.restore();
}
function nape(c,y){
  c.save();c.translate(150,y);
  c.fillStyle='#af9884';
  c.fill(mask('M-26 3L-18 -3L-20 -7L-12 -4L-7 -10L-6 -6L0 -15L5 -6L9 -9L11 -4L17 -6L16 -3L24 2L10 1L0 -2L-9 1Z'));
  c.fillStyle='#f6e4ca';
  c.fill(mask('M-18 1L-11 -3L-9 -2L-8 -6L-5 -4L0 -12L4 -4L6 -6L10 -3L16 0L8 -1L2 -4L-4 -2L-8 -1Z'));
  c.restore();
}
const lids={
  shuu:[[136,114,184],[82,119],'#be601e','#dc7727','#4a230d'],
  grey:[[136,104,184],[73,102],'#211e21','#302c2b','#100d0f'],
  riku:[[190,144,239],[118,139],'#232023','#353233','#100d10']
};
function closeEyes(c,id,col,lift){
  const [front,side,base,hair,line]=lids[id], [x,y,other]=col?side:front;
  c.save();
  if(col===2){c.translate(id==='riku'?360:319,0);c.scale(-1,1)}
  c.globalCompositeOperation='source-atop';
  for(const u of other?[x,other]:[x]){
    const v=y-lift,w=col?9:10;
    c.fillStyle=base;c.fillRect(u-w,v-11,w*2,20);c.fillRect(u-w-1,v-6,w*2+2,12);
    c.fillStyle=hair;c.fillRect(u-w+3,v-8,w*2-7,5);
    c.fillStyle=line;c.fillRect(u-w,v,w*2,3);c.fillRect(u-w+5,v+3,2*w-10,2);
    c.fillRect(u-w-1,v-2,3,3);c.fillRect(u+w-2,v-2,3,3);
  }
  c.restore();
}
// A null stride means "standing". Lift the shoulders on the in-breath
// and flick an ear at a bite. The belly and paws do not move with the head.
function trail(ctx,id,col,stride,x,y,size,t=0,cue=''){
  const img=sheets()?.other?.[id];
  if(!img?.naturalWidth||!pads[id])return false;
  const standing=stride==null,row=standing?1:[0,1,2,1][stride%4];
  const rear=col===3,riku=id==='riku',grey=id==='grey';
  const u=riku?362:320,small=grey&&rear&&row===1;
  const center=riku?[215,199,162,150][col]:small?159:160;
  const h=small?260:riku&&row===1?350:u,paw=pads[id][row][col];
  const scale=size/u*(small?280/226:1);
  const dx=round(x-center*scale),dy=round(y-paw*scale);
  if(!ctx.save){
    ctx.drawImage(img,col*u,row*u,u,h,dx,dy,u*scale,h*scale);
    return true;
  }
  ctx.save();ctx.translate(dx,dy);ctx.scale(scale,scale);
  const pulse=riku?1.94:grey?2.16:2.44;
  const lift=standing&&t&&sin(t*pulse)>.49?3:0;
  const alert=standing&&cue==='ears'&&sin(16*t)>.04;
  const high=standing&&t?sin(3.8*t)*(.5+.5*sin(1.75*t)):0;
  const wag=cue==='wag'?sin(12*t):standing?high*.42:cos(pi*stride/2);
  // The water and the dog share one canvas during casting. Mask the
  // lower body first, so a moving ear never clears a ripple behind it.
  const split=rear&&riku?[234,171,111][row]:paw-(rear?(small?108:124):131);
  if(lift||alert){
    ctx.save();ctx.beginPath();ctx.rect(0,split,u,h-split);ctx.clip();
  }
  if(rear&&riku){
    const follow=cue==='wag'?sin(12*t-.86):standing?sin(3.8*t-.68)*.4:cos(pi*stride/2-.85);
    // When something catches Riku's eye the tail lifts from the hock.
    const carriage=cue==='wag'?13:6;
    collieBack(ctx,img,row,paw,carriage+7*wag,carriage+6*wag+5*follow);
  }else ctx.drawImage(img,col*u,row*u,u,h,0,0,u,h);
  if(lift||alert){
    // Overlap one band of coat along the shoulders to avoid a seam.
    ctx.restore();
    const off=alert?3:0;
    ctx.save();
    ctx.beginPath();ctx.rect(0,-lift-off,u,split+lift+off);ctx.clip();
    if(alert){ctx.translate(center,split);ctx.rotate(.055);ctx.translate(-center,-split)}
    ctx.drawImage(img,col*u,row*u,u,split+lift+8,0,-lift,u,split+lift+8);
    ctx.restore();
  }
  if(rear&&riku)nape(ctx,[233,162,110][row]-lift);
  if(rear&&!riku&&row===1)curl(ctx,img,grey,(grey?.12:.15)*(standing?wag:sin(pi*stride/2)));
  if(standing&&!rear&&t>0&&(t+(riku?1.03:grey?2.14:0))%4.37<.18)closeEyes(ctx,id,col,lift);
  ctx.restore();
  return true;
}
function watch(ctx,id,x,y,size,step,walking,t=0,cue=''){
  return trail(ctx,id,3,walking?Math.floor(step/115)%4:null,x,y,id==='riku'?size*1.5:size,t,cue);
}
root.ShuCompanion={bind,watch,trail,draw,map,partner,pet:()=>pet(field,Date.now()),surface,tap,react,reaction,missPose,fieldMiss,sensor};
})(globalThis);
