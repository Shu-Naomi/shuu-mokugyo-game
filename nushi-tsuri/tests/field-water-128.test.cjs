const {test}=require('node:test');
const assert=require('node:assert/strict');
const Water=require('../field-water-252-128.js');
const {load}=require('./fixtures/current-game-scripts.cjs');
const M=load('mountain-region'),O=load('offshore-island'),C=load('coast-voyage'),V=load('village-reference');
const width=960,height=540;
const data=()=>new Uint8ClampedArray(width*height*4);
function blueMap() {
  const pixels=data();
  for(let k=0;k<pixels.length;k+=4) pixels.set([20,95,146,255],k);
  return pixels;
}
test('field reflections stay on water, including all nine maps, piers and bridges',()=>{
  const source=blueMap();
  for(const [region,cx,cy] of [
    ['village',106,60],['stream',109,72],['mountainPond',114,96],['mountainMarsh',91,71],
    ['wetland',111,63],['cave',115,101],['ruralCanals',138,62],['offshore',115,99],['coast',101,81]
  ]) {
    function water(x,y) {
      if(region==='village') return V.water(x,y);
      if(region==='offshore') return O.water(x,y)&&'sea';
      if(region==='coast') return C.water(x,y)&&'sea';
      const type=M.waterType(x,y,region);
      return type && (['stream','wetCreek','canalCurrent'].includes(type)?'river':'lake');
    }
    const scene=Water.surface(source,water,region,{period:'day',weather:'rain'});
    const bounds={left:cx*4-120,top:cy*4-68,right:cx*4+120,bottom:cy*4+68};
    const out=data(),state=Object.freeze({x:cx,y:cy,boatActive:region==='coast'});
    scene.paint(out,3.1,bounds,state,2);
    const next=data();
    scene.paint(next,3.5,bounds,state,2);
    let hits=0,changed=0;
    for(let y=bounds.top;y<bounds.bottom;y++)for(let x=bounds.left;x<bounds.right;x++){
      const k=(y*width+x)*4+3;
      if(!out[k] && !next[k]) continue;
      assert.ok(water((x+.5)/4,(y+.5)/4),region+' water at '+[x,y]);
      hits++;
      if(out[k]!==next[k]) changed++;
    }
    assert.ok(hits>20 && changed>15,region+' must animate');
  }
});
test('weather changes ripple patterns and reed-coloured pixels stay still',()=>{
  const source=blueMap(),bounds={left:150,top:85,right:310,bottom:212};
  for(let y=100;y<160;y++)for(let x=170;x<230;x++) source.set([150,130,35,255],(y*width+x)*4);
  function frame(weather,level) {
    const pixels=data();
    Water.surface(source,()=>'lake','mountainPond',{weather}).paint(pixels,4,bounds,{},level);
    return pixels;
  }
  const rain=frame('rain',2);
  assert.deepEqual(frame('rain',2),rain);
  assert.notDeepEqual(frame('sunny',2),rain);
  assert.notDeepEqual(frame('rain',1),rain);
  for(let y=100;y<160;y++)for(let x=170;x<230;x++) assert.equal(rain[(y*width+x)*4+3],0);
});
test('open-sea geometry work is capped and a moving boat leaves only a temporary wake',()=>{
  const bounds={left:32,top:90,right:340,bottom:300};
  let probes=0;
  const water=()=>{probes++;return 'sea';};
  const source=blueMap();
  const moving=Water.surface(source,water,'coast',{}),still=Water.surface(source,water,'coast',{});
  const boat=x=>Object.freeze({x,y:50,boatActive:true});
  moving.paint(data(),1,bounds,boat(40),2,200);
  assert.ok(probes>0&&probes<=200);
  const sample=(scene,time)=>{const pixels=data();scene.paint(pixels,time,bounds,boat(45),2);return pixels;};
  assert.notDeepEqual(sample(moving,1.2),sample(still,1.2));
  assert.deepEqual(sample(moving,3.45),sample(still,3.45));
});
