'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const Art=require('./fixtures/current-fish-art.cjs');
const {loadTurnCoverage}=require('./fixtures/turn-coverage.cjs');

// The synchronous pose sweeps cannot wait for an image's onload mid-loop.
// Prime the exact production textures, as well as the original atlases.
async function prepareFightFrames(){
  const sources=new Set();
  for(const id of Object.keys(ShuFishArt.species)){
    const art=ShuFishArt.fightVariants[id]||id;
    for(const file of ShuFishArt.assets(art))sources.add(fishAtlasImage(file));
  }
  for(const sheet of Object.values(ShuFishMaterials))sources.add(fishSheetImage(sheet));
  sources.add(fishAtlasImage(ShuWhiteShark.lordAtlas));
  await Promise.all([...sources].map(image=>image.decode()));
  for(const image of sources){
    if(!image.naturalWidth||pendingFishPaints.get(image))throw Error('Unready fish image '+image.src);
  }
  window.readFightFrame=(id,heading)=>{
    const canvas=document.querySelector('#battleFish canvas');
    const {artSpecies,artVariant,artPaintKey,atlasKey,artSheet}=canvas.dataset;
    const label=id+'/'+heading;
    if(artSpecies!==id||!artPaintKey||artPaintKey!==atlasKey)throw Error('Stale fight frame '+label);
    const live=ShuFishArt.liveModel(artVariant);
    if(live&&artSheet!==fishMaterial(artVariant)?.file)throw Error('Missing fight skin '+label);
    const {width:w,height:h}=canvas;
    if(w!==h*2||w<448)throw Error('Unexpected fight resolution '+w+'x'+h);
    const pixels=canvas.getContext('2d').getImageData(0,0,w,h).data;
    let count=0,edge=0,area=0;
    for(let i=3;i<pixels.length;i+=4){
      const alpha=pixels[i];if(!alpha)continue;
      area++;
      if(alpha<=100)continue;
      count++;
      const p=i>>2,x=p%w,y=Math.floor(p/w);
      if(x<2||x>=w-2||y<2||y>=h-2)edge++;
    }
    const visible=count*(448/w)**2;
    if(live&&Number.isFinite(heading)&&visible<=3500){
      // Narrow fish can turn nearly edge-on. Check every pixel against
      // the hooked lip, including filaments that must stay connected.
      const pose=ShuFishArt.bodyPose(artVariant,7,heading,true);
      const [u,v]=ShuFishArt.fightLip(artVariant,pose);
      const start=Math.floor(u*w)+w*Math.floor(v*h),seen=new Uint8Array(w*h);
      if(!(pixels[start*4+3]>=150))throw Error('Detached lip '+label);
      const queue=[start];seen[start]=1;
      const offsets=[-w-1,-w,-w+1,-1,1,w-1,w,w+1];
      for(let i=0;i<queue.length;i++){
        const p=queue[i];
        if(p%w<2||p%w>=w-2||p<2*w||p>=(h-2)*w)throw Error('Clipped fish '+label);
        for(const d of offsets){
          const next=p+d;
          if(!seen[next]&&pixels[next*4+3]){seen[next]=1;queue.push(next);}
        }
      }
      if(queue.length!==area)throw Error('Disconnected fish '+label);
    }
    return {canvas,pixels,visible,edge};
  };
}

async function fightCoverage(){
  const atlas=await loadTurnCoverage(),profiles=new Map();
  // The thresher's tail swings behind its head. Keep the source-cell
  // check on the neutral projection, then compare each moving view with
  // that same angle, including the silhouette of the separate tail.
  const idThresher='onagazame',ctx=createCanvas(448,224).getContext('2d');
  const image=await loadImage(path.resolve(__dirname,'..',Art.species[idThresher].asset));
  const thresher=new Map();
  for(const heading of [2.5,2.75,3,3.25,3.5]){
    assert.ok(Art.draw(ctx,image,idThresher,7,heading,()=>image));
    const pixels=ctx.getImageData(0,0,448,224).data;
    let count=0;
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]>100)count++;
    atlas(idThresher,heading,count);
    thresher.set(heading,count);
  }
  return (id,heading,visible)=>{
    if(id===idThresher&&thresher.has(heading)){
      const ratio=visible/thresher.get(heading);
      assert.ok(visible>2000&&Math.abs(ratio-1)<.15,id+'/'+heading+' moving tail area '+ratio);
      return;
    }
    if(!Art.liveModel(Art.fightVariants[id]||id))return atlas(id,heading,visible);
    if(heading===0)profiles.set(id,visible);
    // Previously this compared a dynamic, foreshortened body with the
    // painted front cell of an unrelated flat atlas. Keep full broadside
    // coverage and the living-fish test's absolute area and lip checks.
    const front=Number.isFinite(heading)&&Math.abs(heading-3)<=1;
    const floor=front?Math.max(750,Math.min(3500,profiles.get(id)*.13)):3500;
    assert.ok(visible>floor,id+'/'+heading+' projected silhouette '+visible+' pixels, expected > '+floor);
  };
}
module.exports={prepareFightFrames,fightCoverage};
