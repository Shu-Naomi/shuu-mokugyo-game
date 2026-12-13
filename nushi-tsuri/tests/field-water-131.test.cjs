'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {load}=require('./fixtures/current-game-scripts.cjs');
const Water=load('field-water'),Village=load('village-reference'),Mountain=load('mountain-region');
const Coast=load('coast-voyage'),Island=load('offshore-island');
const files={village:'assets/village-shop-signs-v252-73.png',coast:'assets/coast-world-v197.webp',offshore:Island.assets.world};
const W=960,H=540,full={left:0,top:0,right:W,bottom:H};

async function field(region){
  const file=files[region]||Mountain.regionData(region).asset;
  const art=await loadImage(path.join(__dirname,'..',file));
  const g=createCanvas(W,H).getContext('2d');
  g.drawImage(art,0,0,W,H);
  const raw=g.getImageData(0,0,W,H).data;
  function water(x,y){
    if(region==='village'){
      const type=Village.water(x,y);
      return type==='practice'?'lake':type;
    }
    if(region==='coast')return Coast.water(x,y)&&'sea';
    if(region==='offshore')return Island.water(x,y)&&'sea';
    const type=Mountain.waterType(x,y,region);
    return type&&(['stream','wetCreek','canalCurrent'].includes(type)?'river':'lake');
  }
  const scene=Water.surface(raw,water,region,{period:'day',weather:'sunny'});
  const state=Object.freeze({mapRegion:region,x:97,y:60,boatActive:false});
  function at(time,bounds=full){
    const out=new Uint8ClampedArray(raw.length);
    scene.paint(out,time,bounds,state,2);
    return out;
  }
  return {raw,at};
}

// Change in visible light after blending against the actual underlying pixel.
// Transparent RGB, and white painted on the same white, count as no movement.
function light(frame,raw,k){
  const delta=frame[k]-raw[k]+2*(frame[k+1]-raw[k+1])+frame[k+2]-raw[k+2];
  return delta*frame[k+3]/(4*255);
}

// Rectangles in the 960×540 field buffer. For whitewater check only the bright
// parts of the original art, so nearby glints cannot satisfy a waterfall test.
const maps={
  stream:{
    foam:[
      ['upper fall',504,25,26,38,170],['lower fall',480,62,35,43,290],
      ['rock step upstream of the angler',451,163,80,39,400],
      ['rapids immediately above the bridge',407,247,61,23,220],
      ['downstream ledge',367,375,83,45,490],['lower rapids',310,457,93,49,400]
    ],
    dry:[[355,274,192,29],[268,204,39,35],[759,201,74,25]]
  },
  ruralCanals:{
    foam:[['upper sluice',136,111,47,30,30],['mill',390,227,49,40,42],['small spillway',736,381,40,28,18]],
    dry:[[241,178,53,31]]
  },
  village:{
    water:[['lake',299,90,199,65,1350],['channel',389,183,32,95,95],['bay',135,454,130,67,1400]],
    dry:[[48,76,130,47],[379,296,48,22]]
  },
  mountainPond:{water:[['pond',325,195,205,83,1450]],dry:[[420,62,65,24]]},
  mountainMarsh:{
    foam:[['west fall',116,65,20,25,35],['north fall',151,27,25,39,55],['east fall',740,6,30,49,15]],
    water:[['marsh',395,134,96,54,470]],dry:[[189,256,579,46]]
  },
  wetland:{water:[['creek',395,274,77,128,410],['lily pond',152,118,144,90,1300]],dry:[[416,223,69,17]]},
  cave:{water:[['underground lake',304,158,198,161,1650]],dry:[[163,428,87,23]]},
  offshore:{foam:[['west reef',51,353,130,44,150],['east reef',642,415,142,67,200]],dry:[[400,107,47,29]]},
  coast:{
    foam:[['sand island surf',453,369,245,60,230]],water:[['open sea',59,44,342,101,4800]],
    dry:[[555,230,99,62]]
  }
};
for(const [region,{foam=[],water=[],dry}] of Object.entries(maps)){
  test(region+': moving field water respects solid scenery and repeats at the same clock',async()=>{
    const {at,raw}=await field(region);
    const saved=raw.slice();
    const a=at(.38),b=at(1.26);
    function check([label,x,y,w,h,min],white){
      let n=0;
      for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
        const k=(j*W+i)*4;
        if(white&&!(raw[k]>90&&raw[k+1]>150&&raw[k+2]>140))continue;
        if(Math.abs(light(a,raw,k)-light(b,raw,k))>8)n++;
      }
      assert.ok(n>=min,label+' moved '+n+' pixels, expected at least '+min);
    }
    for(const zone of foam)check(zone,true);
    for(const zone of water)check(zone,false);
    for(const [x,y,w,h] of dry)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
      const k=(j*W+i)*4+3;
      if(a[k]||b[k])assert.fail('water painted on solid scenery at '+[i,j]);
    }
    assert.deepEqual(at(.38),a,'replaying a frame must not depend on the preceding time');
    assert.deepEqual(raw,saved,'the original field stays intact');
  });
}

