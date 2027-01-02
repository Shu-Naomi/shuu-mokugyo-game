/* Detailed scenery compositor. No scenery is redrawn as symbolic tiles.
 * Static art is partitioned once at its native resolution; only small moving
 * parts/effects use the animation canvas. Gameplay coordinates/state are absent.
 */
(function(root,factory) {
  const data=typeof module==='object'&&module.exports?require('./scene-layers-252-132.js'):root.ShuSceneLayers;
  const api=factory(data);
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.ShuScenery=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(Data) {
  'use strict';
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const indoorLight={dawn:[.82,.81,.86],morning:[1.01,1,.97],day:[1,1,1],evening:[1.02,.88,.75],night:[.68,.68,.81]};
  const outdoorLight={dawn:[.73,.77,.91],morning:[1.02,1,.94],day:[1,1,1],evening:[1.05,.78,.61],night:[.38,.49,.72]};
  const graded=[0,0,0];
  const matches=(filter,r,g,b)=>{
    if(filter==='foliage') return g>r*1.025&&g>b*1.15&&g>24;
    if(filter==='water') return b>r*1.17&&g>r*1.06;
    if(filter==='earth') return r>g*1.05&&g>b*1.16&&r>55;
    if(filter==='wood') return r>g*1.07&&g>b*1.15;
    if(filter==='stone') return Math.max(r,g,b)-Math.min(r,g,b)<32&&r>40;
    return true;
  };
  function partition(image,definition) {
    const {width:w,height:h,data:rgba}=image, labels=new Uint16Array(w*h);
    const sx=w/definition.units[0],sy=h/definition.units[1];
    definition.parts.forEach((part,index)=>{
      for(const polygon of part.polygons) {
        const points=polygon.map(([x,y])=>[x*sx,y*sy]);
        const top=clamp(Math.floor(Math.min(...points.map(p=>p[1]))),0,h);
        const bottom=clamp(Math.ceil(Math.max(...points.map(p=>p[1]))),0,h);
        // Pixel centres and binary ownership avoid alpha seams at shared edges.
        for(let y=top;y<bottom;y++) {
          const crossings=[],scan=y+.5;
          for(let i=0,j=points.length-1;i<points.length;j=i++) {
            const a=points[j],b=points[i];
            if((a[1]>scan)!==(b[1]>scan)) crossings.push(a[0]+(scan-a[1])*(b[0]-a[0])/(b[1]-a[1]));
          }
          crossings.sort((a,b)=>a-b);
          for(let pair=0;pair+1<crossings.length;pair+=2) {
            const left=clamp(Math.ceil(crossings[pair]-.5),0,w),right=clamp(Math.ceil(crossings[pair+1]-.5),0,w);
            for(let x=left;x<right;x++) {
              const offset=(y*w+x)*4;
              if(matches(part.filter,rgba[offset],rgba[offset+1],rgba[offset+2])) labels[y*w+x]=index+1;
            }
          }
        }
      }
    });
    return labels;
  }
  function grade(r,g,b,kind,env,definition) {
    const season=env.season||'spring',period=env.period||'day';
    if(!definition.indoor) {
      const green=matches('foliage',r,g,b)&&(!definition.coherentGrade||kind!=='water');
      if(green&&season==='autumn') { const old=g;r=Math.min(255,r*.85+old*.57);g=old*.79;b=b*.82; }
      else if(green&&season==='winter') { const light=(r+g+b)/3;r=light*.89+48;g=light*.98+52;b=light*1.09+58; }
      else if(green&&season==='summer') { r*=.91;g=Math.min(255,g*1.035);b*=.95; }
      if(kind==='water'&&!definition.coherentGrade&&season==='winter') {r=r*.9+8;g=g*.96+6;b=Math.min(255,b*1.06+8);}
      if(kind==='water'&&!definition.coherentGrade&&season==='autumn') {r+=4;g*=.97;b*=.96;}
      if(kind==='water'&&!definition.coherentGrade&&season==='summer') {g=Math.min(255,g*1.02);b=Math.min(255,b*1.035);}
    }
    // Surface masters already contain hand-painted morning/evening/night light.
    // Do not apply the clock twice or turn a detailed night painting into black.
    if(!definition.photographedTime || period==='dawn') {
      const light=definition.indoor?indoorLight:outdoorLight;
      const m=light[period]||light.day;r*=m[0];g*=m[1];b*=m[2];
    }
    // Indoor seasons show in the view through the window, not on wooden floors.
    if(definition.indoor&&kind==='light') {
      if(season==='autumn'){r*=1.08;g*=.94;b*=.87;}
      if(season==='winter'){r=r*.88+10;g=g*.95+10;b=b*1.06+8;}
      if(season==='summer'){r*=.97;g*=1.02;}
    }
    if(definition.indoor) {
      if(season==='autumn'){r*=1.015;g*=.994;b*=.98;}
      if(season==='winter'){r*=.98;g*=.995;b*=1.018;}
      if(season==='summer'){r*=1.005;g*=1.012;}
    }
    if(!definition.indoor&&!definition.underwater&&env.weather&&env.weather!=='sunny') {
      const rain=env.weather==='rain',gray=r*.3+g*.59+b*.11;
      const shore=definition.id?.startsWith('surface-');
      const sky=kind==='sky',saturation=sky?(rain?.12:.35):shore?(rain?.82:.93):rain?.64:.79;
      const brightness=shore?(rain?.9:.97):rain?.83:.91;
      r=(r*saturation+gray*(1-saturation))*brightness;
      g=(g*saturation+gray*(1-saturation))*brightness;
      b=(b*saturation+gray*(1-saturation))*Math.min(1,brightness+.05);
    }
    graded[0]=r;graded[1]=g;graded[2]=b;return graded;
  }
  const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  // Sparse horizontal crests leave the painting's fine reflected texture fixed.
  // Neighbouring crests share a row phase instead of wriggling independently.
  function prepareWaves(part,owner,labels,width,height,env,definition,canvasFactory) {
    const style=part.surfaceMotion,pixel=Math.max(1,Math.round(width/560));
    const quiet=style==='marsh'||style==='cave',spacing=quiet?40:36,rowSpacing=quiet?36:28;
    const samples=Array.from({length:8},()=>[]);
    const anchors=[];let row=0;
    for(let y=part.top+pixel*8;y<part.bottom-pixel*10;y+=pixel*rowSpacing,row++) {
      for(let x=part.left+pixel*(4+(row%2)*spacing/2);x<part.right-pixel*24;x+=pixel*spacing) {
        if(labels[y*width+x]===owner)anchors.push({x,y,row});
      }
    }
    const budget=Math.min(80,anchors.length);
    const alpha=(quiet?.065:.09)*(env.weather==='rain'?.7:env.weather==='cloudy'?.85:1);
    const color=grade(192,222,236,'water',env,definition).slice();
    for(let n=0;n<budget;n++) {
      const {x,y,row}=anchors[Math.floor(n*anchors.length/budget)],depth=(y-part.top)/(part.bottom-part.top);
      const wide=Math.round((style==='sea'?18:style==='river'?12:quiet?8:14)*(.7+depth*.65));
      samples.forEach((frame,index)=>{
        const step=(index+row*2)%8,phase=index*Math.PI/4+row*.55,flow=style==='river'||style==='sea';
        // Flowing crests fade fully before looping back. Still-water crests
        // move by only one dot and keep a fixed, straight silhouette.
        const dx=flow?Math.round(step*.65):Math.round(Math.sin(phase));
        const dy=style==='sea'?Math.round(step*.35):0;
        const opacity=flow?Math.sin(step*Math.PI/7)**2:.55+.45*(1+Math.cos(phase))/2;
        frame.push({rect:[x+dx*pixel,y+dy*pixel,wide*pixel,pixel],opacity});
      });
    }
    // Rasterize on the wave's dot grid once. Every displayed dot must be wholly
    // owned by this water part, even at an irregular shore or a one-pixel rock.
    // Eight small bitmaps replace thousands of Canvas calls per animation tick.
    const gridWidth=Math.ceil(width/pixel),gridHeight=Math.ceil(height/pixel),mask=new Uint8Array(gridWidth*gridHeight);
    for(let gy=0;gy<gridHeight;gy++)for(let gx=0;gx<gridWidth;gx++){
      let inside=true;
      for(let y=gy*pixel;y<Math.min(height,(gy+1)*pixel)&&inside;y++)for(let x=gx*pixel;x<Math.min(width,(gx+1)*pixel);x++)if(labels[y*width+x]!==owner){inside=false;break;}
      if(inside)mask[gy*gridWidth+gx]=1;
    }
    const frames=samples.map(frame=>{
      const canvas=canvasFactory(gridWidth,gridHeight),ctx=canvas.getContext('2d'),image=ctx.createImageData(gridWidth,gridHeight),data=image.data;
      const blend=(at,r,g,b,a)=>{
        const previous=data[at+3]/255,total=a+previous*(1-a);
        if(!total)return;
        data[at]=(r*a+data[at]*previous*(1-a))/total;
        data[at+1]=(g*a+data[at+1]*previous*(1-a))/total;
        data[at+2]=(b*a+data[at+2]*previous*(1-a))/total;data[at+3]=total*255;
      };
      const raster=(rect,paint)=>{
        const [x,y,w,h]=rect;
        for(let gy=Math.max(0,Math.floor(y/pixel));gy<Math.min(gridHeight,Math.ceil((y+h)/pixel));gy++)
          for(let gx=Math.max(0,Math.floor(x/pixel));gx<Math.min(gridWidth,Math.ceil((x+w)/pixel));gx++)if(mask[gy*gridWidth+gx])paint(gx,gy,(gy*gridWidth+gx)*4);
      };
      for(const sample of frame){
        raster(sample.rect,(gx,gy,at)=>{
          // A faint, graded light line keeps every detail of the original
          // reflection fixed; no shifted or resampled source strip is drawn.
          blend(at,color[0],color[1],color[2],alpha*sample.opacity);
        });
      }
      ctx.putImageData(image,0,0);return canvas;
    });
    // No per-frame allocation, pixel reading, image decoding or randomness.
    return {style,pixel,frames,count:budget,interval:style==='river'?420:style==='sea'?580:quiet?1100:760};
  }
  // Assemble authored district art before partitioning/seasonal grading, so
  // the worker and main-thread compositor receive exactly the same pixels.
  // No edits ever extend beyond their explicit art-space polygon.
  function assembleSource(source,definition,editImages,canvasFactory=makeCanvas) {
    if(!definition.edits?.length)return source;
    const width=source.naturalWidth||source.width,height=source.naturalHeight||source.height;
    const canvas=canvasFactory(width,height),ctx=canvas.getContext('2d');
    ctx.imageSmoothingEnabled=false;ctx.drawImage(source,0,0,width,height);
    const sx=width/definition.units[0],sy=height/definition.units[1];
    definition.edits.forEach((edit,index)=>{
      const image=editImages[index];if(!image)throw Error('Missing district art: '+edit.id);
      ctx.save();ctx.beginPath();
      edit.clip.forEach(([x,y],i)=>i?ctx.lineTo(x*sx,y*sy):ctx.moveTo(x*sx,y*sy));ctx.closePath();ctx.clip();
      const [x,y,w,h]=edit.to;ctx.drawImage(image,x*sx,y*sy,w*sx,h*sy);ctx.restore();
    });
    return canvas;
  }
  // One luma pass when a painting loads. Keep the paper grain and fine colour
  // variation, and cap overshoot at a hard edge such as a railing or shoreline.
  function clarify({data,width:w,height:h},strength=.52){
    const luma=new Uint8Array(w*h);
    for(let i=0,k=0;i<luma.length;i++,k+=4)
      luma[i]=(data[k]*3+data[k+1]*4+data[k+2])>>3;
    for(let y=2;y<h-2;y++)for(let i=y*w+2,end=i+w-4;i<end;i++){
      const around=(luma[i-2]+luma[i+2]+luma[i-2*w]+luma[i+2*w]+
        luma[i-w-1]+luma[i-w+1]+luma[i+w-1]+luma[i+w+1])*.125;
      const d=luma[i]-around;
      if(Math.abs(d)<3)continue;
      const delta=Math.max(-18,Math.min(18,d*strength));
      const k=i*4;
      data[k]+=delta;data[k+1]+=delta;data[k+2]+=delta;
    }
  }
  // Ink the static field art once at native resolution. Use the steeper
  // neighbour pair across an edge instead of outlining every grain of grass.
  // The original palette and the masks used for collision and water stay intact.
  function fieldPixels({data,width:w,height:h},amount=.78){
    const luma=new Uint8Array(w*h);
    for(let i=0,k=0;i<luma.length;i++,k+=4)
      luma[i]=(data[k]*3+data[k+1]*4+data[k+2])>>3;
    for(let y=2;y<h-2;y++)for(let i=y*w+2,end=i+w-4;i<end;i++){
      const l=luma[i],dx=luma[i+1]-luma[i-1],dy=luma[i+w]-luma[i-w];
      const step=Math.abs(dx)>Math.abs(dy)?1:w;
      const a=luma[i-step],b=luma[i+step],edge=Math.abs(dx)+Math.abs(dy);
      const fine=l-(luma[i-w]+luma[i+w]+luma[i-1]+luma[i+1])*.25;
      const wide=l-(luma[i-2]+luma[i+2]+luma[i-2*w]+luma[i+2*w])*.25;
      const anchor=Math.abs(l-a)<Math.abs(l-b)?a:b;
      const ink=edge>36?(anchor-l)*.42:0;
      const v=l+clamp((ink+fine*.62+wide*.56)*amount,-24,23);
      const delta=(edge>14?Math.round(v/6)*6:v)-l;
      const k=i*4;data[k]+=delta;data[k+1]+=delta;data[k+2]+=delta;
    }
  }
  function finishField(ctx,canvas,amount){
    if(!canvas.width||!canvas.height)return;
    try{
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
      fieldPixels(pixels,amount);ctx.putImageData(pixels,0,0);
    }catch(error){if(error.name!=='SecurityError')throw error}
  }
  function prepare(source,underlay,definition,env={season:'spring',period:'day'},canvasFactory=makeCanvas) {
    const sourceWidth=source.naturalWidth||source.width,sourceHeight=source.naturalHeight||source.height;
    const rect=definition.sourceRect;
    // Round shared boundaries once, including odd-sized atlas masters.
    const left=rect?Math.round(rect[0]*sourceWidth):0,top=rect?Math.round(rect[1]*sourceHeight):0;
    const crop=rect?[left,top,Math.round((rect[0]+rect[2])*sourceWidth)-left,Math.round((rect[1]+rect[3])*sourceHeight)-top]:null;
    const width=crop?crop[2]:sourceWidth,height=crop?crop[3]:sourceHeight;
    const scratch=canvasFactory(width,height),context=scratch.getContext('2d',{willReadFrequently:true});
    if(crop)context.drawImage(source,...crop,0,0,width,height);else context.drawImage(source,0,0,width,height);
    const pixels=context.getImageData(0,0,width,height),labels=partition(pixels,definition);
    if(definition.id==='world')fieldPixels(pixels,.94);
    else if(definition.id?.startsWith('home-'))fieldPixels(pixels,.66);
    if(definition.id?.startsWith('surface-') && width<1200)clarify(pixels,width<800?.69:.33);
    // The same painted pixel receives the same seasonal grade across prop/terrain masks.
    const gradeRegions=definition.coherentGrade?partition(pixels,{...definition,parts:definition.parts.filter(p=>p.kind==='water').map(p=>({...p,filter:null})).concat((definition.waterColorMasks||[]).map(polygon=>({polygons:[polygon]})))}):null;
    const descriptors=[{id:'ground',kind:'ground'},...definition.parts];
    const bounds=descriptors.map(()=>({left:width,top:height,right:0,bottom:0}));
    for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
      const b=bounds[labels[y*width+x]];
      if(x<b.left)b.left=x;if(x>=b.right)b.right=x+1;if(y<b.top)b.top=y;if(y>=b.bottom)b.bottom=y+1;
    }
    const parts=descriptors.map((descriptor,i)=>{
      const b=bounds[i];
      if(b.right<=b.left||b.bottom<=b.top) return null;
      const canvas=canvasFactory(b.right-b.left,b.bottom-b.top),ctx=canvas.getContext('2d');
      const offset=descriptor.offset?.map((v,axis)=>v*(axis?height:width)/definition.units[axis]);
      return {...descriptor,offset,...b,canvas,ctx,image:ctx.createImageData(canvas.width,canvas.height),samples:[],rainSamples:[]};
    });
    for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
      const n=y*width+x,part=parts[labels[n]],offset=n*4;
      const color=grade(pixels.data[offset],pixels.data[offset+1],pixels.data[offset+2],gradeRegions?(gradeRegions[n]?'water':'ground'):part.kind,env,definition);
      const target=((y-part.top)*part.canvas.width+x-part.left)*4;
      part.image.data[target]=color[0];part.image.data[target+1]=color[1];part.image.data[target+2]=color[2];part.image.data[target+3]=pixels.data[offset+3];
      // Stable sparse samples lie wholly inside the water mask. No sparkle can
      // cross a shoreline, pier, furniture or fish-tank border.
      if(part.effect&&x%29===0&&y%19===0&&x+9<width) {
        let inside=true;for(let offset=1;offset<=9;offset++)if(labels[n+offset]!==labels[n]){inside=false;break;}
        if(inside)part.samples.push({x,y,color:`rgb(${Math.min(255,color[0]+42)|0},${Math.min(255,color[1]+48)|0},${Math.min(255,color[2]+51)|0})`});
      }
      if(env.weather==='rain'&&!definition.indoor&&!definition.underwater&&part.kind==='water'&&x%41===0&&y%31===0&&x+13<width&&y>3&&y+3<height) {
        let inside=true;
        for(let dy=-3;dy<=3&&inside;dy++)for(let dx=0;dx<=13;dx++)
          if(labels[n+dy*width+dx]!==labels[n]){inside=false;break;}
        if(inside)part.rainSamples.push({x:x+6,y});
      }
    }
    for(let i=0;i<parts.length;i++) {
      const part=parts[i];if(!part)continue;
      if(part.surfaceMotion)part.waves=prepareWaves(part,i,labels,width,height,env,definition,canvasFactory);
      part.ctx.putImageData(part.image,0,0);delete part.image;delete part.ctx;
    }
    let base=null;
    if(underlay) {
      base=canvasFactory(width,height);const ctx=base.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(underlay,0,0,width,height);const image=ctx.getImageData(0,0,width,height);
      for(let n=0;n<image.data.length;n+=4) {
        const color=grade(image.data[n],image.data[n+1],image.data[n+2],gradeRegions&&gradeRegions[n/4]?'water':'ground',env,definition);
        image.data[n]=color[0];image.data[n+1]=color[1];image.data[n+2]=color[2];
      }
      ctx.putImageData(image,0,0);
    }
    const patches=(definition.patches||[]).map(p=>{
      const canvas=canvasFactory(p.to[2],p.to[3]),ctx=canvas.getContext('2d');
      for(let y=0;y<canvas.height;y+=p.sample[3])for(let x=0;x<canvas.width;x+=p.sample[2]) {
        const w=Math.min(p.sample[2],canvas.width-x),h=Math.min(p.sample[3],canvas.height-y);
        ctx.drawImage(scratch,p.sample[0],p.sample[1],w,h,x,y,w,h);
      }
      const image=ctx.getImageData(0,0,canvas.width,canvas.height);
      for(let n=0;n<image.data.length;n+=4){const rgb=grade(...image.data.subarray(n,n+3),'props',env,definition);image.data.set(rgb,n);}
      ctx.putImageData(image,0,0);return {...p,canvas};
    });
    return {width,height,definition,env,parts:parts.filter(Boolean),underlay:base,patches,labels};
  }
  function drawPart(ctx,part,options={}) {
    const transform=options.transforms?.[part.id]||{},parent=options.transforms?.[part.parent]||{};
    if(transform.hidden||parent.hidden)return;
    const dx=(transform.x||0)+(parent.x||0)+(part.offset?.[0]||0),dy=(transform.y||0)+(parent.y||0)+(part.offset?.[1]||0);
    const time=options.motionTime||0;
    ctx.save();
    if(part.motion==='sway'&&time) {
      // Bend only the crown, keeping the foot/trunk planted. Less than one
      // native pixel at the crown; no rigid bobbing of the whole tree.
      const bend=Math.sin(time/1900+part.left*.013)*.85;
      const h=part.canvas.height;
      for(let y=0;y<h;y+=4) {
        const strip=Math.min(4,h-y),offset=Math.round(bend*(1-y/h)**2);
        ctx.drawImage(part.canvas,0,y,part.canvas.width,strip,part.left+dx+offset,part.top+dy+y,part.canvas.width,strip);
      }
    } else if(part.flipX) {
      ctx.translate(part.left+dx+part.canvas.width,part.top+dy);ctx.scale(-1,1);
      ctx.drawImage(transform.image||part.canvas,0,0,part.canvas.width,part.canvas.height);
    } else ctx.drawImage(transform.image||part.canvas,part.left+dx,part.top+dy,part.canvas.width,part.canvas.height);
    ctx.restore();
  }
  function compose(canvas,scene,options={}) {
    const ctx=canvas.getContext('2d');ctx.save();ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingEnabled=false;ctx.scale(canvas.width/scene.width,canvas.height/scene.height);
    if(scene.underlay) ctx.drawImage(scene.underlay,0,0);
    for(const part of scene.parts) {
      if(options.excludeForeground&&part.kind==='foreground')continue;
      if(options.staticOnly&&part.motion)continue;
      drawPart(ctx,part,options);
    }
    if(options.patches!==false) for(const patch of scene.patches)ctx.drawImage(patch.canvas,patch.to[0],patch.to[1]);
    ctx.restore();
    return canvas;
  }
  function foreground(canvas,scene,options={}) {
    const ctx=canvas.getContext('2d');ctx.save();ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingEnabled=false;ctx.scale(canvas.width/scene.width,canvas.height/scene.height);
    for(const part of scene.parts)if(part.kind==='foreground')drawPart(ctx,part,options);
    ctx.restore();return canvas;
  }
  // A short, flattened pixel ring replaces the generic rain specks only at
  // Starfall Lake. Existing sample masks, worker and 12 Hz clock are shared.
  function lakeRainRing(ctx,point,time,index,focus) {
    const life=(time+(index*689)%3701)%(1290+index%5*137);
    if(life>=730)return;
    const phase=life/730, radius=2+Math.floor(phase*5), rise=1+Math.floor(phase*3);
    // The sample owns x±6 / y±3 in the existing water partition.
    if(focus&&Math.abs(point.x-focus.x)<=focus.rx+radius&&Math.abs(point.y-focus.y)<=focus.ry+rise)return;
    ctx.globalAlpha=Math.min(1,phase*9)*(1-phase)*.44;
    ctx.fillStyle='#bcd9df';
    const {x,y}=point, inner=radius-1;
    ctx.fillRect(x-inner+1,y-rise,inner*2-1,1);
    ctx.fillRect(x-inner+1,y+rise,inner*2-1,1);
    ctx.fillRect(x-radius,y-1,1,3);
    ctx.fillRect(x+radius,y-1,1,3);
    if(rise>1){
      ctx.fillRect(x-inner,y-rise+1,1,1);
      ctx.fillRect(x+inner,y-rise+1,1,1);
      ctx.fillRect(x-inner,y+rise-1,1,1);
      ctx.fillRect(x+inner,y+rise-1,1,1);
    }
  }
  function lakeRainFocus(width,height,viewWidth,viewHeight,xPercent,yPercent) {
    if(![width,height,viewWidth,viewHeight,xPercent,yPercent].every(Number.isFinite)
      ||Math.min(width,height,viewWidth,viewHeight)<=0)return null;
    const scale=Math.max(viewWidth/width,viewHeight/height);
    // The lake's existing object-fit:cover uses center bottom.
    return {x:(viewWidth*xPercent/100+(width*scale-viewWidth)/2)/scale,
      y:(viewHeight*yPercent/100+height*scale-viewHeight)/scale,rx:28/scale,ry:23/scale};
  }
  function motion(canvas,scene,time=0,options={}) {
    if(options.reducedMotion)time=0;
    const ctx=canvas.getContext('2d');ctx.save();ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingEnabled=false;ctx.scale(canvas.width/scene.width,canvas.height/scene.height);
    for(const part of scene.parts)if(part.motion)drawPart(ctx,part,{...options,motionTime:time});
    if(time&&!options.reducedMotion)for(const part of scene.parts)if(part.waves) {
      const wave=part.waves,position=time/wave.interval,frame=Math.floor(position)%8,mix=position-Math.floor(position);
      // Premultiplied additive blending gives a true linear crossfade, including
      // the last/first phase. The 12 fps clock no longer swaps entire strips.
      ctx.save();ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=1-mix;
      ctx.drawImage(wave.frames[frame],0,0,wave.frames[frame].width*wave.pixel,wave.frames[frame].height*wave.pixel);
      ctx.globalAlpha=mix;
      const next=wave.frames[(frame+1)%8];
      ctx.drawImage(next,0,0,next.width*wave.pixel,next.height*wave.pixel);
      ctx.restore();
      if(canvas.dataset){canvas.dataset.waterFrame=String(frame);canvas.dataset.waterStyle=wave.style;canvas.dataset.waterSamples=String(wave.count);}
    }
    if(time&&!options.reducedMotion) for(const part of scene.parts) if(part.effect&&part.effect!=='surface-wave') {
      for(let i=0;i<part.samples.length;i++) {
        const sample=part.samples[i],phase=time/1400+i*2.399;
        const dry=scene.definition.indoor||scene.definition.underwater;
        const sky=dry?1:scene.env.weather==='rain'?.3:scene.env.weather==='cloudy'?.6:1;
        const alpha=Math.max(0,Math.sin(phase))*(part.effect==='shafts'?.045:.18)*sky;
        if(alpha<.025)continue;
        ctx.globalAlpha=alpha;ctx.fillStyle=sample.color;
        ctx.fillRect(sample.x+Math.round(Math.sin(phase*.43)*2)+2,sample.y,part.effect==='shafts'?2:5,1);
      }
    }
    if(time&&!options.reducedMotion&&scene.env.weather==='rain'&&!scene.definition.indoor&&!scene.definition.underwater) {
      ctx.globalAlpha=1;ctx.strokeStyle='rgba(199,222,231,.27)';ctx.lineWidth=1.1;
      ctx.beginPath();
      const count=Math.max(32,Math.min(115,Math.round(scene.width*scene.height/16000)));
      for(let i=0;i<count;i++) {
        const y=(i*139.37+time*.38)%(scene.height+20)-20;
        const x=(i*277.79-y*.15+scene.width)%scene.width;
        const length=8+i%7;
        ctx.moveTo(x,y);ctx.lineTo(x-length*.15,y+length);
      }
      ctx.stroke();
      ctx.strokeStyle='rgba(192,223,231,.42)';ctx.lineWidth=.9;
      for(const part of scene.parts) {
        const points=part.rainSamples||[],stride=Math.max(1,Math.ceil(points.length/70));
        for(let i=0;i<points.length;i+=stride) {
          if(scene.definition.id==='surface-lake'){
            lakeRainRing(ctx,points[i],time,i+part.left*83+part.top*97,options.rainFocus);
            continue;
          }
          const phase=(time/1050+i*.618)%1;
          if(phase>.7)continue;
          const point=points[i];ctx.globalAlpha=(1-phase/.7)*.7;
          if(part.waves){
            const radius=2+Math.floor(phase*5),high=1+Math.floor(phase*2);
            ctx.fillStyle='rgba(192,223,231,.42)';
            ctx.fillRect(point.x-radius+1,point.y-high,radius*2-2,1);
            ctx.fillRect(point.x-radius+1,point.y+high,radius*2-2,1);
            ctx.fillRect(point.x-radius,point.y,1,1);ctx.fillRect(point.x+radius-1,point.y,1,1);
          }else{ctx.beginPath();ctx.ellipse(point.x,point.y,1.5+phase*6,.4+phase*2.4,0,0,Math.PI*2);ctx.stroke();}
        }
      }
    }
    ctx.restore();return canvas;
  }

  // Browser adapter. Each requested scene owns a generation token, so an old
  // image decode cannot repaint a new room/depth/time or an already left scene.
  function createController({loadImage,canvasFactory=makeCanvas,buildScene=prepare,requestFrame,cancelFrame,
    now=()=>performance.now(),visible=canvas=>canvas.isConnected&&!!canvas.getClientRects().length,
    animationVisible=()=>true,isHidden=()=>document.hidden,reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,
    createMotionCanvas,createForegroundCanvas=()=>null,rainFocus=()=>null,onError=()=>{}}) {
    const sessions=new Map(),images=new Map(),prepared=new Map();
    let frame=null,lastPaint=0,disposed=false;
    const trim=(cache,max)=>{while(cache.size>max)cache.delete(cache.keys().next().value);};
    const image=url=>{
      if(images.has(url)){const value=images.get(url);images.delete(url);images.set(url,value);return value;}
      const promise=Promise.resolve().then(()=>loadImage(url)).catch(error=>{images.delete(url);throw error;});
      images.set(url,promise);trim(images,6);return promise;
    };
    const active=()=>[...sessions.values()].filter(s=>s.scene&&visible(s.canvas)&&animationVisible(s.canvas));
    function stop() {if(frame!==null)cancelFrame(frame);frame=null;}
    function wake() {
      if(disposed||isHidden()||frame!==null||reducedMotion()||!active().some(s=>s.scene.parts.some(p=>p.motion||p.effect)))return;
      frame=requestFrame(tick);
    }
    function tick() {
      frame=null;if(disposed||isHidden())return;
      const time=now(),live=active();
      if(time-lastPaint>=1000/12) {
        for(const s of live){
          const focus=s.id==='surface-lake'&&s.env.weather==='rain'?rainFocus(s.canvas,s.scene):null;
          motion(s.overlay,s.scene,time,{reducedMotion:reducedMotion(),rainFocus:focus});
        }
        lastPaint=time;
      }
      if(live.length)wake();
    }
    async function paint(canvas,id,env) {
      if(disposed)return false;
      const definition=Data.get(id,env),key=`${id}:${env.season}:${env.period}:${env.weather||'sunny'}:${definition.source}`;
      let session=sessions.get(canvas);
      if(session?.key===key) {wake();return session.promise;}
      if(!session) {
        const overlay=createMotionCanvas(canvas),front=createForegroundCanvas(canvas);session={canvas,overlay,front,token:0};sessions.set(canvas,session);
      }
      const token=++session.token;session.key=key;
      session.id=id;session.env=env;
      // Remove the former scene immediately, retaining only its high-detail
      // static frame during loading. It cannot animate over the arriving room.
      session.scene=null;
      session.overlay.getContext('2d').clearRect(0,0,session.overlay.width,session.overlay.height);
      if(session.front)session.front.getContext('2d').clearRect(0,0,session.front.width,session.front.height);
      if(canvas.style) {
        canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
        canvas.style.backgroundImage=`url("${definition.source}")`;
        if(definition.sourceRect && definition.sourceRect[2]<1){
          canvas.style.backgroundSize='200% 200%';
          canvas.style.backgroundPosition=definition.sourceRect[0]*200+'% '+definition.sourceRect[1]*200+'%';
        }
        if(!definition.sourceRect||definition.sourceRect[2]===1)canvas.style.backgroundSize=definition.indoor&&!id.includes('home')?'contain':id.startsWith('surface-')||id.startsWith('underwater-')?'cover':'100% 100%';
        // The temporary water layer copies this crop while the bitmap loads.
        // Track the live shoreline projection on rotations and resizes, too.
        if(!definition.sourceRect||definition.sourceRect[2]===1) {
          canvas.style.backgroundPosition=definition.castGround?.panorama
            ? 'center var(--cast-align, 100%)' : definition.objectPosition||'center';
        }
        canvas.style.backgroundRepeat='no-repeat';
      }
      session.promise=(async()=>{
        try {
          let pending=prepared.get(key);
          if(!pending) {
            pending=Promise.all([image(definition.source),definition.underlay?image(definition.underlay):null,
              ...((definition.edits||[]).map(edit=>image(edit.source)))])
              .then(([source,underlay,...edits])=>buildScene(assembleSource(source,definition,edits,canvasFactory),underlay,definition,env,canvasFactory));
            prepared.set(key,pending);trim(prepared,3);
            pending.catch(()=>prepared.delete(key));
          }
          const scene=await pending;
          if(disposed||token!==session.token)return false;
          canvas.width=session.overlay.width=scene.width;canvas.height=session.overlay.height=scene.height;
          compose(canvas,scene,{staticOnly:true,excludeForeground:!!session.front});motion(session.overlay,scene,0);
          if(session.front){session.front.width=scene.width;session.front.height=scene.height;foreground(session.front,scene);}
          if(canvas.style)canvas.style.backgroundImage='none';
          session.scene=scene;session.overlay.dataset.scene=id;
          // Inactive canvases keep their displayed bitmap; discard their layer
          // buffers. A later visit reloads through the bounded three-scene cache.
          for(const other of sessions.values())if(other!==session&&!visible(other.canvas)) {
            other.scene=null;other.key=null;other.token++;
          }
          wake();return true;
        }catch(error){
          if(token===session.token){session.key=null;onError(error,id);}
          return false;
        }
      })();
      return session.promise;
    }
    function dispose(){disposed=true;stop();for(const s of sessions.values()){s.token++;s.overlay.remove?.();s.front?.remove?.();}sessions.clear();prepared.clear();images.clear();}
    function refresh(canvas) {
      const session=sessions.get(canvas);
      if(session&&!session.key)return paint(canvas,session.id,session.env);
      wake();return Promise.resolve(true);
    }
    function syncMotion(){
      if(reducedMotion()){stop();for(const s of sessions.values())if(s.scene)motion(s.overlay,s.scene,0,{reducedMotion:true});}
      else wake();
    }
    function syncVisibility(){stop();wake();}
    return {paint,refresh,wake,stop,dispose,syncMotion,syncVisibility,stats:()=>({sessions:sessions.size,images:images.size,prepared:prepared.size,frame})};
  }
  // Layout visibility also controls cache lifetime. A covered scene must keep
  // its prepared layers so returning to it can resume without decoding again.
  function animationVisible(canvas) {
    const doc=canvas.ownerDocument;
    if(!doc)return true;
    if(canvas.id==='worldPixels'&&(doc.querySelector('#playerHomeArea.active')||doc.querySelector('#fishScene.active')))return false;
    // Gauge/lure travel samples these opacity:0 layers into another canvas.
    // Only nushi-water replaces them with an independent painted background.
    if(canvas.id==='underwaterPixels'&&doc.querySelector('#fishScene.nushi-water'))return false;
    return true;
  }
  let browserController;
  function browserBuilder() {
    let worker=null,sequence=0,disabled=false;
    const jobs=new Map();
    function disable(error) {
      disabled=true;worker?.terminate();worker=null;
      for(const job of jobs.values())job.reject(error);jobs.clear();
    }
    return async (source,underlay,definition,env,canvasFactory)=>{
      if(!disabled&&typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&typeof createImageBitmap==='function'&&OffscreenCanvas.prototype.transferToImageBitmap) {
        let sourceCopy,underlayCopy;
        try {
          if(!worker) {
            worker=new Worker('scenery-worker-252-143.js?v=252-143');
            worker.onmessage=event=>{const job=jobs.get(event.data.id);if(!job)return;jobs.delete(event.data.id);event.data.error?job.reject(new Error(event.data.error)):job.resolve(event.data.scene);};
            worker.onerror=()=>disable(new Error('Scenery worker unavailable'));
          }
          sourceCopy=await createImageBitmap(source);
          if(underlay)underlayCopy=await createImageBitmap(underlay);
          const id=++sequence;
          const result=await new Promise((resolve,reject)=>{
            jobs.set(id,{resolve,reject});
            try{worker.postMessage({id,source:sourceCopy,underlay:underlayCopy,definition,env},underlayCopy?[sourceCopy,underlayCopy]:[sourceCopy]);}
            catch(error){jobs.delete(id);reject(error);}
          });
          return result;
        }catch(error){sourceCopy?.close();underlayCopy?.close();disable(error);}
      }
      // Older browsers render the same native pixels after yielding to input.
      await new Promise(resolve=>setTimeout(resolve,0));
      return prepare(source,underlay,definition,env,canvasFactory);
    };
  }
  function browser() {
    if(browserController)return browserController;
    browserController=createController({
      buildScene:browserBuilder(),animationVisible,
      rainFocus:(canvas,scene)=>{
        const surface=canvas.parentElement;
        if(!surface || surface.id!=='castSurface')return null;
        const x=parseFloat(surface.style.getPropertyValue('--cast-target-x'));
        const y=parseFloat(surface.style.getPropertyValue('--cast-target-y'));
        return lakeRainFocus(scene.width,scene.height,canvas.clientWidth,canvas.clientHeight,x,y);
      },
      loadImage:url=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Scenery could not load: '+url));img.src=url;}),
      requestFrame:callback=>requestAnimationFrame(callback),cancelFrame:id=>cancelAnimationFrame(id),
      createMotionCanvas:canvas=>{
        const overlay=document.createElement('canvas');overlay.className=canvas.className+' scenery-motion';
        overlay.setAttribute('aria-hidden','true');overlay.dataset.for=canvas.id;canvas.after(overlay);return overlay;
      },
      createForegroundCanvas:canvas=>{
        const front=document.createElement('canvas');front.className=canvas.className+' scenery-foreground';
        front.setAttribute('aria-hidden','true');front.dataset.for=canvas.id;canvas.after(front);return front;
      },
      onError:(error,id)=>console.warn('Detailed scenery',id,error.message),
    });
    document.addEventListener('visibilitychange',()=>document.hidden?browserController.stop():browserController.wake());
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>browserController.syncMotion());
    addEventListener('pagehide',()=>browserController.stop());addEventListener('pageshow',()=>browserController.wake());
    return browserController;
  }
  return {clarify,fieldPixels,finishField,partition,assembleSource,prepare,compose,motion,lakeRainFocus,foreground,createController,animationVisible,syncVisibility:()=>browserController?.syncVisibility(),paint:(canvas,id,env)=>browser().paint(canvas,id,env),refresh:canvas=>browser().refresh(canvas),assets:Data.assets};
});
