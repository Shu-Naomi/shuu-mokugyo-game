const currentScripts = require('./fixtures/current-game-scripts.cjs');
const path=require('node:path'),M=currentScripts.load('fish-motion');
const {runInNewContext}=require('node:vm'),fs=require('node:fs');
const reference={atob,ShuFishAdditions:currentScripts.load('fish-additions'),ShuFishCorrespondence:currentScripts.load('fish-correspondence'),ShuFishMotion:{
 profile:id=>({...M.profile(id),amplitude:0,fin:0})
}};
runInNewContext(fs.readFileSync(path.join(__dirname,'..',currentScripts.file('fish-art')),'utf8'),reference);

function projectedSilhouette(ctx,image,id,cells,frame,resolve){
 const A=reference.ShuFishArt,p=A.pose(id,cells,frame),target=p.target,heading=p.heading??0;
 A.draw(ctx,image,id,cells,frame,resolve,{swimFrame:0});
 const bytes=ctx.getImageData(0,0,448,224).data,counts=new Uint16Array(448);
 let left=448,right=-1;
 for(let i=0;i<448*224;i++){
  const alpha=bytes[i*4+3],column=i%448;
  if(alpha){left=Math.min(left,column);right=Math.max(right,column);}
  if(alpha>100)counts[column]++;
 }
 // Horizontal yaw changes column multiplicity. Each sampled source column
 // must contribute exactly its original number of occupied pixels.
 const theta=heading*Math.PI/6,cos=Math.cos(theta),headX=target[0]*448;
 const span=Math.max(1,cos>=0?headX-left-.5:right+.5-headX),profile=M.profile(id);
 const species=id==='oomejirozameOrange'?'oomejirozame':id;
 const stroke=M.pelagicStrokes[species];
 const load=stroke?.tankLoad||0;
 const amplitude=Math.min(.035*span,profile.amplitude)+(load?span*stroke.shortening*load*Math.abs(cos):0);
 const shoulder=load?stroke.shoulder:profile.shoulder,wave=load?stroke.wave:profile.wave;
 // Vertical translations of an intact column preserve its area. A paddling
 // fin also remaps a small patch *within* the column. Sample that patch on
 // the original silhouette to include exactly the exposed or hidden texels.
 const blade=({oomejirozame:[.41,56],akame:[.43,2],harisenbon:[.41,-19],
  minokasago:[0.59,50],matsukasauo:[0.51,-2],kanehira:[0.35,17],hasu:[0.36,25],biwamasu:[0.33,25],biwakoounamazu:[0.37,44],tachiuo:[0.32,5],tobiuo:[0.87,-60]})[species];
 const scullBeats=({harisenbon:2,minokasago:1,matsukasauo:2})[species];
 const sculls=Boolean(scullBeats);
 const bladeWidth=sculls ? .15 : .085;
 const band=sculls ? Math.min(32,Math.max(13,.16*span)) : Math.min(15,Math.max(5,.055*span));
 const centreY=blade?target[1]*224+blade[1]:0;
 const solid=(x,y)=> y>=0 && y<224 && bytes[(448*y+x)*4+3]>100 ? 1 : 0;

 return phase=>{
  const angle=phase*Math.PI/4;
  const finStroke=sculls?Math.sin(angle*scullBeats)*(5+5*load):Math.sin(angle)*(2.8+3*load);
  let expectedCount=0,minX=448,maxX=-1;
  for(let dx=0;dx<448;dx++){
   const rear=Math.min(1,Math.max(0,(cos>=0?headX-dx-.5:dx+.5-headX)/span));
   const tail=Math.max(0,(rear-shoulder)/(1-shoulder))**profile.falloff;
   const beat=Math.sin(angle-rear*wave);
   const horizontal=amplitude*tail*
    (cos*(.67*beat**2+.33*beat)+Math.sin(theta)*beat);
   const sx=Math.round(dx-horizontal);
   let occupied=counts[sx]||0;
   if(occupied && blade){
    const shift=finStroke*cos*cos*Math.max(0,1-Math.abs(rear-blade[0])/bladeWidth);
    if(Math.abs(shift)>.5)for(let y=Math.ceil(centreY-band);y<=centreY+band;y++){
     const v=(y-centreY)/band;
     const from=y-Math.round(shift*(1-v*v)**2);
     occupied+=solid(sx,from)-solid(sx,y);
    }
   }
   if(occupied){expectedCount+=occupied;minX=Math.min(dx,minX);maxX=Math.max(dx,maxX);}
  }
  return {count:expectedCount,width:maxX-minX+1};
 };
}
module.exports={projectedSilhouette,reference};
