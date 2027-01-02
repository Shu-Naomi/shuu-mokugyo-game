'use strict';
// Check the authored plates, masks and packed layers for the current release.
const path=require('node:path'),assert=require('node:assert/strict');
const {createRequire}=require('node:module');
const base=path.resolve(__dirname,'..');
const {createCanvas,loadImage}=createRequire(path.join(base,'tests/package.json'))('@napi-rs/canvas');
const Art=require('./fixtures/current-fish-art.cjs');
const sheets=require('../fish-materials-252-172.js');
const plans=require('../fish-anatomy-252-172.js');
const keys=['itachizame','nekozame','mitsukurizame','torafuzame','tsukibai','hanagoromo',
  'inahomori','nattereri','kawabatamoroko','hariyo','hotokedojo'];
async function check(){
  for(const key of keys){
    const files=Art.assets(key);
    assert.deepEqual(files,['assets/fish-'+key+'-252-172.png'],key);
    const img=await loadImage(path.join(base,files[0]));
    const {width:w,height:h}=img;
    assert.equal(w,320,key);
    assert.equal(h,sheets[key].h,key+' rebuild packed layers');
    const c=createCanvas(w,h).getContext('2d');
    c.drawImage(img,0,0);
    const p=new Uint32Array(c.getImageData(0,0,w,h).data.buffer);
    const opaque=(x,y)=>p[Math.floor(x)+w*Math.floor(y)]>>>24;
    const colors=new Set(p);
    assert(colors.has(0)&&colors.size>=128&&colors.size<=257,key+' indexed skin');
    for(const color of colors)assert([0,255].includes(color>>>24),key+' blurry edge');
    for(let x=3;x<w-3;x++){
      let height=0;
      for(let y=0;y<h;y++)if(opaque(x,y))height++;
      assert(height>0,key+' detached across column '+x);
    }
    const s=plans[key].sections;
    for(let j=0;j<s.length-3;j+=3){
      const [x,y,z]=s.slice(j,j+3);
      assert(opaque(x,(y+z)/2),key+' broken spine at '+x);
    }
    if(key==='torafuzame'){
      // The adult's long caudal web narrows at the wrist and again at
      // the ventral notch just before the tip. No deep fork or lower lobe.
      const rim=x=>{
        const ys=Array.from({length:h},(_,y)=>y).filter(y=>opaque(x,y));
        assert.equal(ys.length,ys.at(-1)-ys[0]+1,'split caudal web at '+x);
        return {low:ys.at(-1),span:ys.length};
      };
      assert(s[0]/w>=.45&&s[0]/w<=.5,'zebra shark tail proportion');
      for(let x=1;x<=s[0];x++)rim(x);
      assert(rim(90).span>rim(s[0]).span*1.65,'flat caudal web');
      assert(rim(26).low>=rim(32).low+2&&rim(42).low>rim(32).low+2,'lost subterminal notch');
      assert(rim(12).span>3&&rim(12).span<8,'tapered tail tip');
    }
    if(key==='hanagoromo'){
      // Check both the distal pink anal fan and the water gap separating
      // it from the lighter pelvic fin in the 448px guide rendering.
      const paint=createCanvas(448,224).getContext('2d');
      assert(Art.drawPortrait(paint,img,key,()=>img));
      const data=paint.getImageData(0,0,448,224).data;
      let fan=0,gap=0;
      for(let y=164;y<175;y++)for(let x=202;x<219;x++){
        const i=4*(x+448*y);
        if(data[i]>data[i+1]+20&&data[i+3]>200)fan++;
      }
      for(let y=168;y<175;y++)for(let x=231;x<241;x++)if(data[4*(x+448*y)+3]===0)gap++;
      assert(fan>135,key+' missing anal fan '+fan);
      assert(gap>54,key+' fused anal and pelvic fins '+gap);
    }
  }
  for(const id of ['itachizameAmber','nekozameOchre','mitsukurizameLilac','torafuzamePearl']){
    assert.deepEqual(Art.assets(id),Art.assets(Art.liveModel(id)));
    assert.equal(sheets[id].h,sheets[Art.liveModel(id)].h);
  }
  return keys.length;
}
module.exports=check;
if(require.main===module)check().then(n=>console.log(n+' master sprites + 4 variants checked')).catch(e=>{
  console.error(e);process.exitCode=1;
});