test('bright detail travels down both drops of the stream waterfall',async()=>{
  const {raw,at}=await field('stream');
  const bounds={left:435,top:0,right:557,bottom:120};
  const falls=[
    {x:503,y:25,w:24,h:33,scores:new Float64Array(19*9)},
    {x:484,y:69,w:24,h:25,scores:new Float64Array(19*9)}
  ];
  // The two jets tilt slightly to the left. Correlate changes between consecutive
  // frames along both axes to remove the fixed rock face and allow lateral drift.
  for(let phase=0;phase<5;phase++){
    const t=.65+phase*.37;
    const a=at(t-.08,bounds),b=at(t,bounds),c=at(t+.08,bounds);
    for(const {x,y,w,h,scores} of falls){
      for(let dy=-9;dy<=9;dy++)for(let dx=-4;dx<=4;dx++){
        let sum=0;
        for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++){
          const i=(row*W+col)*4,j=i+(dy*W+dx)*4;
          if(raw[i+1]<140||raw[i+2]<130)continue;
          sum+=(light(b,raw,i)-light(a,raw,i))*(light(c,raw,j)-light(b,raw,j));
        }
        scores[(dy+9)*9+dx+4]+=sum;
      }
    }
  }
  for(const {y,scores} of falls){
    const peak=scores.indexOf(Math.max(...scores));
    const drift=Math.floor(peak/9)-9;
    assert.ok(drift>=2 && drift<=8,'fall at y='+y+' moved '+drift+' rows in 80 ms');
  }
});

test('coast retries after fallback, then shares only the overlay with the garden',async()=>{
  const coast=createCanvas(1536,864),garden=createCanvas(1774,887);
  const reduced={matches:false};
  const doc={
    defaultView:{matchMedia:()=>reduced},
    getElementById:id=>id==='coastPixels'?coast:garden,
    createElement(){
      const node=createCanvas(1,1);
      node.setAttribute=()=>{};
      node.style={setProperty(k,v){this[k]=v;}};
      return node;
    }
  };
  let canvas,atHome=false,probes=0;
  const map={ownerDocument:doc,parentElement:{clientWidth:430,clientHeight:210},
    clientWidth:1536,clientHeight:864,append(c){canvas=c;c.parentElement=this;}};
  const yard={append:map.append};
  const state=Object.freeze({mapRegion:'coast',x:107,y:77});
  const renderer=Water.create({
    map,garden:()=>atHome&&yard,state:()=>state,environment:()=>({key:'day',period:'day'}),
    visible:()=>true,level:()=>2,water(x,y){probes++;return Coast.water(x,y)&&'sea';}
  });
  Coast.paint(coast);
  renderer.render(0);
  assert.equal(canvas,undefined,'the temporary beach must not become a reflection source');
  const draw=async(c,file)=>c.getContext('2d').drawImage(
    await loadImage(path.join(__dirname,'..',file)),0,0,c.width,c.height);
  await draw(coast,files.coast);
  renderer.render(600);
  assert.ok(canvas?.parentElement===map && probes>0 && probes<=640);
  const overlay=canvas;
  await draw(garden,'assets/player-home-exterior-v160.webp');
  atHome=true;probes=0;
  const frame=()=>canvas.getContext('2d').getImageData(0,0,W,H).data;
  for(let t=700;t<=1500;t+=100) renderer.render(t);
  assert.ok(overlay===canvas && canvas.parentElement===yard);
  const before=frame();
  renderer.render(1900);
  const after=frame();
  assert.equal(probes,0,'the garden never queries the field collision map');
  let lake=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const k=4*(y*W+x);
    if(x<200 && y<115 && before[k+1]!==after[k+1])lake++;
    if((y>=324||x>=362)&&after[k+3])assert.fail('water outside the garden lake');
  }
  assert.ok(lake>100);
  reduced.matches=true;
  renderer.render(2000);
  assert.equal(canvas.style.display,'none');
  reduced.matches=false;atHome=false;
  renderer.render(2200);
  assert.ok(canvas.parentElement===map && canvas.style.display==='block');
});
