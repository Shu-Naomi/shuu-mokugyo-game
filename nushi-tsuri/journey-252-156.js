/* Adventure state for new journeys and opt-in visits on existing saves.
 * Never infer a new save from money, species or an empty catch history. */
(function(root, create) {
  const api = create();
  if (typeof module === "object") module.exports = api;
  else root.ShuJourney = api;
})(globalThis, function() {
  "use strict";
  const requests = {
    farmhouse: {name:"釣り宿の主人", goal:2, hint:"村の湖で魚を2匹釣る", pay:300,
      ask:"昔は夕飯の支度をすると、湖からぱしゃん、ぱしゃんと二度、音がしてね。今も魚が跳ねるか、二匹ぶん確かめてきてくれるかい。",
      thanks:"まだ跳ねるんだねえ。今夜は窓を開けて煮物を作ろう。おじいさんも、その音を聞きに来てたよ。"},
    "fish-market": {name:"港の魚屋", goal:1, hint:"15cm以上の魚を1匹釣る", pay:350,
      ask:"子どもらに魚の大きさを教えたいんだ。十五センチ以上のを釣ったら、手帳の記録を見せてくれ。魚はもう売ってあってもいいよ。",
      thanks:"この長さか！　よし、板に印をつけておくよ。次に子どもらが来たら、あんたの名前も教えてやる。"},
    "main-shrine": {name:"星占い神社の巫女", goal:1, hint:"村の川で魚を1匹釣る", pay:350,
      ask:"川の石の間に、魚は戻ってきたかしら。橋を下りた先の岸から、一匹釣れたら教えてね。",
      thanks:"よかった。夏祭りの灯籠を流すときは、その岸を空けておくわ。小さな魚の通り道だものね。"}
  };
  const rivals = {
    sam: {name:"サム",place:"サムの店",line:"初めて竿を握った日から、村の皆が君の釣りを見てきた。ここからは、わしも一人の釣り人じゃ。"},
    liao: {name:"リアオ",place:"星見渓流",areas:["stream"],line:"木の橋の下で、丸めがねの青年が水温を測っていた。「二度釣れたら偶然じゃない。君の記録も見せてくれないか」"},
    dancer: {name:"ダン",place:"田園の用水路",areas:["ruralCanals"],line:"水車の音に合わせて、青年の竿先が跳ねる。「同じ水でも速さが違うんだ。ほら、二匹で勝負しよう！」"},
    asual: {name:"アスアル",place:"沿岸か潮風島",areas:["coast","offshore"],line:"潮風の中、彼女の浮きがかすかに沈んだ。「まだよ。いちばん重い一匹が、群れの後ろにいるの」"}
  };
  const ids = Object.keys(rivals), keys = Object.keys(requests);
  const toInt = (v, max=Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) ? Math.min(max, Math.max(0,v)) : 0;
  const subset = (a, all) => all.filter(k => Array.isArray(a) && a.includes(k));
  function fresh(legacy=false) {
    return {version:1,legacy, lesson:legacy?"skip":"",funa:0,reported:false, requests:{},helped:[],
      wins:[],met:[],pass:legacy, auto:legacy, special:0, trial:null, bag:{}};
  }
  function normalize(raw, species, readTrial) {
    if (!raw || raw.version!==1) return null;
    const j=fresh(raw.legacy===true);
    if(["learn","skip"].includes(raw.lesson))j.lesson=raw.lesson;
    j.funa=toInt(raw.funa,3);
    j.reported=j.funa===3 && raw.reported===true;
    if(j.reported) {
      j.helped=subset(raw.helped,keys);
      for(const k of keys)if(Object.hasOwn(raw.requests||{},k))
        j.requests[k]=toInt(raw.requests[k],requests[k].goal);
    }
    if(j.helped.length===keys.length){
      j.wins=subset(raw.wins,ids);
      j.pass=j.legacy || (j.wins.includes("sam") && raw.pass===true);
      if(j.pass)j.met=subset(raw.met,ids.slice(1));
      j.special=toInt(raw.special);
      const trial=readTrial(raw.trial);
      if(trial && unlocked(j,trial.id)) j.trial=trial;
    }
    j.auto=j.legacy || (j.pass && raw.auto===true);
    for(const id of species){
      const row=raw.bag?.[id];
      if(toInt(row?.count) && toInt(row.total))j.bag[id]={count:row.count,total:row.total};
    }
    return j;
  }
  function unlocked(j,id){
    return j?.reported && j.helped.length===keys.length &&
      (id==="sam" || (j.pass && j.wins.includes("sam") && j.met.includes(id)));
  }
  function automatic(j){return !j || j.auto;}
  function sum(j){
    const rows=Object.values(j?.bag||{});
    return rows.reduce((a,b)=>({count:a.count+b.count,total:a.total+b.total}),{count:0,total:0});
  }
  function catchFish(j, id, cm100, region, water, price, held) {
    if(!j)return "";
    const lines=[];
    if(id==="funa" && j.funa<3)lines.push(++j.funa===3?"フナ3匹！ サムに報告しよう":"フナ "+j.funa+"/3");
    const objectives={farmhouse:region==="village" && water==="lake",
      "fish-market":cm100>=1500,"main-shrine":region==="village" && water==="river"};
    for(const [k,spec] of Object.entries(requests)){
      if(!objectives[k] || !(j.requests[k]<spec.goal) || j.helped.includes(k))continue;
      if(++j.requests[k]===spec.goal)lines.push(spec.name+"に報告しよう");
    }
    if(!held && !automatic(j)){
      const row=j.bag[id] ||= {count:0,total:0};
      row.count++;row.total+=price;
    }
    return lines.join(" ／ ");
  }
  function summary(j) {
    if(!j)return "サムの店で新しい旅を始める";
    if(!j.lesson)return "サムの初回講習";
    if(j.trial)return rivals[j.trial.id].name+"と腕試し中";
    if(!j.reported)return j.funa<3?"フナを釣ろう　"+j.funa+"/3":"サムにフナ3匹を報告";
    if(j.helped.length<keys.length)return "村人のお願い　"+j.helped.length+"/3";
    if(!j.wins.includes("sam"))return "サムと腕試し";
    if(!j.pass)return "サムの店で通行証を買う";
    if(j.wins.length===ids.length)return "星降るヌシへ";
    return "旅先で出会う釣り人　"+j.wins.length+"/4";
  }
  return {requests,rivals,ids,keys,fresh,normalize,unlocked,automatic,sum,catchFish,summary,
    offerAuto:j=>!!j && j.pass && j.wins.length>=2 && !j.auto,
    ready:(j,k)=>!!j && j.requests[k]===requests[k].goal && !j.helped.includes(k),
    metHere:(j,visited,id)=>!!j && j.pass && j.wins.includes("sam") && rivals[id].areas?.some(k=>visited[k])};
});
