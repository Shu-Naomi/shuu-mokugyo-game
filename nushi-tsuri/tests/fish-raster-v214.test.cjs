const {test}=require('node:test'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas'),Art=require('./fixtures/current-fish-art.cjs');
const boxes=Art.groups.swimmers.boxes.slice(0,8);
function original(shift=0){
 const atlas=createCanvas(1280,1280),ctx=atlas.getContext('2d');
 const colors=boxes.map((box,i)=>[30+i*23+shift,50+i*17,220-i*19]);
 boxes.forEach((b,i)=>{ctx.fillStyle=`rgb(${colors[i]})`;ctx.fillRect(...b);});
 return {atlas,colors};
}
function palette(ctx){
 const data=ctx.getImageData(0,0,448,224).data,colors=new Set();let visible=0;
 for(let i=0;i<data.length;i+=4)if(data[i+3]>100){visible++;colors.add(Array.from(data.slice(i,i+3)).join(','));assert.equal(data[i+3],255,'opaque scales do not become translucent');}
 assert.ok(visible>3500);return colors;
}
test('turns and partial-open mouths use one intact original without mixed scales or doubled translucent anatomy',()=>{
 const {atlas,colors}=original(),ctx=createCanvas(448,224).getContext('2d');
 for(let n=0;n<=24;n++){
  const frame=n/4,heading=Math.min(6,Math.floor(frame+.5)),cell=heading===6?0:heading;
  Art.draw(ctx,atlas,'bass',7,frame);
  assert.deepEqual([...palette(ctx)],[colors[cell].join(',')],`clean turn ${frame}`);
 }
 Art.draw(ctx,atlas,'bass',3,1);
 assert.deepEqual([...palette(ctx)],[colors[7].join(',')],'the static mouth pose uses one authored cell');

 // The live jaw hinges on the same swimming body when a fish bites a lure.
 const motion={swimFrame:2};
 Art.draw(ctx,atlas,'bass',8,0,null,motion);
 assert.deepEqual([...palette(ctx)],[colors[0].join(',')]);
 const closed=ctx.getImageData(0,0,448,224).data;
 Art.draw(ctx,atlas,'bass',3,1,null,motion);
 const opened=ctx.getImageData(0,0,448,224).data;
 palette(ctx); // Every visible scale must still be opaque.
 const [lipX,lipY]=Art.fightLip('bass',Art.pose('bass',3,1,true));
 let jawPixels=0;
 for(let i=0;i<closed.length;i+=4){
  if(closed[i]===opened[i]&&closed[i+1]===opened[i+1]&&closed[i+2]===opened[i+2]&&closed[i+3]===opened[i+3])continue;
  const x=(i/4)%448,y=Math.floor(i/1792);
  assert.ok(Math.abs(x-lipX*448)<=42 && Math.abs(y-lipY*224)<=36,'only the jaw moves or gains shading');
  jawPixels++;
 }
 assert.ok(jawPixels>0,'the moving mouth is visibly open');
 for(const phase of [1.1,2.4,5.6]){Art.draw(ctx,atlas,'bass',8,phase);assert.deepEqual([...palette(ctx)],[colors[0].join(',')],'tail has no overlapping resampled strips');}
});
test('a turn cache never substitutes a frame from another source image',()=>{
 const a=original(),b=original(7),ctx=createCanvas(448,224).getContext('2d');
 Art.draw(ctx,a.atlas,'bass',7,1.25);assert.deepEqual([...palette(ctx)],[a.colors[1].join(',')]);
 Art.draw(ctx,b.atlas,'bass',7,1.25);assert.deepEqual([...palette(ctx)],[b.colors[1].join(',')]);
});
