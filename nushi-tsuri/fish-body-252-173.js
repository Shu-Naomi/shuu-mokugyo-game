/* A live, depth-tested pixel model. Section contours and fin rays share a
   spine. Texture coordinates stay on the animal through the whole turn. */
(function(root,factory){
  const node=typeof module==='object'&&module.exports;
  const api=factory(node?require('./fish-anatomy-252-172.js'):root.ShuFishAnatomy,
    node?require('./fish-motion-252-173.js'):root.ShuFishMotion);
  if(node)module.exports=api;else root.ShuFishBody=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(plans,motion){
  'use strict';
  const W=448,H=224,U=320,PAD_X=96,PAD_Y=64;
  const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
  const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const byte=x=>Math.max(0,Math.min(255,x+.5))|0;
  const pack=(r,g,b,a=255)=>byte(r)|(byte(g)<<8)|(byte(b)<<16)|(a<<24);
  const rgb=n=>(n>>>16)|n&0xff00|(n&255)<<16|0xff000000;
  const red=c=>c&255,green=c=>(c>>>8)&255,blue=c=>(c>>>16)&255;
  const blend=(a,b,t)=>pack(mix(red(a),red(b),t),mix(green(a),green(b),t),mix(blue(a),blue(b),t));
  const shade=(c,i,k=0)=>pack(red(c)*i+k,green(c)*i+k,blue(c)*i+k,c>>>24);
  const grain=(x,y)=>{
    let h=Math.imul(x+31,373031)+Math.imul(y+67,877);
    h=Math.imul(h^(h>>>13),1471637);
    return ((h^(h>>>11))&255)/255;
  };
  const materials=new WeakMap();
  function supports(id){return !!plans&&Object.hasOwn(plans,id)&&typeof motion?.articulate==='function';}

  // These ocean fish have their own hand-painted strike/landing sequences.
  // Build a free-swimming rig from each side painting once, retaining the
  // original jaw, caudal fork and colour forms without a duplicate atlas.
  function ocean(length,breadth,eye,jaw,fin,sections,detail={}){
    const plan={style:'jack',length,breadth,eye,jaw,fin,sections,...detail};
    for(const a of Object.values(plan))if(Array.isArray(a))Object.freeze(a);
    return Object.freeze(plan);
  }
  const whiteFin=[224,86,172,133,13,86],whiteJaw=[303,77,267,84];
  const whiteDetail={style:'shark',teeth:[11,5.5,3.7,.06],iris:0x423f40,slits:[229,5.6,50,82],
    pelvic:[218,100,209,123,7,21],clear:[169,235],beat:.96,
    vane:[172,131,133,182,117,129,195,95,116,207,86,103,220,83,91,227,85,88]};
  const swimmers=Object.freeze({
    buri:ocean(339,.73,[291,64,5],[316,70,286,84],[237,73,194,72,8,43],
      [53,57,70,71,51,76,111,39,93,145,29,101,188,20,106,222,22,105,249,27,101,280,37,95,297,46,88,310,56,81,319,66,73],
      {iris:0xe4bc5e,pelvic:[226,99,204,126,8,22],beat:1.15}),
    kanpachi:ocean(330,.71,[290,76,6],[315,86,283,94],[237,80,194,85,8,42],
      [53,69,80,73,57,90,109,42,106,141,30,118,183,22,123,211,23,122,251,31,117,279,45,110,296,57,104,310,69,95,319,79,86],
      {iris:0xcc8d3f,pelvic:[225,115,196,144,9,21],beat:.97}),
    hiramasa:ocean(343,.76,[293,49,4.8],[316,55,288,69],[238,54,194,49,6,37],
      [52,46,56,75,40,64,111,31,74,162,20,82,203,16,84,225,17,84,263,23,78,280,28,76,298,35,70,310,42,64,319,51,55],
      {iris:0xb29b46,pelvic:[234,78,211,105,7,16],beat:1.03}),
    hoojirozame:ocean(335,1.04,[287,62,4.5],whiteJaw,whiteFin,
      [37,62,75,54,61,75,81,55,79,116,44,89,160,36,100,199,34,107,221,35,105,250,39,98,279,48,93,298,55,87,311,59,74,319,65,68],whiteDetail),
    kurouzu:ocean(354,1.08,[287,62,4.4],[304,77,263,86],whiteFin,
      [37,62,75,54,60,76,81,55,79,116,43,90,160,33,104,199,29,111,221,29,109,250,33,102,279,42,96,298,50,89,311,57,75,319,64,69],
      {...whiteDetail,abyss:true,teeth:[13,6.6,4.2,.09],iris:0xb59156,beat:.88}),
    aosame:ocean(340,.99,[289,58,4],[303,71,277,77],[215,77,173,118,12,70],
      [47,62,74,63,59,76,106,50,87,161,40,96,199,35,98,220,35,95,249,40,92,278,47,85,296,52,79,310,56,70,319,60,63],
      {style:'shark',teeth:[12,5.5,3.6,.18],slits:[232,5.2,55,80],iris:0x5c5967,clear:[166,220],beat:1.07}),
    yoshikirizame:ocean(350,1.02,[290,49,3.6],[307,55,278,61],[225,57,162,102,10,88],
      [56,39,55,79,37,56,115,35,62,154,29,68,195,27,70,226,29,69,263,34,67,283,37,64,300,40,59,312,43,53,319,46,49],
      {style:'shark',teeth:[10,3.6,2.8,.13],slits:[241,4.4,45,60],iris:0x564836,clear:[155,232],beat:1.04}),
    onagazame:ocean(362,1.05,[306,49,3.1],[316,53,299,56],[269,55,220,102,12,73],
      [150,43,58,173,46,56,197,42,61,209,40,63,245,34,65,261,33,66,282,35,64,298,38,61,310,43,57,319,47,51],
      {style:'shark',teeth:[8,2.9,1.9,.02],slits:[272,3.5,44,55],iris:0x947965,clear:[214,273],beat:.76}),
  });
  function oceanModel(id){return Object.hasOwn(swimmers,id)&&typeof motion?.articulate==='function';}


  // Hermite interpolation of the dorsal and ventral edges in picture space.
  function contour(rows,x,axis){
    const last=rows.length-3;
    if(x<=rows[0])return rows[axis];
    if(x>=rows[last])return rows[last+axis];
    let j=3;while(x>rows[j])j+=3;
    const i=j-3,a=Math.max(0,i-3),b=Math.min(last,j+3);
    const width=rows[j]-rows[i],t=(x-rows[i])/width;
    const left=(rows[j+axis]-rows[a+axis])*width/(rows[j]-rows[a]);
    const right=(rows[b+axis]-rows[i+axis])*width/(rows[b]-rows[i]);
    return mix(rows[i+axis],rows[j+axis],ease(t))+t*(1-t)*((1-t)*left-t*right);
  }
  function section(plan,x){
    const {sections:s,eye,jaw,breadth}=plan;
    let top=contour(s,x,1),bottom=Math.max(top+1.5,contour(s,x,2));
    // The caudal membrane of an eel narrows to a single point.
    const taper=plan.taper?.09+.91*ease(Math.sqrt(x/85)):1;
    const mid=(top+bottom)*.5;
    top=mix(mid,top,taper);bottom=mix(mid,bottom,taper);
    const cap=s[s.length-3];
    const snout=ease(Math.sqrt(clamp((cap-x)/(Math.max(5,cap-eye[0])*.97))));
    const wrist=.24+.76*ease((x-s[0])/64);
    const size=(bottom-top)*.5*breadth;
    // The cheeks round out ahead of the gill cover. The peduncle tapers
    // to a narrow vertical keel where the caudal rays start.
    const cheek=1+.15*ease((x-202)/62);
    const radius=size*wrist*snout*cheek;
    const lift=plan.level;
    const offset=lift?(mid-jaw[1])*lift*ease((jaw[0]-x)/107):0;
    return {top,bottom,radius,offset,taper};
  }
  function at(data,h,x,y){
    return data[clamp(y|0,0,h-1)*U+clamp(x|0,0,U-1)];
  }
  function finPatch([rx,ry,tx,ty,chord]){
    const dx=tx-rx,dy=ty-ry,len=Math.hypot(dx,dy),size=len*len;
    return (x,y,factor)=>{
      const u=((x-rx)*dx+(y-ry)*dy)/size;
      if(u<-.025-(factor-1)*.3||u>1.04+(factor-1)*.42)return false;
      const v=Math.abs((x-rx)*dy-(y-ry)*dx)/len;
      if(v>chord*factor*1.3)return false;
      return v<chord*factor*(.29+.84*Math.sin(Math.PI*clamp(u))**.62+.42*(factor-1));
    };
  }
  // Coordinates of the wing where it overlaps the blue back. A separate
  // mesh uses these same scan lines from the painting, root to tip.
  const wingEdges=[38,6,7, 49,1,15, 75,2,35, 104,6,55, 132,13,66,
    163,23,76, 189,33,78, 212,46,78, 237,62,79, 250,73,78];
  function wingAt(x){return [contour(wingEdges,x,1),contour(wingEdges,x,2)];}

  // Skin, caudal and median fins are separate materials. No photographs
  // or extra yaw sheets are loaded. This runs only when a species is seen.
  // Countershading is laid down in anatomical coordinates, before any
  // projection. A line crossing the back turns around it like a contour,
  // then dissolves into the pigment below the lateral line. No screen mask.
  function abyssSkin(x,y,v,c,appendage=false){
    const shadeX=grain(x,y)-.5,mottle=grain(x>>2,(y+(x>>2))>>2)-.5;
    const sheen=clamp((.25*red(c)+.61*green(c)+.14*blue(c))/195);
    if(appendage)return pack(3+24*sheen,10+60*sheen,20+82*sheen,c>>>24);
    const p=(x+6*Math.sin(x*.054))*.061;
    const light=clamp(1-Math.abs(v-.235-.022*Math.sin(p*1.37))*4);
    const gloss=light**6*(.46+.22*Math.cos(p)+.32*sheen);
    const b=6*shadeX+9*mottle+12*Math.sin(.42*v+p)*light;
    const body=pack(4+b*.61+49*gloss+10*sheen,13+b+74*gloss+28*sheen,25+b+81*gloss+39*sheen);
    const margin=.72+.028*Math.sin(.27*x)+.025*Math.sin(.77*x)+.04*mottle-.17*ease((x-270)/28);
    const pale=ease((v-margin+.033)/.095);
    const jaw=pack(91+57*sheen,123+51*sheen,137+46*sheen);
    let c1=blend(body,shade(jaw,.92+.08*Math.sin(p)-.21*ease((v-.87)*8),b),pale);
    // Small paired crescent eddies pinch the bands at the shoulder.
    const roll=Math.asin(clamp(2*v-1,-1,1));
    const taper=ease((x-38)/44)*ease((225-x)/34)*ease((.77-v)*3.2);
    const u=x-9*roll+7*Math.sin(roll*2+p*.56)+3*Math.sin(p*1.37);
    const crest=Math.abs(2*((u+6)/33.8-Math.floor((u+6)/33.8)-.5));
    const band=ease((.21-crest)*7)+.36*ease((.42-crest)*4);
    const flare=ease((.036-Math.abs(v-.027))*35)*(.43+.51*sheen);
    const tide=taper*band*(.28+.18*light+.22*sheen+.16*shadeX);
    const scar=ease((1-Math.abs(v*39-(x-274)*1.95))*.92)*ease((.46-v)*5);
    const glow=clamp(tide+flare*.58+scar*.44);
    c1=blend(c1,pack(62+61*gloss,150+77*gloss,164+70*gloss),glow);
    return shade(c1,v<.025||v>.966?.68:1);
  }

  function prepare(image,plan){
    const {width,height}=image;
    const words=new Uint32Array(image.data.buffer,image.data.byteOffset,width*height);
    // Some neighbouring poses overlap their crops by a few pixels.
    // Use the same run labeller here and on the final projection.
    connected({...sourceRuns,w:width,h:height,pixels:words,
      leftEdge:0,topEdge:0,rightEdge:width-1,bottomEdge:height-1},48);
    const h=Math.round(U*height/width),data=new Uint32Array(U*h);
    const [ex,ey,er]=plan.eye,[lx,ly,jx,jy]=plan.jaw;
    const rows=Array.from({length:U+1},(_,x)=>section(plan,x));
    const start=plan.sections[0],end=plan.sections.at(-3);
    let hi=h,lo=0,visible=0;
    const columns=new Uint16Array(U);
    for(let x=0;x<U;x++)columns[x]=Math.floor((x+.5)*width/U);
    for(let y=0;y<h;y++){
      const row=Math.floor((y+.5)*height/h)*width;
      for(let x=0;x<U;x++){
        const c=words[row+columns[x]];
        if((c>>>24)<48)continue;
        data[x+y*U]=c;visible++;
      }
    }
    if(!visible)return null;
    if(plan.abyss){
      for(let x=0;x<U;x++)for(let y=0;y<h;y++){
        const i=x+y*U,c=data[i];
        if((c>>>24)>32)data[i]=abyssSkin(x,y,0,c,true);
      }
    }
    const skin=new Uint32Array(data.length),web=new Uint32Array(data.length);
    const bare=plan.whiskers||['eel','loach','sleeper','shark','zebra','hammer','ribbon'].includes(plan.style);
    const patch=plan.fin&&finPatch(plan.fin);
    const parr=plan.parr?new Uint8Array(data.length):null;
    const vents=plan.slits?new Uint8Array(data.length):null;
    const sample=(x,y)=>at(data,h,x,y);
    function pigment(x,y){
      let r=0,g=0,b=0,count=0;
      for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++){
        const c=sample(x+i,y+j);
        if((c>>>24)<150)continue;
        r+=red(c);g+=green(c);b+=blue(c);count++;
      }
      return count?pack(r/count,g/count,b/count):sample(jx-12,ly);
    }
    const upper=pigment(lx-12,ly-5),under=pigment(jx-9,rows[jx-9].bottom-7);
    const hammer=plan.style==='hammer'?hammerSkin(pigment):null;
    // The slit opens into a shaded palate. Both jaw rims sample the local
    // skin so an albino and a dark reef fish keep different lip colours.
    const palate=new Uint32Array(18*U);
    const rim=blend(under,rgb(plan.pale?0xfcc9bb:0xe2a684),.44);
    for(let y=0;y<18;y++)for(let x=0;x<U;x++){
      const t=y/17,u=x/U;
      const throat=blend(rgb(0x1f1016),rgb(0x9c4a3e),.19+.29*(1-u)+.29*t);
      const col=y<2?shade(upper,.93+.15*y):y>14?shade(rim,1.03-(y-15)*.13)
        :shade(throat,.76+.28*t+.07*grain(x,y));
      palate[y*U+x]=col;
    }
    for(let x=0;x<U;x++){
      const row=rows[x],{top,bottom}=row;
      const mid=(top+bottom)/2;
      const oldY=y=>mid+(y-mid)/row.taper;
      const bellyFin=y=>y>bottom-1&&x>start&&(
        patch&&patch(x,y,1.35)||
        // Long trailing fins can overlap in x. Follow the water gap
        // between them instead of cutting off the fixed anal fin.
        plan.pelvic&&x>=(plan.finSeam
          ?plan.finSeam[0]-(y-plan.finSeam[1])*plan.finSeam[2]
          :Math.min(plan.pelvic[0],plan.pelvic[2])-plan.pelvic[4]*1.3)&&
          x<=Math.max(plan.pelvic[0],plan.pelvic[2])+plan.pelvic[4]*1.4||
        plan.clear&&x>=plan.clear[0]&&x<plan.clear[1]);
      const dorsal=plan.dorsal,gloss=.18+.025*Math.cos(x*.047);
      const vane=plan.vane&&x>=plan.vane[0]-1&&x<=plan.vane.at(-3)+1;
      const root=vane?contour(plan.vane,x,1):0,tip=vane?contour(plan.vane,x,2):0;
      const wing=plan.wing&&x>=37&&x<=251?wingAt(x):null;
      const inside=x>=start&&x<=end;
      let first=h,last=-1;
      for(let y=0;y<h;y++){
        let c=row.taper<1?(oldY(y)>=0&&oldY(y)<h?sample(x,oldY(y)):0):data[x+y*U];
        // One long soft dorsal on a crucian carp, one short dorsal and
        // adipose on a yamame, and only a small dorsal on a catfish.
        if(wing&&y>=wing[0]-2&&y<=wing[1]+2){
          const sheen=clamp((y-top)/(bottom-top));
          c=y<top?0:pack(22+78*sheen,40+105*sheen,78+115*sheen);
        }
        if(y<top){
          if(dorsal==='yamame'&&x<167&&x>91)c=0;
          if(dorsal==='catfish'&&x>start&&x<(plan.smallFin||174))c=0;
          if(dorsal==='crucian'&&x>=74&&x<222){
            const edge=top-(4+32*ease((x-74)/110))*ease((222-x)/39);
            if(y<edge)c=0;
            else if(x<218){
              const p=clamp((y-edge)/Math.max(1,top-edge)),u=x+19*p;
              const stripe=Math.sin(u*1.44+.021*y);
              c=plan.gold?pack(235+45*stripe-58*p,170+59*stripe-62*p,51+35*stripe-34*p,240)
                :pack(140+39*stripe-49*p,119+37*stripe-50*p,89+33*stripe-49*p,y-edge<1?226:235);
            }
          }
        }
        // Leave a short overlap under the wrist. Two meshes ending on
        // the same subpixel can otherwise leave the entire tail detached.
        if((c>>>24)>38&&(!inside||x<=start+4||y<top+2||y>bottom-2)){
          const trim=hammer&&x>258||plan.whiskers&&x>lx-(plan.whiskers==='biwa'?106:22)&&(y<top-1||y>bottom+1||x>end);
          const inWing=plan.wing&&x>39&&x<220&&y<top-1;
          if(plan.plume&&x>81&&x<252&&y>bottom-1){
            // Complete the spotted anal web behind the banded fan. Curve
            // its forward edge back into the ventral contour.
            const dx=x-81,edge=189-.31*dx-.023*dx*dx;
            c=y<=edge?sample(81-dx*.67,Math.min(185,y+dx*.31)):0;
            if(c&&edge-y<1.6)c=shade(c,.66);
          }
          if(!trim&&!inWing&&(c>>>24)&&(!bellyFin(y)||plan.plume&&x<=116)){
            web[x+y*U]=c;
            first=Math.min(first,y);last=y;
          }
        }
        if(!inside||y<top-2||y>bottom+2)continue;
        let tissue=c;
        if((tissue>>>24)<100){
          const sign=y>mid?-1:1;
          for(let n=1;n<Math.ceil(Math.abs(y-mid))+4;n++){
            tissue=sample(x,y+n*sign);
            if((tissue>>>24)>145)break;
          }
          if((tissue>>>24)<100)tissue=sample(Math.min(x,end-5),mid);
          if((tissue>>>24)<100)tissue=sample(lx-8,ly);
        }
        // Behind the rotating fin the exposed belly has the scales and
        // colour of the adjacent row, never a second stationary blade.
        if(plan.plume&&y>93&&x>90&&x<235){
          const base=sample(x+(y-93)*.24+grain(x,y)*2,87+Math.sin(y*.68)*3);
          if(base>>>24)tissue=shade(base,1.06-.003*(y-93)+.16*(grain(x,y)-.5));
        }else if(plan.spines&&x>=181&&x<=241&&y>61&&y<117){
          const ref=x-65;
          const row=rows[ref];
          const base=sample(ref,mix(row.top,row.bottom,(y-top)/(bottom-top)));
          if((base>>>24)>157)tissue=shade(base,.94+.09*grain(x,y));
        }else if(vane&&y>=root-1&&y<=tip+1){
          // Keep stripes vertical and the lateral line unbroken under a
          // lifted fan. Extrapolate from the two edges of this scale row.
          const sampleX=x-1+Math.floor(grain(x,y)*3);
          const above=sample(sampleX,root-4-(y%3)),below=sample(sampleX,Math.min(bottom-3,tip+4+y%3));
          if((above>>>24)>150&&(below>>>24)>150){
            const fraction=clamp((y-root+1)/(tip-root+2));
            const color=blend(above,below,ease(fraction));
            tissue=shade(color,.92+.10*grain(x,y));
          }
        }else if(patch&&!plan.vane&&!plan.wing&&patch(x,y,1.11)){
          const ref=Math.max(start,Math.min(plan.fin[2],plan.fin[0])-5-(x%7));
          const line=rows[ref];
          const replacement=sample(ref,line.top+(line.bottom-line.top)*clamp((y-top)/(bottom-top),.1,.95));
          if((replacement>>>24)>150)tissue=shade(replacement,.91,5*grain(x,y));
        }
        // Lay a continuous cheek under the moving jaw. The opening will be
        // cut once in 3D so the two sides meet at one lip in a front view.
        if(!plan.beak&&x>jx-3&&x<=end){
          const t=clamp((lx-x)/(lx-jx)),seam=mix(ly,jy,ease(t));
          const influence=ease((x-jx+3)/7)*ease(1-(Math.abs(seam-y)-3)/6);
          if(influence>0){
            const snout=mix(.08,.94,ease((y-seam+3)*.16));
            const hue=shade(blend(upper,under,snout),.88+.14*grain(x,y));
            tissue=blend(tissue,hue,influence*.91);
          }
        }
        const orbit=(x-ex)**2+(y-ey)**2;
        if(orbit<(er*1.08)**2){
          const cheek=sample(ex-er*1.52,ey+(y-ey)*.7);
          if(cheek>>>24)tissue=shade(cheek,.82+.12*Math.sqrt(orbit)/er);
        }
        // Carry the lateral line and small hard reflections with the
        // scales. Bare-skinned species keep a softer, continuous sheen.
        const v=clamp((y-top)/(bottom-top)),r=grain(x,y);
        const sheen=Math.max(0,1-Math.abs(v-gloss)*24);
        const rim=y<=top+1||y>=bottom-1;
        const k=(bare?3:6)*(r-.5)+sheen*(7+12*r);
        const scale=bare||x>jx-38||v<.24||v>.78?0:Math.max(0,(r-.95)*320);
        let ink=shade(tissue,rim?.75:1,k+scale);
        if(vents){
          // A shark ventilates through five curved openings on each side,
          // without the single moving operculum of a bony fish.
          const [start,step,high,low]=plan.slits;
          const end=start+4*step;
          if(x>=start-7&&x<=end+6&&y>=high-4&&y<=low+4){
            const n=clamp(Math.round((x-start+1.7)/step),0,4);
            const t=clamp((y-high+1-.32*n)/(low-high-1.1*Math.abs(n-2)));
            const bow=Math.sin(t*Math.PI);
            const dx=x-(start+n*step-.44-2.27*bow+1.8*t);
            const edge=ease((x-start+7)/4)*ease((end+6-x)/4)*
              ease((y-high+4)/3)*ease((low+4-y)/3);
            const a=sample(start-7-r*2,y),b=sample(end+6+r*2,y);
            const replacement=blend(a,b,clamp((x-start+6)/(end-start+12)));
            ink=blend(ink,shade(replacement,.95+.11*r),edge*.94);
            const shadow=ease((1.1+.85*bow-Math.abs(dx))*.86)*ease(4*bow);
            const rim=ease(1-Math.abs(dx-1.5)*.72)*bow;
            vents[x+y*U]=Math.round(255*shadow);
            ink=shade(ink,1+.26*rim,rim*6);
          }
        }
        if(hammer&&x>258){
          const dorsal=sample(249,71),chin=sample(248,102);
          const t=ease((x-258)/25),gleam=4*Math.sin((x+y)*.12);
          const plain=shade(blend(dorsal,chin,ease((v-.42)*1.86)),.85+.13*r,gleam+10*sheen);
          ink=blend(ink,plain,t);
        }
        if(plan.tint==='olive'){
          const l=.3*red(ink)+.56*green(ink)+.14*blue(ink);
          ink=pack(.38*red(ink)+.59*l,.56*green(ink)+.49*l,.37*blue(ink)+.61*l+2);
        }
        if(plan.abyss){
          const norm=clamp((y-top)/(bottom-top));
          const light=sample(x,y);
          const c=words[Math.floor((y+.5)*height/h)*width+columns[x]];
          const base=(c>>>24)>150?c:pack(64,80,99);
          ink=abyssSkin(x,y,norm,base);
          if(x>227&&x<259&&norm>.15&&norm<.72)ink=shade(ink,1+.16*green(light)/90);
        }
        skin[x+y*U]=ink|0xff000000;
        if(parr&&x>=66&&x<241){
          const n=Math.floor((x-66)/22);
          const a=(x-77-n*22)/(7+.9*Math.sin(n*13));
          const b=(v-.52-.04*Math.sin(n*21))/(.21+.05*Math.cos(n*17));
          parr[x+y*U]=Math.round(ease((1-a*a-b*b)*2)*(.65+.24*r)*255);
        }
      }
      row.first=first;row.last=last;
      if(inside){first=Math.min(first,top);last=Math.max(last,bottom);}
      if(first<=last){hi=Math.min(hi,first-row.offset);lo=Math.max(lo,last-row.offset);}
    }
    const scale=Math.min(plan.length/U,122/Math.max(1,ly-hi),68/Math.max(1,lo-ly));
    return {rows,skin,web,raw:data,h,start,end,scale,parr,palate,vents,hammer};
  }
  // The release build stores the three layers, mouth palette and any
  // species masks as consecutive 320-pixel scanlines in a lossless WebP.
  // Keep the original calculation available for a missing sheet and tools.
  function unpack(image,plan,{h,scale}){
    const pixels=new Uint32Array(image.data.buffer,image.data.byteOffset,image.data.byteLength/4);
    let offset=0;
    function take(lines){
      const start=offset;offset+=lines*U;
      return pixels.subarray(start,offset);
    }
    const rows=Array.from({length:U+1},(_,x)=>section(plan,x));
    const skin=take(h),web=take(h),raw=take(h),palate=take(18);
    // A decoded skin always has a visible flank. Let the caller use the
    // original artwork if a sheet has valid dimensions but no pixels.
    if(!skin.some(c=>c>>>24))return null;
    const mask=()=>Uint8Array.from(take(h));
    const parr=plan.parr?mask():null,vents=plan.slits?mask():null;
    const hammer=plan.style==='hammer'?take(65):null;
    return {rows,skin,web,raw,h,scale,parr,palate,vents,hammer,
      start:plan.sections[0],end:plan.sections.at(-3)};
  }

  function runs(count){
    const index=()=>new Uint16Array(count);
    return {left:index(),right:index(),scan:index(),label:index(),area:new Uint32Array(count)};
  }
  const sourceRuns=runs(8192);
  // A display may switch between the thumbnail and full projections
  // during inspection or a resize. Reuse both buffers until it goes away.
  const largeFrames=new WeakMap(),smallFrames=new WeakMap();
  const quarterFrames=new WeakMap(),halfFrames=new WeakMap();
  const points=n=>Array.from({length:n},()=>({x:0,y:0,z:0,u:0,v:0,l:1}));
  function acquire(ctx,small){
    // Small residents can submit their native pixels directly. Do not
    // enlarge 30 thumbnails to full size only to shrink them again in CSS.
    const width=small&&(ctx.canvas.width===W/4||ctx.canvas.width===W/2)?ctx.canvas.width:W;
    const height=width/2,output=width/W;
    const frames=output===.25?quarterFrames:output===.5?halfFrames:small?smallFrames:largeFrames;
    let f=frames.get(ctx);
    const ratio=small?(output===.5?.5:.25):1;
    if(!f){
      const img=ctx.createImageData(width,height),w=(W+PAD_X*2)*ratio,h=(H+PAD_Y*2)*ratio;
      f={...runs(small?2048:8192),img,w,h,ratio,width,height,output,
        out:new Uint32Array(img.data.buffer,img.data.byteOffset,width*height),
        pixels:new Uint32Array(w*h),z:new Float32Array(w*h),address:new Uint16Array(width),
        bones:points(U+1),verts:points(96),tmp:points(5)};
      frames.set(ctx,f);
    }
    f.pixels.fill(0);f.z.fill(-Infinity);
    f.leftEdge=f.w;f.rightEdge=0;f.topEdge=f.h;f.bottomEdge=0;
    return f;
  }

  // Integrate links of fixed length, in the horizontal plane. The head is
  // registered at the jaw. At a turn the back still follows the old course.
  function spine(f,plan,m,o){
    const [lx,ly]=plan.jaw, angle=o.heading*Math.PI/6;
    const arc=o.arc,head=angle+(arc?.lead||0);
    const front=Math.sin(head),cos=Math.cos(head);
    const {phase,shoulder,wrist,wave,turn,brace,shake,amplitude}=o;
    const hanging=o.scene==='landing',sideView=o.guide||hanging;
    const flat=plan.style==='flounder'&&!sideView,long=plan.style==='eel'||plan.style==='loach';
    const near=plan.near&&!sideView?mix(1,plan.near,ease((front-.68)/.32)):1;
    const scale=m.scale*f.ratio*near,look=sideView?0:flat?.076+.075*(arc?.damp||0):.16+.068*(1-front)+(arc?.look||0);
    f.disc=flat;
    if(f.disc){
      const bank=1.03+.44*front+o.roll*.45+.08*o.drive*Math.sin(o.phase);
      f.up=Math.cos(bank);f.bankSin=Math.sin(bank);
    }
    let px=o.x,py=o.y,pz=0;
    const travel=wave+(long&&!hanging?1.4:0);
    const k=hanging?1:plan.beat||1,limit=long?.96:.84,extra=long?.84:.52;
    for(let x=U;x>=0;x--){
      const d=Math.max(0,(lx-x)/lx),q=clamp((d-shoulder)/(1-shoulder));
      const back=ease((d-.08)/.78);
      const pulse=amplitude*k*q**wrist*(.67+.33*q)*Math.sin(phase-travel*q-.35*ease((q-.75)*4));
      const flex=pulse*(1-(arc?.damp||0)*.48);
      const hinge=arc?ease((d-(long?.05:.105))/(long?.89:.755)):0;
      const bearing=arc?mix(arc.lead,arc.lag,hinge):0;
      // Combine steering and thrust before limiting the joint angle. A
      // strike during a reversal must not fold the tail through the belly.
      const steer=((arc?0:-turn*.54)+brace*.28)*back+shake*.085*Math.sin(d*5);
      const bend=steer+(flat?flex*.18:long?flex*(.88-.10*front):flex);
      const dive=arc&& !flat?arc.dive*(.53+.54*back):0;
      const pitch=o.tilt*(1-d*1.76)+(flat?flex*.66:0)+dive
        +(long&&!sideView?front*(.12*back+.13*Math.sin(phase-travel*q+.45)*q):0);
      const yaw=angle+bearing+(Math.abs(bend)<=limit?bend:Math.sign(bend)*
        (limit+extra*Math.tanh((Math.abs(bend)-limit)/extra)));
      const dx=Math.cos(yaw),dz=Math.sin(yaw),advance=scale*Math.cos(pitch);
      if(x>lx){
        px=o.x+(x-lx)*scale*cos;pz=(x-lx)*scale*front;py=o.y+pz*look;
      }
      if(x===lx){px=o.x;py=o.y;pz=0;}
      const b=f.bones[x];
      const foreshorten=front*front*(.31-.49*d)*(1-.49*(arc?.damp||0));
      b.x=px;b.y=py;b.z=pz;
      b.sin=dz;b.cos=dx;b.lift=look;
      b.size=hanging?scale:scale*(1+foreshorten+clamp((pz+(lx-x)*scale*front)*.00085/f.ratio,-.07,.07));
      b.roll=o.roll*ease(d/.31);
      b.offset=m.rows[x].offset;
      b.gill=1+o.breath*.074*ease(1-Math.abs(x-(plan.fin?.[0]||lx-51)-4)/17);
      b.light=hanging?1:1+.075*(dz-front)*cos-.07*front*d;
      if(x<=lx){
        px-=advance*dx;py-=advance*dz*look+scale*Math.sin(pitch);pz-=advance*dz;
      }
    }
    f.front=front;f.side=cos;f.ly=ly;f.scale=scale;
  }
  function vertex(f,p,x,v,z,u=x,t=v,light=1){
    x=clamp(x,0,U-.001);
    const i=x|0,a=f.bones[i],b=f.bones[i+1],r=x-i;
    let height=v-f.ly-mix(a.offset,b.offset,r);
    if(f.disc){
      const edge=height*f.bankSin+z*f.up;
      height=height*f.up-z*f.bankSin;
      z=edge;
    }
    const lateral=(z-a.roll*height)*a.size;
    p.x=mix(a.x,b.x,r)-a.sin*lateral;
    p.y=mix(a.y,b.y,r)+(height+z*a.roll)*a.size+a.cos*lateral*a.lift;
    p.z=mix(a.z,b.z,r)+a.cos*lateral-height*a.size*a.lift;
    p.u=u;p.v=t;p.l=light*a.light;
    return p;
  }

  function include(f,left,top,right,bottom){
    if(left<f.leftEdge)f.leftEdge=left;
    if(right>f.rightEdge)f.rightEdge=right;
    if(top<f.topEdge)f.topEdge=top;
    if(bottom>f.bottomEdge)f.bottomEdge=bottom;
  }

  // Two triangles per adjacent pair of sections. The z buffer is also used
  // for the near and far membranes, including when the spine bends back.
  function triangle(f,a,b,c,tex,opaque=false){
    const W=f.w,H=f.h;
    const ax=b.x-a.x,ay=b.y-a.y,bx=c.x-a.x,by=c.y-a.y;
    const det=ax*by-bx*ay;
    if(opaque?det*opaque<=1e-5:Math.abs(det)<1e-5)return;
    const top=Math.max(2,Math.ceil(Math.min(a.y,b.y,c.y)-.5)),
      bottom=Math.min(H-3,Math.floor(Math.max(a.y,b.y,c.y)-.5));
    const left=Math.max(2,Math.ceil(Math.min(a.x,b.x,c.x)-.5)),
      right=Math.min(W-3,Math.floor(Math.max(a.x,b.x,c.x)-.5));
    if(top>bottom||left>right)return;
    include(f,left,top,right,bottom);
    const dx=by/det,dy=-bx/det,ex=-ay/det,ey=ax/det;
    const du=b.u-a.u,dv=b.v-a.v,eu=c.u-a.u,ev=c.v-a.v;
    const dz=b.z-a.z,ez=c.z-a.z,dl=b.l-a.l,el=c.l-a.l;
    const cap=opaque&&f.brow&&(a.cap||b.cap||c.cap)?f.brow:null;
    const {pixels,z,mirror}=f,step=mirror?-1:1;
    for(let y=top;y<=bottom;y++){
      let p=(left+.5-a.x)*dx+(y+.5-a.y)*dy;
      let q=(left+.5-a.x)*ex+(y+.5-a.y)*ey;
      let i=y*W+(mirror?W-1-left:left);
      for(let x=left;x<=right;x++,i+=step,p+=dx,q+=ex){
        if(p<-.000001||q<-.000001||p+q>1.000001)continue;
        const depth=a.z+p*dz+q*ez;
        if(depth<=z[i])continue;
        const u=(a.u+p*du+q*eu+.5)|0,v=(a.v+p*dv+q*ev+.5)|0;
        if(u<0||u>=U||v<0||v*U>=tex.length)continue;
        const index=v*U+u;
        let ink=tex[index];
        if(!(ink>>>24))continue;
        if(cap){
          const r=1-p-q,weight=r*a.cap+p*b.cap+q*c.cap;
          const x=(r*a.cx+p*b.cx+q*c.cx+.5)|0,y=(r*a.cy+p*b.cy+q*c.cy+.5)|0;
          ink=blend(ink,cap.colors[y*cap.width+x],weight);
        }
        if(opaque&&f.parr&&f.marks[index])ink=blend(ink,rgb(0x233c52),f.parr*f.marks[index]);
        let light=a.l+p*dl+q*el;
        if(opaque&&f.vents)light*=1-f.gasp*f.vents[index];
        const alpha=ink>>>24;
        let col=shade(ink,light);
        if(!opaque&&alpha<255&&pixels[i]>>>24){
          const over=alpha+(pixels[i]>>>24)*(1-alpha/255);
          col=blend(pixels[i],col,alpha/over)&0xffffff|byte(over)<<24;
        }
        pixels[i]=col;z[i]=depth;
      }
    }
  }
  function patch(f,row,k,step,stride,texture,opaque){
    const b=f.verts[row+k-step],c=f.verts[row+k];
    const a=f.verts[stride-row+k-step],d=f.verts[stride-row+k];
    triangle(f,a,b,c,texture,opaque);triangle(f,a,c,d,texture,opaque);
  }
  const arcs=Array.from({length:17},(_,i)=>.5-.5*Math.cos(i*Math.PI/16));
  // A side painting has no crosswise information at the forehead. Build a
  // little top/front texture from that individual's brow, cheeks and chin.
  // Map it to lateral distance and the arc over the nose, so the markings
  // turn with the skull instead of tracing a stack of concentric stripes.
  function brow(plan,m){
    const [ex,ey,er]=plan.eye,[lx,ly,jx]=plan.jaw;
    const s=m.rows[Math.round(ex)],depth=Math.max(12,s.bottom-s.top);
    const radius=Math.max(6,s.radius),end=m.end;
    const zebra=plan.style==='zebra',trout=plan.style==='salmon';
    const spots=zebra?.9:trout?.59:plan.style==='rock'?.36:plan.style==='goby'?.42:plan.style==='puffer'?.52:plan.style==='sleeper'?.25:plan.teeth&&plan.style==='eel'?.51:0;
    const W=88,H=112,colors=new Uint32Array(W*H);
    function mean(xc,rel){
      let sumR=0,sumG=0,sumB=0,n=0;
      for(let i=-7;i<=7;i++){
        const x=clamp(Math.round(xc+i),0,end-2),r=m.rows[x];
        for(let k=-2;k<=2;k++){
          const y=Math.round(mix(r.top,r.bottom,rel)+k);
          if(y<r.top+1||y>r.bottom-1)continue;
          const c=at(m.skin,m.h,x,y);
          if(c>>>24){sumR+=red(c);sumG+=green(c);sumB+=blue(c);n++;}
        }
      }
      return n?pack(sumR/n,sumG/n,sumB/n):at(m.skin,m.h,ex,ey);
    }
    const back=mean(ex-10,.16),face=mean(ex+er+2,.35);
    const front=mean((lx+ex)*.5,.56),chin=mean(jx-8,.84);
    const step=zebra?6.4:trout?11.4:10;
    for(let y=0;y<H;y++){
      const v=(y-68)/52;
      const mid=blend(back,face,ease((v+.91)*1.48));
      const bottom=blend(front,chin,ease((v+.06)*1.95));
      const skin=blend(mid,bottom,ease((v+.5)*2.26));
      for(let x=0;x<W;x++){
        const t=(x-44)/36;
        const fleck=grain(x,y),gleam=ease(1-Math.abs(t+.28)*4.4)*ease(1-Math.abs(v+.4)*2.2);
        const diffuse=grain(x>>2,(y+(x>>2))>>2)-.5;
        const light=1.025-.164*t*t-.14*ease((-v-.55)*1.45)+.142*gleam
          +.075*(fleck-.5)+.063*diffuse+.074*ease(1-Math.abs(v+.62)*13)*ease((1.1-Math.abs(t))*4);
        let c=shade(skin,light,4.5*(grain(x>>1,y>>1)-.5)+gleam*7);
        if(spots){
          // Jittered rows of small round pigment cells, also on pearl forms.
          const j=Math.floor(y/step),col=x+.5*step*(j%2);
          const i=Math.floor(col/step);
          const dx=col-(i+.23+.54*grain(i,j))*step,dy=y-(j+.23+.55*grain(j,i+49))*step;
          const r=(zebra?.77:1)*(.88+1.86*grain(i-45,j)),d=Math.hypot(dx,dy*.91);
          const zone=ease((-v-.11)*5)*spots*ease((1.38-Math.abs(t))*2);
          const dot=ease((r+.52-d)*1.24)*(.5+.31*grain(j-24,i))*zone;
          c=shade(c,1-dot+.085*zone*ease(1-Math.abs(d-r-1)));
        }
        if(!plan.pale&&plan.style!=='hover'&&plan.style!=='ribbon'){
          const nostril=Math.hypot((Math.abs(t)-.37)*13,(v+.22)*27);
          c=shade(c,1-.46*ease(1.26-nostril)+.18*ease(1-Math.abs(nostril-1.39)*2));
        }
        colors[x+y*W]=c;
      }
    }
    const reach=zebra?37:clamp((end-ex)*1.28,19,53);
    // A zebra shark has a high, broad shoulder behind a low, blunt snout.
    // Fit both in the dome so the texture never clamps to one row of spots.
    const span=zebra?Math.max(radius,m.rows[plan.fin[0]].radius):radius;
    return {colors,width:W,rx:36/span,ry:52/(zebra?depth*2.32:depth),
      // Position the spots farther up the rounded bridge of a short nose.
      depth,reach,rate:clamp(depth/(end-ex+12)*.48,.32,1.4),ly};
  }
  function trunk(f,plan,m,o){
    const {start,end,rows}=m,step=o.small?4:2;
    f.parr=m.parr?(o.parr||0)*.78/255:0;f.marks=m.parr;
    f.vents=m.vents;f.gasp=(.47+.32*o.breath)/255;
    const [lx,ly,jx,jy]=plan.jaw;
    const gill=plan.fin?.[0]||lx-56;
    // The dark outline in the broadside painting is a silhouette, not a
    // stripe across the forehead. Roll the texture inwards as the two halves
    // face the camera, while keeping the full thickness of each section.
    const zebra=plan.style==='zebra';
    const crown=f.disc?0:ease((f.front-.18)/(zebra?.68:.64));
    const cap=f.brow=crown&&!plan.beak&&!m.hammer&&!plan.second?(m.brow||=brow(plan,m)):null;
    for(const sign of f.side<0?[-1,1]:[1,-1]){
      if(o.guide&&sign<0)continue;
      let row=0;
      for(let x=start;;){
        const sect=rows[x],bone=f.bones[x];
        const {top,bottom,radius}=sect;
        const aperture=plan.beak?0:ease((x-jx)/Math.max(1,lx-jx));
        const seam=mix(jy,ly,aperture);
        const gap=aperture*(.06+.09*o.breath+(plan.teeth?.67:.57)*o.open)*clamp((lx-jx)*.53,4,15);
        const gillEdge=m.vents?0:ease(1-Math.abs(x-gill-4)/6)*o.breath;
        const reflection=o.glint*Math.sin((x+bone.z)*.058);
        const inset=crown*Math.min(4.3,(bottom-top)*.105);
        const skull=cap?crown*ease(1-(end-x-cap.reach*(zebra?1.5:.64))/(cap.reach*1.36)):0;
        // The last few pixels of a rounded nose are also outlined.
        const u=x-(plan.beak?0:crown)*Math.max(0,x-end+(m.vents?9:6))*.88;
        for(let k=0;k<=16;k+=step){
          const t=arcs[k],v=mix(top,bottom,t);
          const r=radius*Math.sqrt(4*t*(1-t))*bone.gill;
          const expansion=ease((v-seam+.8)/2)*gap;
          const light=(1-.045*f.front-.13*gillEdge*ease(t*4)*ease((1-t)*4)
            +reflection*ease(1-Math.abs(t-.32)*4))*(1-.18*ease(-bone.cos*sign*2));
          const sample=v+inset*(1-2*t)*ease(1-Math.min(t,1-t)*5);
          vertex(f,f.verts[row+k],x,v+expansion,sign*r,u,sample,light);
          const pt=f.verts[row+k];
          pt.cap=pt.cx=pt.cy=0;
          if(skull){
            // Blend only on the bridge. The actual eye and gill cover,
            // lateral stripe and belly stay on the two original flanks.
            const nose=ease(1-(end-x)/(cap.reach*.8));
            pt.cap=skull*Math.max(ease(((zebra?.42:.34)-t)*4.2),nose*.93);
            pt.cx=clamp(44+sign*r*cap.rx,0,87);
            const arc=zebra?((v-ly)*.54-(end-x)*.52*(1-.34*t)):(v-ly-(end-x)*cap.rate*(1-t)*.57);
            pt.cy=clamp(68+cap.ry*arc,0,111);
          }
          if(k&&x>start)patch(f,row,k,step,24,m.skin,sign);
        }
        if(x===end)break;
        row=24-row;
        x=Math.min(end,x+(x>jx-12?(o.small?4:2):x>gill-10?(o.small?8:4):o.small?13:6));
      }
    }
  }

  // The cross-section of a caudal fin has a solid leading ray on each
  // lobe. At edge-on angles the membrane alone can fall between pixels,
  // detaching the tip and making the body suddenly refit a smaller box.
  // Measure both rays once from the specimen's own skin. This also works
  // with packed skins and never adds a second silhouette over the web.
  function caudalRays(m){
    const root=m.start,section=m.rows[root],mid=Math.round((section.top+section.bottom)/2);
    const rays=[];
    for(const sign of [-1,1]){
      const line=[];
      for(let y=mid;y>=0&&y<m.h;y+=sign){
        // Follow the neighbouring row's fork. A detached highlight at
        // the wrist is not necessarily the ray running to the upper tip.
        const anchor=line.length?line[line.length-1].x:root;
        let i=Math.min(root,anchor),row=y*U;
        while(i>=0&&m.web[row+i]>>>24<144)i--;
        if(i<0||anchor-i>Math.max(8,root*.1))break;
        let j=i;
        while(i<root&&m.web[row+i+1]>>>24>=144)i++;
        while(j>0&&m.web[row+j-1]>>>24>=144)j--;
        const x=Math.round(mix(i,j,.42)),c=m.web[row+x];
        line.push({x,v:y,c,chord:i-j});
      }
      if(line.length<3)continue;
      const step=root>90?1:Math.max(2,Math.floor(line.length/12));
      const points=[{x:root,v:mid,c:line[0].c,r:2}];
      for(let j=0;j<line.length;j=Math.min(j+step,line.length-1)){
        const p=line[j],t=j/line.length;
        points.push({...p,r:Math.min(3.55,p.chord*.14+1.12)*(1-.55*t*t)});
        if(j===line.length-1)break;
      }
      rays.push(points);
    }
    return rays;
  }
  function trailingRays(f,m,o){
    const across=m.start>90?1:Math.abs(f.bones[m.start>>1].sin);
    if(across<.45)return;
    const strength=ease((across-.45)/.47);
    const rays=m.rays||(m.rays=caudalRays(m));
    for(const lobe of rays){
      let n=0,prev=null;
      for(const {x,v,c,r} of lobe){
        const tail=ease(1-x/m.start);
        const mid=(m.rows[x].top+m.rows[x].bottom)*.5;
        const ray=o.arc.damp*Math.abs(f.bones[x].sin)*.27*(v-mid)*o.turn;
        const z=tail*tail*(o.amplitude*8.8*Math.sin(o.phase-o.wave-1.12*tail+v*.009)+o.brace*4+ray);
        const p=vertex(f,f.tmp[n++&1],x,v,z);
        if(prev)line(f,prev,p,shade(c,.86),Math.max(.8,r*strength),-465);
        prev=p;
      }
    }
  }

  // Median webs depart from the centreline. Their free edges lag the
  // peduncle and the fin roots, with a travelling fringe on flatfish.
  function median(f,plan,m,o){
    const sail=plan.style==='ribbon'||plan.style==='hover',flat=plan.style==='flounder';
    if(o.arc&&m.start>=20&&!flat)trailingRays(f,m,o);
    const step=o.small?13:5;
    let row=0;
    for(let x=0;;){
      const station=m.rows[x],mid=(station.top+station.bottom)*.5;
      // A continuous eel fin runs to the tip. The long, upper lobe of a
      // zebra shark flexes with the rest of the caudal web.
      const tail=m.start<10?0:ease(1-x/m.start);
      const embed=flat||plan.beak?0:ease((f.front-.22)/.47)*ease((x-m.start)/27);
      const flap=o.phase-o.wave-1.12*tail;
      const quiver=o.still?0:Math.sin(o.fin-2*x/U)*(o.lift??1);
      for(let k=0;k<=6;k++){
        const v=k<=2?station.top*k/2:k===3?mid:mix(station.bottom,m.h-1,(k-4)*.5);
        const free=clamp((Math.abs(k-3)-1)*.5);
        const upper=k<3;
        const crest=ease((plan.jaw[0]-x-20)/50)*(m.start<10?ease(x/31):1-tail);
        const fin=upper?1:-1;
        const fold=crest*free*(o.drive*.105-.032*o.brake+.012*quiver);
        const ray=o.arc?o.arc.damp*Math.abs(f.bones[x].sin)*.27*(v-mid)*o.turn:0;
        const flex=tail*tail*(o.amplitude*8.8*Math.sin(flap+v*.009)+o.brace*4+ray);
        // At grazing incidence a thin web still has a visible leading ray.
        const ripple=free*crest*((sail?7.6:2.1)*quiver+2.2*o.turn+1.8*f.front);
        const fringe=flat&&!o.still?free*crest*(4*(o.lift??1)+8*o.drive)*Math.sin(o.phase*2-x*.052+(upper?0:.9)):0;
        const y=mix(v,mid,fold)+fin*fringe;
        const point=vertex(f,f.verts[row+k],x-8*fold,y,flex+ripple,x,v,.95+.04*quiver*free);
        if(plan.moon&&upper&&!o.still){
          // The silver margin catches the light at the crest of the travelling wave.
          const sparkle=Math.max(0,Math.cos(o.phase-x*.042-.5))**6;
          point.l*=1+ease((plan.jaw[0]-x-57)/45)*((.16+.67*o.drive)*sparkle-.09);
        }
        // Keep the root hidden under the curved back even when its
        // painted outline is slightly higher than the measured surface.
        point.z-=embed*f.scale*(9+15*ease((x-204)/46));
        if(k&&x>0)patch(f,row,k,1,8,m.web,false);
      }
      if(x===U-1)break;
      x=Math.min(U-1,x<m.start?Math.min(m.start,x+step):x+(m.start<10&&x<24?2:step));row=8-row;
    }
  }

  // A wing pivots about the shoulder. Its longest rays do not follow
  // the spine all the way down the body like a dorsal membrane.
  function hinged(f,p,rx,dx,y,z,u,v,light){
    vertex(f,p,rx,y,z,u,v,light);
    const b=f.bones[rx],distance=dx*f.scale;
    p.x+=distance*b.cos;p.z+=distance*b.sin;p.y+=distance*b.sin*b.lift;
    return p;
  }
  function wing(f,plan,m,o,sign){
    const [rx,ry]=plan.fin,near=f.side*sign;
    const theta=o.guide?.01:clamp(.20+.28*o.brake+.24*f.front-.12*o.drive+.15*o.turn*sign,.08,.75);
    const open=Math.sin(theta),back=Math.cos(theta),z0=m.rows[rx].radius*.86;
    const n=o.small?10:26;
    let row=0;
    for(let j=0;j<=n;j++){
      const u=j/n,x=mix(rx,39,u),[top,bot]=wingAt(x);
      const drift=o.still?0:Math.sin(o.fin-2.1*u+sign*.6);
      for(let k=0;k<=6;k++){
        const v=k/6,y=mix(top,bot,v);
        const z=z0*(1-.36*u)+open*(rx-x)*(.94+.09*drift);
        const fold=o.guide?1:.45+.14*o.brake-.17*o.drive;
        const height=ry+(y-ry)*fold+(5*drift-2)*u*u-.65*f.side*z*sign*f.bones[rx].lift;
        const light=(.99-.22*ease(-near*2))*(.94+.07*Math.sin(31*v+u*2));
        hinged(f,f.verts[row+k],rx,(x-rx)*back,height,z*sign,x,y,light);
        if(j&&k)patch(f,row,k,1,12,m.raw,false);
      }
      // Its long central ray remains legible when an entire membrane
      // turns edge-on to the camera for a single frame.
      const p=f.verts[row+3];
      const prev=j?f.verts[12-row+3]:vertex(f,f.tmp[0],rx,ry,0);
      line(f,prev,p,rgb(0x757f9e),.78,-465);
      row=12-row;
    }
  }
  // A hammerhead's eyes sit at the outer tips of a broad, scalloped
  // foil. Its chord narrows behind each eye. Arc 0 is the leading edge,
  // followed by the upper surface, the trailing edge and the white chin.
  function hammerSkin(pigment){
    const skin=new Uint32Array(U*65);
    const back=pigment(178,60),edge=pigment(204,87),chin=pigment(184,104);
    for(let y=0;y<=64;y++){
      const a=y*Math.PI/32,roof=Math.sin(a),front=Math.cos(a);
      for(let x=0;x<U;x++){
        const lateral=Math.abs(x-159.5)/159.5,noise=grain(x,y);
        const base=blend(edge,roof>0?back:chin,ease(Math.abs(roof)*1.9));
        const band=ease(1-Math.abs(roof-.22)*4)*ease(front*2);
        const pore=ease(1-Math.abs(lateral-.85)*32)*ease(1-Math.abs(roof+.35)*6)*ease(front*3);
        const spots=grain(x>>2,y>>2);
        const shine=22*band+6*noise+4*Math.cos(15*lateral);
        const gleam=.82+.17*noise+.09*spots-.50*pore-.09*ease((lateral-.84)*6);
        skin[x+y*U]=shade(base,gleam*(1+.11*roof),shine);
      }
    }
    return skin;
  }
  const foilEdges=[0,257,307, 10,261,311, 20,273,312, 31,279,310,
    43,278,309, 56,272,307, 63,272,305, 68,278,302, 71,290,293];
  function cephalofoil(f,m,o){
    let row=0;
    const n=o.small?12:28,cuts=o.small?8:16;
    for(let j=-n;j<=n;j++){
      const t=j/n,z=t*71,d=Math.abs(z);
      const back=contour(foilEdges,d,1),front=contour(foilEdges,d,2);
      const centre=87+.9*Math.cos(t*4)+1.46*t*t;
      const thickness=(6.6+1.25*Math.cos(7*t))*ease((72-d)/5);
      for(let k=0;k<=cuts;k++){
        const a=k*2*Math.PI/cuts,roof=Math.sin(a);
        const x=mix(back,front,.5+.5*Math.cos(a)),y=centre-thickness*roof;
        const light=(1+.08*roof-.07*Math.abs(t))*(.97+.05*Math.cos(a));
        const p=hinged(f,f.verts[row+k],277,x-277,y,z,159.5*(1+t),64*k/cuts,light);
        p.y-=.43*f.side*z*f.bones[277].lift*f.scale;
        if(j>-n&&k)patch(f,row,k,1,20,m.hammer,false);
      }
      row=20-row;
    }
  }
  // Banded pectoral rays of the lionfish. A short web connects neighbours
  // at the root. Towards the free edge the individual fingers separate.
  const rays=[[113,102],[98,112],[90,133],[88,158],[95,190],[112,211],
    [135,225],[159,236],[184,227],[205,223],[220,211],[235,198],[244,182]];
  function plume(f,plan,m,o,sign){
    const [rx,ry]=plan.fin,z0=.85*m.rows[rx].radius;
    const spread=o.guide?.06:.45+.23*o.brake-.18*o.drive+sign*.17*o.turn+.27*f.front;
    const sin=Math.sin(spread),cos=Math.cos(spread);
    const motion=o.still?0:1,steps=o.small?7:13,denom=o.small?2:4;
    let row=0;
    for(let j=0;j<(rays.length-1)*denom+1;j++){
      const i=Math.min(rays.length-2,Math.floor(j/denom)),v=j/denom-i;
      const ray=j/denom;
      const x=mix(rays[i][0],rays[i+1][0],v),y=mix(rays[i][1],rays[i+1][1],v);
      const length=Math.hypot(x-rx,y-ry);
      for(let k=0;k<=steps;k++){
        const u=k/steps*(1-.19*Math.sin(v*Math.PI)**.55);
        const ripple=motion*Math.sin(o.fin+sign*.4-u*1.46-ray*.32);
        const z=z0*(1-u)+u*(length*sin+22+14*ripple);
        const dy=u*((y-ry)*.75+u*(5*ripple-4*o.drive));
        const shade=.95+.11*Math.cos(2*Math.PI*v)-.16*ease(-sign*f.side*2);
        hinged(f,f.verts[row+k],rx,u*(x-rx)*cos,ry+dy,sign*z,mix(rx,x,u),mix(ry,y,u),shade);
        if(j&&k)patch(f,row,k,1,16,m.raw,false);
      }
      row=16-row;
    }
  }

  function fan(f,plan,m,o,fin,sign,lower){
    const [rx,ry,tx,ty,chord,reach]=fin,sta=m.rows[rx];
    const z0=sta.radius*Math.sqrt(Math.max(.04,1-((2*ry-sta.top-sta.bottom)/(sta.bottom-sta.top))**2));
    const dx=tx-rx,dy=ty-ry,length=Math.hypot(dx,dy);
    const paddle=['hover','puffer','goby','lion','flounder'].includes(plan.style);
    const foil=['shark','sleeper','zebra','hammer','tuna','glider'].includes(plan.style);
    const steer=sign*(o.turn+.38*o.brace);
    const spread=o.still?0:clamp(.62*o.brake-.43*o.drive+.36*steer,-.55,.86);
    const scull=o.still?0:(lower?.43:foil?.26:paddle?1.34:.93)*(1-.64*o.drive)*(o.lift??1);
    const beats=o.fin+sign*.55-(lower?1.38:0);
    const vane=lower?null:plan.vane;
    const steps=o.small?4:vane?15:11;
    const near=f.side*sign;
    // A row follows a single ray from the fixed root to the mobile tip.
    let row=0;
    for(let j=0;j<=steps;j++){
      const u=j/steps,a=Math.sin(Math.PI*u)**.64;
      const theta=beats-.9*u;
      const trim=8*scull*Math.sin(theta)+spread*12;
      const ray=vane?mix(vane.at(-3),vane[0],u):0;
      const top=vane?contour(vane,ray,1):0,bottom=vane?contour(vane,ray,2):0;
      for(let k=0;k<=6;k++){
        const v=k/3-1,off=chord*v*(.24+.78*a)*(1-.23*ease((u-.68)*3));
        const x=vane?ray:rx+dx*u+dy/length*off,y=vane?mix(top,bottom,k/6):ry+dy*u-dx/length*off;
        const z=z0*(1-u)+reach*u*(1+.34*spread+.22*scull*Math.cos(theta+v*.46));
        const lift=u*(lower?.46:1)*(trim+3*scull*Math.sin(theta-.8+v*.55));
        const light=(.95-.17*ease(-near*2))*(.86+.14*a+.09*Math.sin(v*19-u*1.5));
        const xx=x+u*(.57*trim+1.2*v);
        if(foil)hinged(f,f.verts[row+k],rx,xx-rx,y+lift,z*sign,x,y,light);
        else vertex(f,f.verts[row+k],xx,y+lift,z*sign,x,y,light);
        if(j&&k)patch(f,row,k,1,10,m.raw,false);
      }
      if((lower||plan.style==='zebra')&&(o.small||f.front>.6)){
        const p=f.verts[row+3],prev=j?f.verts[10-row+3]:vertex(f,f.tmp[0],rx,ry-4,0);
        const ink=at(m.raw,m.h,p.u,p.v);
        if((ink>>>24)>96)line(f,prev,p,shade(ink,.79),.63,-465);
      }
      row=10-row;
    }
  }
  // The fixed tessellation of the paired fins samples its own pigment,
  // while the narrow outlines below stay readable even at grazing angles.
  function line(f,a,b,c,radius=1,depth=0){
    const W=f.w,H=f.h;
    radius*=f.ratio;depth*=f.ratio;
    include(f,Math.min(a.x,b.x)-radius-1,Math.min(a.y,b.y)-radius-1,
      Math.max(a.x,b.x)+radius+1,Math.max(a.y,b.y)+radius+1);
    const count=Math.ceil(Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y))*1.2)+1;
    for(let j=0;j<=count;j++){
      const t=j/count,px=mix(a.x,b.x,t),py=mix(a.y,b.y,t),z=mix(a.z,b.z,t)+depth;
      const w=Math.max(0,Math.floor(radius));
      for(let y=Math.floor(py)-w;y<=Math.floor(py)+w;y++)for(let x=Math.floor(px)-w;x<=Math.floor(px)+w;x++){
        if(x<2||y<2||x>=W-2||y>=H-2)continue;
        if(w&&((x+.5-px)**2+(y+.5-py)**2)>radius*radius)continue;
        const i=y*W+(f.mirror?W-1-x:x);
        if(z>=f.z[i]){f.z[i]=z;f.pixels[i]=c;}
      }
    }
  }
  // A bill, a thin caudal ribbon or a banked flatfish can project to
  // less than a pixel on a small phone. Draw the keel behind the surface
  // so a solid body never breaks into two when that happens.
  function keel(f,plan,m,o){
    const [lx,ly]=plan.jaw;
    const from=plan.beak&&!o.small?plan.jaw[2]:f.disc?8:m.start;
    let prev;
    for(let j=0,x=from;;j++){
      const s=m.rows[x],t=ease(1-(lx-x)/13);
      const y=mix((s.top+s.bottom)*.5,ly,t);
      const p=vertex(f,f.tmp[j&1],x,y,0);
      if(prev){
        const ink=at(m.skin,m.h,x,y)||at(m.raw,m.h,x,y)||m.palate[U];
        line(f,prev,p,shade(ink,.84),.72,-465);
      }
      if(x===lx)break;
      prev=p;x=Math.min(lx,x+6);
    }
  }
  // A raised upper row and a shorter, staggered lower row follow the same
  // lip surface. At rest the gums cover them. Cache the few exposure levels
  // per drawing so opening a jaw does not allocate a texture every frame.
  function mouthTexture(m,plan,gape){
    const level=Math.round(clamp((gape-.1)*1.3)*3);
    if(!level)return m.palate;
    const palette=m.mouths||=[];
    if(palette[level])return palette[level];
    const exposed=level/3;
    const tex=palette[level]=m.palate.slice();
    const enamel=rgb(0xffefcf),tissue=rgb(0xb0605b);
    for(let x=0;x<U;x++){
      const u=x/(U-1),margin=ease((1-u)*4);
      for(let y=2;y<15;y++){
        const v=y/17,i=y*U+x;
        const throat=shade(tex[i],.52+.21*v+.07*grain(x>>3,y));
        const tongue=ease((v-.54-.22*u)*5)*margin;
        let ink=blend(throat,tissue,.58*tongue);
        if(plan.teeth){
          const [count,upper,lower,rake]=plan.teeth;
          const top=y<9,h=top?y-2:14-y,extent=top?upper:lower;
          const row=u*count+(top?0:.5);
          const tooth=clamp(1-Math.abs(row%1-.5-rake*h/extent)*2.04);
          const height=extent*tooth*(.78+.28*grain(Math.floor(row),top?0:1));
          const edge=clamp(height-h+.19);
          const light=(top?1:.85)*(.83+.15*tooth-.18*u);
          ink=blend(ink,shade(enamel,light),edge*margin);
        }
        tex[i]=blend(tex[i],ink,exposed);
      }
    }
    return tex;
  }
  function mouth(f,plan,m,o){
    const [lx,ly,jx,jy]=plan.jaw;
    if(plan.beak){
      const a=vertex(f,f.tmp[0],lx-3,ly,0),b=vertex(f,f.tmp[1],lx,ly,0);
      line(f,a,b,rgb(0xb33229),1.1,2);
      return;
    }
    // Carry a round rim over the last half-pixel at the snout. A sharp
    // tip alone may miss a pixel centre when only slightly off broadside.
    const root=vertex(f,f.tmp[0],lx-3,ly-.38,0);
    const tip=vertex(f,f.tmp[1],lx,ly,0);
    line(f,root,tip,m.palate[U],1.29,1.38);
    const extent=clamp((lx-jx)*.52,4,16);
    const gape=1.02+(.095*o.breath+(plan.teeth?.68:.58)*o.open)*extent;
    const center=ease((f.front-.27)/.70);
    const cuts=o.small?8:18;
    const hammer=plan.style==='hammer';
    const texture=mouthTexture(m,plan,o.open);
    const joint=m.rows[jx];
    const depth=(jy*2-joint.top-joint.bottom)/(joint.bottom-joint.top);
    const half=hammer?14:joint.radius*Math.sqrt(Math.max(0,1-depth*depth))+.49;
    const jawLength=Math.hypot(lx-jx,half);
    for(const sign of f.side>0?[-1,1]:[1,-1]){
      let row=0;
      for(let j=0;j<=cuts;j++){
        const t=j/cuts;
        const x=lx-(lx-jx)*t*t;
        const s=m.rows[Math.round(x)];
        const v=mix(ly,jy,ease(t*t));
        const vertical=(v*2-s.top-s.bottom)/(s.bottom-s.top);
        let rad=s.radius*Math.sqrt(Math.max(0,1-vertical**2));
        rad=(rad+.49)*ease(t*8);
        if(hammer)rad=14*Math.sin(t*1.57);
        // Separate the jaw about its hinge and taper the opening towards
        // the cheek. The leading vertices meet exactly at the hooked lip.
        const arc=plan.teeth?clamp(Math.hypot(lx-x,rad)/jawLength):t;
        const high=vertex(f,f.verts[row],x,v,sign*rad,319*arc,0);
        const low=f.verts[row+1];
        const fall=(1-ease(t*t))*(1-(plan.teeth?.19:.36)*center*t)*gape;
        const edge=(hammer?1.65:1)*f.scale;
        if(!f.disc){
          const drop=m.vents?.19*(lx-jx):0;
          high.y+=center*(ly-v+(1.6+.07*extent+drop)*t*t)*f.scale;
          high.y-=.65*edge;
        }
        high.z+=(1.7+center*(m.end-lx+.85)*(1-.6*t))*f.scale;
        low.x=high.x-f.side*fall*.12*o.open*f.scale;
        low.y=high.y+(1.05+fall)*f.scale;
        low.z=high.z+.16*f.scale;
        low.u=high.u;low.v=17;low.l=high.l;
        if(j)patch(f,row,1,1,4,texture,false);
        row=4-row;
      }
    }
  }
  function eyes(f,plan,m,orbit,o){
    const W=f.w,H=f.h;
    const [x,y,r]=orbit,ring=m.rows[Math.round(x)];
    const v=(y-ring.top)/(ring.bottom-ring.top);
    const radius=m.hammer?67.5:ring.radius*Math.sqrt(Math.max(.08,4*v*(1-v)));
    const iris=rgb(plan.pale?0xce3832:plan.iris||0xc88e3d);
    for(const sign of [-1,1]){
      if(plan.second&&sign<0)continue;
      const visible=plan.second?.92:plan.style==='hammer'?.56+.44*f.side*sign:f.side*sign;
      const show=ease((visible+.39)/.38);
      if(show<.04)continue;
      const center=vertex(f,f.tmp[0],x,y,sign*radius);
      if(m.hammer)center.y-=.43*f.side*sign*radius*f.bones[277].lift*f.scale;
      const size=Math.max(1.9*f.ratio,r*f.bones[Math.round(x)].size*(.94-.09*f.front));
      const rx=size*(.61+.39*Math.max(0,visible))*show;
      const ry=size*(.90+.10*Math.max(0,visible))*(.51+.49*show);
      // Move the pupil within the iris, not the eye socket or its catchlight.
      // Counter-roll the gaze on a bank. Avoid flickering one-pixel pupils.
      const track=o.still||o.small?0:ease((size-2.6)/3.4);
      const gazeX=track*clamp((o.lookAhead||0)*(f.side+.52*f.front*sign),-.16,.16);
      const gazeY=track*clamp(-(o.lookUp||0)-.26*o.roll*sign-.35*o.tilt,-.18,.18);
      const px=Math.floor(center.x),py=Math.floor(center.y);
      const dx=Math.ceil(rx*1.21),dy=Math.ceil(ry*1.21);
      include(f,px-dx,py-dy,px+dx,py+dy);
      for(let k=-dy;k<=dy;k++)for(let j=-dx;j<=dx;j++){
        const xx=px+j,yy=py+k;
        if(xx<2||yy<2||xx>=W-2||yy>=H-2)continue;
        const a=j/rx,b=k/ry,d=a*a+b*b;
        if(d>1.37)continue;
        const i=yy*W+(f.mirror?W-1-xx:xx);
        if((!f.pixels[i]&&(visible<.16||d>.79))||f.z[i]>center.z+size*1.14+3*f.ratio)continue;
        let col=d>1.05?shade(iris,b>0?1.14:.56):d>.88?rgb(0x251f1c):
          (a-gazeX)**2+(b-gazeY)**2<.414?rgb(plan.pale?0x6f131d:0x081114):
          shade(iris,.83+.32*b+.13*Math.sin(Math.atan2(a,b)*19),7);
        if((a+.27)**2+(b+.38)**2<.036)col=rgb(0xfffbee);
        else if((a-.24)**2+(b-.18)**2<.012)col=rgb(0x78959c);
        f.pixels[i]=col;
      }
    }
  }
  const tendrils={
    biwa:[[10,2,-27,14,52],[22,5,82,27,52]],
    carp:[[5,2,14,17,11],[12,5,18,24,15]],
    catfish:[[12,2,-23,3,32],[15,6,6,26,26]],
    // Four very short pairs on Lefua (including the nasal pair). The
    // paddy loach has five pairs, longer around its downturned mouth.
    spring:[[4,-4,-6,-1,3],[0,0,-5,3,5],[1,1,-2,7,6],[4,2,2,6,5]],
    rice:[[0,-1,-12,0,8],[1,1,-16,5,12],[3,1,-13,10,13],[5,2,-5,14,11],[6,3,4,9,8]],
    loach:[[0,1,-6,10,8],[3,2,1,13,12],[5,4,5,12,13],[7,4,9,10,10],[10,4,14,8,9]],
    short:[[6,1,-13,-4,21],[4,3,-10,10,23],[7,4,0,20,17],[12,4,13,18,11]],
    gudgeon:[[10,4,8,22,14]],goat:[[9,6,2,42,12]],shark:[[7,3,4,11,7]],zebra:[[6,1,2,6,2]],
    long:[[9,1,-16,6,40],[9,3,6,31,32],[15,5,25,30,26],[17,5,40,27,17]],
    star:[[5,3,3,37,19],[14,5,25,39,26]],
    lord:[[8,1,-8,37,41],[16,4,13,48,35],[20,6,47,38,20]],
  };
  function barbels(f,plan,m,o){
    const [lx,ly]=plan.jaw;
    const tint=plan.pale?0xffc6a4:plan.thread||0xae8342;
    const arc=plan.whiskers==='zebra'?1.5:plan.whiskers==='spring'?1:plan.whiskers==='rice'?3:6;
    for(const sign of [1,-1]){
      for(const [sx,sy,dx,dy,dz]of tendrils[plan.whiskers]){
        const active=o.still?0:Math.sin(o.fin*.84+sign*.71+sx)*2.7;
        const origin=lx-sx,s=m.rows[origin];
        const width=.73*s.radius;
        let prev;
        for(let j=0;j<=16;j++){
          const t=j/16,bend=t*t;
          const x=origin-dx*t-6*bend*o.drive+active*bend;
          const y=ly+sy+dy*t+active*bend-arc*Math.sin(Math.PI*t);
          const p=vertex(f,f.tmp[j&1],x,y,sign*(width+dz*t),0,0);
          if(x>U-1)p.x+=(x-U+1)*f.side*f.scale;
          if(prev)line(f,prev,p,shade(rgb(tint),1.18-.45*t),j<6?1.16:.78,1.35);
          prev=p;
        }
      }
    }
  }

  // The porcupinefish carries the long top and bottom spines in its
  // outline. Shorter paired rows stand off the flank when it braces.
  function quills(f,m,o){
    const lift=o.scene==='fight'?.18+.69*o.drive+.05*o.breath:.03+.06*o.breath;
    for(const sign of [1,-1]){
      if(sign*f.side<-.35)continue;
      for(let row=0;row<3;row++){
        for(let i=0;i<7;i++){
          const x=121+22*i+row*7;
          if(row===1&&x>176)continue;
          const s=m.rows[x],n=grain(x,row);
          const a=[.16,.47,.84][row]+.048*(n-.5);
          const y=mix(s.top,s.bottom,a),z=s.radius*Math.sqrt(4*a*(1-a));
          const length=(12+10*n)*(1-.36*lift),spread=(4+lift*12)*(.82+.29*n);
          const end=x-length,dy=spread*(2*a-1);
          const p=vertex(f,f.tmp[0],x,y,sign*(z+.36));
          const q=vertex(f,f.tmp[1],end,y+dy,sign*(z+spread));
          const r=vertex(f,f.tmp[2],x-length*.58,y+dy*.61,sign*(z+spread*.62));
          line(f,p,r,rgb(0x683e1e),1.27,.3);
          line(f,r,q,rgb(0xe5c386),.65,.56);
          line(f,p,r,rgb(0xb7834c),.83,.68);
        }
      }
    }
  }

  // A thin fin at grazing incidence can cover less than a sample. Keep
  // only runs joined to the animal, with diagonal contacts counting. The
  // padded surface also gives the tail room to swing past a canvas edge.
  function connected(f,cutoff=88){
    const {pixels:p,w,h,left,right,label,area,scan}=f;
    const from=Math.max(0,Math.floor(f.mirror?w-1-f.rightEdge:f.leftEdge));
    const to=Math.min(w,Math.ceil(f.mirror?w-1-f.leftEdge:f.rightEdge)+1);
    const top=Math.max(0,Math.floor(f.topEdge)),bottom=Math.min(h,Math.ceil(f.bottomEdge)+1);
    let count=0,first=0;
    for(let y=top;y<bottom;y++){
      const end=count,off=y*w;
      let prev=first;
      for(let x=from;x<to;){
        if((p[off+x]>>>24)<cutoff){x++;continue;}
        const l=x++;
        while(x<to&&(p[off+x]>>>24)>=cutoff)x++;
        const r=x-1;
        // Preserve a very fragmented source rather than dropping a frame.
        if(count===label.length)return {xmin:from,xmax:to-1,ymin:top,ymax:bottom-1,count:0,main:0};
        left[count]=l;right[count]=r;scan[count]=y;area[count]=x-l;
        let parent=count;
        while(prev<end&&right[prev]<l-1)prev++;
        for(let j=prev;j<end&&left[j]<=r+1;j++){
          let i=label[j];while(label[i]!==i)i=label[i];
          if(i===parent)continue;
          if(parent<i){label[i]=parent;area[parent]+=area[i];}
          else {label[parent]=i;area[i]+=area[parent];parent=i;}
        }
        label[count++]=parent;
      }
      first=end;
    }
    let main=0,amount=0;
    for(let i=0;i<count;i++)if(label[i]===i&&area[i]>amount){amount=area[i];main=i;}
    let xmin=w,xmax=0,ymin=h,ymax=0;
    for(let i=0;i<count;i++){
      if(label[i]!==i)label[i]=label[label[i]];
      if(label[i]!==main){
        p.fill(0,scan[i]*w+left[i],scan[i]*w+right[i]+1);
        continue;
      }
      xmin=Math.min(xmin,left[i]);xmax=Math.max(xmax,right[i]);
      ymin=Math.min(ymin,scan[i]);ymax=scan[i];
    }
    return {xmin,xmax,ymin,ymax,count,main};
  }
  // Deep water darkens the fish twice, in its own light and under the
  // vignette. Let a little blue skylight reach the midtones and the first
  // two sun-facing pixels. White scales keep their detail, dark eyes stay dark.
  function waterChannel(value, gain, reflection){
    const lit=value+gain*value*(1-value/255);
    return lit+(255-lit)*reflection;
  }
  function deepWaterInk(ink, light, rim){
    const glint=rim*light;
    return pack(waterChannel(red(ink),.47*light,.13*glint),
                waterChannel(green(ink),.78*light,.24*glint),
                waterChannel(blue(ink),.94*light,.31*glint),ink>>>24);
  }

  function present(ctx,f,o){
    const {xmin,xmax,ymin,ymax,count,main}=connected(f);
    const {pixels:p,out,ratio,w,width:W,height:H,output}=f;
    const ax=f.mirror?w-o.x:o.x,ay=o.y;
    const cx=(ax/ratio-PAD_X)*output,cy=(ay/ratio-PAD_Y)*output;
    const margin=Math.max(2,5*output);
    // Fit uniformly about the actual upper lip, including whiskers or a
    // fanned pectoral. The hook and the artwork share this exact origin.
    let scale=Math.min(output/ratio,(cx-margin)/Math.max(.5,ax-xmin+.5),(W-cx-margin)/Math.max(.5,xmax+1.5-ax),
      (cy-margin)/Math.max(.5,ay-ymin+.5),(H-cy-margin)/Math.max(.5,ymax+1.5-ay));
    // Align the lip sample with the display pixel containing the tip.
    const pin=(anchor,c,offset)=>clamp(offset,Math.floor(c)+.501-(Math.floor(anchor)+1)*scale,
      Math.floor(c)+.499-Math.floor(anchor)*scale);
    let left=pin(ax,cx,cx-ax*scale),top=pin(ay,cy,cy-ay*scale);
    if(o.guide){
      scale=.88*Math.min(W/(xmax-xmin+1),H/(ymax-ymin+1));
      left=(W-(xmax+xmin+1)*scale)*.5;
      top=(H-(ymax+ymin+1)*scale)*.5;
    }
    out.fill(0);
    if(scale>0){
      const x1=Math.max(0,Math.floor(left+xmin*scale)),x2=Math.min(W,Math.ceil(left+(xmax+1)*scale));
      const y1=Math.max(0,Math.floor(top+ymin*scale)),y2=Math.min(H,Math.ceil(top+(ymax+1)*scale));
      const stride=1/scale;
      for(let x=x1;x<x2;x++)f.address[x]=Math.floor((x+.5-left)*stride);
      let prev=-1;
      for(let y=y1;y<y2;y++){
        const row=Math.floor((y+.5-top)*stride)*w,dest=y*W;
        if(row===prev){out.copyWithin(dest+x1,dest-W+x1,dest-W+x2);continue;}
        for(let x=x1;x<x2;x++){
          const i=row+f.address[x],ink=p[i];
          if((ink>>>24)<88)continue;
          let col=ink;
          if(!o.small){
            const upper=!p[i-w],lower=!p[i+w];
            if(lower||!p[i-1]||!p[i+1])col=shade(ink,.72);
            else if(upper)col=shade(ink,1.035,6);
            if(o.deepLight){
              const rim = !p[i+w] ? 0 : upper ? 1 : !p[i-2*w] ? .42 : 0;
              col=deepWaterInk(col,o.deepLight,rim);
            }
          }
          out[dest+x]=col;
        }
        prev=row;
      }
      // Forward-map the one-pixel rays missed by downsampling. Because
      // scale is below one, neighbouring source pixels remain neighbours.
      if(scale<1){
        for(let i=0;i<count;i++){
          if(f.label[i]!==main)continue;
          const row=f.scan[i],to=Math.floor(top+(row+.5)*scale)*W;
          for(let x=f.left[i];x<=f.right[i];x++){
            const dst=to+Math.floor(left+(x+.5)*scale);
            if(!out[dst])out[dst]=shade(p[row*w+x],.79);
          }
        }
      }
    }
    ctx.putImageData(f.img,0,0);
  }

  function draw(ctx,image,id,options,readSkin){
    // An atlas can hold several species. A colour form or an adult isaki
    // has a different source image even if the skeleton is identical.
    const plan=plans[id]||swimmers[id];
    let group=materials.get(image);
    if(!group){group=new Map();materials.set(image,group);}
    const sheet=options.sheet,key=sheet||id;
    if(!group.has(key)){
      const src=readSkin(ctx,image,id,sheet);
      const material=sheet?unpack(src,plan,sheet):prepare(src,plan);
      if(!material)return false;
      group.set(key,material);
    }
    const m=group.get(key);
    const o=motion.articulate(plan.style,options);
    const f=acquire(ctx,options.small);
    o.parr=options.parr;
    o.deepLight=(options.scene==='fight'||options.scene==='lure')?clamp(options.deepLight||0):0;
    f.mirror=!!options.reverse;
    o.heading=f.mirror?6:options.heading||0;
    // Preserve the distinct long caudal, cephalofoil and bull shark gaits.
    if(!['zebra','hammer'].includes(plan.style)&&!id.startsWith('oomejirozame')){
      if(options.scene==='tank')o.arc=motion.follow?.(plan.style,o.heading,options);
      if(plan.abyss&&!o.still){
        o.shoulder=.31;o.wave=3.87;o.wrist=1.35;
        o.fin*=.78;
        if(options.scene==='tank')o.open=.14+.09*o.breath+.7*o.open;
      }
      if(options.scene==='tank'&&!o.still){
        if(plan.style==='eel'){
          o.shoulder=.052;o.wave=6.72;o.wrist=.53;o.amplitude*=1.29;
        }else if(id==='buri'||id==='buriYoung'){
          o.shoulder=.24;o.wrist=1.12;o.wave=4.11;
        }
      }
    }
    o.x=(PAD_X+(f.mirror?1-options.lip[0]:options.lip[0])*W)*f.ratio;
    o.y=(PAD_Y+options.lip[1]*H)*f.ratio;
    o.small=!!options.small;o.guide=options.scene==='guide';
    spine(f,plan,m,o);
    if(o.small||plan.beak||f.disc||o.arc||plan.style==='ribbon')keel(f,plan,m,o);
    median(f,plan,m,o);
    trunk(f,plan,m,o);
    if(m.hammer)cephalofoil(f,m,o);
    if(plan.spines)quills(f,m,o);
    for(const sign of f.side<0?[1,-1]:[-1,1]){
      if(plan.pelvic)fan(f,plan,m,o,plan.pelvic,sign,true);
      if(plan.wing)wing(f,plan,m,o,sign);
      else if(plan.plume)plume(f,plan,m,o,sign);
      else if(plan.fin&&(!plan.second||sign===1))fan(f,plan,m,o,plan.fin,sign,false);
    }
    mouth(f,plan,m,o);
    if(plan.whiskers)barbels(f,plan,m,o);
    eyes(f,plan,m,plan.eye,o);
    if(plan.second)eyes(f,plan,m,plan.second,o);
    present(ctx,f,o);
    return true;
  }
  return Object.freeze({supports,oceanModel,draw,prepare:(image,id)=>prepare(image,plans[id])});
});
