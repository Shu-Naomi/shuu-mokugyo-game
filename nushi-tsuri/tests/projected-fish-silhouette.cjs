// The same unanimated source drawing is the reference for every phase. This
// fixture does not reproduce the painter’s wave, perspective or fin equations.
const assert = require('node:assert/strict');
const current = require('./fixtures/current-game-scripts.cjs');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const motion = current.load('fish-motion');
const reference = {
  atob,
  ShuFishAnatomy: current.load('fish-anatomy'),
  ShuFishAdditions: current.load('fish-additions'),
  ShuAquariumMutations: current.load('aquarium-mutations'),
  ShuFishCorrespondence: current.load('fish-correspondence'),
  ShuFishMotion: {
    profile: id => ({...motion.profile(id), amplitude: 0, fin: 0}),
    articulate: (style, pose) => motion.articulate(style, {...pose, frame: 0, seconds: 0}),
  },
};
// The single-skin fish have no baked views. Compare their neutral 3D
// projection at the same angle and load, with time held at zero.
runInNewContext(readFileSync(join(__dirname, '..', current.file('fish-body')), 'utf8'), reference);
runInNewContext(readFileSync(join(__dirname, '..', current.file('fish-art')), 'utf8'), reference);

function silhouette(ctx) {
  const {width,height,data} = ctx.getImageData(0,0,448,224);
  let count=0, left=width, right=-1, edge=0;
  for (let i=3; i<data.length; i+=4) {
    if (data[i]<=100) continue;
    const n=(i-3)/4, x=n%width, y=Math.floor(n/width);
    count++; left=Math.min(left,x); right=Math.max(right,x);
    if (x<2 || x>width-3 || y<2 || y>height-3) edge++;
  }
  return {count,width:right-left+1,left,right,edge,bytes:Buffer.from(data)};
}

// Lateral motion changes projected length. The mean painted column height
// still measures whether the torso or fins have been lost along the way.
function checkCoverage(painted,neutral,label){
  const span=painted.width/neutral.width;
  const area=painted.count/neutral.count;
  const density=area/span;
  assert.equal(painted.edge,0,label+' clears the canvas margins');
  assert.ok(span>.75 && span<1.25,label+' projected span '+span.toFixed(3));
  assert.ok(area>.75 && area<1.25,label+' painted area '+area.toFixed(3));
  assert.ok(density>.82 && density<1.18,label+' mean painted column height '+density.toFixed(3));
}

// Follow the texture of each source column through the stroke. Starting the
// signature at the first opaque pixel lets us measure both X and Y travel:
// translating an intact tail up by 10px cannot masquerade as lateral motion.
function columnMarks(shape) {
  const width=448, height=224, data=shape.bytes, cols=[];
  for (let x=shape.left; x<=shape.right; x++) {
    let top=height, bottom=-1, hash=2166136261, count=0;
    for (let y=0; y<height; y++) {
      const at=(y*width+x)*4;
      if (data[at+3]<=100) continue;
      top=Math.min(top,y); bottom=y; count++;
      hash=Math.imul(hash^(y-top),16777619);
      hash=Math.imul(hash^data.readUInt32LE(at),16777619);
    }
    if (count>=4) cols.push({x,top,key:[count,bottom-top,hash>>>0].join('/')});
  }
  return cols;
}

function sourceMarks(shape) {
  const map=new Map();
  for(const mark of columnMarks(shape)) {
    if(!map.has(mark.key)) map.set(mark.key,[]);
    map.get(mark.key).push(mark);
  }
  return map;
}

function trackColumns(shape,source,head,tail,from,to) {
  const samples=[];
  let considered=0;
  for (const mark of columnMarks(shape)) {
    const along=(mark.x-head)/(tail-head);
    if(along<from || along>to) continue;
    considered++;
    const options=source.get(mark.key);
    if(options?.length!==1) continue;
    const original=options[0];
    samples.push({x:mark.x-original.x,y:mark.top-original.top,sourceX:original.x});
  }
  return {considered,samples};
}

function quantile(values,fraction) {
  if(!values.length) return 0;
  const sorted=[...values].sort((a,b)=>a-b);
  return sorted[Math.round((sorted.length-1)*fraction)];
}
const range=values=>Math.max(...values)-Math.min(...values);
module.exports={reference,silhouette,checkCoverage,sourceMarks,trackColumns,quantile,range};
