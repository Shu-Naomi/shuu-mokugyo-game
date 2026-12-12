(function(root,factory){
  const api=factory(typeof module==='object'&&module.exports?require('./outdoor-light.js'):root.ShuOutdoorLight);if(typeof module==='object'&&module.exports)module.exports=api;else root.ShuOffshore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(OutdoorLight){
  'use strict';
  // Geometry is opt-in and captured after village-reference.js loads.
  const reference = globalThis.ShuVillageReference?.enabled ? globalThis.ShuVillageReference : null;
  const id='offshore',name='潮風島',fare=800,minutes=60;
  const harbor=reference?.routes.offshore.harbor || {x:216,y:109,direction:'up'},entry={x:130,y:96,direction:'up'};
  const rest={x:114,y:57},lighthouse={x:132,y:23};
  const assets={world:'assets/offshore-world-v252-18.png',ship:'assets/offshore-ferry-v251.png'};
  // Trace the widened 1672 x 941 painting. Keep the usable lanes inside
  // the sandy surface, with room before the vegetation, fences and cliffs.
  const trails=[
    [[130,100],[133,96],[136,92],[139,89],[144,86],[146,82],[149,78],[150,74],[149,71],[145,69],[138,69],[134,68],[131,64],[129,61],[126,59],[120,60],[115,60],[110,61],[105,59],[101,56]],
    [[101,56],[97,55],[92,54],[86,53.5],[80,53],[77,50],[76,46],[75,43],[72,41],[68,39.5],[64,39],[60,38]],
    [[101,56],[97,55],[92,54],[86,53.5],[80,54],[79,57],[77,59],[74,61],[70,63],[66,65],[61,66],[56,67]],
    [[101,56],[105,59],[110,61],[115,60],[120,60],[124,60],[130,60],[135,59],[140,57],[145,55],[150,52.5],[154,51],[159,50.5],[162,50],[165,51],[170,54],[175,56],[180,58.5],[185,60.5],[190,62],[195,63],[200,64],[204,62],[207,60],[209,57],[211,55],[214,53],[217,52]],
    [[162,50],[160,47],[159,44],[155,41],[153,39],[152,36],[149,34],[145,33],[141,31],[138,29],[136,26],[134,24],[134,22],[131,21]],
    [[138,69],[135,69],[131,70],[130,72],[130,74],[130,77],[130,79],[127,79],[123,80],[118,81]],
  ];
  // Wider walking lanes follow the new earth paths; the full illustrated
  // path is wider again, so the foot anchor does not sit on its grassy edge.
  const trailWidths=[2.2,2,2.1,2,1.8,1.35];
  const platforms=[
    // Dry southern reef rim and its northern rock approach.

 [[50.5,58.5],[53,57],[56,55.8],[58.5,56.5],[60.5,57.5],[61,59],[60.5,61],[58,62],[57,64],[56,65.5],[53,66.2],[52,65],[53,63],[52,61.5],[50.5,60]],
 [[33.5,77.5],[35.5,77],[36.5,78],[36.5,80],[34.5,80],[33.5,79]],
 [[46.5,66],[49,66.4],[51,67.5],[54,67],[57,68],[56,71],[57,73],[58,75],[57.5,77],[55,78],[52,78],[50,77],[48,77],[46.5,76],[44,75.7],[43.5,74],[45.5,73.4],[47,73.7],[48.5,72.4],[47,71],[46.5,70],[44,69.6],[44,68],[45.5,67.8]],
 [[49,76.5],[52,77],[54.5,79],[56,80],[54.5,82],[52,82.5],[50,83],[46,83.3],[43,84],[40,83.5],[36,82],[33.5,80],[34.5,78.5],[37,77.8],[39,77],[41.5,77],[43,78],[44,79.5],[47,80],[49,79.2],[49.8,78],[49,76.5]],
 [[25,69],[27.5,68.7],[28,69.5],[27.5,71],[27.3,72.2],[29,72.8],[32,73.7],[34,73.3],[36,73.8],[37,75],[35.5,76.5],[34.5,78.8],[32,78.7],[30,78],[28,76.7],[26.5,76.5],[24,75.8],[22,74.5],[22.5,72.8],[24,72],[25,71]],

    // Broad rock tops and their two dry entrances replace the old narrow
    // zigzag across the western tide pools. Water holes are excluded below.
    [[25,26.5],[28,26],[31,26.5],[35,26.2],[37,27.5],[40,27.5],[42.5,28.5],[45.5,27.5],[50,27],[53,28],[56,28.5],[57,29.5],[59,30],[59.5,31],[58.5,32.5],[57,32],[55.5,31.4],[52,31.4],[49,31.5],[48,33],[44,33.3],[41,34.5],[37,34.5],[34,34.7],[32,33.5],[31,32.5],[33,31],[34,30],[33,29.5],[30,29.3],[29,29],[27.5,30],[25,29.5],[25,28]],
    [[25.5,40.5],[28,39.8],[31,39.5],[33,39.8],[35,40.6],[38,41.2],[40,41.2],[41.5,41.3],[43,41],[44,40.5],[45,39],[47,38],[48.8,35],[50,34.5],[53,34.8],[54,35.5],[56,35.8],[57,36.5],[56,37.5],[58,38.8],[58,40],[56,40.6],[53,40.5],[50,40.7],[49,40],[48,40.2],[47,41],[47,42.5],[45,43.5],[44,44.5],[43,45],[42,45.5],[42.5,47],[44,47.8],[45,48.5],[44,49.3],[41,49.5],[40,48],[37,47],[34,46.5],[33,45],[30,45],[28,44.5],[26,43.3],[25,42]],
    [[33.5,44.5],[36,44],[39,44.5],[42,45.1],[45,45.3],[48,45.4],[50,46.1],[53,46.3],[55.5,47],[55,48.4],[52.5,49.1],[50,49],[49,50],[46.5,50.1],[44.5,49.4],[41,49.8],[38,48.7],[35,47.5],[33,46]],
    // Overlap the board end with the sandy approach. A hairline gap between
    // the two polygons caught fractional positions after a diagonal turn.
    [[58,31.5],[60.5,31.5],[62.5,33],[62.5,34.5],[66,36],[66,39.5],[63,40.2],[59.5,39.8],[57,38.5],[56,37.5],[55,36.5],[56.5,35],[57.5,34.5],[57.5,31.75]],
    // A continuous rock shelf extends west of the old x=25 cutoff.
    [[16,23.8],[18.5,23],[21,22.9],[21.3,24.5],[24.8,24.4],[26.5,24.8],
      [30.9,24.4],[32.7,25.5],[32.6,27.2],[26.8,28],[23.3,27.1],
      [21.9,26],[18,25.7],[16.1,25.4]],
    // The lookout is bounded by the south-east fence and the rock face.
    [[211,50],[216,49.4],[219.5,51],[219,54.4],[218.1,55.2],
      [215.8,55.3],[214,56.4],[209,56.8],[208.5,54]],
    // Use the steps west of the fenced bluff to reach the cove. The
    // previous extra trail passed directly over the cliff to the quay.
    [[92.6,78.8],[94.6,77],[98.3,77],[101,76],[104.6,76],[107,77.4],
      [110.6,78.1],[113.8,77.5],[116.5,76.6],[119.5,75.9],[123,75.9],
      [125.5,77],[128.6,77.4],[131.4,77.6],[133.5,79.3],[137.3,80.6],
      [137.6,83.2],[134.5,85.3],[132,87.4],[128.2,84.1],[125,82.2],
      [121.3,82.1],[117.6,82.1],[112,81.7],[106,80.4],[101,80.7],
      [96.8,81.1],[94.3,81.5],[94,80.3],[92.7,79.8]],
    // Extra width on the inside of the bend above the quay. The sandy
    // lane remains clear of the stacked supplies at its south-east end.
    [[146.8,70.4],[151,71.6],[153.5,73.9],[153.7,77.9],[151.5,80.6],
      [149.4,82.9],[148.3,84.5],[142,83.3],[141,82.5],[144.3,80.4],
      [147.4,76.7],[147.6,73.6],[145.8,72.8]],
    [[120,20],[125,18],[129,19],[133,20],[137,22],[139,25],[135,27],[130,26],[124,24],[120,23]],
    [[100,55],[104,54],[108,54],[114,55],[116,56.5],[119,58],[121,60],[118,61],[112,62],[107,61],[103,59],[100,56]],
    // The widened western road and junction are continuous ground. Thin
    // center-line corridors alone left invisible walls across this dirt.
    [[58,35.5],[60,35.8],[64,37],[68,38],[71,39.4],[73,40.5],[75.5,41.5],[77.5,43],[78.5,44.5],[79.5,47],[79.5,49.5],[82,52.5],[81,54.5],[76.5,54.5],[76.5,54],[75.9,53.05],[74.5,50],[74.5,47],[73,46.3],[71.5,45],[69,43.5],[67,41.8],[64,40.5],[60,39],[58,38],[56.5,37]],
    [[76.5,52.5],[79,52],[83,53],[89,53.5],[94,54],[99,55],[103.5,55.7],[108,55.5],[113,56.5],[117.5,58],[120,59.5],[120,61],[116,61.3],[112,61.5],[108,61.5],[104,61.5],[100,61.25],[98.5,61.25],[97,60.5],[96,60.25],[94.5,58.7],[94,58.25],[92.5,57.35],[91.8,57.35],[91.35,58.1],[90.5,58.1],[90,58.5],[88.5,59.2],[86,59.2],[84,59],[82.5,58.8],[81,59],[80,59.25],[78,60.7],[75,62.5],[72.5,63.8],[73.5,60.5],[75,58],[76,55]],
    // The western fork follows the dirt around the first tree crown (90.5–92.5, 57–58.5).
    // The shelter's southern verge dips around two separate tree crowns;
    // the open strip continues east at y=62 rather than ending at x=100.
    [[97.8,60],[100,60.2],[104,60.3],[110,60.4],[114,60.4],[116,61.6],[114,62.55],[111,62.55],[109,62.3],[107,61.8],[106,62.03],[102.5,62.03],[100,61.75],[98.5,61.45]],
    [[94.65,58.8],[96.5,59],[99.5,60.5],[99.5,61.15],[97.5,61.15],[95.5,61],[94.8,60.5]],
    // Follow both sides of the lamp road and the eastern lookout bend. These
    // sections widen at the stair landings and cannot be represented by a
    // single radius along their center lines.
    [[132,23.2],[136.5,22.8],[137.8,25.9],[139.9,28.3],[144.1,30.7],
      [148.7,32.4],[152.7,33.6],[154.4,35.1],[153.5,37.6],[152.9,39.2],
      [154.4,40.6],[157.4,41.2],[159.9,43.6],[160.9,46],[163.4,48.1],
      [163.8,49.4],[159,50.1],[157.2,46.2],[155.3,43],[152.7,41.9],
      [149.1,40],[148.8,37.6],[149,35.6],[147,34.6],[141.5,32.8],
      [137,30.3],[134.8,28],[133.8,25.8]],
    [[191,60.2],[196.4,61.5],[199.6,61.7],[202.8,60.4],[205,57.9],
      [206.4,54.5],[207.2,52.7],[211,50.7],[214,49.6],[217.5,49.9],
      [220,50.6],[219,53.7],[215.3,55.9],[211.6,56.1],[209.2,58.9],
      [207.5,62],[205.4,64.2],[203.5,66.4],[200.7,65.7],[198,65],
      [195,64.4],[191,63.8]],
    // The landing at the bottom of the lighthouse stairs and the fork
    // above the shelter widen to the edge of the sandy road.
    [[142,31],[146.5,31.1],[151,32.1],[155,33.5],[156.2,35.1],
      [154.1,37.5],[153.2,39.5],[150.2,39],[150.2,36.4],[148,34.8],[144,33.7]],
    [[127,58.2],[130,57.9],[135,56.8],[141,54.7],[148,51.5],
      [151,50.2],[150.2,52.6],[141.2,57.9],[133.4,61.7],[133,63.7],
      [135.7,65.6],[138.4,67.2],[136,68.8],[131.3,65.5],[129.2,62.8]]
  ];
  // The quay cap and the ferry deck are above water. Their posts, the
  // vertical seawall and the water beside the tapered ramp are outside it.
  const ferryDeck=[[123.6,98.1],[125.4,96.7],[126.8,96.9],[130.6,90.4],
    [132.6,88.1],[134.5,85.4],[139.3,82.5],[143.8,82.3],[148,83.2],
    [149.8,84.1],[149.8,86.8],[149.7,87.2],[141.5,85.9],[140.6,88.2],
    [137.8,90.1],[133.1,97.4],[132.5,99.2],[134.2,99.8],[134,101.1],
    [132.2,101.6],[124.6,100],[123.1,99.1]];
  const lighthouseBase=[[124.8,15.5],[135.5,15.5],[135.5,18.6],[133.6,19.5],
    [131.4,20],[128.3,19.8],[125,19]];
  // Between the painted road and the cliff, these branches protrude beyond
  // the rest of the canopy. A foot on the crown is not a road position.
  const shelterCrown=[[95.8,61.3],[96.3,60.95],[96.8,60.72],[97.35,60.62],[97.65,60.85],[97.8,61.4],[98.4,61.68],[98.4,62.5],[95.8,62.5]];
  const reefPools=[
// Southern pools stay water; walking follows the rock rim.

 [[28.5,69],[31,68.4],[34,69],[35.8,70.1],[35.8,72],[34,73],[31.5,73],[29.5,72],[28.3,71.3]],
 [[36.5,70.7],[39,70],[41.5,70.4],[43,71],[46.5,71.3],[46.8,72.5],[43,73.3],[42.8,75],[43.5,76],[40,76.4],[38,75.6],[37.8,73.5],[36.4,72.3]],
 [[36,66],[38.5,65.7],[41,66],[43.3,67],[43.2,68.5],[41,69.2],[38,69.3],[35.5,68.5]],
 [[44.1,77.8],[46,77.1],[48,77.3],[49,78],[48.3,79.8],[46.5,80.1],[44.8,79.7]],

    [[28.8,29.6],[30,29.25],[32,29.3],[33.2,29.85],[33.3,30.35],[32.5,30.7],[30,30.75],[28.7,30.3]],
    [[43,35.5],[44.5,35.25],[46.5,35.3],[47.2,36.1],[46.5,37.1],[44,37.25],[42.8,36.55]],
    [[38.6,40.1],[40,39.55],[42,39.65],[43.8,40],[44.5,40.9],[43.8,41.55],[41,41.8],[39,41.45]],
    [[42.5,42.6],[44,42.25],[46.5,42.4],[49,42.9],[51,43],[53,42.8],[55.5,43.1],[55.8,43.75],[54.5,44.25],[51,44.2],[49,44.75],[46.5,45],[44,44.65],[42.5,44]],
  ];
  // Short, visible plank bridges join the rock levels over their water gaps.
  const reefBridges=[{a:[53,30.5],b:[59,30.5],half:.9},{a:[38,43],b:[46,41],half:1.15}];
  // The old west side of the cove enclosed several metres of blue water.
  // Keep the cast contour distinct from the foot mask (cliffs are neither).
  const land=[
    [75,30],[90,26],[99,19],[114,15],[130,15],[143,21],[158,25],[164,34],
    [174,39],[181,37],[186,44],[200,46],[214,43],[223,50],[221,62],
    [218,68],[221,77],[216,84],[207,88],[201,86],[190,82],[188,86],
    [182,89],[184,93],[192,101],[195,111],[192,117],[182,116],[171,112],
    [162,108],[155,99],[154,93],[140,90],[135,87.9],[132,87.8],
    [129,85.6],[125,83],[120,82.7],[113,82.5],[105,81.7],[99,81.9],
    [94,83.5],[93.4,86],[90,86.1],[85.5,88],[87.4,94.8],[80,97],
    [73.8,102],[64,98],[59,93],[58,88],[50,92],[43,92],[36,89],
    [32,84],[25.3,82.3],[21.8,79],[14.4,75.1],[13,71.2],[20.5,68.4],
    [26.1,68.3],[24,64.1],[26,60],[31,57.5],[40.3,58],[44.3,62],
    [45.5,63],[47.9,63.4],[48,58],[51.4,55.8],[57.5,54.9],[56,52.7],
    [50.8,51],[42,51.6],[39.1,54.3],[31.7,50.2],[32.7,46.7],[25,46.5],
    [22,42],[24.5,39.5],[31,39.2],[36,40.7],[39,39.6],[45,39.3],
    [49,37.2],[48,34.6],[44.9,34.4],[41.4,38.2],[31,38.1],[29.5,33.1],
    [24,32.5],[20,29],[13,28.7],[11.6,25.6],[16.2,22],[22,22.8],
    [27,21.6],[33.9,25.6],[39,25.1],[42.5,28],[47,26.6],[55,27.3],
    [60,30.3],[63,28.4]
  ];
  function inside(x,y,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;}return hit;}
  function distance(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy,t=length?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/length)):0;return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);}
  const near=(a,b,r=6)=>Number.isFinite(a.x)&&Number.isFinite(a.y)&&Math.hypot(a.x-b.x,a.y-b.y)<=r;
  // Filter by bounds before testing individual edges. Held diagonals
  // and companion steps perform many fractional probes per frame.
  function contains(poly) {
    const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
    return (x,y)=>x>=left&&x<=right&&y>=top&&y<=bottom&&inside(x,y,poly);
  }
  const floors=platforms.map(contains),pools=reefPools.map(contains);
  const onDeck=contains(ferryDeck),onCrown=contains(shelterCrown),onTower=contains(lighthouseBase);
  const lanes=trails.flatMap((path,n)=>path.slice(1).map((b,i)=>{
    const a=path[i],r=trailWidths[n];
    const left=Math.min(a[0],b[0])-r,right=Math.max(a[0],b[0])+r;
    const top=Math.min(a[1],b[1])-r,bottom=Math.max(a[1],b[1])+r;
    return (x,y)=>x>=left&&x<=right&&y>=top&&y<=bottom&&distance(x,y,a,b)<=r;
  }));
  const inPool=(x,y)=>x<=56 && pools.some(hit=>hit(x,y));
  function walkable(x,y){
    if(!Number.isFinite(x)||!Number.isFinite(y)||x<2||x>238||y<2||y>133)return false;
    if(x<15||x>221||y<15||y>102)return false;
    if(onDeck(x,y))return true;
    // Neither the trail radius nor the quay landing extends through the
    // barrel at the east end of the stone quay or past the ferry planks.
    if(y>=88)return false;
    if(onCrown(x,y)||onTower(x,y))return false;
    if(x<=60&&y<=45&&reefBridges.some(p=>distance(x,y,p.a,p.b)<=p.half))return true;
    return !inPool(x,y) && (floors.some(hit=>hit(x,y)) || lanes.some(hit=>hit(x,y)));
  }
  const water=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=2&&x<=238&&y>=2&&y<=133&&(inPool(x,y)||!inside(x,y,land))&&!walkable(x,y);
  const names={cove:'潮風島・入り江',west:'潮風島・西の磯',east:'潮風島・東の潮目'};
  const areaAt=(x,y)=>x<85?'west':x>165?'east':'cove';
  const localeFor=type=>type==='cove'?'coast-sand':'coast-reef';
  function fishingWater(x,y,direction='up'){
    if(!walkable(x,y))return null;
    const [dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[direction]||[0,-1];
    for(let d=.5;d<=8;d+=.5)for(const slope of [0,-.1875,.1875,-.375,.375]){const px=x+dx*d-dy*slope*d,py=y+dy*d+dx*slope*d;if(water(px,py))return {zone:'sea',type:areaAt(x,y),x:px,y:py};}
    return null;
  }
  const fishingPoints=[{id:'cove',x:118,y:81,direction:'down'},{id:'west',x:27,y:69,direction:'left'},{id:'east',x:218,y:55,direction:'right'}];
  const base={cove:{aji:.2,kasago:.2,mebaru:.14,shirogisu:.16},west:{ishidai:.18,utsubo:.14,kasago:.2},east:{hiramasa:.18,kanpachi:.18,buri:.14,masaba:.12}};
  const spots=Object.entries(names).flatMap(([area,label])=>['shallow','mid','deep'].map(depth=>({id:`offshore-${area}-${depth}`,zone:'sea',depth,name:`${label}・${{shallow:'岸際',mid:'中層',deep:'深場'}[depth]}`,role:{cove:'岩陰のアカハタと砂底のホウライヒメジ',west:'イシガキダイと尾長グレのクロメジナ',east:'小さなタカベの群れとシマアジ・青物'}[area],weights:{...base[area]}})));
  const atPier=s=>s.mapRegion===id?near(s,entry,7):s.mapRegion==='village'&&near(s,harbor,5);
  function voyage(s,returning=false){
    if(!atPier(s)||s.boatActive||returning!==(s.mapRegion===id))return {ok:false,reason:'船着き場で船長に話しかけよう。'};
    if(!returning&&s.tournament)return {ok:false,reason:'大会が終わったら離島へ渡ろう。'};
    if(!returning&&(!Number.isFinite(s.money)||s.money<fare))return {ok:false,reason:`往復${fare}円が必要だよ。帰りの運賃も含まれている。`};
    if(!returning)s.money-=fare;
    Object.assign(s,returning?{mapRegion:'village',boatActive:false,...harbor}:{mapRegion:id,boatActive:false,...entry});
    return {ok:true,cost:returning?0:fare,minutes};
  }
  const images={},pending={};
  function imageFor(key){if(!images[key]&&typeof Image!=='undefined'){const im=images[key]=new Image();im.decoding='async';im.onload=()=>{if(pending[key])(key==='world'?paint:paintShip)(...pending[key]);};im.src=assets[key];}return images[key];}
  function paint(canvas,env={}){
    if(!canvas?.getContext)return;pending.world=[canvas,{...env}];const ctx=canvas.getContext('2d'),im=imageFor('world');ctx.save();ctx.imageSmoothingEnabled=false;
    if(im?.complete&&im.naturalWidth>0)ctx.drawImage(im,0,0,canvas.width,canvas.height);else{ctx.fillStyle='#145c7c';ctx.fillRect(0,0,canvas.width,canvas.height);}
    paintBridges(ctx,canvas.width,canvas.height);
    OutdoorLight.paint(ctx,canvas,env);ctx.restore();
  }
  function paintBridges(ctx,width,height){
    ctx.save();ctx.scale(width/240,height/135);
    for(const {a,b,half}of reefBridges){
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]);ctx.save();ctx.translate(...a);ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
      ctx.fillStyle='#463624';ctx.fillRect(-half-.18,-half-.18,length+half*2+.36,half*2+.36);
      ctx.fillStyle='#9a7446';ctx.fillRect(-half,-half,length+half*2,half*2);
      for(let x=-half,n=0;x<length+half;x+=.62,n++){ctx.fillStyle=n%2?'#af8652':'#be945d';ctx.fillRect(x,-half,Math.min(.49,length+half-x),half*2);ctx.fillStyle='#d2ab72';ctx.fillRect(x,-half,.1,half*2);}
      for(const side of [-1,1]){ctx.fillStyle='#655035';ctx.fillRect(-half,side*half-.09,length+half*2,.18);for(const x of [0,length/2,length]){ctx.fillStyle='#4b3927';ctx.fillRect(x-.14,side*(half+.18)-.26,.28,.52);ctx.fillStyle='#c29b61';ctx.fillRect(x-.1,side*(half+.18)-.26,.2,.12);}}
      ctx.restore();
    }ctx.restore();
  }
  function paintShip(canvas,left=false){
    if(!canvas?.getContext)return;pending.ship=[canvas,left];const ctx=canvas.getContext('2d'),im=imageFor('ship');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;
    if(!im?.complete||!im.naturalWidth)return;
    const box=left?[74,519,1365,484]:[127,12,1336,490];ctx.drawImage(im,...box,0,0,canvas.width,canvas.height);
  }
  if(typeof Image!=='undefined'){imageFor('world');imageFor('ship');}
  return {id,name,fare,minutes,harbor,entry,rest,lighthouse,assets,trails,platforms,land,names,spots,fishingPoints,near,walkable,water,areaAt,localeFor,fishingWater,atPier,voyage,paint,paintBridges,paintShip};
});
