'use strict';
// Run after installing the existing tests/ dependencies and FFmpeg with libwebp.
// Rebuild when the side drawings, measurements or texture preparation change.
// The renderer still works directly from the original sheets if one pack is lost.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {createRequire} = require('node:module');
const root = path.resolve(__dirname, '..');
const {createCanvas,loadImage} = createRequire(path.join(root,'tests/package.json'))('@napi-rs/canvas');
const version = '252-172';
const Art = require(path.join(root,'fish-art-'+version+'.js'));
const Plans = require(path.join(root,'fish-anatomy-'+version+'.js'));
const folder = 'assets/living-fish-'+version;
const W = 320;

// Store only those areas of the original art the moving fins sample.
// The rest is already present in the skin and median web layers.
function finColors(m,plan){
  const result = new Uint32Array(m.raw.length);
  function keep(x0,y0,x1,y1){
    const left=Math.max(0,Math.floor(x0)),right=Math.min(W,Math.ceil(x1)+1);
    for(let y=Math.max(0,Math.floor(y0));y<=Math.min(m.h-1,Math.ceil(y1));y++){
      result.set(m.raw.subarray(y*W+left,y*W+right),y*W+left);
    }
  }
  const fin=([x,y,u,v,r])=>keep(Math.min(x,u)-r-3,Math.min(y,v)-r-3,
    Math.max(x,u)+r+3,Math.max(y,v)+r+3);
  if(plan.wing)keep(35,0,252,82);
  else if(plan.plume)keep(84,98,248,239);
  else if(plan.vane){
    const points=plan.vane.filter((_,i)=>i%3!==0);
    keep(plan.vane[0]-2,Math.min(...points)-2,plan.vane.at(-3)+2,Math.max(...points)+2);
  }else if(plan.fin)fin(plan.fin);
  if(plan.pelvic)fin(plan.pelvic);
  if(plan.second)keep(0,0,m.start+1,m.h);
  return result;
}

// Never overwrite a live or shared texture in place.
function install(dest,bytes){
  if(fs.existsSync(dest)&&fs.readFileSync(dest).equals(bytes))return;
  const tmp=dest+'.new-'+process.pid;
  fs.writeFileSync(tmp,bytes,{flag:'wx'});
  fs.renameSync(tmp,dest);
}
async function build(){
  const dir=path.join(root,folder);
  fs.mkdirSync(dir,{recursive:true});
  const ctx=createCanvas(448,224).getContext('2d');
  const ids=Object.keys({...Art.species,...Art.aquarium}).filter(id=>Art.liveModel(id));
  // Keep every existing four-fish sheet stable when additional residents join.
  const late=['nekozame','mitsukurizame','tsukibai','hanagoromo','inahomori','nekozameOchre','mitsukurizameLilac',
    'nattereri','kawabatamoroko','hariyo','hotokedojo'];
  for(const id of late){
    const i=ids.indexOf(id);
    if(i<0)throw Error('Missing live model '+id);
    ids.splice(i,1);
  }
  ids.push('isakiAdult',...late);
  const index={},files=[];
  const sheetSize=4,columns=2;
  for(let start=0;start<ids.length;start+=sheetSize){
    const heights=new Array(columns).fill(0),tiles=[],assets=new Map();
    for(const key of ids.slice(start,start+sheetSize)){
      const id=key==='isakiAdult'?'isaki':key;
      const pathName=key==='isakiAdult'?'assets/aquarium-isaki-adult-v230.png':Art.assets(id)[0];
      if(!assets.has(pathName))assets.set(pathName,await loadImage(path.join(root,pathName)));
      const m=Art.prepareModel(ctx,assets.get(pathName),id);
      if(!m)throw Error('Empty fish texture for '+key);
      const layers=[m.skin,m.web,finColors(m,Plans[Art.liveModel(id)]),m.palate];
      for(const mask of [m.parr,m.vents])if(mask)layers.push(Uint32Array.from(mask,n=>(0xff000000|n*0x010101)>>>0));
      if(m.hammer)layers.push(m.hammer);
      const rows=layers.reduce((sum,a)=>sum+a.length/W,0);
      const col=heights.indexOf(Math.min(...heights)),x=col*W,y=heights[col];
      heights[col]+=rows;
      index[key]=[files.length,x,y,rows,m.h,m.scale];
      tiles.push({x,y,rows,layers});
    }
    const width=columns*W,height=Math.max(...heights);
    const sheet=createCanvas(width,height),g=sheet.getContext('2d');
    for(const {x,y,rows,layers} of tiles){
      const block=g.createImageData(W,rows);
      const pixels=new Uint32Array(block.data.buffer,block.data.byteOffset,rows*W);
      let offset=0;
      for(const layer of layers){pixels.set(layer,offset);offset+=layer.length;}
      g.putImageData(block,x,y);
    }
    let file=folder+'/fish-'+String(files.length+1).padStart(2,'0')+'.webp';
    const webp=execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-threads','1','-i','pipe:0',
      '-c:v','libwebp','-lossless','1','-compression_level','5','-quality','85','-frames:v','1',
      '-f','webp','pipe:1'],{input:sheet.toBuffer('image/png'),maxBuffer:8<<20});
    // An unchanged pack keeps its immutable URL and stays in the offline cache.
    const previous=file.replace(folder,'assets/living-fish-252-171');
    const oldPath=path.join(root,previous);
    if(fs.existsSync(oldPath)&&fs.readFileSync(oldPath).equals(webp)) file=previous;
    else install(path.join(root,file),webp);
    files.push([file,width,height]);
  }
  const lines=[
    '/* Generated with tools/build-fish-materials.cjs. File, x, y, rows, body height, projection scale. */',
    '(function(root){',
    "  'use strict';",
    '  const files=[',
    ...files.map(f=>'    '+JSON.stringify(f)+','),
    '  ];',
    '  const source={',
    ...Object.entries(index).map(([key,values])=>'    '+key+':'+JSON.stringify(values)+','),
    '  };',
    '  const sheets=Object.create(null);',
    '  for(const [key,[i,x,y,rows,h,scale]] of Object.entries(source)){',
    '    const [file,width,height]=files[i];',
    '    sheets[key]=Object.freeze({file,width,height,x,y,rows,h,scale});',
    '  }',
    '  Object.freeze(sheets);',
    "  if(typeof module==='object'&&module.exports)module.exports=sheets;",
    '  else root.ShuFishMaterials=sheets;',
    "})(typeof globalThis!=='undefined'?globalThis:this);",
    '',
  ];
  install(path.join(root,'fish-materials-'+version+'.js'),Buffer.from(lines.join('\n')));
  console.log(ids.length+' appearances, '+files.length+' lossless sheets');
}
build().catch(e=>{console.error(e);process.exitCode=1;});
