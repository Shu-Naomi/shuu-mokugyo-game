/* A single music player for scenery, tournaments and the rod duel.
 * The original tracks and player remain available to earlier offline releases. */
(function(root,factory){
  const tracks=typeof module==='object'&&module.exports?require('./music-tracks.js'):root.ShuMusicTracks;
  const api=factory(tracks);
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ShuSoundscape=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(baseTracks){
  'use strict';
  // Exact musical loop lengths, excluding MP3 encoder padding.
  const tracks={...baseTracks,
    'rod-normal':{title:'水しぶきステップ',src:'assets/audio/music-v252-148/rod-normal.mp3',duration:30,bpm:128},
    'rod-nushi':{title:'水面を裂く王',src:'assets/audio/music-v252-148/rod-nushi.mp3',duration:36,bpm:160},
    'rod-shark':{title:'背びれのチェイス',src:'assets/audio/music-v252-148/rod-shark.mp3',duration:32,bpm:150},
    'rod-white-shark':{title:'白き牙の襲来',src:'assets/audio/music-v252-148/rod-white-shark.mp3',duration:40,bpm:120},
    'rod-kurouzu':{title:'黒渦・深淵の咆哮',src:'assets/audio/music-v252-148/rod-kurouzu.mp3',duration:32,bpm:135}
  };
  const rooms={'home-kitchen':'home','sam-shop':'sam','main-shrine':'shrine',farmhouse:'inn',yaoya:'yaoya',diner:'diner','fish-market':'fish-market'};
  // The two ambushes share camera effects. Route by species even with effects off.
  function rodTheme({fishId,shark,legendary}){
    if(fishId==='kurouzu')return 'rod-kurouzu';
    if(fishId==='hoojirozame')return 'rod-white-shark';
    if(shark)return 'rod-shark';
    return legendary?'rod-nushi':'rod-normal';
  }
  function selectScene(state={}){
    if(!state.active)return {music:null,birds:null};
    const tournament=state.tournament==='lakeMasters'?'tournament-masters':state.tournament==='lakeFuna'?'tournament-lake':null;
    if(state.fishing){
      // The classic control scheme is named 'nushi'. It says nothing about the fish.
      if(state.phase==='fight' && state.fightMode==='rod' && state.fishId){
        return {music:state.paused?null:rodTheme(state),birds:null};
      }
      const surface=['prep','cast','cast-flight','wait','bite'].includes(state.phase);
      const birds=!surface?null:state.zone==='sea'?(state.locale==='harbor'?'harborBirds':null):state.zone==='river'?null:'lakeBirds';
      return {music:tournament,birds};
    }
    if(tournament)return {music:tournament,birds:null};
    if(['contest-pet','contest-fish'].includes(state.contest))return {music:state.contest,birds:null};
    if(state.store)return {music:'sam',birds:null};
    if(state.location&&rooms[state.location])return {music:rooms[state.location],birds:null};
    if(state.home)return {music:'home',birds:null};
    if(state.boats)return {music:'boats',birds:null};
    if(state.shrine)return {music:'shrine',birds:null};
    const season=['spring','summer','autumn','winter'].includes(state.season)?state.season:'spring';
    return {music:'map-'+season,birds:null};
  }
  // Follow the 24 bars of 6/8 in compose-rod-bgm-252-148.py. A picked octave
  // figure joins the choir in stage two. Stage three answers with a much
  // tighter descending figure, leaving the last half bar open for the return.
  const stemRate=32000;
  function abyssStem(stage,pcm=new Float32Array(stemRate*tracks['rod-kurouzu'].duration)){
    if(stage!==2&&stage!==3)return pcm;
    const bass=[38,38,38,33,38,38,34,33,31,34,39,38,31,39,33,33,38,38,38,33,34,39,33,33];
    const sixteenth=stemRate*60/(4*tracks['rod-kurouzu'].bpm);
    // A single-cycle wavetable keeps the stage transition cheap on phones.
    const urgent=stage===3,notes=new Map(),body=new Float32Array(2048),pick=new Float32Array(2048);
    for(let i=0;i<body.length;i++){
      const p=i*2*Math.PI/body.length;
      body[i]=Math.sin(p)+.71*Math.sin(p*2)+.44*Math.sin(p*3);
      pick[i]=.35*Math.sin(p*5)+.17*Math.sin(p*7);
    }
    function pluck(step,midi,gain){
      if(!notes.has(midi)){
        const omega=body.length*440*2**((midi-69)/12)/stemRate;
        const sample=new Float32Array(Math.floor(sixteenth*(urgent?1.35:2)));
        for(let i=0;i<sample.length;i++){
          const env=1-i/sample.length,index=(i*omega)&2047;
          const value=body[index]+env*pick[index];
          sample[i]=value/(1+.29*value*value)*env*env*Math.min(1,i/79);
        }
        notes.set(midi,sample);
      }
      const at=Math.round(step*sixteenth),note=notes.get(midi);
      for(let i=0;i<note.length;i++)pcm[at+i]+=note[i]*gain;
    }
    for(let bar=0;bar<24;bar++){
      const root=bass[bar],start=bar*12;
      pluck(start,root,.235);
      pluck(start+2,root+12,.13);
      pluck(start+4,root+7,.16);
      if(urgent){
        pluck(start+1,root,.133);
        pluck(start+3,root+19,.173);
        pluck(start+5,root,.142);
      }
      if(bar===23)break;
      pluck(start+6,root,.219);
      pluck(start+9,root+12,.155);
      if(urgent){
        pluck(start+7,root+19,.146);
        pluck(start+8,root+12,.135);
        pluck(start+10,root+7,.151);
        pluck(start+11,root,.112);
      }else pluck(start+11,bass[bar+1],.119);
    }
    return pcm;
  }
  function createMusicPlayer({load=async(context,src)=>{
    const response=await fetch(src);
    if(!response.ok)throw new Error('Music HTTP '+response.status);
    return context.decodeAudioData(await response.arrayBuffer());
  },now=()=>Date.now()}={}){
    const cache=new Map(),pending=new Map(),positions=new Map(),tails=new Set();
    let desired=null,voice=null,generation=0,promise=null,lastContext=null,retryAt=0,lastError=null;
    let stage=1,layer=null;
    function fadeOut(old,fade){
      const time=old.context.currentTime;
      tails.add(old);
      if(old.context.state==='closed') {old.cleanup();return;}
      const duration=Math.max(.015,fade);
      if(old.gain.gain.cancelAndHoldAtTime)old.gain.gain.cancelAndHoldAtTime(time);
      else {old.gain.gain.cancelScheduledValues(time);old.gain.gain.setValueAtTime(old.gain.gain.value,time);}
      old.gain.gain.linearRampToValueAtTime(0,time+duration);
      old.source.stop(time+duration+.01);
    }
    function retire(fade=.35){
      if(!voice)return;
      const old=voice;voice=null;
      positions.set(old.id,(old.offset+Math.max(0,old.context.currentTime-old.startedAt))%old.duration);
      if(layer){fadeOut(layer,fade);layer=null;}
      fadeOut(old,fade);
    }
    function syncStage(){
      if(layer){fadeOut(layer,.14);layer=null;}
      if(stage===1||voice?.id!=='rod-kurouzu')return;
      const {context,offset,startedAt,duration}=voice;
      if(!context.createBuffer||context.state!=='running')return;
      // Only synthesize at transitions. Reading the clock after filling the PCM
      // keeps it aligned with the live track, including resume partway through a bar.
      let source,gain;
      try{
        const buffer=context.createBuffer(1,stemRate*tracks['rod-kurouzu'].duration,stemRate);
        abyssStem(stage,buffer.getChannelData(0));
        source=context.createBufferSource();gain=context.createGain();
        const now=context.currentTime;
        source.buffer=buffer;source.loop=true;source.loopEnd=duration;
        gain.gain.setValueAtTime(0,now);
        gain.gain.linearRampToValueAtTime(1,now+.14);
        source.connect(gain);gain.connect(voice.gain);
        const active={source,gain,context,cleanup(){
          source.disconnect();gain.disconnect();tails.delete(active);
          if(layer===active)layer=null;
        }};
        source.onended=active.cleanup;
        source.start(now,(offset+Math.max(0,now-startedAt))%duration);
        layer=active;
      }catch(_){
        // Under memory pressure keep the main score, with no orphaned layer.
        source?.disconnect();gain?.disconnect();
      }
    }
    function setStage(value){
      const next=value===2||value===3?value:1;
      if(stage===next)return;
      stage=next;syncStage();
    }
    function stop(fade=.10){
      if(desired!==null||voice||promise){desired=null;generation++;promise=null;retire(fade);}
      return true;
    }
    async function bufferFor(id,context){
      if(cache.has(id)){const value=cache.get(id);cache.delete(id);cache.set(id,value);return value;}
      if(pending.has(id))return pending.get(id);
      const result=Promise.resolve().then(()=>load(context,tracks[id].src)).then(buffer=>{
        cache.set(id,buffer);while(cache.size>2)cache.delete(cache.keys().next().value);return buffer;
      }).finally(()=>pending.delete(id));
      pending.set(id,result);return result;
    }
    // Share the bounded cache/in-flight load. A missed strike must never start music.
    function preload(id,context){
      if(!tracks[id]||context?.state!=='running')return Promise.resolve(false);
      return bufferFor(id,context).then(()=>true,()=>false);
    }
    function rewind(id){positions.delete(id);}
    function set(id,context,destination){
      if(!tracks[id]||!context||context.state!=='running'||!destination){stop();return Promise.resolve(false);}
      if(lastContext!==context){stop(.02);lastContext=context;}
      if(desired===id&&(voice||promise))return promise||Promise.resolve(true);
      if(desired===id&&now()<retryAt)return Promise.resolve(false);
      retire((id.startsWith('rod-') || voice?.id.startsWith('rod-')) ? .10 : .35);desired=id;retryAt=0;lastError=null;
      const token=++generation;
      promise=bufferFor(id,context).then(buffer=>{
        if(token!==generation||desired!==id||context.state!=='running')return false;
        const source=context.createBufferSource(),gain=context.createGain();
        const duration=Math.min(buffer.duration,tracks[id].duration);
        const offset=(positions.get(id)||0)%duration;
        source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=duration;
        gain.gain.setValueAtTime(0,context.currentTime);
        // A cached attack can start before the music bus finishes its 35 ms
        // fade into the heartbeats. Hold the gain without shifting the score.
        if(id==='rod-white-shark' && offset===0)gain.gain.setValueAtTime(0,context.currentTime+.04);
        gain.gain.linearRampToValueAtTime(.9,context.currentTime+(id.startsWith('rod-') ? .12 : .65));
        source.connect(gain);gain.connect(destination);
        const playing={id,context,source,gain,duration,offset,startedAt:context.currentTime,
          cleanup(){try{source.disconnect();}catch(_){}try{gain.disconnect();}catch(_){}tails.delete(playing);}};
        source.onended=()=>{playing.cleanup();if(voice===playing)voice=null;};
        voice=playing;source.start(playing.startedAt,offset);syncStage();return true;
      }).catch(error=>{
        if(token===generation){lastError=String(error.message||error);retryAt=now()+10000;}
        return false;
      }).finally(()=>{if(token===generation)promise=null;});
      return promise;
    }
    function dispose(){stop(.02);for(const old of tails){try{old.source.stop();}catch(_){}old.cleanup();}cache.clear();positions.clear();}
    return {set,setStage,stop,dispose,preload,rewind,stats:()=>({desired,playing:voice?.id||null,pending:!!promise,cached:cache.size,tails:tails.size,lastError})};
  }
  return {tracks,rodTheme,selectScene,createMusicPlayer,abyssStem};
});
