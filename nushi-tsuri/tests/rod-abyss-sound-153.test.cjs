'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const scripts=require('./fixtures/current-game-scripts.cjs');
const fx=scripts.load('rod-sound'),score=scripts.load('soundscape');

function checkPCM(pcm){
  let peak=0,sum=0;
  for(const x of pcm){peak=Math.max(peak,Math.abs(x));sum+=x*x;}
  assert.ok(peak<.76&&sum/pcm.length>.0001);
  assert.ok(Math.abs(pcm[0])<.001&&Math.abs(pcm.at(-1))<.001);
}

test('boss cues remain distinct and the heartbeat leaves room for a guard',()=>{
  const names=['feint','risk','punish','stun','ultimate','abyss','finish','victory','beat'];
  const attacks=names.map(key=>{
    const pcm=fx.synth(key);
    checkPCM(pcm);
    return pcm.slice(0,fx.rate*.07);
  });
  for(let i=0;i<attacks.length;i++){
    for(let j=0;j<i;j++)assert.notDeepEqual(attacks[i],attacks[j]);
  }
  assert.ok(fx.synth('beat').length<fx.rate*.4);
  assert.ok(fx.synth('victory').length>fx.rate);
});

function rig(){
  const sources=[],out={};
  const context={currentTime:0,state:'running',
    createGain:()=>({gain:{setValueAtTime(){},linearRampToValueAtTime(){},cancelAndHoldAtTime(){}},
      connect(to){this.to=to;},disconnect(){this.to=null;}}),
    createBuffer(ch,n,rate){
      const pcm=new Float32Array(n);
      return {duration:n/rate,getChannelData:()=>pcm};
    },
    createBufferSource(){
      const node={connect(to){this.to=to;},disconnect(){this.to=null;},
        start(at,offset){this.offset=offset;},stop(){this.stopped=true;}};
      sources.push(node);
      return node;
    }
  };
  const player=score.createMusicPlayer({load:async()=>({duration:32})});
  return {context,sources,player,set:id=>player.set(id,context,out)};
}

test('Kurouzu layers stay on the original bars across stage changes, loop and pause',async()=>{
  const {context:c,sources,player,set}=rig();
  await set('rod-kurouzu');
  c.currentTime=34.25;
  player.setStage(2);
  player.setStage(2);
  assert.equal(sources.length,2);
  const [music,second]=sources;
  assert.equal(second.offset,2.25);
  assert.equal(second.to.to,music.to);
  assert.equal(second.buffer.duration,music.loopEnd);
  assert.ok(second.loop);
  c.currentTime+=.5;
  player.setStage(3);
  assert.equal(second.stopped,true);
  const third=sources[2];
  assert.equal(third.offset,2.75);
  const a=second.buffer.getChannelData(0),b=third.buffer.getChannelData(0);
  checkPCM(a);checkPCM(b);assert.notDeepEqual(a,b);
  player.stop();
  assert.ok(sources.every(s=>s.stopped));
  c.currentTime+=7;
  await set('rod-kurouzu');
  assert.deepEqual(sources.slice(-2).map(s=>s.offset),[2.75,2.75]);
  await set('rod-normal');
  assert.equal(sources.length,6);
  player.dispose();
  for(const node of sources)node.onended();
  assert.ok(sources.every(s=>!s.to));
  assert.equal(player.stats().tails,0);
});

test('an unavailable accompaniment buffer does not interrupt the main score',async()=>{
  const {context,sources,player,set}=rig();
  context.createBuffer=()=>{throw Error('out of memory');};
  player.setStage(3);
  assert.equal(await set('rod-kurouzu'),true);
  assert.equal(sources.length,1);
  assert.equal(player.stats().playing,'rod-kurouzu');
  player.dispose();
});
