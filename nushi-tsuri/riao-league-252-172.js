// Riao's five-fish league. Rules and rewards are independent of animation and the fishing RNG.
(function(root, build) {
  const api=build();
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.ShuRiaoLeague=api;
})(globalThis, function(){
  'use strict';
  const waters=['川','海','湖'];
  // Each face has its own printed stats. Rarity, individual size and art never modify them.
  const abilities={
    grit:['庶民の意地','相手の基礎値が6なら＋3'],
    mud:['泥隠れ','大物網を無効化'],
    slip:['すり抜け','大物網と横取りを防ぐ'],
    school:['群れの力','ほかに小型の未使用魚が2匹以上なら＋2'],
    poison:['毒の反撃','負けても相手の獲得点を1減らす'],
    king:['海の暴君','海で＋1。仕掛けを添えられない'],
    rush:['先駆け','第1局で＋1'],
    chase:['追い風','勝ち点が負けていれば＋1'],
    end:['最後の一泳ぎ','第3局以降は＋1'],
    lure:['餌取り','相手が撒き餌を出すと＋1'],
    drift:['回遊','前の局と水域が違えば＋1'],
    home:['縄張り','前の局と同じ水域なら＋2'],
    wild:['遠征','基礎値が2以下なら＋2'],
    read:['見切り','相手が切り札なら＋1'],
    lone:['一本勝負','双方が仕掛けなしなら＋1'],
    trap:['待ち伏せ','相手の基礎値が自分より2以上高いと＋1'],
    star:['星の導き','勝ち点が同じなら＋1'],
    calm:['静かな一手','自分だけ仕掛けなしなら＋1']
  };
  // river / sea / lake, * = small, ! = legendary
  const faces=`
funa 304 grit *
moroko 304 school *
koi 405 home
aji 130 school *
ayu 512 rush *
yamame 513 drift
namazu 405 mud
unagi 533 slip
bass 405 lure
kurodai 251 read
kasago 041 home
suzuki 352 chase
hirame 051 trap
nushi 316 star !
bora 343 wild
mebaru 041 end *
nijimasu 514 drift
shirogisu 140 rush *
ainame 151 home
madai 160 lone
streamNushi 603 rush !
coastNushi 261 read !
caveNushi 406 mud !
starNushi 426 star !
hoshikagami 306 calm !
iwana 612 lone
amago 513 lure
kajika 403 mud *
wakasagi 214 school *
dojo 404 slip *
isaki 050 drift
ugui 433 rush *
oikawa 413 school *
kawahagi 041 lure
tanago 204 school *
motsugo 303 end *
medaka 303 school *
kamatsuka 413 mud *
nigoi 514 chase
raigyo 305 read
kawamutsu 503 rush *
herabuna 205 calm
himemasu 315 end
mahaze 241 mud *
sayori 140 school *
masaba 050 rush
gigi 403 poison *
bluegill 214 lure *
aburahaya 403 wild *
magochi 051 trap
oyanirami 403 read *
akakamasu 050 rush
ishidai 151 calm
kawayoshinobori 403 home *
utsubo 051 slip
buri 061 drift
hiramasa 060 rush
kanpachi 060 chase
shimaaji 050 star
ishigakidai 051 home
akahata 051 read
donko 403 trap *
takabe 040 school *
kuromejina 051 calm
houraihimeji 041 lure *
browntrout 415 lone
laketrout 306 end
kijihata 050 trap
umazurahagi 140 lure
akaza 402 poison *
kokuchibasu 315 drift
juzukakehaze 204 mud *
nishikigoi 305 star
mejina 151 chase
aouo 406 home
sougyo 415 lure
maanago 150 slip
gonzui 040 poison *
itou 614 end
tenagaebi 403 trap *
zarigani 404 home *
katsuo 050 drift
suma 051 rush
kihada 060 drift
binnaga 060 end
aosame 060 read
yoshikirizame 061 drift
shiira 051 rush
oomejirozame 461 chase
akame 451 trap
harisenbon 040 poison *
kanehira 403 school *
hasu 513 chase
biwamasu 315 drift
biwakoounamazu 206 mud
tobiuo 141 wild *
tachiuo 050 end
minokasago 040 poison
matsukasauo 140 star *
itachizame 160 lure
onagazame 060 end
torafuzame 051 mud
shumokuzame 060 read
nishiondenzame 050 calm
hoojirozame 060 king
shiokakure 162 slip !
kurouzu 060 king !
iwashi 140 school *
fugu 141 poison *
nekozame 041 trap
mitsukurizame 060 rush
tsukibai 306 drift !
hanagoromo 206 school !
inahomori 504 mud !
nattereri 205 rush
kawabatamoroko 104 school *
hariyo 203 home *
hotokedojo 304 slip *
`;
  const catalog=Object.fromEntries(faces.trim().split('\n').map(line=>{
    const [id,stats,skill,tag]=line.split(' ');
    return [id,{id,stats:Array.from(stats,Number),skill,small:tag==='*',boss:tag==='!',six:stats.includes('6')}];
  }));
  const ids=Object.keys(catalog);
  const starter=['funa','ayu','aji','bora','suzuki','namazu','unagi','iwashi'];
  const ranks=['N','R','SR','SSR','UR'];
  const specials={iwashi:'イワシ',fugu:'フグ'};
  const seasons={spring:'春',summer:'夏',autumn:'秋',winter:'冬'};
  const packs=[
    ['お手軽',100,3,0],['通常',300,5,1],['高級',1000,5,2],['季節限定',500,5,1]
  ];
  const tools={
    none:['なし','魚と切り札だけで勝負'],
    net:['大物網','相手が強い時だけ相手を−3。同点は空振り'],
    chum:['撒き餌','自分の魚に＋2。切り札と併用できる'],
    sonar:['魚群探知機','先に使用。相手の残り手札を見て魚を選べる'],
    fog:['濁り水','双方の水域の値を3にする'],
    steal:['横取り','相手の撒き餌＋2を奪う'],
    wager:['大物狙い','勝者に3点。負ければ相手に3点'],
    weather:['天候変更','先に使用。今の水域を別の水域に変える']
  };
  const regular=['net','chum'];
  // Each pair forms one knockout bracket. Opponents commit before seeing the player's move.
  const cups=[
    ['村内杯',300,'funa',['サム','ダン']],
    ['地方杯',600,'ayu',['ダン','ミナ']],
    ['全国杯',1200,'madai',['アスアル','リアオ']],
    ['世界杯',2400,'hoojirozame',['カイ','ミナ']],
    ['歴代王者杯',4000,'nishikigoi',['リアオ','シュウ']],
    ['淡水杯',500,'koi',['ダン','サム']],
    ['ノーマル杯',500,'iwashi',['ミナ','リアオ']]
  ];
  const enemies=[
    ['ayu','funa','aji','koi','bora'],['unagi','masaba','namazu','kurodai','yamame'],
    ['funa','bora','hirame','ayu','bass'],['iwana','koi','suzuki','mebaru','wakasagi'],
    ['itou','buri','herabuna','yamame','unagi'],['bora','laketrout','madai','ayu','fugu'],
    ['kurodai','unagi','raigyo','itou','hoojirozame'],['nushi','streamNushi','suzuki','bora','harisenbon'],
    ['shiokakure','itou','koi','aji','yamame'],['starNushi','hoojirozame','unagi','ayu','suzuki'],
    ['funa','koi','ayu','namazu','dojo'],['iwana','laketrout','funa','yamame','namazu'],
    ['aji','iwashi','medaka','ayu','moroko'],['funa','bora','suzuki','namazu','unagi']
  ];
  const valid=id=>Object.hasOwn(catalog,id);
  const fresh=id=>catalog[id].stats[0]>catalog[id].stats[1] || catalog[id].stats[2]>catalog[id].stats[1];
  const access=(book,cup)=>cup<=0||cup>=5||book.wins[cup-1]>0;
  const sample=(arr,random)=>arr[Math.floor(random()*arr.length)];
  function newBook(){
    return {stock:Object.fromEntries(starter.map(id=>[id,{N:1}])),gold:[],skins:{},claims:[],wins:{},
      deck:starter.slice(0,5),ace:'funa',tactics:['net','chum','steal'],active:null};
  }
  function loadBook(data,records=[]){
    const b=newBook();
    if(data){
      for(const id of ids){
        for(const [skin,count] of Object.entries(data.stock?.[id]||{})){
          if(!Number.isSafeInteger(count)||count<1||!(/^(N|R|SR|SSR|UR|[春夏秋冬]|杯[0-6])$/.test(skin)))continue;
          (b.stock[id]??={})[skin]=count;
        }
        if(data.gold?.includes?.(id))b.gold.push(id);
        if(catalog[id].boss&&data.claims?.includes?.(id))b.claims.push(id);
        if(typeof data.skins?.[id]==='string')b.skins[id]=data.skins[id];
      }
      cups.forEach((_,i)=>{if(Number.isSafeInteger(data.wins?.[i])&&data.wins[i]>0)b.wins[i]=data.wins[i]});
      if(Array.isArray(data.tactics)&&data.tactics.length===3&&new Set(data.tactics).size===3&&data.tactics.every(k=>k!=='none'&&Object.hasOwn(tools,k)))b.tactics=data.tactics.slice();
      if(Array.isArray(data.deck)&&data.deck.length===5&&new Set(data.deck).size===5&&data.deck.every(valid))b.deck=data.deck.slice();
      if(b.deck.includes(data.ace))b.ace=data.ace;
      if(data.active && cups[data.active.cup] && [0,1].includes(data.active.stage) && data.active.deck?.length===5 && data.active.deck.every(valid))b.active=JSON.parse(JSON.stringify(data.active));
    }
    const pool=owned(b,records);
    if(b.deck.some(id=>!pool.includes(id))) {b.deck=starter.slice(0,5);b.ace=b.deck[0];}
    return b;
  }
  function owned(b,records=[]){
    return [...new Set([...Object.keys(b.stock),...records.map(r=>r.species).filter(id=>valid(id)&&!catalog[id].boss)])];
  }
  function validate(deck,cup,b,records=[]){
    if(deck.length!==5||new Set(deck).size!==5||!deck.every(valid))return '違う魚を5種類選ぼう';
    if(b&&deck.some(id=>!owned(b,records).includes(id)))return '未所持の魚がいるよ';
    if(cup>=0&&deck.filter(id=>catalog[id].six).length>2)return '基礎値6の魚は大会では2匹まで';
    if(cup===5&&!deck.every(fresh))return '川か湖が海より得意な魚だけで組もう';
    if(cup===6&&b&&!deck.every(id=>b.stock[id]?.N))return 'Nの札を持っている魚だけで組もう';
    return '';
  }
  function add(b,id,skin){
    const row=b.stock[id]??={};
    const first=!row[skin];
    row[skin]=(row[skin]||0)+1;
    if(first)b.skins[id]=skin;
    return {id,skin,first};
  }
  function draw(b,index,season,random=Math.random){
    const [, ,size,min]=packs[index], cards=[];
    const common=ids.filter(id=>!catalog[id].boss);
    for(let i=0;i<size;i++){
      const roll=random();
      const rank=Math.max(i===size-1?min:0,roll<.01?4:roll<.06?3:roll<.20?2:roll<.50?1:0);
      const seasonal=index===3 && i===0;
      const id=sample(!seasonal&&rank===4?[...common,...b.claims]:common,random);
      cards.push(add(b,id,seasonal?seasons[season]:ranks[rank]));
    }
    return cards;
  }
  function gild(b,id){
    if(!valid(id)||b.gold.includes(id))return false;
    const spare=Object.keys(b.stock[id]||{}).find(s=>b.stock[id][s]>1);
    if(!spare)return false;
    b.stock[id][spare]--;
    b.gold.push(id);
    return true;
  }
  const plus=(side,other,round,water,previous,scores,idx)=>{
    const skill=catalog[side.id].skill;
    switch(skill){
      case 'grit':return other.base===6?3:0;
      case 'school':return side.school?2:0;
      case 'king':return +(water===1);
      case 'rush':return +(round===0);
      case 'chase':return +(scores[idx]<scores[1-idx]);
      case 'end':return +(round>=2);
      case 'lure':return +(other.tool==='chum');
      case 'drift':return +(round>0&&previous!==water);
      case 'home':return previous===water?2:0;
      case 'wild':return side.base<=2?2:0;
      case 'read':return +other.ace;
      case 'lone':return +(side.tool==='none'&&other.tool==='none');
      case 'trap':return +(side.base+2<=other.base);
      case 'star':return +(scores[0]===scores[1]);
      case 'calm':return +(side.tool==='none'&&other.tool!=='none');
      default:return 0;
    }
  };
  function resolve(m,moves){
    const round=m.log.length, water=m.waters[round],previous=m.waters[round-1];
    const fog=moves.some(x=>x.tool==='fog');
    const pair=moves.map(({id,tool},i)=>({
      id,tool,ace:id===m.aces[i],base:fog?3:catalog[id].stats[water],
      school:m.hands[i].filter(k=>k!==id&&catalog[k].small).length>=2
    }));
    pair.forEach((a,i)=>{
      const b=pair[1-i];
      a.bonus=plus(a,b,round,water,previous,m.scores,i);
      a.stolen=a.tool==='chum'&&b.tool==='steal'&&catalog[a.id].skill!=='slip';
      a.bait=a.tool==='chum'&&!a.stolen || a.tool==='steal'&&b.tool==='chum'&&catalog[b.id].skill!=='slip';
      a.power=Math.min(10,a.base+a.bonus+(a.ace?2:0)+(a.bait?2:0));
    });
    pair.forEach((a,i)=>{
      const b=pair[1-i];
      a.block=b.tool==='net'&&b.power<a.power&&['mud','slip'].includes(catalog[a.id].skill);
      a.hit=b.tool==='net'&&b.power<a.power&&!a.block;
      a.total=Math.max(0,a.power-(a.hit?3:0));
    });
    const sign=Math.sign(pair[0].total-pair[1].total);
    const pot=pair.some(a=>a.tool==='wager')?3:2;
    const gain=pair.map((a,i)=>!sign?1:(i===0?sign:-sign)>0?pot-Number(catalog[pair[1-i].id].skill==='poison'):0);
    return {water,pair,gain,fog,scores:m.scores.map((s,i)=>s+gain[i])};
  }
  function canPlay(id,tool){return tool==='none'||catalog[id].skill!=='king'}
  function commitOpponent(m,random){
    const i=m.log.length, w=m.waters[i], hand=m.hands[1];
    const weights=hand.map(id=>({id,weight:catalog[id].stats[w]+(m.aces[1]===id?2:0)
      -Math.max(0,...m.waters.slice(i+1).map(l=>catalog[id].stats[l]))*.43+random()*(m.cup<1?4:1.8)}));
    const id=weights.sort((a,b)=>b.weight-a.weight)[0].id;
    const selectable=m.kits[1].filter(t=>canPlay(id,t));
    const preferred=catalog[id].stats[w]<4?'net':'chum';
    const tool=!selectable.length||random()<(i===0?.36:.13)?'none':
      selectable.includes(preferred)&&random()<.68?preferred:sample(selectable,random);
    m.opponent={id,tool};
    m.lock='';
  }
  function start(deck,ace,cup=-1,stage=0,advanced=false,tactics=regular,random=Math.random){
    if(validate(deck,cup)||!deck.includes(ace)||!Number.isInteger(cup)||cup< -1||cup>=cups.length||![0,1].includes(stage))return null;
    if(cup>=0)advanced=cup===4;
    if(advanced&&(tactics.length!==3||new Set(tactics).size!==3||tactics.some(t=>!Object.hasOwn(tools,t)||t==='none')))return null;
    const enemy=enemies[cup<0?Math.floor(random()*10):cup*2+stage];
    const m={cup,stage,advanced,deck:deck.slice(),hands:[deck.slice(),enemy.slice()],aces:[ace,sample(enemy,random)],
      kits:[(advanced?tactics:regular).slice(),advanced?['net','chum',stage?'wager':'steal']:regular.slice()],
      scores:[0,0],log:[],waters:[0,1,2].map(()=>Math.floor(random()*3))};
    commitOpponent(m,random);
    return m;
  }
  // Scouting and changing weather commit a tool immediately. The other player's move stays locked.
  function prepare(m,tool,random=Math.random){
    if(m.finished||m.reveal||m.lock||!m.kits[0].includes(tool)||!['weather','sonar'].includes(tool)||
      !m.hands[0].some(id=>canPlay(id,tool)))return false;
    m.lock=tool;
    if(tool==='weather'){
      const i=m.log.length;
      m.waters[i]=(m.waters[i]+1+Math.floor(random()*2))%3;
    }
    return true;
  }
  function play(m,id,tool){
    if(m.finished||m.reveal||!m.hands[0].includes(id)||!canPlay(id,tool)||
      (tool!=='none'&&!m.kits[0].includes(tool))||(m.lock&&m.lock!==tool)||
      (['weather','sonar'].includes(tool)&&m.lock!==tool))return false;
    const result=resolve(m,[{id,tool},m.opponent]);
    result.pair.forEach((a,i)=>{
      m.hands[i]=m.hands[i].filter(k=>k!==a.id);
      m.kits[i]=m.kits[i].filter(k=>k!==a.tool);
    });
    m.scores=result.scores;
    m.log.push(result);
    m.reveal=true;
    m.opponent=null;
    m.lock='';
    const diff=Math.sign(m.scores[0]-m.scores[1]);
    const sudden=m.cup<0&&m.advanced;
    m.finished=m.log.length>=3 && !(sudden&&!diff&&m.log.length<5);
    if(m.finished)m.result=diff;
    return true;
  }
  function advance(m,random=Math.random){
    if(!m.reveal||m.finished)return false;
    if(m.log.length>=3)m.waters.push(Math.floor(random()*3));
    m.reveal=false;
    commitOpponent(m,random);
    return true;
  }
  // The final round and its reward are persisted as one transaction.
  function settle(b,m){
    if(!m.finished||m.cup<0||m.settled)return 0;
    m.settled=true;
    if(m.result===1&&m.stage===1){
      const [,money,id]=cups[m.cup];
      b.wins[m.cup]=(b.wins[m.cup]||0)+1;
      m.prize=add(b,id,'杯'+m.cup);
      return money;
    }
    return 0;
  }
  return {catalog,ids,waters,starter,abilities,tools,regular,cups,packs,ranks,seasons,specials,enemies,access,
    valid,fresh,validate,owned,newBook,loadBook,add,draw,gild,resolve,start,canPlay,prepare,play,advance,settle};
});
