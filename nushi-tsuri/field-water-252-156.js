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
  // Coordinates on the 960 x 540 field painting. A run starts at its lip
  // and ends in spray at the foot. The main current continues below it.
  // [lip x, lip y, foot x, foot y, half width, spray height]
  const runs = {
    stream: [
      [511,3,515,16,8,3], [522,24,510,62,10,6], [504,65,494,97,11,6],
      [479,165,470,190,12,5], [515,173,512,195,9,4],
      [429,244,435,267,8,4], [454,250,453,267,9,4],
      [414,378,400,403,13,5], [436,381,426,408,8,4],
      [336,466,326,487,9,3], [372,470,370,494,11,3], [355,521,349,539,14,4]
    ],
    mountainMarsh: [[125,66,125,89,5,3],[163,33,163,58,6,3],[752,12,755,44,6,3]],
    ruralCanals: [[161,114,166,136,17,4],[407,231,415,254,8,4],[751,380,754,395,11,3]]
  };
  // A positive screen Y points downstream. Phase is attached to the world,
  // including on scroll. Two flows overlap, so neither texture snaps back
  // to its origin at the end of a cycle.
  function covered(region,x,y) {
    // The bridge rail has gaps showing the river, and the blue roof tiles
    // overhang the millrace. Never displace these foreground silhouettes.
    return region==='stream' && x>=348 && x<=557 && y>=269 && y<=311 ||
      region==='ruralCanals' && x>=220 && x<349 && y>=161 && y<=214 ||
      region==='wetland' && x>=401 && x<=499 && y>=219 && y<=244;
  }
  function currents(source,region,env,gain,center) {
    const stream=region==='stream', marsh=region==='mountainMarsh';
    const mill=region==='ruralCanals', fen=region==='wetland', village=region==='village';
    const cave=region==='cave', night=!cave && env.period==='night';
    const drops=runs[region] || [];
    const pool=1, channel=2, rapid=3, fall=4, ocean=5, surf=6;
    const kinds=new Uint8Array(W*H), phase=new Uint8Array(W*H);
    const pitch=24, across=W/pitch, tiles=[];
    // Decode the outdoor lighting only for classification. Refracted colours
    // themselves always come from the currently lit scene.
    const tint=cave ? '' : env.period;
    const factor=tint==='night'?[.38,.49,.72]:tint==='dawn'?[.73,.77,.91]:[1,1,1];
    const bias=tint==='evening'?[22,9,4]:tint==='morning'?[15,13,10]:[0,0,0];
    const spray=night?[101,134,185]:cave?[118,211,255]:[232,255,255];
    const intensity=Math.round(255*gain);
    const ink=new Uint8Array(W*H), drift=new Uint8Array(W*H);
    const channels = {
      stream:[[0,515],[76,500],[145,501],[204,479],[255,442],[315,462],[393,416],[464,360],[540,338]],
      wetland:[[0,464],[69,510],[186,453],[255,452],[339,382],[410,400],[540,391]],
      village:[[183,422],[219,419],[269,407],[316,406],[361,416],[399,405],[432,395],[477,387]]
    };
    function heading(y) {
      const points=channels[region];
      if(points) for(let i=1;i<points.length;i++) {
        const [y0,x0]=points[i-1], [y1,x1]=points[i];
        if(y<=y1) return (x1-x0)/(y1-y0);
      }
      return 0;
    }
    // In addition to the playable water, include only narrow, painted
    // spillways, tributaries and surf. The fishing/collision map is untouched.
    function classify(x,y,zone,run) {
      const i=y*W+x, k=4*i;
      const r=(source[k]-bias[0])/factor[0], g=(source[k+1]-bias[1])/factor[1];
      const b=(source[k+2]-bias[2])/factor[2];
      const white=r>119 && g>150 && b>149 && g>=r-8 && b>=r-8;
      const blue=g>r+6 && b>r+6 && b>g*.66;
      const foam=white || (blue && g>103 && b>110);
      // The collision grid ends at a rock. Foam on its seaward edge often
      // lies in the same cell as the rock, so look for adjacent blue water.
      if((region==='coast'||region==='offshore') && zone!==sea && foam && x>3 && x<W-4 && y>3 && y<H-4){
        let hits=0;
        for(const q of [k-12,k+12,k-12*W,k+12*W]){
          if(source[q+2]>source[q]+32 && source[q+2]>source[q+1]+6)hits++;
        }
        if(hits>=2)zone=sea;
      }
      let kind=0;
      if(!source[k+3] || covered(region,x,y)) return 0;
      if(run && (foam || (mill && g>82 && b>r-13 && g>r-7))) kind=fall;
      else if(zone===sea || region==='coast' && x>224 && x<328 && y>318 && y<392 && blue && g>r+30) {
        if(blue || white) kind=foam?surf:ocean;
      } else if(stream && x>284 && x<562 && (y<269 || y>311) && (blue || white)) {
        if(zone===river || (foam && y<108 && x>461 && x<540)) kind=foam?rapid:channel;
      } else if(mill && (zone===river || (x>=740 && x<793 && y>=392 && y<435))) {
        if(blue || white || g>r+5 && b>r-2 && b>55) kind=white?rapid:channel;
      } else if(marsh && ((x>100 && x<208 && y>48 && y<118)||(x>737 && x<850 && y>39 && y<122)) && blue) {
        kind=channel;
      } else if(zone===river) {
        if(blue || white || fen && g>r*.85 && b>r*.56 && b>57 && g>100)
          kind=white?rapid:channel;
      } else if(zone===lake && (blue || white)) kind=pool;
      if(kind) ink[i]=clamp(Math.round((g+b)*.5),0,255);
      return kind;
    }
    function waterfall(x,y) {
      for(const run of drops) {
        const [x0,y0,x1,y1,w]=run;
        if(y>=y0 && y<=y1 && Math.abs(x-x0-(x1-x0)*(y-y0)/(y1-y0))<=w) return run;
      }
    }
    // Quantise velocity into directions. Each band shares a compact look-up table
    // with source offsets, crossfade and light. No trigonometry per frame/dot.
    const bands=new Map();
    function band(kind,vx,vy) {
      const key=kind*1024+(vx+10)*32+vy+10;
      if(!bands.has(key)) {
        const rate=[0,cave ? .42 : .6,1.12,1.86,3.12,.84,1.05][kind];
        const strength=[0,cave?112:136,163,203,210,132,217][kind];
        bands.set(key,{kind,vx,vy,rate,strength,a:new Int32Array(256),b:new Int32Array(256),
          blend:new Float32Array(256),light:new Int16Array(256)});
      }
      return bands.get(key);
    }
    function update(band,t) {
      const {kind,vx,vy,rate,a,b,blend,light}=band;
      const roll=kind===pool;
      const power=[0,cave?25:27,42,62,87,32,62][kind];
      for(let j=0;j<256;j++) {
        const age=(j/256+t*rate)%1;
        const wave=Math.sin(age*2*Math.PI);
        const u=roll ? wave : 2*age-1;
        const v=u<0 ? u+1 : u-1;
        a[j]=Math.round(-u*vx)+W*Math.round(-u*vy);
        b[j]=Math.round(-v*vx)+W*Math.round(-v*vy);
        blend[j]=roll ? 0 : .5-.5*Math.cos(u*Math.PI);
        light[j]=power*(wave>0 ? wave**4 : wave*.53);
      }
    }
    function build(x0,y0) {
      const groups=new Map();
      for(let y=y0;y<Math.min(y0+pitch,H);y++) {
        const slope=heading(y);
        for(let x=x0;x<x0+pitch;x++) {
          const zone=center(x,y);
          if(!zone) return; // Cold frame budget exhausted. Finish on next tick.
          const run=waterfall(x,y);
          const i=y*W+x, kind=kinds[i]=classify(x,y,zone,run);
          if(!kind) continue;
          let vx=2, vy=1;
          // Short broken wave fronts carry highlights across open water.
          let p=-y*.13-x*.026+Math.sin(.11*x+.37*y)*.18;
          // Neighbouring dots must move as a sheet to preserve the painted
          // foam threads. Small independent phases only affect highlights.
          let slide=Math.sin(x*.037+y*.018)*.19+Math.sin(y*.052-x*.011)*.11;
          if(kind===fall) {
            const [ax,ay,bx,by]=run;
            const f=(y-ay)/(by-ay);
            vx=Math.round(6*(bx-ax)/(by-ay));vy=6;
            const column=Math.floor(x-(bx-ax)*f);
            slide=Math.sin(column*.24)*.07+ax*.037;
            p=(hash(column>>1,ay)&255)/256-Math.sqrt(f+.06)*(by-ay)/10;
          } else if(kind===channel || kind===rapid) {
            vy=kind===rapid?6:5;vx=Math.round(slope*vy);
            if(mill && x<700) {vx=6;vy=2;}
            if(mill && x>=700) vx=2;
            p=-(x*vx+y*vy)/(vx*vx+vy*vy)*.43+Math.sin(x*.35+y*.14)*.22;
          } else if(kind===ocean || kind===surf) {
            // Breakers run in towards each coast, then dissolve. Seaward
            // whitecaps follow the wind until they reach the shallows.
            vx=2;vy=village?-5:5;
            if(kind===surf && !village) {
              const cx=region==='offshore'?470:x<411?260:594;
              const cy=region==='offshore'?222:296;
              const d=Math.max(1,Math.hypot(cx-x,cy-y));
              vx=Math.round(5*(cx-x)/d);vy=Math.round(5*(cy-y)/d);
              p=d*.069+Math.sin(.14*x-.09*y)*.14;
            } else p=-y*Math.sign(vy)*.068-x*.009+Math.sin(x*.053+y*.144)*.16;
          }
          drift[i]=Math.floor(256*slide)&255;
          phase[i]=Math.floor(256*p+((hash(x>>1,y)&31)-16))&255;
          const motion=band(kind,vx,vy);
          let group=groups.get(motion);
          if(!group) groups.set(motion,group=[]);
          group.push(i);
        }
      }
      return Array.from(groups,([motion,dots])=>({motion,dots:Uint32Array.from(dots)}));
    }
    function draw(out,t,bounds,low) {
      const {left,right,top,bottom}=bounds, visible=[];
      for(let y=Math.floor(top/pitch);y*pitch<bottom;y++) {
        for(let x=Math.floor(left/pitch);x*pitch<right;x++) {
          const id=y*across+x;
          const tile=tiles[id] || (tiles[id]=build(x*pitch,y*pitch));
          if(tile?.length) visible.push(tile);
        }
      }
      for(const motion of bands.values()) update(motion,t);
      for(const tile of visible) for(const {motion,dots} of tile) {
        const {kind,a,b,blend,light,strength}=motion;
        const alpha=Math.round(strength*(low ? .81 : 1));
        const breaking=kind===rapid || kind===fall || kind===surf;
        for(let n=0;n<dots.length;n++) {
          const i=dots[n], x=i%W;
          if(i<top*W || i>=bottom*W || x<left || x>=right) continue;
          const j=drift[i];
          let p=i+a[j],q=i+b[j];
          // Only borrow colour from local water. No sampling across a bank,
          // the edge of the atlas, or from a newly encountered unloaded tile.
          if(!kinds[p] || Math.abs(p%W-x)>9) p=i;
          if(!kinds[q] || Math.abs(q%W-x)>9) q=i;
          const f=blend[j],k=4*i;
          const bright=ink[p]+(ink[q]-ink[p])*f;
          const height=breaking ? Math.min(1,bright/165) : .72;
          // Keep the moving filaments bright even where two sources overlap.
          const crest=breaking ? clamp((bright-148)*.57,-18,55) : 0;
          const shine=(light[phase[i]]*height+crest)*intensity/255;
          const r=source[p*4]+(source[q*4]-source[p*4])*f+shine*(night ? .45 : .9);
          const g=source[p*4+1]+(source[q*4+1]-source[p*4+1])*f+shine*(night ? .72 : 1);
          const blue=source[p*4+2]+(source[q*4+2]-source[p*4+2])*f+shine;
          // Existing rain, wind glints and the boat wake sit on the current.
          const old=out[k+3];
          if(!old) {
            out[k]=r;out[k+1]=g;out[k+2]=blue;out[k+3]=alpha;
          } else {
            const opacity=old+(255-old)*alpha/255, ratio=old/opacity;
            out[k]=out[k]*ratio+r*(1-ratio);
            out[k+1]=out[k+1]*ratio+g*(1-ratio);
            out[k+2]=out[k+2]*ratio+blue*(1-ratio);
            out[k+3]=opacity;
          }
        }
      }
      // Droplets leap from individual impact points and fall back into the
      // pool. Seed from the lip and cycle, never from the game's random stream.
      for(const [ax,ay,bx,by,w,h] of drops) {
        if(Math.max(ax,bx)+w+6<left || Math.min(ax,bx)-w-6>=right || by+6<top || ay>=bottom) continue;
        // Narrow threads follow each sloping chute, speed up and fragment
        // just before impact. Clip both the head and tail to the actual water.
        for(let i=0;i<w;i++) {
          const clock=t*1.95+(hash(i,bx)&1023)/1024;
          const seed=hash(i+ax,Math.floor(clock)), age=clock%1;
          const r=((seed&255)/128-1)*w;
          const span=2+(seed>>11&3);
          for(let j=0;j<span;j++) {
            const u=age*(.5+.5*age)-j/(by-ay);
            if(u<0) break;
            const x=Math.round(ax+(bx-ax)*u+r);
            const y=Math.round(ay+(by-ay)*u);
            const index=y*W+x;
            if(x<left || x>=right || y<top || y>=bottom || kinds[index]!==fall) continue;
            const k=index*4;
            const f=(1-j/span)*Math.sin(age*Math.PI)*(low ? .45 : .86);
            for(let c=0;c<3;c++) out[k+c]+=(spray[c]-out[k+c])*f;
            out[k+3]+=(254-out[k+3])*f;
          }
        }
        for(let i=0;i<w;i++) {
          const clock=t*2.5+(hash(ax,i)&1023)/1024;
          const seed=hash(i+ay,Math.floor(clock)), age=clock%1;
          const side=(seed&255)/128-1;
          const x=Math.round(bx+side*(w+5*age));
          const y=Math.round(by+(seed>>10&3)-4*age*(1-age)*(h+(seed>>4&3))+2*age);
          if(x<left || x>=right || y<top || y>=bottom || !kinds[y*W+x]) continue;
          const k=4*(y*W+x);
          out[k]=spray[0];out[k+1]=spray[1];out[k+2]=spray[2];
          out[k+3]=intensity*(low ? .6 : 1)*Math.sin(age*Math.PI);
        }
      }
    }
    return draw;
  }

  // Count local texture, not just colours. The provisional coast already
  // contains a beach and several shades of sea before its actual art loads.
  function textured(data) {
    let count=0;
    for(let y=11;y<H-1;y+=23) for(let x=11;x<W-1;x+=23) {
      let min=255,max=0;
      for(let sy=y-1;sy<=y+1;sy++) for(let sx=x-1;sx<=x+1;sx++) {
        const value=data[4*(sy*W+sx)+1];
        min=Math.min(min,value);max=Math.max(max,value);
      }
      if(max-min>=14 && ++count>=280) return true;
    }
    return false;
  }

  function surface(source, water, region, env, hasTexture=textured(source)) {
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
      if(covered(region,x,y)) return mask[i]=land;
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
    function center(x,y) {
      const gx=Math.floor(x/cell),gy=Math.floor(y/cell),i=gy*cols+gx;
      if(centers[i]) return centers[i];
      if(probes<1) return 0;
      return centers[i]=typeAt((gx+.5)*cell,(gy+.5)*cell);
    }
    const flow=hasTexture && currents(source,region,env,gain,center);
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
      // Narrow riffles follow the three bends below the lake. Paired
      // streaks part at the stones, reunite in deeper water and fade.
      // Sample the same wet mask as the glints, avoiding roofs and banks.
      if(region==='village' && right>368 && left<445 && top<478 && bottom>189) {
        for (const [ax,ay,bx,by] of [[422,192,417,224],[416,228,408,275],
            [407,323,415,361],[415,365,404,406],[404,406,389,465]]) {
          if (ay>=bottom || by<top) continue;
          for (let i=0;i<(low?7:15);i++) {
            const seed=hash(ax,i), age=(time*(.46+(seed&7)*.037)+(seed>>>8&255)/256)%1;
            const spread=Math.sin(Math.PI*age);
            const x=Math.round(ax+(bx-ax)*age+((seed>>>16&31)-15)*(.23+.36*spread));
            const y=Math.round(ay+(by-ay)*age);
            if (wet(x,y)!==river) continue;
            const a=strength*spread*(74+(seed>>>24&63));
            dot(x,y,a); dot(x,y-1,a*.8); dot(x+(i&1?1:-1),y+1,a*.6);
            if (!low) { dot(x+1,y-3,a*.42); dot(x+1,y+3,a*.34); }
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
      if(flow) flow(output,time,bounds,low);
    }
    return {paint};
  }

  // The house exterior is a fixed screen with its own aspect ratio. The
  // lakeside polygon follows the home art; colour separates the tree/reeds.
  function gardenWater(x,y) {
    const u=x*1774/240,v=y*887/135;
    if(v<525 && u<655 && (v>62 || u<415) && (v>118 || u<500) &&
       (v<310 || u<500) && (v<402 || u<425) && (v<451 || u<235)) return 'lake';
    return null;
  }

  function create({map,state,environment,water,level,visible,garden,ready}) {
    const doc=map.ownerDocument;
    const reduced=doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)');
    let canvas,ctx,frame,scene,key='',region='',last=-Infinity,retry=0;
    let shown=false;
    function hide() {
      if(shown) canvas.style.setProperty('display','none','important');
      shown=false;
    }
    function sync() {
      const next=garden?.() ? 'garden' : state().mapRegion;
      if(next!==region) {
        region=next; scene=null; key=''; retry=0;
        hide();
      }
    }
    function capture(env) {
      const id=region==='garden'?'homeBackdrop':region==='village'?'worldPixels':region==='offshore'?'offshorePixels':
        region==='coast'?'coastPixels':'mountainPixels';
      const src=doc.getElementById(id);
      if(!src?.width || !src.height || ready && !ready(src,region,env)) return null;
      const sample=doc.createElement('canvas');
      sample.width=W;sample.height=H;
      const g=sample.getContext('2d',{willReadFrequently:true});
      if(!g?.getImageData) return null;
      g.drawImage(src,0,0,W,H);
      const data=g.getImageData(0,0,W,H).data;
      if(!textured(data)) return null;
      return surface(data,region==='garden'?gardenWater:water,region,env,true);
    }
    function render(now=performance.now()) {
      sync();
      const amount=level();
      if(!amount || reduced?.matches || doc.hidden || !visible()) {
        hide();
        return;
      }
      if(now-last<(amount===1?105:44) || now<retry) return;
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
      }
      const yard=region==='garden';
      const host=yard ? garden() : map;
      // Village foliage can be inserted before the other maps at any time.
      // Reorder on map changes, even when the host element is unchanged.
      if(canvas.parentElement!==host || canvas.waterRegion!==region) {
        canvas.waterRegion=region;
        // The tree by the house and overhanging village foliage are drawn
        // separately from the lake. Keep that moving foliage in front.
        const branches=(yard||region==='village') && host.querySelector?.('.scenery-motion');
        if(branches) host.insertBefore(canvas,branches);
        else host.append(canvas);
      }
      // Only update the visible rectangle plus some lead for smooth scrolling.
      const s=state(), parent=map.parentElement;
      const width=Math.min(W,Math.ceil(W*parent.clientWidth/(map.clientWidth||1))+88);
      const height=Math.min(H,Math.ceil(H*parent.clientHeight/(map.clientHeight||1))+88);
      const left=clamp(Math.round(s.x*scale-width/2),0,W-width);
      const top=clamp(Math.round(s.y*scale-height/2),0,H-height);
      const bounds=yard ? {left:0,top:0,right:362,bottom:322} :
        {left,top,right:left+width,bottom:top+height};
      frame.data.fill(0,bounds.top*W*4,bounds.bottom*W*4);
      scene.paint(frame.data,now/1000,bounds,s,amount,amount===1?360:640);
      ctx.clearRect(0,0,W,H);
      ctx.putImageData(frame,0,0,bounds.left,bounds.top,bounds.right-bounds.left,bounds.bottom-bounds.top);
      if(!shown) canvas.style.setProperty('display','block','important');
      shown=true;
    }
    return {render,sync};
  }
  return {create,surface};
});
