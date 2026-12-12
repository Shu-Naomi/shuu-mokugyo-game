/* Whitewater in the three Hoshimi views. All coordinates refer to a 1024 x 512
 * projection of the full painting, before the bottom-aligned camera crop.
 * Water is read once from the graded scene. Only the small rapids, eddies and
 * falling curtains are resampled, never the rocks, the deck or the UI. */
(function(root) {
  'use strict';
  const W=1024,H=512, TAU=2*Math.PI;
  const clamp=x=>x<0?0:x>1?1:x;
  function noise(i){
    i=Math.imul(i^(i>>>16),0x7feb352d);
    i=Math.imul(i^(i>>>15),0x846ca68b);
    return ((i^(i>>>16))>>>0)/4294967296;
  }
  // Curtains: lip left/right/y, toe left/right/y. Plumes: centre x/y,
  // width, maximum height. Eddy radii follow the painted perspective.
  const views={
    'stream-bridge-upstream':{
      bounds:[0,68,1024,318],
      rocks:[
        [[210,316],[223,299],[249,273],[276,273],[310,286],[332,311],[327,319],[276,326],[227,322]],
        [[196,365],[204,353],[235,342],[260,349],[274,362],[261,371],[225,373]],
        [[86,310],[98,297],[122,293],[144,299],[153,311],[141,316],[107,316]],
        [[195,256],[208,229],[243,194],[287,218],[311,254],[282,262],[219,264]],
        [[339,258],[350,249],[365,248],[379,259],[362,262]],
        [[337,230],[365,201],[391,201],[421,226],[405,233],[351,236]],
        [[472,177],[490,146],[508,139],[545,142],[566,158],[579,181],[538,184],[492,181]],
        [[491,217],[508,199],[520,201],[534,218],[519,222]],
        [[566,232],[582,212],[614,202],[641,211],[654,230],[623,239],[578,236]],
        [[411,342],[430,332],[451,342],[439,347],[416,346]]
      ],
      falls:[[677,731,75,667,716,163],[491,560,106,491,551,148],[562,579,108,550,570,152],
        [450,487,154,438,470,175],[396,496,205,424,494,226],[533,587,213,517,563,234],
        [305,333,219,326,353,245]],
      plumes:[[681,163,60,33],[653,166,32,20],[567,151,14,14],[465,155,27,18],
        [449,225,59,10],[540,234,40,9],[334,243,23,9]],
      spray:[[628,126,671,162],[715,115,732,146],[453,132,485,155]],
      current:[[412,152],[566,147],[725,147],[708,195],[673,226],[568,256],
        [445,282],[307,256],[298,220],[380,184],[408,177]],
      eddies:[[267,258,85,31],[352,260,75,19],[119,315,103,26],[276,318,116,28],
        [168,342,51,15],[231,366,95,20],[431,348,57,14],[612,229,96,19],
        [492,182,94,19],[918,356,58,21],[933,301,50,14],[135,274,88,18]],
      seams:[[72,290,213,330],[167,350,286,377],[280,255,510,275],[608,178,752,211]]
    },
    'mountain-stream':{
      bounds:[0,104,1024,339],
      rocks:[
        [[246,340],[263,311],[306,291],[347,305],[370,340],[337,350],[275,351]],
        [[361,272],[389,238],[422,238],[454,270],[420,280],[383,278]],
        [[519,221],[545,180],[569,174],[606,180],[641,224],[596,227]],
        [[615,295],[640,257],[687,248],[719,268],[735,297],[670,302]],
        [[444,409],[465,389],[496,376],[525,385],[541,410],[493,417]]
      ],
      falls:[[750,800,112,739,780,207],[545,619,139,550,610,182],[617,634,141,601,624,185],
        [496,538,188,478,516,220],[446,527,244,464,530,277],[592,642,258,568,620,290],
        [342,362,260,352,384,292]],
      plumes:[[747,207,42,37],[720,210,32,21],[511,192,35,20],[621,184,15,12],
        [490,273,58,11],[579,288,40,12],[365,288,20,11]],
      spray:[[701,166,743,204],[489,166,534,189]],
      current:[[457,193],[609,180],[778,186],[752,237],[668,274],[623,316],
        [481,354],[340,296],[331,263],[437,230],[458,218]],
      eddies:[[308,343,110,28],[209,344,87,20],[224,408,77,22],[367,420,75,22],
        [497,413,102,26],[668,298,97,25],[557,222,108,25],[933,373,64,24]],
      seams:[[69,330,251,369],[155,359,290,384],[241,376,576,420],[340,262,648,316]]
    },
    'stream-bridge-downstream':{
      bounds:[344,151,331,64],falls:[],plumes:[[514,173,49,5],[564,193,58,6]],spray:[],
      current:[[367,171],[500,158],[581,174],[650,206],[587,204],[454,189]],
      eddies:[],seams:[]
    }
  };

  // Noise varies across as well as along the stream. The texture wraps, but
  // rills accelerate independently with the square root of the drop distance.
  function* streaks(){
    const table=new Float32Array(128*256);
    for(const [dx,dy,gain] of [[4,16,.54],[2,8,.42],[1,4,.27]]){
      const sample=(px,py)=>noise((px+1)*859+(py%(256/dy))*10103+dx*71)-.5;
      for(let y=0;y<256;y++){
        if((y&63)===0)yield;
        const sy=y/dy,j=sy|0,t=sy-j;
        for(let x=0;x<128;x++){
          const sx=x/dx,i=sx|0,u=sx-i;
          const value=(sample(i,j)*(1-u)+sample(i+1,j)*u)*(1-t)+(sample(i,j+1)*(1-u)+sample(i+1,j+1)*u)*t;
          table[y*128+x]+=gain*value;
        }
      }
    }
    return table;
  }
  let texture;
  function* prepare(canvas,source,kind,env) {
    const map=views[kind];if(!map)return null;
    const [ox,oy,width,height]=map.bounds, size=width*height;
    canvas.width=W;canvas.height=H;
    canvas.style.objectFit='cover';canvas.style.objectPosition='center bottom';
    const ctx=canvas.getContext('2d');
    const scratch=canvas.ownerDocument.createElement('canvas');
    scratch.width=width;scratch.height=height;
    const g=scratch.getContext('2d',{willReadFrequently:true});
    g.drawImage(source,-ox,-oy,W,H);
    const src=g.getImageData(0,0,width,height).data;
    const frame=ctx.createImageData(width,height),dst=frame.data;
    yield;
    if(!texture)texture=yield* streaks();
    const pixel=(x,y)=>(y-oy)*width+x-ox;
    const night=env.period==='night',warm=env.period==='evening';
    const weather=env.weather==='rain'?.82:env.weather==='cloudy'?.91:1;
    const rgb=night?[.38,.49,.72]:warm?[1,.78,.61]:env.period==='dawn'?[.73,.77,.91]:[1,1,1];
    const red=rgb[0]*weather,green=rgb[1]*weather,blue=rgb[2]*Math.min(1,weather+.04);
    const white='rgb('+[240*red,252*green,255*blue].map(Math.round).join(',')+')';
    const wet=new Uint8Array(size),foam=new Float32Array(size);
    // Inverse exposure is only for classifying water. Rendering retains the
    // scene's original time, weather, tint and individual dark channels.
    for(let i=0;i<size;i++){
      if((i&32767)===0)yield;
      const k=i*4,r=src[k]/red,g=src[k+1]/green,b=src[k+2]/blue;
      if(b>g*.89 && g>r*.95 && b>r*.97 && (b>r+23 || g>166)){
        wet[i]=1;
        foam[i]=clamp((r*.58+g*.27+b*.15-111)/100);
      }
    }
    // Reflections on the tops of boulders can be as blue as the water.
    // Cut their visible faces out of the flow and out of its sample paths.
    g.clearRect(0,0,width,height);
    for(const patch of map.rocks||[]){
      g.beginPath();
      for(const [x,y] of patch)g.lineTo(x-ox,y-oy);
      g.closePath();g.fill();
    }
    const dry=g.getImageData(0,0,width,height).data;
    for(let p=0;p<size;p++)if(dry[p*4+3]){wet[p]=0;foam[p]=0;}
    yield;
    const lanes=[];
    for(const [a,b,lip,c,d,foot] of map.falls){
      yield;
      const drop=foot-lip;
      for(let y=lip;y<foot;y++){
        const v=(y-lip)/drop,bend=v**.72,l=a+(c-a)*bend,r=b+(d-b)*bend;
        const distance=Math.sqrt(v+.055),travel=distance*drop*1.25;
        for(let x=Math.ceil(l);x<r;x++){
          const p=pixel(x,y);if(!wet[p]||src[p*4+2]<90*blue)continue;
          const u=(x-l)/(r-l),stream=a+u*(b-a);
          const weight=clamp(Math.min(x-l,r-x)*.5)*clamp((y-lip+1)*.45)*clamp((foot-y)*.19);
          if(!weight)continue;
          lanes.push({k:p*4,s:stream,y:travel,alpha:weight*237,noise:noise(Math.floor(stream*.25)),depth:v,
            light:clamp((src[p*4+1]/green-68)/180)*.74+foam[p]*.26});
        }
      }
    }

    // A flow vector for each white lace edge and its adjacent dark water.
    // The original white thread is replaced as its next crest moves away.
    g.clearRect(0,0,width,height);
    g.beginPath();for(const [x,y] of map.current)g.lineTo(x-ox,y-oy);
    g.closePath();g.fill();
    for(const [x,y,r,s] of map.eddies){g.beginPath();g.ellipse(x-ox,y-oy,r,s,0,0,TAU);g.fill();}
    for(const [x,y,r,s] of map.seams)g.fillRect(x-ox,y-oy,r-x,s-y);
    const band=g.getImageData(0,0,width,height).data;
    yield;
    const selected=new Uint8Array(size);
    const downstream=kind==='stream-bridge-downstream';
    for(let i=0;i<size;i++){
      if((i&32767)===0)yield;
      if(!band[i*4+3]||foam[i]<.21)continue;
      for(let j=-3;j<=3;j++){
        const p=i+j*width;
        for(let q=p-5;q<=p+5;q++)if(wet[q]&&band[q*4+3])selected[q]=1;
      }
    }
    // Store the paths contiguously. Nine source offsets per edge pixel
    // avoid allocating a separate array for every speck of foam.
    const stride=13;
    const flow=new Float32Array(selected.reduce((sum,v)=>sum+v,0)*stride);
    let count=0;
    for(let i=width*3;i<size-width*3;i++){
      if((i&4095)===0)yield;
      if(!selected[i])continue;
      const x=i%width+ox,y=Math.floor(i/width)+oy;
      if(x<ox+6||x>ox+width-7)continue;
      let dx=downstream?4:-3,dy=downstream?-1.35:2.1,best=1;
      for(let e=0;e<map.eddies.length;e++){
        const arc=map.eddies[e],cx=arc[0],cy=arc[1],r=arc[2],s=arc[3];
        const u=(x-cx)/r,v=(y-cy)/s,z=u*u+v*v;
        if(z<best){dx=u*5.8-1;dy=v*2.2+.5;best=z;}
      }
      const phase=.16*Math.sin(x*.041+y*.07)+.14*Math.sin(x*.116-y*.062);
      flow[count]=i*4;
      flow[count+2]=phase+1;
      flow[count+3]=1.29+.14*Math.sin(x*.07+y*.04);
      let min=1,base=i;
      for(let j=-4;j<=4;j++){
        const p=i+Math.round(j*dx/4)+Math.round(j*dy/4)*width;
        const sample=wet[p]?p:i;
        flow[count+8+j]=sample*4;
        if(foam[sample]<min){base=sample;min=foam[sample];}
      }
      flow[count+1]=base*4;
      count+=stride;
    }
    // Lift the painted, suspended flecks off the cliff. Fill those exact
    // pinholes from their shaded neighbours under the new spray.
    const flecks=[];
    for(const [l,t,r,b] of map.spray){
      for(let y=t;y<b;y++)for(let x=l;x<r;x++){
        const p=pixel(x,y);if(foam[p]<.14)continue;
        for(const offset of [-2,-2*width,2,2*width,-4,-4*width]){
          const n=p+offset;
          if(src[n*4+1]<119*green){flecks.push([p*4,n*4]);break;}
        }
      }
    }
    const drops=[];
    for(const [x,y,w,h] of map.plumes){
      for(let n=0;n<w*2.45;n++){
        const i=x*2381+n*13,side=noise(i)*2-1;
        const spray=noise(i+1)**2;
        const rise=h*(.06+spray*.94);
        drops.push({x:x+side*w*.4,y:y+noise(i+2)*6,dx:side*(w*.11+rise*1.08),
          rise,life:.14+Math.sqrt(rise)*.082,phase:noise(i+3),size:noise(i+4),shine:.5+.5*noise(i+5)});
      }
    }

    // The scratch surface is only needed during preparation.
    scratch.width=scratch.height=1;
    return time=>{
      for(let n=0;n<count;n+=stride){
        const k=flow[n],base=flow[n+1],phase=flow[n+2],rate=flow[n+3];
        // Two overlapping parcels fade at the ends of their run. Different
        // origins prevent the whole pool pulsing at the same instant.
        const a=(phase+time*rate)%1,b=a<.5?a+.5:a-.5;
        const i=flow[n+4+Math.round(8-8*a)],j=flow[n+4+Math.round(8-8*b)];
        const u=1-Math.abs(a*2-1),v=1-u;
        for(let c=0;c<3;c++){
          const value=src[i+c]*u+src[j+c]*v;
          dst[k+c]=value+Math.max(0,value-src[base+c])*.16;
        }
        dst[k+3]=229;
      }
      for(const {k,s,y,alpha,noise:channel,depth,light} of lanes){
        const pos=y-time*(95+channel*25),drift=texture[((pos*.47&255)<<7)+(s*.5&127)]*2.4;
        const v=texture[((pos&255)<<7)+((s+drift)&127)];
        const thread=texture[(((pos*1.36+31)&255)<<7)+((s*1.68+39)&127)];
        const lit=clamp(.09+light*.77+v*.99+thread*.46+depth*.09);
        dst[k]=red*(6+247*lit);
        dst[k+1]=green*(79+179*lit);
        dst[k+2]=blue*(124+146*lit);
        dst[k+3]=alpha;
      }
      for(const [k,n] of flecks){
        dst[k]=src[n];dst[k+1]=src[n+1];dst[k+2]=src[n+2];dst[k+3]=212;
      }
      ctx.putImageData(frame,ox,oy);
      ctx.fillStyle=white;
      for(const p of drops){
        const run=p.phase+time/p.life,age=run%1;
        const variant=noise((run|0)+Math.floor(p.phase*65535));
        const flight=4*age*(1-age)*p.rise*(.54+.53*variant);
        const x=Math.round(p.x+p.dx*age*(.58+.66*variant)),y=Math.round(p.y-flight+age*5);
        const point=pixel(x,y);
        // The spray can cross the dark air above the pool, but no dry
        // foreground boulder may acquire escaping trails below the lip.
        if(dry[point*4+3]||(!wet[point]&&(age>.69||y>p.y||src[point*4+1]>125*green)))continue;
        const d=p.size>.72?2:1;
        ctx.globalAlpha=clamp(5*age)*clamp(3*(1-age))*p.shine;
        ctx.fillRect(x,y,d,d);
        if(p.size>.91 && age<.41)ctx.fillRect(x,y+2,1,2);
      }
      ctx.globalAlpha=1;
    };
  }
  // The first view can contain tens of thousands of short foam paths.
  // In the game, build them in small slices of the existing animation loop.
  // Stopping that loop also discards all unfinished work, without timers.
  function create(canvas,source,kind,env,incremental=false){
    if(!views[kind])return null;
    canvas.hidden=true;
    let pending=prepare(canvas,source,kind,env),paint;
    return time=>{
      if(pending){
        const deadline=incremental?performance.now()+6:Infinity;
        do{
          const step=pending.next();
          if(step.done){pending=null;paint=step.value;canvas.hidden=false;break;}
        }while(!incremental || performance.now()<deadline);
      }
      paint?.(time);
    };
  }
  const api={create,supported:kind=>!!views[kind]};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ShuStreamFoam=api;
})(globalThis);
