// Original rod cues. Short mono samples are built once per pitch, then routed
// through the same SE bus as the rest of the game. No asset fetch at hook-set.
(function(root){
  'use strict';
  const rate=32000,tau=2*Math.PI;
  const degrees=[0,3,7,10,12,15,19,22]; // D minor pentatonic
  const lengths={cutin:.62,abyssCutin:.78,slash:.245,slash2:.23,slash3:.35,riposte:.32,guard:.56,parry:.74,cue:.127,just:.10,miss:.16,feed:.26,rush:.224,good:.34,perfect:.57,breakthrough:.88,whirlpool:1.12,
    feint:.22,risk:.29,punish:.48,stun:.5,ultimate:.74,abyss:1.25,finish:.8,victory:1.4,beat:.37};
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
    function sweep(at,from,to,gain,life){
      const start=Math.round(at*rate),count=Math.round(life*rate);
      let low=0,band=0;
      for(let i=0;i<count;i++){
        seed=Math.imul(1664525,seed)+1013904223|0;
        const t=i/count,hz=from+(to-from)*t*(2-t);
        const f=2*Math.sin(Math.PI*hz/rate);
        low+=f*band;
        band+=f*(seed/2147483648-low-.56*band);
        data[start+i]+=gain*band*Math.min(1,t*9)*(1-t)**1.6;
      }
    }
    if(kind==='feint'){
      // The eye glints: bend up, then twist down instead of settling on the guard cue.
      ping(0,2217,.132,.12,660,.024,.22);
      ping(.048,739,.145,.17,2637,.023,.16);
      spray(.041,.15,.052);
    }else if(kind==='risk'){
      // Two dry warning knocks leave the high register clear for the actual arrow.
      for(const at of [0,.118]){
        ping(at,at?349:466,.215,.158,940,.006,.68);
        ping(at+.004,at?174:233,.138,.13,294,.014,.32);
        spray(at,.152,.059);
      }
    }else if(kind==='punish'){
      // Bite, then the drag spins backwards and the line tears away.
      sweep(0,2040,200,.39,.25);
      ping(.015,78,.31,.43,467,.023,.73);
      ping(.033,153,.17,.28,258,.016,.74);
      for(let i=0;i<6;i++)ratchet(.063+i*.028+i*i*.005,.151-i*.015);
    }else if(kind==='stun'||kind==='ultimate'){
      // Sustain the shield clang under a three- or five-note ascending answer.
      const big=kind==='ultimate';
      ping(0,168,.325,.22,673,.008,.47);
      spray(.001,.53,.093);
      ping(.007,1318.51,.208,big?.68:.44,1205,.005,.14);
      ping(.004,3080,.102,.23);
      const notes=big?[587,880,1175,1760,2349]:[587,880,1175];
      notes.forEach((hz,i)=>ping(.042+.058*i,hz,.184-i*.009,big?.44:.33,hz*.945,.007,.24));
      if(big){
        // Let the wave break below the fifth note, leaving the cue register open.
        sweep(.026,1050,220,.24,.19);
        ping(.053,110,.245,.29,358,.017,.55);
        ping(.209,146.83,.212,.509,392,.019,.52);
        sweep(.19,270,3310,.212,.33);
        spray(.268,.28,.28);
      }
    }else if(kind==='abyss'){
      // The score's D / E-flat rub runs down into a submerged double impact.
      sweep(0,490,120,.28,1.05);
      ping(0,73.42,.268,1.23,164,.159,.89);
      ping(0,155.56,.13,.88,318,.142,.58);
      sweep(.182,160,2700,.302,.62);
      ping(.351,587.33,.146,.66,110,.148,.28);
      ping(.595,62,.33,.63,317,.022,.74);
      ping(.687,146.83,.177,.55,572,.035,.48);
      spray(.597,.32,.41);
    }else if(kind==='finish'){
      sweep(0,5120,260,.58,.22);
      ping(.006,137,.29,.213,1138,.015,.54);
      sweep(.069,300,4730,.43,.172);
      spray(.089,.49,.237);
      ping(.094,73.42,.365,.698,472,.022,.84);
      ping(.102,293.66,.16,.456,819,.012,.44);
      ping(.101,2349,.208,.614,3590,.008,.16);
      ping(.114,3520,.089,.519);
      ping(.173,1175,.11,.59,998,.018,.27);
      // A second, lower crest carries the impact on phone speakers.
      ping(.145,146.83,.26,.54,394,.026,.59);
      sweep(.154,1430,180,.36,.34);
      spray(.235,.29,.47);
    }else if(kind==='victory'){
      // Resolve the semitone from the charge into a short D-major catch fanfare.
      [440,587.33,739.99,880,1174.66].forEach((hz,i)=>{
        const t=[0,.12,.24,.36,.57][i],life=i===4?.8:.41;
        ping(t,hz,.224,life,hz*.963,.01,.43);
        ping(t+.022,hz*2,.069,life*.8,hz*2.03,.009,.12);
        ping(t+.059,hz,.043,life*.76,hz*.996);
      });
      ping(0,220,.16,.476,328,.025,.39);
      for(const hz of [146.83,293.66,369.99,440])ping(.57,hz,.139,.82,hz*.986,.012,.34);
      spray(.57,.215,.59);
    }else if(kind==='beat'){
      // Keep the pulse behind the arrows. The harmonics survive phone speakers.
      for(const at of [0,.145]){
        ping(at,at?71:61,at?.11:.144,.217,at?156:129,.018,.92);
        ping(at+.003,at?144:122,.062,.151,248,.015,.71);
      }
    }else if(kind==='cutin'||kind==='abyssCutin'){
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
      const weight=last ? .54 : second ? .47 : perfect ? .49 : .39;
      let low=0,band=0;
      for(let i=0;i<count;i++){
        seed=Math.imul(1664525,seed)+1013904223|0;
        const t=i/count;
        const hz=second?1100+3980*(1-(1-t)**3):last?390+4600*(1-t)**4:530+4400*(1-t)**3;
        const f=2*Math.sin(Math.PI*hz/rate);
        low+=f*band;
        band+=f*(seed/2147483648-low-.72*band);
        data[i]+=weight*band*Math.min(1,i/330)*(1-t)**1.38;
      }
      if(second){
        spray(.002,.38,.072);
        ping(.005,216,.30,.116,1210,.009,.42);
        ping(.012,1760,.137,.15,790,.016,.22);
        spray(.019,.35,.107);
        ping(.032,164,.24,.19,425,.012,.48);
      }else{
        const heavy=last||perfect;
        spray(.003,heavy ? .52 : .39,.086);
        ping(.008,137,heavy ? .31 : .24,.15,980,.011,.42);
        ping(.014,760,.12,.095,3290,.02,.15);
        spray(.032,heavy ? .48 : .31,.165);
      }
      if(last){
        ping(.025,108,.29,.213,430,.013,.52);
        ping(.038,2349.32,.124,.21,3050,.008,.13);
        spray(.04,.39,.131);
        sweep(.038,1600,205,.32,.225);
        ping(.064,147,.286,.28,444,.016,.5);
        spray(.109,.31,.225);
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
      if(perfect){
        // Two detuned metal partials, then water thrown back from the shield.
        ping(.014,2940,.11,.18,3680,.007,.12);
        ping(.045,2637,.091,.56,2410,.012,.09);
        ping(.027,117,.235,.19,401,.012,.42);
        sweep(.034,480,2800,.218,.118);
        spray(.066,.255,.125);
      }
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
    }else if(kind==='rush'){
      // Four teeth make one seamless turn. Speed changes without restarting it.
      for(const [i,weight] of [.105,.072,.092,.069].entries()){
        const at=i*.056;
        ratchet(at,weight);
        ping(at+.003,315,weight*.55,.049,657,.009,.32);
      }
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
    if(['cutin','abyssCutin','slash','slash2','slash3','riposte','guard','parry',
        'feint','risk','punish','stun','ultimate','abyss','finish','victory'].includes(kind)){
      for(let i=0;i<data.length;i++)data[i]=.73*Math.tanh(data[i]*1.75);
    }
    return data;
  }

  function create(audio){
    const cache=new Map(),voices=new Set();
    let reel=null;
    function release(v){
      if(!voices.delete(v))return;
      if(v===reel)reel=null;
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
      return start(bus,kind,chain,dir);
    }
    function rush(amount){
      const bus=amount>0&&audio();
      if(!bus?.destination||bus.context?.state!=='running'){
        if(reel)cut(reel);
        return false;
      }
      if(reel&&reel.destination!==bus.destination)cut(reel);
      const speed=.86+.94*Math.min(1,amount);
      if(!reel)return start(bus,'rush',0,null,speed);
      if(reel.speed!==speed)try{
        reel.source.playbackRate.setTargetAtTime(speed,bus.context.currentTime,.047);
        reel.speed=speed;
      }catch(_){cut(reel);return false;}
      return true;
    }
    function start(bus,kind,chain,dir,speed){
      const c=bus.context, key=kind+((kind==='good'||kind==='perfect')?pitch(chain):'');
      let voice;
      try{
        if(!cache.has(key)){
          const pcm=synth(kind,chain),buffer=c.createBuffer(1,pcm.length,rate);
          buffer.getChannelData(0).set(pcm);
          cache.set(key,buffer);
        }
        // A mechanical accent must never displace a prompt.
        if(voices.size>=4){
          if(speed)return false;
          cut(reel||voices.values().next().value);
        }
        const source=c.createBufferSource();
        voice={source};voices.add(voice);
        source.buffer=cache.get(key);
        if(c.createStereoPanner&&(dir==='left'||dir==='right')){
          voice.pan=c.createStereoPanner();
          voice.pan.pan.value=dir==='left'?-.31:.31;
          source.connect(voice.pan);
          voice.pan.connect(bus.destination);
        }else source.connect(bus.destination);
        if(speed){
          source.loop=true;
          source.playbackRate.value=.86;
          source.playbackRate.setTargetAtTime(speed,c.currentTime,.047);
          voice.speed=speed;voice.destination=bus.destination;reel=voice;
        }
        source.onended=()=>release(voice);
        // Finish and victory can arrive on the very same tick. Keep the
        // fanfare clear of the downbeat, cancellable with the other voices.
        if(kind==='victory')source.start(c.currentTime+.20);
        else source.start();
        return true;
      }catch(_){
        if(voice)cut(voice);
        return false;
      }
    }
    return {play,stop,rush};
  }
  const api=Object.freeze({create,synth,rate});
  if(typeof module==='object'&&module.exports)module.exports=api;
  root.ShuRodSound=api;
})(globalThis);
