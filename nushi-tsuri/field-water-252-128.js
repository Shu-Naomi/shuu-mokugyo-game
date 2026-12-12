// Living field water. The map, player, boat, fishing RNG and collision layers are
// read-only here. The water layer follows the camera as a child of the map.
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShuFieldWater = api;
})(typeof globalThis === 'object' ? globalThis : this, function() {
  'use strict';
  const scale = 4, W = 240 * scale, H = 135 * scale;
  const land = 1, lake = 2, river = 3, sea = 4;
  const clamp = (x,lo,hi) => Math.max(lo,Math.min(x,hi));
  // Independent phase and lifespan for each patch of water. No stored particles
  // or random-number calls, and no jump between patches when the camera moves.
  function hash(x,y) {
    let h = Math.imul(x,1597334677) ^ Math.imul(y,3812015801);
    h = Math.imul(h ^ (h >>> 16),2246822507);
    return (h ^ (h >>> 13)) >>> 0;
  }
  function surface(source, water, region, env) {
    // Lazy, one byte per dot. Consult the actual water boundaries, including
    // bridge exceptions, only where there is a glint. The colour check also
    // excludes branches, lotus leaves, rails and rocks painted over water.
    const mask = new Uint8Array(W*H);
    // In open water most animated dots are neighbours. Share the interior
    // classification of a six-dot cell only when its entire halo agrees.
    // At banks, rocks and piers always test the individual dot instead.
    const cell=6, cols=W/cell, rows=H/cell;
    const centers=new Uint8Array(cols*rows), interior=new Uint8Array(cols*rows);
    let probes=Infinity;
    function typeAt(x,y) {
      probes--;
      const type=water(x/scale,y/scale);
      return type==='river' ? river : type==='lake' ? lake : type==='sea' ? sea : land;
    }
    function innerWater(x,y) {
      const gx=Math.floor(x/cell),gy=Math.floor(y/cell),i=gy*cols+gx;
      if(interior[i]) return interior[i];
      if(gx<=0 || gy<=0 || gx>=cols-1 || gy>=rows-1) return land;
      let kind=0;
      for(let j=gy-1;j<=gy+1;j++) for(let k=gx-1;k<=gx+1;k++) {
        const p=j*cols+k;
        const v=centers[p] || (centers[p]=typeAt((k+.5)*cell,(j+.5)*cell));
        if(v===land || (kind && kind!==v)) return interior[i]=land;
        kind=v;
      }
      return interior[i]=kind;
    }
    const cave = region === 'cave';
    const night = !cave && env.period === 'night';
    const rain = !cave && env.weather === 'rain';
    const light = cave ? [105,215,255] : night ? [124,196,240]
      : env.period === 'evening' ? [255,215,143] : [211,253,248];
    const gain = cave ? .58 : night ? .54 : rain ? .74 : env.weather === 'cloudy' ? .84 : 1;
    function wet(x,y) {
      if (x<0 || y<0 || x>=W || y>=H) return land;
      const i=y*W+x;
      if (mask[i]) return mask[i];
      const k=i*4, r=source[k], g=source[k+1], b=source[k+2];
      // The wetland creek has a translucent golden sand bed.
      const sand = region==='wetland' && g>r*.9 && b>r*.51 && b>50;
      if (!source[k+3] || (!sand && !(g>r+3 && b>r+3 && b>g*.58))) return mask[i]=land;
      // A cold visit at sea would otherwise probe thousands of polygons in
      // one frame. Leave unclassified dots transparent and retry next tick.
      if(probes<10) return land;
      const kind=innerWater(x,y);
      return mask[i]=kind===land ? typeAt(x+.5,y+.5) : kind;
    }
    const wake=[];
    let boat=null;
    function paint(output,time,bounds,state,level,budget=Infinity) {
      probes=budget;
      const {left,top,right,bottom}=bounds;
      const low=level===1;
      const strength=gain*(low ? .56 : 1);
      const t=time;
      function dot(x,y,alpha,color=light) {
        if (x<left || x>=right || y<top || y>=bottom || alpha<3 || wet(x,y)===land) return;
        const k=4*(y*W+x);
        if (output[k+3]>alpha) return;
        output[k]=color[0]; output[k+1]=color[1]; output[k+2]=color[2]; output[k+3]=alpha;
      }
      // Offset a thin band of the *original* reflection under the lit crest.
      // Sampling and destination must be in the same type of water.
      function refract(x,y,alpha) {
        if (x<left || x>=right || y<top || y>=bottom || alpha<4) return;
        const kind=wet(x,y);
        if (kind===land || wet(x,y-2)!==kind) return;
        const k=4*(y*W+x), src=k-W*8;
        if (output[k+3]>alpha) return;
        output[k]=source[src]*.68;output[k+1]=source[src+1]*.79;
        output[k+2]=source[src+2]*.86;output[k+3]=alpha;
      }
      function ring(cx,cy,age,radius,alpha) {
        const radiusX=Math.max(1,Math.round(radius*Math.sqrt(age)));
        const radiusY=radiusX*.35;
        const fade=alpha*(1-age)**1.65;
        if (age<.13) dot(cx,cy-1,1.45*fade);
        for(let x=-radiusX;x<=radiusX;x++) {
          const h=Math.round(radiusY*Math.sqrt(1-(x/radiusX)**2));
          dot(cx+x,cy-h,fade*.65);
          dot(cx+x,cy+h,fade);
          if (!low && h>1) refract(cx+x,cy+h+1,fade*.84);
        }
      }
      // A long wind front crosses many short ripples. River foam moves with
      // the channel, lake facets rock in place and coastal waves roll ashore.
      for(let row=Math.floor((top-24)/10);row*10<bottom+24;row++) {
        const wind=Math.sin(row*.64-t*2.3);
        for(let col=Math.floor((left-24)/16);col*16<right+24;col++) {
          const seed=hash(col,row);
          if (low && (seed&1)) continue;
          const cx=col*16+(seed>>>4&15), cy=row*10+(seed>>>8)%10;
          const kind=wet(cx,cy);
          if (kind===land) continue;
          const fast=kind===river, swell=kind===sea;
          const speed=fast ? .72 : swell ? .45 : cave ? .22 : .34;
          const age=(t*speed*(.8+(seed>>>24)/640)+(seed&1023)/1024)%1;
          const envelope=Math.sin(age*Math.PI)**2;
          if (envelope<.05) continue;
          const phase=wind+.82*Math.sin(t*1.95+cy*.14+cx*.036);
          const drift=age-.5;
          let dx=phase*1.7,dy=phase*.6;
          if(fast) {
            const mill=region==='ruralCanals';
            dx+=drift*(mill?30:Math.sin(cy*.047)*10);
            dy+=drift*(mill?11:region==='stream'?36:22);
          } else if(swell) {
            dx+=drift*9;
            dy+=drift*(region==='village'?-13:13);
          }
          const x=Math.round(cx+dx), y=Math.round(cy+dy);
          const width=Math.round((1+(seed>>>19&3)+(swell?3:0))*(.45+.66*envelope));
          const shine=strength*envelope*(fast?157:swell?106:98)*(.78+phase*.19);
          const bend=seed&2?1:-1;
          for(let k=-width;k<=width;k++) {
            const arc=Math.abs(k)===width && width>=4?bend:0;
            const facet=1-Math.abs(k)/(width+1);
            const power=shine*(.42+.58*facet);
            dot(x+k,y+arc,power);
            if(!low) refract(x+k,y+arc+1,power*1.32);
          }
          if((seed&12)===4) {
            dot(x+width+2,y+1,shine*.85);
            dot(x+1,y-1,shine*.63);
          }
          if(fast) {
            dot(x-1,y-3,shine*.9);
            dot(x+1,y-4,shine*.55);
          }
        }
      }
      // Rain impacts, occasional spring-fed drips and quiet surface rises.
      // Re-seed each impact only once the previous ring has faded completely.
      const pitch=rain?32:cave?71:93;
      for(let j=Math.floor((top-16)/pitch);j*pitch<bottom+16;j++)
        for(let i=Math.floor((left-16)/pitch);i*pitch<right+16;i++) {
          const seed=hash(i+73,j+75);
          const clock=t*(rain ? .73 : cave ? .28 : .16)+(seed&1023)/1024;
          const age=(clock%1)*(rain?1.27:cave?1.94:3.35);
          if(age>=1) continue;
          const impact=hash(seed,Math.floor(clock));
          const x=i*pitch+impact%pitch, y=j*pitch+(impact>>>16)%pitch;
          const kind=wet(x,y);
          if(kind===land || (!rain && kind!==lake)) continue;
          ring(x,y,age,rain?8:14,strength*(rain?144:115));
          if(!low && age>.22 && !rain) ring(x,y,age-.22,9,strength*54);
        }
      if(!state.boatActive || region!=='coast' || low) {
        boat=null;wake.length=0;
      } else {
        const x=state.x*scale,y=state.y*scale;
        if (boat) {
          const dx=x-boat.x,dy=y-boat.y,d=Math.hypot(dx,dy);
          if(d>0 && d<=34) wake.push({x:boat.x,y:boat.y,vx:dx/d,vy:dy/d,time});
          if(d>34) wake.length=0;
        }
        boat={x,y};
        while(wake.length && time-wake[0].time>1.65) wake.shift();
        for(const w of wake) {
          const age=(time-w.time)/1.65;
          for(const side of [-1,1]) for(let i=0;i<=13;i++) {
            const span=(6+age*10+i*.5)*side;
            const x=Math.round(w.x-w.vx*i-w.vy*span),y=Math.round(w.y-w.vy*i+w.vx*span);
            dot(x,y,175*strength*(1-age)*(1-i/15));
          }
        }
      }
    }
    return {paint};
  }

  function create({map,state,environment,water,level,visible}) {
    const doc=map.ownerDocument;
    const reduced=doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)');
    let canvas,ctx,frame,scene,key='',region='',last=-Infinity,retry=0;
    let shown=false;
    function hide() {
      if(shown) canvas.style.setProperty('display','none','important');
      shown=false;
    }
    function sync() {
      const next=state().mapRegion;
      if(next!==region) {
        region=next; scene=null; key=''; retry=0;
        hide();
      }
    }
    function capture(env) {
      const id=region==='village'?'worldPixels':region==='offshore'?'offshorePixels':
        region==='coast'?'coastPixels':'mountainPixels';
      const src=doc.getElementById(id);
      if(!src?.width || !src.height) return null;
      const sample=doc.createElement('canvas');
      sample.width=W;sample.height=H;
      const g=sample.getContext('2d',{willReadFrequently:true});
      if(!g?.getImageData) return null;
      g.drawImage(src,0,0,W,H);
      const data=g.getImageData(0,0,W,H).data;
      // Cold image loads temporarily paint a solid placeholder behind bridges.
      // Don't keep it as a reflection source.
      let varied=0;
      for(let k=0;k<data.length;k+=4*1031)
        if(data[k+3] && Math.abs(data[k+1]-data[1])>6) varied++;
      if(varied<20) return null;
      return surface(data,water,region,env);
    }
    function render(now=performance.now()) {
      sync();
      const amount=level();
      if(!amount || reduced?.matches || doc.hidden || !visible()) {
        hide();
        return;
      }
      if(now-last<(amount===1?145:64) || now<retry) return;
      last=now;
      const env=environment();
      if (!scene || key!==env.key) {
        hide();
        try { scene=capture(env); }
        catch { scene=null; } // Unreadable/tainted map: keep the authored art.
        if(!scene) {retry=now+480;return;}
        key=env.key;
      }
      if(!canvas) {
        canvas=doc.createElement('canvas');
        canvas.id='fieldWaterPixels';canvas.width=W;canvas.height=H;
        canvas.setAttribute('aria-hidden','true');
        canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;image-rendering:pixelated';
        ctx=canvas.getContext('2d');
        frame=ctx.createImageData(W,H);
        map.append(canvas);
      }
      // Only update the visible rectangle plus some lead for smooth scrolling.
      const s=state(), parent=map.parentElement;
      const width=Math.min(W,Math.ceil(W*parent.clientWidth/(map.clientWidth||1))+88);
      const height=Math.min(H,Math.ceil(H*parent.clientHeight/(map.clientHeight||1))+88);
      const left=clamp(Math.round(s.x*scale-width/2),0,W-width);
      const top=clamp(Math.round(s.y*scale-height/2),0,H-height);
      const bounds={left,top,right:left+width,bottom:top+height};
      frame.data.fill(0,top*W*4,bounds.bottom*W*4);
      scene.paint(frame.data,now/1000,bounds,s,amount,amount===1?360:640);
      ctx.clearRect(0,0,W,H);
      ctx.putImageData(frame,0,0,left,top,width,height);
      if(!shown) canvas.style.setProperty('display','block','important');
      shown=true;
    }
    return {render,sync};
  }
  return {create,surface};
});
