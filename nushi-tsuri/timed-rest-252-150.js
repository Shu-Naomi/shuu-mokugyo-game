/* A short presentation. Time is committed by the caller, never by animation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.ShuTimedRest=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const duration=1000;
  function targetMinute(current,value){
    if(!Number.isFinite(current)||current<0||!/^\d{2}:\d{2}$/.test(value))return null;
    const [h,m]=value.split(':').map(Number);if(h>23||m>59)return null;
    const day=Math.floor(current/1440),target=day*1440+h*60+m;
    return target<=current?target+1440:target;
  }
  function label(minutes){const value=Math.floor(minutes)%1440;return `${String(Math.floor(value/60)).padStart(2,'0')}:${String(value%60).padStart(2,'0')}`;}
  const DAY=1440,DUSK=19*60,DAWN=5*60;
  const dogs=['shuu','riku','grey'];
  const safeMinute=x=>Number.isSafeInteger(x)&&x>=0&&x<=Number.MAX_SAFE_INTEGER-2*DAY;
  function nightFor(from,to){
    if(!safeMinute(from)||!safeMinute(to)||to<=from||to-from>DAY)return null;
    const day=Math.floor(from/DAY);
    for(let n=Math.max(0,day-1);n<=day+1;n++){
      if(from<(n+1)*DAY+DAWN&&to>n*DAY+DUSK)return n;
    }
    return null;
  }
  function cleanLabel(value,fallback){return typeof value==='string'&&value.trim()?Array.from(value.replace(/[\u0000-\u001f\u007f]/g,'').trim()).slice(0,80).join('')||fallback:fallback;}
  function normalize(raw){
    if(!Array.isArray(raw))return [];
    const out=new Map();
    for(const row of raw){
      if(!row||!dogs.includes(row.dog)||!Number.isSafeInteger(row.night)||row.night<0||nightFor(row.from,row.to)!==row.night||out.has(row.night))continue;
      out.set(row.night,{night:row.night,from:row.from,to:row.to,dog:row.dog,dogName:cleanLabel(row.dogName,row.dog),spot:cleanLabel(row.spot,'湖畔')});
    }
    return Array.from(out.values()).sort((a,b)=>a.night-b.night);
  }
  function record(state,{kind,from,to,dogName,spot}={}){
    if(!state||kind!=='camp'||!state.dogFollowing||!dogs.includes(state.dog))return null;
    const night=nightFor(from,to);
    if(night===null)return null;
    const rows=normalize(state.campMemories);
    if(rows.some(row=>row.night===night))return null;
    const row={night,from,to,dog:state.dog,dogName:cleanLabel(dogName,state.dog),spot:cleanLabel(spot,'湖畔')};
    state.campMemories=[...rows,row].sort((a,b)=>a.night-b.night);
    return row;
  }
  // All scenery is drawn in native 320 x 160 pixels. Use the same seed on the
  // album page as on the night itself so the stars stay in their places.
  function lakeside(c,progress,image,dog,night){
    const dark=night!==null;
    let seed=Math.imul((night??0)+731,2654435761);
    function rand(n){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return Math.floor(seed*n/4294967296);
    }
    function box(color,x,y,w,h){
      c.fillStyle=color;
      c.fillRect(Math.round(x),Math.round(y),w,h);
    }
    const sky=dark?['#101830','#172345','#1f3057','#2a4365','#385771','#506e81']
                  :['#6fb4d5','#7ec3df','#93cfe4','#afdce8','#d3edf1','#fae4b3'];
    sky.forEach((color,i)=>box(color,0,i*10,320,10));
    const t=Math.floor(progress*60),moon=72+rand(156);
    if(dark){
      for(let i=0;i<96;i++){
        const x=rand(320),y=rand(43);
        box(i%5?'#92b5cc':'#f8ecbf',x,y,1,1);
        if((i+t)%31===0){box('#eefafe',x-1,y,3,1);box('#eefafe',x,y-1,1,3);}
      }
      for(let y=-7;y<=7;y++){
        const r=Math.floor(Math.sqrt(51-y*y));
        box('#fff1be',moon-r,19+y,2*r+1,1);
      }
    }
    for(let x=0;x<320;x+=2){
      const y=40+6*Math.sin(x/21)+3*Math.cos(x/9)+rand(2);
      box(dark?'#273851':'#679394',x,y,2,60-Math.round(y));
      const edge=53+3*Math.cos(x/16)-rand(5);
      box(dark?'#112839':'#3c6660',x,edge,2,60-Math.round(edge));
    }
    box(dark?'#244563':'#4897ab',0,60,320,39);
    for(let i=0;i<156;i++){
      const y=rand(38);
      box(i%3?(dark?'#193956':'#38859c'):(dark?'#416380':'#8acacc'),
        (rand(320)+t*(i%2?1:-1)*.22+320)%320,61+y,2+rand(17),1);
      if(i%4===0)box(dark?(i%8?'#a7c7d0':'#f9e0ab'):'#cce8df',
        moon+(rand(9)-5)*(1+y/13)+Math.sin(i+t*.18)*3,61+y,3+rand(10),1);
    }
    const pine=dark?'#101f2b':'#225347';
    for(const side of [0,320]){
      for(let i=0;i<6;i++){
        const x=side?320-i*10:i*10,h=66-i*7+rand(13);
        box(pine,x-2,89-h,4,h+10);
        for(let j=0;j<h-8;j+=2){
          const w=1+Math.floor(j*.16+(j%11)*.4);
          box(pine,x-w,89-h+j,2*w,3);
        }
      }
    }
    const land=dark?'#202e32':'#739050';
    for(let x=0;x<320;x+=2){
      const y=98-Math.round(10*(Math.abs(x-160)/160)**3)-rand(3);
      box(land,x,y,2,160-y);
      box(dark?'#587170':'#b2bc71',x,y,2,1);
    }
    for(let i=0;i<330;i++){
      const x=rand(320),y=99+rand(61);
      box(i%2?(dark?'#344444':'#849956'):(dark?'#132532':'#556e42'),x,y,2+rand(7),1);
      if(x<65||x>276)box(dark?'#496053':'#b5be6b',x,y-3,1,3);
    }
    function oval(color,x,y,w,h){
      for(let j=-h;j<=h;j++){
        const r=Math.round(w*Math.sqrt(1-(j/h)**2));
        box(color,x-r,y+j,2*r+1,1);
      }
    }
    if(dark){
      oval('#ab63352e',205,132,90,26);
      oval('#ec8f3b38',223,131,65,21);
      oval('#ffad4444',237,130,39,14);
    }
    // A pair of walking boots, toes angled away from each other.
    for(const direction of [-1,1]){
      const x=98+direction*14;
      function strip(y,offset,w,h,color){
        box(color,x+direction*offset-Math.floor(w/2),y,w,h);
      }
      strip(136,0,21,24,'#101c2a');
      strip(137,0,17,23,'#3e5364');
      strip(142,-5,4,18,'#627b88');
      strip(149,0,15,2,'#24374a');
      strip(151,3,8,2,'#2b4054');
      strip(119,4,13,3,'#311e1b');
      strip(121,4,19,14,'#311e1b');
      strip(124,3,23,10,'#311e1b');
      strip(133,1,21,11,'#311e1b');
      strip(121,4,13,3,'#b87040');
      strip(124,4,17,8,'#8c472b');
      strip(125,8,7,2,'#cb8650');
      strip(130,2,17,10,'#69371f');
      for(let i=0;i<3;i++)strip(130+i*3,2-i,10,1,'#e3aa67');
      strip(140,1,17,2,'#a46b3c');
      strip(144,0,17,2,'#85939a');
    }
    if(dog && image?.complete && image.naturalWidth){
      const row={shuu:0,riku:1,grey:2}[dog]??0;
      oval('#0e1924a8',167,142,36,5);
      c.drawImage(image,320,row*320,320,320,122,74,90,90);
      if(dog==='shuu'){
        for(let y=0;y<16;y++){
          const x=164+Math.round(5*Math.sin(y*.20));
          box('#14304b',x,105+y,4,1);
          box(y<7?'#5fb9ff':'#286ad0',x+1,105+y,2,1);
        }
        box('#805022',163,120,3,3);box('#ffd584',163,120,2,2);
      }
    }
    if(!dark)return;
    for(let i=0;i<11;i++){
      const a=i*Math.PI*2/11,x=241+24*Math.cos(a),y=132+6*Math.sin(a);
      box('#291e25',x-4,y-2,9,6);box('#84604d',x-3,y-3,7,5);box('#c7905e',x-2,y-3,5,1);
    }
    for(let i=0;i<14;i++){
      box('#582826',222+i*2,128+Math.floor(i/2),4,5);
      box('#b65628',226+i*2,134-Math.floor(i/2),4,3);
    }
    for(let i=0;i<14;i++){
      const x=228+i*2,h=Math.round((10+Math.sin(i*1.1+t*.52)*4+Math.cos(i*.6+t*.37)*3)
        *(1.9-Math.abs(i-6.5)*.18));
      box('#e45323',x,131-h,2,h);
      box('#ffa22e',x,132-Math.ceil(h*.72),2,Math.ceil(h*.72));
      box('#fff09a',x,132-Math.ceil(h*.4),2,Math.ceil(h*.4));
    }
    for(let i=0;i<8;i++){
      const age=(t+i*7)%43;
      box(age<24?'#ffdc79':'#e98c49',232+(i*13)%19+age*.21+Math.sin(i+age*.25)*3,116-age,1,2);
    }
  }
  function paint(canvas,kind,progress,images,dog,night=0){
    const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,320,160);
    if(kind==='inn'){
      c.fillStyle='#6c6843';c.fillRect(0,0,320,160);
      if(images.inn?.complete&&images.inn.naturalWidth)c.drawImage(images.inn,410,385,610,360,0,0,320,160);
      // Lattice-shaped shoji light drifts across the original tatami artwork.
      c.save();c.translate(28+Math.round(progress*36),20);c.transform(1,0,-.45,1,0,0);
      c.fillStyle=`rgba(255,235,172,${.12+Math.sin(progress*Math.PI)*.22})`;
      for(let y=0;y<3;y++)for(let x=0;x<4;x++)c.fillRect(x*25,y*28,22,25);c.restore();
    }else{
      lakeside(c,progress,images.dog,dog,night);
    }
  }
  function present(canvas,{kind='inn',dog='riku',from,to,onFrame=()=>{},onFinish=()=>{},clock,media}={}){
    const night=kind==='camp'?nightFor(from,to):null;
    const length=night===null?duration:3200;
    const doc=canvas.ownerDocument,env=doc.defaultView,raf=clock||{now:()=>env.performance.now(),request:fn=>env.requestAnimationFrame(fn),cancel:id=>env.cancelAnimationFrame(id)};
    const reduced=media||env.matchMedia?.('(prefers-reduced-motion: reduce)');let active=true,handle=0,start=raf.now(),last=-Infinity,draws=0;
    const images={};for(const [key,src]of Object.entries({inn:'assets/interior-fishing-inn-v55.png',dog:'assets/dog-idles.png'})){images[key]=new env.Image();images[key].src=src;}
    function finish(){if(!active)return;active=false;if(handle)raf.cancel(handle);handle=0;doc.removeEventListener('visibilitychange',visibility);env.removeEventListener('pagehide',finish);reduced?.removeEventListener?.('change',motion);onFinish();}
    function visibility(){if(doc.hidden)finish();}
    function motion(){if(reduced.matches)finish();}
    function tick(now){handle=0;if(!active)return;if(doc.hidden){finish();return;}const p=Math.min(1,(now-start)/length);
      if(now-last>=1000/20||p===1){paint(canvas,kind,p,images,dog,night);onFrame(label(from+(to-from)*p));draws++;last=now;}
      if(p>=1)finish();else handle=raf.request(tick);
    }
    doc.addEventListener('visibilitychange',visibility);env.addEventListener('pagehide',finish);reduced?.addEventListener?.('change',motion);
    if(doc.hidden||reduced?.matches){onFrame(label(to));finish();}else tick(start);
    return {finish,snapshot:()=>({active,scheduled:Boolean(handle),draws})};
  }
  return {duration,targetMinute,label,paint,present,album:Object.freeze({nightFor,normalize,record})};
});
