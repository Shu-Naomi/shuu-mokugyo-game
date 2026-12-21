'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {file}=require('./fixtures/current-game-scripts.cjs');
const code=fs.readFileSync(path.join(__dirname,'..',file('lake-memory-music')),'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const response={ok:true,blob:async()=>new Blob(['test'],{type:'audio/mpeg'})};

function player({url='track.mp3',fetch=async()=>response}={}){
  const audios=[],destinations=[],released=[],requests=[],nodes={small:{},b:{},span:{}};
  const control={querySelector:key=>nodes[key],setAttribute(){},style:{setProperty(){}}};
  const context={state:'running',createMediaElementSource(audio){
    return {connect(bus){destinations.push(bus);},disconnect(){audio.disconnected=true;}};
  }};
  const bus={};
  const root={
    Blob,AbortController,
    URL:{createObjectURL:()=> 'blob:test',revokeObjectURL:url=>released.push(url)},
    document:{querySelector:()=>url?{content:url}:null,getElementById:()=>control},
    fetch:(...args)=>{requests.push(args);return fetch(...args);},
    Audio:class{
      constructor(){audios.push(this);this.currentTime=0;this.duration=164;this.starts=0;}
      hasAttribute(key){return !!this[key];}
      removeAttribute(key){delete this[key];}
      play(){this.starts++;this.paused=false;this.ended=false;return Promise.resolve();}
      pause(){this.paused=true;}
      load(){}
    }
  };
  vm.runInNewContext(code,root);
  const music=root.ShuLakeMemoryMusic;
  return {music,play:()=>music.play(context,bus),bus,audios,destinations,released,requests,control,nodes};
}

test('a build without a recording makes no media request and gives the fallback no artist credit',()=>{
  const p=player({url:null});
  p.music.prepare();p.music.show(true);
  assert.ok(p.control.hidden);
  assert.equal(p.nodes.b.textContent,undefined);
  assert.equal(p.requests.length,0);
  assert.equal(p.audios.length,0);
});

test('prefetch is silent, one shot goes through the music bus, and replay is deliberate',async()=>{
  const p=player();
  p.music.show(false);
  await p.music.prepare();
  assert.equal(p.requests.length,1);
  assert.equal(p.audios.length,0);
  assert.ok(p.control.hidden);
  p.music.show(true);
  assert.equal(p.nodes.b.textContent,'すかいのっく');
  assert.equal(p.control.disabled,true);
  assert.equal(p.play(),true);
  await tick();
  const [a]=p.audios;
  assert.equal(a.loop,false);
  assert.deepEqual(p.destinations,[p.bus]);
  assert.equal(p.nodes.span.textContent,'一時停止');
  a.currentTime=80;p.music.toggle();
  p.music.suspend();p.play();
  assert.equal(a.paused,true); // user pause survives a visibility change
  p.music.toggle();p.music.suspend();
  assert.equal(a.paused,true);
  p.play();p.play();
  assert.equal(a.currentTime,80);
  assert.equal(a.starts,3);
  assert.equal(p.audios.length,1);
  a.currentTime=a.duration;a.ended=true;a.paused=true;a.onended();
  p.music.suspend();p.play();
  assert.equal(a.starts,3);
  assert.equal(p.nodes.span.textContent,'もう一度');
  p.music.toggle();
  assert.equal(a.starts,4);
  assert.equal(a.currentTime,0);
  p.music.release();
  assert.ok(a.paused&&a.disconnected&&!a.src);
  assert.deepEqual(p.released,['blob:test']);
  assert.equal(p.requests.length,1);
});

test('leaving while still loading aborts the request and a late response never starts the track',async()=>{
  let finish;
  const p=player({fetch:()=>new Promise(resolve=>finish=resolve)});
  p.play();
  p.music.release();
  assert.ok(p.requests[0][1].signal.aborted);
  finish(response);await tick();
  assert.equal(p.audios[0].starts,0);
  assert.equal(p.audios[0].src,undefined);
});

test('retry after a network failure and an autoplay block keeps one source',async()=>{
  let fail=true;
  const p=player({fetch:async()=>fail?{ok:false}:response});
  p.play();await tick();
  assert.equal(p.nodes.span.textContent,'再試行');
  fail=false;
  const a=p.audios[0], play=a.play;
  a.play=()=>Promise.reject({name:'NotAllowedError'});
  p.music.toggle();await tick();
  assert.equal(p.nodes.span.textContent,'再生');
  a.play=play;
  p.music.toggle();await tick();
  assert.equal(p.nodes.span.textContent,'一時停止');
  assert.equal(p.requests.length,2);
  assert.equal(p.audios.length,1);
  p.music.release();
});

test('a local media open can retry once, but never restart after any music was played',async()=>{
  const p=player();
  p.play();await tick();
  const [a]=p.audios;
  a.onerror();await tick();
  assert.equal(a.starts,2);
  assert.equal(p.requests.length,1);
  a.onerror();await tick();
  assert.equal(a.starts,2);
  assert.equal(p.nodes.span.textContent,'再試行');
  p.music.toggle();await tick();
  a.onplaying();
  a.onerror();await tick();
  assert.equal(a.starts,3);
  assert.equal(p.nodes.span.textContent,'再試行');
  p.music.release();
});
