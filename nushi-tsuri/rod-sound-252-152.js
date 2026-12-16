// Original rod cues. Short mono samples are built once per pitch, then routed
// through the same SE bus as the rest of the game. No asset fetch at hook-set.
(function(root){
  'use strict';
  const rate=32000,tau=2*Math.PI;
  const degrees=[0,3,7,10,12,15,19,22]; // D minor pentatonic
  const lengths={cutin:.62,abyssCutin:.78,slash:.245,slash2:.17,slash3:.25,riposte:.32,guard:.56,parry:.74,cue:.127,just:.10,miss:.16,feed:.26,good:.34,perfect:.57,breakthrough:.88,whirlpool:1.12};
  const pitch=chain=>degrees[Math.max(0,Math.min(degrees.length-1,Math.floor(chain)-1))]||0;
  function synth(kind,chain=1){
    const data=new Float32Array(Math.ceil(lengths[kind]*rate));
    let seed=42017;
    // A curved pitch drop gives the pawl and the low impact a hard front edge.
    function ping(at,hz,gain,life,from=hz,glide=.015,metal=0){
      const start=Math.round(at*rate),count=Math.min(data.length-start,Math.ceil(rate*life));
      const angular=tau/rate,fall=Math.exp(-5.9/(rate*life)),bend=Math.exp(-1/(rate*glide));
      let phase=0,amp=gain,delta=from-hz;
      for(let i=0;i<count;i++){
        phase+=angular*(hz+delta);delta*=bend;
        const body=Math.sin(phase)+metal*(.64*Math.sin(phase*2.01)+.36*Math.sin(phase*3.04));
        data[start+i]+=body*amp*Math.min(1,i/58,(count-i)/135);
        amp*=fall;
      }
    }
    function spray(at,gain,life){
      const start=Math.round(at*rate),count=Math.min(data.length-start,Math.ceil(rate*life));
      let low=0,high=0;
      for(let i=0;i<count;i++){
        seed=Math.imul(1664525,seed)+1013904223|0;
        const sample=seed/2147483648;
        high+=.62*(sample-high);low+=.105*(sample-low);
        data[start+i]+=gain*(high-low)*Math.min(1,i/95)*(1-i/count)**3;
      }
    }
    function ratchet(t,volume){
      ping(t,470,volume,.045,1420,.005,.48);
      ping(t+.009,1160,volume*.62,.035,2200,.002,.2);
      spray(t,volume,.043);
    }
    if(kind==='cutin'||kind==='abyssCutin'){
      // Sweep up from the water, crest at the reveal, then recede under the cue.
      const abyss=kind==='abyssCutin', crest=abyss?.18:.14;
      const count=Math.round(rate*(crest+.23));
      let low=0,band=0,phase=0;
      for(let i=0;i<count;i++){
        seed=Math.imul(1664525,seed)+1013904223|0;
        const time=i/rate, u=Math.min(time/crest,1);
        const swell=u*(1-Math.max(0,time-crest)/.23)**2;
        const hz=(abyss?260:380)+(abyss?1840:3170)*swell*swell;
        const f=2*Math.sin(Math.PI*hz/rate);
        low+=f*band;
        band+=f*(seed/2147483648-low-.51*band);
        phase+=tau/rate*(abyss?324-232*swell:194+584*swell*swell);
        data[i]+=swell*(.32*band+.10*Math.sin(phase));
      }
      // Anchor the impact in the midrange as well as the sub-bass on small speakers.
      spray(crest,.38,.275);
      ping(crest,abyss?61:116,.29,abyss?.58:.34,abyss?259:438,.028,.57);
      if(abyss){
        ping(0,72,.19,.7,174,.095,.66);
        ping(crest+.037,145,.15,.49,275,.054,.61);
        ping(crest+.081,110,.14,.48,195,.067,.51);
      }
      const note=abyss?587.33:880;
      ping(crest+.012,note,.17,.34,note*.59,.009,.11);
      ping(crest+.058,note*1.5,.132,.32,note*1.31,.006,.07);
      ping(crest+.109,note*2,.095,.34,note*1.98);
      ping(crest+.156,note*3,.048,.29);
    }else if(kind==='slash'||kind==='riposte'||kind==='slash2'||kind==='slash3'){
      // Reverse the sweep for the return stroke; finish with a heavier downstroke.
      const perfect=kind==='riposte',second=kind==='slash2',last=kind==='slash3';
      const count=Math.round(rate*(second?.128:last?.189:perfect?.214:.176));
      let low=0,band=0;
      for(let i=0;i<count;i++){
        seed=Math.imul(1664525,seed)+1013904223|0;
        const t=i/count;
        const hz=second?1100+3980*(1-(1-t)**3):last?390+4600*(1-t)**4:530+4400*(1-t)**3;
        const f=2*Math.sin(Math.PI*hz/rate);
        low+=f*band;
        band+=f*(seed/2147483648-low-.72*band);
        data[i]+=.52*band*Math.min(1,i/330)*(1-t)**1.38;
      }
      if(second){
        spray(.002,.38,.072);
        ping(.005,216,.30,.116,1210,.009,.42);
        ping(.012,1760,.137,.15,790,.016,.22);
        spray(.019,.35,.107);
      }else{
        spray(.003,.52,.086);
        ping(.008,137,.31,.15,980,.011,.42);
        ping(.014,760,.12,.095,3290,.02,.15);
        spray(.032,.48,.165);
      }
      if(last){
        ping(.025,108,.29,.213,430,.013,.52);
        ping(.038,2349.32,.124,.21,3050,.008,.13);
        spray(.04,.39,.131);
      }
      if(perfect){
        ping(.042,142,.23,.2,433,.013,.25);
        ping(.038,2390,.092,.28,3370,.008);
        spray(.052,.34,.16);
      }
    }else if(kind==='guard'||kind==='parry'){
      // Two contact clicks and independently decaying metallic modes.
      const perfect=kind==='parry', ring=perfect?.72:.53;
      spray(0,.52,.084);
      ping(0,178,.32,.175,580,.006,.48);
      ping(.003,625,.17,.12,830,.003,.56);
      ping(.012,412,.225,.18,303,.006,.34);
      spray(.012,.30,.055);
      const f=perfect?1318.51:1108.73;
      ping(.009,f,.227,ring,f*.91,.004,.09);
      ping(.011,f*1.007,.10,ring*.89);
      ping(.006,f*1.51,.149,.38);
      ping(.002,f*2.37,.106,.265);
      ping(.001,f*3.68,.076,.158);
      if(perfect)ping(.045,2637,.091,.56,2410,.012,.09);
    }else if(kind==='cue'){
      ping(0,415,.097,.12,200,.009,.32);
      ping(.021,620,.054,.095,400,.012);
    }else if(kind==='just'){
      ping(0,1175,.068,.095,830,.005,.15);
    }else if(kind==='miss'){
      ping(0,102,.21,.15,301,.023,.65);
      spray(0,.13,.079);
    }else if(kind==='feed'){
      for(let i=0;i<4;i++)ratchet(i*.032+i*i*.003,.096-i*.013);
      ping(0,208,.12,.25,608,.064);
    }else if(kind==='whirlpool'){
      ping(0,51,.285,1.12,180,.16,.45);
      ping(.09,98,.13,.79,135,.12,.36);
      spray(.05,.19,.81);
    }else{
      const big=kind==='breakthrough',gold=kind==='perfect'||big;
      const base=big?587.33:293.665*2**(pitch(chain)/12);
      const velocity=big?1.13:gold?1:.74;
      ratchet(0,.21*velocity);
      ping(.003,big?66:101,.32*velocity,.202,327,.021,.38);
      spray(.008,.215*velocity,big?.48:.19);
      // A plucked string, a rising water drop, then the ringing upper partials.
      ping(.018,base,.23*velocity,gold?.45:.29,base*1.05,.009,.48);
      ping(.032,base*1.5,.125*velocity,.215,base*.8,.012,.18);
      if(gold||chain>=3)ping(.073,base*2,.144*velocity,.41,base*2,.016,.16);
      if(big){
        [1,1.5,2,2.5,3,4].forEach((ratio,i)=>
          ping(.112+.063*i,base*ratio,.158-i*.011,.49,base*ratio,.012,.18));
        ping(.274,146.83,.241,.6,328,.025,.4);
        spray(.285,.16,.5);
      }else if(gold){
        ping(.094,base*3.01,.051,.26);
        if(chain>=3)ping(.135,base*1.5,.137,.35,base*1.5,.01,.19);
        if(chain>=5)ping(.189,base*2,.108,.37,base*2,.01,.17);
        if(chain>=7)ping(.245,base,.117,.32,base,.01,.22);
      }
    }
    if(['cutin','abyssCutin','slash','slash2','slash3','riposte','guard','parry'].includes(kind)){
      for(let i=0;i<data.length;i++)data[i]=.73*Math.tanh(data[i]*1.75);
    }
    return data;
  }

  function create(audio){
    const cache=new Map(),voices=new Set();
    function release(v){
      if(!voices.delete(v))return;
      v.source.onended=null;
      try{v.source.disconnect();v.pan?.disconnect();}catch(_){}
    }
    function cut(v){
      try{v.source.stop();}catch(_){}
      release(v);
    }
    function stop(){for(const v of voices)cut(v);}
    function play(kind,chain,dir){
      const bus=audio();
      if(!bus?.destination||bus.context?.state!=='running'||!Object.hasOwn(lengths,kind))return false;
      const c=bus.context, key=kind+((kind==='good'||kind==='perfect')?pitch(chain):'');
      let voice;
      try{
        if(!cache.has(key)){
          const pcm=synth(kind,chain),buffer=c.createBuffer(1,pcm.length,rate);
          buffer.getChannelData(0).set(pcm);
          cache.set(key,buffer);
        }
        if(voices.size>=4)cut(voices.values().next().value);
        const source=c.createBufferSource();
        voice={source};voices.add(voice);
        source.buffer=cache.get(key);
        if(c.createStereoPanner&&(dir==='left'||dir==='right')){
          voice.pan=c.createStereoPanner();
          voice.pan.pan.value=dir==='left'?-.31:.31;
          source.connect(voice.pan);
          voice.pan.connect(bus.destination);
        }else source.connect(bus.destination);
        source.onended=()=>release(voice);
        source.start();
        return true;
      }catch(_){
        if(voice)cut(voice);
        return false;
      }
    }
    return {play,stop};
  }
  const api=Object.freeze({create,synth,rate});
  if(typeof module==='object'&&module.exports)module.exports=api;
  root.ShuRodSound=api;
})(globalThis);
