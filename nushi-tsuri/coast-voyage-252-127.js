(function (root, factory) {
  const api = factory(typeof module === "object" && module.exports ? require("./outdoor-light.js") : root.ShuOutdoorLight);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ShuCoast = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (OutdoorLight) {
  "use strict";
  const width = 240, height = 135;
  // Outside edges of the coastal painting. The reef has a vertical face:
  // its rock tops carry feet, while its wider base keeps boats out.
  const islands = {
    sand: [[111.5,67],[113,64],[114.6,60.3],[116.5,59.4],[117,56],
      [119,54.8],[120.5,52.6],[124,51.8],[126,50],[133.5,49.5],[136,47.7],
      [139,47.5],[141,46],[146.8,45.7],[150.3,46.7],[156,49.4],[162,50],
      [167,51.8],[171,54.2],[175,56.8],[177,59.1],[181.5,61.6],[183,65.3],
      [185,68.8],[184.5,72.5],[186,77.8],[184.8,80.9],[180,84.3],[178.7,86.5],
      [176.1,86.8],[174.3,90.8],[172,93.4],[165,94.3],[162.6,95.7],
      [159,96.2],[154.5,98.6],[152.2,100.3],[147,101.6],[142,102.2],
      [138.5,100.3],[134.5,99.2],[131,97.2],[127.3,97.2],[125.5,95.5],
      [120.6,93.7],[120.3,88],[118.1,86.3],[117,83.8],[115.6,83.3],
      [115.5,80.2],[113,79.2],[112.5,75.3],[111,73.4],[112,71],[111,70]],
    reef: [[45,80.8],[47.5,78.9],[51,78.5],[54.5,77],[55.5,74.4],
      [52.4,75.6],[51.9,72.4],[54.5,70.3],[55.2,68.4],[57.9,68.1],
      [60.6,66.8],[64.6,68.5],[67,69],[70.5,68.7],[72.2,70.4],
      [76.8,71.1],[78.8,72.3],[82.2,72.9],[84.3,75],[84.9,78.7],
      [87.1,81.6],[89.1,84],[89.5,87.8],[91.2,89],[89.7,92.4],
      [88.6,97.4],[86.8,99],[84.7,100.3],[84.6,103.6],[81.7,105.7],
      [80.2,108.4],[76.2,109.7],[72.7,112.8],[68.2,112.2],[65.3,110.7],
      [61.2,110],[58.6,108.9],[54.4,109.1],[53.1,106.8],[53.5,102.8],
      [51,101],[47.6,101.4],[44.2,99.3],[44.5,95.4],[45.4,92.9],
      [47,89.9],[46,87.8],[46.7,85.3],[45,84.1]],
  };
  const reefTop = [[46.5,80.8],[49.2,79.8],[52.4,80.2],[54.5,78.4],
    [57.8,78.1],[58.1,75.7],[54,76],[54.3,73],[55.9,71.2],[56.3,69],
    [59.8,69.3],[61.6,68.4],[65.4,69.6],[68,70.5],[70.7,70.3],[72,71.7],
    [75.3,72.1],[77.1,73],[80.7,73.3],[82.6,74.8],[82.4,76.1],
    [80.3,77.6],[80.8,79.2],[83.7,79.8],[84.6,82.6],[87,83.6],
    [87,86.2],[88.8,87.7],[88.3,90.4],[89,91.2],[88.2,93.1],[84.8,94.6],
    [84.7,97.4],[82,98.7],[82.6,101.3],[79.7,102.1],[79.1,104.4],
    [75,105.1],[75,106.6],[71.3,107.8],[69.3,108.9],[66.7,108.1],
    [65.7,106.9],[62.3,107],[60,105.8],[57.4,106],[55.4,105],
    [55.8,102.7],[57,101],[53.4,99.9],[52.7,97.5],[49.2,97.3],
    [46.2,98.4],[45.7,96.8],[47.5,94.9],[48,92.2],[50.2,90.8],
    [51.5,88.1],[48,89],[47.3,87.7],[49.1,84.9],[46.5,84.2]];
  const reefPool = [[67,91.9],[69.5,90.8],[72.5,90.7],[74.6,91.5],
    [76.7,92.4],[76.5,94.5],[75.2,96.2],[72.4,96.8],[70.7,95.7],
    [68,95.9],[65.4,94.7],[66.2,93]];
  // Foot anchors traced on coast-world-v197. The entrance at (146,70)
  // opens onto the sand between the two lanterns, south of the pines.
  const shrineGrove = [
    [125.2,63],[128.6,60.4],[132,60],[134,57.4],[137.5,57.6],[141,54.2],
    [146,53.6],[147.5,51],[151.8,51],[157.4,54.1],[161.1,55.4],[168,60],
    [171,64.4],[171,69.5],[166,72.6],[162,73.7],[159.3,73.2],[157,70.2],
    [154.1,69.9],[151,69.9],[141.4,69.9],[142.5,72.5],[138.2,75.1],
    [134.2,74.4],[131.7,71.6],[127.8,71.4],[125.7,68.4]
  ];
  // Shore boulders, driftwood and the two rocky headlands leave a
  // continuous sandy ring. Small pebbles and grass remain passable.
  const beachObstacles = [
    [[113.8,60],[119,50],[126,50],[124.2,54.8],[120,57],[117.2,62.4],[114,64]],
    [[135.5,48.4],[141,45.7],[141,48],[138.9,51],[136,51]],
    [[178,59.3],[185,61],[186,70.7],[182,69.6],[177.3,64.1]],
    [[172.3,83.6],[176.1,81.8],[182,83.4],[179.5,87],[174.4,87.7],[172.6,86.7]],
    [[150,88],[154,86.4],[161,87.5],[164.5,91.9],[160,93.6],[158,96.2],[152,96],[151.5,93],[154,91]],
    [[115,82],[118.6,80.9],[122.6,83.6],[123.9,87.6],[118,88.4]],
    [[127.4,89.6],[128.3,88.3],[132.5,88.8],[135.3,87.4],[134.1,90.8],[128,91.1]]
  ];
  // Exposed sea stacks obstruct the hull and casts but cannot be
  // reached from land. The two mooring channels stay clear.
  const stacks = [
    [40.6,87.8,3.1,2.6],[49,75.2,2.4,1.9],[88.7,78,1.7,1.65],
    [42.5,104.6,2.3,1.8],[50.3,109.3,2.9,2.2],[78.2,114.3,1.7,1.5],
    [85.7,111.1,2.3,1.8],[90,105.2,2.6,1.9],[106.9,70.2,1.3,1.1],
    [125.8,100.6,2.1,1.7],[166.9,98.2,1.9,1.5],[166,50.4,2.4,1.6]
  ];
  function onStack(x,y) {
    if (y<48 || y>116 || x<37 || x>169) return false;
    return stacks.some(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1);
  }
  // Keep the established landing areas while mooring clear of the wooden decks.
  const docks = {
    harbor: { name: "星見港", land: { x:154,y:123 }, water: { x:166,y:123 }, radius: 8 },
    sand: { name: "白砂の小島", land: { x:115,y:77 }, water: { x:98,y:77 }, approach: { x:100,y:77 }, radius: 8 },
    reef: { name: "岩礁の小島", land: { x:88,y:92 }, water: { x:106,y:92 }, approach: { x:104,y:92 }, radius: 8 },
  };
  const restPoint = { x:146,y:70 };
  function inside(x,y,polygon) {
    let hit=false;
    for(let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
      const [xi,yi]=polygon[i],[xj,yj]=polygon[j];
      if ((yi>y)!==(yj>y) && x<(xj-xi)*(y-yi)/(yj-yi)+xi) hit=!hit;
    }
    return hit;
  }
  function onIslandDeck(x,y) {
    return (x>=106.1 && x<=116 && y>=74.9 && y<=78.8) ||
      (x>=87.8 && x<=96.6 && y>=89.9 && y<=93.6);
  }
  function shore(x,y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    return onIslandDeck(x,y) || (inside(x,y,islands.reef) && inside(x,y,reefTop) && !inside(x,y,reefPool)) ||
      (inside(x,y,islands.sand) && !inside(x,y,shrineGrove) &&
       !beachObstacles.some(p=>inside(x,y,p)) && !onStack(x,y));
  }
  function water(x,y) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || x<2 || x>width-2 || y<2 || y>height-2) return false;
    const harborPier = x>=146.7 && x<=157.3 && y>=115.6 && y<=128;
    return !harborPier && !onStack(x,y) && !onIslandDeck(x,y) && !inside(x,y,islands.reef) && !inside(x,y,islands.sand);
  }
  function near(a,b,r=8) { return Math.hypot(a.x-b.x,a.y-b.y)<=r; }
  // Fishing grounds keep their established offshore boundary, independently
  // of the more detailed edges used for walking and sailing.
  const fishingGrounds={
    sand:[[122,52],[144,47],[166,52],[182,64],[184,81],[169,96],[143,103],[119,95],[109,78],[113,64]],
    reef:[[48,79],[62,71],[81,73],[92,87],[89,102],[76,113],[58,111],[44,100]]
  };
  function coastName(x,y) {
    if (!Number.isFinite(y)) return x<103 ? "reef" : "sand";
    const distanceToIsland = polygon => Math.min(...polygon.map(([ax,ay],index) => {
      const [bx,by]=polygon[(index+1)%polygon.length];
      const progress=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2)));
      return Math.hypot(x-(ax+(bx-ax)*progress),y-(ay+(by-ay)*progress));
    }));
    return distanceToIsland(fishingGrounds.reef) < distanceToIsland(fishingGrounds.sand) ? "reef" : "sand";
  }
  function stepFor(vehicle) { return vehicle==="canoe" ? 5 : 3; }
  function costFor(vehicle) { return vehicle==="canoe" ? 2 : 1; }
  function fishingWater(x,y,direction="up") {
    const fromWater=water(x,y);
    if(!fromWater && !shore(x,y))return null;
    const [dx,dy]={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[direction]||[0,-1];
    // Only the coastal shoreline applies here. Village buildings and its
    // bridge occupy the same coordinates in a different map.
    const rays=[0,-.1875,.1875,-.375,.375].map(slope=>({slope,blocked:false}));
    for(let d=.5;d<=8;d+=.5)for(const ray of rays) {
      if(ray.blocked)continue;
      const px=x+dx*d-dy*ray.slope*d,py=y+dy*d+dx*ray.slope*d;
      if(water(px,py))return {zone:"sea",x:px,y:py};
      // A boat cannot cast through an island tip or the harbor pier and
      // pick water on the far side. Shore casts may cross their own dry bank.
      if(fromWater || !shore(px,py) && !inside(px,py,islands.reef))ray.blocked=true;
    }
    return null;
  }
  // Keep the collision map above independent of the rendered artwork.
  // The old painter is only a fallback if an image cannot be downloaded.
  function paintFallback(canvas,environment={}) {
    if (!canvas?.getContext) return;
    const ctx=canvas.getContext("2d");
    const scaleX=canvas.width/width, scaleY=canvas.height/height;
    ctx.save();ctx.scale(scaleX,scaleY);ctx.imageSmoothingEnabled=false;
    ctx.fillStyle="#236888";ctx.fillRect(0,0,width,height);
    for(let y=0;y<height;y+=4) for(let x=0;x<width;x+=8) {
      const noise=(x*7+y*13)%31;
      if(noise<9) { ctx.fillStyle="#388a9f";ctx.fillRect(x+(y%3),y,4,1); }
      else if(noise>27) {ctx.fillStyle="#92c7c1";ctx.fillRect(x+2,y,2,1);}
    }
    for(const [id,poly] of Object.entries(islands)) {
      ctx.fillStyle="#e8f2cf";ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
      ctx.fillStyle=id==="reef"?"#536567":"#d4c895";ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
    }
    // Layer individual rocks, grass and beach lines on the same low-resolution grid.
    for(let i=0;i<48;i++) {
      const id=i%3===0?"reef":"sand", origin=id==="reef"?{x:68,y:93}:{x:147,y:75};
      const x=Math.round(origin.x+Math.sin(i*13.7)*(id==="reef"?18:31));
      const y=Math.round(origin.y+Math.cos(i*9.3)*(id==="reef"?15:21));
      if(!inside(x,y,islands[id]))continue;
      ctx.fillStyle=id==="reef"?(i%3?"#718685":"#a0aaa0"):(i%4?"#dcd09e":"#7b9b65");
      ctx.fillRect(x,y,i%4+1,i%3+1);
    }
    ctx.fillStyle="#567c59";ctx.fillRect(138,59,22,13);ctx.fillStyle="#9fb16d";ctx.fillRect(141,61,18,8);
    ctx.fillStyle="#bc613e";ctx.fillRect(143,66,9,4);ctx.fillStyle="#e7b565";ctx.fillRect(145,63,5,4);
    ctx.fillStyle="#643f30";ctx.fillRect(145,71,3,2);
    for(const [id,dock] of Object.entries(docks)) {
      if(id==="harbor")continue;
      const dir=id==="reef"?1:-1;
      ctx.fillStyle="#433c3e";ctx.fillRect(dock.land.x+(dir<0?-8:0),dock.land.y-2,10,6);
      ctx.fillStyle="#aa8661";ctx.fillRect(dock.land.x+(dir<0?-8:0),dock.land.y-2,10,3);
      ctx.fillStyle="#eee0a5";ctx.fillRect(dock.land.x-1,dock.land.y-5,2,4);
    }
    ctx.fillStyle="#705e51";ctx.fillRect(148,119,9,10);ctx.fillStyle="#d6bb84";ctx.fillRect(149,119,8,4);
    ctx.fillStyle="#f3ebc4";ctx.fillRect(145,115,2,3);
    ctx.restore();
    OutdoorLight.paint(ctx,canvas,environment);
  }
  const artSources = {
    coast: "assets/coast-world-v197.webp",
    rowboat: "assets/coast-rowboat-v226.png",
    tarai: "assets/coast-tarai-v224.png",
  };
  const images = {};
  let pendingScene;
  let pendingBoat;
  function imageFor(id) {
    if(!images[id] && typeof Image !== "undefined") {
      const image=new Image();
      images[id]=image;
      image.decoding="async";
      image.onload=()=>{
        if(id==="coast" && pendingScene)paint(...pendingScene);
        if(id!=="coast" && pendingBoat)paintBoat(...pendingBoat);
      };
      image.src=artSources[id];
    }
    return images[id];
  }
  function ready(image) { return image?.complete && image.naturalWidth>0; }
  function paint(canvas,environment={}) {
    if(!canvas?.getContext)return;
    pendingScene=[canvas,{...environment}];
    const image=imageFor("coast");
    if(!ready(image)) { paintFallback(canvas,environment);return; }
    const ctx=canvas.getContext("2d");
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    OutdoorLight.paint(ctx,canvas,environment);
    ctx.restore();
  }
  // Eight static hull/torso bases and one reusable oar. The measured source
  // coordinates below are kept separate from the animated, fixed rowlocks.
  const rigAtlasWidth=1434;
  const boatBases=[
    [[78,46,241,369,199,230],[360,140,385,252,552,312],[778,75,226,359,890,253],[1043,137,370,256,1228,311]],
    [[77,477,241,356,199,659],[361,563,381,259,552,737],[778,496,226,348,890,673],[1044,560,369,261,1228,736]],
  ];
  const rigPoints=[
    [ [[95,251],[303,251],[156,235],[244,235]], [[506,219],[506,343],[600,260],[600,279]],
      [[794,262],[987,262],[847,257],[939,257]], [[1292,219],[1287,343],[1191,268],[1191,282]] ],
    [ [[95,677],[303,677],[155,661],[244,661]], [[506,649],[506,771],[600,682],[600,704]],
      [[794,682],[987,682],[847,676],[939,676]], [[1292,649],[1287,771],[1191,690],[1191,709]] ],
  ];
  const oarCrop=[79,895,1286,143];
  const strokeProgress=[0,.22,.68,1,1,.68,.22,0];
  const boatRig={
    up:{angles:[215,-35],sweep:[-70,70],reach:[21,21],outboard:[43,43]},
    right:{angles:[-105,105],sweep:[-60,60],reach:[18,20],outboard:[38,43]},
    down:{angles:[145,35],sweep:[70,-70],reach:[21,21],outboard:[43,43]},
    left:{angles:[-75,75],sweep:[60,-60],reach:[18,20],outboard:[38,43]},
  };
  function armElbow(shoulder,hand,direction,side){
    const [sx,sy]=shoulder,[hx,hy]=hand,dx=hx-sx,dy=hy-sy,d=Math.max(.5,Math.hypot(dx,dy));
    const upper=16,lower=16,along=(upper*upper-lower*lower+d*d)/(2*d);
    const across=Math.sqrt(Math.max(0,upper*upper-along*along));
    const mx=sx+dx*along/d,my=sy+dy*along/d;
    const candidates=[[mx-dy*across/d,my+dx*across/d],[mx+dy*across/d,my-dx*across/d]];
    const preference=direction==='right'?-1:direction==='left'?1:side===0?-1:1;
    // Prefer the elbow outside the torso and below the face.
    const score=([x,y])=>preference*x+Math.min(y-sy+3,0)*4;
    return score(candidates[0])>score(candidates[1])?candidates[0]:candidates[1];
  }
  function drawArm(ctx,shoulder,hand,direction,side,avatar){
    const elbow=armElbow(shoulder,hand,direction,side);
    const line=(from,to,width,color)=>{ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(...from);ctx.lineTo(...to);ctx.stroke();};
    ctx.lineCap='round';ctx.lineJoin='round';
    line(shoulder,elbow,5.5,'#463428');
    line(shoulder,elbow,3.8,avatar==='girl'?'#b73931':'#267b88');
    line([shoulder[0],shoulder[1]-1],[elbow[0],elbow[1]-1],1.1,avatar==='girl'?'#e5644e':'#66b5b7');
    line(elbow,hand,4.8,'#6e4229');line(elbow,hand,3.2,'#dfa669');
    line([elbow[0],elbow[1]-1],[hand[0],hand[1]-1],1,'#f4c88a');
  }
  function drawGrip(ctx,hand,angle){
    ctx.save();ctx.translate(...hand);ctx.rotate(angle);
    ctx.fillStyle='#6e4229';ctx.fillRect(-2.6,-2.5,5.2,5);
    ctx.fillStyle='#edb879';ctx.fillRect(-2,-2,3.8,3.8);
    ctx.fillStyle='#ffd394';ctx.fillRect(-1.7,-1.7,1.5,1.4);
    ctx.restore();
  }
  function articulatedBoat(ctx,canvas,image,column,direction,frame,avatar,rowing){
    const [x,y,w,h,cx,cy]=boatBases[avatar==='girl'?1:0][column];
    const ratio=image.naturalWidth/rigAtlasWidth;
    const vertical=column===0||column===2;
    const scale=vertical?118/h:135/w;
    const dx=96-(cx-x)*scale,dy=79.2-(cy-y)*scale;
    const points=rigPoints[avatar==='girl'?1:0][column].map(([px,py])=>[96+(px-cx)*scale,79.2+(py-cy)*scale]);
    const rig={...(boatRig[direction]||boatRig.up),pivots:points.slice(0,2),shoulders:points.slice(2)};
    const progress=rowing?strokeProgress[((frame%8)+8)%8]:0;
    const oars=rig.pivots.map((pivot,side)=>{
      const angle=(rig.angles[side]+rig.sweep[side]*progress)*Math.PI/180;
      const hand=[pivot[0]-Math.cos(angle)*rig.reach[side],pivot[1]-Math.sin(angle)*rig.reach[side]];
      return {pivot,angle,hand,side};
    });
    ctx.save();ctx.scale(canvas.width/192,canvas.height/144);
    const oar=(part,handleOnly=false)=>{
      const {pivot,angle,side}=part,[ox,oy,ow,oh]=oarCrop;
      const handle=rig.reach[side]+3,total=handle+rig.outboard[side],fraction=handle/total;
      ctx.save();ctx.translate(...pivot);ctx.rotate(angle);
      ctx.drawImage(image,ox*ratio,oy*ratio,ow*ratio*(handleOnly?fraction:1),oh*ratio,-handle,-(side===0?4.5:5.5),handleOnly?handle:total,side===0?9:11);
      ctx.restore();
    };
    // Perspective layering: far blade behind the hull, inner handles and
    // near blade above the rim; each hand follows its own continuous shaft.
    if(!vertical)oar(oars[0]);
    ctx.drawImage(image,x*ratio,y*ratio,w*ratio,h*ratio,dx,dy,w*scale,h*scale);
    for(const part of oars)drawArm(ctx,rig.shoulders[part.side],part.hand,direction,part.side,avatar);
    if(vertical){oar(oars[0]);oar(oars[1]);}else{oar(oars[0],true);oar(oars[1]);}
    for(const part of oars){
      drawGrip(ctx,part.hand,part.angle);
      ctx.fillStyle='#24353c';ctx.beginPath();ctx.ellipse(...part.pivot,3.6,3,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#8f9a98';ctx.lineWidth=1.1;ctx.stroke();
      ctx.fillStyle='#c4b98e';ctx.fillRect(part.pivot[0]-2,part.pivot[1]-.8,4,1.6);
    }
    ctx.restore();
  }
  // The tub's single paddle crosses a nominal quarter-width cell. Keep the
  // measured empty gutters so it remains complete without a neighbouring cap.
  const tubColumns=[0,344,644,934,1254];
  const tubRows=[0,366,652,944,1254];
  const tubHullX=[162,483,785,1086];
  const tubHullY=[245,534,824,1109];
  function paintBoat(canvas,id="tarai",direction="up",frame=0,avatar="boy",rowing=false) {
    if(!canvas?.getContext)return;
    const ctx=canvas.getContext("2d");
    pendingBoat=[canvas,id,direction,frame,avatar,rowing];
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const column={up:0,right:1,down:2,left:3}[direction] ?? 0;
    ctx.imageSmoothingEnabled=false;
    if(id==="canoe") {
      const image=imageFor("rowboat");
      if(ready(image))articulatedBoat(ctx,canvas,image,column,direction,frame,avatar,rowing);
      return;
    }
    const boatAtlas=imageFor("tarai");
    if(!ready(boatAtlas))return;
    const row=(avatar==="girl"?2:0)+(rowing&&frame%2?1:0);
    const ratio=boatAtlas.naturalWidth/1254;
    const sx=tubColumns[column]*ratio,sy=tubRows[row]*ratio;
    const sw=(tubColumns[column+1]-tubColumns[column])*ratio;
    const sh=(tubRows[row+1]-tubRows[row])*ratio;
    const scale=Math.min(canvas.width*.93/(282*ratio),canvas.height*.89/(244*ratio));
    ctx.drawImage(boatAtlas,sx,sy,sw,sh,
      canvas.width/2-(tubHullX[column]*ratio-sx)*scale,
      canvas.height*.55-(tubHullY[row]*ratio-sy)*scale,sw*scale,sh*scale);
  }
  // Load without blocking title-screen buttons or game startup.
  if(typeof Image!=="undefined")for(const id of ["coast","rowboat","tarai"])imageFor(id);
  return {width,height,islands,docks,restPoint,inside,shore,water,near,coastName,stepFor,costFor,fishingWater,paint,paintBoat};
});
