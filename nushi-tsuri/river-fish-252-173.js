/* Native-resolution river fish. Each species is a set of anatomical sections,
   a skin painter, membranes and a stroke profile. A section is measured from
   the upper lip towards the caudal fin. Positive vertical offsets point down.
   Only material maps are baked. Bones, projection, light and fins are live. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShuRiverFish = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const W = 448, H = 224, TAU = Math.PI * 2;
  const clamp = (x, a=0, b=1) => Math.min(b, Math.max(a,x));
  const mix = (a,b,t) => a+(b-a)*t;
  const smooth = t => (t=clamp(t),t*t*(3-2*t));
  const byte = c => Math.min(255,Math.max(0,c+.5))|0;
  const rgba = (r,g,b,a=255) => byte(r) | byte(g)<<8 | byte(b)<<16 | byte(a)<<24;
  const rgb = n => (n>>16 & 255) | (n & 65280) | (n & 255)<<16 | 0xff000000;
  const red = c => c&255, green = c => c>>8&255, blue = c => c>>16&255;
  function blend(c,d,t) {
    return rgba(mix(red(c),red(d),t),mix(green(c),green(d),t),mix(blue(c),blue(d),t));
  }
  function ramp(keys) {
    const colors=keys.map(([x,c])=>[x,rgb(c)]);
    return Array.from({length:256},(_,i)=>{
      const p=i/255, k=Math.max(1,colors.findIndex(row=>row[0]>=p));
      const [x,c]=colors[k-1], [y,d]=colors[k];
      return blend(c,d,(p-x)/(y-x));
    });
  }
  function random(seed) {
    return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296);
  }

  // Stations [distance, dorsal edge, ventral edge, half breadth].
  // Fin origins lie just inside the tissue. The free edge goes from the
  // leading to the trailing ray. Third coordinate measures lateral spread.
  const plans = {
    iwana: {
      length:162, skin:charSkin, seed:41271,
      sections:[
        [0,-.9,1.5,0],[1,-3,3.6,2.6],[4,-5.1,5.8,5],[9,-7.6,8.4,7.6],
        [15,-10.6,10.9,9.5],[23,-13.3,13,11.3],[30,-15.1,14.2,12.4],
        [39,-17.3,15.1,13],[52,-19.2,16.1,13.5],[63,-19.7,16,13.6],
        [74,-19,14.8,13],[88,-17.6,12.8,11.8],[101,-15.2,10.3,10.2],
        [113,-12.8,6.9,8],[123,-10.5,4.4,6],[130,-9.7,3.8,5.2],
        [135,-10.1,4.1,4.4],[140,-9.2,3.3,2.4],[144,-6,.5,.6]
      ],
      eye:[12.4,-3.26,3.19], stroke:{lag:6.52, thrust:1.04, wrist:126, shoulder:22},
      fins:[
        {kind:'tail',rays:19,root:[[130,-9,0],[130,3,0]],edge:[
          [136,-11,0],[145,-15.4,0],[154,-20.6,0],[160,-22.5,0],[162,-20.1,0],
          [161,-15,0],[158,-8,0],[157.2,-3.1,0],[158.1,2,0],[161,10,0],
          [161.5,14.8,0],[159,16.2,0],[151,13.7,0],[143,8.5,0],[136,5.4,0]]},
        {kind:'dorsal',rays:12,root:[[61,-16.8,0],[85,-15.8,0]],edge:[
          [62,-20.8,0],[65,-26.6,0],[69,-33.6,0],[71.5,-36.7,0],[74,-37.8,0],
          [77.5,-36.3,0],[82,-32.9,0],[86,-29,0],[89.6,-24.3,0],[91.5,-21,0],[86,-19,0]]},
        {kind:'adipose',rays:0,root:[[111,-11,0],[121,-9,0]],edge:[
          [111,-14,0],[113.6,-17.6,0],[116,-18.9,0],[119.3,-18.8,0],[122,-17.3,0],[123,-15.3,0],[120.4,-13.6,0],[120.6,-11,0]]},
        {kind:'anal',rays:10,root:[[99,8.3,0],[114,4.8,0]],edge:[
          [102,13,0],[107.7,20.8,0],[111,22,0],[115,20.2,0],[119,16.8,0],[122.3,12.4,0],[121,10,0],[116,7.6,0]]},
        {kind:'pelvic',paired:true,rays:9,root:[[73,11.6,6.5],[80,10.4,7.5]],edge:[
          [76.3,16.4,10],[84,23.2,14],[88,25.4,17],[90.8,24.5,17.8],[95.4,19.7,16],[96,17.6,14],[92.8,15.2,12],[85,12.6,9]]},
        {kind:'pectoral',paired:true,rays:13,root:[[30.1,5.6,9.5],[34,3.4,10.8]],edge:[
          [32.3,9,15],[38,14.8,19.2],[45,19.9,24],[50,22.3,27.6],[53.6,22.2,29],
          [56.9,19.8,29.4],[59,16.7,27],[58.2,14.2,26],[54,11,23],[48.4,8.6,19.8],[41,6,15.8]]},
      ],
    },
  };

  // Smooth cubic interpolation avoids angular shoulders and a pinched wrist.
  function sections(rows) {
    const result=[];
    for(let i=1;i<rows.length;i++) {
      const a=rows[i-1], b=rows[i], before=rows[i-2]||a, after=rows[i+1]||b;
      for(let s=a[0];s<=b[0];s++) {
        const ds=b[0]-a[0], t=(s-a[0])/ds, q=1-t;
        const at=j=> mix(a[j],b[j],smooth(t)) + t*q*ds*(
          q*(b[j]-before[j])/(b[0]-before[0]) - t*(after[j]-a[j])/(after[0]-a[0]));
        result[s]={top:at(1),bottom:at(2),radius:at(3)};
      }
    }
    return result;
  }
  // Texture space is continuous along the curved side of the fish, with
  // extra samples for portrait magnification and oblique views.
  const U=3, V=128;
  const flank = ramp([[0,0x151d20],[.025,0x292925],[.06,0x48503e],[.10,0x56583b],
    [.18,0x49492d],[.27,0x414533],[.39,0x4a503b],[.46,0x606341],
    [.53,0x7b794c],[.6,0x9b8859],[.67,0xb29766],[.73,0xd3af7e],[.79,0xe8cda0],
    [.84,0xf2e3c6],[.88,0xe8e1c7],[.925,0xb6bbac],[.96,0x88988f],[.988,0x617a78],[1,0x304344]]);
  const cheek = ramp([[0,0x252628],[.08,0x534a35],[.23,0x574e38],[.43,0x786644],
    [.6,0x9e8250],[.74,0xd5ae6c],[.85,0xe5cb96],[.94,0xb2ad8f],[1,0x506762]]);
  function mouthLine(s){return -.12+4.85*smooth((s+1)/19)+.27*Math.sin(s*.31);}
  function charHead(plan,s,y,v,grain,base) {
    const [ex,ey,er]=plan.eye, x=s-ex, h=y-ey, d=Math.sqrt(x*x+h*h);
    const plate=Math.sqrt(((s-19.3)/11.35)**2+((y+.4)/12.3)**2);
    let c=cheek[clamp(v*255,0,255)|0], k=grain*.5, shine=0;
    // Cheek, preopercle, gill slit and reflected light on the gill cover.
    if(s>15) {
      if(plate>1.08)c=base;
      else{
        const arc=Math.hypot((s-17.1)/8.3,(y-.45)/9.4);
        k+=18*(1-plate)-14*plate**4;
        if(arc<1.08&&s>17)k+=arc>.98?-24:arc>.9?22:0;
        const patch=((s-21.8)/6.6)**2+((y-3.2)/4.4)**2;
        if(patch<1.6)c=blend(c,rgb(0xf5b658),.78*(1-patch/1.6));
        if(patch<.33)shine=51*(1-patch/.33);
        if(plate>.76&&s>18) {
          if(plate>1.018)c=blend(base,rgb(0x594634),.39);
          else if(plate>.982)c=rgb(y<4?0x4c3a2a:0x6c6154);
          else if(plate>.927)c=rgb(y<0?0xb9b391:0xf4deaf);
          else if(plate>.88)c=blend(c,rgb(0xa8876a),.7);
        }
        if(y>7.5&&s>21&&plate<.91)k+=13*Math.sin(plate*38);
      }
    }
    const ridge=-2-s*.355;
    if(y<ridge) k+= (y-ridge>-.77?22:-9);
    if(s<10 && y<-.3)k+=13*Math.cos(y*1.3+s*.64);
    // Joint runs back past the iris. Paint the lower lip on the skin too,
    // so that the closed mouth remains continuous through a turn.
    const gape=mouthLine(s);
    if(s<19.35 && y>=gape-1.65 && y<gape+2.9) {
      const edge=y-gape;
      k=grain*.28;
      c=rgb(edge< -1.08?0x987a50:edge<-.37?0xe4ca8b:edge<.47?0x2f201e:
        edge<1?0x99543a:edge<1.52?0xdf9d73:edge<2.38?0xffedc5:0xb59270);
    } else if(y>=gape+2.8 && s<20.5) {
      c=blend(c,rgb(0xffecd2),.83*(1-smooth((v-.82)/.18)));
      if(y-gape<3.8)k-=13;
    }
    if(s>15.6&&s<21&&y>1.6&&y<8.8) {
      const joint=Math.hypot((s-18.8)/1.84,(y-4.8)/2.33);
      if (joint<1.16)c=blend(c,rgb(0xd5a875),smooth((s-16.7)/3));
      if (joint<.69&&y<5.15)c=blend(c,rgb(0x623a23),.7);
      if (joint>1.11&&joint<1.39&&s>18)k+=21;
    }
    if(s<9&&Math.hypot((s-5.6)*.69,y+2.2)<.97)c=rgb(y< -2.6?0xcfb678:0x261f1a);
    if(d<er+1.73) {
      const f=d/er;
      k+=h<0?-8:14;
      if(f<1.32)c=blend(c,rgb(h<0?0x665437:0xddbe7e),.68);
      if(f<1.08)c=blend(c,rgb(0x7a5a36),.54);
    }
    if(y>6.3&&s<30){
      const reflected=clamp((y-6.3)/5)*(1-smooth((v-.84)/.15));
      c=blend(c,rgb(0xffebc7),reflected*.85);
    }
    if(s<10){
      const center=rgb(v<.35?0x605439:v<.51?0xa98251:v<.7?0xd7ac77:0xe6d5af);
      c=blend(c,center,(y<gape-.3||y>gape+.4 ? .7 : .25)*(1-smooth(s/9)));
    }
    if(s>31)c=blend(c,base,(s-31)/2);
    return rgba(red(c)+k+shine,green(c)+k+shine,blue(c)+k+shine);
  }

  // A seeded point field in tissue coordinates. The spot centres, lobes,
  // halos and scale flecks do not change when a frame is drawn again.
  function scatterSpots(plan, pixels, rng) {
    const seeds=[];
    for(let n=0;n<550;n++){
      const s=21+rng()*113, t=.025+(rng()**1.15)*.672;
      const station=plan.rings[Math.round(s)], span=station.bottom-station.top;
      const y=mix(station.top,station.bottom,t);
      if((s<31&&y> -9.3)||(s>112&&t>.61))continue;
      const low=t>.49;
      if(low&&rng()<.41)continue;
      const radius=(.41+rng()**1.24*1.39)*(t<.15?.65:1)*(s>112?.73:1);
      if(seeds.some(p=>(s-p.s)**2+(y-p.y)**2 < (radius+p.radius+(low?2.1:2.16))**2))continue;
      seeds.push({s,y,radius});
      const amber=low&&rng()>.12, hu=rng(), tilt=rng()*.52-.26;
      const pearl=amber?blend(rgb(0xf09a41),rgb(0xffce75),hu):blend(rgb(0xc6c59d),rgb(0xf7eacc),hu);
      const compress=Math.min(1,.57+1.6*t)*(.81+rng()*.35);
      for(let i=Math.floor((s-radius*1.8)*U);i<=(s+radius*1.8)*U;i++){
        const sect=plan.rings[Math.round(i/U)];
        const dy=sect.bottom-sect.top, a=(i/U-s)/radius;
        const lo=Math.max(0,Math.floor((y-2*radius-sect.top)/dy*V));
        const hi=Math.min(V-1,Math.ceil((y+2*radius-sect.top)/dy*V));
        for(let j=lo;j<=hi;j++){
          const b=(sect.top+j/(V-1)*dy-y)/(radius*compress)+tilt*a;
          const distance=a*a+b*b+.094*Math.sin(5*a+3*b)+.081*Math.sin(6*b-2*a);
          if(distance>=1.85)continue;
          const k=i*V+j;
          const core=blend(pearl,rgb(amber?0xffebb0:0xfff9e8),clamp(.55-.4*distance-b*.3));
          const strength=(.65+.15*hu+.18*rng())*smooth((1.37-distance)/.86);
          pixels[k]=blend(blend(pixels[k],rgb(0x352919),.145*(1-strength)),core,strength);
        }
      }
    }
  }

  function* charSkin(plan,side) {
    const rng=random(plan.seed+(side<0?447:0)), count=(plan.rings.length-1)*U+1;
    const pixels=new Uint32Array(count*V);
    for(let i=0;i<count;i++){
      if(i%16===15)yield;
      const s=i/U, a=plan.rings[Math.floor(s)], b=plan.rings[Math.ceil(s)];
      const top=mix(a.top,b.top,s%1), bottom=mix(a.bottom,b.bottom,s%1);
      const lateral=.541+.016*Math.sin(s*.055)-.064*smooth((s-90)/44);
      for(let j=0;j<V;j++){
        const v=j/(V-1), y=mix(top,bottom,v);
        const grain=(rng()+rng()-1)*15;
        // The myomeres are visible under the tiny scales, curving backwards
        // towards both edges. Specular flecks have an uneven broken cadence.
        const bow=Math.abs(v-.54), muscle=Math.sin(.52*s-bow*4+.3*Math.sin(s*.49));
        const dapple=Math.sin(.33*s+.62*y)+Math.sin(s*.84-y*.07)+Math.cos(.157*s-y*.71);
        const bend=v+.018*muscle+.005*dapple;
        let c=flank[clamp(bend*255,0,255)|0];
        if(s>29) {
          const scaleY=(v-.5)*24+.68*Math.sin(.054*s)+.12*muscle;
          const row=Math.floor(scaleY);
          const scaleX=s*.59+(row&1)*.5+.078*dapple+.07*row;
          const rim=(scaleY-row-.41)**2 + (scaleX-Math.floor(scaleX)-.41)**2;
          const glint=clamp((.18-Math.abs(.22-rim))*6.7);
          const texture=(glint-.43)*(9+16*rng())*clamp((.43-bow)*4);
          const highlight=Math.max(0,1-Math.abs(v-.146-.029*Math.sin(s*.068))*16);
          const gloss=Math.max(0,1-Math.abs(v-.389-.05*Math.sin(s*.083))*10);
          const k=.82*grain+texture+5*muscle+dapple*3.1+highlight*(32+9*rng())+gloss*9;
          const tail=smooth((s-101)/34), m=1-.26*tail;
          c=rgba(red(c)*m+k,green(c)*m+k+tail*5,blue(c)*m+k+highlight*17+gloss*7+tail*10);
          if(Math.abs(v-lateral)<.009&&s<135) c=blend(c,rgb(0x443824),.44);
          if(Math.abs(v-lateral-.013)<.009&&s<135) c=blend(c,rgb(0xedd198),.36);
          if(v>.31&&v<.68&&rng()<.028)c=blend(c,rgb(0xf8eed3),.25);
        }
        if(s<33)c=charHead(plan,s,y,v,grain,c);
        if(j===0||j===127)c=blend(c,rgb(0x161d19),.63*smooth((s-9)/16));
        if(s<17&&v>.9)c=blend(c,rgb(0xe7d3b5),.9*(1-smooth(s/17)));
        if(s>128) {
          const edge=smooth((s-128)/15);
          c=blend(c,rgb(v<.45?0x535136:0x8b774d),.80*edge);
          if((Math.floor(v*21)&1)===0)c=blend(c,rgb(0xeac88a),.25*edge);
        }
        pixels[i*V+j]=c;
      }
    }
    scatterSpots(plan,pixels,rng);
    return pixels;
  }

  // Material coordinates across the fin (ray number) and along each ray.
  // Faint forked rays show through the translucent, mottled inter-ray web.
  function membrane(fin) {
    const w=192,h=64, data=new Uint32Array(w*h), rng=random(1181+fin.rays);
    const soft=fin.kind==='adipose', tail=fin.kind==='tail';
    const lower=fin.paired||fin.kind==='anal';
    const tones=ramp(lower ? [[0,0x554437],[.12,0x8e5c33],[.36,0xb46d37],[.71,0xcf7840],[.9,0xc36a34],[1,0x864022]]:
      [[0,0x4f5339],[.29,0x675736],[.57,0x80603a],[.84,0x907146],[1,0x483d29]]);
    for (let i=0;i<w;i++) for (let j=0;j<h;j++){
      const u=i/(w-1), v=j/(h-1);
      const across=(u+.018*Math.sin(11*u)*v+.011*Math.sin(5*v+u*4))*fin.rays;
      const f=across-Math.floor(across);
      const split=.13*smooth((v-.52)*3.3);
      const dist=Math.abs(Math.abs(f-.48)-split);
      const ray=soft?0:clamp(1-dist*4), hot=soft?0:clamp(1-dist*9.1);
      const seam=Math.min(1,Math.min(u*18,(1-u)*19,(1-v)*19));
      let c=tones[byte(255*v)], k=(rng()-.5)*16+ray*37+hot*34-(f<.23?16:0)+9*Math.cos(22*u);
      let alpha=soft?236:clamp(220-88*v+ray*78+(1-seam)*61,86,255);
      if(tail){
        k+=17*Math.cos(8*u)-8;
        c=blend(c,rgb(0x483f2b),.26);
      }
      if(!lower){
        const spots=Math.sin(41*u+5*v)*Math.sin(25*v-u*12);
        if(spots>.71)k+=(spots-.71)*185;
        if(soft)k=22*Math.sin(5*v)+17*Math.cos(8*u+3*v)-16*v+22*u+16*rng();
      }
      if(lower&&(u<.11||(v>.86&&u<.39))) {
        c=blend(c,rgb(0xfff1d9),Math.max(smooth((.106-u)*19),smooth((v-.86)*13)*smooth((.39-u)*8)));alpha=248;k*=.46;
      }
      if(v>.974||u>.987||u<.008)k-=36;
      if(tail && v<.55) {
        c=blend(c,rgb(u<.53?0x454730:0x7e714c),1-smooth(v/.55));alpha+=61*(1-v/.55);
      }
      data[i*h+j]=rgba(red(c)+k,green(c)+k,blue(c)+k*.83,alpha);
    }
    return {data,w,h};
  }
  // Split the one-time texture work into idle slices. A direct draw can
  // always complete the remaining steps synchronously, including offline.
  function* materials(plan) {
    plan.rings=sections(plan.sections);
    plan.skins=[];
    for(const sign of [1,-1]){
      const data=yield* plan.skin(plan,sign);
      plan.skins.push({data,w:U*(plan.rings.length-1)+1,h:V});
      yield;
    }
    for(const fin of plan.fins){
      fin.material=membrane(fin);
      yield;
    }
    plan.ready=true;
  }
  function prepare(plan,budget) {
    if(plan.ready)return;
    const job=plan.job ||= materials(plan);
    const start=budget?performance.now():0;
    do {
      if(job.next().done){plan.job=null;return;}
    } while(!budget||(budget.timeRemaining()>2&&performance.now()-start<4));
  }
  if(typeof requestIdleCallback==='function'){
    const plan=plans.iwana;
    requestIdleCallback(function warm(budget){
      prepare(plan,budget);
      if(!plan.ready)requestIdleCallback(warm);
    });
  }

  // Editor-only colour recipes. Keep the same skeleton, membrane opacity,
  // markings and eye. No new encounters or specimen IDs are registered.
  const pigments = {
    gold: [[0,0x211712],[.26,0x905527],[.57,0xe7a436],[.84,0xffdf97],[1,0xfff4cd]],
    pale: [[0,0x433c36],[.27,0xa5998b],[.58,0xd4c3ad],[.82,0xf2e6d6],[1,0xfffafa]],
  };
  function variant(plan,name) {
    if(!Object.hasOwn(pigments,name))return plan;
    const versions=plan.versions ||= new Map();
    if(versions.has(name))return versions.get(name);
    const tones=ramp(pigments[name]);
    const repaint=tex=>({...tex,data:tex.data.map(c=>{
      const y=(red(c)*54+green(c)*183+blue(c)*19)>>8;
      return (tones[y]&0xffffff)|(c&0xff000000);
    })});
    const copy={...plan,skins:plan.skins.map(repaint),
      fins:plan.fins.map(fin=>({...fin,material:repaint(fin.material)}))};
    versions.set(name,copy);
    return copy;
  }

  const waters={
    guide: [0,0,0,0,1], tank:[32,107,103,.077,.99],
    stream:[43,126,137,.089,.98], deep:[24,83,109,.19,.86]
  };
  const buffers=new WeakMap();
  const maxLength=1+Math.max(...Object.values(plans).map(p=>p.length));
  function acquire(ctx) {
    let f=buffers.get(ctx);
    if(!f){
      const img=ctx.createImageData(W,H);
      f={img, pixels:new Uint32Array(img.data.buffer,img.data.byteOffset,W*H),
        z:new Float32Array(W*H), spine:Array.from({length:maxLength},()=>({})),
        vertices:Array.from({length:48},()=>({})),finRows:Array.from({length:10},()=>({}))};
      buffers.set(ctx,f);
    }
    f.pixels.fill(0);
    f.z.fill(-Infinity);
    return f;
  }

  // Integrate angles rather than stretching columns of an image. A lateral
  // wave passes through the shoulder, elastic wrist and trailing caudal rays.
  // During a turn the head has already changed course while the trunk is
  // catching up. Line tension uses the same pivot as a free stroke.
  function buildSpine(f,plan,o) {
    const {phase,drive,turn,shake,brace,flow,effort,breath,portrait,time}=o;
    const yaw=o.heading*Math.PI/6,arc=o.arc;
    const front=Math.sin(yaw+(arc?.lead||0)),side=Math.cos(yaw+(arc?.lead||0));
    const {lag,shoulder,thrust,wrist}=plan.stroke;
    const scale=portrait?2.43:2;
    let x=portrait?421:Math.round(o.lip[0]*W*1024)/1024;
    let y=portrait?121:Math.round(o.lip[1]*H*1024)/1024, z=0;
    const look=.302-.064*front;
    const roll=portrait?0:.074*turn+.05*brace+(o.live ? .045 : 0)*drive*Math.sin(phase-.4)+.087*shake;
    const heave=portrait?0:.045*shake+.009*flow*Math.sin(time*2.56);
    const rootAngle=(o.live ? .073*drive*Math.sin(phase+.55) : 0)+.295*shake;
    const arcLag=lag+.31*drive;
    for(let s=0;s<=plan.length;s++){
      const u=s/plan.length, t=Math.max(0,(s-shoulder)/(plan.length-shoulder));
      const tail=smooth((s-wrist)/(plan.length-wrist));
      const shoulderGain=smooth(s/42);
      const flick=Math.sin(phase-arcLag*t-.31*tail);
      const wave=thrust*(.038+drive)*t*(.47+.53*t)*flick;
      const curve=smooth((u-.08)/.88);
      const curl=.13*t+.44*brace*t+(arc?mix(arc.lead,arc.lag,curve):-.76*turn*curve);
      const neck=rootAngle*(1-2*smooth((u-.12)*2.1)+smooth((u-.6)*3.2));
      const bend=portrait?0:wave*(1-.46*(arc?.damp||0))+curl+neck;
      const angle=yaw+bend, sin=Math.sin(angle), cos=Math.cos(angle);
      const p=f.spine[s];
      p.x=x;p.y=y;p.z=z;
      // Project motion toward and away from the viewer. Subtract the
      // neutral course, so that a turn never scales twice.
      const perspective=clamp((z+s*front)*.0032,-.105,.105);
      p.size=scale*(1+front*front*(.46-.5*u)+perspective*(1-front));
      p.sin=sin;p.cos=cos;
      p.roll=roll*(.4+shoulderGain*.6);
      p.light=portrait?1:1+.078*Math.sin(bend)*side+.038*roll+
        .022*effort*Math.sin(phase-u*5)+.025*flow*Math.sin(time*1.37+.077*s);
      // The operculum expands a little between the rigid muzzle and shoulder.
      p.gill=1+breath*.076*clamp(1-Math.abs(s-28)*.13);
      p.lift=front*.20+(o.live ? .061 : 0)*(1-front)+(arc?.look||0);
      x-=scale*cos;
      y-=scale*(front*.183+(1-front)*look*Math.sin(wave+neck)+heave*(1-2*u)+(arc?arc.look*sin+.60*arc.dive:0));
      z-=sin;
    }
    f.front=front;f.side=side;
  }
  function vertex(out,p,v,lateral,u,b,shade=1) {
    const lat=lateral-p.roll*v;
    out.x=p.x-p.sin*lat*p.size;
    out.y=p.y+(v+lateral*(p.lift*p.cos+p.roll))*p.size;
    out.z=p.z+lat*p.cos-p.lift*v;
    out.u=u;out.v=b;out.light=p.light*shade;
    return out;
  }

  // Rasterize a textured triangle with a depth test and interpolated lighting.
  // Use the frame buffer directly, reusing all the large arrays on each draw.
  function lit(c,light,r,g,b) {
    return Math.min(255,(c&255)*light+r+.5) |
      Math.min(255,(c>>8&255)*light+g+.5)<<8 |
      Math.min(255,(c>>16&255)*light+b+.5)<<16 | 0xff000000;
  }
  function triangle(f,a,b,c,texture,translucent) {
    const ax=b.x-a.x,ay=b.y-a.y,bx=c.x-a.x,by=c.y-a.y;
    const det=ax*by-bx*ay;
    // Closed rings have an outward winding. Do not shade their backfaces.
    if(Math.abs(det)<.0001||(!translucent&&a.u>9&&det*f.flank>=0))return;
    const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x)-.5));
    const x1=Math.min(W-1,Math.floor(Math.max(a.x,b.x,c.x)-.5));
    const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y)-.5));
    const y1=Math.min(H-1,Math.floor(Math.max(a.y,b.y,c.y)-.5));
    const {r,g,bias,illum,pixels,z,reverse}=f;
    const dx=by/det,dy=-bx/det,ex=-ay/det,ey=ax/det;
    const du=b.u-a.u,dv=b.v-a.v,eu=c.u-a.u,ev=c.v-a.v;
    const dz=b.z-a.z,ez=c.z-a.z, dl=b.light-a.light,el=c.light-a.light;
    const data=texture.data, stride=texture.h;
    for(let y=y0;y<=y1;y++){
      let p=(x0+.5-a.x)*dx+(y+.5-a.y)*dy, q=(x0+.5-a.x)*ex+(y+.5-a.y)*ey;
      let index=y*W+(reverse?W-1-x0:x0);
      for(let x=x0;x<=x1;x++,p+=dx,q+=ex,index+=reverse?-1:1){
        if(p<-.000001||q<-.000001||p+q>1.000001)continue;
        const depth=a.z+p*dz+q*ez;
        if(depth<=z[index])continue;
        const u=(a.u+p*du+q*eu+.5)|0, v=(a.v+p*dv+q*ev+.5)|0;
        const material=data[u*stride+v];
        const light=(a.light+p*dl+q*el)*illum;
        let col=lit(material,light,r,g,bias);
        if(translucent){
          const alpha=material>>>24, under=pixels[index];
          if(!under)col=col&0xffffff | (alpha<<24);
          else if(alpha<255) {
            const combined=alpha+(under>>>24)*(1-alpha/255);
            col=blend(under,col,alpha/combined)&0xffffff | (byte(combined)<<24);
          }
        }
        z[index]=depth;
        pixels[index]=col;
      }
    }
  }
  const circle=Array.from({length:17},(_,k)=>({
    h:(1-Math.cos(Math.PI*k/16))*.5,r:Math.sin(Math.PI*k/16)
  }));
  function body(f,plan,o) {
    const last=plan.rings.length-1;
    const first=f.side>=0?1:-1, step=o.small?2:1;
    for(const sign of [first,-first]){
      // For a completely broadside, unbent portrait only one side is visible.
      if(o.portrait&&sign<0)continue;
      f.flank=sign;
      const tex=plan.skins[sign>0?0:1];
      let row=0;
      for(let s=0;;){
        const {top,bottom,radius}=plan.rings[s], p=f.spine[s];
        const reflect=(1-Math.abs(p.cos))*.16, sideLight=1-reflect;
        const sheen=o.live ? .095*Math.sin(o.time*1.57+s*.049+p.sin*2.5)+.09*p.roll:0;
        const gape=mouthLine(s), strength=1-smooth(s/19);
        const opening=strength*(o.jaw*2.31+.62*o.breath);
        const gapeV=clamp((gape-top)/(bottom-top),.12,.82);
        for(let k=0;k<=16;k+=step){
          const unit=circle[k];
          let vTex=unit.h, radiusAt=unit.r;
          if(s<20&&k>0&&k<16) {
            const spacing=.33/(bottom-top);
            const h=k<=7?mix(0,gapeV-spacing,k/7):mix(gapeV+spacing,1,(k-8)/8);
            vTex=mix(vTex,h,1-smooth((s-18)/2));
            radiusAt=Math.sqrt(4*vTex*(1-vTex));
          }
          const v=mix(top,bottom,vTex)+(k>=8?opening:0);
          const lateral=radius*radiusAt*sign*p.gill;
          const spec=k>=3&&k<=7 ? (1-Math.abs(k-5)*.31)*sheen : 0;
          const point=vertex(f.vertices[row+k],p,v,lateral,s*U,vTex*(V-1),sideLight+spec);
          if(k&&s){
            const a=f.vertices[20-row+k-step],b=f.vertices[row+k-step],d=f.vertices[20-row+k];
            triangle(f,a,b,point,tex,false);triangle(f,a,point,d,tex,false);
          }
        }
        if(s===last)break;
        row=20-row;
        s=Math.min(s+(s<35?2:(o.small?6:4)),last);
      }
    }
  }

  // Edge-on membranes can become narrower than one pixel. Trace the
  // boundary and a central ray through empty cells only. These faint
  // samples never cover the painted body or write to its depth buffer.
  function membraneEdge(f,a,b,tex) {
    const dx=b.x-a.x,dy=b.y-a.y;
    const steps=1+Math.floor(Math.max(Math.abs(dx),Math.abs(dy)));
    for(let i=0;i<=steps;i++) {
      const t=i/steps, x=Math.floor(a.x+dx*t), y=Math.floor(a.y+dy*t);
      if(x<0||x>=W||y<0||y>=H)continue;
      const k=y*W+(f.reverse?W-1-x:x);
      if(f.pixels[k])continue;
      const u=(mix(a.u,b.u,t)+.5)|0, v=(mix(a.v,b.v,t)+.5)|0;
      const c=tex.data[u*tex.h+v], light=mix(a.light,b.light,t)*f.illum;
      f.pixels[k]=rgba(red(c)*light+f.r, green(c)*light+f.g, blue(c)*light+f.bias,(c>>>24)*.6);
    }
  }

  // Sample a fan in three strips, with delay increasing towards the rim.
  // The leading rays of paired fins spread for braking and fold at speed.
  function finFan(f,fin,sign,o) {
    const {finPhase,phase,drive,brake,flow,turn,brace,shake}=o;
    const {kind,root,edge,material}=fin;
    const nearer=f.side*sign, span=edge.length-1;
    const reach=o.small?2:3;
    const exposure=fin.paired ? .88+.12*clamp(nearer*1.8+.8):1;
    const chest=kind==='pectoral', sail=kind==='dorsal', anal=kind==='anal';
    const scull=(1-.61*drive)*(.58+.27*flow+.34*brake);
    let row=0;
    for(let k=0;k<edge.length;k++){
      const t=k/span, a=edge[k];
      const rs=mix(root[0][0],root[1][0],t);
      const rv=mix(root[0][1],root[1][1],t), rz=mix(root[0][2],root[1][2],t);
      const beat=finPhase-(chest?0:1.65)+sign*(.41+.24*flow)-t*.53;
      const paddle=Math.sin(beat)*scull, steer=sign*(turn+.5*brace);
      for(let m=0;m<=reach;m++){
        const w=m/reach, flex=w*w, tip=mix(rs,a[0],w);
        let s=tip,y=mix(rv,a[1],w),z=mix(rz,a[2],w);
        if(!o.portrait){
          if(fin.paired){
            const spread=(chest?1:.49)*(brake*.84-drive*.37+steer*.48);
            s+=w*(-5.7*spread+2.2*paddle);
            y+=w*(3.1*spread+2.32*paddle)+flex*(chest?1.48:.65)*Math.sin(beat-.6);
            z+=w*(7*spread+3.2*Math.cos(beat)*scull+1.4*flow);
          }else if(sail||anal){
            const fold=(drive*.74-brake*.25+Math.abs(shake)*.16);
            const direction=sail?1:-1;
            s+=w*fold*3.2;
            y+=w*direction*(fold*4.1+.53*Math.sin(finPhase*1.08-.3*t));
            z+=flex*((1+2*drive)*Math.sin(phase-(sail?2.19:3.77)-w*.49)+2.9*turn);
          }else if(kind==='tail'){
            // A flexible membrane trails the last peduncle segment.
            z+=flex*(drive*3.9*Math.sin(phase-6.79-t*.61)+shake*1.6);
            y+=flex*drive*(t-.5)*2.2;
          }else z+=w*.75*Math.sin(phase-4.3);
        }
        s=clamp(s,0,f.spine.length-1);
        const i=s|0, p=f.spine[i], after=f.spine[Math.min(f.spine.length-1,i+1)];
        const light=exposure*(.88+.12*w+.041*Math.sin(phase-w*.91)*drive);
        const point=vertex(f.finRows[row+m],p,y,z*sign,t*(material.w-1),w*(material.h-1),light);
        point.x+=(after.x-p.x)*(s-i);
        point.y+=(after.y-p.y)*(s-i);
        point.z+=(after.z-p.z)*(s-i);
        if(k&&m) {
          const prev=f.finRows[5-row+m-1], base=f.finRows[row+m-1], tip=f.finRows[5-row+m];
          triangle(f,prev,base,point,material,true);
          triangle(f,prev,point,tip,material,true);
          if(m===reach)membraneEdge(f,tip,point,material);
        }
        if(m&&(k===0||k===span||k===(span>>1)))membraneEdge(f,f.finRows[row+m-1],point,material);
      }
      row=5-row;
    }
  }

  // Place the iris on the projected orbit. A slightly domed cornea keeps the
  // pupil round as the snout approaches the camera. Its centre stays on skin.
  function face(f,plan,o){
    const [s,v,r]=plan.eye;
    const p=f.spine[Math.round(s)], ring=plan.rings[Math.round(s)];
    const t=(v-ring.top)/(ring.bottom-ring.top);
    const span=ring.radius*Math.sqrt(4*t*(1-t));
    for(const sign of [1,-1]){
      const visibility=sign*p.cos;
      const reveal=smooth((visibility+.56)/.51);
      if(reveal<.055)continue;
      const eye=vertex({},p,v,sign*span,0,0);
      const rx=r*p.size*(.69+.31*Math.max(0,visibility))*reveal;
      const ry=r*p.size*(.84+.16*Math.max(0,visibility))*(.48+.52*reveal);
      const w=Math.ceil(rx*1.21),h=Math.ceil(ry*1.21);
      const cx=Math.floor(eye.x),cy=Math.floor(eye.y);
      for(let y=-h;y<=h;y++)for(let x=-w;x<=w;x++){
        const u=x/rx,b=y/ry,d=u*u+b*b;
        if(d>1.37)continue;
        const i=(cy+y)*W+(f.reverse?W-1-cx-x:cx+x);
        if(!f.pixels[i] && d>.95) continue;
        const iris=85*Math.max(0,b)-43*d+21*Math.sin(16*Math.atan2(b,u));
        let c=d>1.12?rgb(b>0?0xc7a267:0x473d26):
          d>.91?rgb(0x211d15):d>.375?rgba(184+iris,115+iris,37+iris*.61):
          b<-.21?rgb(0x17201f):rgb(0x080906);
        if((u+.29)**2+(b+.34)**2<.033)c=rgb(0xfffbed);
        if((u-.3)**2+(b-.14)**2<.009)c=rgb(0x747165);
        f.pixels[i]=rgba(red(c)*f.illum+f.r,green(c)*f.illum+f.g,blue(c)*f.illum+f.bias);
      }
    }
    const lip=f.spine[0], x=Math.floor(lip.x), y=Math.floor(lip.y);
    const i=y*W+(f.reverse?W-1-x:x);
    if(!f.pixels[i])f.pixels[i]=rgb(0x917960);
  }
  function supports(id){ return Object.hasOwn(plans,id); }
  function cadence(drive){ return .22+1.55*clamp(drive); }
  function draw(ctx,id,options={}) {
    if(!supports(id))return false;
    const base=plans[id];
    prepare(base);
    const plan=options.pigment ? variant(base,options.pigment) : base;
    const f=acquire(ctx), portrait=!!options.portrait;
    const reverse=!portrait&&!!options.reverse;
    const heading=portrait?0:reverse?6:clamp(options.heading||0,0,6);
    const yaw=heading*Math.PI/6;
    const lip=reverse&&options.lip?[1-options.lip[0],options.lip[1]]:
      options.lip||[.5+.33*Math.cos(yaw),.56+.04*Math.sin(yaw)];
    const water=!portrait&&Object.hasOwn(waters,options.water)?options.water:'guide';
    const scene=waters[water], depth=water==='guide'?0:clamp(options.depth||0);
    const haze=water==='guide'?0:clamp(options.turbidity||0);
    const fog=scene[3]+.094*depth+.136*haze;
    f.r=scene[0]*fog+9*haze;
    f.g=scene[1]*fog;
    f.bias=scene[2]*fog;
    f.illum=(1-fog)*(scene[4]-.033*depth);
    f.reverse=reverse;
    const phase=portrait?0:((options.phase||0)%TAU+TAU)%TAU;
    const live=!portrait&&Number.isFinite(options.time);
    const o={heading,lip,phase,portrait,live,small:!!options.small,arc:water==="tank"&&options.arc,
      drive:portrait?0:clamp(options.drive??.52),
      turn:clamp(options.turn||0,-1,1),brace:clamp(options.brace||0,-1,1),
      shake:portrait?0:clamp(options.shake||0,-1,1),brake:clamp(options.brake||0),
      breath:portrait?0:clamp(options.breath||0),effort:portrait?0:clamp(options.effort||0),
      flow:portrait?0:clamp(options.flow||0),finPhase:options.finPhase??phase,
      jaw:portrait?0:clamp(options.jaw||0,0,2),time:live?options.time:0};
    buildSpine(f,plan,o);
    body(f,plan,o);
    for(const fin of plan.fins){
      if(fin.paired)finFan(f,fin,f.side<0?1:-1,o);
      finFan(f,fin,fin.paired&&f.side<0?-1:1,o);
    }
    face(f,plan,o);
    ctx.putImageData(f.img,0,0);
    return true;
  }
  return Object.freeze({draw, supports, cadence});
});
