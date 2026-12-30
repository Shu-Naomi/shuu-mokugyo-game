/* v202: regional catch evidence and distinct fictional legendary fish. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.ShuRegional=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const bosses={
    kurouzu:{name:"黒渦",region:"offshore",asset:"assets/fish-hoojirozame-252-125.webp",price:13800,resistance:310,strength:6.25,minStrength:4,
      lengths:[[510,570],[570,645],[645,720],[720,805],[805,890],[890,1000]],base:"hoojirozame"},
    shiokakure:{name:"潮隠れ",region:"offshore",asset:"assets/shiokakure.svg",price:4200,resistance:185,strength:2.8,minStrength:2.4,
      lengths:[[45,60],[60,75],[75,95],[95,115],[115,140],[140,175]],base:"kasago"},
    streamNushi:{name:"渓流のヌシ",region:"stream",asset:"assets/stream-nushi-v202.png",price:3600,resistance:190,strength:3.2,minStrength:2.4,
      lengths:[[75,90],[90,110],[110,140],[140,170],[170,205],[205,250]],base:"yamame"},
    coastNushi:{name:"沿岸のヌシ",region:"coast",asset:"assets/coast-nushi-v202.png",price:5200,resistance:225,strength:3.8,minStrength:3,
      lengths:[[90,115],[115,145],[145,180],[180,220],[220,265],[265,320]],base:"kurodai"},
    caveNushi:{name:"地底湖のヌシ",region:"cave",asset:"assets/cave-nushi-v202.png",price:6800,resistance:250,strength:4.4,minStrength:3.4,
      lengths:[[120,150],[150,185],[185,230],[230,280],[280,340],[340,410]],base:"namazu"},
    starNushi:{name:"星降るヌシ",region:"lake",asset:"assets/star-nushi-v202.png",price:15000,resistance:320,strength:6,minStrength:4,
      lengths:[[260,330],[330,410],[410,510],[510,620],[620,740],[740,900]],base:"nushi"},
    hoshikagami:{name:"星鏡",region:"stream",asset:"assets/fish-hoshikagami.png",price:3900,resistance:182,strength:2.9,minStrength:2.4,
      lengths:[[60,74],[74,88],[88,104],[104,123],[123,145],[145,170]],base:"koi"},
    tsukibai:{name:"月這い",region:"mountainPond",asset:"assets/fish-tsukibai-252-172.png",price:5100,resistance:214,strength:3.67,minStrength:2.65,
      lengths:[[90,115],[115,145],[145,172],[172,211],[211,247],[247,302]],base:"unagi"},
    hanagoromo:{name:"花衣",region:"wetland",asset:"assets/fish-hanagoromo-252-172.png",price:3700,resistance:182,strength:3.09,minStrength:2.35,
      lengths:[[20,27],[27,34],[34,44],[44,56],[56,68],[68,85]],base:"tanago"},
    inahomori:{name:"稲穂守",region:"ruralCanals",asset:"assets/fish-inahomori-252-172.png",price:3350,resistance:174,strength:2.91,minStrength:2.25,
      lengths:[[30,40],[40,49],[49,58],[58,69],[69,85],[85,106]],base:"dojo"},
  };
  const ordinary={stream:["yamame","nijimasu","ayu","moroko","unagi","namazu","funa","koi","bass"],
    coast:["aji","shirogisu","bora","hirame","suzuki","madai","kasago","mebaru","ainame","kurodai"],
    cave:["funa","koi","namazu","unagi"]};
  const fish=Object.entries(bosses).map(([id,f])=>({id,name:f.name,price:f.price,resistance:f.resistance,w:0,icon:"🐋",shadowRow:4,legendary:true}));
  const descriptions={
    streamNushi:{habitats:["river"],locations:"星見渓流・淵の深場",ecology:"このゲームに登場する架空の巨大な渓流魚。青緑の背と銀色の斑点を持ち、速い流れの底で長い年月を過ごす。",tip:"渓流の川・池・沼で通常の魚を一通り釣り、流れの深い淵を探ってみよう。",rods:["starGazer","shoreReed","tideMaster"],baits:["river","worm","star"]},
    coastNushi:{habitats:["sea"],locations:"沿岸の小島・深場",ecology:"このゲームに登場する架空の巨大な海の魚。濃紺と銅色の鱗をまとい、白砂と岩礁の小島の間を静かに巡る。",tip:"沿岸で通常の魚を一通り釣ったら、小島の沖の深場へ。丈夫な海用の竿と大きな針で挑もう。",rods:["shoreReed","tideMaster"],baits:["shrimp","shell","star"]},
    caveNushi:{habitats:["lake"],locations:"岩窟の地下湖・深場",ecology:"このゲームに登場する架空の巨大な洞窟魚。淡い真珠色の体と長いひげを持つ。地下湖の底で水のわずかな動きを感じ取る。",tip:"地下湖に暮らす通常の四種類を釣ったら、さらに深い水へ。大きな体の深潜りを落ち着いていなそう。",rods:["tideMaster","starGazer"],baits:["worm","star"]},
    starNushi:{habitats:["lake"],locations:"夜の星降る湖・沖の深場",ecology:"このゲームに登場する架空の最後のヌシ。夜空のような鱗と長い銀色のひれを持つ、ひときわ巨大な魚。星湖のヌシとは別の存在。",tip:"渓流・沿岸・地底湖の三匹のヌシを釣った夜、星降る湖の深場を探ろう。星湖秘伝の餌にも反応する。",rods:["tideMaster","starGazer"],baits:["star","nushiSecret"]},
  };
  descriptions.shiokakure={habitats:["sea"],locations:"潮風島の岩場",ecology:"この世界の架空のぬし。岩そっくりの斑紋と扁平な体を持つ。驚くと岩陰へ戻り、静かになるとまた姿を現す。",tip:"短い投げでそっと落とす。岩へ戻る間は糸を送り、止まった隙に寄せよう。",rods:["shoreReed","tideMaster"],baits:["shell","smallShrimp","worm"]};
  const encyclopedia=Object.fromEntries(Object.entries(descriptions).map(([id,d],i)=>[id,{...d,number:id==="shiokakure"?67:21+i,
    scientific:"架空の魚",rarity:5,rarityLabel:id==="starNushi"?"星降る湖の最後のヌシ":"地域のヌシ",time:id==="starNushi"?"夜":"いつでも"}]));
  encyclopedia.hoshikagami={number:75,scientific:"架空のコイ",habitats:["lake"],rarity:5,rarityLabel:"葦の沼のぬし",locations:"葦の沼・岸際",time:"夜",
    ecology:"星鏡（ほしかがみ）。水面の星を銀黒の鱗に映して泳ぐ、この沼の架空のぬし。",tip:"夜、葦の沼の岸際へ練りエサと大きな針をそっと投げよう。",rods:["starGazer","shoreReed"],baits:["paste","worm"]};
  encyclopedia.kurouzu={number:107,scientific:"架空のサメ",habitats:["sea"],rarity:5,rarityLabel:"潮目のぬし",locations:"潮風島・東の潮目（深場）",time:"夜",
    ecology:"黒渦（くろうず）。月を隠すほど大きな背びれと、青白い潮紋を持つサメのぬし。渦の中心を回り、獲物の真下から浮上する。",
    tip:"夜、潮風島・東の潮目で海王の竿、活き小魚、ハリ大を装備。「黒渦を狙う」を選び深場へ投げよう。突進中は糸を送ろう。",rods:["tideMaster"],baits:["liveMinnow"]};
  encyclopedia.tsukibai={number:110,scientific:"伝承種　月這い（つきばい）",habitats:["lake"],rarity:5,rarityLabel:"峠の池のヌシ",
    locations:"峠の池・深場",time:"夜",ecology:"青黒い岩にまぎれるウナギに似た魚。体側の細い三日月と、ひと続きの背びれの白い縁が、身をくねらせるたびに光を返す。",
    tip:"夜、峠の池の深場へ。ハリ大に活き小魚を付けて遠投し、胴を巻く間は引きに逆らわず、ほどけたら巻こう。",rods:["starGazer","shoreReed"],baits:["liveMinnow","worm"]};
  encyclopedia.hanagoromo={number:111,scientific:"伝承種　花衣（はなごろも）",habitats:["lake"],rarity:5,rarityLabel:"水郷のヌシ",
    locations:"水郷の湿地・睡蓮の池（中層）",time:"朝",ecology:"睡蓮がひらく頃に葉の影から現れる。大きなタナゴのような薄い体に、花びらに似た緋色の鱗が集まって咲く。",
    tip:"朝の睡蓮の池。ハリ大に練りエサを付けて中層へ。花模様が見えたら横への切り返しに備えよう。",rods:["starGazer","shoreReed"],baits:["paste","river"]};
  encyclopedia.inahomori={number:112,scientific:"伝承種　稲穂守（いなほもり）",habitats:["lake","river"],rarity:5,rarityLabel:"田園のヌシ",
    locations:"田園の用水路・草陰のよどみ（中層）",time:"夕方",ecology:"口ひげで泥の中を探る、ドジョウに似た魚。水車の影を抜けると、実った稲穂のような金の斑点が並んで見える。",
    tip:"夕方の草陰のよどみへ、ミミズとハリ大で中くらいの距離を狙おう。底で体を丸めたら糸を送って待つ。",rods:["starGazer","shoreReed"],baits:["worm","river"]};
  const record=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
  function regionForSpot(spotId=""){
    if(/^mountain-(stream|pond|marsh)-/.test(spotId))return "stream";
    if(/^mountain-underground-/.test(spotId))return "cave";
    if(/^coast-(sand|reef)-/.test(spotId))return "coast";
    return null;
  }
  function normalize(state){
    const old=record(state.regionalCaught),next={};
    for(const [region,ids] of Object.entries(ordinary)){
      const source=record(old[region]);next[region]={};
      for(const id of ids){const n=Number(source[id]);if(Number.isFinite(n)&&n>0)next[region][id]=Math.min(999999,Math.floor(n));}
    }
    // Migrate explicit v201 locations once. Never guess the region of old catches.
    if(state.regionalCatchVersion!==1)for(const [id,r] of Object.entries(record(state.fishCatchRecords))){
      const region=regionForSpot(r?.last?.spotId);
      if(region&&ordinary[region].includes(id)&&state.caught?.[id]>0)next[region][id]=Math.max(1,next[region][id]||0);
    }
    state.regionalCaught=next;state.regionalCatchVersion=1;return state;
  }
  function recordCatch(state,fishId,context={}){
    if(context.practice)return false;
    const region=regionForSpot(context.spot);
    if(!region||!ordinary[region].includes(fishId))return false;
    state.regionalCaught||={};state.regionalCaught[region]||={};
    state.regionalCaught[region][fishId]=Math.min(999999,(state.regionalCaught[region][fishId]||0)+1);return true;
  }
  function complete(state,region){return !!ordinary[region]?.every(id=>state.regionalCaught?.[region]?.[id]>0);}
  function finalReady(state){return ["streamNushi","coastNushi","caveNushi"].every(id=>state.caught?.[id]>0);}
  function candidates(state,spotId,period,practice=false){
    if(practice)return {};
    if(spotId==="mountain-highPond-deep"&&period==="night")return {tsukibai:.071};
    if(spotId==="mountain-wetPond-mid"&&period==="morning")return {hanagoromo:.061};
    if(spotId==="mountain-canalBackwater-mid"&&period==="evening")return {inahomori:.069};
    if(spotId==="mountain-marsh-shallow"&&period==="night")return {hoshikagami:.055};
    if(spotId==="mountain-stream-deep"&&complete(state,"stream"))return {streamNushi:.075};
    if(/^coast-(sand|reef)-deep$/.test(spotId)&&complete(state,"coast"))return {coastNushi:.065};
    if(spotId==="mountain-underground-deep"&&complete(state,"cave"))return {caveNushi:.09};
    if(spotId==="lake-deep"&&period==="night"&&finalReady(state))return {starNushi:.06};return {};
  }
  function legendary(id){return id==="nushi"||Object.hasOwn(bosses,id);}
  return {bosses,ordinary,fish,encyclopedia,regionForSpot,normalize,recordCatch,complete,finalReady,candidates,legendary};
});
