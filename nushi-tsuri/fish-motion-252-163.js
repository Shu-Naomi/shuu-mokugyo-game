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
    cruise:'itachizame kanehira oomejirozame yoshikirizame sougyo laketrout browntrout moroko funa ayu yamame nijimasu iwana amago bora suzuki madai isaki ugui kawamutsu herabuna himemasu aburahaya bluegill tanago motsugo nigoi',
    swift:'shumokuzame hasu biwamasu tobiuo shiira itou aji wakasagi oikawa sayori masaba akakamasu buri hiramasa kanpachi shimaaji takabe',
    thunniform:'kurouzu hoojirozame onagazame katsuo suma kihada binnaga aosame',
    hover:'minokasago matsukasauo harisenbon umazurahagi mebaru kawahagi oyanirami medaka',
    bottom:'biwakoounamazu tenagaebi zarigani kijihata akaza juzukakehaze shiokakure kasago shirogisu ainame kajika kamatsuka mahaze gigi kawayoshinobori akahata donko houraihimeji',
    long:'torafuzame tachiuo maanago gonzui unagi dojo utsubo',flat:'hirame magochi',
    heavy:'nishiondenzame akame nishikigoi mejina hoshikagami aouo kokuchibasu koi namazu bass kurodai ishidai ishigakidai kuromejina raigyo streamNushi coastNushi caveNushi starNushi nushi',
  };
  // Short, restrained strokes keep the antennae and claws steady while
  // these bottom dwellers idle. The crayfish's escape uses its tail-curl pose.
  const variations={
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
  const aliases={hoojirozameObsidian:'hoojirozame',oomejirozameOrange:'oomejirozame',buriMojako:'buri',buriYoung:'buri',tanagoGold:'tanago',raigyoAlbino:'raigyo',kamatsukaAlbino:'kamatsuka',
    madaiBlue:'madai',dojoAlbino:'dojo',unagiAlbino:'unagi',medakaGold:'medaka',namazuAlbino:'namazu',koiGold:'koi',funaGold:'funa'};
  const profile=id=>profiles[aliases[id]||id]||profiles.moroko;
  // Donko settles between short, smooth advances. This continuous clock is
  // cosmetic only; no timers, randomness, save state or game-time changes.
  function travelClock(id,seconds,individual=0){
    const t=Math.max(0,Number(seconds)||0);
    if(id!=='donko')return t;
    const cycle=4.4,offset=individual*.41,clock=t+offset,turn=Math.floor(clock/cycle),part=clock/cycle-turn;
    const p=Math.max(0,Math.min(1,(part-.56)/.44));
    return turn*cycle+cycle*p*p*(3-2*p)-offset;
  }
  function phase(id,seconds,speed=1,bottom=false,individual=0){
    if(id==='donko'){
      const t=Math.max(0,Number(seconds)||0);
      // The body may settle, but gentle fin/breathing motion never freezes.
      seconds=.16*t+.84*(travelClock(id,t,individual)-travelClock(id,0,individual));
    }
    const p=profile(id),clock=Math.max(0,Number(seconds)||0)*speed;
    // The derivative remains positive: a tail push eases into a glide rather
    // than pausing in an integer pose. Individual offsets prevent lockstep.
    return (clock+p.pulse*Math.sin(clock*1.7+individual))/(bottom?.24:.18)+individual;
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
    kanehira: [325, .145], hasu: [370, .17], biwamasu: [440, .19], biwakoounamazu: [640, .235],
    tobiuo: [300, .195], tachiuo: [520, .18], minokasago: [565, .12], matsukasauo: [395, .155],
    itachizame: [565, .235], onagazame: [475, .265], torafuzame: [785, .14],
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
  return Object.freeze({profile,phase,travelClock,fight,fightProfile,strokeDrive,landing,
    pelagicStrokes:Object.freeze(pelagicStrokes),profiles:Object.freeze(profiles)});
});
