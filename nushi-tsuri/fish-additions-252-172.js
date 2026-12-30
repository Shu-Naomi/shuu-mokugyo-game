(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.ShuFishAdditions=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 // Numeric sizes, prices, strength and bait multipliers are game tuning.
 const definitions=[
  {id:'kawamutsu',name:'カワムツ',base:'oikawa',number:40,price:190,resistance:58,band:'small',hook:'small',
   scientific:'Nipponocypris temminckii',habitats:['river'],rarity:1,label:'川辺の太い縦帯',
   ecology:'体側に太い暗色の帯が走る川魚。流れの穏やかな川辺でも見られる。',
   locations:'民家川／星見渓流／水郷の湿地・砂底の小川（岸際〜中層）',time:'いつでも',
   rods:['youngBamboo','clearStream'],baits:['river','worm','grasshopper'],tip:'川虫＋ハリ小で川の岸際を。短い走りが止まる瞬間に寄せよう。',
   intro:'太い縦帯のカワムツだ。小刻みな方向転換を、落ち着いて追おう。',lengths:[3,5,8,11,14,18,23],
   baitWeights:{river:2.8,worm:1.6,grasshopper:1.7,paste:.5,corn:.15,shrimp:.08,liveMinnow:.02}},
  {id:'herabuna',name:'ヘラブナ',base:'funa',number:41,price:420,resistance:112,band:'medium',hook:'medium',
   scientific:'Carassius cuvieri',habitats:['lake'],rarity:2,label:'銀色の高い背',
   ecology:'ゲンゴロウブナの名でも知られる、体高の高い銀色のフナ。湖や池沼に暮らす。',
   locations:'星降る湖／峠の池／水郷の湿地・睡蓮の池（岸際〜深場）',time:'いつでも',
   rods:['clearStream','starGazer'],baits:['paste','corn','worm'],tip:'練りエサ＋ハリ中で池の中層へ。横へ粘る引きが落ち着くまで待とう。',
   intro:'背の高いヘラブナだ。横へ粘る重い引きを、ゆっくり受け止めよう。',lengths:[8,14,20,27,34,42,52],
   baitWeights:{paste:3,corn:1.6,worm:.7,river:.45,shrimp:.05,liveMinnow:.01}},
  {id:'himemasu',name:'ヒメマス',base:'nijimasu',number:42,price:620,resistance:126,band:'medium',hook:'medium',
   scientific:'Oncorhynchus nerka',habitats:['lake'],rarity:3,label:'峠の池の銀鱗',
   ecology:'湖に暮らす陸封型のベニザケ。通常の姿は青緑の背と銀色の体が目印。',
   locations:'峠の池（中層〜深場）',time:'朝〜昼に多い',
   rods:['clearStream','starGazer'],baits:['river','smallShrimp','shrimp'],tip:'峠の池の中層へ川虫＋ハリ中を。深場へも投げ分けてみよう。',
   intro:'銀色のヒメマスだ。水を切る速い走りが止まるまで、糸を送ろう。',lengths:[10,16,22,28,34,41,50],
   baitWeights:{river:2.6,smallShrimp:2.8,shrimp:1.8,worm:1,paste:.04,corn:.1,liveMinnow:.35}},
  {id:'mahaze',name:'マハゼ',base:'kajika',number:43,price:210,resistance:57,band:'small',hook:'small',
   scientific:'Acanthogobius flavimanus',habitats:['sea'],rarity:1,label:'港の砂泥底の住人',
   ecology:'内湾や河口の砂泥底で見られるハゼ。低い頭と砂色のまだら模様、二つの背びれを持つ。',
   locations:'潮見浜・港／白砂の小島（岸際〜中層）',time:'いつでも',
   rods:['bamboo','shoreReed'],baits:['worm','smallShrimp','shrimp'],tip:'港や砂浜の岸際へミミズ＋ハリ小。砂底で止まる小さな引きを待とう。',
   intro:'砂色のマハゼだ。底を伝う小さな引きを、やさしく追おう。',lengths:[3,6,9,13,17,22,28],
   baitWeights:{worm:2.6,smallShrimp:2.1,shrimp:1.4,river:.6,shell:.3,crab:.3,paste:.03,liveMinnow:.03}},
  {id:'sayori',name:'サヨリ',base:'wakasagi',number:44,price:290,resistance:72,band:'small',hook:'small',
   scientific:'Hyporhamphus sajori',habitats:['sea'],rarity:2,label:'長い下あごの銀線',
   ecology:'下あごが長く伸びた細身の海の魚。内湾や沿岸の水面近くで群れを作る。',
   locations:'潮見浜・港／白砂と岩礁の小島（岸際）',time:'朝〜昼に多い',
   rods:['youngBamboo','shoreReed'],baits:['shrimp','smallShrimp','worm'],tip:'オキアミ＋ハリ小で海の岸際へ。遠投せず、短い距離から探ろう。',
   intro:'長い下あごのサヨリだ。細かな横走りが止まったら、やさしく寄せよう。',lengths:[8,13,18,24,30,36,42],
   baitWeights:{shrimp:2.8,smallShrimp:2.4,worm:.5,river:.2,paste:.1,corn:.02,liveMinnow:.01}},
  {id:'masaba',name:'マサバ',base:'aji',number:45,price:460,resistance:132,band:'medium',hook:'medium',
   scientific:'Scomber japonicus',habitats:['sea'],rarity:2,label:'青い背の波模様',
   ecology:'青緑の背に暗い波状の模様を持つ回遊魚。腹側は銀白色で、尾の付け根が細い。',
   locations:'潮見浜・港／白砂と岩礁の小島（中層〜深場）',time:'朝〜夕方に多い',
   rods:['shoreReed','tideMaster'],baits:['shrimp','smallShrimp','liveMinnow'],tip:'オキアミ＋ハリ中で海の中層へ。群れへ戻る連続した走りをいなそう。',
   intro:'青い背のマサバだ。群れへ戻る連続した走りを、落ち着いていなそう。',lengths:[8,15,22,30,38,46,55],
   baitWeights:{shrimp:2.8,smallShrimp:2.1,liveMinnow:1.4,worm:.4,river:.08,shell:.08,paste:.02}}
  ,{id:'gigi',name:'ギギ',base:'namazu',number:46,price:480,resistance:100,band:'medium',hook:'medium',
   scientific:'Tachysurus nudiceps',habitats:['river','lake'],rarity:2,label:'岩陰の八本ひげ',
   ecology:'口のまわりの八本のひげと、深く二つに分かれた尾びれが目印。昼は岩陰に潜み、水生昆虫やエビ、小魚を食べる。',
   locations:'岩窟の地下湖（岸際〜深場）／星見渓流（淵・深場）',time:'夕方〜夜に狙いやすい',
   rods:['clearStream','starGazer'],baits:['river','worm','smallShrimp'],tip:'地下湖の中層へ川虫＋ハリ中。深場ならミミズや小エビでも探ろう。',
   intro:'八本ひげのギギだ。底へ潜ろうとする短い走りが止まったら、そっと引こう。',lengths:[6,10,14,20,27,35,45],
   baitWeights:{river:2.8,worm:2.2,smallShrimp:2.3,shrimp:1.5,liveMinnow:1.2,paste:.1,corn:.02}}
  ,{id:'bluegill',name:'ブルーギル',base:'funa',number:47,price:160,resistance:80,band:'small',hook:'small',
   scientific:'Lepomis macrochirus',habitats:['lake'],rarity:1,label:'青いえらぶたの丸い魚',
   ecology:'体高が高く、えらぶたの後ろに濃い紺色の斑がある。北米原産で、湖や池、流れの緩やかな場所に暮らす。',
   locations:'星降る湖／水郷の湿地・睡蓮の池（岸際〜中層）',time:'朝〜夕方に多い',
   rods:['youngBamboo','clearStream'],baits:['worm','river','smallShrimp'],tip:'ミミズ＋ハリ小で水草の近くへ。短く横へ走る引きが止まったら寄せよう。',
   intro:'青いえらぶたのブルーギルだ。丸い体で横へ走る引きを受け止めよう。',lengths:[4,7,11,15,19,24,30],
   baitWeights:{worm:3,river:2,smallShrimp:2.1,shrimp:1.2,paste:.35,corn:.2,liveMinnow:.1}},
  {id:'aburahaya',name:'アブラハヤ',base:'kawamutsu',number:48,price:120,resistance:48,band:'small',hook:'small',
   scientific:'Rhynchocypris lagowskii steindachneri',habitats:['river'],rarity:1,label:'なめらかな体の黒い帯',
   ecology:'体側の暗い帯となめらかな小さなうろこが目印の川魚。川の上流から中流にかけて見られる。',
   locations:'民家川／星見渓流／水郷の湿地・砂底の小川（岸際〜中層）',time:'いつでも',
   rods:['bamboo','youngBamboo'],baits:['river','worm','grasshopper'],tip:'川虫＋ハリ小で川の岸際へ。細かな走りを待ち、弱い力でそっと引こう。',
   intro:'黒い帯のアブラハヤだ。小刻みな短い走りを、やさしく追おう。',lengths:[2,4,6,8,11,14,18],
   baitWeights:{river:3,worm:2,grasshopper:1.6,paste:.4,corn:.08,shrimp:.1,liveMinnow:.01}},
  {id:'magochi',name:'マゴチ',base:'ainame',number:49,price:720,resistance:152,band:'large',hook:'large',
   scientific:'Platycephalus sp.2',habitats:['sea'],rarity:3,label:'砂に潜む平たい頭',
   ecology:'幅広く平たい頭と砂色のまだら模様を持つ海の魚。沿岸や内湾の砂泥底に潜み、小魚やエビを捕らえる。',
   locations:'潮見浜・港／白砂の小島（中層〜深場）',time:'朝〜夕方に多い',
   rods:['shoreReed','tideMaster'],baits:['liveMinnow','smallShrimp','shrimp'],tip:'活き小魚＋ハリ大で砂底の深場へ。底へ突っ込む強い引きと、長く寄せられる間を見分けよう。',
   intro:'平たい頭のマゴチだ。砂底へ突っ込む強い引きは、無理せずいなそう。',lengths:[10,18,28,39,50,64,82],
   baitWeights:{liveMinnow:3,smallShrimp:1.8,shrimp:1.7,worm:.6,crab:.8,shell:.15,river:.02,paste:.01}}
 ];
 definitions.push(
  {id:'oyanirami',name:'オヤニラミ',base:'bass',number:50,price:290,resistance:85,band:'small',hook:'small',
   scientific:'Coreoperca kawamebari',habitats:['river','lake'],rarity:3,label:'水草にひそむ眼状紋',
   ecology:'えらぶたの大きな眼状紋が目印の淡水魚。流れのゆるやかな川岸や水草の陰に縄張りを持ち、水生昆虫などを捕らえる。',
   locations:'民家川／水郷の湿地・睡蓮の池と砂底の小川（岸際〜中層）',time:'いつでも',
   rods:['youngBamboo','clearStream'],baits:['river','smallShrimp','worm'],tip:'川虫＋ハリ小で水草の近くへ。急な飛び出しと、止まって寄せられる間を見分けよう。',
   intro:'眼状紋のオヤニラミだ。水草へ戻ろうとする急な飛び出しをいなそう。',lengths:[2,4,6,8,10,13,17],
   baitWeights:{river:3,smallShrimp:2.8,worm:2,shrimp:1.2,liveMinnow:.8,grasshopper:.7,paste:.02,corn:.01}},
  {id:'akakamasu',name:'アカカマス',base:'masaba',number:51,price:520,resistance:142,band:'medium',hook:'medium',
   scientific:'Sphyraena pinguis',habitats:['sea'],rarity:2,label:'銀色の鋭い追跡者',
   ecology:'細長い体と鋭い歯を持つ海の魚。沿岸を群れで泳ぎ、小魚などを捕らえて食べる。',
   locations:'潮見浜・港／白砂と岩礁の小島（中層〜深場）',time:'いつでも',
   rods:['shoreReed','tideMaster'],baits:['liveMinnow','shrimp','smallShrimp'],tip:'活き小魚＋ハリ中で海の中層へ。スプーンにも反応し、鋭く速い走りを見せるよ。',
   intro:'銀色のアカカマスだ。鋭く速い走りが止まるまで、無理せず待とう。',lengths:[7,13,20,28,36,45,56],
   baitWeights:{liveMinnow:3.3,shrimp:1.6,smallShrimp:1.3,worm:.2,crab:.08,shell:.03,river:.02,paste:.01}},
  {id:'ishidai',name:'イシダイ',base:'kurodai',number:52,price:960,resistance:190,band:'large',hook:'large',
   scientific:'Oplegnathus fasciatus',habitats:['sea'],rarity:3,label:'岩礁の黒い縞',
   ecology:'若い個体の黒い横縞が鮮やかな海の魚。浅い海の岩礁に暮らし、丈夫な歯で貝や甲殻類を噛み砕く。',
   locations:'潮見浜・港（深場）／岩礁の小島（中層〜深場）',time:'いつでも',
   rods:['shoreReed','tideMaster'],baits:['shell','crab','shrimp'],tip:'貝かカニ＋ハリ大で岩礁の深場へ。岩へ粘る重い引きには、首振りの合図で竿を休めよう。',
   intro:'黒い縞のイシダイだ。岩場へ戻ろうと粘る重い引きを受け止めよう。',lengths:[8,16,26,38,50,65,82],
   baitWeights:{shell:3.3,crab:3,shrimp:1.3,smallShrimp:.8,worm:.4,liveMinnow:.15,river:.02,paste:.01}}
 );
 const art = {"kawamutsu":{"asset":"assets/fish-kawamutsu-v238.png","boxes":[[17,185,451,211],[492,169,349,240],[882,164,273,266],[1233,162,274,268],[29,615,296,262],[337,641,385,228],[729,670,409,200],[1155,673,369,196]],"heads":[[0.99,0.65],[0.98,0.7],[0.82,0.72],[0.5,0.72],[0.18,0.72],[0.02,0.7],[0.01,0.65],[0.99,0.6]],"continuousBody":true},"herabuna":{"asset":"assets/fish-herabuna-v238.png","boxes":[[18,123,454,317],[500,116,363,331],[919,108,268,346],[1237,108,271,350],[30,583,350,338],[391,595,350,318],[745,613,388,285],[1145,612,381,291]],"heads":[[0.99,0.65],[0.98,0.7],[0.82,0.72],[0.5,0.72],[0.18,0.72],[0.02,0.7],[0.01,0.65],[0.99,0.6]],"continuousBody":true},"himemasu":{"asset":"assets/fish-himemasu-v238.png","boxes":[[27,237,463,186],[534,216,343,225],[917,191,268,256],[1273,182,238,273],[25,654,307,226],[344,654,349,201],[695,685,376,164],[1100,674,425,181]],"heads":[[0.99,0.65],[0.98,0.7],[0.82,0.72],[0.5,0.72],[0.18,0.72],[0.02,0.7],[0.01,0.65],[0.99,0.6]],"continuousBody":true},"mahaze":{"asset":"assets/fish-mahaze-v238.png","boxes":[[12,189,435,180],[458,170,331,245],[865,154,321,273],[1212,142,311,275],[21,588,347,272],[395,615,336,212],[745,633,394,184],[1153,647,370,170]],"heads":[[0.99,0.65],[0.98,0.7],[0.82,0.72],[0.5,0.72],[0.18,0.72],[0.02,0.7],[0.01,0.65],[0.99,0.6]],"continuousBody":true},"sayori":{"asset":"assets/fish-sayori-v238.png","boxes":[[26,233,544,112],[556,176,399,225],[998,159,278,248],[1297,131,200,284],[24,609,330,237],[313,613,411,205],[669,671,425,119],[1109,670,420,114]],"heads":[[0.99,0.6],[0.99,0.8],[0.99,0.93],[0.5,0.98],[0.01,0.95],[0.01,0.8],[0.01,0.55],[0.99,0.6]],"continuousBody":true},"masaba":{"asset":"assets/fish-masaba-v238.png","boxes":[[16,215,496,208],[508,181,382,268],[893,189,300,273],[1223,124,286,342],[22,636,340,254],[352,671,398,212],[735,688,394,175],[1132,680,388,195]],"heads":[[0.99,0.65],[0.98,0.7],[0.82,0.72],[0.5,0.72],[0.18,0.72],[0.02,0.7],[0.01,0.65],[0.99,0.6]],"continuousBody":true},"gigi":{"asset":"assets/fish-gigi-v241.png","boxes":[[13,205,537,218],[530,183,408,267],[942,147,304,318],[1248,160,265,297],[35,550,268,363],[292,596,348,288],[589,637,493,211],[1091,648,430,211]],"heads":[[0.91,0.66],[0.87,0.7],[0.79,0.75],[0.5,0.74],[0.65,0.75],[0.1,0.7],[0.08,0.63],[0.93,0.65]],"continuousBody":true}};
 Object.assign(art,{"bluegill":{"asset":"assets/fish-bluegill-v246.png","boxes":[[23,183,442,269],[525,185,361,276],[924,165,267,305],[1245,167,268,298],[22,600,280,306],[324,624,329,272],[672,646,412,250],[1109,649,414,247]],"heads":[[0.99,0.62],[0.98,0.65],[0.87,0.65],[0.5,0.67],[0.27,0.72],[0.02,0.68],[0.01,0.64],[0.99,0.51]],"continuousBody":true},"aburahaya":{"asset":"assets/fish-aburahaya-v246.png","boxes":[[29,236,456,181],[516,225,376,202],[955,211,249,226],[1277,207,237,221],[63,622,249,233],[364,636,322,218],[664,676,433,177],[1113,679,401,174]],"heads":[[0.99,0.66],[0.98,0.81],[0.87,0.85],[0.5,0.85],[0.28,0.87],[0.02,0.84],[0.01,0.64],[0.99,0.57]],"continuousBody":true},"magochi":{"asset":"assets/fish-magochi-v246.png","boxes":[[34,240,482,186],[540,214,348,232],[937,215,255,231],[1247,199,269,233],[58,600,238,260],[337,621,301,242],[640,668,445,184],[1116,678,400,171]],"heads":[[0.99,0.64],[0.98,0.79],[0.83,0.87],[0.5,0.91],[0.73,0.89],[0.01,0.81],[0.01,0.62],[0.99,0.47]],"continuousBody":true}});
 Object.assign(art,{
  oyanirami:{asset:'assets/fish-oyanirami-v247.png',boxes:[[15,175,491,283],[521,181,404,282],[937,171,289,312],[1249,163,271,318],[15,571,312,302],[323,575,345,303],[672,609,436,269],[1121,608,407,269]],heads:[[.99,.55],[.98,.62],[.97,.65],[.5,.72],[.17,.69],[.02,.67],[.01,.56],[.99,.55]],continuousBody:true},
  akakamasu:{asset:'assets/fish-akakamasu-v247.png',boxes:[[19,207,531,202],[530,195,424,228],[978,187,303,257],[1320,185,206,261],[18,626,309,254],[307,635,372,237],[654,663,445,191],[1109,663,415,193]],heads:[[.99,.64],[.99,.72],[.98,.82],[.5,.75],[.01,.8],[.01,.78],[.01,.7],[.99,.57]],continuousBody:true},
  ishidai:{asset:'assets/fish-ishidai-v247.png',boxes:[[29,145,457,312],[504,144,389,317],[916,136,305,336],[1245,142,272,319],[13,558,305,333],[320,568,362,317],[687,585,415,304],[1122,583,401,306]],heads:[[.99,.62],[.98,.68],[.97,.68],[.5,.72],[.06,.7],[.02,.66],[.01,.62],[.99,.53]],continuousBody:true}
 });
 definitions.push(
  {id:'kawayoshinobori',name:'カワヨシノボリ',base:'mahaze',number:53,price:160,resistance:50,band:'small',hook:'small',
   scientific:'Rhinogobius flumineus',habitats:['river'],rarity:2,label:'川底の小さな吸盤',
   ecology:'一生を川で過ごす小型のハゼの仲間。丸い尾と大きな胸びれを持ち、石の間で小さな水生昆虫などを食べる。',
   locations:'民家川／星見渓流／水郷の湿地・砂底の小川（岸際〜中層）',time:'いつでも',
   rods:['bamboo','youngBamboo'],baits:['river','worm','smallShrimp'],tip:'川虫＋ハリ小で川底の石の近くへ。短く底へ戻る動きを待って、そっと寄せよう。',
   intro:'丸い胸びれのカワヨシノボリだ。石へ戻る小さな走りを、やさしくいなそう。',lengths:[1.2,2,3,4,5,6.5,8],
   baitWeights:{river:3.2,worm:2.4,smallShrimp:1.6,shrimp:.7,paste:.15,corn:.03,liveMinnow:.01}},
  {id:'utsubo',name:'ウツボ',base:'unagi',number:54,price:1050,resistance:205,band:'large',hook:'large',
   scientific:'Gymnothorax kidako',habitats:['sea'],rarity:3,label:'岩穴のまだら模様',
   ecology:'黄色いまだら模様の長い体を持つ海の魚。岩穴に身をひそめ、大きな口と鋭い歯で獲物を捕らえる。胸びれはない。',
   locations:'潮見浜・港（深場）／岩礁の小島（中層〜深場）',time:'いつでも',
   rods:['shoreReed','tideMaster'],baits:['liveMinnow','shrimp','crab'],tip:'活き小魚＋ハリ大で岩礁の深場へ。体をくねらせ岩穴へ戻ろうとする間は、糸を引かずに待とう。',
   intro:'まだら模様のウツボだ。岩穴へ戻ろうとする長い体の力を、無理せず受け流そう。',lengths:[15,28,43,60,78,100,125],
   baitWeights:{liveMinnow:3.2,shrimp:1.8,crab:1.2,smallShrimp:.8,worm:.15,shell:.08,river:.02,paste:.01}},
  {id:'buri',name:'ブリ',base:'suzuki',number:55,price:1200,resistance:220,band:'large',hook:'large',
   scientific:'Seriola quinqueradiata',habitats:['sea'],rarity:3,label:'沖を駆ける黄色い帯',
   ecology:'青緑の背と体側の黄色い帯を持つ海の魚。成長や地方で呼び名が変わる出世魚の一種で、幼魚は流れ藻に集まる。',
   locations:'潮見浜・港／白砂と岩礁の小島（深場）',time:'いつでも',
   rods:['shoreReed','tideMaster'],baits:['liveMinnow','shrimp'],tip:'活き小魚＋ハリ大で沖の深場へ。スプーンも追う力強い回遊魚。長い走りの後に来る引きどころを狙おう。',
   intro:'黄色い帯のブリだ。沖へ向かう力強い走りが止まるのを待とう。',lengths:[12,24,40,57,75,98,125],
   baitWeights:{liveMinnow:3.6,shrimp:1.5,smallShrimp:1,worm:.08,crab:.08,shell:.02,river:.01,paste:.01}}
 );
 Object.assign(art,{
  kawayoshinobori:{asset:'assets/fish-kawayoshinobori-v248.png',boxes:[[9,233,480,181],[516,229,382,195],[928,208,280,225],[1226,173,297,261],[17,612,310,229],[328,649,372,192],[709,665,429,165],[1149,649,377,185]],heads:[[.99,.62],[.99,.74],[.93,.65],[.5,.7],[.02,.65],[.01,.62],[.01,.53],[.99,.43]],continuousBody:true},
  utsubo:{asset:'assets/fish-utsubo-v250.png',boxes:[[8,177,523,236],[473,205,491,223],[925,203,303,246],[1278,176,201,277],[26,607,281,255],[260,617,440,248],[606,613,530,252],[1053,622,477,246]],heads:[[.995,.82],[.995,.88],[.95,.93],[.67,.90],[.23,.91],[.01,.86],[.01,.84],[.01,.84]],scales:{7:1.096},mouthFlip:true,continuousBody:true},
  buri:{asset:'assets/fish-buri-252-167.webp',boxes:[[6,4,294,117],[350,4,228,118],[694,4,133,123],[1038,4,143,123],[6,180,133,123],[350,180,228,118],[694,180,294,117],[1038,180,294,117]],heads:[[0.980816,0.580171],[0.974646,0.673559],[0.944433,0.734309],[0.496503,0.730081],[0.055567,0.734309],[0.025354,0.673559],[0.019184,0.580171],[0.980816,0.580171]],continuousBody:true}
 });
 definitions.push(
  {id:'hiramasa',name:'ヒラマサ',base:'buri',number:56,price:1750,resistance:242,band:'large',hook:'large',
   scientific:'Seriola aureovittata',habitats:['sea'],rarity:4,label:'岩礁を駆ける鮮やかな帯',
   ecology:'細身で側扁した体と鮮やかな黄色の帯が目印。上あごの後ろの角が丸く、胸びれは腹びれより短い。岩礁の周辺で小魚を追う。',
   locations:'潮見浜・港（深場）／岩礁の小島（中層〜深場）',time:'いつでも',
   rods:['shoreReed','tideMaster'],baits:['liveMinnow','shrimp'],tip:'活き小魚＋ハリ大で岩礁の沖へ。長く速い走りで距離を戻されるので、糸が緩んだ番に取り返そう。',
   intro:'鮮やかな帯のヒラマサだ。岩礁の沖へ伸びる速い走りをいなそう。',lengths:[18,30,50,75,105,140,190],
   baitWeights:{liveMinnow:3.8,shrimp:1.7,smallShrimp:.9,worm:.05,crab:.05,shell:.01,river:.01,paste:.01}},
  {id:'kanpachi',name:'カンパチ',base:'buri',number:57,price:1800,resistance:250,band:'large',hook:'large',
   scientific:'Seriola dumerili',habitats:['sea'],rarity:4,label:'目を横切る褐色の帯',
   ecology:'ブリやヒラマサより体高があり、目の上を斜めに走る褐色の帯を持つ。岩礁の周辺を泳ぎ、小魚や甲殻類などを捕らえる。',
   locations:'潮見浜・港（深場）／岩礁の小島（中層〜深場）',time:'いつでも',
   rods:['shoreReed','tideMaster'],baits:['liveMinnow','shrimp','smallShrimp'],tip:'活き小魚＋ハリ大で岩礁の深場へ。根へ向かう重い突進と、向きを変えて糸が緩む間を見分けよう。',
   intro:'目の上に褐色の帯があるカンパチだ。根へ向かう重い突進を受け流そう。',lengths:[14,25,43,65,90,120,170],
   baitWeights:{liveMinnow:3.7,shrimp:1.8,smallShrimp:1.2,worm:.04,crab:.15,shell:.02,river:.01,paste:.01}}
 );
 Object.assign(art,{
  hiramasa:{asset:'assets/fish-hiramasa-252-167.webp',boxes:[[6,4,298,98],[350,4,231,100],[694,4,136,104],[1038,4,126,104],[6,180,136,104],[350,180,231,100],[694,180,298,98],[1038,180,298,98]],heads:[[0.98443,0.50898],[0.979304,0.6148],[0.953012,0.695385],[0.5,0.709615],[0.046988,0.695385],[0.020696,0.6148],[0.01557,0.50898],[0.98443,0.50898]],continuousBody:true},
  kanpachi:{asset:'assets/fish-kanpachi-252-167.webp',boxes:[[6,4,293,133],[350,4,225,133],[694,4,130,138],[1038,4,142,139],[6,180,130,138],[350,180,225,133],[694,180,293,133],[1038,180,293,133]],heads:[[0.984164,0.578045],[0.978752,0.657744],[0.958535,0.71971],[0.5,0.72518],[0.041465,0.71971],[0.021248,0.657744],[0.015836,0.578045],[0.984164,0.578045]],continuousBody:true}
 });
 definitions.push(
  {id:'shimaaji',name:'シマアジ',base:'buri',number:58,price:1650,resistance:225,band:'large',hook:'large',scientific:'Pseudocaranx dentex',habitats:['sea'],rarity:4,label:'潮風島を巡る銀色の群れ',
   ecology:'体高のある銀色の体と胸びれの上の黒い斑点が目印。若い個体では黄色の帯が見られる。岩礁の周りで小魚や甲殻類を食べる。',locations:'潮風島・東の潮目（中層〜深場）',time:'いつでも（朝夕が狙い目）',rods:['shoreReed','tideMaster'],baits:['shrimp','liveMinnow'],tip:'漁船で潮風島へ渡り、東の潮目でオキアミ＋ハリ大を中層へ。速い走りをいなし、糸の緩みで寄せよう。',intro:'胸びれの上に黒い斑点。潮目を走るシマアジだ！',lengths:[18,27,38,50,65,82,120],baitWeights:{shrimp:3.7,liveMinnow:2.8,smallShrimp:1.8,worm:.05,crab:.08,shell:.02,river:.01,paste:.01}},
  {id:'ishigakidai',name:'イシガキダイ',base:'ishidai',number:59,price:1500,resistance:230,band:'large',hook:'large',scientific:'Oplegnathus punctatus',habitats:['sea'],rarity:4,label:'離島の磯に潜む石垣模様',
   ecology:'体高のある厚い体に石垣のような細かな黒い斑点を持つ。強い歯で貝や甲殻類をかみ砕く岩礁の魚。イシダイの縞模様とは区別できる。',locations:'潮風島・西の磯（岸際〜深場）',time:'いつでも',rods:['shoreReed','tideMaster'],baits:['shell','crab','smallShrimp'],tip:'潮風島の西の磯で貝＋ハリ大。岩へ戻る重い引きが落ち着いたら、糸の緩んだ間に取り返そう。',intro:'石垣のような斑点のイシガキダイ。磯へ戻る重い引きだ。',lengths:[12,20,30,40,52,65,80],baitWeights:{shell:4.2,crab:3.6,smallShrimp:1.5,shrimp:1.1,liveMinnow:.05,worm:.03,river:.01,paste:.01}},
  {id:'akahata',name:'アカハタ',base:'kasago',number:60,price:950,resistance:150,band:'medium',hook:'medium',scientific:'Epinephelus fasciatus',habitats:['sea'],rarity:3,label:'岩陰にひそむ朱色のハタ',
   ecology:'大きな頭と口を持つ赤いハタ。体には濃い赤色の帯、背びれのとげの先には黒い色が見られる。岩礁で小魚や甲殻類を狙う。',locations:'潮風島・入り江／西の磯（岸際〜中層）',time:'いつでも',rods:['clearStream','shoreReed'],baits:['smallShrimp','liveMinnow','shrimp'],tip:'潮風島の入り江で小エビ＋ハリ中。岩陰への短い突進を受け流し、動きが緩んだら寄せよう。',intro:'赤い帯と黒い背びれの先。岩陰からアカハタが出てきた！',lengths:[8,12,18,24,30,36,45],baitWeights:{smallShrimp:3.4,liveMinnow:3.1,shrimp:2.4,crab:1.7,worm:.25,shell:.08,river:.02,paste:.01}}
 );
 Object.assign(art,{
  shimaaji:{asset:'assets/fish-shimaaji-v251.png',boxes:[[16,142,517,263],[543,124,407,300],[1044,106,197,328],[1274,105,245,329],[17,603,209,324],[255,603,331,323],[592,631,468,269],[1072,634,452,266]],heads:[[.99,.59],[.99,.67],[.90,.74],[.5,.75],[.03,.63],[.01,.65],[.01,.54],[.995,.61]],continuousBody:true},
  ishigakidai:{asset:'assets/fish-ishigakidai-v251.png',boxes:[[28,123,503,332],[539,118,382,352],[946,111,284,364],[1254,111,242,357],[24,595,259,343],[288,586,340,351],[616,615,442,318],[1077,616,445,316]],heads:[[.99,.62],[.99,.66],[.82,.68],[.5,.72],[.18,.63],[.01,.61],[.01,.54],[.995,.57]],continuousBody:true},
  akahata:{asset:'assets/fish-akahata-v251.png',boxes:[[27,208,470,248],[526,203,363,264],[932,199,261,268],[1229,201,269,261],[16,599,253,247],[306,598,334,251],[651,599,426,248],[1096,598,415,248]],heads:[[.99,.61],[.99,.64],[.78,.68],[.5,.74],[.21,.64],[.01,.62],[.01,.57],[.995,.57]],continuousBody:true}
 });
 // Donko is a freshwater sleeper, not the marine fish sharing its common name.
 definitions.push({id:'donko',name:'ドンコ',base:'kajika',number:61,price:240,resistance:68,band:'small',hook:'small',
  scientific:'Odontobutis obscura',habitats:['river'],rarity:2,label:'石陰の丸顔の待ち伏せ屋',
  ecology:'丸みのある大きな頭と褐色のまだら模様が目印。流れの緩やかな淡水域で石陰に潜み、夜にはエビや小魚を捕らえる。腹びれは左右に分かれている。',
  locations:'民家川／水郷の湿地・砂底の小川（岸際〜中層）',time:'夕方〜夜に狙いやすい',
  rods:['bamboo','youngBamboo'],baits:['smallShrimp','worm','river'],tip:'小エビ＋ハリ小で川の岸際へ。底へ戻る短い突進を待ち、止まった間にそっと寄せよう。',
  intro:'丸顔のドンコだ。石陰へ戻る短い突進と、底で止まる間を見分けよう。',lengths:[2,4,7,10,13,17,23],
  baitWeights:{smallShrimp:3.4,worm:2.2,river:1.8,shrimp:1.2,liveMinnow:1.1,grasshopper:.35,paste:.02,corn:.01,shell:.02,crab:.08}
 });
 Object.assign(art,{
  donko:{asset:'assets/fish-donko-v252-47.png',boxes:[[48,147,372,166],[487,130,364,200],[953,112,329,235],[1394,98,309,261],[64,535,328,260],[478,562,373,200],[919,578,377,175],[1355,580,377,170]],heads:[[.98,.55],[.98,.55],[.98,.60],[.50,.69],[.025,.64],[.02,.55],[.02,.55],[.98,.60]],continuousBody:true}
 });
 // Three island discoveries: sizes, prices and encounter odds are game tuning.
 definitions.push(
  {id:'takabe',name:'タカベ',base:'aji',number:62,price:380,resistance:78,band:'small',hook:'small',scientific:'Labracoglossa argentiventris',habitats:['sea'],rarity:2,label:'潮目を泳ぐ黄色い帯',
   ecology:'青みのある背から尾びれへ続く黄色い帯が目印。岩礁の周りの中層で群れを作り、動物プランクトンを食べる。',locations:'潮風島・東の潮目（岸際〜中層）',time:'いつでも',rods:['youngBamboo','shoreReed'],baits:['shrimp','smallShrimp'],tip:'東の潮目でオキアミ＋ハリ小を中層へ。群れへ戻る小さな走りを待ち、向き直ったらやさしく寄せよう。',intro:'青い背に黄色い帯。群れを追うタカベだ！',lengths:[6,10,14,18,22,27,35],baitWeights:{shrimp:3.6,smallShrimp:3,worm:.2,river:.08,paste:.12,corn:.02,liveMinnow:.02,shell:.01,crab:.02}},
  {id:'kuromejina',name:'クロメジナ',base:'kurodai',number:63,price:1150,resistance:180,band:'medium',hook:'medium',scientific:'Girella leonina',habitats:['sea'],rarity:3,label:'黒いえらぶたの尾長グレ',
   ecology:'尾長グレとも呼ばれるメジナの仲間。えらぶたの後ろの黒い縁と、上下が伸びた尾びれが目印。潮通しのよい岩礁に暮らす。',locations:'潮風島・西の磯（中層〜深場）',time:'いつでも',rods:['shoreReed','tideMaster'],baits:['shrimp','smallShrimp'],tip:'西の磯でオキアミ＋ハリ中を中層へ。磯へ向かう強い突進はAを離し、向き直る間に距離を取り返そう。',intro:'黒いえらぶたと長い尾びれ。尾長グレことクロメジナだ！',lengths:[10,18,26,35,44,55,70],baitWeights:{shrimp:3.6,smallShrimp:2.7,worm:.35,river:.06,paste:.8,corn:.1,liveMinnow:.06,shell:.08,crab:.3}},
  {id:'houraihimeji',name:'ホウライヒメジ',base:'shirogisu',number:64,price:670,resistance:115,band:'medium',hook:'medium',scientific:'Parupeneus ciliatus',habitats:['sea'],rarity:3,label:'砂底を探る桃色の二本ひげ',
   ecology:'桃色の体に、あごから伸びる二本のひげを持つ。尾の付け根の黒い鞍状の模様は体側の中央より下まで届く。ひげで底の小さな生き物を探す。',locations:'潮風島・入り江（中層〜深場）',time:'いつでも',rods:['clearStream','shoreReed'],baits:['smallShrimp','worm','shrimp'],tip:'入り江で小エビ＋ハリ中を深場へ。砂底を伝う引きが止まり、ひげを休めた間にそっと寄せよう。',intro:'桃色の体に二本ひげ。底を探るホウライヒメジだ！',lengths:[8,13,18,24,31,39,50],baitWeights:{smallShrimp:3.6,worm:2.7,shrimp:2.3,crab:1.4,shell:.25,liveMinnow:.1,river:.15,paste:.02,corn:.01}}
 );
 Object.assign(art,{"takabe":{"asset":"assets/fish-takabe-v252-56.png","boxes":[[10,204,366,143],[414,153,342,228],[850,135,260,259],[1214,120,269,280],[46,642,270,256],[401,665,329,206],[778,701,360,146],[1167,699,359,152]],"heads":[[0.9918,0.5594],[0.9825,0.5614],[0.7692,0.5676],[0.5056,0.5786],[0.2704,0.5508],[0.0122,0.5777],[0.0111,0.5274],[0.9833,0.4868]],"continuousBody":true},"kuromejina":{"asset":"assets/fish-kuromejina-v252-56.png","boxes":[[9,178,388,207],[422,141,380,281],[838,125,323,322],[1219,116,280,334],[30,611,314,313],[375,631,364,268],[760,658,378,209],[1154,653,374,213]],"heads":[[0.9871,0.5314],[0.9816,0.5516],[0.7802,0.5466],[0.5036,0.5689],[0.2102,0.5399],[0.0192,0.5784],[0.0132,0.5502],[0.9786,0.4742]],"continuousBody":true},"houraihimeji":{"asset":"assets/fish-houraihimeji-v252-56.png","boxes":[[12,183,377,177],[415,150,351,230],[830,126,267,288],[1221,126,247,302],[60,622,269,286],[400,645,350,242],[777,673,367,177],[1160,674,368,176]],"heads":[[0.9814,0.6384],[0.9687,0.6261],[0.8127,0.5833],[0.498,0.6026],[0.1896,0.6049],[0.02,0.6322],[0.0245,0.661],[0.9837,0.5852]],"continuousBody":true}});
 // Regional freshwater discovery. Encounter and fight values are game tuning.
 definitions.push({id:'browntrout',name:'ブラウントラウト',base:'nijimasu',number:65,price:880,resistance:155,band:'medium',hook:'medium',scientific:'Salmo trutta',habitats:['lake'],rarity:3,label:'峠の池の赤い斑点',
  ecology:'褐色の背と、淡い縁のある赤い斑点が目印のサケ科の魚。冷たい川や湖に暮らし、昆虫や小魚を食べる。日本では外来種。',locations:'峠の池（中層〜深場）',time:'いつでも',rods:['clearStream','starGazer'],baits:['liveMinnow','river','worm'],tip:'峠の池で活き小魚＋ハリ中を深場へ。鋭い走りと首振りを受け流し、向き直る間に寄せよう。',intro:'褐色の体に赤い斑点。ブラウントラウトだ！',lengths:[12,20,28,38,49,62,80],baitWeights:{liveMinnow:3.8,river:2.8,worm:1.8,smallShrimp:.6,shrimp:.15,paste:.02,corn:.02,shell:.01,crab:.01}});
 art.browntrout={asset:'assets/fish-browntrout.png',boxes:[[9,173,418,177],[457,142,341,234],[856,115,251,287],[1221,112,248,294],[54,622,244,280],[355,646,349,230],[727,679,391,175],[1146,682,381,174]],heads:[[.995,.57],[.99,.58],[.87,.58],[.50,.57],[.13,.59],[.01,.60],[.01,.61],[.99,.53]],continuousBody:true};
 definitions.push({id:'laketrout',name:'レイクトラウト',base:'iwana',number:66,price:960,resistance:150,band:'medium',hook:'medium',scientific:'Salvelinus namaycush',habitats:['lake'],rarity:3,label:'深場の白い星',
  ecology:'冷たい湖の深みに暮らすイワナの仲間。暗い背から体側へクリーム色の斑点が散り、尾びれは深く二叉する。大きく育つと小魚も食べる。',locations:'峠の池（深場）',time:'朝・夕に出やすい',rods:['clearStream','starGazer'],baits:['liveMinnow','worm'],tip:'朝夕の峠の池で、活き小魚とハリ中を深場へ。底へ潜る間は糸を送り、水平に泳ぎ始めたら寄せよう。',intro:'深い水に白い斑点が光る。レイクトラウトだ！',lengths:[15,24,34,46,60,77,98],baitWeights:{liveMinnow:3.8,worm:1.6,river:2.2,smallShrimp:.5,shrimp:.1,paste:.02,corn:.02,shell:.01,crab:.01}});
 art.laketrout={asset:'assets/fish-laketrout.png',boxes:[[16,144,420,149],[470,116,404,203],[973,93,321,249],[1415,67,281,295],[87,538,309,259],[464,554,396,220],[901,585,416,158],[1345,588,417,152]],heads:[[.99,.56],[.99,.53],[.99,.60],[.50,.68],[.01,.60],[.01,.59],[.01,.62],[.99,.60]],continuousBody:true};
 definitions.push(
  {id:'kijihata',name:'キジハタ',base:'kasago',number:68,price:920,resistance:136,band:'medium',hook:'medium',scientific:'Epinephelus akaara',habitats:['sea'],rarity:3,label:'磯の橙斑',
   ecology:'丸い尾と大きな口を持つハタの仲間。岩にまぎれる褐色の体に橙色の斑点が散る。岩間で小魚や甲殻類を待ち伏せる。',locations:'潮風島・西の磯（深場）',time:'朝・夕に狙いやすい',rods:['shoreReed','lureRod'],baits:['liveMinnow','smallShrimp'],tip:'活き小魚＋ハリ中で西の磯の深場へ。ワームは底でゆっくり誘おう。岩へ突っ込んだら糸を送り、止まったところで寄せる。',intro:'岩から橙色の斑点が飛び出した！ キジハタだ。',lengths:[8,15,22,29,37,46,58],baitWeights:{liveMinnow:3.3,smallShrimp:2.8,crab:1.8,shrimp:1.6,worm:.35}},
  {id:'umazurahagi',name:'ウマヅラハギ',base:'kawahagi',number:69,price:490,resistance:91,band:'small',hook:'small',scientific:'Thamnaconus modestus',habitats:['sea'],rarity:2,label:'潮目の長い顔',
   ecology:'横から見ると長い顔、正面から見ると薄い体。小さな口先で餌をついばみ、背びれと尻びれを波打たせて泳ぐ。',locations:'潮風島・東の潮目（中層）',time:'昼に狙いやすい',rods:['youngBamboo','clearStream'],baits:['smallShrimp','shell','shrimp'],tip:'昼の東の潮目に小エビ＋ハリ小を中くらいの距離で投げよう。細かく向きを変える間は待ち、横を向いたら寄せよう。',intro:'小さな口の奥に長い顔。ウマヅラハギだ！',lengths:[8,14,19,24,30,36,43],baitWeights:{smallShrimp:3.4,shell:2.6,shrimp:2.1,crab:1.1,worm:.3}},
  {id:'akaza',name:'アカザ',base:'gigi',number:70,price:315,resistance:66,band:'small',hook:'small',scientific:'Liobagrus reinii',habitats:['river'],rarity:3,label:'夕闇の赤いひげ',
   ecology:'石の多い川に暮らす赤褐色の小さなナマズの仲間。昼は石の下に隠れ、暗くなると口ひげを使って水生昆虫を探す。',locations:'岩窟の地下湖（浅場）',time:'夕方〜夜に狙いやすい',rods:['bamboo','youngBamboo'],baits:['river','worm'],tip:'夕方から夜、地下湖の流れ込む岩場を短い投げで探ろう。川虫＋ハリ小で、石の隙間を走り抜けた後が寄せどき。',intro:'石の隙間から赤褐色のひげがのぞいた。アカザだ！',lengths:[3,5,7,9,11,13,16],baitWeights:{river:3.6,worm:2.8,smallShrimp:.95,liveMinnow:.15}},
  {id:'kokuchibasu',name:'コクチバス',base:'bass',number:71,price:790,resistance:131,band:'medium',hook:'medium',scientific:'Micropterus dolomieu',habitats:['lake'],rarity:3,label:'岩棚の銅色の縞',
   ecology:'銅色の体側に暗い縞が並ぶ。口を閉じたとき上あごの後端が目の後ろまで達しない。岩や沈んだ木の近くで小魚などを捕らえる。',locations:'峠の池（中層〜深場）',time:'朝・夕に狙いやすい',rods:['clearStream','lureRod'],baits:['liveMinnow','smallShrimp','worm'],tip:'岩棚に沿ってワームを沈め、底近くでゆっくり誘おう。活き小魚＋ハリ中でも狙える。横走りを受け流し、向き直る間に寄せよう。',intro:'銅色の縞がひらめく。コクチバスが食いついた！',lengths:[9,17,24,31,39,48,58],baitWeights:{liveMinnow:3.6,smallShrimp:2.7,worm:1.8,river:.7,crab:.8}},
  {id:'juzukakehaze',name:'ジュズカケハゼ',base:'kawayoshinobori',number:72,price:155,resistance:46,band:'small',hook:'small',scientific:'Gymnogobius castaneus',habitats:['lake'],rarity:2,label:'岸辺の小さな斑点',
   ecology:'細かな斑点のある小さな淡水のハゼ。池やゆるい流れの底にすみ、水底の小さな生き物をついばむ。',locations:'峠の池（浅場）',time:'朝〜昼に狙いやすい',rods:['bamboo','youngBamboo'],baits:['river','worm'],tip:'岸近くの浅場に川虫＋ハリ小をそっと落とそう。底を少し跳ねたあと、静かになる間に引き寄せよう。',intro:'浅場で斑点の小さな魚が跳ねた。ジュズカケハゼだ！',lengths:[1.8,2.6,3.3,4.1,5,6,7.5],baitWeights:{river:3.2,worm:2.5,smallShrimp:.85,paste:.2}}
 );
 Object.assign(art,{
  kijihata:{asset:'assets/fish-kijihata.png',boxes:[[4,11,387,186],[434,8,317,193],[874,4,227,201],[1264,4,237,201],[84,213,227,201],[434,217,317,193],[794,220,387,186],[1189,220,387,186]],heads:[[0.985,0.575],[0.982,0.55],[0.88,0.6],[0.5,0.62],[0.12,0.6],[0.018,0.55],[0.015,0.575],[0.985,0.575]],continuousBody:true},
  umazurahagi:{asset:'assets/fish-umazurahagi.png',boxes:[[4,12,345,208],[412,8,234,216],[787,4,191,225],[1153,4,165,225],[81,237,191,225],[412,241,234,216],[710,245,345,208],[1063,245,345,208]],heads:[[0.988,0.658],[0.975,0.73],[0.865,0.655],[0.5,0.665],[0.135,0.655],[0.025,0.73],[0.012,0.658],[0.988,0.658]],continuousBody:true},
  akaza:{asset:'assets/fish-akaza.png',boxes:[[4,8,389,99],[482,6,227,103],[891,4,202,107],[1313,4,152,107],[97,119,202,107],[482,121,227,103],[798,123,389,99],[1195,123,389,99]],heads:[[0.943,0.615],[0.868,0.72],[0.8,0.714],[0.5,0.73],[0.2,0.714],[0.132,0.72],[0.057,0.615],[0.943,0.615]],continuousBody:true},
  kokuchibasu:{asset:'assets/fish-kokuchibasu.png',boxes:[[4,11,388,177],[442,7,304,184],[886,4,208,191],[1287,4,197,191],[94,203,208,191],[442,206,304,184],[796,210,388,177],[1192,210,388,177]],heads:[[0.988,0.55],[0.978,0.58],[0.972,0.6],[0.5,0.62],[0.028,0.6],[0.022,0.58],[0.012,0.55],[0.988,0.55]],continuousBody:true},
  juzukakehaze:{asset:'assets/fish-juzukakehaze.png',boxes:[[4,9,387,134],[466,7,252,139],[867,4,240,145],[1274,4,217,145],[77,157,240,145],[466,160,252,139],[794,162,387,134],[1189,162,387,134]],heads:[[0.99,0.54],[0.97,0.54],[0.87,0.565],[0.5,0.565],[0.13,0.565],[0.03,0.54],[0.01,0.54],[0.99,0.54]],continuousBody:true}
 });
 definitions.push(
  {id:'nishikigoi',name:'ニシキゴイ',base:'koi',number:73,price:720,resistance:135,band:'medium',hook:'medium',scientific:'Cyprinus carpio（観賞用品種）',habitats:['lake'],rarity:3,label:'紅白の衣',
   ecology:'観賞用に育てられてきたコイ。この沼では白地に紅の斑がある姿を見られる。',locations:'葦の沼・岸際',time:'いつでも',rods:['clearStream','starGazer'],baits:['paste','worm'],tip:'葦の際へ練りエサとハリ中を短く投げよう。',intro:'紅白の背が水面を割った！',lengths:[18,28,38,48,60,73,90],baitWeights:{paste:3,worm:1.5}},
  {id:'mejina',name:'メジナ',base:'kurodai',number:74,price:590,resistance:128,band:'medium',hook:'medium',scientific:'Girella punctata',habitats:['sea'],rarity:2,label:'磯のグレ',
   ecology:'沿岸の岩礁域で海藻や小動物を食べる。青灰色の丸みを帯びた体に、鱗の暗色点が並ぶ。',locations:'潮風島・西の磯（岸際〜中層）',time:'いつでも',rods:['shoreReed'],baits:['shrimp','smallShrimp'],tip:'西の磯でハリ中にオキアミか小エビを付けよう。岸際にもいるが、中層に多い。',intro:'丸い魚体が岩のきわで身を返す！',lengths:[9,16,23,30,38,47,60],baitWeights:{smallShrimp:2.8,shrimp:2.5,shell:1.3}}
 );
 Object.assign(art,{
  nishikigoi:{asset:'assets/fish-nishikigoi.png',
   boxes:[[4,9,335,146],[361,8,306,149],[727,4,261,157],[1119,12,163,140],[38,172,267,151],[387,173,255,149],[707,183,301,129],[1057,183,286,129]],
   heads:[[0.984,0.611],[0.979,0.696],[0.979,0.705],[0.5,0.774],[0.013,0.672],[0.013,0.59],[0.012,0.568],[0.9615,0.5194]],continuousBody:true},
  mejina:{asset:'assets/fish-mejina.png',
   boxes:[[4,67,360,207],[373,30,358,281],[766,10,308,322],[1148,4,280,334],[35,356,298,313],[382,379,340,268],[745,408,349,209],[1113,406,349,213]],
   heads:[[0.9861,0.5314],[0.9805,0.5516],[0.7695,0.5466],[0.5036,0.5689],[0.2215,0.5399],[0.0206,0.5784],[0.0143,0.5502],[0.9599,0.4648]],continuousBody:true},
  hoshikagami:{asset:'assets/fish-hoshikagami.png',
   boxes:[[4,9,335,146],[361,8,306,149],[727,4,261,157],[1119,12,163,140],[38,172,267,151],[387,173,255,149],[707,183,301,129],[1057,183,286,129]],
   heads:[[0.984,0.611],[0.979,0.696],[0.979,0.705],[0.5,0.774],[0.013,0.672],[0.013,0.59],[0.012,0.568],[0.9615,0.5194]],continuousBody:true}
 });
 Object.assign(art,{
  aouo:{asset:'assets/fish-aouo.png',
   boxes:[[3,8,260,108],[284,3,229,118],[579,12,172,100],[874,4,113,115],[47,136,172,100],[284,127,229,118],[535,132,260,108],[801,132,260,108]],
   heads:[[0.98654,0.60648],[0.98472,0.63983],[0.96802,0.675],[0.5,0.72609],[0.03198,0.675],[0.01528,0.63983],[0.01346,0.60648],[0.98269,0.66204]],continuousBody:true},
  sougyo:{asset:'assets/fish-sougyo.png',
   boxes:[[3,7,260,95],[286,3,226,104],[580,4,169,101],[885,8,91,93],[48,114,169,101],[286,113,226,104],[535,117,260,95],[801,118,260,93]],
   heads:[[0.98654,0.62632],[0.98451,0.65865],[0.96746,0.72772],[0.5,0.67204],[0.03254,0.72772],[0.01549,0.65865],[0.01346,0.62632],[0.98269,0.71505]],continuousBody:true},
  maanago:{asset:'assets/fish-maanago.png',
   boxes:[[3,21,260,40],[286,19,226,44],[588,12,153,57],[894,3,74,76],[56,94,153,57],[286,101,226,44],[535,103,260,40],[801,102,260,42]],
   heads:[[0.99038,0.5875],[0.98894,0.625],[0.97712,0.86842],[0.47973,0.88816],[0.02288,0.86842],[0.01106,0.625],[0.00962,0.5875],[0.99038,0.86905]],continuousBody:true},
  gonzui:{asset:'assets/fish-gonzui.png',
   boxes:[[3,7,260,96],[286,3,226,105],[583,3,164,105],[882,8,98,95],[51,114,164,105],[286,114,226,105],[535,118,260,96],[801,116,260,101]],
   heads:[[0.95577,0.63021],[0.94912,0.6619],[0.8628,0.64286],[0.4949,0.72105],[0.1372,0.64286],[0.05088,0.6619],[0.04423,0.63021],[0.94808,0.64851]],continuousBody:true},
  itou:{asset:'assets/fish-itou.png',
   boxes:[[3,10,260,86],[286,6,226,94],[580,3,169,101],[886,11,90,84],[48,110,169,101],[286,113,226,94],[535,117,260,86],[801,116,260,88]],
   heads:[[0.98654,0.62209],[0.98451,0.65426],[0.97337,0.69802],[0.50556,0.75595],[0.02663,0.69802],[0.01549,0.65426],[0.01346,0.62209],[0.98654,0.73295]],continuousBody:true},
 });
 definitions.push(
  {id:'aouo',name:'アオウオ',base:'koi',number:76,price:1160,resistance:168,band:'large',hook:'large',
   scientific:'Mylopharyngodon piceus',habitats:['lake'],rarity:3,label:'湖底の青黒い影',
   ecology:'青黒い背を持つ大型の淡水魚。のどの奥にある臼のような歯で、巻貝などの硬い殻を砕く。',
   locations:'星降る湖・ヌシの深み',time:'いつでも',rods:['starGazer','shoreReed'],baits:['shell','worm'],
   tip:'湖の深場に貝とハリ大を投げよう。底へ潜ったら糸を送り、頭を上げた瞬間に寄せよう。',
   intro:'底を離れた青黒い大魚が、重い尾を打つ！',lengths:[19,32,48,65,83,103,128],baitWeights:{shell:4,worm:1.4,smallShrimp:.6,corn:.12,paste:.15}},
  {id:'sougyo',name:'ソウギョ',base:'koi',number:77,price:940,resistance:154,band:'large',hook:'large',
   scientific:'Ctenopharyngodon idella',habitats:['lake'],rarity:3,label:'葦際の草食魚',
   ecology:'背は緑褐色で、体側に大きな鱗が並ぶ。成長するとおもに水草を食べる。',
   locations:'星見渓流・葦の沼（中層）',time:'昼に狙いやすい',activity:{morning:1.1,day:1.5,evening:1,night:.65},rods:['starGazer','shoreReed'],baits:['paste','corn'],
   tip:'昼の葦の沼で練りエサとハリ大を中層へ。葦に沿って走る間は糸を送り、向き直ったら巻こう。',
   intro:'葦際から大きな鱗のソウギョが飛び出した！',lengths:[16,28,41,56,73,92,115],baitWeights:{paste:3.6,corn:3.0,worm:.12}},
  {id:'maanago',name:'マアナゴ',base:'unagi',number:78,price:620,resistance:108,band:'medium',hook:'medium',
   scientific:'Conger myriaster',habitats:['sea'],rarity:2,label:'砂底の白い点列',
   ecology:'砂泥底に暮らす海のアナゴ。体側に白い点が一列に続く。夜に隠れ場を出て、小魚や甲殻類を探す。',
   locations:'潮見浜・沖',time:'夕方〜夜に狙いやすい',activity:{morning:.7,day:.4,evening:1.45,night:1.85},rods:['clearStream','shoreReed'],baits:['liveMinnow','shrimp'],
   tip:'暗くなった潮見浜で活き小魚とハリ中を沖へ。身をくねらせて潜ったあと、体を伸ばす間に寄せよう。',
   intro:'白い点列が砂の上をくねる。マアナゴだ！',lengths:[12,20,30,40,52,66,85],baitWeights:{liveMinnow:3.2,shrimp:2.6,smallShrimp:2.1,worm:.45}},
  {id:'gonzui',name:'ゴンズイ',base:'gigi',number:79,price:230,resistance:62,band:'small',hook:'small',
   scientific:'Plotosus japonicus',habitats:['sea'],rarity:2,label:'磯の黄縞',
   ecology:'海にすむナマズの仲間。濃い体色に黄色い線が二本走り、口のまわりには四対のひげがある。幼魚の群れはゴンズイ玉と呼ばれる。',
   locations:'岩礁の小島・沿岸',time:'夕方〜夜に狙いやすい',activity:{morning:.8,day:.55,evening:1.5,night:1.65},rods:['youngBamboo','clearStream'],baits:['smallShrimp','shrimp'],
   tip:'夕方からの岩礁の小島で、小エビとハリ小を中層へ。岩沿いに走る魚が止まったら、竿をそっと引こう。',
   intro:'暗い岩際から黄色い線が走った。ゴンズイだ！',lengths:[3,6,10,15,20,25,32],baitWeights:{smallShrimp:3.6,shrimp:2.5,worm:1.6,crab:.6}},
  {id:'itou',name:'イトウ',base:'nijimasu',number:80,price:1880,resistance:176,band:'large',hook:'large',
   scientific:'Parahucho perryi',habitats:['river'],rarity:4,label:'渓流の大魚',
   ecology:'北海道などの冷たい川にすむ大型のサケの仲間。平たい頭に大きな口が開き、背から体側にかけて細かな黒点が散る。',
   locations:'星見渓流・淵（深場）',time:'朝・夕に狙いやすい',activity:{morning:1.65,day:.7,evening:1.55,night:.85},rods:['starGazer','lureRod'],baits:['liveMinnow'],
   tip:'朝夕の星見渓流で、活き小魚とハリ大を淵まで投げよう。スプーンにも反応する。流心への長い走りが緩んだら寄せよう。',
   intro:'淵の底で大きな口が開いた。イトウだ！',lengths:[19,31,45,61,77,96,120],baitWeights:{liveMinnow:4.1,river:1.5,worm:1.1,shrimp:.35}}
 );
 Object.assign(art,{
  tenagaebi:{asset:"assets/fish-tenagaebi-v252-164.png",
   dense:true,
   continuousBody:true,
   headOffset:0.053,
   boxes:[[6,5,373,126],[389,10,379,115],[775,14,380,107],[1163,19,375,98],[1554,17,365,101],[19,150,348,107],[416,148,326,111],[815,146,299,115],[1217,144,268,119],[1621,144,232,120],[97,279,192,121],[499,279,160,121],[888,281,154,118],[1271,280,159,119],[1641,280,192,119],[77,417,232,118],[445,418,268,116],[815,420,299,112],[1188,422,326,107],[1562,425,349,102],[10,564,365,96],[391,563,376,97],[775,559,380,105],[1161,555,379,114],[1550,550,373,124],[6,683,374,130]],
   heads:[[0.552681,0.493254],[0.538654,0.488261],[0.526711,0.468692],[0.5124,0.45051],[0.501781,0.44703],[0.486063,0.45],[0.472853,0.442793],[0.458696,0.453478],[0.440858,0.463445],[0.41875,0.467917],[0.391406,0.480579],[0.388437,0.488843],[0.500974,0.501271],[0.617296,0.497059],[0.610156,0.488655],[0.582543,0.475847],[0.560261,0.475431],[0.542308,0.465625],[0.528067,0.459346],[0.513324,0.472059],[0.499041,0.470312],[0.489761,0.455155],[0.474079,0.477619],[0.462137,0.492544],[0.448123,0.50121],[0.551203,0.516538]]},
  zarigani:{asset:"assets/fish-zarigani-v252-164.png",
   dense:true,
   continuousBody:true,
   headOffset:0.14,
   tailCurlCell:25,
   boxes:[[4,4,391,133],[402,4,390,131],[799,4,382,127],[4,144,369,123],[380,144,353,133],[740,144,331,140],[1078,144,308,146],[4,297,281,151],[292,297,253,153],[552,297,226,153],[785,297,207,151],[999,297,188,150],[1194,297,184,147],[4,457,188,150],[199,457,207,151],[413,457,226,153],[646,457,253,153],[906,457,281,151],[1194,457,308,146],[4,617,331,140],[342,617,353,133],[702,617,369,123],[1078,617,382,127],[4,764,390,131],[401,764,391,133],[799,764,323,151]],
   heads:[[0.664722,0.521782],[0.652372,0.496718],[0.638719,0.46903],[0.625168,0.43771],[0.613612,0.480036],[0.600723,0.518237],[0.589237,0.554375],[0.575214,0.58928],[0.55091,0.62528],[0.512423,0.660051],[0.492755,0.694934],[0.473608,0.716696],[0.5,0.732617],[0.526392,0.716696],[0.507245,0.694934],[0.487577,0.660051],[0.44909,0.62528],[0.424786,0.58928],[0.410763,0.554375],[0.399277,0.518237],[0.386388,0.480036],[0.374832,0.43771],[0.361281,0.46903],[0.347628,0.496718],[0.335278,0.521782],[0.594137,0.459583]]},
 });
 definitions.push(
  {id:'tenagaebi',name:'テナガエビ',base:'dojo',number:81,price:112,resistance:47,band:'small',hook:'small',
   scientific:'Macrobrachium nipponense',habitats:['river'],rarity:2,label:'石際の長いハサミ',
   ecology:'細長いハサミ脚と触角を持つエビの仲間。',
   locations:'村の川・岸際',time:'いつでも',rods:['youngBamboo'],baits:['worm','river'],
   tip:'ハリ小で川の岸際へ。ウキが小さく揺れても待ち、横に走った瞬間に合わせよう。',
   intro:'長いハサミを広げたテナガエビだ！',lengths:[2,4,6,8,10,13,17],baitWeights:{worm:2.6,river:2.1}},
  {id:'zarigani',name:'ザリガニ',base:'dojo',number:82,price:138,resistance:52,band:'small',hook:'small',
   scientific:'Procambarus clarkii',habitats:['river','lake'],rarity:2,label:'草陰の赤いハサミ',
   ecology:'太いハサミと扇形の尾を持つ。尾を腹側へ曲げ、後ろ向きに跳ねる。',
   locations:'田園の用水路・草陰のよどみ（浅場）',time:'いつでも',rods:['youngBamboo'],baits:['worm'],
   tip:'草陰のよどみでミミズとハリ小を岸際へ。前アタリは待ち、後ろへ跳ねたら糸を送り、止まったら巻こう。',
   intro:'赤いハサミを上げるザリガニだ！',lengths:[2,4,6,8,10,12,15],baitWeights:{worm:3.0,river:1.25}}
 );
 // Game sizes are in centimetres. The seven bounds span the six specimen grades.
 const openWaterFish=[
  {id:'katsuo',name:'カツオ',number:83,scientific:'Katsuwonus pelamis',price:1480,resistance:156,rarity:3,
   label:'銀の腹を走る縞',ecology:'紡錘形の体に三日月形の尾を持つ。腹には暗い縦縞が数本並び、群れで小魚を追う。',
   locations:'岩礁の小島（中層〜深場）／潮風島・東の潮目（中層〜深場）',time:'朝に狙いやすい',activity:{morning:1.55,day:1.1,evening:1.25,night:.55},
   tip:'朝の岩礁の小島で、銀のスプーンを中層で巻いてみよう。魚が群れへ向き直ったら寄せる番だ。',
   intro:'銀の腹に縞が走る。群れから飛び出したカツオだ！',lengths:[26,37,48,60,71,84,103]},
  {id:'suma',name:'スマ',number:84,scientific:'Euthynnus affinis',price:1640,resistance:163,rarity:3,
   label:'胸びれの下の黒い星',ecology:'背には波のような黒い模様、胸びれの下には黒い斑点がある。暖かい海で小魚を追いかける。',
   locations:'岩礁の小島（深場）／潮風島・東の潮目（中層）',time:'朝夕に狙いやすい',activity:{morning:1.45,day:1,evening:1.35,night:.65},
   tip:'夕暮れの東の潮目で銀のスプーンを引こう。短く鋭い切り返しが止まったら巻いてみよう。',
   intro:'胸びれの下に黒い点が見えた。スマだ！',lengths:[25,36,47,58,70,83,100]},
  {id:'kihada',name:'キハダ',number:85,scientific:'Thunnus albacares',price:3400,resistance:235,rarity:4,
   label:'沖を切る黄色い鎌',ecology:'黄色い小離鰭が尾の前に並ぶマグロ。大きな個体では第二背びれと尻びれが鎌のように長く伸びる。',
   locations:'潮風島・東の潮目（中層〜深場）',time:'昼に狙いやすい',activity:{morning:1.2,day:1.55,evening:1.1,night:.55},
   tip:'昼の東の潮目で黒潮のルアーロッドに銀のスプーンを付け、遠投しよう。沖への疾走が緩んだところで距離を詰めよう。',
   intro:'黄色いひれがしぶきを切った。キハダが沖へ走る！',lengths:[45,65,88,115,145,176,211]},
  {id:'binnaga',name:'ビンナガ',number:86,scientific:'Thunnus alalunga',price:2780,resistance:204,rarity:4,
   label:'潮をすべる長い胸びれ',ecology:'青い背に銀白色の腹を持つマグロ。成魚では長い胸びれが第二背びれの付け根を越える。',
   locations:'潮風島・東の潮目（深場）',time:'朝夕に狙いやすい',activity:{morning:1.5,day:.9,evening:1.4,night:.7},
   tip:'朝夕の東の潮目で深場を狙おう。活き小魚とハリ大も効く。長く弧を描く走りのあとが巻きどきだ。',
   intro:'細長い胸びれを広げ、ビンナガが弧を描く！',lengths:[38,53,69,85,101,119,140]},
  {id:'aosame',name:'アオザメ',number:87,scientific:'Isurus oxyrinchus',price:4400,resistance:249,rarity:5,
   label:'群青の矢',ecology:'尖った吻と三日月形の尾びれを持つ外洋のサメ。群青色の背と白い腹をひるがえして魚を追う。',
   locations:'潮風島・東の潮目（中層〜深場）',time:'昼に狙いやすい',activity:{morning:1.15,day:1.45,evening:.95,night:.6},
   tip:'昼、東の潮目の深場へ活き小魚とハリ大を遠投しよう。黒潮のルアーロッドと銀のスプーンでも狙える。',
   intro:'青い背が跳ね上がった！ アオザメが水面を割る！',lengths:[72,99,132,170,211,258,321]},
  {id:'yoshikirizame',name:'ヨシキリザメ',number:88,scientific:'Prionace glauca',price:3550,resistance:217,rarity:4,
   label:'大海を渡る青い翼',ecology:'細長い体と長い胸びれを持つ外洋のサメ。鮮やかな青い背と白い腹が目印で、魚やイカを食べる。',
   locations:'潮風島・東の潮目（深場）',time:'夕方〜夜に狙いやすい',activity:{morning:.8,day:.65,evening:1.45,night:1.65},
   tip:'夕方から夜の東の潮目で、活き小魚とハリ大を遠くへ。大きく旋回する魚がこちらを向いたらゆっくり寄せよう。',
   intro:'長い胸びれを広げてヨシキリザメが糸の先を横切る！',lengths:[68,95,126,158,195,237,302]},
  {id:'shiira',name:'シイラ',number:89,scientific:'Coryphaena hippurus',price:2100,resistance:183,rarity:3,
   label:'波間にひるがえる金色',ecology:'青緑の背に金色の体側、頭から尾の近くまで続く背びれを持つ。流れ藻などの漂流物の周りで小魚を追う。',
   locations:'岩礁の小島（中層）／潮風島・東の潮目（浅場〜中層）',time:'昼に狙いやすい',activity:{morning:1.2,day:1.6,evening:1,night:.45},
   tip:'昼の東の潮目で岸近くへスプーンを投げ、速めに巻こう。水面を跳ねる間は糸を送り、着水したら引き寄せよう。',
   intro:'金色のシイラが水面から跳び出した！',lengths:[34,54,75,96,118,146,177]}
 ];
 for(const species of openWaterFish){
  definitions.push({...species,base:'buri',band:'large',hook:'large',habitats:['sea'],
   rods:['kuroshioLure','tideMaster'],baits:['liveMinnow'],baitWeights:{liveMinnow:4.0,worm:.04}});
 }
 definitions.push(
  {id:'oomejirozame',name:'オオメジロザメ',number:90,scientific:'Carcharhinus leucas',base:'buri',
   price:4200,resistance:243,band:'large',hook:'large',habitats:['sea'],rarity:5,label:'浅海の丸い吻',
   ecology:'丸く短い吻と厚みのある体を持つサメ。沿岸や河口にすみ、淡水の川をさかのぼることもある。',
   locations:'白砂の小島（中層〜深場）／潮見浜（深場）',time:'夕方に狙いやすい',
   activity:{morning:1,day:.78,evening:1.65,night:1.12},rods:['tideMaster','kuroshioLure'],baits:['liveMinnow'],
   baitWeights:{liveMinnow:4.6,worm:.03,shrimp:.08,smallShrimp:.06,shell:.02,crab:.12,paste:.01,corn:.01,river:.02,grasshopper:.02},
   tip:'夕方の白砂の小島から活き小魚とハリ大を遠投しよう。底へ重く潜る間は糸を送ろう。',
   intro:'丸い吻に分厚い肩。オオメジロザメが砂底へ突っ込んだ！',lengths:[56,84,116,151,192,243,321]},
  {id:'akame',name:'アカメ',number:91,scientific:'Lates japonicus',base:'suzuki',
   price:2650,resistance:185,band:'large',hook:'large',habitats:['sea'],rarity:4,label:'河口の赤いまなざし',
   ecology:'河口や内湾にすむ日本固有の大型魚。暗がりで目が光を反射すると赤く見える。',
   locations:'潮見浜（中層〜深場）',time:'夕方〜夜に狙いやすい',activity:{morning:1,day:.62,evening:1.7,night:1.45},
   rods:['kuroshioLure','shoreReed'],baits:['liveMinnow'],baitWeights:{liveMinnow:4.1,shrimp:.65,smallShrimp:.55,worm:.08,shell:.06},
   tip:'夕方の潮見浜で中層に銀のスプーンを引こう。活き小魚とハリ大にも食いつく。急な切り返しを待って寄せよう。',
   intro:'夕闇のような体が翻り、大きな口が水を割った。アカメだ！',lengths:[19,32,45,61,78,101,132]},
  {id:'harisenbon',name:'ハリセンボン',number:92,scientific:'Diodon holocanthus',base:'kawahagi',
   price:680,resistance:85,band:'medium',hook:'medium',habitats:['sea'],rarity:2,label:'入り江の針山',
   ecology:'胸びれを細かく動かして泳ぎ、甲殻類などを食べる。危険が迫ると水を飲んで膨らみ、体の棘を立てる。',
   locations:'潮風島・入り江（岸際〜中層）',time:'いつでも（夕方〜夜が狙い目）',
   activity:{morning:.9,day:.85,evening:1.38,night:1.4},rods:['clearStream','youngBamboo'],baits:['shrimp','smallShrimp','crab'],
   baitWeights:{shrimp:2.8,smallShrimp:2.6,crab:3.4,shell:1.65,worm:.55,liveMinnow:.05},
   tip:'潮風島の入り江で、オキアミとハリ中を岸近くへ。胸びれを休めたらゆっくり巻こう。',
   intro:'大きな目がこちらを向いた。棘を立てるハリセンボンだ！',lengths:[8,12,17,23,30,38,47]}
 );
 definitions.push(
  {id:'kanehira',name:'カネヒラ',number:93,scientific:'Acheilognathus rhombeus',base:'tanago',
   price:310,resistance:52,band:'small',hook:'small',habitats:['river'],rarity:2,label:'草陰の菱形',
   ecology:'体高のあるタナゴの仲間。流れの穏やかな水辺にすみ、秋に二枚貝へ産卵する。',
   locations:'田園の用水路・草陰のよどみ（岸際〜中層）',time:'昼に狙いやすい',
   activity:{morning:1.05,day:1.55,evening:.85,night:.35},rods:['youngBamboo','moroko'],baits:['paste','river'],
   baitWeights:{paste:3.4,river:1.7,worm:.65,shrimp:.12,liveMinnow:.01},
   tip:'昼の草陰のよどみで、ハリ小に練りエサを付けて足元へ。横に走ったらいったん糸を送ろう。',
   intro:'一瞬、平たい体側がきらりと返った。カネヒラだ！',lengths:[3,4.5,6,7.5,9,11,14]},
  {id:'hasu',name:'ハス',number:94,scientific:'Opsariichthys uncirostris',base:'oikawa',
   price:610,resistance:104,band:'medium',hook:'medium',habitats:['river'],rarity:2,label:'流心の追い手',
   ecology:'への字に曲がった口を持つ淡水魚。流れの開けた場所で群れから外れた小魚を追う。',
   locations:'民家川（流心〜淵）',time:'朝に狙いやすい',
   activity:{morning:1.65,day:1.05,evening:1.1,night:.45},rods:['lureRod','clearStream'],baits:['liveMinnow'],
   baitWeights:{liveMinnow:3.3,river:.8,smallShrimp:.65,worm:.18,paste:.03},
   tip:'朝の民家川で銀のスプーンを中層へ投げよう。餌なら活き小魚とハリ中で狙える。',
   intro:'曲がった口が水を切る。ハスが流心を横切った！',lengths:[9,13,17,21,25,30,36]},
  {id:'biwamasu',name:'ビワマス',number:95,scientific:'Oncorhynchus biwaensis',base:'nijimasu',
   price:1540,resistance:160,band:'large',hook:'large',habitats:['lake'],rarity:4,label:'沖を巡る銀鱗',
   ecology:'琵琶湖固有のサケ科の魚。湖を回遊して小魚や甲殻類を食べ、秋には産卵のため川を上る。',
   locations:'星降る湖（中層〜深場）',time:'朝に狙いやすい',
   activity:{morning:1.8,day:.85,evening:1.12,night:.38},rods:['kuroshioLure','lureRod','shoreReed'],baits:['liveMinnow'],
   baitWeights:{liveMinnow:3.5,shrimp:.8,smallShrimp:.8,river:.5,paste:.02,worm:.15},
   tip:'朝の星降る湖へ銀のスプーンを遠投しよう。長く横へ走り終えたら巻ける。餌なら活き小魚とハリ大。',
   intro:'沖の深みから銀色の魚体が浮いた。ビワマスだ！',lengths:[16,23,30,38,46,55,69]},
  {id:'biwakoounamazu',name:'ビワコオオナマズ',number:96,scientific:'Silurus biwaensis',base:'namazu',
   price:2890,resistance:218,band:'large',hook:'large',habitats:['lake'],rarity:5,label:'湖底の大ひげ',
   ecology:'琵琶湖・淀川水系に生息する大型のナマズ。大きく平たい頭と幅広い口を持ち、魚などを捕らえる。',
   locations:'星降る湖（深場）',time:'夜に狙いやすい',
   activity:{morning:.65,day:.3,evening:1.15,night:1.9},rods:['tideMaster','starGazer'],baits:['liveMinnow','worm'],
   baitWeights:{liveMinnow:4.5,worm:1.0,shrimp:.18,smallShrimp:.12,paste:.02,river:.06},
   tip:'夜の星降る湖で、活き小魚とハリ大を深場へ。頭を振って底へ突っ込んだら糸を送ろう。',
   intro:'大きな頭が沈み、湖底へ一気に引く。ビワコオオナマズだ！',lengths:[25,42,59,77,93,109,131]},
  {id:'tobiuo',name:'トビウオ',number:97,scientific:'Cheilopogon agoo',base:'sayori',
   price:650,resistance:99,band:'small',hook:'small',habitats:['sea'],rarity:2,label:'波頭の滑空者',
   ecology:'長い胸びれを持つ海の魚。水面近くを群れで泳ぎ、尾で水を打って飛び出すと胸びれを開いて滑空する。',
   locations:'潮風島・東の潮目（岸際〜中層）',time:'朝〜昼に狙いやすい',
   activity:{morning:1.35,day:1.55,evening:.85,night:.4},rods:['youngBamboo','clearStream'],baits:['shrimp','smallShrimp'],
   baitWeights:{shrimp:2.95,smallShrimp:2.65,river:.3,worm:.3,liveMinnow:.12,shell:.04},
   tip:'昼の東の潮目でオキアミとハリ小を岸際へ。水面に飛び出す勢いが落ちてから寄せよう。',
   intro:'胸びれが水面すれすれに開いた。トビウオだ！',lengths:[12,16,20,24,28,33,40]},
  {id:'tachiuo',name:'タチウオ',number:98,scientific:'Trichiurus japonicus',base:'suzuki',
   price:1490,resistance:148,band:'large',hook:'large',habitats:['sea'],rarity:3,label:'薄暮の銀の帯',
   ecology:'細長く平たい体と鋭い歯を持つ。頭を上に向けた姿勢で泳ぐことがあり、小魚を捕らえる。',
   locations:'潮見浜・星見港（中層〜深場）',time:'夕方〜夜に狙いやすい',
   activity:{morning:1.05,day:.55,evening:1.7,night:1.45},rods:['kuroshioLure','lureRod','shoreReed'],baits:['liveMinnow'],
   baitWeights:{liveMinnow:3.4,shrimp:.42,worm:.12,paste:.01,shell:.025},
   tip:'夕方、潮見浜から銀のスプーンを深場まで投げよう。帯のような体が切り返したら、巻きを緩めて待とう。',
   intro:'銀の帯が光を返す。タチウオが糸を横へ引いた！',lengths:[28,41,55,69,86,105,137]},
  {id:'minokasago',name:'ミノカサゴ',number:99,scientific:'Pterois lunulata',base:'kasago',
   price:930,resistance:111,band:'medium',hook:'medium',habitats:['sea'],rarity:3,label:'岩礁の扇',
   ecology:'縞模様と大きく広がる胸びれが特徴。岩礁のそばで胸びれを広げて小魚を追い込み、口へ吸い込む。',
   locations:'岩礁の小島（中層〜深場）',time:'夕方に狙いやすい',
   activity:{morning:1.05,day:1,evening:1.55,night:1.15},rods:['shoreReed','clearStream'],baits:['liveMinnow','smallShrimp'],
   baitWeights:{liveMinnow:3.25,smallShrimp:1.9,shrimp:1.28,worm:.32,paste:.01,shell:.06},
   tip:'夕方の岩礁の小島で、活き小魚とハリ中を中層へ。胸びれを広げて止まったら引き寄せよう。',
   intro:'岩際から縞模様の大きな胸びれが開いた。ミノカサゴだ！',lengths:[7,11,15,20,25,31,39]},
  {id:'matsukasauo',name:'マツカサウオ',number:100,scientific:'Monocentris japonica',base:'kawahagi',
   price:1140,resistance:86,band:'small',hook:'small',habitats:['sea'],rarity:4,label:'暗がりの金の鱗',
   ecology:'黒く縁取られた硬い鱗が松かさのように並ぶ。下あごの先には発光器があり、暗い岩陰に群れる。',
   locations:'潮風島・西の磯（深場）',time:'夜に狙いやすい',
   activity:{morning:.8,day:.5,evening:1.25,night:1.75},rods:['clearStream','shoreReed'],baits:['smallShrimp','shrimp'],
   baitWeights:{smallShrimp:3.2,shrimp:2.65,crab:.95,worm:.26,paste:.02,liveMinnow:.03},
   tip:'夜の西の磯から小エビとハリ小を深場へ投げよう。採集した小エビの代わりに、サムのオキアミでも狙える。',
   intro:'暗い磯から、松かさ模様の小さな魚体が浮いた。マツカサウオだ！',lengths:[5,7.5,10,12.5,15,18,22]}
 );
 definitions.push(
  {id:'itachizame',name:'イタチザメ',number:101,scientific:'Galeocerdo cuvier',base:'oomejirozame',
   price:6400,resistance:272,band:'large',hook:'large',habitats:['sea'],rarity:5,label:'磯の縞影',
   ecology:'暖かい海に暮らす大型のサメ。幅広く丸い口先を持ち、若い個体で目立つ体側の暗い縞は成長につれて薄くなる。',
   locations:'潮風島・西の磯（深場）',time:'夕方〜夜に狙いやすい',
   activity:{morning:.7,day:.45,evening:1.8,night:1.45},rods:['tideMaster'],baits:['liveMinnow'],
   baitWeights:{liveMinnow:4.8,crab:.35,shrimp:.14,smallShrimp:.1,shell:.06,worm:.035},
   tip:'夕方、西の磯から海王の竿に活き小魚とハリ大を付けて遠投。大きく潜る間は糸を送り、反転したところで巻こう。',
   intro:'太い胴の縞が岩棚を横切った。イタチザメが重く引き込む！',lengths:[90,145,209,275,345,415,535]},
  {id:'onagazame',name:'オナガザメ',number:102,scientific:'Alopias vulpinus',base:'aosame',
   price:5600,resistance:249,band:'large',hook:'large',habitats:['sea'],rarity:5,label:'潮を切る長い尾',
   ecology:'本作のモデルはマオナガ。尾びれの上葉が胴に匹敵するほど長く、その尾を振るって群れの小魚を打つ。全長には長い尾も含む。',
   locations:'潮風島・東の潮目（中層〜深場）',time:'朝に狙いやすい',
   activity:{morning:1.85,day:1.12,evening:1.2,night:.45},rods:['kuroshioLure','tideMaster'],baits:['liveMinnow'],
   baitWeights:{liveMinnow:3.9,shrimp:.12,smallShrimp:.09,worm:.03,crab:.03},
   tip:'朝の東の潮目で黒潮のルアーロッドと銀のスプーンを中層へ。尾が大きく返る瞬間は巻きを止めよう。餌は活き小魚＋ハリ大。',
   intro:'水の中で長い尾がしなった。オナガザメの鋭い切り返しだ！',lengths:[118,175,236,302,370,445,562]},
  {id:'torafuzame',name:'トラフザメ',number:103,scientific:'Stegostoma tigrinum',base:'oomejirozame',
   price:3100,resistance:174,band:'large',hook:'large',habitats:['sea'],rarity:4,label:'砂地の黒い水玉',
   ecology:'暖かい海の砂地や岩礁のそばに暮らす。幼魚の縞は成長とともに黒い斑点に変わる。日中は底で休み、夜に貝や甲殻類などを探す。',
   locations:'潮風島・入り江（岸際〜中層）',time:'夜に狙いやすい',
   activity:{morning:.75,day:.38,evening:1.25,night:1.85},rods:['shoreReed','tideMaster'],baits:['crab','shell','shrimp'],
   baitWeights:{crab:4.4,shell:3.6,shrimp:1.65,smallShrimp:1.8,liveMinnow:.16,worm:.18},
   tip:'夜の入り江で潮騒の竿に採集したカニとハリ大を付け、中層へ投げよう。カニがなければサムのオキアミでも狙える。',
   intro:'砂底から黒い斑点の背が浮いた。トラフザメが長い尾をくねらせる。',lengths:[79,98,124,153,185,221,265]},
  {id:'shumokuzame',name:'シュモクザメ',number:104,scientific:'Sphyrna lewini',base:'yoshikirizame',
   price:4850,resistance:226,band:'large',hook:'large',habitats:['sea'],rarity:5,label:'潮を探る撞木頭',
   ecology:'本作のモデルはアカシュモクザメ。左右に張り出した頭の前縁にくぼみがあり、両端に目が付く。沿岸から沖合を泳ぎ、群れを作ることがある。',
   locations:'潮風島・西の磯（中層）／東の潮目（深場）',time:'昼に狙いやすい',
   activity:{morning:1.2,day:1.7,evening:.95,night:.53},rods:['tideMaster','kuroshioLure'],baits:['liveMinnow'],
   baitWeights:{liveMinnow:4.1,crab:.38,shrimp:.14,worm:.03,shell:.045},
   tip:'昼の西の磯で活き小魚＋ハリ大を中層へ。左右に切り返すのを待ち、広い頭がこちらを向いたところで寄せよう。',
   intro:'横に張り出した頭が潮を割る。シュモクザメが向きを変えた！',lengths:[53,90,133,182,234,292,375]},
  {id:'nishiondenzame',name:'ニシオンデンザメ',number:105,scientific:'Somniosus microcephalus',base:'oomejirozame',
   price:14800,resistance:278,band:'large',hook:'large',habitats:['sea'],rarity:5,label:'冷水層からの稀客',
   ecology:'北極海と北大西洋の冷水域に暮らす長寿の大型ザメ。丸い吻と小さな背びれを持ち、ゆっくり泳ぐ。本作では潮風島の冷たい深場にごくまれに現れる。',
   locations:'潮風島・東の潮目（深場のみ）',time:'夜が最も狙いやすい',
   activity:{morning:.45,day:.2,evening:.75,night:2},rods:['tideMaster'],baits:['liveMinnow'],
   baitWeights:{liveMinnow:4.9,crab:.06,shrimp:.06,smallShrimp:.04,worm:.02,shell:.03},
   tip:'夜、東の潮目から活き小魚＋ハリ大を深場へ遠投。海王の竿でじわじわ沈む重みを受け、止まったときに巻こう。出会いはごくまれ。',
   intro:'深場で動かなかった糸が、重く沈み始めた。ニシオンデンザメだ。',lengths:[138,201,271,346,429,518,638]},
  {id:'hoojirozame',name:'ホオジロザメ',number:106,scientific:'Carcharodon carcharias',base:'aosame',
   price:7800,resistance:275,band:'large',hook:'large',habitats:['sea'],rarity:5,label:'夕潮の白い顎',
   ecology:'厚い胴に三日月形の尾を持つ大型のサメ。灰色の背と白い腹の境目はギザギザで、幅の広い三角形の歯が並ぶ。',
   locations:'潮風島・東の潮目（深場）',time:'夕方に狙いやすい',
   activity:{morning:.88,day:.52,evening:1.95,night:.60},rods:['tideMaster','kuroshioLure'],baits:['liveMinnow'],
   baitWeights:{liveMinnow:4.9,crab:.08,shrimp:.08,smallShrimp:.04,worm:.02,shell:.02,corn:0,paste:0,river:.01,grasshopper:.01},
   tip:'夕方、東の潮目から海王の竿で活き小魚＋ハリ大を深場へ。突進は糸を送ってかわし、背びれが弧を描く間に巻こう。',
   intro:'水の底から、白い顎が迫ってくる！',lengths:[125,181,246,310,395,469,601]}
 );
 definitions.push(
  {id:'nekozame',listedBaitsOnly:true,name:'ネコザメ',number:108,scientific:'Heterodontus japonicus',base:'oomejirozame',
   price:2450,resistance:156,band:'large',hook:'large',habitats:['sea'],rarity:4,label:'岩礁のしま模様',
   ecology:'両目の上に大きな隆起があり、背びれの前にそれぞれ棘がある。岩礁の底を泳ぎ、奥の平たい歯で貝やウニの殻を割る。',
   locations:'潮風島・西の磯（岸際〜中層）',time:'夕方から夜に多い',
   activity:{morning:.84,day:.52,evening:1.68,night:1.92},rods:['shoreReed','tideMaster'],baits:['shell','crab','shrimp','smallShrimp'],
   baitWeights:{crab:3.8,shell:5,shrimp:1.1,smallShrimp:.92},
   tip:'夜の西の磯。貝とハリ大で、近くの岩の際を探ろう。岩に伏せたら、力が抜けるのを待とう。',
   intro:'目の上にふたつの山。太いしまのネコザメが岩の裏から顔を出した。',lengths:[30,45,60,78,94,109,126]},
  {id:'mitsukurizame',listedBaitsOnly:true,name:'ミツクリザメ',number:109,scientific:'Mitsukurina owstoni',base:'oomejirozame',
   price:6600,resistance:245,band:'large',hook:'large',habitats:['sea'],rarity:4,label:'薄紅色の深海魚',
   ecology:'深海にすむ。長く平たい吻の下から上下の顎を突き出して獲物を捕らえる。尾びれは上側が細長く伸び、下側の葉はほとんどない。',
   locations:'潮風島・西の磯（深場）',time:'夜に狙いやすい',
   activity:{morning:.53,day:.18,evening:1.04,night:2.18},rods:['tideMaster'],baits:['liveMinnow','shrimp'],
   baitWeights:{liveMinnow:4.65,shrimp:1.31},
   tip:'夜、西の磯の先は急に深くなる。海王の竿にハリ大と活き小魚を付け、長い鼻が下を向いたら糸を送ろう。',
   intro:'深い水の底から、薄紅色の長い鼻がすうっと伸びた。',lengths:[118,166,224,285,347,409,501]}
 );
 // Residents of the pass. Keep numbers on older pages stable.
 definitions.push(
  {id:'nattereri',listedBaitsOnly:true,name:'ピラニア・ナッテリー',number:113,scientific:'Pygocentrus nattereri',base:'bass',
   hazardDamage:16,hazard:'teeth',price:730,resistance:139,band:'medium',hook:'medium',habitats:['lake'],rarity:3,label:'橋の下の赤い腹',
   ecology:'南米原産。銀色の厚い体に赤い腹。切れ味の鋭い三角形の歯が、上下でかみ合う。どうして峠の沼にいるのか、村でも謎だ。',
   locations:'峠の沼（中層〜深場）',time:'夕方に多い',activity:{morning:1,day:1.15,evening:1.63,night:.66},
   rods:['clearStream','starGazer'],baits:['liveMinnow','smallShrimp'],baitWeights:{liveMinnow:2.65,smallShrimp:1.26},
   tip:'釣り手袋を着け、活き小魚＋ハリ中で大橋の先へ。横を向いたらひと息待とう。',
   intro:'赤い腹がぎらり。ナッテリーが歯を鳴らし、橋の下に潜った！',lengths:[7,11,16,21,26,31,38]},
  {id:'kawabatamoroko',listedBaitsOnly:true,name:'カワバタモロコ',number:114,scientific:'Hemigrammocypris rasborella',base:'moroko',
   price:240,resistance:42,band:'small',hook:'micro',habitats:['lake'],rarity:2,label:'葦の間の金の粒',
   ecology:'水草の多い池沼を群れで泳ぐ小魚。繁殖期の雄は、背から腹まで黄金色に染まる。藻や小さな水生昆虫を食べる。',
   locations:'峠の沼（岸際〜中層）',time:'朝〜昼に多い',activity:{morning:1.42,day:1.18,evening:.87,night:.32},
   rods:['bamboo','youngBamboo'],baits:['paste','river'],baitWeights:{paste:2.6,river:1.43},
   tip:'練りエサ＋小魚針で、朝の岸際へ短くひと投げ。小さなアタリを見落とさずに。',
   intro:'葦の陰で金色が光った。カワバタモロコがちょこちょこと逃げる。',lengths:[2,3,4,5,6,7,8.6]},
  {id:'hariyo',listedBaitsOnly:true,name:'ハリヨ',number:115,scientific:'Gasterosteus aculeatus subsp.',base:'medaka',
   price:370,resistance:46,band:'small',hook:'micro',habitats:['lake'],rarity:3,label:'湧き水の三本針',
   ecology:'冷たい湧き水を好むトゲウオの仲間。背には独立した三本の棘がある。雄は水草で巣を作り、胸びれで卵に水を送る。',
   locations:'峠の池（岸際）',time:'朝に多い',activity:{morning:1.78,day:1,evening:.88,night:.23},
   rods:['bamboo','youngBamboo'],baits:['river','worm'],baitWeights:{river:3.14,worm:1.2},
   tip:'池の手前、朝の冷たい湧き水へ。川虫に小魚針を合わせてみよう。',
   intro:'背に三本の棘。ハリヨが胸びれでぴたりと水の中にとどまる。',lengths:[2,3,4,4.8,5.5,6.3,7.6]},
  {id:'hotokedojo',listedBaitsOnly:true,name:'ホトケドジョウ',number:116,scientific:'Lefua echigonia',base:'dojo',
   price:305,resistance:52,band:'small',hook:'small',habitats:['lake'],rarity:2,label:'湧き水の丸顔',
   ecology:'湧き水のある流れの緩やかな水辺に暮らす。短いひげが四対あり、水草の間を胸びれを広げてすいすいと泳ぐ。',
   locations:'木漏れ日の池（岸際〜中層）',time:'いつでも',rods:['bamboo','youngBamboo'],baits:['worm','river'],
   baitWeights:{worm:2.54,river:1.6},tip:'星見渓流の左手の小さな池へ。ミミズ＋ハリ小で水草のそばを探ろう。',
   intro:'丸い顔のホトケドジョウだ。水草の間でするりと向きを変える。',lengths:[2.5,3.5,4.3,5.1,6.1,7,8.8]}
 );
 // Only the artist's original side view is stored. The contour model
 // generates the turn, gill and bite poses even on the title and dex.
 Object.assign(art,{
  nekozame:{asset:'assets/fish-nekozame-252-172.png',singleSkin:true,continuousBody:true,
   boxes:[[0,0,320,117]],heads:[[314/320,88/117]]},
  mitsukurizame:{asset:'assets/fish-mitsukurizame-252-172.png',singleSkin:true,continuousBody:true,
   boxes:[[0,0,320,65]],heads:[[277/320,44/65]]},
  tsukibai:{asset:'assets/fish-tsukibai-252-172.png',singleSkin:true,continuousBody:true,
   boxes:[[0,0,320,38]],heads:[[318/320,20/38]]},
  hanagoromo:{asset:'assets/fish-hanagoromo-252-172.png',singleSkin:true,continuousBody:true,
   boxes:[[0,0,320,132]],heads:[[318/320,72/132]]},
  inahomori:{asset:'assets/fish-inahomori-252-172.png',singleSkin:true,continuousBody:true,
   boxes:[[0,0,320,52]],heads:[[301/320,31/52]]},
  nattereri:{asset:'assets/fish-nattereri-252-172.png',singleSkin:true,continuousBody:true,
   boxes:[[0,0,320,164]],heads:[[315/320,92/164]]},
  kawabatamoroko:{asset:'assets/fish-kawabatamoroko-252-172.png',singleSkin:true,continuousBody:true,
   boxes:[[0,0,320,103]],heads:[[318/320,58/103]]},
  hariyo:{asset:'assets/fish-hariyo-252-172.png',singleSkin:true,continuousBody:true,
   boxes:[[0,0,320,100]],heads:[[318/320,52/100]]},
  hotokedojo:{asset:'assets/fish-hotokedojo-252-172.png',singleSkin:true,continuousBody:true,
   boxes:[[0,0,320,68]],heads:[[313/320,38/68]]},
 });
 const pools={
  'mountain-underground-shallow':{dojo:.22,kajika:.18,kamatsuka:.15,ugui:.10,gigi:.18},
  'mountain-underground-mid':{gigi:.34,kamatsuka:.12,ugui:.10,kajika:.08,dojo:.08},
  'mountain-underground-deep':{gigi:.38,kajika:.10,dojo:.08},
  'mountain-stream-deep':{gigi:.12},
  'river-shallow':{kawamutsu:.24},'river-mid':{kawamutsu:.12},
  'mountain-stream-shallow':{kawamutsu:.18},'mountain-stream-mid':{kawamutsu:.1},
  'mountain-wetCreek-shallow':{kawamutsu:.16},'mountain-wetCreek-mid':{kawamutsu:.1},
  'lake-shallow':{herabuna:.15},'lake-mid':{herabuna:.32},'lake-deep':{herabuna:.18},
  'mountain-highPond-shallow':{herabuna:.18},'mountain-highPond-mid':{herabuna:.26,himemasu:.38,browntrout:.18},'mountain-highPond-deep':{herabuna:.18,himemasu:.34,browntrout:.34,laketrout:.29},
  'mountain-wetPond-shallow':{herabuna:.12},'mountain-wetPond-mid':{herabuna:.25},'mountain-wetPond-deep':{herabuna:.18},
  'sea-shallow':{mahaze:.25,sayori:.24},'sea-mid':{mahaze:.1,masaba:.3},'sea-deep':{masaba:.24},
  'coast-sand-shallow':{mahaze:.22,sayori:.14},'coast-sand-mid':{mahaze:.1,masaba:.2},'coast-sand-deep':{masaba:.18},
  'coast-reef-shallow':{sayori:.12},'coast-reef-mid':{masaba:.22},'coast-reef-deep':{masaba:.25}
 };
 Object.assign(pools['lake-shallow'],{bluegill:.28});Object.assign(pools['lake-mid'],{bluegill:.18});
 Object.assign(pools['mountain-wetPond-shallow'],{bluegill:.26});Object.assign(pools['mountain-wetPond-mid'],{bluegill:.2});
 for(const id of ['river-shallow','mountain-stream-shallow','mountain-wetCreek-shallow'])Object.assign(pools[id],{aburahaya:.22});
 for(const id of ['river-mid','mountain-stream-mid','mountain-wetCreek-mid'])Object.assign(pools[id],{aburahaya:.12});
 for(const id of ['sea-mid','coast-sand-mid'])Object.assign(pools[id],{magochi:.13});
 for(const id of ['sea-deep','coast-sand-deep'])Object.assign(pools[id],{magochi:.25});
 for(const id of ['river-shallow','mountain-wetPond-shallow','mountain-wetCreek-shallow'])Object.assign(pools[id],{oyanirami:.14});
 for(const id of ['river-mid','mountain-wetPond-mid','mountain-wetCreek-mid'])Object.assign(pools[id],{oyanirami:.08});
 for(const id of ['sea-mid','coast-sand-mid','coast-reef-mid'])Object.assign(pools[id],{akakamasu:.24});
 for(const id of ['sea-deep','coast-sand-deep','coast-reef-deep'])Object.assign(pools[id],{akakamasu:.16});
 Object.assign(pools['sea-deep'],{ishidai:.16});Object.assign(pools['coast-reef-mid'],{ishidai:.18});Object.assign(pools['coast-reef-deep'],{ishidai:.28});
 for(const id of ['river-shallow','mountain-stream-shallow','mountain-wetCreek-shallow'])Object.assign(pools[id],{kawayoshinobori:.25});
 for(const id of ['river-mid','mountain-stream-mid','mountain-wetCreek-mid'])Object.assign(pools[id],{kawayoshinobori:.12});
 for(const id of ['river-shallow','mountain-wetCreek-shallow'])Object.assign(pools[id],{donko:.18});
 for(const id of ['river-mid','mountain-wetCreek-mid'])Object.assign(pools[id],{donko:.10});
 Object.assign(pools['sea-deep'],{utsubo:.1});Object.assign(pools['coast-reef-mid'],{utsubo:.14});Object.assign(pools['coast-reef-deep'],{utsubo:.24});
 for(const id of ['sea-deep','coast-sand-deep','coast-reef-deep'])Object.assign(pools[id],{buri:.2});
 Object.assign(pools['sea-deep'],{hiramasa:.08,kanpachi:.08});
 Object.assign(pools['coast-reef-mid'],{hiramasa:.12,kanpachi:.10});
 Object.assign(pools['coast-reef-deep'],{hiramasa:.20,kanpachi:.22});
 // These fish are exclusive to the distant island's normal encounter pools.
 Object.assign(pools,{
  'offshore-cove-shallow':{akahata:.45,ishigakidai:.12},'offshore-cove-mid':{akahata:.38,ishigakidai:.15,houraihimeji:.22},'offshore-cove-deep':{akahata:.14,ishigakidai:.2,houraihimeji:.6},
  'offshore-west-shallow':{ishigakidai:.42,akahata:.3},'offshore-west-mid':{ishigakidai:.5,akahata:.24,kuromejina:.48},'offshore-west-deep':{ishigakidai:.55,akahata:.12,kuromejina:.24},
  'offshore-east-shallow':{shimaaji:.18,akahata:.12,takabe:.14},'offshore-east-mid':{shimaaji:.55,takabe:.6},'offshore-east-deep':{shimaaji:.5}
 });
 // Some mountain spots share their original weight table. Keep the existing
 // populations intact, then copy only spots with new local residents.
 const localResidents={
  'mountain-marsh-shallow':{nishikigoi:.21,nigoi:.14},
  'offshore-west-shallow':{mejina:.18,nekozame:.053},'offshore-west-mid':{mejina:.52,nekozame:.031},
  'river-shallow':{tenagaebi:.19},'mountain-canalBackwater-shallow':{zarigani:.27,kanehira:.22},
  'mountain-canalBackwater-mid':{kanehira:.08},'river-mid':{hasu:.16},'river-deep':{hasu:.065},
  'lake-mid':{biwamasu:.045},'lake-deep':{aouo:.05,biwamasu:.115,biwakoounamazu:.019},'mountain-marsh-mid':{sougyo:.008},
  'sea-mid':{akame:.12,tachiuo:.06},'sea-deep':{maanago:.16,akame:.075,oomejirozame:.04,tachiuo:.16},
  'coast-sand-mid':{oomejirozame:.055},'coast-sand-deep':{oomejirozame:.15},
  'offshore-cove-shallow':{harisenbon:.27},'offshore-cove-mid':{harisenbon:.12},
  'coast-reef-mid':{gonzui:.15,katsuo:.17,shiira:.07,minokasago:.19},'coast-reef-deep':{katsuo:.14,suma:.13,minokasago:.085},
  'mountain-stream-deep':{itou:.025},
  'offshore-west-deep':{kijihata:.32,matsukasauo:.095},'offshore-east-shallow':{shiira:.21,tobiuo:.14},
  'offshore-east-mid':{umazurahagi:.34,katsuo:.19,suma:.15,kihada:.055,shiira:.16,aosame:.03,tobiuo:.055},
  'offshore-east-deep':{katsuo:.12,kihada:.13,binnaga:.14,aosame:.16,yoshikirizame:.085},
  'mountain-underground-shallow':{akaza:.22},'mountain-highPond-shallow':{juzukakehaze:.24},
  'mountain-highPond-mid':{kokuchibasu:.19},'mountain-highPond-deep':{kokuchibasu:.23}
 };
 Object.assign(localResidents['offshore-west-deep'],{itachizame:.014,mitsukurizame:.019});
 Object.assign(localResidents['offshore-west-mid'],{shumokuzame:.013});
 Object.assign(localResidents['offshore-east-mid'],{onagazame:.13});
 Object.assign(localResidents['offshore-east-deep'],{onagazame:.042,shumokuzame:.029,nishiondenzame:.003,hoojirozame:.021});
 Object.assign(localResidents['offshore-cove-shallow'],{torafuzame:.018});
 Object.assign(localResidents['offshore-cove-mid'],{torafuzame:.037});
 Object.assign(pools,{
  'mountain-highMarsh-shallow':{...pools['mountain-highMarsh-shallow'],kawabatamoroko:.22},
  'mountain-highMarsh-mid':{...pools['mountain-highMarsh-mid'],kawabatamoroko:.085,nattereri:.123},
  'mountain-highMarsh-deep':{...pools['mountain-highMarsh-deep'],nattereri:.084},
  'mountain-highPond-shallow':{...pools['mountain-highPond-shallow'],hariyo:.18},
  'mountain-pond-shallow':{...pools['mountain-pond-shallow'],hotokedojo:.25},
  'mountain-pond-mid':{...pools['mountain-pond-mid'],hotokedojo:.113},
 });
 const allPools={...pools};
 for(const [spot,additions] of Object.entries(localResidents))allPools[spot]={...pools[spot],...additions};
 function install({fish,fishMouthProfiles,fishMotionProfiles,fishLifeProfiles,fightProfiles,fishSizeProfiles,fishEncyclopediaData,fishingSpots,tackle}){
  for(const d of definitions){
   if(fish.some(f=>f.id===d.id))continue;
   const rename=value=>typeof value==='string'?fish.reduce((text,f)=>text.replaceAll(f.name,d.name),value):value;
   fish.push({id:d.id,name:d.name,price:d.price,...(d.hazardDamage?{hazardDamage:d.hazardDamage,hazard:d.hazard}:{}),resistance:d.resistance,activity:d.activity,w:0,icon:'🐟',shadowRow:d.band==='small'?1:3});
   fishMouthProfiles[d.id]={...fishMouthProfiles[d.base]};fishMotionProfiles[d.id]={...fishMotionProfiles[d.base],turnFrames:14};fishLifeProfiles[d.id]={...fishLifeProfiles[d.base]};
   fightProfiles[d.id]={...fightProfiles[d.base],intro:d.intro,moods:fightProfiles[d.base].moods.map(m=>({...m,hold:rename(m.hold),loose:rename(m.loose)}))};
   fishSizeProfiles[d.id]=fishSizeProfiles.funa.map((tier,i)=>({...tier,minHundredths:Math.round(d.lengths[i]*100),maxHundredths:Math.round(d.lengths[i+1]*100)-1}));
   fishEncyclopediaData[d.id]={number:d.number,scientific:d.scientific,habitats:d.habitats,rarity:d.rarity,rarityLabel:d.label,ecology:d.ecology,locations:d.locations,time:d.time,rods:d.rods,baits:d.baits,tip:d.tip};
   tackle.species[d.id]={band:d.band,recommendedHook:d.hook,baits:d.baitWeights,
    ...(d.listedBaitsOnly ? {listedBaitsOnly:true} : {})};
  }
  Object.assign(fishMotionProfiles.donko,{beat:.48,speedBeat:.07,burst:1.35,thrust:.095,
   recoil:.01,sway:.015,roll:0,turnFrames:18,turnArc:1.4,turnRoll:.5});
  Object.assign(fishLifeProfiles.donko,{wave:.035,bend:.025,pulse:.025});
  fightProfiles.donko={intro:definitions.find(d=>d.id==='donko').intro,moods:[
   {id:'stone-dart',name:'石陰への短い突進',icon:'➜',weight:.34,min:650,max:1000,motion:'deep',speedX:2.7,speedY:.6,tension:5.3,release:5.6,reel:.65,scale:1,frameEvery:1,danger:true,hold:'石陰へ短く走る！Aを離して受け流そう。',loose:'底へ戻る突進が止まるまで待とう。'},
   {id:'bottom-brace',name:'底で踏ん張る',icon:'≋',weight:.22,min:700,max:1100,motion:'heavy',speedX:.7,speedY:.2,tension:4.1,release:5.1,reel:.85,scale:1,frameEvery:3,hold:'底で踏ん張っている。強く引かず、糸の緩みを待とう。',loose:'丸い胸びれで底に留まっている。'},
   {id:'rest',name:'底でひと休み',icon:'◎',weight:.44,min:950,max:1500,motion:'rest',speedX:.15,speedY:.1,tension:1.3,release:5.3,reel:1.7,scale:1,frameEvery:3,calm:true,hold:'突進が止まって糸が緩んだ！Aでそっと寄せよう。',loose:'底でひと休み。今が寄せる番。'}
  ]};
  Object.assign(fishMotionProfiles.browntrout,{beat:.72,speedBeat:.11,burst:1.6,thrust:.12,recoil:.015,sway:.02,roll:.015,turnFrames:18,turnArc:1.5,turnRoll:.8});
  Object.assign(fishLifeProfiles.browntrout,{wave:.045,bend:.035,pulse:.03});
  fightProfiles.browntrout={intro:definitions.find(d=>d.id==='browntrout').intro,moods:[
   {id:'trout-run',name:'岸陰への鋭い走り',icon:'➜',weight:.35,min:750,max:1250,motion:'rush',speedX:4.4,speedY:.8,tension:7.2,release:5.8,reel:.55,scale:1,frameEvery:1,danger:true,hold:'鋭く走り出した！Aを離して受け流そう。',loose:'岸陰へ向かう走りが緩むまで待とう。'},
   {id:'trout-shake',name:'向きを変えて首を振る',icon:'≋',weight:.27,min:750,max:1150,motion:'heavy',speedX:1.6,speedY:1,tension:5.4,release:5.5,reel:.8,scale:1,frameEvery:2,hold:'首を振っている。無理に引かず、糸が緩むのを待とう。',loose:'向きを変えながら粘っている。'},
   {id:'rest',name:'泳ぎを緩める',icon:'◎',weight:.38,min:850,max:1350,motion:'rest',speedX:.25,speedY:.15,tension:1.5,release:5.4,reel:1.75,scale:1,frameEvery:3,calm:true,hold:'糸が緩んだ！Aでやさしく寄せよう。',loose:'今が寄せる番。Aで距離を取り返そう。'}
  ]};
  Object.assign(fishMotionProfiles.laketrout,{beat:.56,speedBeat:.08,burst:1.32,thrust:.10,turnFrames:20});
  Object.assign(fishLifeProfiles.laketrout,{wave:.04,bend:.03,pulse:.025});
  fightProfiles.laketrout={intro:definitions.find(d=>d.id==='laketrout').intro,moods:[
   {id:'lake-dive',name:'深場へ潜る',icon:'↘',weight:.48,min:1100,max:1600,motion:'deep',speedX:2.5,speedY:1.4,tension:5.6,release:5.5,reel:.7,scale:1,frameEvery:2,danger:true,hold:'尾を振って底へ潜る！Aを離そう。',loose:'深く潜る間は糸を送ろう。'},
   {id:'rest',name:'水平に泳ぐ',icon:'◎',weight:.52,min:1250,max:1750,motion:'rest',speedX:.65,speedY:.12,tension:1.4,release:5.3,reel:1.8,scale:1,frameEvery:3,calm:true,hold:'水平に泳ぎ始めた。Aで寄せよう。',loose:'糸が緩んだ。今が寄せる番。'}
  ]};
  // Long-bodied morays glide and undulate instead of inheriting the eel's
  // quick zig-zags and rolling turns. The renderer keeps their lips fixed.
  Object.assign(fishMotionProfiles.utsubo,{beat:.42,speedBeat:.065,burst:1.18,thrust:.075,
   recoil:0,sway:0,roll:0,turnTicks:4,turnFrames:18,turnArc:1.6,turnRoll:1.2});
  Object.assign(fishLifeProfiles.utsubo,{wave:.08,bend:0,pulse:0});
  fightProfiles.utsubo={intro:definitions.find(d=>d.id==='utsubo').intro,moods:[
   {id:'crevice-glide',name:'岩陰への泳ぎ',icon:'≋',weight:.34,min:850,max:1300,motion:'steady',speedX:2.4,speedY:.6,tension:6.3,release:5.6,reel:.72,scale:1,frameEvery:2,hold:'ウツボが岩陰へ泳ぐ。糸が緩むまで無理に引かない。',loose:'長い体の波を見て、走りを受け流そう。'},
   {id:'crevice-run',name:'岩穴への突進',icon:'➜',weight:.36,min:750,max:1150,motion:'deep',speedX:4.1,speedY:1.1,tension:8.5,release:6.1,reel:.48,scale:1.03,frameEvery:1,danger:true,hold:'岩穴へ強く戻ろうとする！Aを離して受け流そう。',loose:'岩穴へ戻る走りが落ち着くのを待とう。'},
   {id:'rest',name:'体をほどく',icon:'◎',weight:.30,min:650,max:1000,motion:'rest',speedX:.3,speedY:.2,tension:1.9,release:5.2,reel:1.7,scale:1,frameEvery:3,calm:true,hold:'体をほどいて糸が緩んだ！今が寄せる番。',loose:'糸が緩んでいる。Aでそっと寄せよう。'}
  ]};
  for(const [id,runName,motion,speed,shake]of [['hiramasa','沖への疾走','rush',6.1,.8],['kanpachi','根への突進','deep',5.1,1.6]]){
   fightProfiles[id]={intro:definitions.find(d=>d.id===id).intro,moods:[
    {id:'ocean-run',name:runName,icon:'➜',weight:.40,min:850,max:1400,motion,speedX:speed,speedY:shake,tension:9.2,release:6.3,reel:.42,scale:1.03,frameEvery:1,danger:true,hold:'強い走りだ！Aを離して糸を引き出させよう。',loose:'魚が距離を取り返す。落ち着いて次の引きどころを待とう。'},
    {id:'ocean-drive',name:id==='hiramasa'?'長い走り':'重い粘り',icon:'≋',weight:.28,min:950,max:1500,motion:id==='hiramasa'?'steady':'heavy',speedX:speed*.68,speedY:shake*.5,tension:7.1,release:5.8,reel:.65,scale:1,frameEvery:2,hold:'まだ糸が張っている。魚が向きを変えるまで待とう。',loose:'走る勢いが落ちてきた。糸の緩みを見よう。'},
    {id:'rest',name:'向き直る',icon:'◎',weight:.32,min:700,max:1100,motion:'rest',speedX:.3,speedY:.2,tension:1.7,release:5.4,reel:1.75,scale:1,frameEvery:3,calm:true,hold:'糸が緩んだ！Aで距離を取り返そう。',loose:'引きどころだ。Aを押して寄せよう。'}
   ]};
  }
  for(const [id,runName,speed,force]of [['shimaaji','潮目への疾走',5.5,8.5],['ishigakidai','磯への重い突進',3.8,9],['akahata','岩陰への短い突進',3.4,7.2]]){
   fightProfiles[id]={intro:definitions.find(d=>d.id===id).intro,moods:[
    {id:'island-run',name:runName,icon:'➜',weight:.4,min:800,max:1300,motion:id==='shimaaji'?'rush':'deep',speedX:speed,speedY:.9,tension:force,release:5.8,reel:.5,scale:1.02,frameEvery:1,danger:true,hold:'魚の走りだ！Aを離して受け流そう。',loose:'走りが緩むまで待とう。'},
    {id:'island-drive',name:id==='shimaaji'?'群れへ向かう泳ぎ':'岩際の粘り',icon:'≋',weight:.28,min:800,max:1250,motion:'steady',speedX:speed*.65,speedY:.4,tension:6.8,release:5.3,reel:.72,scale:1,frameEvery:2,hold:'まだ糸が張っている。無理に引かずに待とう。',loose:'魚の向き直りを見ていよう。'},
    {id:'rest',name:'向き直る',icon:'◎',weight:.32,min:750,max:1200,motion:'rest',speedX:.3,speedY:.2,tension:1.8,release:5.3,reel:1.7,scale:1,frameEvery:3,calm:true,hold:'糸が緩んだ！Aで寄せよう。',loose:'今が引きどころ。Aで距離を取り返そう。'}
   ]};
  }
  // Keep the three newcomers' effort readable in both fight modes. These
  // are game rhythms, not measurements of biological force or endurance.
  for(const [id,run,drive,speed,force,restWeight]of [
   ['takabe','群れへの小さな走り','潮目を横切る泳ぎ',3.2,4.5,.44],
   ['kuromejina','磯へ向かう強い突進','尾を振って踏ん張る',4.5,8,.34],
   ['houraihimeji','砂底への短い走り','ひげで底を探る',2.5,5.8,.42]
  ]){
   const bottom=id==='houraihimeji';
   fightProfiles[id]={intro:definitions.find(d=>d.id===id).intro,moods:[
    {id:'island-dart',name:run,icon:'➜',weight:.36,min:700,max:1150,motion:bottom?'deep':'rush',speedX:speed,speedY:bottom?.45:.8,tension:force,release:5.6,reel:.6,scale:1,frameEvery:1,danger:true,hold:'走り出した！Aを離して受け流そう。',loose:'走りが落ち着くまで待とう。'},
    {id:'island-cruise',name:drive,icon:'≋',weight:.64-restWeight,min:750,max:1200,motion:bottom?'heavy':'steady',speedX:speed*.45,speedY:.25,tension:force*.75,release:5.3,reel:.85,scale:1,frameEvery:2,hold:'まだ糸が張っている。無理に引かずに待とう。',loose:bottom?'砂底を探っている。止まる間を待とう。':'尾の動きが緩むのを見よう。'},
    {id:'rest',name:bottom?'ひげを休める':'向き直る',icon:'◎',weight:restWeight,min:850,max:1400,motion:'rest',speedX:.2,speedY:.1,tension:1.4,release:5.3,reel:1.75,scale:1,frameEvery:3,calm:true,hold:'糸が緩んだ！Aでやさしく寄せよう。',loose:'今が引きどころ。Aで寄せよう。'}
   ]};
  }
  for(const [id,run,rest,motion,speed,tension] of [
   ['kijihata','岩穴へ潜る','岩際で止まる','deep',3.7,6.5],
   ['umazurahagi','潮に乗って向きを変える','ひれで漂う','steady',1.8,3.6],
   ['akaza','石の隙間へ走る','ひげを伸ばす','deep',2.1,3.7],
   ['kokuchibasu','岩棚に沿って横走り','岩陰で向き直る','rush',4.1,6.2],
   ['juzukakehaze','底をひと跳ね','砂地で静止する','deep',1.45,2.8],
   ['aouo','尾を打って底へ潜る','頭を上げる','deep',3.35,7.3],
   ['sougyo','葦に沿って横走り','草の際で向き直る','rush',4.15,6.8],
   ['maanago','くねって潜る','砂の上で体を伸ばす','deep',2.65,5.35],
   ['gonzui','岩沿いに群れを追う','底でひげを広げる','steady',2.0,3.1],
   ['itou','流心へ一気に走る','淵で向き直る','rush',5.3,8.25],
   ['kanehira','草際へ細かく横走り','水草の間に留まる','steady',1.75,3.05],
   ['hasu','流心を鋭く横切る','群れの手前で向き直る','rush',3.75,5.85],
   ['biwamasu','沖の深みから長く走る','水平に泳ぎ直す','rush',4.95,7.05],
   ['biwakoounamazu','大きな頭を振って底へ潜る','ひげを下げて底で止まる','deep',3.7,8.6],
   ['tobiuo','水面すれすれを疾走する','着水して向き直る','rush',4.25,5.1],
   ['tachiuo','身をひねって上へ走る','立ち泳ぎに戻る','steady',4.25,6.5],
   ['minokasago','岩に沿って短く突進する','胸びれを広げて留まる','deep',2.7,5.25],
   ['matsukasauo','岩陰の群れへ戻る','岩の縁で漂う','steady',1.7,3.9],
   ['oomejirozame','砂底へ力強く潜る','海底に沿って向き直る','deep',5.25,9.25],
   ['akame','大きな尾で急に切り返す','流れに向いて止まる','rush',4.85,7.2],
   ['harisenbon','胸びれで小さく方向を変える','胸びれを休めて漂う','steady',1.35,3.45],
   ['katsuo','群れに沿って駆ける','群れの端で向き直る','rush',5.3,7.1],
   ['suma','小魚を追って切り返す','潮の筋で一息つく','rush',4.7,7.4],
   ['kihada','沖へ一直線に走る','大きく向きを変える','rush',6.3,9.4],
   ['binnaga','深場で弧を描く','胸びれを広げて浮く','deep',4.7,8.2],
   ['aosame','水面へ跳ね上がる','着水して向き直る','rush',6.7,9.8],
   ['yoshikirizame','長い尾で水を押して潜る','大きく旋回する','deep',4.1,8.7],
   ['shiira','波を越えて跳ねる','着水して息をつく','rush',5.6,7.7]
  ]){
   fightProfiles[id]={intro:fightProfiles[id].intro,moods:[
    {id:'run',name:run,icon:'➜',weight:.48,min:900,max:1450,motion,speedX:speed,speedY:motion==='deep'?.8:.35,tension,release:5.5,reel:.64,scale:1,frameEvery:2,danger:true,hold:run+'！ Aを離そう。',loose:run+'間は糸を送ろう。'},
    {id:'rest',name:rest,icon:'◎',weight:.52,min:1150,max:1650,motion:'rest',speedX:.3,speedY:.12,tension:1.3,release:5.4,reel:1.8,scale:1,frameEvery:3,calm:true,hold:'糸が緩んだ。今のうちに寄せよう。',loose:rest+'。Aで寄せよう。'}
   ]};
  }
  for(const id of ['tenagaebi','zarigani']){
   const cray=id==='zarigani', run=cray?'尾を曲げて後ろへ跳ねる':'横へすっと走る';
   fightProfiles[id]={intro:fightProfiles[id].intro,moods:[
    {id:'crustacean-dart',name:run,icon:'➜',weight:.36,min:430,max:650,motion:cray?'tailflip':'steady',speedX:cray?3.25:1.8,speedY:.25,tension:cray?6:4.25,release:6.1,reel:.54,scale:1,frameEvery:2,danger:true,hold:run+'！ Aを離そう。',loose:'動きが止まるまで待とう。'},
    {id:'rest',name:'底で静止する',icon:'◎',weight:.64,min:1000,max:1490,motion:'rest',speedX:.18,speedY:.10,tension:1.1,release:5.4,reel:1.7,scale:1,frameEvery:3,calm:true,hold:'止まった！ 今のうちに寄せよう。',loose:'糸が緩んだ。Aでそっと寄せよう。'}
   ]};
  }
  // Short darts, followed by different opportunities to take in line.
  for(const [id,move,burst,rest,speed,pull,beat] of [
    ['nattereri','reverse','歯を鳴らして反転','腹を見せて一服',4.45,7.3,.91],
    ['kawabatamoroko','rush','群れを追う','葦の穂先で漂う',2.38,3.62,1.04],
    ['hariyo','thrash','棘を立てて急旋回','胸びれで水をあおぐ',2.64,3.81,1.24],
    ['hotokedojo','deep','水草の陰へ','ひげをそよがせる',2.21,4.41,.85],
  ]){
   const large=id==='nattereri';
   Object.assign(fishMotionProfiles[id],{turnFrames:large?16:13,beat,burst:1.42,sway:.016,roll:.01});
   Object.assign(fishLifeProfiles[id],{wave:.041,bend:move==='deep'?.06:.032,pulse:.026});
   fightProfiles[id].moods=[
    {id:'run',name:burst,icon:'➜',weight:large?.54:.43,min:475,max:large?1140:810,
      motion:move,speedX:speed,speedY:.75,tension:pull,release:5.45,reel:.57,scale:1,frameEvery:2,danger:true,
      hold:burst+'！ 糸を送ろう。',loose:'向きが変わるまで、ひと呼吸。'},
    {id:'rest',name:rest,icon:'◎',weight:large?.46:.57,min:850,max:large?1330:1520,
      motion:'rest',speedX:.3,speedY:.09,tension:1.24,release:5.16,reel:1.78,scale:1,frameEvery:3,calm:true,
      hold:rest+'。今のうちに寄せよう。',loose:'糸が緩んだ。そっと巻こう。'}
   ];
  }
  // Each shark has a different warning, surge length and chance to take in line.
  const sharkFights={
   nekozame:{run:'岩のくぼみを探す',motion:'root',speedX:2.07,speedY:.82,tension:6.5,runMs:[760,1250],
    rest:'胸びれをついて休む',restMs:[1300,1830],restWeight:.59},
   mitsukurizame:{run:'薄紅の顎を突き出す',motion:'rush',speedX:4.85,speedY:.77,tension:9.4,runMs:[620,1140],
    rest:'鼻先を上げて漂う',restMs:[905,1650],restWeight:.48},
   hoojirozame:{run:'深みから一気に突進する',motion:'rush',speedX:5.9,speedY:.98,tension:10.1,runMs:[870,1440],
    rest:'背びれが大きな弧を描く',restMs:[1250,1720],restWeight:.49},
   itachizame:{run:'岩棚の下へ突っ込む',motion:'root',speedX:4.9,speedY:1.2,tension:10.2,runMs:[1050,1680],
    rest:'岸に沿って反転する',restMs:[1150,1560],restWeight:.46},
   onagazame:{run:'長い尾を返して飛び出す',motion:'reverse',speedX:6.35,speedY:.55,tension:9.65,runMs:[680,1130],
    rest:'長い尾を伸ばして滑走する',restMs:[930,1540],restWeight:.52},
   torafuzame:{run:'砂底に沿ってひと泳ぎ',motion:'deep',speedX:2.3,speedY:.4,tension:6.25,runMs:[680,1120],
    rest:'胸びれを広げて砂に落ち着く',restMs:[1350,2000],restWeight:.6},
   shumokuzame:{run:'頭を振って潮目を横切る',motion:'thrash',speedX:5.35,speedY:.85,tension:8.85,runMs:[900,1350],
    rest:'弧を描いてこちらを向く',restMs:[1030,1480],restWeight:.49},
   nishiondenzame:{run:'ゆっくり深みへ沈む',motion:'heavy',speedX:1.65,speedY:.65,tension:9.55,runMs:[1680,2380],
    rest:'深みで動きを止める',restMs:[1450,2050],restWeight:.52}
  };
  for(const [id,style] of Object.entries(sharkFights)){
   fightProfiles[id].moods=[
    {id:'run',name:style.run,icon:'➜',weight:1-style.restWeight,min:style.runMs[0],max:style.runMs[1],
     motion:style.motion,speedX:style.speedX,speedY:style.speedY,tension:style.tension,release:5.6,reel:.55,scale:1,frameEvery:2,danger:true,
     hold:style.run+'！ Aを離して糸を送ろう。',loose:style.run+'。糸の緩みを待とう。'},
    {id:'rest',name:style.rest,icon:'◎',weight:style.restWeight,min:style.restMs[0],max:style.restMs[1],
     motion:'rest',speedX:.28,speedY:.1,tension:1.5,release:5.4,reel:1.8,scale:1,frameEvery:3,calm:true,
     hold:style.rest+'。今のうちに寄せよう。',loose:style.rest+'。Aで巻こう。'}
   ];
  }
  // Komorebi and the high pond share the original mountain depth arrays.
  // Add each spot's private residents to a copy, never to those templates.
  for(const spot of fishingSpots)if(pools[spot.id])spot.weights={...spot.weights,...pools[spot.id]};
  for(const spot of fishingSpots){
   if(localResidents[spot.id])spot.weights={...spot.weights,...localResidents[spot.id]};
   // Preparation reads the shore profile before casting sets the actual depth.
   if(spot.id==='mountain-canalBackwater-shallow')spot.role='昼の岸際にカネヒラ。練りエサ＋ハリ小';
   if(spot.id==='river-shallow')spot.role='朝の流心にハス。銀のスプーンか活き小魚';
   if(spot.id==='lake-shallow')spot.role='深場は朝のビワマスに銀のスプーン、夜のビワコオオナマズに活き小魚＋ハリ大';
   if(spot.id==='coast-reef-shallow')spot.role='夕方の中層にミノカサゴ。活き小魚＋ハリ中';
   if(spot.id==='coast-sand-shallow')spot.role='オオメジロザメは夕方の深場、活き小魚＋ハリ大';
   if(spot.id==='sea-shallow')spot.role='夕方の銀のスプーン。中層はアカメ、深場はタチウオ';
   if(spot.id==='offshore-cove-shallow')spot.role='岸際のハリセンボンはオキアミ＋ハリ中。夜の砂底はカニ＋ハリ大でトラフザメ';
   if(spot.id==='offshore-west-shallow')spot.role='中層のメジナはオキアミ、昼のシュモクザメは活き小魚。深場は夕方のイタチザメ、夜のマツカサウオ';
   if(spot.id==='offshore-east-shallow')spot.role='岸際にトビウオ、朝の中層は銀のスプーンでオナガザメ。深場はアオザメ、夕方にホオジロザメ、夜はごくまれにニシオンデンザメ';
  }
 }
 // Tight silhouette bounds and mouth positions for each of the eight hand-aligned poses.
 Object.assign(art,{
  katsuo: {
   asset: "assets/fish-katsuo-252-108.webp",
   boxes: [[33,46,290,125],[406,40,255,137],[792,35,196,148],[1169,33,153,151],[82,256,191,141],[400,259,267,135],[737,262,306,130],[1093,260,305,134]],
   heads: [[0.982,0.549],[0.976,0.568],[0.84,0.611],[0.505,0.589],[0.18,0.633],[0.018,0.614],[0.018,0.571],[0.963,0.528]],
   continuousBody: true
  },
  suma: {
   asset: "assets/fish-suma-252-108.webp",
   boxes: [[37,52,282,114],[402,50,263,118],[793,43,193,132],[1178,42,135,134],[85,257,185,140],[398,264,272,126],[739,268,301,117],[1096,265,300,124]],
   heads: [[0.982,0.561],[0.976,0.595],[0.97,0.611],[0.505,0.622],[0.025,0.622],[0.024,0.605],[0.024,0.547],[0.963,0.574]],
   continuousBody: true
  },
  kihada: {
   asset: "assets/fish-kihada-252-108.webp",
   boxes: [[21,36,314,146],[391,35,286,147],[780,31,219,156],[1162,30,167,157],[70,247,215,160],[385,250,298,154],[734,254,312,145],[1085,254,321,145]],
   heads: [[0.982,0.553],[0.976,0.583],[0.976,0.622],[0.5,0.633],[0.025,0.689],[0.018,0.6],[0.018,0.566],[0.963,0.554]],
   continuousBody: true
  },
  binnaga: {
   asset: "assets/fish-binnaga-252-108.webp",
   boxes: [[18,52,320,114],[388,50,292,118],[779,44,222,130],[1114,38,264,141],[74,261,207,131],[388,265,292,123],[730,270,319,114],[1084,268,323,117]],
   heads: [[0.976,0.569],[0.976,0.621],[0.968,0.644],[0.5,0.636],[0.021,0.656],[0.024,0.652],[0.018,0.627],[0.963,0.576]],
   continuousBody: true
  },
  aosame: {
   asset: "assets/fish-aosame-252-168.webp",
   boxes: [[4,5,328,123],[404,5,260,116],[804,5,154,125],[1204,5,155,129],[4,181,154,125],[404,181,260,116],[804,181,328,123],[1204,181,328,123]],
   heads: [[0.955366,0.56],[0.943151,0.65069],[0.926036,0.72256],[0.496774,0.773643],[0.073964,0.72256],[0.056849,0.65069],[0.044634,0.56],[0.955366,0.56]],
   continuousBody: true
  },
  yoshikirizame: {
   asset: "assets/fish-yoshikirizame-252-166.webp",
   boxes: [[4,6,343,110],[404,6,281,115],[804,6,177,108],[1204,6,228,99],[4,166,177,108],[404,166,281,115],[804,166,343,110],[1204,166,343,110]],
   heads: [[0.945656,0.535273],[0.943841,0.586783],[0.924348,0.623333],[0.5,0.644444],[0.075652,0.623333],[0.056159,0.586783],[0.054344,0.535273],[0.945656,0.535273]],
   continuousBody: true
  },
  shiira: {
   asset: "assets/fish-shiira-252-108.webp",
   boxes: [[16,49,323,119],[388,43,291,131],[786,36,208,145],[1178,30,136,157],[73,252,209,150],[387,257,294,140],[729,266,321,122],[1082,260,327,134]],
   heads: [[0.976,0.633],[0.97,0.622],[0.977,0.633],[0.5,0.622],[0.024,0.6],[0.024,0.603],[0.024,0.629],[0.963,0.657]],
   continuousBody: true
  },
 });
 Object.assign(art,{
  oomejirozame: {
   asset: 'assets/fish-oomejirozame-252-111.webp',
   boxes: [[15,30,326,158],[390,24,287,170],[788,19,203,179],[1160,36,171,146],[76,239,203,175],[390,244,287,165],[727,249,326,156],[1083,247,326,160]],
   heads: [[0.933411,0.611111],[0.928398,0.616803],[0.922961,0.631849],[0.49723,0.652104],[0.095308,0.658163],[0.07554,0.639583],[0.067972,0.627404],[0.954118,0.566986]],
   continuousBody: true
  },
  akame: {
   asset: 'assets/fish-akame-252-111.webp',
   boxes: [[40,35,276,148],[423,32,222,153],[809,30,162,158],[1167,29,158,160],[97,248,162,158],[416,250,236,153],[753,253,274,147],[1113,253,265,148]],
   heads: [[0.9783,0.5622],[0.9811,0.5673],[0.821,0.5177],[0.4937,0.5275],[0.1963,0.5146],[0.0229,0.5706],[0.0245,0.5551],[0.9728,0.4642]],
   continuousBody: true
  },
  harisenbon: {
   asset: 'assets/fish-harisenbon-252-111.webp',
   boxes: [[33,46,289,125],[408,44,251,129],[797,43,185,132],[1160,42,171,134],[88,261,179,132],[414,262,240,129],[747,264,285,125],[1103,264,285,125]],
   heads: [[0.9869,0.6248],[0.9753,0.6643],[0.7886,0.6765],[0.5018,0.6687],[0.2391,0.6856],[0.025,0.6868],[0.0232,0.644],[0.9842,0.528]],
   continuousBody: true
  },
 });
 // Measured lip anchors for the freshwater and marine catalogue additions.
 Object.assign(art,{
  kanehira: {
   asset: 'assets/fish-kanehira-252-112.webp',
   boxes: [[23,11,310,195],[411,15,245,188],[812,23,155,171],[1189,40,113,138],[100,251,156,152],[411,241,245,171],[735,228,310,197],[1091,227,310,199]],
   heads: [[0.984487,0.557034],[0.985014,0.562057],[0.752669,0.579032],[0.5,0.564309],[0.22381,0.571661],[0.011392,0.543636],[0.010613,0.538889],[0.991607,0.535448]],
   continuousBody: true
  },
  hasu: {
   asset: 'assets/fish-hasu-252-112.webp',
   boxes: [[12,54,332,110],[389,43,290,132],[805,30,170,158],[1186,49,119,119],[88,256,180,142],[389,259,290,135],[724,272,332,109],[1080,270,332,113]],
   heads: [[0.989286,0.521583],[0.983503,0.51676],[0.892578,0.552521],[0.505906,0.531621],[0.109524,0.560241],[0.015738,0.539062],[0.010638,0.543165],[0.981971,0.464539]],
   continuousBody: true
  },
  biwamasu: {
   asset: 'assets/fish-biwamasu-252-112.webp',
   boxes: [[13,42,330,133],[393,36,281,145],[794,31,191,156],[1173,39,145,140],[75,248,205,157],[392,254,284,146],[725,259,330,136],[1081,259,330,135]],
   heads: [[0.989394,0.56015],[0.988722,0.599515],[0.753968,0.589494],[0.494604,0.607807],[0.151558,0.627778],[0.010896,0.631455],[0.008413,0.570175],[0.98926,0.535088]],
   continuousBody: true
  },
  biwakoounamazu: {
   asset: 'assets/fish-biwakoounamazu-252-112.webp',
   boxes: [[23,63,310,91],[396,55,275,107],[781,46,218,125],[1160,50,172,118],[68,264,219,125],[394,274,280,106],[735,281,310,91],[1091,277,310,99]],
   heads: [[0.9371,0.522],[0.8673,0.5654],[0.7546,0.596],[0.4971,0.5975],[0.2443,0.628],[0.0911,0.5896],[0.0629,0.544],[0.9306,0.5]],
   continuousBody: true
  },
  tobiuo: {
   asset: 'assets/fish-tobiuo-252-112.webp',
   boxes: [[26,41,304,136],[410,39,248,139],[792,36,195,146],[1132,47,227,124],[80,254,195,146],[408,257,252,139],[738,259,304,136],[1094,259,304,136]],
   heads: [[0.9918,0.5404],[0.9899,0.5791],[0.8385,0.613],[0.5,0.4718],[0.1154,0.6062],[0.0099,0.5576],[0.0082,0.5625],[0.9918,0.511]],
   continuousBody: true
  },
  tachiuo: {
   asset: 'assets/fish-tachiuo-252-112.webp',
   boxes: [[21,53,314,112],[400,44,267,130],[796,33,188,151],[1207,29,77,159],[83,251,190,151],[396,262,275,129],[733,271,314,112],[1089,269,314,115]],
   heads: [[0.9889,0.2812],[0.9831,0.3192],[0.9814,0.8113],[0.513,0.8208],[0.0184,0.8179],[0.0164,0.3992],[0.0111,0.2902],[0.9761,0.1696]],
   continuousBody: true
  },
  minokasago: {
   asset: 'assets/fish-minokasago-252-112.webp',
   boxes: [[62,22,232,174],[427,16,213,185],[798,13,183,191],[1141,13,210,191],[82,229,192,195],[425,233,217,188],[774,240,231,173],[1129,238,234,177]],
   heads: [[0.98421,0.57042],[0.97895,0.62424],[0.75263,0.65657],[0.5,0.67442],[0.23684,0.66839],[0.01579,0.64634],[0.01053,0.58451],[0.97368,0.50694]],
   continuousBody: true
  },
  matsukasauo: {
   asset: 'assets/fish-matsukasauo-252-112.webp',
   boxes: [[73,21,210,176],[440,17,188,183],[818,13,144,192],[1170,11,151,195],[106,233,144,187],[442,237,184,180],[785,240,209,174],[1142,239,207,175]],
   heads: [[0.98421,0.5375],[0.98421,0.57065],[0.81699,0.60294],[0.50633,0.59804],[0.19745,0.60294],[0.01579,0.57838],[0.01053,0.55063],[0.97895,0.47205]],
   continuousBody: true
  },
 });
 // Measured bounds and lip anchors on the poses of each shark.
 Object.assign(art,{
  itachizame:{asset:'assets/fish-itachizame-252-172.png',singleSkin:true,continuousBody:true,
   boxes:[[0,0,320,100]],heads:[[310/320,53/100]]},
  onagazame: {
   asset: "assets/fish-onagazame-252-169.webp",
   boxes: [[4,5,344,111],[404,5,279,112],[804,5,166,121],[1204,5,136,124],[4,181,166,121],[404,181,279,112],[804,181,344,111],[1204,181,342,122]],
   heads: [[0.969477,0.536036],[0.965378,0.561615],[0.943853,0.573388],[0.492647,0.579032],[0.056147,0.573388],[0.034622,0.561615],[0.030523,0.536036],[0.969298,0.577869]],
   continuousBody: true
  },
  torafuzame:{asset:'assets/fish-torafuzame-252-172.png',singleSkin:true,continuousBody:true,
   boxes:[[0,0,320,60]],heads:[[316/320,35/60]]},
  shumokuzame: {
   asset: "assets/fish-shumokuzame-252-116.webp",
   boxes: [[15,29,326,160],[391,28,285,161],[783,30,214,157],[1172,39,147,140],[71,247,214,160],[391,242,285,169],[727,251,325,152],[1083,247,325,159]],
   heads: [[0.868116,0.640361],[0.84594,0.661067],[0.702674,0.679149],[0.5,0.634296],[0.330451,0.653999],[0.162394,0.656268],[0.124809,0.661299],[0.924744,0.633521]],
   continuousBody: true
  },
  hoojirozame: {
   asset: "assets/fish-hoojirozame-252-125.webp",
   yawStrip: {top:872,cols:8,w:356,h:186,x:46,y:34},
   boxes: [[26,80,659,275],[789,66,557,303],[1563,62,433,311],[2291,72,401,291],[139,498,433,311],[789,502,557,303],[1450,516,659,275],[2162,516,659,275]],
   heads: [[0.944613,0.569091],[0.912926,0.562706],[0.758661,0.599678],[0.5,0.675258],[0.241339,0.599678],[0.087074,0.562706],[0.055387,0.569091],[0.944613,0.525455]],
   continuousBody: true
  },
  nishiondenzame: {
   asset: "assets/fish-nishiondenzame-252-116.webp",
   boxes: [[15,59,326,99],[393,53,281,112],[795,53,190,112],[1184,54,123,109],[83,264,190,125],[393,265,281,123],[727,274,326,105],[1083,275,326,103]],
   heads: [[0.945076,0.70937],[0.93063,0.72102],[0.865728,0.783014],[0.495935,0.887497],[0.131987,0.789629],[0.086824,0.754065],[0.061625,0.722007],[0.950981,0.656261]],
   continuousBody: true
  }
 });
 return {definitions,art,pools:allPools,install};
});
