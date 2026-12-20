// 「おかえり」. The spring walk leads back to the house.
// Pitches from assets/audio/music-v204/arrangement.json, tracks map-spring
// (bars 1–4) and home (bars 1–2, 5–6, raised an octave). One pass, no loop.
(function(root){
  'use strict';
  const melody=[
    [0,76],[2,79], [4,81],[5,79],[6,76], [8,74],[10,76],[11,77], [12,76],[14,72],
    [16,67],[18,72], [20,69],[21,67], [24,72],[26,76], [28,74],[29,72]
  ];
  // Each row is a bar of broken chords. The last two beats slow into C.
  const strings=[
    [48,55,62,64], [45,52,60,67,64,60], [50,57,60,65,64,60], [40,48,55,64],
    [41,48,57,60,64,60], [43,52,55,60,64,67], [45,52,60,67,65,60]
  ];
  const rate=24000;
  const wave=Float32Array.from({length:4096},(_,i)=>Math.sin(2*Math.PI*i/4096));
  // Render one short instrument sample per register. The audio engine handles
  // transposition and note timing, even if the next dialogue redraw is slow.
  function sample(context,base,seconds,attack,partials){
    const buffer=context.createBuffer(2,Math.ceil(rate*seconds),rate);
    const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
    const step=440*2**((base-69)/12)*wave.length/rate;
    for(const [ratio,gain,decay] of partials){
      const speed=step*ratio,fall=Math.exp(-1/(decay*rate));
      for(let i=0,p=0,a=gain;i<left.length&&a>.00001;i++,p+=speed,a*=fall)
        left[i]+=wave[p&4095]*a;
    }
    // Two quiet reflections give the metal tines a little air.
    for(let i=0;i<left.length;i++){
      const smooth=Math.min(1,i/(attack*rate),(left.length-1-i)/2400);
      const dry=left[i]*smooth;
      left[i]=dry+(i>=1217?right[i-1217]*.12:0);
      right[i]=dry+(i>=1973?left[i-1973]*.13:0);
    }
    return {base,buffer};
  }
  function instruments(ctx){
    return {
      box:sample(ctx,72,4.5,.005,[
        [1,.72,.76],[1.002,.2,.53],[2.006,.18,.19],[3.04,.085,.105],
        [5.41,.16,.065],[8.78,.06,.025]
      ]),
      felt:sample(ctx,55,3.65,.015,[
        [1,.66,.78],[.998,.2,.62],[2,.25,.44],[3,.075,.19],[4,.05,.14]
      ]),
      bow:sample(ctx,52,5,.39,[
        [.996,.35,1.37],[1.005,.34,1.44],[2.002,.12,1.05],[3.01,.04,.94]
      ])
    };
  }
  let current=null;
  function stop(){
    const part=current;
    if(!part)return;
    current=null;
    const now=part.ctx.currentTime;
    try{
      part.bus.gain.setValueAtTime(part.bus.gain.value,now);
      part.bus.gain.linearRampToValueAtTime(0,now+.06);
    }catch(_){part.bus.disconnect();}
    for(const source of part.voices){
      try{source.stop(now+.065);}catch(_){source.disconnect();}
    }
  }
  function play(context,destination){
    if(!destination||context?.state!=='running')return false;
    if(current?.ctx===context&&current.destination===destination)return true;
    stop();
    try{
      const {box,felt,bow}=instruments(context);
      const bus=context.createGain(),voices=new Set();
      bus.connect(destination);
      const part=current={ctx:context,bus,destination,voices};
      const start=context.currentTime+.06;
      function note(instrument,beat,midi,level){
        const source=context.createBufferSource(),volume=context.createGain();
        source.buffer=instrument.buffer;
        source.playbackRate.value=2**((midi-instrument.base)/12);
        volume.gain.value=level;
        source.connect(volume);volume.connect(bus);voices.add(source);
        source.onended=()=>{
          voices.delete(source);
          source.disconnect();volume.disconnect();
          if(!voices.size){
            bus.disconnect();
            if(current===part)current=null;
          }
        };
        source.start(start+beat*60/72+Math.max(0,beat-26)**2*.027);
      }
      melody.forEach(([beat,midi])=>note(box,beat,midi,beat%4===0?.195:beat%2===0?.166:.133));
      strings.forEach((bar,i)=>{
        bar.forEach((midi,j)=>note(felt,i*4+[0,.76,1.51,2.07,2.74,3.49][j],midi,j===0?.112:.066));
        if(i>=2)note(bow,i*4,bar[2]-12,.088);
      });
      note(felt,28,43,.094);
      note(felt,28.48,59,.058);
      note(felt,29,48,.096);
      note(felt,29.13,55,.072);
      note(felt,29.29,64,.059);
      note(box,30,84,.063);
      return true;
    }catch(_){
      stop();
      return false;
    }
  }
  root.ShuLakeMemoryMusic={play,stop};
})(globalThis);
