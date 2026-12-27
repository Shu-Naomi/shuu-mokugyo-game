const test=require('node:test'),assert=require('node:assert/strict');
const {boot,seed}=require('./game-harness.cjs');
test('Shu keeps overlapping signs, distinct catch gestures and short species-first sequences',()=>{
 const a=boot({...seed(),soundEnabled:false}), w=a.window;
 try{
  const {reaction:r,sensor}=w.ShuCompanion;
  for(const cue of ['back','hide','wag']){
   const sign=sensor(cue,{battle:{specimen:{tierId:'giant'}},shark:true,form:{}},340);
   assert.ok(sign.mark&&sign.walk&&sign.wag&&sign.ear>0);
  }
  const white={id:'hoojirozame',tier:'giant',record:true,mutation:true};
  assert.equal(sensor('hide',{},0).startle,1);
  assert.ok(sensor('hide',{},1550).peek>.9);
  assert.ok(sensor('hide',{},2600).peek===0);
  assert.ok(r(white,250).peek>0);assert.ok(r(white,1150).walk);
  assert.ok(r(white,1890).shake);assert.equal(r(white,2700).mode,'bonus');
  assert.equal(r(white,3200),null);
  for(const [d,mode] of [[{},'happy'],[{miss:true},'miss'],[{first:true},'first'],[{record:true},'record'],[{shark:true},'relief'],[{nushi:true},'nushi'],[{tier:'giant'},'giant']]){
   assert.equal(r(d,330).mode,mode);assert.equal(r(d,3600),null);
  }
  assert.ok(r({mutation:true},210).mark);assert.ok(r({tier:'large'},140).ear);
  assert.ok(r({record:true},430).front&&!r({record:true},1450).front);
 }finally{a.dispose()}
});
test('real catch, one dismissal, no additional resource costs, immediate cancellation, loss and explicit exit',()=>{
 const a=boot({...seed(),dogFollowing:true,soundEnabled:false}), w=a.window;
 try{
  const ev=s=>w.eval(s);
  ev("lakeEffects.reward=2;cast(fishingSpots[0]);beginFishing();pick=()=>fish.find(row=>row.id==='hoojirozame');battle.cast=72;launchSurfaceCast();settleSurfaceCast();clearInterval(timer);caught()");
  assert.ok(ev('$("#catchCard").classList.contains("show") && !battle && shoreTicket.reaction.id==="hoojirozame"'));
  const stock=()=>ev('JSON.stringify([s.money,s.gameMinutes,s.baits,s.caught])');
  const before=stock();
  ev('$("#catchClose").click();companionFrame(true)');
  assert.equal(ev('battle.phase'),'prep');assert.equal(ev('shoreTicket'),null);
  ev('var heldBattle=battle;hideCatchCard();save()');assert.ok(ev('battle===heldBattle'));
  assert.equal(stock(),before);assert.equal(ev('JSON.stringify(s).includes("shoreTicket")'),false);
  ev('beginFishing();clearInterval(timer)');assert.equal(ev('battle.phase'),'cast');
  ev('wait()');assert.equal(ev('battle.phase'),'prep');assert.equal(stock(),before);
  ev('beginFishing();battle.cast=72;launchSurfaceCast();settleSurfaceCast();clearInterval(timer);breakFishingLine("糸切れ")');
  assert.equal(ev('battle.phase'),'prep');assert.ok(!ev('$("#pull").parentElement.inert'));
  ev('cancelFishingPreparation()');assert.equal(ev('battle'),null);
  assert.deepEqual(a.errors,[]);
 }finally{a.dispose()}
});
test('dog taps give a paw, never replace the overlapping shark cue and leave fishing inputs available',()=>{
 const a=boot({...seed(),soundEnabled:false,dogFollowing:true}), w=a.window;
 try{
  w.eval('lakeEffects.reward=2;cast(fishingSpots[0]);companionFrame(true)');
  const layer=w.document.querySelector('#castFishSigns');
  layer.getBoundingClientRect=()=>({width:640,height:layer.height/2,left:0,top:0});
  const tap=()=>{
   const [clientX,clientY]=w.eval('[(pixelCastModel.box.x+107*pixelCastModel.box.scale)*640/$("#castActor").width,(pixelCastModel.box.y+78*pixelCastModel.box.scale)*640/$("#castActor").width]');
   w.document.querySelector('#fishScene').dispatchEvent(new w.MouseEvent('click',{clientX,clientY,bubbles:true}));
  };
  // Start the clock before the event. The handler itself renders a frame,
  // whose cost on a busy test runner must not use up the greeting.
  w.eval('var nowT=Date.now(); Date.now=()=>nowT');
  tap();w.eval('nowT+=220;companionFrame(true)');
  assert.equal(layer.dataset.pose,'paw');
  w.eval("beginFishing();pick=()=>fish.find(row=>row.id==='hoojirozame');battle.cast=72;launchSurfaceCast();battle.specimen.tierId='giant';settleSurfaceCast();clearInterval(timer);nowT+=770;companionFrame(true)");
  tap();w.eval("nowT+=220;companionFrame(true)");assert.equal(layer.dataset.pose,'hide');
  w.eval("wait();beginFishing();clearInterval(timer)");assert.equal(w.eval("battle.phase"),"cast");assert.deepEqual(a.errors,[]);
 }finally{a.dispose()}
});
test('validated trail steps drive walk / trot / stop and idle without fish RNG',()=>{
 const a=boot({...seed(),soundEnabled:false,dogFollowing:true}),w=a.window;
 try{
  const dog=w.document.querySelector('#dogSprite'),now=Date.now();
  let progress=0;
  const m={path:[{x:0,y:0,offset:0},{x:1,y:1,offset:.5},{x:1,y:5,offset:1}],animation:{effect:{getComputedTiming:()=>({progress})}}};
  const tick=(t,f)=>{progress=f;w.ShuCompanion.map(dog,m,now+t);return dog.dataset.pose};
  w.Math.random=()=>{throw Error('unexpected roll')};
  assert.equal(tick(10,0),'walk');assert.equal(tick(120,.17),'walk');
  assert.equal(tick(190,.59),'trot');assert.equal(tick(260,.88),'trot');
  assert.equal(tick(350,1),'stop');assert.equal(tick(660,1),'sit');
  const seen=new Set();
  for(let t=700;t<140000;t+=250)seen.add(tick(t,1));
  assert.ok(seen.has('down')&&seen.has('sit')&&seen.size>=5,[...seen].join(','));
 }finally{a.dispose()}
});
test('original casting stance and seated face stay true to the Shu sprite sheets',async()=>{
 const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
 const root=require('node:path').join(__dirname,'..'),scope={Path2D};
 require('node:vm').runInNewContext(require('node:fs').readFileSync(root+'/'+require('./fixtures/current-game-scripts.cjs').file('shu-companion'),'utf8'),scope);
 const [idle,walk]=await Promise.all(['dog-idles','shuu-walk'].map(name=>loadImage(root+'/assets/'+name+'.png')));
 scope.ShuCompanion.bind(()=>({idle,walk}));
 function pixels(paint,region=[0,0,320,320]){
  const c=createCanvas(320,320).getContext('2d');
  paint(c);
  return Buffer.from(c.getImageData(...region).data);
 }
 const frame=(pose,region)=>pixels(c=>scope.ShuCompanion.draw(c,pose),region);
 const aim=pixels(c=>c.drawImage(walk,640,320,320,320,0,17,320,320));
 assert.ok(aim.equals(frame({side:1,mode:'aim'})));
 const face=[110,22,100,105];
 assert.ok(pixels(c=>c.drawImage(idle,0,0),face).equals(frame({},face)));
 const seated=frame({});
 for(const pose of [{paw:1},{ear:1},{wag:1},{tilt:.2},{down:1}])assert.ok(!seated.equals(frame(pose)));
});

