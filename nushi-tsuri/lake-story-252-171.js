/* 祖父が残した白い頁 — an optional lakeside story, grounded in visits and actual catch records. */
(function(root,factory){const api=factory(typeof module==="object"&&module.exports?require("./lake-intro.js"):root.ShuLakeIntro);if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.ShuLakeStory=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(Intro){
  "use strict";
  const regions=["stream","mountainPond","mountainMarsh","coast","cave","wetland","ruralCanals","offshore","harbor"];
  const caught=(s,id)=>Number.isFinite(Number(s.caught?.[id]))&&Number(s.caught[id])>0;
  const visited=(s,id)=>s.lakeStory?.visited?.[id]===true;
  const three=s=>["streamNushi","coastNushi","caveNushi"].every(id=>caught(s,id));
  const hasCatch=s=>Object.keys(s.caught||{}).some(id=>caught(s,id));
  const finale=s=>caught(s,"starNushi");
  // The promise is made on the last morning of the illustrated ending. Merely
  // opening its first page (or having an old "read" flag) doesn't reveal it.
  const morning=s=>finale(s)&&s.lakeStory?.homeSeen===true;
  // The order of the three waters is the player's. Each clue stands alone.
  const pages=[
    {id:"arrival",title:"祖父の手帳",place:"第一章　帰るつもりだった村",when:()=>true,speaker:"サム",
      quote:"道具は貸せても、君が聞く水の音までは貸せんからの。自分の一冊にしておいで。",
      paragraphs:["遺品整理の段ボールに、太い字で『持ち帰るもの』と書いた。そこへ三匹が順番に入った。",
        "最後に入った{dog}が、ふちにあごを乗せてこっちを見ている。……その箱、底をまだ留めてないんだけど。",
        "明日から三匹分のごはんがいる。台所の小銭を数えて、祖父の竿を一本だけ、箱から出した。"]},
    {id:"rivals",title:"サム、惜敗す",place:"第二章　じいちゃんの釣り仲間",when:hasCatch,speaker:"サム",
      quote:"それから四十年、毎年『初めての一勝』を祝いに来おったよ。",
      paragraphs:["村で最初の一匹を釣った話をすると、サムが店の奥から額縁を出してきた。『星降る湖釣り大会　優勝』。じいちゃんの字だ。",
        "「準優勝がわしでな。参加者は二名じゃ」",
        "裏に小さく『サム、惜敗す。なお本日の審判は優勝者が兼任した』とある。思わず吹き出すと、サムも鼻を鳴らした。",
        "「勝った日は毎回、うちへ魚を持ってきた。負けた日はどうしたと思う？　うちへ食いに来たんじゃ」"]},
    {id:"stream",title:"木の橋の向こう",place:"星見渓流　釣り宿にて",art:"assets/mountain-world-v201.png",when:s=>visited(s,"stream"),speaker:"釣り宿の主人",
      quote:"山から帰った人は、足音で分かるんだよ。あの人は、大物を逃がした日ほど足取りが軽くてね。",
      paragraphs:["木の橋の下を泡が一本の白い線になって流れていく。{dog}は橋の端で振り返り、こちらが来るまで待っていた。",
        "釣り宿には、祖父が逃がした魚の大きさを刻んだ柱があった。腰、肩、頭の上。最後の一本は、なぜか天井にある。",
        "「脚立を借りに来た時は、さすがに私も止めたんだけどねえ」"]},
    {id:"ridge",title:"大根と釣り人",place:"峠の池と沼　帰り道の八百屋",art:"assets/pass-pond-v252-51.png",when:s=>visited(s,"mountainPond")||visited(s,"mountainMarsh"),speaker:"八百屋の店主",
      quote:"次に大漁だったら、ちゃんと先に言うんだよ。うちも大根を抜いとくから。",
      paragraphs:["峠を越えると村の屋根が見えなくなった。葦の音を聞きながら、帰りに寄る店を手帳の隅に書いておく。",
        "八百屋で祖父の名前を出した途端、大根を一本渡された。",
        "「いつも魚をどっさり置いてくんだよ。『大根に合うやつを選んできたぞ』って。あんた、うちが何屋か覚えてるかいって話さ」"]},
    {id:"coast",title:"潮にほどける道",place:"沿岸の小島",art:"assets/coast-world-v197.webp",when:s=>visited(s,"coast"),speaker:"港の魚屋",
      quote:"山の水も、ここまで来れば潮と混ざる。あの人、海に出ても湖の話ばっかりだったな。",
      paragraphs:["港の桟橋を離れると、村がゆっくり小さくなった。オールの跡へ空の色が戻る。",
        "祖父の海図には、潮の速さと深さ、底の砂の色まで書き込んである。小島にひとつだけ、大きな丸がついていた。",
        "魚屋に聞くと、そこは『おにぎりを食べるのに一番いい岩』だそうだ。"]},
    {id:"cave",title:"小さな魚の通り道",place:"岩窟の地下湖",art:"assets/cave-lake-v202.png",when:s=>visited(s,"cave"),speaker:"サム",
      quote:"じいさんが生物研究員だった頃じゃ。あの小川の魚、もう数えるほどしかおらんかった。",
      paragraphs:["岩窟の出口で、石積みの脇から細い水が流れているのを見つけた。小指ほどの魚が一匹、段差を越えていく。",
        "古い調査図に同じ石積みがある。水路を塞ぐ工事の前に、祖父が何度も図面を引き直して、魚の通り道を残してもらったそうだ。",
        "小さな影は、数え切れないほど続いた。調査図の隅に、見慣れた字で『今年も来た！』とある。"]},
    {id:"stream-memory",title:"流れが覚えていた一匹",place:"第三章　渓流のヌシ",art:"assets/mountain-world-v201.png",when:s=>caught(s,"streamNushi"),speaker:"釣り宿の主人",
      quote:"あの流れを知ってるのは、長くそこにいた魚と、何度も通った君だね。",
      paragraphs:["渓流のヌシの青緑の背が、深い淵でひとつうねった。釣り上げたあとも、速い流れに押された糸の感触が手に残った。",
        "宿の主人が昔の宿帳を見せてくれた。毎年、夏の同じ日に、祖父の泊まりだけ赤い線で消してある。",
        "「その日ばっかりは、どんなに魚が出てても帰ったねえ」"]},
    {id:"coast-memory",title:"潮目の向こうの銀",place:"第三章　沿岸のヌシ",art:"assets/coast-world-v197.webp",when:s=>caught(s,"coastNushi"),speaker:"港の魚屋",
      quote:"船を降りるなり、うちに寄ってね。小骨の少ないやつを一匹くれってさ。",
      paragraphs:["沿岸のヌシの濃い鱗に、波の白が重なった。寄せては走られ、張る糸を見ては手を止めた。潮を押し返すような魚だった。",
        "港の魚屋が見せてくれた昔の注文票には、祖父の名が並んでいた。年に一度、決まって夏の同じ日だ。",
        "魚を人に配って歩いていたじいちゃんが、わざわざ魚を買いに来ていた。"]},
    {id:"cave-memory",title:"暗い湖の長い息",place:"第三章　地底湖のヌシ",art:"assets/cave-lake-v202.png",when:s=>caught(s,"caveNushi"),speaker:"サム",
      quote:"その日だけはな、わしが誘っても『先約がある』の一点張りじゃった。",
      paragraphs:["地底湖のヌシの長いひげが、鉱石の淡い光をすくった。深く潜る力をいなし、息をつく間に少しずつ寄せた。",
        "祖父は水滴が落ちる間隔まで記録していた。晴れの日も、風で竿を出せなかった日も、何かしら一行はある。",
        "ところが夏に一日だけ、毎年ぽっかりと記録が抜けている。日付の横に、小さな星が一つ。"]},
    {id:"confluence",title:"三つの水音",place:"第三章　もう一度、星降る湖へ",when:three,speaker:"サム",
      quote:"あの日のことか。帰ったら、じいさんの机の引き出しを、奥まで引いてごらん。",
      paragraphs:["釣り宿の赤い線。港の注文票。調査記録の小さな星。三つの日付を重ねた。",
        "夏休みに、いつも始発のバスに乗せられた日だ。降りると決まって、魚の刺繍のある緑の帽子が、停留所で大きく揺れていた。",
        "「……じいちゃん、あの日は釣りに行かなかったの？」　サムが、何かを思い出したように笑った。"]},
    {id:"photo",title:"釣れなかった日の記録",place:"第四章　祖父の机",when:s=>three(s)||finale(s),seen:"photoSeen",speaker:"祖父の小さな手帳",
      quote:"今日は、あの子が遊びに来ている。",
      paragraphs:["三つの水辺を辿った日のこと。家に帰って机の引き出しを開けると、奥に古い写真と、小さな手帳が挟まっていた。",
        "研究記録から抜けていた日付が、一冊分、ここに揃っている。",
        "手帳を閉じて、窓の向こうを見た。夜の星降る湖。あの桟橋からなら、沖の深場に届きそうだ。"]},
    {id:"ending",title:"星の帰る場所",place:"最終章　星降るヌシを釣った夜",when:finale,seen:"homeSeen",speaker:"サム",
      quote:"星が降るのは湖だけじゃない。持ち帰った話で、村の灯りも増えていくんじゃよ。",
      paragraphs:["星降るヌシの長い銀色のひれが、湖に映った夜空を横切った。あの夜、岸まで引き寄せた一匹のことを、祖父の字の隣に書いた。",
        "『持ち帰るもの』と書いた段ボールは、今も家の隅にある。三匹のおもちゃが、もう入りきらない。",
        "次の朝も、餌を選び、竿を持ち、相棒と家を出る。まだ釣っていない一匹のために、白い頁を残しておこう。"]},
    {id:"referee",title:"桟橋の審判",place:"後日譚　星降る湖の朝",when:morning,seen:"refereeSeen",speaker:"サム",
      quote:"来年も、同じ審判に頼もうかの。",
      paragraphs:["星降る湖釣り大会。参加者二名。審判は、{dog}。",
        "しびれた右腕をさすりながら、サムさんと桟橋を歩いて帰った。足もとで、審判だけが元気に跳ねている。",
        "店に着くと、サムさんはじいちゃんの古い優勝の額を、少し左にずらした。隣に、もうひとつ掛かるくらい。"]},
    {id:"lake-memory",title:"先客のいる湖",place:"寄り道　星湖のヌシ",when:s=>caught(s,"nushi"),speaker:"サム",
      quote:"二匹とも見たいじゃと？　……そういうところまで、じいさんに似るかのう。",
      paragraphs:["星湖のヌシを描いた頁を見せたら、サムは丸眼鏡を拭いて、隣にもう一枚の絵を置いた。長い銀色のひれ。よく見ると、姿が違う。",
        "じいちゃんの手帳に『星降るヌシ』とある。鉛筆を握り直して、二匹の絵の間に一本、線を引いた。"]},
    {id:"mirror-memory",title:"星をひとつ借りた夜",place:"寄り道　葦の沼の星鏡",when:s=>caught(s,"hoshikagami"),speaker:"祖父の覚え書き",
      quote:"今夜も水面で一匹多く数えた。あいつと目が合うと、つい下を向く。",
      paragraphs:["葦の間で星がふたつ、並んで動いた。ひとつは水面に映った星。もうひとつは、星鏡の鱗に映った同じ星だった。",
        "手帳に一匹と書いてから、余白に星をふたつ描いた。"]},
    {id:"coral-memory",title:"かくれんぼの名人",place:"寄り道　潮風島の潮隠れ",when:s=>caught(s,"shiokakure"),speaker:"船長タツ",
      quote:"絵を描き終えるまで待ってやったんだ。最後に岩が泳ぎだした時の、あの顔ったら！",
      paragraphs:["潮隠れの斑紋を描き写していて、祖父の海図を思い出した。同じ岸を描いた二枚の絵で、岩の数が違っていたのだ。",
        "小さいほうの岩に、目を二つ描き足しておいた。"]},
    {id:"mill-memory",title:"優勝は誰のもの",place:"寄り道　ダンの魚レース場",when:s=>Array.isArray(s.villageFishGames?.raceBests)&&s.villageFishGames.raceBests.some(row=>Number.isSafeInteger(row?.timeCs)&&row.timeCs>0),speaker:"ダン",
      quote:"止めるのに必死でさ。ゴールした魚がどの子だったか、誰も見てなかったんだよ。",
      paragraphs:["初めて魚レースの記録を残した日、ダンが水車小屋の柱の傷を見せてくれた。",
        "「お前のじいさん、自分の魚が出遅れたもんで、水路の横を走りながら応援したんだ。で、そのまま柱に激突」",
        "柱の横の古い優勝者名簿。その年の欄にだけ『再試合。応援は座って行うこと』と書いてあった。"]},
    {id:"current-memory",title:"船長が黙った七秒",place:"寄り道　潮目のぬし・黒渦",when:s=>caught(s,"kurouzu"),speaker:"船長タツ",
      quote:"七秒も黙っちまった。俺の船でこんなに静かなのは、お前のじいさんが船酔いした日以来だ。",
      paragraphs:["黒渦の大きな背が水を割った。タツさんの声が、ぴたりと止まった。波が船べりを打つ音を、七つ数えた。",
        "帰りの船で、舵を握るタツさんの手が何度も空を切った。港に着く頃には、両腕をいっぱいに広げても、もう足りなかった。"]},
  ];
  const byId=Object.fromEntries(pages.map(p=>[p.id,p]));
  const catchPages={nushi:"lake-memory",kurouzu:"current-memory",shiokakure:"coral-memory",hoshikagami:"mirror-memory",streamNushi:"stream-memory",coastNushi:"coast-memory",caveNushi:"cave-memory",starNushi:"ending"};
  // Stable keys keep a bookmark meaningful when the player reaches the lake
  // before opening the photograph, or returns from a previous release.
  const photo=[
    ["drawer","nap","祖父の家","机の引き出しをいっぱいに引く。\n奥の板との隙間から、小さな手帳と一枚の写真が落ちた。"],
    ["back","nap","写真の裏　サムの字","『右腕、貸し出し中』\n魚印の緑の帽子。じいちゃんが得意げに笑っている。腕にしがみついて眠っているのは、幼い日の自分だ。"],
    ["date","nap","{player}","「……この日、覚えてる」\n目が覚めたらもう夕方で。じいちゃんの右手がしびれて、おにぎりを二つとも落としたんだ。"],
    ["zero","nap","祖父の小さな手帳","釣果、ゼロ。\n\nあの子が眠ってしまったので、竿を置いた。\n腕を枕にされて動けなかった。"],
    ["silver","nap","祖父の小さな手帳","夕方、大きな魚影を見た。\nあれほど長い銀のひれは、ほかに知らない。\n\nおそらく、探していたヌシだろう。"],
    ["today","nap","祖父の小さな手帳","……まあ、また今度でいい。\n\n今日は、あの子が遊びに来ている。"],
    ["pencil","nap","{player}","次の年も、その次の年も。白いままだと思っていた日が、この小さな手帳に全部あった。\n\n「……あの日、ずっと待っててくれたんだ」"]
  ];
  const ending=[
    ["night","star","星降る湖　夜","長い銀色のひれが、水面に映った天の川を横切った。\n握りしめた竿を、ゆっくり下ろす。"],
    ["found","star","{player}","「……じいちゃん。」\n\n「いたよ。本当にいたよ。」\n「すっごく、大きかった。」"],
    ["paw","star","{dog}","「わんっ！」\n\n開いた手帳に、濡れた前足がひとつ。\n魚の大きさを書くつもりだった場所だ。"],
    ["dawn","home","翌朝　祖父の家","三匹が揃って玄関に駆けていく。\n戸を開ける前から、よく通る声がした。"],
    ["question","home","サム","「さて、これでじいさんの心残りもなくなったな。\nいつ帰るんじゃ？」"],
    ["return","home","{player}","「……帰る？」"],
    ["promise","home","サム","「お前さん、片付けが終わったら帰ると言っとったじゃろう」"],
    ["box","home","家の中","庭先の竿。やかんの音。\n箱から{shuu}と{riku}が引っ張り出した縄を、{grey}が横からさらっていく。"],
    ["answer","home","{player}","「何言ってるんですか」\n\n「ここが、私の家ですよ？」",true],
    ["sam","home","サム","サムはしばらく、手帳の足跡を親指でなぞっていた。\n\n「……そうか。なら、明日の朝は早いぞ」",true],
    ["rematch","home","サム","「星降る湖釣り大会じゃ。参加者二名。\n審判は、わしが兼任する」",true],
    ["white","home","{player}の手帳","朝、サムと釣りの約束をした。\n\n次の頁は、白いままにしておく。\n明日、何が釣れるか分からないから。",true],
  ];
  const referee=[
    ["pier","pier","星降る湖　約束の朝","桟橋の先に、竿が二本。\nサムさんが腰をずらして、真ん中を一匹ぶん空けてくれた。"],
    ["judge","pier","サム","「審判は、{dog}に交代じゃ」\n\n「一度くらい、文句なしで勝ちたくてな」"],
    ["bite","dive","{player}","ふたつのウキが、すうっと沈んだ。\n\n「サムさん、今……！」\n「しーっ」"],
    ["pillow","pillow","{dog}","すう、すう。\n\nサムさんの左腕に、あご。\nこっちの右腕に、あったかいおしり。"],
    ["floats","rise","{player}","ぽこん、ぽこん。ウキが戻ってきた。\n\n「……腕、しびれません？」\n「とっくにじゃ」"],
    ["result","ledger","{player}の手帳","釣果、ゼロ。右腕、貸し出し中。\nその下に、サムさんの字でもう一行。\n\n『優勝　{dog}。釣果、二名』"],
  ];
  function unfinished(state,id){
    const page=byId[id];
    return !!page?.seen&&page.when(state)&&!state.lakeStory?.[page.seen];
  }
  function frames(state,id,includePhoto){
    const story=state.lakeStory;
    if(id==="photo"&&byId.photo.when(state))return photo;
    if(id==="referee"&&morning(state))return referee;
    if(id!=="ending"||!finale(state))return [];
    // Once playback begins keep the same frame order, including when stepping
    // back from the last page after its saved bookmark has been cleared.
    const prelude=includePhoto??(!story.photoSeen||story.bookmark?.id==="ending"&&story.bookmark.includePhoto);
    return prelude?[...photo,...ending]:ending;
  }
  function position(state,id){
    const list=frames(state,id),bookmark=state.lakeStory.bookmark;
    return id===bookmark?.id?Math.max(0,list.findIndex(row=>row[0]===bookmark.key)):0;
  }
  function frame(state,id,index,includePhoto){
    const list=frames(state,id,includePhoto),row=list[index];
    if(!row)return null;
    const [key,art,speaker,line,music=false]=row;
    const cast=Intro.cast(state);
    const names={...cast.names,player:cast.player,dog:cast.companion};
    const fill=text=>text.replace(/\{(player|dog|shuu|riku|grey)\}/g,(_,name)=>names[name]);
    return {key,art,speaker:fill(speaker),line:fill(line),music,index,total:list.length,
      includePhoto:list[0]===photo[0],last:index===list.length-1};
  }
  function remember(state,id,index,includePhoto){
    const scene=frame(state,id,index,includePhoto);
    if(!scene)return null;
    const story=state.lakeStory;
    story.bookmark={id,key:scene.key,includePhoto:scene.includePhoto};
    if(scene.key==="pencil"){
      story.photoSeen=true;
      if(!story.read.includes("photo"))story.read.push("photo");
    }
    if(scene.last){
      story[byId[id].seen]=true;
      delete story.bookmark;
    }
    return scene;
  }
  function nextStory(state){
    const story=state.lakeStory;
    if(story.bookmark)return story.bookmark.id;
    if(unfinished(state,"ending"))return "ending";
    if(unfinished(state,"referee"))return "referee";
    if(three(state)&&!story.photoSeen)return story.read.includes("confluence")?"photo":"confluence";
    return unread(state)[0]?.id||story.selected;
  }
  const object=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
  function chapters(state){return pages.filter(p=>p.when(state));}
  function regionForSpot(id=""){
    if(/^mountain-(canalCurrent|canalBackwater)-/.test(id))return "ruralCanals";
    if(/^offshore-(cove|east|west)-/.test(id))return "offshore";
    if(/^mountain-(wetPond|wetCreek|wetMarsh)-/.test(id))return "wetland";
    if(/^mountain-highPond-/.test(id))return "mountainPond";
    if(/^mountain-highMarsh-/.test(id))return "mountainMarsh";
    if(/^mountain-underground-/.test(id))return "cave";
    if(/^mountain-(stream|pond|marsh)-/.test(id))return "stream";
    if(/^coast-(sand|reef)-/.test(id))return "coast";
    return null;
  }
  function normalize(state){
    const old=object(state.lakeStory),visits={};
    for(const id of regions)if(old.visited?.[id]===true)visits[id]=true;
    // Recover only explicit location evidence, never guesses from fish species.
    if(regions.includes(state.mapRegion))visits[state.mapRegion]=true;
    for(const record of Object.values(object(state.fishCatchRecords))){
      const region=regionForSpot(record?.last?.spotId);if(region)visits[region]=true;
    }
    for(const memory of Object.values(object(state.catchMemories))){
      for(const catchInfo of [memory?.first,memory?.best]){
        const region=regionForSpot(catchInfo?.spotId);if(region)visits[region]=true;
      }
    }
    // Older editions did not write visit flags for these two routes.
    if(Array.isArray(state.log)){
      if(state.log.some(line=>typeof line==="string"&&(
        line.startsWith("往復800円を払い、船長タツの漁船で潮風島へ渡った。")||
        line.startsWith("船長タツの漁船で星見港へ戻った。"))))visits.offshore=true;
      if(state.log.some(line=>typeof line==="string"&&(
        line.startsWith("北東の水車から畦道を進み、田園の用水路へやってきた。")||
        line.startsWith("畦道を戻り、村の北東の水車前へ帰ってきた。"))))visits.ruralCanals=true;
    }
    for(const [id,region] of [["streamNushi","stream"],["coastNushi","coast"],["caveNushi","cave"]])if(caught(state,id))visits[region]=true;
    if(visits.coast||visits.offshore)visits.harbor=true;
    state.lakeStory={version:2,visited:visits,read:[],selected:"arrival",introSeen:old.introSeen===true,
      introPending:old.introPending===true&&old.introSeen!==true,
      ...Intro.progress(old)};
    // Restore prerequisites before filtering the index, the selected page
    // and its bookmark, which may all point to the morning on the pier.
    if(old.homeSeen===true&&finale(state))state.lakeStory.homeSeen=true;
    const available=new Set(chapters(state).map(p=>p.id));
    state.lakeStory.read=[...new Set(Array.isArray(old.read)?old.read:[])].filter(id=>available.has(id));
    const story=state.lakeStory;
    story.selected=available.has(old.selected)?old.selected:"arrival";
    if(old.photoSeen===true&&available.has("photo"))story.photoSeen=true;
    if(old.refereeSeen===true&&available.has("referee"))story.refereeSeen=true;
    const mark=old.bookmark;
    if(available.has(mark?.id)&&byId[mark.id].seen){
      story.bookmark={id:mark.id,key:mark.key,includePhoto:mark.id!=="referee"&&mark.includePhoto===true};
      if(!frames(state,mark.id).some(row=>row[0]===mark.key))delete story.bookmark;
    }
    return story;
  }
  function visit(state,region){
    if(!regions.includes(region))return false;
    if(!state.lakeStory)normalize(state);
    if(visited(state,region))return false;
    state.lakeStory.visited[region]=true;return true;
  }
  function markRead(state,id){
    if(!state.lakeStory)normalize(state);
    if(!chapters(state).some(p=>p.id===id))return false;
    state.lakeStory.selected=id;
    if(state.lakeStory.read.includes(id))return false;
    state.lakeStory.read.push(id);return true;
  }
  function unread(state){return chapters(state).filter(p=>!state.lakeStory?.read?.includes(p.id));}
  function completed(state){return caught(state,"starNushi")&&state.lakeStory?.read?.includes("ending")===true;}
  function dialogue(state,place){
    const ended=finale(state);
    const samLine=()=>{
      if(morning(state)&&state.lakeStory.refereeSeen)return byId.referee.quote;
      if(ended)return byId.ending.quote;
      if(three(state))return state.lakeStory?.photoSeen
        ?"あの晩と同じ星空じゃ。夜の湖で、沖の深場を探ってみるかの。":byId.confluence.quote;
      if(caught(state,"caveNushi"))return byId["cave-memory"].quote;
      if(caught(state,"streamNushi"))return "渓流の大きな一匹に会ったんじゃな。道具の傷も、良い旅の記録になる。";
      return hasCatch(state)?"わしとじいさんの釣り大会の話、聞くかい？　手帳を自分の一冊にするなら、負けた日も書いとくんじゃぞ。":byId.arrival.quote;
    };
    const lines={
      sam:samLine(),
      farmhouse:ended?"昨夜の話を聞かせておくれ。今度は君の話が、誰かの旅支度になるよ。":caught(state,"streamNushi")?byId["stream-memory"].quote:visited(state,"stream")?byId["stream"].quote:null,
      "fish-market":ended?"あの湖の話、港まで届いてるよ。次はどこへ舟を出すんだい？":caught(state,"coastNushi")?byId["coast-memory"].quote:visited(state,"coast")?byId["coast"].quote:null,
      yaoya:ended?"大きな魚に会っても、お腹は空くだろう？ 今日の野菜も持っていきな。":visited(state,"mountainPond")||visited(state,"mountainMarsh")?byId.ridge.quote:hasCatch(state)?"じいさん、魚を置いてくたびに大根を一本持ってってね。あれは物々交換だったのかねえ。":null,
      "main-shrine":ended?"鈴の音が湖へ渡る。手帳に書いたあの夜も、この村の新しい昔話になる。":three(state)?"水面に三つの旅の景色が重なる。見上げた空に、一番星が灯っている。":null,
    };
    const line=lines[place];return line?(place==="main-shrine"?line:`「${line}」`):"";
  }
  const escape=text=>String(text).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function prose(page,dog){return page.paragraphs.map(line=>line.replaceAll("{dog}",()=>dog));}
  return {frame,position,remember,nextStory,unfinished,pages,chapters,normalize,visit,markRead,unread,completed,dialogue,regionForSpot,escape,prose,catchChapter:id=>Object.hasOwn(catchPages,id)?catchPages[id]:null,byId};
});
