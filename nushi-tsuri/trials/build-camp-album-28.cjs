'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function patchRest(source){
  function once(old,next){if(source.split(old).length!==2)throw Error('Timed rest source anchor changed');source=source.replace(old,next);}
  once("c.fillStyle='#172d36';c.fillRect(0,0,320,160);",`c.fillStyle='#172d36';c.fillRect(0,0,320,160);
      for(let i=0;i<28;i++){c.fillStyle=i%5===0?'#f5e6b2':'#8eacba';c.fillRect((i*79+17)%320,5+(i*23)%37,i%5===0?2:1,1);}`);
  once("const glow=.12+Math.sin(progress*Math.PI)*.08;c.fillStyle=`rgba(255,205,98,${glow})`;c.fillRect(226,97,51,48);c.fillStyle='#2d2928';c.fillRect(240,102,22,31);c.fillRect(244,97,14,5);c.fillStyle='#c7994a';c.fillRect(242,105,18,25);c.fillStyle='#ffe3a2';c.fillRect(246,109,10,17);c.fillStyle='#53432c';c.fillRect(240,132,22,4);",`const flicker=Math.floor(progress*24)%3,glow=.16+flicker*.035;
      c.fillStyle='rgba(246,165,74,'+glow+')';c.fillRect(220,100,64,40);c.fillRect(230,90,44,50);
      c.fillStyle='#7b7970';for(let i=0;i<7;i++)c.fillRect(235+i*6,135+((i+1)%2)*2,5,4);
      c.fillStyle='#644233';c.fillRect(240,130,25,4);c.fillRect(246,126,15,5);
      c.fillStyle='#bc502e';c.fillRect(241,117-flicker,23,13+flicker);c.fillRect(245,108+flicker,15,12);c.fillRect(251,100+flicker*2,5,14);
      c.fillStyle='#f7a945';c.fillRect(246,117,15,12);c.fillRect(249,109+flicker,9,13);
      c.fillStyle='#ffe7a3';c.fillRect(250,121,8,8);c.fillRect(253,115,3,9);
      c.fillStyle='#f8c66b';c.fillRect(246+flicker*4,98-flicker*4,2,2);`);
  once("const p=Math.min(1,(now-start)/duration);","const p=Math.min(1,(now-start)/(kind==='camp'?3200:duration));");
  return source;
}
function buildPreview(source,album,hex,b64){
  function once(old,next){if(source.split(old).length!==2)throw Error('Game source anchor changed: '+old.slice(0,100));source=source.replace(old,()=>next);}
  const oldBoot=source.match(/<script id="previousOfflinePage">[\s\S]*?<\/script>/);
  if(!oldBoot)throw Error('Missing previous offline boot');
  once(oldBoot[0],`<script>
(function(){
  if(location.protocol!=='http:'||location.hostname!=='127.0.0.1'||!location.port||location.pathname!=='/nushi-tsuri/camp-album-28-preview.html'||navigator.serviceWorker?.controller){
    document.write('<plaintext hidden>');throw Error('Isolated local trial only');
  }
  const prefix='inugoya:camp-album:28:integration:';
  const raw=()=>window.localStorage;
  window.ShuCampTrialStorage=Object.freeze({
    getItem:k=>raw().getItem(prefix+k),setItem:(k,v)=>raw().setItem(prefix+k,v),removeItem:k=>raw().removeItem(prefix+k)
  });
})();
</script>`);
  once('"workerURL":"./sw.js?v=252-146"','"workerURL":null');
  once('<link rel="manifest" href="manifest.json" />','');
  if(source.split('5b3d88ed9144bd283419e711711227810270cffebf5305ac13ddf5cb5d578a5f').length!==3)throw Error('Timed rest manifest changed');
  source=source.replaceAll('5b3d88ed9144bd283419e711711227810270cffebf5305ac13ddf5cb5d578a5f',hex);
  once('sha256-Wz2I7ZFEvSg0GecRcRIngQJwz/6/UwWsE931y11Xil8=', 'sha256-'+b64);
  once('<title>ぬし釣り犬小屋・星降る湖</title>',`<title>星降る湖｜28代目 接続試遊・本番セーブ非使用</title>
<script>${album}</script>
<style>
#fieldMenu{max-height:calc(100% - 52px);overflow:auto;overscroll-behavior:contain}
#campAlbum{background:linear-gradient(130deg,#172b40,#253143);color:#fff1ce}
#campAlbum.open{display:flex;flex-direction:column;gap:6px}
#campAlbum header,#campAlbum nav{display:flex;align-items:center;gap:8px;justify-content:space-between;flex:none}
#campAlbum h2{margin:0;font-size:clamp(16px,2.6vw,23px)}
#campAlbum button{min-height:44px;min-width:48px;padding:4px 12px}
#campAlbumPage{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:10px;align-items:center;overflow:auto}
#campAlbumPicture{width:100%;height:auto;max-height:100%;object-fit:contain;image-rendering:pixelated;border:2px solid #d6b679;border-radius:3px}
#campAlbumText{min-width:0;overflow-wrap:anywhere;font-size:clamp(12px,1.8vw,16px)}
#campAlbumText p{margin:4px 0}
</style>`);
  once('aria-label="ゲームのバージョン">v252-146</span>','aria-label="ゲームのバージョン">v252-146・試遊28</span>');
  once('<button id="lakeCampMenu"',`<button type="button" data-field-menu-target="campAlbum"><span class="field-menu-icon" aria-hidden="true">▤</span><span class="field-menu-label">思い出アルバム<small id="campAlbumCount">0ページ</small></span></button>
            <button id="lakeCampMenu"`);
  once('<div class="modal" id="timedRest"',`<div class="modal" id="campAlbum" role="dialog" aria-modal="true" aria-labelledby="campAlbumTitle">
          <header><h2 id="campAlbumTitle">思い出アルバム</h2><button type="button" id="campAlbumClose" data-close>戻る</button></header>
          <div id="campAlbumPage"><canvas id="campAlbumPicture" width="320" height="160" aria-hidden="true"></canvas><div id="campAlbumText" aria-live="polite"><b id="campAlbumEntryTitle"></b><p id="campAlbumEntryDate"></p><p id="campAlbumEntryStory"></p></div></div>
          <nav aria-label="アルバムのページ"><button type="button" id="campAlbumPrev">前のページ</button><span id="campAlbumPosition" aria-live="polite"></span><button type="button" id="campAlbumNext">次のページ</button></nav>
        </div>
        <div class="modal" id="timedRest"`);
  once('s.catchMemories = ShuCatchMemories.normalize(s.catchMemories,s,catchMemoryCatalog);','s.catchMemories = ShuCatchMemories.normalize(s.catchMemories,s,catchMemoryCatalog);\n      s.campMemories = ShuCampAlbum.normalize(s.campMemories);');
  once('let timedRestSession = null, timedRestPresentation = null;',`let timedRestSession = null, timedRestPresentation = null;
      let campAlbumIndex=0,campAlbumDog=null;
      function renderCampAlbum(){
        const rows=ShuCampAlbum.normalize(s.campMemories);
        campAlbumIndex=Math.max(0,Math.min(campAlbumIndex,rows.length-1));
        const row=rows[campAlbumIndex],canvas=$("#campAlbumPicture");
        $("#campAlbumEntryTitle").textContent=row?"湖畔の焚き火":"まだ白紙のアルバム";
        $("#campAlbumEntryDate").textContent=row?gameClockLabel(row.night*1440+19*60):"";
        $("#campAlbumEntryStory").textContent=row?row.spot+"で"+row.dogName+"と焚き火を眺めた。静かな水音と、炎の暖かさ。":"夜の湖畔で相棒とキャンプをすると、ここに思い出が残るよ。";
        $("#campAlbumPosition").textContent=rows.length?String(campAlbumIndex+1)+" / "+rows.length:"0 / 0";
        $("#campAlbumPrev").disabled=campAlbumIndex===0;$("#campAlbumNext").disabled=campAlbumIndex+1>=rows.length;
        if(row){
          if(!campAlbumDog){campAlbumDog=new Image();campAlbumDog.onload=()=>{if($("#campAlbum").classList.contains("open"))renderCampAlbum();};campAlbumDog.src="assets/dog-idles.png";}
          ShuTimedRest.paint(canvas,"camp",.4,{dog:campAlbumDog},row.dog);
        }else{const ctx=canvas.getContext("2d");ctx.fillStyle="#172d36";ctx.fillRect(0,0,320,160);ctx.fillStyle="#c1ac7d";ctx.fillRect(24,24,272,112);ctx.fillStyle="#e6d7ad";ctx.fillRect(30,30,260,100);}
      }
      function openCampAlbum(){releaseHeldInputs();campAlbumIndex=ShuCampAlbum.normalize(s.campMemories).length-1;open("campAlbum");renderCampAlbum();$("#campAlbumClose").focus({preventScroll:true});}`);
  once('session.committed=true; // Acquire the one-use action before changing game state.\n        advanceGameTime(s,to-from);',`session.committed=true; // Acquire the one-use action before changing game state.
        const campSpot=session.kind==="camp"?nearbyFishingSpot():null;
        advanceGameTime(s,to-from);
        const campMemory=ShuCampAlbum.record(s,{kind:session.kind,from,to,dogName:dogName(),spot:campSpot?.name||"湖畔"});
        if(campMemory)log("思い出アルバムに、湖畔の焚き火の1ページを残した。");`);
  once('$("#lakeCampMenu").hidden = !canCampAtLake();','$("#lakeCampMenu").hidden = !canCampAtLake();\n        $("#campAlbumCount").textContent=String(ShuCampAlbum.normalize(s.campMemories).length)+"ページ";');
  once('else if (target === "lakeCamp") openTimedRest("camp");','else if (target === "lakeCamp") openTimedRest("camp");\n        else if (target === "campAlbum") openCampAlbum();');
  once('$("#timedRestStart").onclick = beginTimedRest;',`$("#campAlbumPrev").onclick=()=>{campAlbumIndex--;renderCampAlbum();};
      $("#campAlbumNext").onclick=()=>{campAlbumIndex++;renderCampAlbum();};
      $("#timedRestStart").onclick = beginTimedRest;`);
  once('ShuPlayerOptions.create(()=>localStorage)','ShuPlayerOptions.create(()=>ShuCampTrialStorage)');
  once('localStorage.getItem(effectsKey)','ShuCampTrialStorage.getItem(effectsKey)');
  once('localStorage.setItem(effectsKey,','ShuCampTrialStorage.setItem(effectsKey,');
  once('const saveSlots = ShuSaveSlots.create(() => localStorage);','const saveSlots = ShuSaveSlots.create(() => ShuCampTrialStorage);');
  once('<script src="village-release-gate.js?',`<script>
  (function(){
    const store=ShuVillageSaveStore,adapter=ShuVillageSaveAdapter,storage=ShuCampTrialStorage;
    globalThis.ShuVillageSaveStore={...store,acquire:options=>store.acquire({...options,storage,locks:options.locks?{request:(name,...args)=>options.locks.request("camp-album-28:"+name,...args)}:options.locks})};
    globalThis.ShuVillageSaveAdapter={...adapter,create:(session,_storage,onFailure)=>adapter.create(session,()=>storage,onFailure)};
  })();
</script>
<script src="village-release-gate.js?`);
  return source;
}
function build(root){const rest=patchRest(fs.readFileSync(path.join(root,'timed-rest.js'),'utf8'));const digest=crypto.createHash('sha256').update(rest).digest();return {rest,html:buildPreview(fs.readFileSync(path.join(root,'index.html'),'utf8'),fs.readFileSync(path.join(__dirname,'camp-album-core.cjs'),'utf8'),digest.toString('hex'),digest.toString('base64'))};}
module.exports={build,buildPreview,patchRest};