test('the great white lowers the tail and peeks toward the float without losing the trophy cue',()=>{
 const a=boot(),w=a.window;
 try{
  const {sensor,reaction}=w.ShuCompanion,fish={battle:{specimen:{tierId:'giant'}},shark:true};
  const hidden=sensor('hide',fish,2650),peek=sensor('hide',fish,1550);
  assert.equal(hidden.lower,1);assert.equal(hidden.peek,0);assert.ok(peek.peek>.9&&peek.sea&&peek.mark&&!peek.front);
  const normal=sensor('back',fish,1800);
  assert.ok(!normal.lower&&normal.shake&&normal.x===24&&normal.mark);
  assert.equal(sensor('back',fish,1140).sea,1);
  assert.equal(reaction({id:'hoojirozame'},280).sea,1);
 }finally{a.dispose()}
});

test('away care uses just the follower and counts touch strokes once, without charging for brushing or recall',()=>{
 const a=boot({...seed(),dog:'shuu',dogFollowing:true,soundEnabled:false}),w=a.window;
 try{
  w.openDogCare('grey');assert.equal(w.eval('dogCareSelectedId'),'shuu');
  assert.equal(w.selectDogCare('riku'),false);assert.equal(w.document.querySelectorAll('[data-dog-care-id]').length,0);
  const c=w.document.querySelector('#dogCareSceneCanvas');
  c.getBoundingClientRect=()=>({left:0,top:0,width:400,height:180});
  const send=(type,x,y)=>{const e=new w.MouseEvent(type,{clientX:x,clientY:y,bubbles:true});Object.defineProperty(e,'pointerId',{value:3});c.dispatchEvent(e)};
  const state=()=>w.eval('JSON.stringify(s)');
  const old=state();
  send('pointerdown',20,40);assert.equal(old,state());
  send('pointerdown',184,40);assert.equal(c.dataset.careMode,'pet');const once=state();assert.notEqual(once,old);
  for(let i=0;i<24;i++)send('pointermove',175,40+i*3);
  assert.equal(once,state());send('pointercancel',175,120);assert.equal(w.eval('careTouch'),null);
  w.document.querySelector('#dogCareBrush').click();send('pointerdown',185,40);send('pointermove',182,120);
  assert.equal(w.eval('careTouch.y'),120);assert.equal(c.dataset.careMode,'brush');send('pointerup',182,120);
  w.resetDogCareScene();w.document.querySelector('#dogCareCall').click();assert.equal(c.dataset.careMode,'call');
  assert.equal(once,state());w.close();assert.deepEqual(a.errors,[]);
 }finally{a.dispose()}
});
