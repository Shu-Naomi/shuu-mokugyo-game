// A transparent layer under the fish. All positions here are cosmetic and use
// a fixed set of particle paths, independent of the fishing random stream.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShuRodWater = api;
})(globalThis, function () {
  'use strict';
  const frames = new WeakMap();
  const {sin, cos, round, PI} = Math;
  const clamp = (v,lo,hi) => Math.max(lo, Math.min(v,hi));
  const fract = v => v - Math.floor(v);
  const seed = i => fract(i*0.61803398875);
  function shape(ctx,color,...points) {
    ctx.fillStyle=color;
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2) ctx.lineTo(round(points[i]),round(points[i+1]));
    ctx.fill();
  }
  function bubble(ctx,x,y,r) {
    x=round(x); y=round(y);
    if(r>1){
      ctx.strokeStyle='#90eeff9a';
      ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(x,y,r,0,2*PI); ctx.stroke();
    }
    ctx.fillStyle='#e5ffffdf';
    ctx.fillRect(x,y-r,r>2?2:1,1);
  }
  function haze(ctx,r,color) {
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color); g.addColorStop(1,'transparent');
    ctx.fillStyle=g; ctx.fillRect(-r,-r,2*r,2*r);
  }

  // Broken limbs and long ribbons of grass. The tips lean with the current.
  function weeds(ctx,t) {
    shape(ctx,'#071d20',-86,64,-35,34,-34,12,-51,-7,-50,-13,-27,5,-19,28,
          -8,22,-4,-10,1,-7,1,16,26,5,43,-15,50,-16,41,-2,64,-11,68,-5,30,20,-46,69);
    shape(ctx,'#76553c',-68,56,-28,33,-32,10,-49,-9,-28,8,-23,33,18,12,38,-5,35,4,63,-8,51,3);
    shape(ctx,'#d2ac66',-32,37,18,12,42,-8,35,3,63,-9,26,12);
    for(let i=0;i<24;i++){
      const x=round(seed(i*5)*140-72), h=20+seed(i*3)*54;
      const y=62-h, s=sin(t*2+i)*8+x*.21;
      const bend=x+sin(i)*5+s*.5;
      shape(ctx,i%2?'#155545':'#092d33',x-5,62,bend-4,y+h*.52,x+s,y,
            bend+4,y+h*.49,x+3,62);
      shape(ctx,i%2?'#7bbb45':'#259570',x-4,60,bend-3,y+h*.52,x+s,y,
            bend+1,y+h*.5);
      shape(ctx,'#d0e781',bend-3,y+h*.52,x+s,y,bend,y+h*.45);
    }
  }
  function stone(ctx,x,y,size) {
    ctx.save(); ctx.translate(x,y); ctx.scale(size,size);
    shape(ctx,'#061728',-39,69,-30,31,-10,2,6,-3,19,11,30,44,29,77);
    shape(ctx,'#23445c',-34,69,-28,32,-10,4,5,0,15,14,-2,49,0,69);
    shape(ctx,'#5c8193',-30,35,-10,4,5,0,-1,9,10,7,-8,19,-13,42,-14,23);
    shape(ctx,'#93b6b4',-25,25,-10,3,6,-2,3,2,-8,6);
    shape(ctx,'#0f293b',-32,55,-12,32,-4,36,8,18,-5,46,-10,40);
    ctx.restore();
  }
  function reef(ctx) {
    stone(ctx,-37,21,.95); stone(ctx,9,-6,1.28); stone(ctx,50,26,.8);
    for(let i=0;i<10;i++){
      const x=round(seed(i*3)*90-42), y=24+round(seed(i*2)*29);
      shape(ctx,'#6e2939',x-3,y+22,x-5,y+10,x-11,y+6,x-9,y+3,x-4,y+6,
            x-2,y-9,x+1,y-7,x+2,y+12,x+8,y+3,x+10,y+6,x+2,y+17,x+2,y+22);
      shape(ctx,i%2?'#ee6448':'#ffa154',x-2,y+21,x-3,y+9,x-10,y+4,x-2,y+7,x-2,y-9,
            x+1,y-8,x,y+14,x+8,y+3,x+9,y+5,x,y+17);
      ctx.fillStyle='#ffc695'; ctx.fillRect(x-2,y-9,3,3);
    }
  }
  function silt(ctx,t) {
    ctx.save();
    ctx.translate(0,56); ctx.scale(1.72,.9); haze(ctx,80,'#9f6b48');
    ctx.restore();
    for(let i=0;i<18;i++){
      const p=fract(seed(i*5)+t*.27);
      const x=round((seed(i)*2-1)*(75-p*32)+sin(i+t)*6);
      const y=round(70-p*(58+seed(i*3)*30)), r=round(5+seed(i*7)*14);
      ctx.save();
      ctx.translate(x,y); ctx.scale(1.46,1);
      haze(ctx,r*1.8,i%3?'#bf712eaa':'#ffbd5ea3');
      ctx.restore();
    }
    for(let i=0;i<84;i++){
      const p=fract(seed(i*7)+t*.42);
      ctx.fillStyle=i%2?'#ffdc89':'#a0734c';
      ctx.fillRect(round((seed(i)-.5)*(188-80*p)),round(67-p*(65+seed(i*2)*42)),1+i%3,1+i%2);
    }
  }

  // These banks face inward. Reflect them on the right bank so the streaks
  // travel toward the hazard, opposite the requested rod direction.
  function bank(ctx,terrain,t) {
    if(terrain==='dark'){
      haze(ctx,150,'#010320');
      ctx.fillStyle='#030720'; ctx.fillRect(-150,-216,107,432);
      for(let i=0;i<9;i++){
        const y=i*32-130,x=round(seed(i*12)*48)-9;
        shape(ctx,'#060b25',-130,y-44,x-20,y-32,x,y-9,x-8,y+24,-130,y+37);
        shape(ctx,'#241f49',x-31,y-39,x-9,y-25,x,y-9,x-8,y+24,x-10,y-2,x-32,y+2);
        shape(ctx,'#886cdc',x-12,y-27,x,y-9,x-6,y+9,x-6,y-11);
        shape(ctx,'#574384',x-40,y+12,x-25,y-16,x-12,y-11,x-19,y+3);
        shape(ctx,'#bcacfe',x-24,y-15,x-12,y-11,x-20,y-10);
        shape(ctx,'#070920',x-54,y+34,x-40,y-16,x-31,y-14,x-23,y+22);
      }
    } else if(terrain==='rapid'){
      stone(ctx,-16,18,2); stone(ctx,-60,-9,2.65);
    }
    for(let i=0;i<34;i++){
      const p=fract(seed(i*5)+t*(.6+seed(i)*.4));
      const y=(seed(i)*2-1)*63, x=123-p*218;
      const angle=seed(i)*PI*2-p*1.75, r=15+seed(i*9)*61;
      const tide=terrain==='tide';
      const px=tide?cos(angle)*r:x, py=tide?sin(angle)*r:y-18*cos(x*.024);
      if(terrain!=='dark'){
        ctx.beginPath(); ctx.moveTo(round(px),round(py));
        if(tide){
          for(let step=1;step<=8;step++){
            const a=angle+step*.136, rad=r+step*2.3;
            ctx.lineTo(round(cos(a)*rad),round(sin(a)*rad));
          }
        } else {
          ctx.quadraticCurveTo(x+26,py+11*sin(x*.024),x+47,y-18*cos((x+47)*.024));
        }
        ctx.strokeStyle=i%3?'#b9ffff98':'#4ee3ff78';
        ctx.lineWidth=1+(i%3);
        ctx.stroke();
      }
      bubble(ctx,px,py,1+i%4);
      if(i%2) bubble(ctx,px-6,py-5,1);
    }
  }
  function obstacle(ctx,d,x,y,t) {
    ctx.save();
    ctx.translate(round(x),round(y));
    if(d.dir==='left') ctx.scale(-1,1);
    haze(ctx,106,d.terrain==='dark'?'#130625e0':'#061522dc');
    if(d.terrain==='weed' || d.terrain==='reef'){
      // Continue the outcrop below the central status card, including on
      // large displays where the card covers very little of the seabed.
      shape(ctx,'#061824',-114,99,-74,55,-40,44,-3,49,42,38,72,52,112,99);
      shape(ctx,'#16363d',-92,76,-74,55,-40,44,0,54,-48,50,-65,62);
    }
    switch(d.terrain){
      case 'weed': weeds(ctx,t); break;
      case 'reef': reef(ctx); break;
      case 'mud': silt(ctx,t); break;
      default: bank(ctx,d.terrain,t); break;
    }
    if(d.terrain==='weed' || d.terrain==='reef'){
      for(let i=0;i<46;i++){
        const x=round((seed(i)-.5)*176), y=round(54+seed(i*12)*41+Math.abs(x)*.11);
        const r=round(4+seed(i*7)*10);
        shape(ctx,'#0b2632',x-r,y+3,x-4,y-4,x+4,y-3,x+r,y,x+4,y+4);
        shape(ctx,i%2?'#265059':'#183d4e',x-r,y+2,x-4,y-4,x+4,y-3,x+6,y,x-1,y-1);
      }
    }
    if(d.dir==='up'){
      for(let i=0;i<14;i++){
        const p=fract(seed(i*3)+t*.44);
        bubble(ctx,(seed(i)-.5)*120+6*sin(i+p*3),25-p*60,1+i%3);
      }
    }
    ctx.restore();
  }

  // Each arm has a broad translucent body, a narrow rim and broken foam
  // highlights. The same profile is used for all six edges of an arm.
  const bands=[
    ['#00577397',.1,1.65],
    ['#179ac5ae',.5,.97],
    ['#7fe9ffc2',.82,.48]
  ];
  const profile=Array.from({length:62},(_,i)=>{
    const u=i/61;
    return {u,r:20+237*u*u,lip:sin(PI*u)*(2+15*u),depth:17*(1-u),wave:0,dx:0,dy:0};
  });
  function vortex(ctx,w,h,t,scale) {
    ctx.save();
    ctx.translate(w*.52,h*.47);
    ctx.scale(scale*Math.min(w/485,1.45),scale);
    ctx.save(); ctx.scale(1,.54);
    haze(ctx,274,'#020320'); haze(ctx,109,'#000419');
    ctx.restore();
    for(let arm=0;arm<5;arm++){
      const start=arm*PI*.4+t*1.85;
      for(const point of profile){
        const a=start+point.u*5.1;
        point.wave=point.lip*(1+.22*sin(point.u*26+arm+t*2));
        point.dx=cos(a);
        point.dy=sin(a)*.46;
      }
      for(const [color,offset,thickness] of bands){
        ctx.fillStyle=color;
        ctx.beginPath();
        for(const edge of [1,-1]){
          for(let i=0;i<profile.length;i++){
            const point=profile[edge===1?i:profile.length-1-i];
            const r=point.r+point.wave*(offset+edge*thickness);
            ctx.lineTo(round(r*point.dx),round(r*point.dy+point.depth));
          }
        }
        ctx.fill();
      }
      for(let i=0;i<38;i++){
        const u=fract(seed(i*7)-t*.23), a=start+u*5.1;
        const r=21+237*u*u+sin(PI*u)*(2+16*u)*(seed(i*3)*3-1);
        const x=round(r*cos(a)), y=round(r*sin(a)*.46+17*(1-u));
        if(i%3===0) bubble(ctx,x,y,1+round(u*3));
        else {
          ctx.strokeStyle=i%2?'#f0ffffe0':'#71dfffbe';
          ctx.lineWidth=1+i%2; ctx.beginPath(); ctx.moveTo(x,y);
          ctx.lineTo(round(x-(5+u*13)*sin(a)),round(y+(3+u*6)*cos(a)));
          ctx.stroke();
        }
      }
    }
    for(let i=0;i<106;i++){
      const p=fract(seed(i*9)+t*.32), a=seed(i)*PI*2+p*3;
      const r=(1-p)*144+60+seed(i*5)*60;
      const x=round(cos(a)*r), y=round(sin(a)*r*.33+115-p*151);
      ctx.fillStyle=i%3?'#ffc983af':'#ffedbbdc';
      ctx.fillRect(x,y,1+i%3,1+i%2);
      if(i%7===0) bubble(ctx,x+5,y-21,2+i%3);
    }
    ctx.restore();
  }

  function draw(canvas,battle,now,reduced) {
    if(!canvas) return;
    const d=battle && battle.rodDuel;
    const prev=frames.get(canvas);
    if(!d || d.phase==='land'){
      if(prev) prev.ctx.clearRect(0,0,canvas.width,canvas.height);
      frames.delete(canvas);
      return;
    }
    const hazard=d.event==='terrain' && (d.phase==='tell'||d.phase==='run');
    const storm=d.phase==='final'||d.finale||d.event==='vortex';
    const spark=d.spark&&!reduced?clamp((now-d.spark.at)/540,0,1):1;
    const key=[d.phase,d.terrain,d.event,d.dir,!!storm,!!reduced,spark<1].join('/');
    if(prev && prev.duel===d && prev.key===key && now>=prev.now &&
       now-prev.now<(storm||hazard||spark<1?40:80)) return;
    const ctx=prev ? prev.ctx : canvas.getContext('2d');
    if(!ctx) return;
    const h=216, w=round(h*clamp((canvas.clientWidth||canvas.width)/(canvas.clientHeight||canvas.height),.5,4));
    const same=prev && prev.duel===d && prev.key===key && prev.w===w;
    if(reduced && same && canvas.width===w && canvas.height===h){
      prev.now=now;
      return;
    }
    if(canvas.width!==w) canvas.width=w;
    if(canvas.height!==h) canvas.height=h;
    ctx.clearRect(0,0,w,h);
    // Pick the spot once at the tell. Keep it fixed while the fish runs.
    const hold=hazard && prev && prev.duel===d && prev.hazard &&
      prev.w===w && prev.dir===d.dir && prev.terrain===d.terrain && (same||d.phase==='run');
    const x=hold ? prev.x : w*(d.dir==='left' ? .86 : d.dir==='right' ? .14 : clamp(battle.x*.01,.38,.62));
    const y=hold ? prev.y : h*(d.dir==='up' ? .56 : clamp(battle.y*.01,.29,.47));
    frames.set(canvas,{ctx,key,duel:d,w,now,x,y,hazard,dir:d.dir,terrain:d.terrain});
    const t=reduced?0:now*.001;
    ctx.save();
    if(storm){
      const p=d.phase==='final' && !reduced ? clamp(d.progress||0,0,1) : 1;
      vortex(ctx,w,h,t,.38+.62*(1-(1-p)**3));
    } else {
      ctx.globalAlpha=.42;
      for(let i=0;i<23;i++){
        const rise=fract(seed(i*3)+t*(.043+.04*seed(i)));
        bubble(ctx,seed(i)*w+sin(i+t)*5,(1-rise)*h,1+i%2);
      }
      if(hazard){
        ctx.globalAlpha=d.phase==='run'?1:.89;
        obstacle(ctx,d,x,y,t);
      }
    }
    if(spark<1){
      // Gold glints spread from the original contact, behind the silhouette.
      ctx.globalAlpha=1-spark*spark;
      for(let i=0;i<13;i++){
        const a=i*PI*2/13, r=(25+seed(i)*17)*(1+spark);
        const x=round(w*d.spark.x/100+cos(a)*r),y=round(h*d.spark.y/100+sin(a)*r*.76-7*spark);
        const size=i%3===0?3:2;
        ctx.fillStyle='#ffce47';
        ctx.fillRect(x-size,y,size*2+1,1);ctx.fillRect(x,y-size,1,size*2+1);
        ctx.fillStyle='#fffde8';ctx.fillRect(x-1,y-1,2,2);
      }
    }
    ctx.restore();
  }
  return {draw};
});
