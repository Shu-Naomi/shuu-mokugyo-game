(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ShuWorldLife=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
  // Geometry is opt-in and captured after village-reference.js loads.
  const reference = globalThis.ShuVillageReference?.enabled ? globalThis.ShuVillageReference : null;
 const art = {"buildings":[[117,9,548,455],[849,72,631,397],[54,503,767,464],[920,513,579,474]],"doorX":[.51,.71,.52,.48],"residents":[[[155,16,150,312],[506,16,166,312],[872,16,173,312],[1234,16,148,311]],[[154,353,135,320],[512,353,179,320],[857,353,183,320],[1243,353,128,320]],[[140,693,151,315],[508,693,184,315],[863,693,186,315],[1231,693,153,313]]]};
 // v252-35: size the valley buildings against their door openings, not roof
 // height. Keep door anchors on the south edge; collision uses these same sizes.
 const buildings=[
  {id:'stream-shop',region:'stream',kind:'shop',name:'サムの渓流売店',x:166,y:66.5,w:29,h:23,sprite:1,route:[[170,70],[168,68],[166,66.5]],line:'川のそばでも道具を補充できるぞ。いつもの品を見ていくか。'},
  {id:'stream-house',region:'stream',kind:'house',name:'尾根の民家',x:169.5,y:41,w:28,h:23,sprite:0,route:[[194,43],[185,42],[178,43],[169.5,41]],line:'川虫にハリ小なら、この辺りのカワムツも相手をしてくれるよ。'},
  {id:'pond-house',region:'mountainPond',kind:'house',name:'峠の釣り人の小屋',x:227,y:75,w:20,h:18,sprite:3,route:[[213,75],[217,75],[227,75]],line:'この池のヒメマスは中層から深場だ。川虫とハリ中を試してみな。'},
  {id:'marsh-house',region:'mountainMarsh',kind:'house',name:'葦守りの家',x:68,y:18,w:13,h:10,sprite:2,route:[[68,25],[68,18]],line:'葦が鳴る音を聞きながら暮らしているんだ。小魚の群れも、毎日少しずつ違うよ。'},
  {id:'wetland-shop',region:'wetland',kind:'shop',name:'サムの水郷売店',x:162,y:34,w:40,h:25.2,sprite:1,route:[[162,37],[162,34]],line:'水郷の散策も、エサの用意からじゃな。ゆっくり選んでいけ。'},
  {id:'wetland-house',region:'wetland',kind:'house',name:'水郷の民家',x:57,y:101,w:40,h:24.2,sprite:2,route:[[76,70],[77,78],[79,86],[80,95],[75,101.5],[68,103],[57,103],[57,101]],line:'洗濯物を干してから、睡蓮の池をひと回りしてきたところさ。'}
 ];
 const residents=[
  {id:'ferry-harbor',region:'village',name:'漁船の船長タツ',sprite:0,route:[[221,108],[221,108]],speed:1},
  {id:'ferry-island',region:'offshore',name:'漁船の船長タツ',sprite:0,route:[[135,91],[135,91]],speed:1},
  {id:'village-fisher',region:'village',name:'散歩中の釣り人',sprite:0,route:[[74,44],[89,44]],speed:1.4},
  {id:'village-greengrocer',region:'village',name:'買い物帰りの住人',sprite:1,route:[[70,81],[88,81]],speed:1.2},
  {id:'village-worker',region:'village',name:'仕事帰りの住人',sprite:2,route:[[164,82],[177,82]],speed:1.1},
  {id:'stream-fisher',region:'stream',name:'渓流の常連',sprite:0,route:[[151,71],[168,70]],speed:1.2},
  {id:'stream-worker',region:'stream',name:'橋を見回る住人',sprite:2,route:[[145,72],[153,72]],speed:1},
  {id:'pond-angler',region:'mountainPond',name:'池を眺める釣り人',sprite:0,route:[[116,108],[129,108]],speed:1.2},
  {id:'pond-resident',region:'mountainPond',name:'小屋の住人',sprite:2,route:[[214,75],[226,75]],speed:.9},
  {id:'marsh-resident',region:'mountainMarsh',name:'葦守りの住人',sprite:1,route:[[66,24],[79,25]],speed:1.1},
  {id:'marsh-fisher',region:'mountainMarsh',name:'沼の釣り人',sprite:0,route:[[132,108],[144,110]],speed:.9},
  {id:'wetland-resident',region:'wetland',name:'水郷の住人',sprite:1,route:[[46,70],[68,71]],speed:1.1},
  {id:'wetland-worker',region:'wetland',name:'売店帰りの住人',sprite:2,route:[[149,39],[164,36]],speed:1}
 ];
 if(reference)for(const resident of residents){const route=reference.npc.residentRoutes[resident.id];if(route)resident.route=route.map(p=>[...p]);}
 const rect=(x,y,b)=>x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom;
 function centerX(b){return b.x+(.5-(art.doorX?.[b.sprite]??.5))*b.w;}
 function footprint(b){
  // The wetland buildings use the full sprite width. Their edge props meet the
  // ground beside the facade; the higher roof can overhang the path behind.
  const wetland=b.region==='wetland',cx=centerX(b);
  const halfWidth=b.w*(wetland ? .46 : .36),depth=b.h*(wetland ? .46 : .64);
  return {left:cx-halfWidth,right:cx+halfWidth,top:b.y-depth,bottom:b.y-1.5};
 }
 const solid=(x,y,region)=>buildings.some(b=>b.region===region&&rect(x,y,footprint(b)));
 // Ease the camera up near the two large facades. Keep the doorway and
 // player in view even when a short landscape screen cannot fit the roof.
 function wetlandCameraTop(x,y,viewHeight,topMargin){
  const centered=y-viewHeight/2;
  let lift=0;
  for(const b of buildings){
   if(b.region!=='wetland')continue;
   const distanceToDoor=Math.hypot(x-b.x,y-b.y);
   const t=Math.max(0,Math.min(1,(26-distanceToDoor)/20));
   const roofTop=b.y-b.h;
   const needed=Math.max(0,centered+topMargin-roofTop);
   lift=Math.max(lift,t*t*(3-2*t)*Math.min(needed,viewHeight*.28));
  }
  return centered-lift;
 }
 function distance(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy,t=length?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/length)):0;return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);}
 const access=(x,y,region)=>buildings.some(b=>b.region===region&&b.route.slice(1).some((p,i)=>distance(x,y,b.route[i],p)<=(region==='wetland'?3.3:1.8)));
 function nearby(state){if(state.direction!=='up')return null;return buildings.filter(b=>b.region===state.mapRegion&&Math.abs(state.x-b.x)<=3.8&&state.y>footprint(b).bottom&&state.y<=b.y+4.5).sort((a,b)=>Math.hypot(state.x-a.x,state.y-a.y)-Math.hypot(state.x-b.x,state.y-b.y))[0]||null;}
 function moveTarget(x,y,direction,stride,walkable,fineFooting=false){
  const delta={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[direction];
  if(!delta||!Number.isFinite(stride)||stride<=0||!walkable(x,y))return {x,y};
  // The village's narrow stone pier turns between whole-unit coordinates.
  // Keep the same swept samples and allow each safe quarter-step to count.
  const increment=fineFooting ? 0.25 : 1;
  const samples=fineFooting?[1]:[.25,.5,.75,1];
  const [dx,dy]=delta;
  for(let i=0;i<stride;i+=increment){
   const step=Math.min(increment,stride-i);
   if(!samples.every(t=>walkable(x+dx*step*t,y+dy*step*t)))break;
   x+=dx*step;y+=dy*step;
  }
  return {x,y};
 }
 function residentPose(person,elapsed=0,reduced=false){
  const a=person.route[0],b=person.route[1],length=Math.hypot(b[0]-a[0],b[1]-a[1]),travel=length/Math.max(.1,person.speed),phase=reduced?0:Math.max(0,elapsed)/1000%(travel*2+6);
  const outward=phase<3+travel,amount=phase<3?0:phase<3+travel?(phase-3)/travel:phase<6+travel?1:1-(phase-6-travel)/travel;
  return {x:a[0]+(b[0]-a[0])*amount,y:a[1]+(b[1]-a[1])*amount,facing:outward?(b[0]>=a[0]?'right':'left'):(b[0]>=a[0]?'left':'right'),frame:reduced||phase<3||phase>=3+travel&&phase<6+travel?0:[0,1,0,2][Math.floor(elapsed/170)%4]};
 }
 function greeting(b,env){
  if(env.weather==='rain')return b.id==='wetland-house'?'今日は洗濯物をしまって、家で雨音を聞いているよ。少し雨宿りしていきな。':'雨の山道は静かだね。ここでひと息ついていきな。';
  if(env.period==='night')return '灯りを見つけて来たのかい。夜の水辺は静かだね。ここで少し休んでいきな。';return b.line;
 }
 const preparedGraphics=new WeakMap();
 function graphic(ctx,image,box){
  let bank=preparedGraphics.get(image);if(!bank){bank=new Map();preparedGraphics.set(image,bank);}const key=box.join(',');if(bank.has(key))return bank.get(key);
  const canvas=ctx.canvas.ownerDocument?.createElement('canvas')||new ctx.canvas.constructor(box[2],box[3]);canvas.width=box[2];canvas.height=box[3];const painter=canvas.getContext('2d');painter.drawImage(image,...box,0,0,box[2],box[3]);
  const pixels=painter.getImageData(0,0,box[2],box[3]);for(let n=3;n<pixels.data.length;n+=4)if(pixels.data[n]<48)pixels.data[n]=0;painter.putImageData(pixels,0,0);bank.set(key,canvas);return canvas;
 }
 function drawBuilding(canvas,image,index){
  const box=art.buildings[index];if(!image?.complete&&!image?.width||!box)return false;const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;
  const tile=graphic(ctx,image,box),scale=Math.min(canvas.width/box[2],canvas.height/box[3]),w=box[2]*scale,h=box[3]*scale;ctx.drawImage(tile,(canvas.width-w)/2,canvas.height-h,w,h);return true;
 }
 function drawResident(canvas,image,index,pose){
  const boxes=art.residents[index],box=boxes?.[pose.frame];if(!image?.complete&&!image?.width||!box)return false;const ctx=canvas.getContext('2d'),scale=Math.min(80/Math.max(...boxes.map(b=>b[2])),116/Math.max(...boxes.map(b=>b[3])));
  ctx.clearRect(0,0,96,128);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#18332655';ctx.beginPath();ctx.ellipse(48,127,17,1,0,0,Math.PI*2);ctx.fill();ctx.save();if(pose.facing==='left'){ctx.translate(96,0);ctx.scale(-1,1);}ctx.drawImage(graphic(ctx,image,box),48-box[2]*scale/2,126-box[3]*scale,box[2]*scale,box[3]*scale);ctx.restore();return true;
 }
 function create({map,state,environment,visible,walkable}){
  const document=map.ownerDocument,layer=document.createElement('div');layer.id='worldLifeLayer';layer.className='world-life-layer';map.append(layer);const images={},records=new Map();let region='',last=-Infinity;
  function image(name){if(!images[name]){const img=new Image();images[name]=img;img.onload=()=>render(performance.now(),true);img.src=name==='settlement-buildings'?'assets/settlement-buildings-sam-signs.png':'assets/'+name+'-v238.png';}return images[name];}
  function add(id,kind,definition){const node=document.createElement('div');node.className='world-life-'+kind;node.dataset.worldLife=id;node.setAttribute('role','img');node.setAttribute('aria-label',definition.name);const canvas=document.createElement('canvas');canvas.width=kind==='building'?512:96;canvas.height=kind==='building'?Math.round(512*definition.h/definition.w):128;node.append(canvas);layer.append(node);const record={node,canvas,definition,pose:null,position:null,clock:0,tick:performance.now()};records.set(id,record);return record;}
  function paintBuilding(record,env){
   const b=record.definition,im=image('settlement-buildings');
   if(!im.complete||!im.naturalWidth)return;
   drawBuilding(record.canvas,im,b.sprite);
   record.node.style.width=b.w/240*100+'%';
   record.node.style.height=b.h/135*100+'%';
   record.node.style.left=centerX(b)/240*100+'%';
   record.node.style.top=b.y/135*100+'%';
   record.node.style.filter=env.period==='night'?'brightness(.64) saturate(.85)':env.period==='evening'?'sepia(.12) brightness(.9)':'';
  }
  function paintResident(record,pose){const im=image('village-residents');if(im.complete&&im.naturalWidth)drawResident(record.canvas,im,record.definition.sprite,pose);}
  // Place the footing inside the same stacking context as the facade, so
  // the building, its contact shadow and its steps always sort together.
  function footing(record){
    const {node,definition:b}=record;
    const pad=document.createElement('canvas');
    pad.width=272;pad.height=42;
    pad.setAttribute('aria-hidden','true');
    pad.style.cssText='position:absolute;z-index:-1;left:-3.125%;width:106.25%;height:'+
      (42*b.w/256/b.h*100)+'%;bottom:'+(-12*b.w/256/b.h*100)+'%;pointer-events:none';
    node.prepend(pad);
    const g=pad.getContext('2d'),shop=b.kind==='shop',marsh=b.region==='wetland';
    const door=8+Math.round(256*art.doorX[b.sprite]);
    const stone=['#655241','#675d4b','#867560','#847863','#766a54'];
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    for(let i=0;i<5;i++){
      g.fillStyle='#20190626';
      g.beginPath();g.ellipse(136,25,135-i*3,13-i*1.55,0,0,Math.PI*2);g.fill();
    }
    // Retaining course with staggered joints, moss and a lit top edge.
    const end=marsh?3:2;
    const inset=shop?0:b.sprite===0?19:6;
    for(let row=0;row<end;row++){
      for(let x=13+inset+row%2*5;x<248-inset;){
        const width=10+(x*23+row*7)%8,y=29-row*6;
        if(Math.abs(x+width/2-door)>(shop?36:29)){
          rect(x-1,y-6,width+1,7,'#372f26');
          rect(x,y-5,width-1,5,stone[(x+row)%5]);
          rect(x+1,y-5,width-3,1,'#b9a47e');
          rect(x+2,y-4,width-4,1,'#948164');
          if(x%4===1)rect(x+1,y-1,4,2,'#595d32');
        }
        x+=width;
      }
    }
    if(marsh){
      // Piles carry the projecting end of the deck above the reed bed.
      for(const x of [15,55,242]){
        rect(x,15,7,19,'#39291e');rect(x+1,15,4,17,'#7e5836');
        rect(x+1,22,1,9,'#ba8750');rect(x,27,7,2,'#453832');
      }
    }
    for(const [x,w] of [[10+inset,door-47-inset],[door+37,225-door-inset]]){
      rect(x,19,w,6,'#39251a');rect(x,20,w,2,'#8b603a');
      rect(x,24,w,3,'#1c1b174d');
    }
    // Compressed dirt under the threshold; preserve the painted path beyond.
    for(let i=0;i<50;i++){
      const x=door-35+i*31%71,y=31+(i*i*3+i)%9;
      rect(x,y,i%3+1,1,['#633e2366','#efc98366','#eab3664a'][i%3]);
    }
  }
  function render(now=performance.now(),force=false){
   if(!force&&now-last<150)return;last=now;const s=state(),env=environment();layer.hidden=!visible();if(layer.hidden)return;
   if(region!==s.mapRegion){region=s.mapRegion;records.clear();layer.replaceChildren();for(const b of buildings.filter(b=>b.region===region))footing(add(b.id,'building',b));for(const p of residents.filter(p=>p.region===region))add(p.id,'resident',p);}
   const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   for(const record of records.values()){
    const d=record.definition;
    if(d.kind){
     // A visitor standing on either wetland doorstep is in front of its wall.
     const frontY=d.region==='wetland'?footprint(d).bottom:d.y;
     record.node.style.zIndex=frontY>s.y?'6':'2';
     const key=env.period;
     if(record.pose!==key){paintBuilding(record,env);if(images['settlement-buildings']?.complete)record.pose=key;}
     continue;
    }
    const delta=Math.max(0,Math.min(250,now-record.tick));record.tick=now;record.node.hidden=env.period==='night';if(record.node.hidden)continue;
    let pose=residentPose(d,record.clock+delta,reduced);if(!walkable(pose.x,pose.y)||record.position&&Math.hypot(pose.x-s.x,pose.y-s.y)<4.5)pose={...(record.position||residentPose(d,0,true)),frame:0};else record.clock+=delta;
    record.position=pose;record.node.style.left=pose.x/240*100+'%';record.node.style.top=pose.y/135*100+'%';record.node.style.zIndex=pose.y>s.y?'6':'4';const key=pose.frame+':'+pose.facing;if(record.pose!==key){paintResident(record,pose);if(images['village-residents']?.complete)record.pose=key;}
   }
  }
  return {render,layer,dispose:()=>layer.remove()};
 }
 return {art,buildings,residents,footprint,wetlandCameraTop,solid,access,nearby,moveTarget,residentPose,greeting,drawBuilding,drawResident,create};
});
