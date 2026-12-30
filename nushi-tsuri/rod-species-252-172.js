// The journal and the fight use one set of moves. dir is the rod input,
// opposite the initial lateral run. Repeated lateral runs alternate sides.
(function (root) {
  'use strict';

  const opposite = { left:'right', right:'left' };
  const arrows = { left:'←', right:'→', up:'↑', down:'↓' };
  // Players can use A or a flick on every opening. These are optional
  // ways to get more line out of a species' own counterattack window.
  const tactics = {
    lift:'浮かせた直後にAで速巻き。',
    land:'ガード後、着水を待ってAで速巻き。',
    pair:'反撃を２撃で止めてAで速巻き。',
    chase:'ガード直後の一撃で、その後の巻きが速くなる。'
  };
  const openings = {anchor:'lift',dive:'lift',leap:'land',sprint:'chase',rush:'chase',sweep:'pair',coil:'pair'};
  function move(name, motion, dir, repeat, tell, extra = '') {
    const turn = opposite[dir] || dir;
    const inputs = [dir,turn,dir].slice(0,repeat).map(key=>arrows[key]).join(' ');
    const tip = tell + (repeat === 1 ? '竿は' + inputs + 'へ。' : '竿は合図ごとに ' + inputs + '。') + extra;
    const tactic=openings[motion];
    return Object.freeze({name,tip:tip+tactics[tactic],dir,motion,repeat,tactic});
  }

  // In fish book order, indexed by the save's species ID.
  const moves = {
    moroko: move('小走り','sprint','left',1,'水面近くを右へ走る。'),
    funa: move('切り返し','sweep','right',1,'ゆっくり泳いでも、ふいに左へ切れる。'),
    koi: move('底張り','anchor','up',1,'底に張り付いたら、頭を浮かせよう。'),
    aji: move('群れ戻り','sprint','right',1,'群れを追って左へ抜ける。'),
    ayu: move('瀬渡り','sweep','left',1,'流れに乗って右へ流される。'),
    yamame: move('瀬跳び','leap','up',1,'瀬を越えようと跳ねる。'),
    namazu: move('泥はらい','sweep','left',1,'泥を巻き上げて右へ振れる。'),
    unagi: move('糸ねじり','coil','right',2,'体をくねらせて糸をねじる。左から右へ切り返すよ。'),
    bass: move('連続エラ洗い','leap','up',2,'水面で首を振る。着水後の二度目に備えよう。'),
    kurodai: move('堤防潜り','dive','down',1,'堤防の影へ一気に潜る。'),
    kasago: move('根がかり隠れ','anchor','up',1,'岩の隙間で踏ん張る。早めに底から離そう。'),
    suzuki: move('波間のエラ洗い','leap','up',2,'波にまぎれて二度跳ねる。'),
    hirame: move('砂伏せ','anchor','up',1,'砂底に体を伏せる。頭から引きはがそう。'),
    nushi: move('湖底の引き込み','dive','down',2,'静まった湖底へ二度引き込む。'),
    bora: move('水面跳び','leap','up',1,'水面を割って跳び上がる。'),
    mebaru: move('岩陰潜り','dive','down',1,'岩陰を目がけて急降下する。'),
    nijimasu: move('虹の跳躍','leap','up',2,'身をひねって二度跳ねる。'),
    shirogisu: move('砂走り','sprint','left',1,'白い砂の上を右へ走る。'),
    ainame: move('岩くぐり','dive','down',1,'底の割れ目へ頭から潜る。'),
    madai: move('三段引き','dive','down',3,'三度、竿先を引き込む。最後の一引きまで待とう。'),

    streamNushi: move('滝登り','leap','up',3,'流れをさかのぼり、三度跳ねる。'),
    coastNushi: move('磯の大返し','sweep','left',3,'右の磯へ走り、二度向きを変える。'),
    caveNushi: move('奈落潜り','dive','down',3,'暗い底へ三段に分けて潜る。'),
    starNushi: move('流星突進','rush','down',3,'正面から三度迫る。覚醒後はフェイントに注意！'),
    iwana: move('淵潜り','dive','down',1,'流れの下へすっと潜り込む。'),
    amago: move('朱点のひと跳び','leap','up',1,'水面すれすれから跳び出す。'),
    kajika: move('石抱き','anchor','up',1,'川底の石にしがみつく。'),
    wakasagi: move('銀のひと走り','sprint','right',1,'小さな銀の影が左へ走る。'),
    dojo: move('泥ねじり','coil','left',1,'泥の中で身を右へくねらせる。'),
    isaki: move('沖走り','sprint','left',1,'沖を目指して右へ一直線。'),
    ugui: move('川横切り','sweep','right',1,'川を横切って左へ逃げる。'),
    oikawa: move('浅瀬走り','sprint','left',1,'浅い流れを右へ駆ける。'),
    kawahagi: move('横向き返し','sweep','left',1,'平たい体を横に向けて右へ振れる。'),
    tanago: move('葉陰隠れ','sweep','right',1,'水草の葉を目がけて左へ逃げる。'),
    motsugo: move('すり抜け','sprint','right',1,'わずかな隙に左へ飛び出す。'),
    medaka: move('ひと泳ぎ','sprint','left',1,'ちょこんと右へ泳ぐ。'),
    kamatsuka: move('砂隠れ','anchor','up',1,'砂に鼻先を埋めて動かなくなる。'),
    nigoi: move('底への二段引き','dive','down',2,'底へ向かって二段に引く。'),
    raigyo: move('葦原突進','sprint','right',2,'左の葦原を目がけて突進し、逆へ抜ける。'),
    kawamutsu: move('流れ乗り','sweep','right',1,'身を流れに任せて左へ向かう。'),

    herabuna: move('へら返し','sweep','left',1,'体をひるがえして右へ回り込む。'),
    himemasu: move('銀の二段跳び','leap','up',2,'銀色の腹を見せて二度跳ねる。'),
    mahaze: move('砂底の踏ん張り','anchor','up',1,'ひれを広げて砂底にとどまる。'),
    sayori: move('水際の矢','sprint','right',1,'細い体で左へ突き進む。'),
    masaba: move('青い稲妻','sprint','left',2,'右へ加速した直後、左へ引き返す。'),
    gigi: move('石裏隠れ','anchor','up',1,'胸びれを張って石の裏に隠れる。'),
    bluegill: move('横っ飛び','sweep','right',1,'幅の広い体で左へ向きを変える。'),
    aburahaya: move('小さな早駆け','sprint','left',1,'短く右へ駆ける。'),
    magochi: move('砂底の重し','anchor','up',2,'砂に伏せる。浮いてももう一度踏ん張るよ。'),
    oyanirami: move('不意打ち','sprint','right',1,'ぴたりと止まってから左へ飛び出す。'),
    akakamasu: move('一直線','sprint','left',1,'勢いをつけて右へ一直線。'),
    ishidai: move('岩盤しがみ','anchor','up',2,'岩に沿って二度踏ん張る。'),
    kawayoshinobori: move('吸いつき','anchor','up',1,'腹で石に吸いつく。浮かせて離そう。'),
    utsubo: move('岩穴ねじり','coil','left',2,'胴をよじり、右から左へ岩穴を探す。'),
    buri: move('潮目往復','sprint','right',2,'左へ走った勢いで反対へ折り返す。'),
    hiramasa: move('根への急降下','dive','down',2,'岩礁を目がけ、急角度で二度潜る。'),
    kanpachi: move('縦の猛攻','dive','down',3,'真下へ三度引く。最後まで力を逃がそう。'),
    shimaaji: move('潮目の大回り','sweep','left',2,'右に大きく膨らんでから左へ回る。'),
    ishigakidai: move('磯の踏ん張り','anchor','up',2,'岩のくぼみで粘る。二段で浮かせよう。'),
    akahata: move('根潜り','dive','down',1,'近くの岩の下へ鋭く潜る。'),

    donko: move('石の下へ','anchor','up',1,'石の下で動きを止める。'),
    takabe: move('黄線走り','sprint','right',1,'黄色い筋を光らせて左へ走る。'),
    kuromejina: move('磯際の切り返し','sweep','right',2,'左の磯際から右へ切り返す。'),
    houraihimeji: move('砂探り','sweep','left',1,'ひげを揺らし、砂に沿って右へ流れる。'),
    browntrout: move('大岩越え','leap','up',2,'大岩をかわすように連続で跳ねる。'),
    laketrout: move('冷水潜り','dive','down',2,'深い冷水へ二段で潜る。'),
    shiokakure: move('潮隠れの術','anchor','up',2,'沈み根を盾に二度踏ん張る。'),
    kijihata: move('割れ目隠れ','anchor','up',1,'岩の割れ目に体を押し込む。'),
    umazurahagi: move('潮受け','sweep','right',1,'潮を体で受け、左に流れる。'),
    akaza: move('石間潜り','dive','down',1,'石と石の間へ滑り込む。'),
    kokuchibasu: move('三連エラ洗い','leap','up',3,'口を振りながら三度跳ねる。'),
    juzukakehaze: move('小石隠れ','anchor','up',1,'小石に寄り添って踏ん張る。'),
    nishikigoi: move('錦の舞','sweep','left',2,'鮮やかな体が右から左へ舞う。'),
    mejina: move('磯潜り','dive','down',1,'足元の磯へ向かって潜る。'),
    hoshikagami: move('星の反転','sweep','right',3,'左へ大きく弧を描いて二度切り返す。'),
    aouo: move('底への突進','dive','down',2,'重い引きが二度、底に向かう。'),
    sougyo: move('水草への逃げ込み','anchor','up',2,'水草に糸を絡めようと粘る。二度浮かせよう。'),
    maanago: move('穴へのねじれ','coil','right',2,'体をくねらせ、左の穴から右へ逃げる。'),
    gonzui: move('群れ潜り','dive','down',1,'仲間を探して底へ急ぐ。'),
    itou: move('大河の疾走','sprint','left',2,'流れを裂いて右へ走り、左へ戻る。'),

    tenagaebi: move('後ろ跳び','sprint','right',1,'尾を曲げて左へぴょんと下がる。'),
    zarigani: move('はさみの踏ん張り','anchor','up',1,'はさみで底の物をつかむ。'),
    katsuo: move('黒潮走り','sprint','left',2,'右へ走り抜けてすぐに戻る。'),
    suma: move('斜め抜け','sweep','right',2,'斜め左へ逃げ、右へ回り込む。'),
    kihada: move('高速突破','sprint','left',3,'猛スピードで右へ走り、二度折り返す。'),
    binnaga: move('遠泳突破','sprint','right',2,'左へ長く走る。折り返す力も強い。'),
    aosame: move('蒼い大跳躍','leap','up',2,'海面を突き破る大ジャンプが二度来る。'),
    yoshikirizame: move('青い旋回','sweep','left',2,'右へ大きく回り、左へ抜ける。'),
    shiira: move('黄金の大跳躍','leap','up',3,'水面を滑るように三度大ジャンプ。'),
    oomejirozame: move('正面突破','rush','down',2,'真正面から二度突っ込んでくる。'),
    akame: move('赤眼の急襲','rush','down',1,'赤い目をこちらに向けて突っ込む。'),
    harisenbon: move('丸まり抵抗','anchor','up',1,'体を丸めて抵抗する。竿先で浮かせよう。'),
    kanehira: move('葉陰の反転','sweep','left',1,'水草のそばで右へ向きを変える。'),
    hasu: move('追い抜き','sprint','right',1,'小魚を追うように左へ走る。'),
    biwamasu: move('湖面返し','leap','up',2,'湖面で二度身をひるがえす。'),
    biwakoounamazu: move('大なまずの尾振り','sweep','left',3,'大きな尾で水をかき、右から二度切り返す。'),
    tobiuo: move('波越え','leap','up',1,'胸びれを広げて水面から飛び出す。'),
    tachiuo: move('銀刀潜り','dive','down',1,'光る体を縦にして一気に潜る。'),
    minokasago: move('ひれの壁','anchor','up',1,'ひれを広げて岩場で粘る。'),
    matsukasauo: move('岩棚隠れ','anchor','up',1,'岩棚の陰で身を固くする。'),

    itachizame: move('大口突進','rush','down',2,'口を開き、正面から二度迫る。'),
    onagazame: move('長尾なぎ払い','sweep','right',3,'長い尾を左、右、左と振り回す。'),
    nattereri: move('赤腹返し','sweep','right',2,'赤い腹を見せて左へ切り返し、すぐ右に返す。'),
    kawabatamoroko: move('金のひと筋','sprint','left',1,'群れから一匹、右の葦へすっと走る。'),
    hariyo: move('三本棘','anchor','up',1,'背の棘を立てて湧き口で粘る。'),
    hotokedojo: move('若草くぐり','dive','down',1,'ひげを伏せて水草の根元へ潜る。'),
    tsukibai: move('三日月巻き','coil','left',3,'竿先を右に引き込み、もう二度巻き返す。'),
    hanagoromo: move('花びら返し','sweep','right',2,'ひれを開き、左から水面を払う。'),
    inahomori: move('泥底のうねり','coil','right',2,'左に巻きつき、次は逆にほどける。'),
    nekozame: move('磯伏せ','anchor','up',1,'胸びれで磯を抱える。鼻先を浮かせよう。'),
    mitsukurizame: move('深海の早顎','rush','down',2,'長い鼻が浮く。二度続けて顎が飛び出す。'),
    torafuzame: move('海底の踏ん張り','anchor','up',2,'海底で粘る。頭を浮かせても油断しないで。'),
    shumokuzame: move('横振り旋回','sweep','left',2,'広い頭を右から左へ大きく振る。'),
    nishiondenzame: move('深海への帰還','dive','down',3,'ゆったり泳いでから三度深く潜る。'),
    hoojirozame: move('白い牙の急襲','rush','down',1,'正面から一気に距離を詰める。'),
    kurouzu: Object.freeze({name:'黒潮突進',motion:'rush',dir:'down',repeat:2,
      tip:'最初は二度潜る。鼻先が向く方へ羅針盤をフリック。目が金に光る瞬間を狙おう。黒潮大渦は黄なら２撃で止めて速巻き。失速したらAで残り５mまで寄せよう。深淵喰らいは５回中４回守って魚をフリック！'})
  };

  const fallback = move('横走り','sprint','left',1,'右への動きをいなそう。');
  const api = Object.freeze({get(id){return Object.hasOwn(moves,id) ? moves[id] : fallback;}});
  root.ShuRodSpecies = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
