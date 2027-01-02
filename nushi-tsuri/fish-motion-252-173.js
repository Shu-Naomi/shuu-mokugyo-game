/* Cosmetic swim styles only: no catch probabilities, fight physics or saves. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ShuFishMotion=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  // These are restrained animation choices for the existing elevated-camera
  // drawings, not a biological simulation. The head/fin roots stay connected.
  const families={
    cruise:{amplitude:6,shoulder:.27,falloff:1.65,wave:3.9,fin:1.6,pulse:.10},
    swift:{amplitude:5,shoulder:.43,falloff:1.7,wave:4.5,fin:1.2,pulse:.06},
    // A firm forebody leaves most of the visible stroke near the tail.
    thunniform:{amplitude:5.8,shoulder:.52,falloff:1.85,wave:4.1,fin:1.05,pulse:.045},
    hover:{amplitude:3.8,shoulder:.38,falloff:1.9,wave:3.4,fin:2.6,pulse:.25},
    bottom:{amplitude:4.5,shoulder:.30,falloff:1.8,wave:4.1,fin:1.8,pulse:.40},
    long:{amplitude:12,shoulder:.16,falloff:1.3,wave:6.9,fin:1,pulse:.12},
    flat:{amplitude:3.5,shoulder:.34,falloff:1.6,wave:5.8,fin:2.1,pulse:.32},
    heavy:{amplitude:6.5,shoulder:.32,falloff:1.8,wave:3.3,fin:1.7,pulse:.17},
  };
  const groups={
    cruise:'kawabatamoroko itachizame kanehira oomejirozame yoshikirizame sougyo laketrout browntrout moroko funa ayu yamame nijimasu iwana amago bora suzuki madai isaki ugui kawamutsu herabuna himemasu aburahaya bluegill tanago motsugo nigoi',
    swift:'shumokuzame hasu biwamasu tobiuo shiira itou aji wakasagi oikawa sayori masaba akakamasu buri hiramasa kanpachi shimaaji takabe',
    thunniform:'kurouzu hoojirozame onagazame katsuo suma kihada binnaga aosame',
    hover:'hariyo minokasago matsukasauo harisenbon umazurahagi mebaru kawahagi oyanirami medaka',
    bottom:'nekozame inahomori biwakoounamazu tenagaebi zarigani kijihata akaza juzukakehaze shiokakure kasago shirogisu ainame kajika kamatsuka mahaze gigi kawayoshinobori akahata donko houraihimeji',
    long:'hotokedojo tsukibai torafuzame tachiuo maanago gonzui unagi dojo utsubo',flat:'hirame magochi',
    heavy:'nattereri mitsukurizame hanagoromo nishiondenzame akame nishikigoi mejina hoshikagami aouo kokuchibasu koi namazu bass kurodai ishidai ishigakidai kuromejina raigyo streamNushi coastNushi caveNushi starNushi nushi',
  };
  // Short, restrained strokes keep the antennae and claws steady while
  // these bottom dwellers idle. The crayfish's escape uses its tail-curl pose.
  const variations={
    kawabatamoroko:[.75,1.14],hariyo:[.88,1.15],hotokedojo:[.69,1.09],nattereri:[.87,1.13],
    nekozame:[.9,.94],mitsukurizame:[1.06,.92],tsukibai:[1.23,1.07],hanagoromo:[.92,1.06],inahomori:[1.28,1.2],
    itachizame:[1.16,.94],onagazame:[1.45,1.19],torafuzame:[.92,1.04],
    shumokuzame:[1.08,1.09],nishiondenzame:[.79,.88],hoojirozame:[1.31,.84],kurouzu:[1.39,.76],
    nishikigoi:[.81,.92],mejina:[.94,1.05],hoshikagami:[.72,.84],
    kanehira:[.88,1.06],hasu:[1.03,1.14],biwamasu:[1.18,.96],biwakoounamazu:[1.42,1.17],
    tobiuo:[1.05,1.18],tachiuo:[1.18,1.15],minokasago:[.71,.84],matsukasauo:[.62,.96],
    oomejirozame:[1.24,.99],akame:[1.16,.91],harisenbon:[.68,1.13],
    katsuo:[.86,1.12],suma:[.94,1.05],kihada:[1.12,.93],binnaga:[1.02,.98],
    aosame:[1.2,.9],yoshikirizame:[1.17,.92],shiira:[1.08,1.16],
    tenagaebi:[.68,1.06],zarigani:[.48,.86],aouo:[.94,.86],sougyo:[1.1,.96],maanago:[.94,1.12],gonzui:[.72,1.18],itou:[1.24,.85],
    kijihata:[.91,.89],umazurahagi:[.63,1.08],akaza:[1.11,1.06],kokuchibasu:[1.04,1.1],juzukakehaze:[.7,1.16],unagi:[1.05,.97],dojo:[.78,1.18],utsubo:[1.08,1],koi:[.84,.9],namazu:[1.12,1.12],
    medaka:[.68,1.1],kawahagi:[.65,.85],buri:[1.08,.98],hiramasa:[.88,1.1],kanpachi:[1.12,.92],
    takabe:[.82,1.12],kuromejina:[.92,1.08],houraihimeji:[.86,.92],
    donko:[.78,.86],tanago:[.72,1.04],moroko:[.82,1.08],hirame:[.78,1.15],magochi:[.76,.85]};
  const profiles={};
  for(const [family,ids]of Object.entries(groups))for(const id of ids.split(' ')){
    const v=variations[id]||[1,1],p=families[family];
    profiles[id]=Object.freeze({...p,family,amplitude:p.amplitude*v[0],wave:p.wave*v[1]});
  }
  // The ribbon fin carries much of the cutlassfish stroke. Keep the
  // mako forebody stiffer than the blue shark, even when cruising.
  for(const [id,changes] of Object.entries({
    tachiuo:{amplitude:4.4,shoulder:.28,wave:5.4,pulse:.065},
    torafuzame:{amplitude:8.5,shoulder:.26,wave:5.85,pulse:.12},
    utsubo:{amplitude:12.5,shoulder:.13,wave:7.1,pulse:.085},
    aosame:{shoulder:.53,wave:4.1},yoshikirizame:{shoulder:.24,wave:5.15}
  }))profiles[id]=Object.freeze({...profiles[id],...changes});
  const aliases={nekozameOchre:"nekozame",mitsukurizameLilac:"mitsukurizame",hoojirozameObsidian:'hoojirozame',oomejirozameOrange:'oomejirozame',buriMojako:'buri',buriYoung:'buri',tanagoGold:'tanago',raigyoAlbino:'raigyo',kamatsukaAlbino:'kamatsuka',
    madaiBlue:'madai',dojoAlbino:'dojo',unagiAlbino:'unagi',medakaGold:'medaka',namazuAlbino:'namazu',koiGold:'koi',funaGold:'funa'};
  const profile=id=>profiles[aliases[id]||id]||profiles.moroko;
  // The first three columns describe a backbone, the following four describe
  // swimming in open water, coasting in the tank and fanning the paired fins.
  // The travel wave is measured in radians along the active part of the spine.
  const muscle = {
    //                shoulder, wave, wrist, fight, tank, glide, fin Hz
    minnow:          [.34,4.25,1.37,.99,.54,.84,1.45],
    carp:            [.23,3.87,1.12,1.13,.52,.69,.84],
    stream:          [.33,4.06,1.35,1.04,.61,.56,1.17],
    salmon:          [.28,4.32,1.23,1.12,.59,.60,1.03],
    catfish:         [.17,5.17,1.08,1.24,.74,.76,.71],
    eel:             [.09,7.53,.63,1.61,1.02,.34,.83],
    loach:           [.14,6.84,.82,1.41,.82,.72,1.14],
    bass:            [.31,3.91,1.20,1.19,.53,.81,.96],
    perch:           [.36,3.79,1.26,.94,.47,.71,1.08],
    jack:            [.41,3.64,1.54,1.08,.65,.49,1.27],
    bream:           [.36,3.76,1.28,1.04,.49,.72,.95],
    rock:            [.38,3.49,1.24,1.10,.40,.91,.82],
    goby:            [.27,4.47,1.13,1.19,.62,.93,1.21],
    flounder:        [.23,4.08,1.21,.81,.42,.85,.94],
    lord:            [.20,4.16,1.08,1.24,.64,.54,.64],
    hover:           [.51,3.14,1.45,.71,.24,.88,1.78],
    bill:            [.49,3.66,1.48,1.03,.56,.57,1.16],
    tuna:            [.51,3.35,1.63,1.02,.65,.33,.82],
    ribbon:          [.19,6.75,.82,.83,.51,.47,.81],
    puffer:          [.64,2.78,1.16,.67,.26,.72,2.35],
    glider:          [.49,3.63,1.54,1.20,.63,.66,1.00],
    shark:           [.27,4.14,1.25,1.23,.76,.39,.39],
    sleeper:         [.24,3.53,1.18,.91,.54,.34,.32],
    zebra:           [.18,5.32,1.03,1.23,.84,.49,.43],
    hammer:          [.39,4.21,1.38,1.11,.73,.37,.51],
    lion:            [.58,3.10,1.27,.78,.31,.81,.66],
  };
  const unit=n=>Math.max(0,Math.min(1,n));
  const ease=n=>{n=unit(n);return n*n*(3-2*n);};
  const tau=2*Math.PI;
  const rests={
    hotokedojo:[3.7,.17],hariyo:[3.05,.22],
    kajika:[4.1,.35],mahaze:[3.9,.27],magochi:[5.6,.40],kawayoshinobori:[3.6,.32],
    juzukakehaze:[3.8,.30],akaza:[4.8,.33],kamatsuka:[4.2,.23],shiokakure:[5.8,.43],
    kasago:[5.2,.34],kijihata:[4.9,.28],akahata:[4.6,.27],donko:[4.4,.56],
    hirame:[6.4,.42],dojo:[4.6,.19],
  };
  function travelClock(id,seconds,individual=0){
    const t=Math.max(0,Number(seconds)||0),rest=rests[id];
    if(!rest)return t;
    const [cycle,hold]=rest,offset=individual*.41;
    const clock=(t+offset)/cycle, lap=Math.floor(clock);
    return cycle*(lap+ease((clock-lap-hold)/(1-hold)))-offset;
  }
  // This is the integral of smoothstep, including its constant-speed end.
  const integral=u=>u<=0?0:u>=1?u-.5:u*u*u*(1-u*.5);
  // Each resident has a fixed route in the portable tank, including the
  // scheduled return from feeding. Put stops inside the straights, never
  // inside an arc. Both the position and the tail use this same clock.
  function tankClock(id,seconds,travel,turn,offset=0){
    const t=Math.max(0,Number(seconds)||0),rest=rests[id];
    if(!rest)return {time:t+offset,rate:1,elapsed:t};
    const [cycle,hold]=rest,leg=travel+turn;
    const count=Math.max(1,Math.round(travel/cycle)),span=travel/count;
    const moving=(1-hold)/2;
    // Accelerate, cruise and brake to a stop in equal thirds. Integrating
    // from unit speed to rest covers exactly half the interval. Mirror
    // that curve to glide out of the stop and into the next turn.
    const cruise=1.5/(1-hold)-.25;
    function sample(at){
      const start=Math.floor(at/leg)*leg,local=at-start;
      if(local>=travel)return {time:at,rate:1};
      const step=Math.floor(local/span)*span,u=(local-step)/span;
      const x=Math.min(u,1-u);
      if(x>=moving)return {time:start+step+span/2,rate:0};
      const p=x/moving,rise=3*p,brake=rise-2;
      const distance=moving*(p+((cruise-1)*integral(rise)-cruise*integral(brake))/3);
      return {time:start+step+span*(u<=.5?distance:1-distance),
        rate:1+(cruise-1)*ease(rise)-cruise*ease(brake)};
    }
    const clock=sample(t+offset);
    clock.elapsed=offset?clock.time-sample(offset).time:clock.time;
    return clock;
  }
  // A room aquarium shows a single fish over a long crossing. Let bottom
  // dwellers settle on each straight, never halfway through a turn. Add
  // the rest time to the journey instead of racing to catch up afterwards.
  function homeClock(id,seconds,travel,turn){
    const t=Math.max(0,Number(seconds)||0),rest=rests[id];
    if(!rest)return {time:t,rate:1};
    const count=Math.max(1,Math.round(travel/12));
    const glide=travel/count,ramp=Math.min(3.2,glide*.5);
    const pause=rest[0]*rest[1],extra=ramp+pause;
    const span=glide+extra,leg=count*span+turn;
    const lap=Math.floor(t/leg),local=t-lap*leg;
    const hop=Math.min(count-1,Math.floor(local/span));
    const brake=(local-hop*span-(glide-ramp)*.5)/ramp;
    const push=brake-extra/ramp;
    const lost=(lap*count+hop)*extra+ramp*(integral(brake)-integral(push));
    return {time:t-lost,rate:1-ease(brake)+ease(push)};
  }
  function phase(id,seconds,speed=1,bottom=false,individual=0,routeTime=null){
    const t=Math.max(0,Number(seconds)||0),p=profile(id);
    // Keep some muscle tone between scoots. The same resident offset is
    // used by the tank path and the stroke, even in a group of identical fish.
    const index=individual/1.618;
    const travel=rests[id] ? .16*t+.84*(routeTime??(travelClock(id,t,index)-travelClock(id,0,index))) : t;
    const clock=travel*speed;
    return (clock+p.pulse*Math.sin(clock*1.7+individual))/(bottom?.24:.18)+individual;
  }

  // Both controllers return a pose to the painter. No clocks or draw calls
  // here can consume random numbers, change velocity or advance the fight.
  // A segment starts following the new course only after the turn reaches
  // it. The head and peduncle progress monotonically from 0 to pi, so a
  // variable-radius turn meets either straight pass with no last-frame pop.
  const flexibility=Object.freeze({
    eel:1.18,loach:1.10,ribbon:1.11,catfish:1.04,carp:.91,rock:.79,hover:.67,
    puffer:.50,flounder:.65,glider:.83,shark:.96,tuna:.80,bill:.76,perch:.91,
    minnow:1.04,jack:.98,goby:.94,stream:1.04,sleeper:.79,lion:.75,
  });
  function follow(style,heading,o){
    if(o.scene!=='tank'||o.reduced||!o.course||heading<=0||heading>=6)return null;
    const t=o.course>0?heading/6:1-heading/6;
    // Sharper out on one bank, more room on the other. Alternating by
    // individual avoids synchronised schools and is deterministic on seek.
    const seed=o.individual||0,swift=unit(o.sharpness??(.48+.32*o.course*Math.cos(seed*1.51)+
      .29*((o.pace??.68)-.60)+.28*(o.feed||0)));
    const flex=flexibility[style]??1;
    const amount=(.244+.19*swift)*Math.min(1.11,flex);
    const lead=amount*.78,delay=Math.min(.54,amount*1.04);
    // Faster at the apex on a hard turn. A gentle change of course
    // spreads its angular speed evenly and never locks either end.
    const push=x=>x+(.44+.51*swift)*(ease(x)-x);
    const front=push(unit(t/(1-lead))),tail=push(unit((t-delay)/(1-delay)));
    const sign=o.course>0?1:-1;
    const strength=Math.sin(t*Math.PI)*unit(Math.abs(o.course));
    const curl=sign*Math.PI*unit(Math.abs(o.course));
    return {lead:(front-t)*curl,lag:(tail-t)*curl,
      look:strength*(.12+.11*swift)*flex,damp:strength*flex,
      dive:strength*(.055+.19*ease((t-.35)*3))*(1-.27*swift),swift};
  }

  function aquariumStroke(style,o) {
    const [shoulder,wave,wrist,,power,coast,hz]=muscle[style];
    const t=o.seconds, seed=o.individual||0;
    const yaw=o.yaw||0,turn=Math.sin(yaw)*(o.course||0);
    const frame=o.frame,beat=frame*Math.PI/4;
    const feeding=unit(o.feed||0), bite=unit(o.bite||0);
    // Brief fixations alternate with a forward glance. The eyes follow
    // the pellet before the jaw opens and ease back after the bite.
    const interest=unit(o.attention??Math.max(feeding,bite));
    const glance=ease((Math.cos(t*1.84+seed+Math.sin(t*.37))+.11)*1.33);
    const pace=unit(o.pace??.7),glide=ease((.5+.41*Math.sin(t*1.61+seed)+.23*Math.sin(t*2.57+seed*3)-.31)*1.6);
    const drift=coast*glide*(1-Math.abs(turn))*(1-feeding);
    const push=unit(.13+.74*pace+.25*Math.abs(turn)+.56*feeding);
    const thrust=unit(push*(1-.86*drift)*(1-.56*bite));
    const brake=unit(.55*drift+.46*(1-pace)+.39*Math.abs(turn)+.64*bite);
    const fin=t*tau*hz+seed+.23*Math.sin(t*2.1+seed);
    const breath=.5+.5*Math.sin(t*(3.47+.63*hz)+seed*2.6+.28*Math.sin(1.74*t));
    return {
      shoulder,wave,wrist,phase:beat-.145*Math.sin(2*beat-.7),
      amplitude:power*(.06+thrust),drive:thrust,brake,turn,brace:0,shake:0,
      lookAhead:.025+.078*glance+.067*interest,
      lookUp:.165*interest+.042*Math.cos(.94*t+seed*.83)*(1-interest),
      fin,breath,open:o.scene==='lure'?unit(o.jaw??bite):bite,tilt:-.09*feeding,roll:.093*turn,
      glint:.085*Math.sin(t*1.22+seed)+.06*turn,scene:'tank',
    };
  }
  function fightStroke(style,o) {
    const [shoulder,wave,wrist,power,,,hz]=muscle[style];
    // The display clock already integrates real acceleration. Only bend
    // within each beat, so a change of mood cannot jump across the cycle.
    const t=o.seconds,beat=o.frame*Math.PI/4;
    const line=unit(o.line||0),tired=unit(o.fatigue||0),load=unit(o.drive??.45);
    const turn=Math.sin(o.yaw||0)*(o.course||0);
    const effort=unit(((o.effort||1)-1)/1.8);
    const surge=unit(.82*load+.21*effort+.12*line);
    const drive=unit((.10+surge+.11*Math.abs(turn))*(1-.22*tired));
    const kick=.14+.21*drive;
    const phase=beat-kick*Math.sin(2*beat-.62);
    const shake=o.thrash ? Math.sin(t*23.4)*(.38+.62*drive) : 0;
    const brace=Math.max(-1,Math.min(1,(o.bend||0)+line*(.21*Math.sin(t*6.4)+.14*Math.sin(t*3.7))));
    const brake=unit(.62*(1-drive)+.35*Math.abs(turn)+.25*Math.abs(brace));
    return {
      shoulder,wave:wave+.31*drive,wrist,phase,
      amplitude:power*(.12+.87*drive+.20*effort),drive,brake,turn,brace,shake,
      lookAhead:.07+.048*drive-.055*brace,lookUp:.095*line+.02*Math.sin(beat),
      fin:t*tau*(hz+.36)+.32*Math.sin(beat),
      breath:.68-.33*unit(o.jaw||0)+.32*Math.sin(t*(6.7+hz)+.31*Math.sin(beat)),
      open:unit(o.jaw||0),tilt:.052*shake,roll:.172*turn+.12*brace+.075*shake,
      glint:.12*Math.sin(beat-.7)+.09*turn,scene:'fight',
    };
  }
  // Out of water the jaw is supported by the hook. The tail can still
  // thrash into depth, but the dorsal edge no longer rides the water.
  function hangingStroke(style,o){
    const [shoulder]=muscle[style];
    const strength=unit((o.load||0)*4.5);
    return {
      shoulder:Math.min(shoulder,.36),wave:1.08,wrist:.68,
      phase:o.frame*Math.PI/4,amplitude:1.62*Math.sqrt(strength),
      drive:0,brake:0,turn:0,brace:0,shake:0,fin:0,breath:0,
      open:unit(o.jaw||0),tilt:0,roll:0,glint:0,still:true,scene:'landing',
    };
  }
  // Bury the tail of a grounded flounder, but leave its breathing visible.
  function articulate(style,options){
    if(!Object.hasOwn(muscle,style))return null;
    const o={seconds:0,frame:0,...options};
    const pose=o.scene==='landing'?hangingStroke(style,o)
      : o.scene==='fight'?fightStroke(style,o):aquariumStroke(style,o);
    if(style==='flounder'&&o.scene==='fight'){
      const lift=unit(o.flatLift??1);
      pose.lift=lift;
      for(const key of ['amplitude','turn','brace','shake','tilt','roll','drive','brake','glint'])pose[key]*=lift;
    }
    if(o.reduced||o.scene==='guide'){
      Object.assign(pose,{phase:0,amplitude:0,drive:0,brake:0,turn:0,brace:0,shake:0,
        lookAhead:0,lookUp:0,fin:0,breath:0,open:0,tilt:0,roll:0,glint:0,still:true});
    }
    return pose;
  }
  // Fight-only effort. Aquarium gait and all simulation inputs remain unchanged.
  // Heavy fish load a broad stroke then glide; swift fish use quicker, tighter
  // strokes. These are artistic rhythms, not biological measurements.
  const fightFamilies={
    cruise:{cycle:1.6,cadence:3.2,effort:1.85},
    swift:{cycle:1.05,cadence:4.8,effort:1.65},
    thunniform:{cycle:1.18,cadence:4.6,effort:1.85},
    hover:{cycle:1.3,cadence:3.5,effort:1.65},
    bottom:{cycle:1.9,cadence:2.6,effort:1.8},
    long:{cycle:1.8,cadence:2.8,effort:1.65},
    flat:{cycle:2.1,cadence:2.2,effort:1.55},
    heavy:{cycle:2.2,cadence:3,effort:2.15},
  };
  const fightOverrides={
    hotokedojo:{cycle:1.48,cadence:3.42,effort:1.68},
    hariyo:{cycle:1.27,cadence:4.63,effort:1.53},
    kawabatamoroko:{cycle:1.15,cadence:4.44,effort:1.72},
    nattereri:{cycle:1.54,cadence:3.83,effort:2.12},
    nekozame:{cycle:2.46,cadence:2.81,effort:1.96},
    mitsukurizame:{cycle:2.06,cadence:3.98,effort:2.3},
    tsukibai:{cycle:1.62,cadence:4.11,effort:2.55},
    hanagoromo:{cycle:2.14,cadence:3.33,effort:2.17},
    inahomori:{cycle:2.41,cadence:4.18,effort:2.31},
    hoojirozame:{cycle:1.86,cadence:3.58,effort:2.08},
    kurouzu:{cycle:2.15,cadence:3.35,effort:2.38},
    streamNushi:{cycle:1.5,cadence:4.2,effort:2.2},
    coastNushi:{cycle:1.9,cadence:3.6,effort:2.4},
    caveNushi:{cycle:2.5,cadence:2.6,effort:2.35},
    nushi:{cycle:2.2,cadence:3.2,effort:2.45},
    starNushi:{cycle:2.35,cadence:4,effort:2.8},
  };
  // Project the lateral stroke into the elevated fight camera. Excursions
  // are fractions of the visible body length, so juveniles and adults read
  // alike on the small screen. The two tuna keep a firmer forebody, while
  // the blue shark carries a longer wave down its trunk.
  const pelagicStrokes={
    // The thresher loads its long upper lobe behind a steady trunk, while
    // the zebra shark carries a longer wave through its tapering body.
    // Broad, measured strokes behind the rigid forebody.
    hoojirozame:  {shoulder:.45, sweep:.131, shortening:.128, wave:3.64, tankLoad:.35},
    kurouzu:      {shoulder:.45, sweep:.138, shortening:.134, wave:3.38, tankLoad:.35},
    itachizame:   {shoulder:.30, sweep:.123, shortening:.11, wave:4.10, tankLoad:.40},
    onagazame:    {shoulder:.42, sweep:.178, shortening:.15, wave:6.15, tankLoad:.48},
    torafuzame:   {shoulder:.26, sweep:.134, shortening:.081, wave:5.85, tankLoad:.39},
    shumokuzame:  {shoulder:.44, sweep:.115, shortening:.114, wave:4.87, tankLoad:.42},
    nishiondenzame:{shoulder:.29, sweep:.084, shortening:.076, wave:3.18, tankLoad:.29},
    kanehira:     {shoulder:.38, sweep:.095, shortening:.085, wave:3.9, tankLoad:.34},
    hasu:         {shoulder:.31, sweep:.105, shortening:.105, wave:4.55, tankLoad:.35},
    biwamasu:     {shoulder:.34, sweep:.126, shortening:.105, wave:4.20, tankLoad:.36},
    biwakoounamazu:{shoulder:.18, sweep:.147, shortening:.09, wave:6.40, tankLoad:.44},
    tobiuo:       {shoulder:.51, sweep:.135, shortening:.115, wave:4.05, tankLoad:.36},
    tachiuo:      {shoulder:.28, sweep:.07, shortening:.038, wave:5.4, tankLoad:.38},
    minokasago:   {shoulder:.59, sweep:.06, shortening:.055, wave:3.25, tankLoad:.31, scullBeats:1},
    matsukasauo:  {shoulder:.57, sweep:.073, shortening:.066, wave:3.50, tankLoad:.32, scullBeats:2},
    oomejirozame: {shoulder:.23, sweep:.115, shortening:.13, wave:4.5, tankLoad:.38},
    akame:        {shoulder:.38, sweep:.15, shortening:.125, wave:3.7, tankLoad:.33},
    harisenbon:   {shoulder:.62, sweep:.065, shortening:.078, wave:3.15, tankLoad:.26},
    katsuo:       {shoulder:.39, sweep:.095, shortening:.12, wave:3.65},
    suma:         {shoulder:.37, sweep:.105, shortening:.125, wave:4.05},
    kihada:       {shoulder:.45, sweep:.11, shortening:.13, wave:3.80},
    binnaga:      {shoulder:.44, sweep:.09, shortening:.112, wave:3.50},
    aosame:       {shoulder:.52, sweep:.115, shortening:.119, wave:4.10},
    buri:         {shoulder:.39, sweep:.113, shortening:.107, wave:4.15},
    yoshikirizame:{shoulder:.24, sweep:.125, shortening:.115, wave:5.15},
    shiira:       {shoulder:.28, sweep:.11, shortening:.125, wave:4.70},
  };
  for(const p of [...Object.values(fightFamilies),...Object.values(fightOverrides)])Object.freeze(p);
  const fightProfile=id=>fightOverrides[id]||fightFamilies[profile(id).family];
  function strokeDrive(speed, mood, escaping, bracing, fatigue){
    const pace=Math.min(1,Math.max(0,speed)/5);
    let drive;
    if(escaping)drive=.49+.51*pace;
    else if(bracing)drive=.62+.24*pace;
    else if(mood?.calm)drive=.06+.29*pace;
    else drive=.18+.64*pace+(mood?.danger ? .17 : 0);
    return drive*(1-.35*Math.max(0,Math.min(1,fatigue)));
  }
  function fight(id,seconds,options={}){
    if(options.reduced)return {extraFrame:0,effort:1};
    const p=fightProfile(id),t=Math.max(0,Number(seconds)||0),angle=t*Math.PI*2/p.cycle;
    // Positive derivative and no mood-dependent phase reset: a new window,
    // warning or turn never reverses or jumps the tail's cycle.
    const extraFrame=t*p.cadence+.15*p.cadence*p.cycle/(Math.PI*2)*Math.sin(angle);
    const age=Math.max(0,Number(options.age)||0),remaining=Number.isFinite(options.remaining)?Math.max(0,options.remaining):1;
    const envelope=Math.min(1,age/.24,remaining/.24);
    const surge=.35+.65*((1+Math.sin(angle))/2)**2;
    const effort=options.quiet?1:options.calm?1.25:1.25+(p.effort-1.25)*envelope*surge;
    return {extraFrame,effort};
  }
  // Beat period in milliseconds and maximum foreshortening, as a body length fraction.
  const landingFamilies = {
    cruise:[500,.14], swift:[355,.13], thunniform:[450,.16], hover:[570,.085],
    bottom:[640,.12], long:[680,.19], flat:[710,.075], heavy:[740,.17],
  };
  const landingSpecies = {
    hotokedojo:[423,.17],hariyo:[340,.096],kawabatamoroko:[309,.116],nattereri:[471,.201],
    kanehira: [325, .145], hasu: [370, .17], biwamasu: [440, .19], biwakoounamazu: [640, .235],
    tobiuo: [300, .195], tachiuo: [520, .18], minokasago: [565, .12], matsukasauo: [395, .155],
    itachizame: [565, .235],
    nekozame:[810,.162],mitsukurizame:[704,.207],tsukibai:[600,.243],
    hanagoromo:[620,.176],inahomori:[555,.221], onagazame: [475, .265], torafuzame: [785, .14],
    shumokuzame: [480, .20], nishiondenzame: [920, .115], hoojirozame: [605, .24], kurouzu: [715, .25],
    oomejirozame: [590, .22], akame: [420, .205], harisenbon: [325, .12],
    katsuo: [335, .17], suma: [365, .18], kihada: [470, .20], binnaga: [490, .175],
    aosame: [420, .205], yoshikirizame: [660, .22], shiira: [375, .215],
  };
  function landing(id, elapsedMs, reduced) {
    // Long-armed shrimp give short abdominal flicks and paddle their legs
    // when lifted; the separate shrimp renderer keeps the hooked head still.
    // A zero load is the reduced-motion resting pose, not a fish-tail stroke.
    if (id==='tenagaebi') return reduced
      ? {swimFrame:0,landingLoad:0}
      : {swimFrame:Math.max(0,elapsedMs)/340*8,landingLoad:.08};
    // Slower than the shrimp's flick. The crayfish opens each pincer in turn.
    if (id==='zarigani') return reduced
      ? {swimFrame:0,landingLoad:0}
      : {swimFrame:Math.max(0,elapsedMs)/620*8,landingLoad:.1};
    if (reduced) return {swimFrame:0,landingLoad:0};
    const gait=profile(id);
    const [period,load]=landingSpecies[id] || landingFamilies[gait.family];
    const beats=Math.max(0,elapsedMs)/period;
    const pulse=.32+.68*(.5+.5*Math.cos(beats*2*Math.PI/3))**2;
    return {swimFrame:beats*8,landingLoad:load*pulse};
  }
  return Object.freeze({profile,phase,travelClock,tankClock,homeClock,articulate,follow,fight,fightProfile,strokeDrive,landing,
    pelagicStrokes:Object.freeze(pelagicStrokes),profiles:Object.freeze(profiles)});
});
