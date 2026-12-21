const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for (const entry of ['index.html',require('../current-release.json').entry]){
 const html=fs.readFileSync(path.join(root,entry),'utf8');
 // Exercise the shipped functions, not a second copy of the timing rules.
 const body=name=>{
  const start=html.indexOf('      function '+name+'(');
  assert.notEqual(start,-1);
  return html.slice(start,html.indexOf('\n      }',start)+8);
 };
 for(const practice of [true,false])test(entry+' bait cues: '+(practice?'lesson':'wild'),()=>{
  const noop=()=>{},nodes={},$=id=>nodes[id]??={classList:{remove:noop,add:noop,toggle:noop}};
  const battle={phase:'cast-flight',practice,bait:'paste',f:{id:'funa'}};
  let now=500;
  const ctx=vm.createContext({battle,titleAdventure:null,$,Date:{now:()=>now},document:{hidden:false,querySelector:()=>null},
   castLandingTimer:0,stopSurfaceCastAnimation:noop,clearTimeout:noop,baitData:{paste:{bite:1}},
   playGameAudioSample:noop,setSurfaceCastMotionFrame:noop,syncSurfaceCastRig:noop,castSpotName:noop,
   fishingSpotById:noop,castDepthName:noop,vibrate:noop,startFight:()=>battle.phase='fight',lose:()=>battle.phase='lost'});
  vm.runInContext(['settleSurfaceCast','queuePracticeBite','syncBitePhase','pull'].map(body).join('\n'),ctx);
  const label=()=>$('#pull').innerHTML;
  assert.match(html,/class="title-eyebrow">村の東、サムの店で無料の試し釣り/);
  ctx.settleSurfaceCast();
  assert.match(label(),/まだ早い/);
  now=battle.nibbleAt;ctx.syncBitePhase();
  assert.match(label(),/まだ早い/);
  ctx.pull();
  assert.equal(battle.phase,practice?'wait':'lost');
  if(practice)assert.match(label(),/まだ早い/);
  else{battle.phase='cast-flight';ctx.settleSurfaceCast();}
  now=battle.biteAt;ctx.syncBitePhase();
  assert.match(label(),/合わせる！/);
  ctx.pull();
  assert.equal(battle.phase,'fight');
 });
}
