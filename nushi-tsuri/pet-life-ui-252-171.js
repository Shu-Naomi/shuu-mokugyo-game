/* The pet shop and carrying tanks reuse the game's original fish/dog art. */
(function(root){
  "use strict";
  const knownSex=f=>f?.sex==="male"||f?.sex==="female";
  const knownGeneration=f=>f?.generation!==null&&f?.generation!==undefined&&/^(0|[1-9]\d*)$/.test(String(f.generation))&&Number(f.generation)<=20;
  const generationNumber = (fish, missing) => missing?.generation || !knownGeneration(fish) ? null : Number(fish.generation) + 1;
  function identityLabels(f,missing={}){
    const sex=missing.sex||!knownSex(f)?"性別不明":f.sex==="male"?"♂":"♀";
    const number=generationNumber(f,missing);
    const generation=number===null?"世代不明":number===1?"初代":`${number}代目`;
    return {sex,sexText:sex==="♂"?"♂ オス":sex==="♀"?"♀ メス":sex,generation};
  }
  // The existing core fills gaps in old records. Remember only their display
  // provenance, outside the game save, so reopening never invents a family tree.
  function legacyIdentities(ctx){
    const missing=new Map(),raw=new Map((Array.isArray(ctx.initialFish)?ctx.initialFish:[]).filter(f=>f&&typeof f.uid==="string").map(f=>[f.uid,f]));
    const key=ctx.identityStorageKey?`nushi-pet-identity-display-v1:${ctx.identityStorageKey}`:null;
    const witness=f=>JSON.stringify([f.uid,f.species,f.bornSize,f.acquiredDay,f.sex,f.generation]);
    let previous=[];
    try{const data=key&&JSON.parse(root.localStorage.getItem(key));if(data?.version===1&&Array.isArray(data.rows))previous=data.rows.slice(0,46+root.ShuPetLife.SHARK_CAPACITY+ctx.catalog.length*root.ShuPetLife.BOARDING_CAPACITY);}catch{}
    const rows=[];
    for(const f of root.ShuPetLife.allFish(ctx.state)){
      const original=raw.get(f.uid),prior=previous.find(row=>row&&row.witness===witness(f));
      const flags={sex:!!(original&&!knownSex(original)||prior?.sex===true),generation:!!(original&&!knownGeneration(original)||prior?.generation===true)};
      if(flags.sex||flags.generation){missing.set(f.uid,flags);rows.push({witness:witness(f),...flags});}
    }
    try{if(key)root.localStorage.setItem(key,JSON.stringify({version:1,rows}));}catch{}
    return missing;
  }
  function create(ctx){
    const P=root.ShuPetLife,s=ctx.state,esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
    const M=root.ShuAquariumMutations,N=root.ShuPetNotebook,missingIdentities=legacyIdentities(ctx),identity=f=>identityLabels(f,missingIdentities.get(f.uid));
    let noteFilter="all";
    const notebookPageSize=4;
    function notebookRows(){
      return s.petNotebook.species.filter(row=>noteFilter==="all"||spec(row.id)?.waterLabel===(noteFilter==="fresh"?"淡水":"海水"));
    }
    function notebookPage(rows){
      return Math.max(0,Math.floor(rows.findIndex(row=>row.id===noteSpecies)/notebookPageSize));
    }
    let noteSpecies=null,noteUid=null,noteReturn=null,noteFocus=null,announcingNotebook=false,naming=null,composingNickname=false;
    const mutationTag=f=>{const form=M.mutationForm(f);return form?`<span class="pet-mutation-label" data-pet-mutation="${form.kind}">${form.label}</span>`:'';};
    let announcing=false,discoveryMessage="";
    const modal=document.createElement("section");
    modal.id="petLifeModal";modal.className="modal pet-life-modal";modal.setAttribute("role","dialog");
    modal.setAttribute("aria-modal","true");modal.setAttribute("aria-labelledby","petLifeTitle");ctx.parent.append(modal);
    let mode="aquarium",tab="fish",kind="bond",course="beginner",participant=s.dog,message="",zoom=false,focus=false,frame=0,lastPaint=0,started=0,feeding=null,lastPoses={},elapsed=0,rehomeId=null,buybackId=null,buybackTank=null,contestCue=null,panel=null,panelReturn="records",moveTank=null,toastTimer=0,restoreFocus=false;
    let waterFilter="all",boardingView="deposit",boardingSpecies="all",boardingUid=null,boardingTank=null,boardingBusy=false,boardingPage=0,boardingHelp=false,boardingLastPageSize=0;
    // These controls belong to the observer. Never write a camera setting
    // or a paused pose to the saved resident or to the game's clock.
    let closeView=false,halfSpeed=false,held=false;
    const allFish=()=>P.allFish(s),isBoarded=f=>(s.petLife.boarded||[]).some(a=>a.uid===f.uid);
    const boardingBadge=f=>isBoarded(f)?'<span class="pet-boarding-badge">お預かり中</span>':"";
    const spec=id=>ctx.catalog.find(f=>f.id===id);
    const live=()=>modal.classList.contains("open");
    const fishName=f=>`${P.nickname(f)?`${P.nickname(f)}（${P.displayName(f,ctx.catalog)}）`:P.displayName(f,ctx.catalog)} #${f.uid.slice(4)}`;
    const nameButton=f=>`<button type="button" data-pet-name="${f.uid}">${P.nickname(f)?"愛称を変更":"愛称を付ける"}</button>`;
    const btn=(action,label,disabled=false)=>`<button data-pet-action="${action}" ${disabled?"disabled":""}>${label}</button>`;
    const icon=name=>`<svg class="pet-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${({tank:'<path d="M3 5h18v15H3zM6 9h12M6 15h4m4 2h4"/>',heart:'<path d="m12 20-9-9V6h6l3 3 3-3h6v5z"/>',water:'<path d="m12 3-7 10v5l4 3h6l4-3v-5zM8 16v2h3"/>',feed:'<path d="M5 8h14v13H5zM8 3h8v5M8 12h8m-8 4h3"/>',record:'<path d="M5 3h14v18H5zM9 7h6m-6 5h6m-6 5h4"/>',help:'<path d="M8 7V4h8v7l-4 3v2m0 4v1"/>',expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',fish:'<path d="m4 12 5-6h8l4 6-4 6H9zM4 12l-3-4v8zM16 10v2"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',shop:'<path d="M3 9V5h18v4M5 9v12h14V9M9 21v-7h6v7M2 9h20"/>'})[name]||''}</svg>`;

    const journalIcons={tank:"aquarium",heart:"fishCare",water:"waterChange",feed:"feed",record:"record",help:"unknown",
      expand:"zoom",fish:"fish",left:"previous",right:"next",shop:"shop",manage:"manage",breed:"breeding"};
    const careIcon=art=>root.ShuJournalIcons?.category(journalIcons[art]) || icon(art);
    const control=(action,label,art,disabled=false,extra="")=>`<button data-pet-action="${action}" aria-label="${esc(label)}" ${disabled?"disabled":""} ${extra}>${careIcon(art)}<span>${label}</span></button>`;
    const gauge=(label,value,art)=>`<div class="pet-gauge ${value<40?'is-low':value<70?'is-fair':''}"><span>${careIcon(art)}${label}</span><span class="pet-gauge-track" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"><i style="width:${value}%"></i></span><b>${value}%</b></div>`;
    const sizeLabel=f=>P.lifeStage(f,ctx.catalog)==="fry"?(f.origin==="bred"?"稚魚（繁殖限定）":"稚魚"):ctx.sizeLabel(f.species,f.length,f);
    const appearance=f=>root.ShuAquariumLife.appearance(f,ctx.catalog);
    const thumbnail=(f,large=false)=>`<span class="pet-specimen-window ${large?"is-large":""}" role="img" aria-label="${esc(fishName(f))}、${P.cm(f.length)}cm、${esc(sizeLabel(f))}"><span class="pet-specimen-body" data-pet-specimen="${f.uid}"></span></span>`;
    function asualComment(f){
      if(P.lifeStage(f,ctx.catalog)==="fry"&&f.origin!=="bred")return "まだ小さな子ね。まずは元気に育ってくれるのを、一緒に見守りましょう。";
      if(P.lifeStage(f,ctx.catalog)==="fry")return "生まれたばかりの小さな命ね。まずは元気に育ってくれるのを、一緒に見守りましょう。";
      if(f.health<60)return "今日は少し疲れているみたい。きれいな水とごはんで、元気を取り戻してからにしましょう。";
      if(P.lifeStage(f,ctx.catalog)==="juvenile")return "まだ育ち盛りね。ごはんと水を大切にして、この子の成長を楽しんでね。";
      if(f.generation>0&&!missingIdentities.get(f.uid)?.generation)return `水槽で生まれた${identity(f).generation}の子ね。家族から受け継いだ成長を、しっかり見届けたのね。`;
      if(f.stars>=3)return "長く丁寧に育てたのが伝わってくるわ。ここまで育った姿は、あなたとの時間の証ね。";
      if(f.careDays<3)return "迎えたばかりね。あと少し、この子と一緒に暮らしてから相談しましょう。";
      return "元気に育ったわね。体の大きさも確かめて、この子に合ったお値段をつけるわ。";
    }
    function pause(){cancelAnimationFrame(frame);frame=0;}
    function stop({preserveBoarding=false}={}){pause();feeding=null;rehomeId=null;buybackId=null;if(!preserveBoarding){boardingUid=null;boardingTank=null;}clearTimeout(toastTimer);toastTimer=0;ctx.stopFeedSound?.();}
    function changed(){return ctx.changed();}
    function announceDiscovery(){
      if(announcing||!live()||mode!=="aquarium")return;
      announcing=true;const notices=M.acknowledge(s,changed);announcing=false;
      if(notices.length){message=`${notices.map(d=>M.form(d.species,d.kind).title).join('と')}を発見！ 希少色の記録に残したよ。`;discoveryMessage=message;render();}
    }
    function discoveryRecords(){
      const found=s.petLife.mutationDiscoveries?.filter(d=>M.form(d.species,d.kind))||[];
      return found.length?`<section class="pet-discoveries" aria-label="希少色の発見記録"><h4>希少色の発見記録</h4>${found.map(d=>`<p>${M.form(d.species,d.kind).title} <small>初発見：${d.firstDay+1}日目 · #${esc(d.firstUid.slice(4))}</small></p>`).join('')}</section>`:'';
    }
    function open(view="aquarium"){
      if(!ctx.canOpen())return false;
      // Re-enter an active contest even when restoring an older save.
      if(view==="shop"&&!s.petLife.contest&&ctx.shopReady?.()===false)return false;
      if(view==="notebook"&&!N.owned(s))return false;
      naming=null;composingNickname=false;
      noteReturn=null;
      ctx.close();mode=view;zoom=false;focus=false;message="";tab="fish";buybackId=null;buybackTank=null;rehomeId=null;panel=null;moveTank=null;boardingUid=null;boardingTank=null;boardingView="deposit";boardingSpecies="all";boardingPage=0;boardingHelp=false;
      if(s.petLife.contest){mode="shop";tab="contests";kind=s.petLife.contest.kind;course=s.petLife.contest.course;participant=s.petLife.contest.participant;}
      if(view==="shop")message="アスアル「育てる時間も、立派な楽しみよ。クラウドと一緒に待っていたわ」";
      P.sync(s,ctx.catalog,ctx.day());render();ctx.open(modal.id);start();announceDiscovery();announceNotebook();
      if(mode==="notebook")modal.querySelector('[data-notebook-species][aria-pressed="true"]')?.focus({preventScroll:true});return true;
    }
    function announceNotebook(){
      if(announcingNotebook||!live()||mode!=="shop")return;
      announcingNotebook=true;const received=N.acknowledge(s,changed);announcingNotebook=false;
      if(received){message='アスアル「育成ノートをどうぞ。ここから一緒に、この子たちの成長を綴っていきましょう」';render();}
    }
    function notebook(){
      const rows=notebookRows();
      if(!rows.some(row=>row.id===noteSpecies)){
        const selectedSpecies=P.selected(s)?.species;
        noteSpecies=rows.find(row=>row.id===selectedSpecies)?.id || rows[0]?.id || null;
      }
      const notePage=notebookPage(rows);
      const pageCount=Math.max(1,Math.ceil(rows.length/notebookPageSize));
      const shown=rows.slice(notePage*notebookPageSize,(notePage+1)*notebookPageSize);
      const filters=[["all","すべて","fish"],["fresh","淡水","freshwater"],["sea","海水","saltwater"]].map(([id,label,art])=>
        `<button data-aq-note-filter="${id}" aria-pressed="${noteFilter===id}">${root.ShuJournalIcons?.category(art)||""}${label}</button>`).join("");
      const pager=pageCount>1?`<div class="aq-note-pages"><button data-aq-note-page="-1" ${notePage===0?"disabled":""}>前へ</button><span>${notePage+1}/${pageCount}頁</span><button data-aq-note-page="1" ${notePage===pageCount-1?"disabled":""}>次へ</button></div>`:"";
      const row=rows.find(row=>row.id===noteSpecies),species=spec(noteSpecies),group=allFish().filter(f=>f.species===noteSpecies);
      if(!group.some(f=>f.uid===noteUid))noteUid=group[0]?.uid||null;
      const f=group.find(f=>f.uid===noteUid);
      const found=(s.petLife.mutationDiscoveries||[]).filter(d=>d.species===noteSpecies&&M.form(d.species,d.kind));
      return `<div class="pet-notebook-view"><div class="pet-notebook-toolbar"><nav class="aq-note-filters" aria-label="育成ノートの水域">${filters}</nav><div class="pet-notebook-tools">${f?nameButton(f):''}${noteReturn?btn('notebook-back',noteReturn==='shop'?'お店へ戻る':'水槽へ戻る'):''}</div></div><div class="pet-notebook-layout"><div class="aq-note-index"><nav class="pet-notebook-species" aria-label="育成ノートの魚種">${shown.map(r=>{const fish=spec(r.id);return `<button data-notebook-species="${esc(r.id)}" aria-pressed="${r.id===noteSpecies}"><span class="aq-note-art" data-pet-preview="${esc(r.id)}" aria-hidden="true"></span><b>${esc(fish.name)}</b><small>${esc(fish.waterLabel)} · 水槽 ${s.petLife.fish.filter(f=>f.species===r.id).length}匹 · お預かり ${(s.petLife.boarded||[]).filter(f=>f.species===r.id).length}匹</small></button>`;}).join('')||'<p>この分類には育成の記録がまだないよ。</p>'}</nav>${pager}</div><article class="pet-notebook-page" aria-label="育成の記録">${species?`<header><h3>${esc(species.name)}</h3><p>${esc(species.waterLabel)} · 記録開始 ${row.firstRecordedDay+1}日目</p></header><div class="pet-notebook-roster" role="group" aria-label="水槽とお預かり中の個体">${group.map(a=>`<button data-notebook-fish="${a.uid}" aria-pressed="${a.uid===noteUid}" aria-label="${esc(fishName(a))}、${esc(identity(a).generation)}、${M.label(a)}${isBoarded(a)?"、お預かり中":""}"><span data-pet-card-art="${a.uid}"></span>${P.nickname(a)?`<span class="pet-notebook-name">${esc(P.nickname(a))}</span>`:""}<b>#${a.uid.slice(4)} ${mutationTag(a)}</b>${boardingBadge(a)}</button>`).join('')}</div>${f?`<section class="pet-notebook-specimen"><div class="pet-notebook-portrait" data-pet-card-art="${f.uid}"></div><div><h4>${esc(fishName(f))}</h4>${boardingBadge(f)}${isBoarded(f)?'<p>成長・空腹・繁殖はお休み中</p>':""}<strong>${P.cm(f.length)}cm</strong><p>${identity(f).sexText} · ${identity(f).generation}</p><small>${esc(appearance(f).label)} · ${esc(sizeLabel(f))}</small></div></section><div class="pet-notebook-stats"><span>迎えた体長 <b>${P.cm(f.bornSize)}cm</b></span><span>成長 <b>＋${P.cm(f.length-f.bornSize)}cm</b></span><span>元気 <b>${f.health}%</b></span><span>水質 <b>${f.water}%</b></span><span>レベル <b>Lv.${f.level}</b></span><span>経験値 <b>${f.xp}/${f.level>=20?'MAX':P.xpForLevel(f.level+1)}</b></span><span>お世話 <b>${f.careDays}日</b></span><span>色の記録 <b>${M.label(f)}</b></span></div>`:'<p class="pet-notebook-empty">いま、この魚種の子は水槽にもお預かりにもいないよ。魚種のページは、この一冊に残っているよ。</p>'}${(s.petLife.eggs||[]).some(e=>e.species===noteSpecies)?`<p>孵化を待つ卵：${s.petLife.eggs.filter(e=>e.species===noteSpecies).length}組</p>`:''}${found.length?`<section class="pet-discoveries"><h4>希少色の発見記録</h4>${found.map(d=>`<p>${M.form(d.species,d.kind).title}<small>初発見 ${d.firstDay+1}日目 · #${esc(d.firstUid.slice(4))}</small></p>`).join('')}</section>`:''}`:'<p class="pet-notebook-empty">水槽の魚たちを、このノートに綴っていこう。</p>'}</article></div></div>`;
    }
    function returnFromNotebook(){
      if(!noteReturn){stop();ctx.close();return;}
      mode=noteReturn;noteReturn=null;message="";render();modal.querySelector('[data-pet-action="notebook"]')?.focus({preventScroll:true});
    }
    function nameEditor(){
      const f=allFish().find(a=>a.uid===naming.uid);
      return `<div class="pet-name-layer"><form id="petNameForm" class="pet-name-dialog" role="dialog" aria-modal="true" aria-labelledby="petNameTitle"><h3 id="petNameTitle">この子の愛称</h3><p>${f?`${esc(P.displayName(f,ctx.catalog))} #${f.uid.slice(4)} · ${identity(f).sexText} · ${identity(f).generation}`:"この魚は見つからないよ。"}</p><label for="petNickname">愛称（1〜12文字）<input id="petNickname" type="text" maxlength="512" value="${esc(naming.value)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-describedby="petNameHelp petNameError" /></label><p id="petNameHelp">いつでも変更できるよ。空欄で保存すると魚種名の表示に戻るよ。</p><p id="petNameError" role="alert" ${naming.error?"":"hidden"}>${esc(naming.error)}</p><div class="pet-name-actions"><button type="submit" data-pet-action="nickname-save">保存する</button><button type="button" data-pet-action="nickname-cancel">やめる</button></div></form></div>`;
    }
    function finishName(messageText=""){
      const uid=naming?.uid;naming=null;composingNickname=false;message=messageText;render();
      modal.querySelector(`[data-pet-name="${uid}"]`)?.focus({preventScroll:true});
    }
    function saveName(){
      if(!naming||composingNickname)return false;
      naming.value=modal.querySelector('#petNickname')?.value??naming.value;
      const uid=naming.uid,result=P.renameFish(s,uid,naming.value);
      if(!result.ok){naming.error=result.message;render();return false;}
      if(!result.changed){finishName("愛称はそのままだよ。");return true;}
      let stored=false;try{stored=changed()===true;}catch{}
      if(!stored){
        const f=allFish().find(a=>a.uid===uid);if(f){if(result.previous===undefined)delete f.nickname;else f.nickname=result.previous;}
        naming.error="保存できなかったよ。元の愛称を保っているので、もう一度保存してね。";render();return false;
      }
      finishName(result.nickname?`愛称を「${result.nickname}」にしたよ。`:"愛称を外して、魚種名の表示に戻したよ。");return true;
    }
    function header(){
      if(mode==="aquarium" || mode==="notebook"){
        const title=mode==="aquarium"?"持ち歩き飼育水槽":"育成ノート";
        return `<header class="pet-heading aq-journal-heading"><div>${root.ShuJournalIcons?.category(mode==="aquarium"?"aquarium":"record")||""}<h2 id="petLifeTitle">${title}</h2></div>
          <span class="aq-clock">${esc(ctx.clockLabel?.() || ((ctx.day()+1)+"日目"))}</span>
          ${mode==="aquarium" && N.owned(s)?btn("notebook","育成ノート"):""}${btn("close","閉じる")}${mode==="aquarium"?tankToolbar():""}</header>`;
      }
      return `<header class="pet-heading"><div><small>ASUAL'S PET HOUSE</small><h2 id="petLifeTitle">アスアルのペットショップ</h2></div>${N.owned(s)?btn("notebook","育成ノート"):N.canReceive(s,ctx.catalog)?btn("notebook-receive","育成ノートを受け取る"):""}<span class="pet-money">${s.money.toLocaleString("ja-JP")}円</span>${btn("close","閉じる")}</header>`;
    }
    function sharkItemArt(key){
      const motifs={
        tank:'<path fill="#173d50" d="M2 4h24v16H2z"/><path fill="#d2edf0" d="M4 6h20v11H4z"/><path fill="#59a9b7" d="M4 8h20v9H4z"/><path fill="#397c92" d="M4 13h20v4H4z"/><path fill="#ead7a3" d="M4 16h20v1H4z"/><path fill="#244456" d="m6 9 4 2h2l2-4 1 3h4l3 2-4 2h-8l-4 2 1-4z"/><path fill="#f3f6dc" d="M18 11h1v1h-1z"/>',
        food:'<path fill="#254455" d="M4 3h21v15h-2v2H6v-2H4z"/><path fill="#ceded8" d="M6 5h17v11h-2v2H8v-2H6z"/><path fill="#398494" d="M6 5h17v3H6z"/><path fill="#983f42" d="m7 13 4-4h7l-5 6H7zm10-1 3-3h2v4l-4 4h-4z"/><path fill="#f6a387" d="M10 12h3l3-3h-3zm7 2 4-4v2l-4 4z"/>',
        toy:'<path fill="#293c56" d="M1 6h2l5 4h3l3-7h2l2 6h4l5 3v2l-6 3h-5l-2 3h-2l-1-3H8l-5 2H1l3-6z"/><path fill="#699cba" d="m4 9 4 3h4l3-6 1 5h6l3 2-5 2h-5l-2 3-1-3H8l-4 2 2-4z"/><path fill="#d6e8e4" d="M9 14h12l-2 2H9z"/><path fill="#264053" d="M21 11h2v2h-2z"/><path fill="#feb883" d="M13 12h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1z"/>'
      };
      return `<svg class="pixel-item-icon" width="28" height="22" viewBox="0 0 28 22" shape-rendering="crispEdges" aria-hidden="true">${motifs[key]}</svg>`;
    }
    function sharkSupplyShelf(){
      const p=s.petLife,tankName=P.tankLabel(P.SHARK_TANK);
      const tankEffect=`サメだけが暮らせる海水槽。通常水槽と別枠で、卵を含めて${P.SHARK_CAPACITY}匹まで。購入後は「魚の生体」から釣った種類を迎えよう。`;
      const tankButton=`<button data-pet-action="shark-tank" data-pet-treat-stock="${p.sharkTank?"購入済み":"未購入"}" data-pet-treat-effect="${tankEffect}" ${p.sharkTank||s.money<P.SHARK_TANK_PRICE?"disabled":""}>${sharkItemArt("tank")}${tankName} · ${P.SHARK_TANK_PRICE.toLocaleString("ja-JP")}円</button>`;
      const products=Object.entries(P.SHARK_SUPPLIES).map(([key,item])=>{
        const food=key==="food",unit=food?"食":"個",count=p.sharkSupplies[key];
        const effect=food?"サメ専用水槽の「サメ餌」で、まだ食べていない子に一匹1食ずつあげよう。":"一匹を選び「おやつ・トイ」で使うサメ型のおもちゃ。一匹一日1個で元気＋6、経験値＋8。";
        return `<button data-pet-buy-shark="${key}" data-pet-treat-stock="${count}${unit}所持" data-pet-treat-effect="${effect}" ${s.money<item.price||count+item.amount>99999?"disabled":""}>${sharkItemArt(key)}${item.name} ${item.amount}${unit} · ${item.price}円</button>`;
      });
      return `<h3>サメの飼育用品</h3><p>${tankEffect}</p>${tankButton}${products.join("")}`;
    }
    function raceTreatShelf(){
      const stock=s.petLife.raceTreats;
      const products=Object.entries(P.RACE_TREATS).map(([type,treat])=>{
        const disabled=s.money<P.RACE_TREAT_PRICE||stock[type]+P.RACE_TREAT_PACK>P.RACE_TREAT_MAX;
        return `<button data-pet-buy-treat="${type}" data-pet-treat-stock="${stock[type]}粒所持" data-pet-treat-effect="${treat.effect}。" ${disabled?"disabled":""}>${treat.name} ${P.RACE_TREAT_PACK}粒 · ${P.RACE_TREAT_PRICE}円</button>`;
      });
      return `<h3>レースの育成おやつ</h3><p>飼育水槽で一匹を選ぶと、一日に1粒あげられるよ。飛び出し粒は序盤、ねばり粒は終盤のスパート向き。手持ちは飛び出し粒${stock.launch}粒、ねばり粒${stock.finish}粒。</p>${products.join("")}`;
    }
    function shop(){
      const p=s.petLife,known=ctx.catalog.filter(f=>f.id!=="nushi"&&!f.legendary&&s.caught?.[f.id]>0),locked=ctx.catalog.filter(f=>f.id!=="nushi"&&!f.legendary).length-known.length;
      const stock=known.filter(f=>waterFilter==="all"||f.waterLabel===(waterFilter==="fresh"?"淡水":"海水"));
      if(p.selectedTank===P.SHARK_TANK)stock.sort((a,b)=>Number(P.isShark(b.id))-Number(P.isShark(a.id)));
      const nextPrice=P.TANK_PRICES[p.unlockedTanks];
      if(tab==="boarding")return boarding();
      return `<div class="pet-shop-host"><canvas width="96" height="128" data-rival-art="asual" role="img" aria-label="店主アスアル"></canvas><div><b>水車の家のペットショップ</b><p>魚との出会い、お世話用品、ワンコと魚のコンテスト。</p><small>飼育魚 ${p.fish.length}/${P.totalCapacity(s)}匹 ・ 通常水槽 ${p.unlockedTanks}/6槽 ・ 魚のエサ ${p.food}食</small></div><canvas width="128" height="96" data-rival-art="cloud" role="img" aria-label="クラウド"></canvas></div>
        <nav class="pet-tabs" aria-label="ペットショップの売り場">${[["fish","魚の生体"],["supplies","お世話用品・水槽"],["legends","ぬしの飼育"],["boarding","魚のお預かり"],["buyback","魚の買い取り"],["contests","コンテスト受付"]].map(([id,label])=>`<button data-pet-tab="${id}" aria-pressed="${tab===id}">${label}</button>`).join("")}${btn("aquarium","飼育水槽を見る")}</nav>
        ${tab==="fish"?`<p class="pet-note">自分で釣って図鑑に登録した魚種から迎えられるよ。未登録 ${locked}種。通常水槽には同じ水の魚を5匹まで。サメは「お世話用品・水槽」で専用水槽を買って迎えよう。</p><nav class="pet-water-filters" aria-label="生体販売の水の種類">${[["all","すべて"],["fresh","淡水"],["sea","海水"]].map(([id,label])=>`<button data-pet-water="${id}" aria-pressed="${waterFilter===id}">${label}<small>${id==="all"?known.length:known.filter(f=>f.waterLabel===(id==="fresh"?"淡水":"海水")).length}種</small></button>`).join("")}</nav>${tankPicker("迎える水槽")}<div class="pet-stock pet-fish-sales" data-pet-water-filter="${waterFilter}">${stock.length?stock.map(f=>`<article><div class="pet-fish-thumb" data-pet-preview="${f.id}" role="img" aria-label="${f.name}"></div><div><b>${f.name}</b><small>${P.cm(P.purchaseSize(f))}cm ・ ${f.waterLabel}${f.id==="buri"?" · モジャコから育てる":""}</small><p class="pet-stock-reason">${purchaseReason(f)}</p><button data-pet-buy="${f.id}" ${!P.canHouse(s,f.id,ctx.catalog,p.selectedTank)||s.money<f.price?"disabled":""}>迎える · ${f.price.toLocaleString("ja-JP")}円</button>${wildCatchButtons(f)}</div></article>`).join(""):`<p class="pet-note">${waterFilter==="all"?"魚を一匹釣ると、その魚種の販売が始まるよ。":`まだ迎えられる${waterFilter==="fresh"?"淡水":"海水"}魚はいないよ。自分で釣って図鑑に登録しよう。`}</p>`}</div>`:
          tab==="supplies"?`<div class="pet-supplies"><h3>魚のエサ</h3><p>通常水槽とぬし水槽で使うエサ。1匹に一日1食。</p>${btn("food-1","10食 · 100円",s.money<100)}${btn("food-10","100食 · 1,000円",s.money<1000)}<h3>飼育水槽</h3><p>最初の水槽と10食は用意してあるよ。新しい水槽を買うと、同じ水の魚をさらに5匹迎えられる。</p>${nextPrice?btn("tank",`水槽${p.unlockedTanks+1}を購入 · ${nextPrice.toLocaleString("ja-JP")}円`,s.money<nextPrice):'<p>水槽は6槽そろっているよ。</p>'}<p>水換えは飼育水槽から無料でできるよ。</p>${sharkSupplyShelf()}${raceTreatShelf()}</div>`:
          tab==="legends"?legends():tab==="boarding"?boarding():tab==="buyback"?buyback():contest()}`;
    }
    function wildCatchButtons(f){
      const records=s.fishCatchRecords?.[f.id]?.wildCatches||[];
      return records.filter(row=>!row.claimed).map(row=>{
        const title=M.form(f.id,row.kind)?.title;
        if(!title)return '';
        const disabled=!P.canHouse(s,f.id,ctx.catalog,s.petLife.selectedTank)||s.money<f.price;
        return `<button data-pet-wild="${row.ordinal}" data-wild-species="${f.id}" ${disabled?"disabled":""}>釣った${title} · ${P.cm(row.hundredths)}cm を迎える · ${f.price.toLocaleString("ja-JP")}円</button>`;
      }).join('');
    }
    function purchaseReason(f){
      const tank=s.petLife.selectedTank,water=tankWater(tank);
      if(P.isShark(f.id)&&tank!==P.SHARK_TANK)return s.petLife.sharkTank?"迎える水槽に「サメ専用水槽」を選んでね。":"「お世話用品・水槽」でサメ専用水槽を購入してね。";
      if(!P.isShark(f.id)&&tank===P.SHARK_TANK)return "ここはサメ専用水槽だよ。通常水槽を選んでね。";
      if(P.LEGEND_TANKS.some(t=>t.id===tank))return "ぬし専用の水槽だよ。通常水槽を選んでね。";
      if(P.residents(s,tank).length+P.eggsIn(s,tank).length>=P.tankCapacity(tank))return "水槽が満員だよ。空きのある水槽を選んでね。";
      if(water!=="空き"&&water!==f.waterLabel)return `この水槽は${water}。${f.waterLabel}の水槽を選んでね。`;
      if(s.money<f.price)return "お金が足りないよ。";
      return "選んだ水槽へ迎えられるよ。";
    }
    function legends(){
      const p=s.petLife,known=ctx.catalog.filter(f=>P.isLegend(f)&&s.caught?.[f.id]>0);
      return `<p class="pet-note">ぬしを釣ると、同じ水の専用総合水槽が無料で使えるようになるよ。淡水・海水それぞれ8匹まで。釣ったぬしを魚種ごとに一匹、記録した最大体長で迎えられるよ。</p><blockquote class="pet-asual-comment">アスアル「大きな子にも、安心して暮らせる場所を。淡水と海水は分けて、大切に育てましょうね」</blockquote><div class="pet-legend-pools">${P.LEGEND_TANKS.map(t=>`<article><b>${t.name}</b><p>${p.legendTanks[t.key]?`解放済み · ${P.residents(s,t.id).length}/${P.LEGEND_CAPACITY}匹`:`${t.water}のぬしを釣ると解放`}</p></article>`).join("")}</div><div class="pet-stock">${known.map(f=>`<article><div class="pet-fish-thumb" data-pet-preview="${f.id}" role="img" aria-label="${esc(f.name)}"></div><div><b>${esc(f.name)}</b><small>${f.waterLabel} · ${P.tankLabel(P.legendTank(f))}</small><button data-pet-nushi="${f.id}" ${p.legendClaims[f.id]?"disabled":""}>${p.legendClaims[f.id]?"迎え済み":"釣ったぬしを迎える · 無料"}</button></div></article>`).join("")||'<p class="pet-note">まだ迎えられるぬしはいないよ。自分で釣ったぬしだけ、ここに並ぶよ。</p>'}</div><p class="pet-note">ぬしもエサやり・水換えで成長するよ。専用水槽では繁殖・買い取り・お引っ越しはできないよ。</p>`;
    }
    const buybackTanks=()=>P.tankIds(s).filter(tank=>!P.LEGEND_TANKS.some(t=>t.id===tank));
    function buyback(){
      const group=buybackTank===null?[]:P.residents(s,buybackTank).filter(f=>!P.isLegend(spec(f.species))),f=group.find(a=>a.uid===buybackId);
      if(!f)buybackId=null;
      const step=buybackTank===null?1:f?3:2;
      const trail=`<ol class="pet-buyback-steps" aria-label="買い取りの手順">${["水槽を選ぶ","個体を選ぶ","一匹を確認"].map((label,i)=>`<li ${step===i+1?'aria-current="step"':""}>${i+1}. ${label}</li>`).join("")}</ol>`;
      if(buybackTank===null)return `${trail}<blockquote class="pet-asual-comment">アスアル「どの水槽の子を見せてくれる？ まずは水槽を選んでね」</blockquote><div class="pet-buyback-tanks">${buybackTanks().map(tank=>{
        const fish=P.residents(s,tank),eligible=fish.filter(f=>P.buyBackQuote(f,ctx.catalog).eligible).length;
        return `<button data-pet-buyback-tank="${tank}"><b>${P.tankLabel(tank)}</b><span>${fish.length?spec(fish[0].species).waterLabel:"空き水槽"} · ${fish.length}/${P.tankCapacity(tank)}匹</span><small>買い取り可能 ${eligible}匹</small></button>`;
      }).join("")}</div><p class="pet-note">成魚の大きさ・お世話3日以上・元気60%以上が目安。ぬし専用水槽は買い取り対象にならないよ。</p>`;
      const back=`<div class="pet-buyback-heading"><h3>${P.tankLabel(buybackTank)}</h3>${btn("buyback-tanks","水槽選択へ戻る")}</div>`;
      if(!f)return `${trail}${back}<p class="pet-note">見たい一匹を選んでね。魚の画像は魚種ごとの最大体長を基準に、今の大きさを表しているよ。</p><div class="pet-buyback-fish">${group.map(a=>{
        const quote=P.buyBackQuote(a,ctx.catalog);
        return `<button data-pet-buyback="${a.uid}">${thumbnail(a)}<b>${esc(fishName(a))}</b><span>${P.cm(a.length)}cm · ${esc(sizeLabel(a))}</span><small>${quote.eligible?`${quote.price.toLocaleString("ja-JP")}円で買い取り可能`:esc(quote.reason)}</small><span class="pet-card-comment">アスアル「${esc(asualComment(a))}」</span></button>`;
      }).join("")||'<p class="pet-note">この水槽には魚がいないよ。別の水槽を選んでね。</p>'}</div>`;
      const quote=P.buyBackQuote(f,ctx.catalog);
      return `${trail}${back}<article class="pet-buyback-detail">${thumbnail(f,true)}<div><h3>${esc(fishName(f))}</h3><p>${P.cm(f.length)}cm · ${esc(sizeLabel(f))} · ${identity(f).sexText}</p><p>${identity(f).generation} ${"★".repeat(f.stars)} · お世話${f.careDays}日 · 元気${f.health}%</p><small>${esc(appearance(f).label)}</small><blockquote class="pet-asual-comment">アスアル「${esc(asualComment(f))}」</blockquote><p class="pet-buyback-price">${quote.eligible?`買い取り価格 ${quote.price.toLocaleString("ja-JP")}円`:esc(quote.reason)}</p><p class="pet-note">確定すると、この一匹が水槽からいなくなるよ。元には戻せないので、体長と個体番号を確認してね。</p><div class="pet-buyback-actions">${btn("buyback-confirm",quote.eligible?`この一匹を${quote.price.toLocaleString("ja-JP")}円で売る`:"まだ買い取りできない",!quote.eligible)}${btn("buyback-cancel","個体一覧に戻る")}</div></div></article>`;
    }
    function boardingCount(species){return (s.petLife.boarded||[]).filter(f=>f.species===species).length;}
    function boardingReason(f){
      if(s.petLife.contest?.kind==="fish"&&s.petLife.contest.participant===f.uid)return "コンテストの終了後に預けられるよ。";
      if(boardingCount(f.species)>=P.BOARDING_CAPACITY)return "この魚種は2匹お預かり中。先に一匹引き取ってね。";
      return "無料で預けられるよ。";
    }
    function boardingTankReason(f,tank){
      const species=spec(f.species),legend=P.LEGEND_TANKS.find(t=>t.id===tank);
      if(!P.tankIds(s).includes(tank))return "まだ解放されていない水槽";
      if(P.isLegend(species)&&tank!==P.legendTank(species))return "同じ水のぬし専用水槽が必要";
      if(P.isShark(f.species)&&tank!==P.SHARK_TANK)return "サメ専用水槽が必要";
      if(!P.isShark(f.species)&&tank===P.SHARK_TANK)return "サメ専用の水槽";
      if(!P.isLegend(species)&&legend)return "ぬし専用の水槽";
      if(P.residents(s,tank).length+P.eggsIn(s,tank).length>=P.tankCapacity(tank))return "満員（卵の予約分を含む）";
      if(tankWater(tank)!=="空き"&&tankWater(tank)!==species.waterLabel)return `${species.waterLabel}の魚は入れられないよ`;
      return P.canHouse(s,f.species,ctx.catalog,tank)?"空きあり":"この魚は入れられないよ";
    }
    function boardingPageSize(){return root.innerWidth<900||root.innerHeight<600?2:4;}
    function boardingReturnToList(){
      const uid=boardingUid,source=boardingView==="deposit"?s.petLife.fish:s.petLife.boarded||[];
      const index=source.filter(f=>boardingSpecies==="all"||f.species===boardingSpecies).findIndex(f=>f.uid===uid);
      if(index>=0)boardingPage=Math.floor(index/boardingPageSize());
      boardingUid=null;boardingTank=null;noteFocus=`[data-pet-boarding-fish="${uid}"]`;render();
    }
    function boarding(){
      const p=s.petLife,boarded=p.boarded||[],deposit=boardingView==="deposit",source=deposit?p.fish:boarded;
      const species=ctx.catalog.filter(f=>allFish().some(a=>a.species===f.id)||s.caught?.[f.id]>0);
      const group=source.filter(f=>boardingSpecies==="all"||f.species===boardingSpecies),f=source.find(a=>a.uid===boardingUid);
      if(!f){boardingUid=null;boardingTank=null;}
      const size=boardingPageSize(),pages=Math.max(1,Math.ceil(group.length/size));
      if(boardingLastPageSize&&boardingLastPageSize!==size){
        const anchor=boardingUid||document.activeElement?.dataset.petBoardingFish||modal.querySelector('[data-pet-boarding-fish]')?.dataset.petBoardingFish,index=group.findIndex(a=>a.uid===anchor);
        if(index>=0)boardingPage=Math.floor(index/size);
      }
      boardingLastPageSize=size;boardingPage=Math.max(0,Math.min(boardingPage,pages-1));
      const help=`<div class="pet-boarding-rules" ${boardingHelp?"":"hidden"}><h4>安心して預けるために</h4><p>通常色・希少色を合わせて2匹だよ。名前・体長・世代・色をそのまま大切に預かるよ。</p><p>お預かり中は成長・空腹・繁殖が止まるよ。卵は預けられないよ。</p><p>引き取りには、同じ水の種類で空きのある水槽が必要だよ。</p>${btn("boarding-help-close","手続きに戻る")}</div>`;
      const rail=`<aside class="pet-boarding-rail"><section class="pet-boarding-intro" aria-label="魚のお預かりの案内"><h3>魚のお預かり <span>無料 · 0円</span></h3><p>魚種ごとに2匹まで</p>${help}</section><label class="pet-boarding-section">売り場<select id="petShopSection" aria-label="ペットショップの売り場">${[["fish","魚の生体"],["supplies","お世話用品・水槽"],["legends","ぬしの飼育"],["boarding","魚のお預かり"],["buyback","魚の買い取り"],["contests","コンテスト受付"],["aquarium","飼育水槽を見る"]].map(([id,label])=>`<option value="${id}" ${id==="boarding"?"selected":""}>${label}</option>`).join("")}</select></label><div class="pet-boarding-switch" role="group" aria-label="お預かりの手続き"><button data-pet-boarding-view="deposit" aria-pressed="${deposit}">預ける<small>水槽 ${p.fish.length}匹</small></button><button data-pet-boarding-view="withdraw" aria-pressed="${!deposit}">引き取る<small>お預かり ${boarded.length}匹</small></button></div><label class="pet-boarding-filter">魚種<select id="petBoardingSpecies" aria-label="魚種ごとのお預かり数"><option value="all">すべて · ${source.length}匹</option>${species.map(a=>`<option value="${esc(a.id)}" ${boardingSpecies===a.id?"selected":""}>${esc(a.name)} · お預かり ${boardingCount(a.id)}/${P.BOARDING_CAPACITY}</option>`).join("")}</select></label>${btn("boarding-help", "お預かりの説明")}</aside>`;
      let body;
      if(f){
        const canDeposit=boardingCount(f.species)<P.BOARDING_CAPACITY&&!(p.contest?.kind==="fish"&&p.contest.participant===f.uid);
        const tanks=[...new Set([...P.tankIds(s),...(P.isLegend(spec(f.species))?[P.legendTank(spec(f.species))]:[])])];
        const canWithdraw=Number.isInteger(boardingTank)&&P.canHouse(s,f.species,ctx.catalog,boardingTank);
        body=`<article class="pet-boarding-detail">${thumbnail(f,true)}<div class="pet-boarding-identity"><h3 id="petBoardingHeading" tabindex="-1">${esc(fishName(f))}</h3><div>${mutationTag(f)}${boardingBadge(f)}</div><p>${P.cm(f.length)}cm · ${esc(sizeLabel(f))} · ${identity(f).sexText} · ${identity(f).generation}</p><p>Lv.${f.level} · 元気${f.health}% · お世話${f.careDays}日</p><p>${esc(spec(f.species).name)}のお預かり ${boardingCount(f.species)}/${P.BOARDING_CAPACITY}匹</p></div><div class="pet-boarding-transfer">${deposit?`<p>${esc(boardingReason(f))} この一匹を預けても、あとから引き取れるよ。</p>`:`<label class="pet-boarding-destination" for="petBoardingTank">引き取る水槽<select id="petBoardingTank" aria-describedby="petBoardingTankHelp"><option value="">水槽を選んでね</option>${tanks.map(t=>`<option value="${t}" ${boardingTank===t?"selected":""} ${!P.canHouse(s,f.species,ctx.catalog,t)?"disabled":""}>${P.tankLabel(t)} · ${P.residents(s,t).length}匹・卵${P.eggsIn(s,t).length}組 / ${P.tankCapacity(t)}枠 · ${tankWater(t)} · ${esc(boardingTankReason(f,t))}</option>`).join("")}</select></label><p id="petBoardingTankHelp">${tanks.some(t=>P.canHouse(s,f.species,ctx.catalog,t))?"空きのある水槽を選んでね。":"引き取れる水槽がないよ。満員・水の種類・ぬし専用水槽を確認してね。"} 同じ水槽の魚たちと水質を共有するよ。</p>`}</div><div class="pet-boarding-actions">${btn(deposit?"boarding-confirm":"boarding-withdraw-confirm",deposit?"この一匹を無料で預ける":"この一匹を無料で引き取る",deposit?!canDeposit:!canWithdraw)}${btn("boarding-cancel","やめる・一覧に戻る")}</div></article>`;
      }else{
        body=`<div class="pet-boarding-catalog"><p class="pet-boarding-hint">${deposit?"預けたい一匹を選んでね。次の画面で確認するよ。":"引き取りたい一匹を選んでね。次に水槽を選べるよ。"}</p><div class="pet-boarding-fish" style="--boarding-rows:${size/2}">${group.slice(boardingPage*size,(boardingPage+1)*size).map(a=>{
          const disabled=deposit&&(boardingCount(a.species)>=P.BOARDING_CAPACITY||(p.contest?.kind==="fish"&&p.contest.participant===a.uid));
          return `<article>${thumbnail(a)}<div class="pet-boarding-card-info"><h4>${esc(fishName(a))}</h4><div>${mutationTag(a)}${boardingBadge(a)}</div><p>${P.cm(a.length)}cm · ${identity(a).sexText} · ${identity(a).generation}</p><small>${deposit?`${P.tankLabel(a.tank)} · ${esc(boardingReason(a))}`:`${esc(spec(a.species).name)} · お預かり ${boardingCount(a.species)}/${P.BOARDING_CAPACITY}匹`}</small></div><button data-pet-boarding-fish="${a.uid}" ${disabled?"disabled":""} aria-label="${esc(fishName(a))}を${deposit?"預ける":"引き取る"}確認へ">${deposit?"この子を預ける":"この子を引き取る"}</button></article>`;
        }).join("")||`<p class="pet-boarding-empty">${deposit?"預けられる魚がいないよ。卵は水槽で孵化を待とう。":"この魚種のお預かりはないよ。"}</p>`}</div><nav class="pet-boarding-pager" aria-label="魚の一覧ページ">${btn("boarding-prev","前のページ",boardingPage===0)}<span role="status">${group.length?`${boardingPage*size+1}〜${Math.min((boardingPage+1)*size,group.length)} / ${group.length}匹`:"0匹"} · ${boardingPage+1}/${pages}ページ</span>${btn("boarding-next","次のページ",boardingPage===pages-1)}</nav></div>`;
      }
      return `<div class="pet-boarding-workspace ${boardingHelp?"is-help":""}">${rail}<div class="pet-boarding-main" ${boardingHelp?"inert":""}>${body}</div></div>`;
    }
    function tankWater(tank=s.petLife.selectedTank){
      if(tank===P.SHARK_TANK)return "海水";
      const species=P.residents(s,tank)[0]?.species||P.eggsIn(s,tank)[0]?.species;
      return P.LEGEND_TANKS.find(t=>t.id===tank)?.water||(species?spec(species).waterLabel:"空き");
    }
    function tankPicker(label="水槽"){
      return `<label class="pet-tank-picker">${label}<select id="petTankSelect">${P.tankIds(s).map(i=>{
        const group=P.residents(s,i),water=tankWater(i);
        return `<option value="${i}" ${s.petLife.selectedTank===i?"selected":""}>${P.tankLabel(i)} · ${group.length}/${P.tankCapacity(i)}匹 · ${water}</option>`;
      }).join("")}</select></label>`;
    }
    function inspect(uid){
      const f=P.residents(s).find(a=>a.uid===uid);
      if(!f||mode!=="aquarium")return;
      const changedSelection=s.petLife.selected!==uid;
      s.petLife.selected=uid;focus=true;zoom=false;feeding=null;rehomeId=null;
      ctx.stopFeedSound?.();
      message="";panel=null;
      if(changedSelection)changed();
      render();
    }
    function observationBar(){
      const icon=path=>`<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="currentColor" shape-rendering="crispEdges"><path d="${path}"/></svg>`;
      const lens=icon("M4 1h6v2H4zM2 3h2v2H2zM10 3h2v2h-2zM1 5h2v4H1zM11 5h2v4h-2zM2 9h2v2H2zM10 9h2v2h-2zM4 11h6v2H4zM11 11h3v3h-3zM14 14h3v3h-3zM4 6h6v2H4zM6 4h2v6H6z");
      const play=icon("M4 2h2v1h2v2h2v1h2v1h2v1h2v2h-2v1h-2v1h-2v1H8v2H6v1H4z");
      const bars=icon("M4 2h4v14H4zM11 2h4v14h-4z");
      const next=icon("M2 2h2v2h2v1h2v2h2v1h2v2h-2v1H8v2H6v1H4v2H2zM13 2h3v14h-3z");
      return `<div class="pet-observe" role="group" aria-label="魚の観察">
        <button type="button" data-observe="lens" title="魚を拡大" aria-label="魚を拡大" aria-pressed="${closeView}">${lens}<span>拡大</span></button>
        <button type="button" data-observe="slow" title="泳ぎを0.5倍速で見る" aria-label="泳ぎを0.5倍速で見る" aria-pressed="${halfSpeed}">0.5×</button>
        <button type="button" data-observe="pause"><i>${bars}<span>一時停止</span></i><i>${play}<span>再生</span></i></button>
        <button type="button" data-observe="step" title="1コマ進める" aria-label="1コマ進める">${next}<span>1コマ</span></button>
      </div>`;
    }
    function syncObservation(){
      const bar=modal.querySelector(".pet-observe");
      if(!bar)return;
      const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
      const button=name=>bar.querySelector(`[data-observe="${name}"]`);
      button("lens").setAttribute("aria-pressed",String(closeView));
      button("slow").setAttribute("aria-pressed",String(halfSpeed));
      button("slow").hidden=reduced;
      const toggle=button("pause");
      toggle.hidden=reduced;
      toggle.title=held?"泳ぎを再生":"泳ぎを一時停止";
      toggle.setAttribute("aria-label",toggle.title);
      toggle.firstElementChild.hidden=held;
      toggle.lastElementChild.hidden=!held;
      button("step").hidden=reduced||!held;
    }
    function observe(action){
      if(!focus||mode!=="aquarium"||panel)return;
      if(action==="lens")closeView=!closeView;
      else if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
      else if(action==="slow")halfSpeed=!halfSpeed;
      else if(action==="pause")held=!held;
      else if(action==="step"&&held)elapsed+=1/30;
      else return;
      // Retain keyboard focus and the precise swimming phase. Request just
      // one paint when paused, including on resize or a single-frame step.
      syncObservation();pause();start();
    }
    function tankToolbar(){
      const p=s.petLife,group=P.residents(s),water=tankWater(),f=P.selected(s);
      return `<div class="pet-tank-heading pet-tank-toolbar" ${panel?"inert":""}>
          ${control("tank-prev","前の水槽","left",P.tankIds(s).length<2,'class="pet-square"')}
          <button class="pet-tank-current" data-pet-action="tanks" aria-label="${P.tankLabel(p.selectedTank)}、${water}、${group.length}/${P.tankCapacity(p.selectedTank)}匹。水槽一覧を開く">${careIcon("tank")}<strong>${P.tankLabel(p.selectedTank)}</strong><span>${water} · ${group.length}/${P.tankCapacity(p.selectedTank)}匹</span></button>
          ${control("tank-next","次の水槽","right",P.tankIds(s).length<2,'class="pet-square"')}
          <div class="pet-view-switch" role="group" aria-label="水槽の見方">${control("focus-close","全体","tank",false,`aria-pressed="${!focus}"`)}${control("focus-selected","一匹","fish",!f,`aria-pressed="${focus}"`)}</div>
          ${control("zoom",zoom?"拡大を戻す":"水槽を拡大","expand",!group.length,'class="pet-square"')}
        </div>`;
    }
    function tank(){
      const p=s.petLife,group=P.residents(s),eggs=P.eggsIn(s),f=P.selected(s),today=ctx.day(),hungry=group.filter(a=>a.fedDay!==today);
      const sharks=p.selectedTank===P.SHARK_TANK,food=sharks?p.sharkSupplies.food:p.food;
      const dims=root.ShuAquariumLife.dimensions(group,ctx.catalog),water=tankWater();
      const waterTheme=water==="海水"?"salt":water==="淡水"?"fresh":"empty";
      const levelStart=f?P.xpForLevel(f.level):0,nextXP=f?P.xpForLevel(f.level+1):1,xp=f?.level>=20?100:f?Math.max(0,Math.min(100,(f.xp-levelStart)/(nextXP-levelStart)*100)):0;
      const eggText=eggs.length?`卵${eggs.length}組 · あと${Math.min(...eggs.map(e=>Math.max(0,e.hatchDay-today)))}日`:"";
      const grown=p.lastGrowth?.day===today&&group.find(a=>a.uid===p.lastGrowth.uid);
      const growthText=grown?`#${grown.uid.slice(4)} ${P.displayName(grown,ctx.catalog)}に育った！`:"";
      return `<div class="pet-aquarium-view" ${panel?"inert":""}>
        <div class="pet-tank-layout">
          ${focus&&f?`<div id="petInspectStage" data-water-theme="${waterTheme}" class="aquarium-tank pet-tank-stage pet-inspect-stage" role="group" aria-label="${esc(fishName(f))}を拡大表示。${P.cm(f.length)}cm、${sizeLabel(f)}。魚種ごとの最大体長を基準にした個別表示">
            <div class="pet-aquarium-scenery" aria-hidden="true"></div><div class="pet-water-light"></div><div id="petInspectFish" class="aquarium-fish pet-inspect-fish" aria-hidden="true"></div><div class="pet-glass"></div>
            ${control("race-treats",sharks?"おやつ・トイ":"育成おやつ","feed",false,'class="pet-race-treat-opener"')}
            ${observationBar()}
            <div class="pet-inspect-caption"><strong>一匹を観察</strong><small>${P.cm(f.length)}cm · ${sizeLabel(f)}</small></div>
          </div>`:`<div id="petTankStage" data-water-theme="${waterTheme}" class="aquarium-tank pet-tank-stage" role="group" aria-label="${esc(group.length?group.map(fishName).join("、"):"空き水槽")}、${group.length}匹が泳ぐ飼育水槽">
            <div class="pet-aquarium-scenery" aria-hidden="true"></div><div class="pet-water-light"></div>${Array.from({length:5},(_,i)=>`<i class="pet-bubble" style="--bubble:${i}"></i>`).join("")}
            ${eggs.map((egg,i)=>`<div class="pet-eggs egg-${["yamame","nijimasu"].includes(egg.species)?"gravel":"plant"}" style="--egg-slot:${i}" role="img" aria-label="${esc(spec(egg.species).name)}の卵、孵化まであと${Math.max(0,egg.hatchDay-today)}日"><i></i><i></i><i></i><i></i><i></i></div>`).join("")}
            ${group.map(a=>`<div class="aquarium-fish pet-resident" data-pet-fish="${a.uid}" aria-hidden="true"></div><button class="pet-fish-target" data-pet-inspect="${a.uid}" aria-label="${esc(fishName(a))}を拡大する" aria-pressed="${a.uid===p.selected}"><svg class="pet-fish-arrow" width="12" height="16" viewBox="0 0 12 16" aria-hidden="true"><path d="M4 1h4v7h3l-5 7-5-7h3z" fill="#ffe59a" stroke="#14333d" stroke-width="1.5" stroke-linejoin="round"/></svg></button><i class="pet-pellet" data-pet-pellet="${a.uid}"></i>`).join("")}
            <div class="pet-glass"></div>${group.length||eggs.length?`<div class="pet-scale" style="width:${dims.rulerCm/dims.widthCm*100}%">${dims.rulerCm}cm</div><span class="pet-tank-width">水槽幅 ${dims.widthCm}cm</span><div class="pet-tank-caption">${group.length}匹 · ${water}<small>${f?`${P.displayName(f,ctx.catalog)} ${P.cm(f.length)}cm · ${sizeLabel(f)}`:""}</small></div>`:`<div class="pet-empty">${icon("fish")}<h3>ここで、魚との暮らしを。</h3><p>アスアルから魚を迎えよう。</p>${control("shop","魚を迎える","shop")}</div>`}
          </div>`}
          <aside class="pet-tank-info" aria-label="選んだ魚の状態">

            ${f?`<div class="pet-profile-portrait"><span data-pet-card-art="${f.uid}"></span></div><h3 title="${esc(fishName(f))}">${esc(fishName(f))}<small>Lv.${f.level}</small></h3>
              <div class="pet-profile-length"><strong>${P.cm(f.length)}<small>cm</small></strong><div class="pet-profile-meta"><span class="pet-profile-identity">${identity(f).sexText} · ${identity(f).generation}</span><span data-pet-size-rank>${mutationTag(f)}${M.mutationForm(f)?" · ":""}${M.mutationForm(f)?sizeLabel(f).replace("（繁殖限定）",""):sizeLabel(f)}</span></div></div>
              <div class="pet-vitals">${gauge("元気",f.health,"heart")}${gauge("水質",f.water,"water")}</div>
              <div class="pet-xp-line" title="経験値 ${f.xp}/${f.level>=20?'MAX':nextXP}"><span>成長経験</span><span class="pet-xp-track" role="progressbar" aria-label="次のレベルまでの経験値" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(xp)}"><i style="width:${xp}%"></i></span><small>${f.level>=20?'MAX':`${f.xp}/${nextXP}`}</small></div>`:`<div class="pet-empty-profile">${icon("tank")}<b>${water==="空き"?"空き水槽":water}</b><small>魚を迎えると、ここに体調が出るよ。</small></div>`}
          </aside>
          <div class="pet-care-dock" role="group" aria-label="水槽のお世話"><div class="pet-dock-stock"><span>${sharks?sharkItemArt("food"):careIcon("feed")}<b>${food}</b>食</span>${growthText||eggText?`<small class="pet-egg-notice ${growthText?'pet-growth-notice':''}" role="status">${growthText||eggText}</small>`:`<small>${group.length?hungry.length?`エサ待ち ${hungry.length}匹`:"今日はエサ済み":"魚を迎えよう"}</small>`}</div>
            <div class="pet-care-actions">${control("feed",hungry.length?`${sharks?"サメ餌":"エサ"} · ${hungry.length}食`:"エサ済み","feed",!hungry.length||food<hungry.length||!f)}${control("water","水換え","water",!f||group.every(a=>a.changedDay===today)||group.every(a=>a.water>=100))}</div>
          </div>
          <div class="pet-fish-roster aq-journal-roster" role="group" aria-label="この水槽の魚を選んで拡大">${group.map(a=>`<button data-pet-inspect="${a.uid}" aria-pressed="${a.uid===p.selected}" aria-label="${esc(fishName(a))}、${P.cm(a.length)}cm、${esc(sizeLabel(a))}、${identity(a).sexText}、${identity(a).generation}、${M.label(a)}" title="${esc(fishName(a))} · ${P.cm(a.length)}cm · ${identity(a).sexText} · ${identity(a).generation}"><span class="pet-roster-art" data-pet-card-art="${a.uid}"></span><b class="aq-resident-name">${esc(P.nickname(a)||P.displayName(a,ctx.catalog))}</b><small data-pet-identity="${a.uid}">#${a.uid.slice(4)} ${identity(a).sex} ${identity(a).generation}${M.mutationForm(a)?" "+M.label(a):""}${P.lifeStage(a,ctx.catalog)==="fry"?' <em>稚</em>':""}</small></button>`).join("")}</div>
          <nav class="pet-tank-tools" aria-label="飼育の管理">
            ${control("records","成長記録","record",!f)}${control("manage","引越・託す","manage",!f)}${control("help","育て方","help",false,'class="pet-dock-secondary"')}${control("shop","アスアル","shop",false,'class="pet-dock-secondary"')}
          </nav>
        </div>
        ${p.lastBirth?.tank===p.selectedTank&&p.lastBirth.day===today?`<span class="pet-birth pet-sr-only" role="status">${esc(spec(p.lastBirth.species).name)}の稚魚が生まれたよ。</span>`:""}
      </div>${panel?panelView(f,today):""}`;
    }
    function growthRecords(f){
      const stage=P.growthStage(f);if(!stage)return "";
      const next=P.BURI_STAGES[P.BURI_STAGES.indexOf(stage)+1];
      return `<section class="pet-growth-record" data-pet-growth="${stage.id}"><h4>ブリの出世の記録</h4><p><b>今は${stage.name}</b> · ${stage.alias}</p><p>${next?`次は${next.name} · ${P.cm(next.min)}cmまであと${P.cm(next.min-f.length)}cm`:'大きなブリに育ったよ。ここからも最大124.99cmまで成長するよ。'}</p><p>繁殖は80.00cmのブリから。オスとメスを毎日お世話しよう。</p><ol>${(f.growthHistory||[]).map(a=>`<li><span>${a.day+1}日目 · ${P.BURI_STAGES.find(b=>b.id===a.stage).name}${a.initial?'（記録開始）':'に出世'}</span><b>${P.cm(a.length)}cm</b></li>`).join("")}</ol></section>`;
    }
    function tankCard(tank,move=false){
      const group=P.residents(s,tank),eggCount=P.eggsIn(s,tank).length,water=tankWater(tank);
      return `<button class="pet-tank-card" ${move?`data-pet-move-target="${tank}" aria-pressed="${moveTank===tank}"`:`data-pet-tank="${tank}" aria-pressed="${s.petLife.selectedTank===tank}"`}><span class="pet-mini-tank">${group[0]?`<span data-pet-card-art="${group[0].uid}"></span>`:tank===P.SHARK_TANK?sharkItemArt("tank"):icon("tank")}</span><b>${P.tankLabel(tank)}</b><small>${water} · ${group.length}/${P.tankCapacity(tank)}匹${eggCount?` · 卵${eggCount}`:""}</small></button>`;
    }
    function raceTreatPanel(f,today){
      const stock=s.petLife.raceTreats,level=f.raceTraining,served=f.raceTreatDay>=today;
      const choices=Object.entries(P.RACE_TREATS).map(([type,treat])=>{
        const atLimit=Math.abs(level+treat.step)>2,disabled=served||atLimit||stock[type]===0;
        return `<button data-pet-treat="${type}" ${disabled?"disabled":""}><span><strong>${treat.name}</strong><small>${treat.effect}</small></span><span>${stock[type]}粒所持${atLimit?" · 上限":""}</span></button>`;
      });
      if(P.isShark(f.species)){
        const toyStock=s.petLife.sharkSupplies.toy,played=f.sharkToyDay===today;
        const toy=`<button data-pet-action="shark-toy" ${played||toyStock<1?"disabled":""}>${sharkItemArt("toy")}<span><strong>${P.SHARK_SUPPLIES.toy.name}</strong><small>元気＋6 · 経験値＋8</small></span><span>${played?"今日は遊んだよ":toyStock+"個所持"}</span></button>`;
        choices.unshift(toy);
      }
      const marks=[-2,-1,0,1,2].map(mark=>`<i class="${mark===level?'is-current':''}"></i>`).join("");
      return `<section class="pet-race-treats"><div class="pet-treat-specimen"><div class="pet-record-hero"><span data-pet-card-art="${f.uid}"></span><div><h3>${esc(fishName(f))}</h3><b data-pet-training="${level}">${P.raceTrainingLabel(f)}</b></div></div>
        <div class="pet-race-scale" aria-hidden="true"><span>先行</span><div>${marks}</div><span>追い込み</span></div>
        <p>${served?"今日はおやつ済み。":"今日はあと1粒。"} 逆のおやつで泳ぎ方を戻せるよ。</p></div>
        <div class="pet-treat-choices">${choices.join("")}</div>
        ${message?`<p class="pet-race-feedback" role="status">${esc(message)}</p>`:""}
        <small>育成おやつは一匹一日1粒。${P.isShark(f.species)?"サメ型トイは別に一日1個。":""}アスアルのお店で販売中。ダンのレース受付に試食もあるよ。</small></section>`;
    }
    function panelView(f,today){
      const titles={tanks:"水槽を選ぶ",records:"この子の記録",manage:"お引越し・託す",help:"水槽の育て方","race-treats":f&&P.isShark(f.species)?"おやつ・トイ":"育成おやつ"};
      let body="";
      if(panel==="tanks")body=`<div class="pet-tank-cards">${P.tankIds(s).map(t=>tankCard(t)).join("")}</div><footer class="pet-tank-footer"><span>全${s.petLife.fish.length}/${P.totalCapacity(s)}匹 · 通常水槽${s.petLife.unlockedTanks}/6槽</span>${control("legend-shop","ぬしの飼育","fish")}${control("shop","水槽・魚を迎える","shop")}</footer>`;
      else if(panel==="help")body=`<div class="pet-help-cards"><article>${icon("fish")}<h3>希少色の子どもたち</h3><p>生まれる子が3代目以降なら、卵1組につき0.1%で、フナ・コイ・メダカ・タナゴは黄金、ナマズ・ウナギ・ドジョウ・カマツカ・ライギョは白化、マダイは蒼鱗、サメは魚種ごとに違う希少色の子が生まれるよ。色による能力や価格の差はないよ。</p><small>野生のサメでもまれに希少色に出会えるよ。蒼鱗は、この湖の物語に登場する特別な色。初めて孵化した希少色の子に水槽で会うと、発見の記録が残るよ。</small></article><article>${icon("feed")}<h3>毎日のお世話</h3><p>エサは1匹に1食。水質40%以上で毎日食べると、翌日1〜5cm成長するよ。</p><small>エサ +6XP / 水換え +4XP · 一日一回</small></article><article>${sharkItemArt("toy")}<h3>サメを育てる</h3><p>アスアルからサメ専用水槽と切り身フードを買おう。サメ型トイは、一匹を選んで「おやつ・トイ」から使えるよ。</p>${control("shark-supplies","サメの飼育用品を見る","shop")}</article><article>${icon("fish")}<h3>卵から、小さな稚魚へ</h3><p>成魚のオスとメスを、水質60%以上・元気70%以上で3日育てると卵を産むよ。2〜4日で孵化。空きは卵が予約するよ。</p></article><article>${icon("expand")}<h3>全体と一匹を見比べる</h3><p>魚や写真をタッチすると一匹を観察できるよ。個別表示も体長で大きさが変わる。小さい子は見やすさを補助しているよ。</p></article><article>${icon("tank")}<h3>ぬし専用の水槽</h3><p>釣ったぬしを魚種ごとに一匹、無料で迎えられるよ。淡水と海水は別々に8匹まで。ぬしは繁殖・買い取りの対象外。</p>${control("legend-shop","ぬしの飼育を相談","shop")}</article><article>${icon("shop")}<h3>買い取りの相談</h3><p>買い取りできる体長、お世話3日以上、元気60%以上が目安。アスアルの店で、水槽と個体を選んでね。</p>${control("shop","アスアルのお店へ","shop")}</article></div>`;
      else if(panel==="race-treats"&&f)body=raceTreatPanel(f,today);
      else if(f){

        if(panel==="records")body=`<div class="pet-record-hero"><span data-pet-card-art="${f.uid}"></span><div><h3>${esc(fishName(f))}</h3><b>${P.cm(f.length)}cm · ${sizeLabel(f)}</b><small>${esc(appearance(f).label)}</small></div></div>${nameButton(f)}<div class="pet-stats"><span>レベル <b>Lv.${f.level}</b></span><span>経験値 <b>${f.xp}/${f.level>=20?"MAX":P.xpForLevel(f.level+1)}</b></span><span>元気 <b>${f.health}%</b></span><span>水質 <b>${f.water}%</b></span><span>生まれた体長 <b>${P.cm(f.bornSize)}cm</b></span><span>成長 <b>＋${P.cm(f.length-f.bornSize)}cm</b></span><span>1日の成長 <b>${P.cm(P.dailyGrowth(spec(f.species)))}cm</b></span><span>一緒に <b>${today-f.acquiredDay+1}日目</b></span><span>お世話 <b>${f.careDays}日</b></span><span>性別 <b>${identity(f).sexText}</b></span><span>世代・星 <b>${identity(f).generation} ${"★".repeat(f.stars)}</b></span><span>色の記録 <b>${M.label(f)}</b></span></div>${discoveryRecords()}`;
        else{
          const targets=P.tankIds(s).filter(t=>t!==f.tank&&P.canHouse(s,f.species,ctx.catalog,t));if(!targets.includes(moveTank))moveTank=targets[0]??null;
          body=`<div class="pet-record-hero"><span data-pet-card-art="${f.uid}"></span><div><h3>${esc(fishName(f))}</h3><b>${P.cm(f.length)}cm · ${P.tankLabel(f.tank)}</b></div></div><h3>お引越し先</h3><div class="pet-tank-cards pet-move-cards">${targets.map(t=>tankCard(t,true)).join("")||'<p class="pet-note">同じ水の種類で、空きのある水槽が必要だよ。</p>'}</div>${control("move","この魚を移す","tank",!targets.length)}${!P.isLegend(spec(f.species))?`<section class="pet-rehome">${rehomeId===f.uid?`<p>${esc(fishName(f))}（${P.cm(f.length)}cm）をアスアルに託す？ 水槽からいなくなり、元には戻せないよ。返金はないよ。</p>${btn("rehome-confirm","この魚を託す")}${btn("rehome-cancel","やめる")}`:control("rehome","アスアルに託す","shop")}</section>`:'<p class="pet-note">ぬしは専用水槽で大切に育てよう。託す操作はできないよ。</p>'}`;
        }
      }
      if(panel==="records"&&f)body+=growthRecords(f);
      const nav=`<nav class="aq-sheet-nav pet-sheet-tabs" aria-label="飼育管理の分類">${[["tanks","水槽","tank"],["records","成長記録","record"],["manage","引越・託す","manage"],["help","育て方","help"]].map(([id,label,art])=>
        control(id,label,art,(!f&&(id==="records"||id==="manage")),`aria-pressed="${panel===id}" ${id==="records"||id==="manage"?'data-pet-panel-tab="'+id+'"':""}`)).join("")}</nav>`;

      if(panel==="help")body+=`<article class="pet-growth-record"><h4>水槽のブリは出世魚</h4><p>モジャコ → ワカシ → イナダ → ワラサ → ブリ。同じ一匹が育って名前と姿が変わるよ。</p><p>関西ではツバス・ハマチ・メジロとも呼ぶよ。成長の記録で今の別名を確認できる。</p><p>繁殖は80cmから。名前の切り替わる体長と繁殖できる大きさは、この水槽での育成の目安だよ。</p></article>`;
      return `<div class="pet-sheet-layer"><button class="pet-sheet-shade" data-pet-action="panel-close" aria-label="一覧を閉じる"></button><section class="pet-sheet" role="dialog" aria-modal="true" aria-labelledby="petSheetTitle"><header><h3 id="petSheetTitle">${titles[panel]}</h3>${btn("panel-close","戻る")}</header>${nav}<div class="pet-sheet-body">${body}</div></section></div>`;
    }
    function chooseTank(tank){
      if(!P.selectTank(s,tank))return;
      feeding=null;focus=false;zoom=false;panel=null;rehomeId=null;moveTank=null;message="";restoreFocus=true;panelReturn="tanks";changed();render();
    }
    function contestName(a){return a.kind!=="fish"?ctx.dogs.find(d=>d.id===(a.subject||a.participant))?.name||a.name:a.name;}
    function contest(){
      if(s.petLife.contest)return contestStage();
      const p=s.petLife,c=P.courses.find(c=>c.id===course),today=ctx.day();
      const choices=kind==="fish"?p.fish.map(f=>({id:f.uid,name:`${fishName(f)} · ${P.cm(f.length)}cm · Lv.${f.level} · ${identity(f).generation}${M.mutationForm(f)?" · "+M.label(f):""} ★${f.stars}`})) : ctx.dogs;
      if(!choices.some(a=>a.id===participant))participant=choices[0]?.id||"";
      const entered=p.entries[`${kind}:${course}`]===today;
      const last=p.lastResult;
      const lastSubject=last?.subject||(last?.kind==="fish"?ctx.catalog.find(f=>f.name===last.name)?.id:ctx.dogs.find(d=>d.name===last?.name)?.id)||"";
      let guide=kind==="bond"?`なつき度で採点。今の評価は${Math.round((s.dogAffinity[participant]||0)/20)}点。`:
        kind==="tricks"?`5つの芸に挑戦。今の一芸あたりの成功率は${Math.round(P.trickChance(s,participant)*100)}%。`:
        "レベル35点、成長と★25点、元気25点、水質15点。上級は長く育てた魚の晴れ舞台。";
      return `<div class="pet-contest-selectors"><label>種目<select id="petContestKind">${Object.entries(P.kinds).map(([id,name])=>`<option value="${id}" ${kind===id?"selected":""}>${name}</option>`).join("")}</select></label><label>参加する子<select id="petContestParticipant" ${choices.length?"":"disabled"}>${choices.length?choices.map(a=>`<option value="${a.id}" ${participant===a.id?"selected":""}>${esc(a.name)}</option>`).join(""):'<option value="">飼育中の魚がいない</option>'}</select></label></div>
        <div class="pet-course-options">${P.courses.map(c=>`<button data-pet-course="${c.id}" aria-pressed="${course===c.id}"><b>${c.name}</b><small>参加費 ${c.fee}円</small></button>`).join("")}</div>
        <p>${guide}</p><p class="pet-note">観客評価は±5点ほど。初級・中級の村人と犬は毎回変わり、上級では強豪の相棒に挑むよ。同点は同順位。各種目・各コースに一日1回。優勝賞金${c.prize}円、2位${Math.floor(c.prize*.5)}円、3位${Math.floor(c.prize*.25)}円。</p>
        ${s.tournament?'<p class="pet-note">釣り大会の終了後に参加できるよ。</p>':""}${btn("enter",entered?"今日は参加済み":`${c.name}に参加する · ${c.fee}円`,entered||!participant||s.money<c.fee||!!s.tournament)}
        ${last?`<section class="pet-contest-result" aria-label="前回のコンテスト結果">${root.ShuEventCeremony.markup({kind:last.kind,rank:last.rank,subject:lastSubject})}<div class="pet-result-detail"><small>${P.kinds[last.kind]}・${P.courses.find(c=>c.id===last.course).name}／${last.day+1}日目</small><h3>${esc(contestName(last))} · ${last.score}点</h3><p>${esc(last.detail)}</p>${last.marks.length?`<ol class="pet-trick-results">${last.marks.map((ok,i)=>`<li style="--delay:${i*.2}s">${last.commands?.[i]||P.TRICKS[i]} ${ok?"○":"△"}</li>`).join("")}</ol>`:""}${standingTable(last)}<b>賞金 ${last.reward}円 · 受け取り済み</b><p class="pet-note">${last.rank===1?"アスアル「丁寧なお世話が実ったわね。おめでとう」":"アスアル「積み重ねはちゃんと力になる。また一緒に挑戦しましょう」"}</p></div></section>`:""}`;
    }
    function standingTable(a){
      if(!a.judges?.length)return "";
      const rows=[{owner:ctx.playerName?.()||"あなた",dog:contestName(a),score:a.score},...a.judges].sort((a,b)=>b.score-a.score);
      return `<ol class="pet-standings" aria-label="審査順位">${rows.map(row=>`<li><b>${1+rows.filter(r=>r.score>row.score).length}位</b><span>${esc(row.owner)} · ${esc(row.dog)}</span><strong>${row.score}点</strong></li>`).join("")}</ol>`;
    }
    function contestStage(){
      const a=s.petLife.contest,c=P.courses.find(c=>c.id===a.course),trick=a.kind==="tricks",fish=a.kind==="fish",last=a.marks.at(-1);
      const reacting=contestCue&&elapsed-contestCue.at<1.8;
      const cue=reacting?(contestCue.success?"やった！":"あれれ…"):
        a.phase==="entrance"?"いっしょに、いこう！":a.phase==="judging"?"観客の審査を待とう":trick?"どの芸を指示する？":"いつもの仲良しな姿を見せよう";
      return `<div class="pet-stage-heading"><b>${P.kinds[a.kind]} · ${c.name}</b><small>参加費は支払い済み。閉じても続きを再開できるよ。</small></div>
        <div class="pet-live-stage ${fish?"fish-exhibition":"dog-exhibition"} ${a.phase==="entrance"?"is-entrance":""} ${reacting?contestCue.success?"is-cheering":"is-puzzled":""}" aria-label="${esc(contestName(a))}のステージ">
          <div class="pet-stage-curtain"></div><div class="pet-stage-lamps"><i></i><i></i><i></i><i></i></div>
          <div class="pet-stage-audience">${["gen","mina","take","haru"].map((id,i)=>`<canvas width="96" height="128" data-tournament-portrait="${id}" aria-hidden="true" style="--spectator:${i}"></canvas>`).join("")}</div>
          <div class="pet-stage-floor"></div>${fish?`<div class="pet-stage-aquarium"><div class="pet-stage-fish" data-contest-fish="${a.subject}"></div><div class="pet-stage-gravel"></div></div>`:`<canvas class="pet-stage-dog" width="144" height="128" data-contest-dog="${a.subject}" aria-label="${esc(contestName(a))}"></canvas>`}
          <div class="pet-stage-reaction ${reacting&&!contestCue.success?"is-sweating":""}" role="status">${reacting&&!contestCue.success?`${root.UiPixelArt?.get("phaseWave")||""}${root.UiPixelArt?.get("rain")||""} あれれ…`:esc(cue)}</div><strong class="pet-stage-name">${esc(contestName(a))}</strong>
        </div>
        <p class="pet-stage-direction">${a.phase==="entrance"?`${esc(contestName(a))}が舞台へ入場。観客に挨拶しよう。`:a.phase==="judging"?"演技が終わった！観客の拍手と審査点を見て、結果発表へ。":trick?"ひとつずつ声をかけよう。成功率は芸の習熟度で決まるよ。":fish?a.detail:"呼びかけると相棒が近寄り、しっぽを振って応える。なつき度を観客が見守っている。"}</p>
        ${trick&&a.phase!=="entrance"?`<div class="pet-trick-commands" role="group" aria-label="犬に芸を指示">${P.TRICKS.map(t=>{const index=a.commands.indexOf(t);return `<button data-pet-trick="${t}" ${index>=0||a.phase!=="performance"?"disabled":""}><b>${t}${index>=0?` ${a.marks[index]?"○":"△"}`:""}</b><span class="pet-proficiency"><i style="width:${a.chance*100}%"></i></span><small>習熟 · 成功率 ${Math.round(a.chance*100)}%</small></button>`;}).join("")}</div>`:""}
        <div class="pet-contest-rivals" aria-label="ほかの参加者">${a.judges.map(j=>`<article><canvas width="96" height="128" ${["liao","asual","dancer"].includes(j.art)?`data-rival-art="${j.art}"`:`data-tournament-portrait="${j.art}"`} aria-hidden="true"></canvas>${fish?"":`<canvas width="80" height="72" data-contest-dog="${j.dogArt}" aria-hidden="true"></canvas>`}<span><b>${esc(j.owner)}${fish?"":` ＆ ${esc(j.dog)}`}</b><small>${fish?"飼育魚の出品者":esc(j.breed)}${a.phase==="judging"?` · 審査 ${j.score}点`:""}</small></span></article>`).join("")}</div>
        ${a.phase==="performance"&&trick?`<p>${a.commands.length}/5の芸を披露したよ。</p>`:btn("contest-next",a.phase==="entrance"?"舞台に立つ":a.phase==="performance"?fish?"泳ぎと成長を披露する":"相棒を呼んで応える": "審査結果を発表する")}`;
    }
    function render(sync=true){
      const nameInput=modal.querySelector('#petNickname'),selection=nameInput&&document.activeElement===nameInput?[nameInput.selectionStart,nameInput.selectionEnd]:null;
      const previousScroll=modal.querySelector('.pet-fish-roster')?.scrollLeft||0;
      root.ShuCompactUI?.release(modal);
      modal.classList.toggle("journal-ui",mode==="aquarium"||mode==="notebook");
      if(focus&&!P.residents(s).some(a=>a.uid===s.petLife.selected))focus=false;
      if(!focus||mode!=="aquarium")closeView=halfSpeed=held=false;
      modal.classList.toggle("pet-boarding-mode",mode==="shop"&&tab==="boarding");
      pause();if(sync)P.sync(s,ctx.catalog,ctx.day());modal.classList.toggle("pet-notebook",mode==="notebook");modal.classList.toggle("pet-zoomed",mode==="aquarium"&&zoom);modal.classList.toggle("pet-aquarium",mode==="aquarium");
      modal.innerHTML=`<div class="pet-shell" ${naming?"inert":""}>${header()}<p class="pet-message ${message&&message===discoveryMessage?'pet-discovery':''}" role="status" ${!message||panel==="race-treats"?"hidden":""}>${esc(message)}</p><div class="pet-content">${mode==="notebook"?notebook():mode==="aquarium"?tank():shop()}</div></div>${naming?nameEditor():""}`;
      if(focus&&mode==="aquarium")syncObservation();
      ctx.paintRivals();ctx.paintVillagers?.();
      paintContest();
      if(mode==="aquarium")for(const f of P.residents(s))ctx.prepareFish?.(f.species);
      for(const el of modal.querySelectorAll("[data-pet-preview]")){ctx.prepareFish?.(el.dataset.petPreview);ctx.drawFish(el,el.dataset.petPreview,0);}
      for(const el of modal.querySelectorAll("[data-pet-card-art]")){
        const f=allFish().find(a=>a.uid===el.dataset.petCardArt);if(f){ctx.prepareFish?.(f.species);ctx.drawFish(el,f.species,0,null,f);}
      }
      paintSpecimens();
      const roster=modal.querySelector('.pet-fish-roster'),selectedCard=roster?.querySelector('[aria-pressed="true"]');
      if(roster&&selectedCard){
        roster.scrollLeft=previousScroll;
        const r=roster.getBoundingClientRect(),b=selectedCard.getBoundingClientRect();
        if(b.left<r.left)roster.scrollLeft+=b.left-r.left;
        else if(b.right>r.right)roster.scrollLeft+=b.right-r.right;
      }
      root.ShuCompactUI?.pet(modal,{enabled:mode==="shop"&&!s.petLife.contest&&tab!=="boarding",tab,buybackTank,food:s.petLife.food,onLayout:paintSpecimens});
      clearTimeout(toastTimer);if(message)toastTimer=setTimeout(()=>{message="";modal.querySelector(".pet-message")?.setAttribute("hidden","");},4500);
      if(panel)modal.querySelector('.pet-sheet [data-pet-action="panel-close"]')?.focus({preventScroll:true});
      else if(restoreFocus){restoreFocus=false;(modal.querySelector(`[data-pet-action="${panelReturn}"]`)||modal.querySelector('[data-pet-action="tanks"]'))?.focus({preventScroll:true});}
      if(live())start();
      ctx.presentationChanged?.();
      announceDiscovery();announceNotebook();
      if(noteFocus){modal.querySelector(noteFocus)?.focus({preventScroll:true});noteFocus=null;}
      if(naming){const input=modal.querySelector('#petNickname');input?.focus({preventScroll:true});if(selection)input?.setSelectionRange(...selection);}
    }
    function paintSpecimens(){
      for(const el of modal.querySelectorAll("[data-pet-specimen]")){
        const f=allFish().find(a=>a.uid===el.dataset.petSpecimen);if(!f)continue;
        const box=el.parentElement.getBoundingClientRect(),ratio=ctx.ratio(f.species)||2;
        const dims=root.ShuAquariumLife.specimenDimensions(f,spec(f.species),box.width||180,box.height||90,ratio);
        el.style.width=`${dims.width}px`;el.style.height=`${dims.height}px`;
        ctx.prepareFish?.(f.species);ctx.drawFish(el,f.species,0,null,f);
      }
    }
    function paintContest(){
      const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,time=reduced?0:elapsed;
      const active=s.petLife.contest,reacting=contestCue&&elapsed-contestCue.at<1.8;
      for(const el of modal.querySelectorAll("[data-contest-dog]")){
        ctx.drawContestDog?.(el,el.dataset.contestDog,{trick:reacting?contestCue.trick:null,success:reacting?contestCue.success:null,elapsed:reduced?0:elapsed-(contestCue?.at||0),phase:active?.phase});
      }
      for(const el of modal.querySelectorAll("[data-contest-fish]")){
        const species=el.dataset.contestFish;
        const specimen=s.petLife.fish.find(f=>f.uid===active?.participant&&f.species===species);
        const pose=root.ShuAquariumLife.inspection(species,time,reduced);
        ctx.drawFish(el,species,pose.swimFrame,pose,specimen);
        el.style.left=pose.x+"%";
        el.style.transform=`translate(-50%,-50%) scaleX(${pose.flip})`;
      }
      const stage=modal.querySelector(".pet-live-stage");
      if(stage){stage.classList.toggle("is-cheering",!!reacting&&contestCue.success);stage.classList.toggle("is-puzzled",!!reacting&&!contestCue.success);}
    }
    // A tank rebuild replaces its stage. Keep the three nodes per fish
    // with that stage, instead of searching the whole modal every frame.
    const residentsByStage=new WeakMap();
    function residentNodes(stage){
      let slots=residentsByStage.get(stage);
      if(!slots){
        slots=new Map();
        for(const el of stage.querySelectorAll("[data-pet-fish]"))slots.set(el.dataset.petFish,{el});
        for(const target of stage.querySelectorAll("[data-pet-inspect]")){
          const slot=slots.get(target.dataset.petInspect);
          if(slot)slot.target=target;
        }
        for(const pellet of stage.querySelectorAll("[data-pet-pellet]")){
          const slot=slots.get(pellet.dataset.petPellet);
          if(slot)slot.pellet=pellet;
        }
        residentsByStage.set(stage,slots);
      }
      return slots;
    }
    function paint(now){
      frame=0;if(!live()||document.hidden){stop({preserveBoarding:live()&&document.hidden});return;}
      const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
      const group=P.residents(s);
      // Allow for fractional frame times on 60/120 Hz displays. A close
      // view gets 30 poses per second, a large school at most 20.
      const observing=mode==="aquarium"&&focus,paused=observing&&held;
      const interval=mode==="aquarium"&&(focus||group.length<=6)?1000/30:50;
      if(!lastPaint||now-lastPaint>=interval-1){
        const delta=lastPaint?Math.min(100,now-lastPaint):0;
        if(!paused)elapsed+=delta*(observing&&halfSpeed?.0005:.001);
        lastPaint=now;
        paintContest();
        const stage=modal.querySelector("#petTankStage"),inspectStage=modal.querySelector("#petInspectStage");
        if(group.length&&stage){
          const box=stage.getBoundingClientRect(),poses=root.ShuAquariumLife.layout(group,ctx.catalog,box.width,box.height,elapsed,ctx.ratio,feeding,reduced,root.ShuFishArt?.pose).poses;
          if(!reduced)root.ShuTownRewards?.school(group,poses,box,elapsed,feeding);
          const slots=residentNodes(stage);
          for(const [i,pose] of poses.entries()){
            const slot=slots.get(pose.uid);if(!slot)continue;
            const {el,target,pellet}=slot;
            el.style.width=`${pose.width}px`;el.style.height=`${pose.height}px`;el.style.left=`${pose.x}px`;el.style.top=`${pose.y}px`;
            el.style.transform=`translate(-50%,-50%) scaleX(${pose.flip})`;
            el.style.opacity=pose.depth;el.style.zIndex=String(5+Math.round(pose.y));
            if(target){target.style.width=`${Math.max(44,pose.width)}px`;target.style.height=`${Math.max(44,pose.height)}px`;
              target.style.left=`${pose.x}px`;target.style.top=`${pose.y}px`;target.style.zIndex=String(260+Math.round(pose.y));
              target.style.setProperty("--marker-width",`${Math.max(16,Math.min(36,pose.width*.55))}px`);
              target.style.setProperty("--marker-height",`${Math.max(12,Math.min(24,pose.height*.8))}px`);
              target.classList.toggle("is-small",pose.width<28);}
            el.classList.toggle("pet-biting",pose.bite);
            if(pellet){pellet.hidden=!pose.food; if(pose.food){pellet.style.left=`${pose.food.x}px`;pellet.style.top=`${pose.food.y}px`;}}
            if(group.length>6)pose.crowded=true;
            ctx.drawFish(el,pose.species,pose.swimFrame,pose,group[i]);
            lastPoses[pose.uid]={x:pose.x,y:pose.y,yaw:pose.yaw,course:pose.course};
          }
          if(feeding){
            const age=elapsed-feeding.at;
            feeding.ids.forEach((id,i)=>{if(age>=root.ShuAquariumLife.biteTime(i,feeding.ids.length)&&!feeding.heard.has(id)){feeding.heard.add(id);ctx.feedSound?.();}});
            if(age>root.ShuAquariumLife.feedDuration)feeding=null;
          }
          stage.style.setProperty("--water-haze",String((100-Math.min(...group.map(f=>f.water)))/450));
        }else if(group.length&&inspectStage){
          const f=P.selected(s),el=modal.querySelector("#petInspectFish"),box=inspectStage.getBoundingClientRect();
          if(f&&el&&box.width&&box.height){
            const ratio=Math.max(.6,ctx.ratio(f.species)||2);
            const normal=root.ShuAquariumLife.specimenDimensions(f,spec(f.species),box.width,box.height,ratio);
            const pose=root.ShuAquariumLife.inspection(f.species,elapsed,reduced);
            // Leave the lower edge clear of the playback controls. In close
            // view the camera follows a little of the fish's lateral motion.
            const shallow=box.height<200;
            inspectStage.classList.toggle("is-shallow",shallow);
            const reach=shallow?box.height*.82:Math.min(box.height*.80,box.height-72);
            const span=shallow?Math.max(1,box.width-124):box.width*.88;
            const width=closeView?Math.max(normal.width,Math.min(672,span,reach*ratio)):normal.width;
            if(closeView||shallow){
              pose.x=50+(pose.x-50)*(shallow?.30:.56);
              pose.y=50-(shallow?0:Math.min(9.5,1900/box.height))+(pose.y-43)*.5;
            }
            el.style.width=`${width}px`;el.style.height=`${width/ratio}px`;
            el.style.transform=`translate(-50%,-50%) scaleX(${pose.flip})`;
            el.style.left=`${pose.x}%`;el.style.top=`${pose.y}%`;
            ctx.drawFish(el,f.species,pose.swimFrame,pose,f);
            inspectStage.style.setProperty("--water-haze",String((100-f.water)/450));
          }
        }
      }
      const showFish=mode==="shop"&&tab==="contests"&&s.petLife.contest?.kind==="fish";
      if(!reduced&&!paused&&(showFish||mode==="aquarium"&&group.length))frame=requestAnimationFrame(paint);
    }
    function start(){if(frame||!live()||document.hidden)return;lastPaint=0;frame=requestAnimationFrame(paint);}
    modal.onclick=event=>{
      const b=event.target.closest("button");if(!b||b.disabled||!live())return;
      if(naming){if(b.dataset.petAction==="nickname-cancel")finishName();return;}
      if(b.dataset.observe){observe(b.dataset.observe);return;}
      if(b.dataset.petName){const f=allFish().find(a=>a.uid===b.dataset.petName);if(f){naming={uid:f.uid,value:P.nickname(f),error:""};composingNickname=false;render();}return;}
      if(mode==="notebook" && b.dataset.aqNoteFilter){
        noteFilter=b.dataset.aqNoteFilter;noteUid=null;
        const first=notebookRows()[0];
        noteSpecies=first?.id||null;noteFocus='[data-aq-note-filter="'+noteFilter+'"]';render();return;
      }
      if(mode==="notebook" && b.dataset.aqNotePage){
        const rows=notebookRows(),page=notebookPage(rows)+Number(b.dataset.aqNotePage);
        noteSpecies=rows[page*notebookPageSize]?.id||null;noteUid=null;noteFocus=noteSpecies?'[data-notebook-species="'+noteSpecies+'"]':null;render();return;
      }
      if(b.dataset.notebookSpecies){noteSpecies=b.dataset.notebookSpecies;noteUid=null;noteFocus=`[data-notebook-species="${noteSpecies}"]`;render();return;}
      if(b.dataset.notebookFish){noteUid=b.dataset.notebookFish;noteFocus=`[data-notebook-fish="${noteUid}"]`;render();return;}
      if(b.dataset.petTank!==undefined){chooseTank(Number(b.dataset.petTank));return;}
      if(b.dataset.petMoveTarget!==undefined){moveTank=Number(b.dataset.petMoveTarget);rehomeId=null;render();return;}
      if(b.dataset.petPanelTab){panel=b.dataset.petPanelTab;rehomeId=null;render();return;}
      if(b.dataset.petTrick){const result=P.commandTrick(s,b.dataset.petTrick);if(result.ok){contestCue={...result,at:elapsed};message=`${result.trick} ${result.success?"成功！観客が拍手！":"うまくいかなかった。次の芸で取り戻そう。"}`;changed();render();}return;}
      if(b.dataset.petTab){tab=b.dataset.petTab;buybackId=null;buybackTank=null;boardingUid=null;boardingTank=null;message="";render();return;}
      if(["all","fresh","sea"].includes(b.dataset.petWater)){waterFilter=b.dataset.petWater;message="";render();return;}
      if(b.dataset.petCourse){course=b.dataset.petCourse;render();return;}
      if(mode==="shop"&&tab==="supplies"&&(b.dataset.petAction==="shark-tank"||b.dataset.petBuyShark)){
        const result=b.dataset.petAction==="shark-tank"?P.buySharkTank(s,ctx.persist||changed):P.buySharkSupply(s,b.dataset.petBuyShark,ctx.persist||changed);
        if(result.ok){ctx.refreshHud?.();if(b.dataset.petAction==="shark-tank")waterFilter="sea";}
        message=result.message;render(result.ok);return;
      }
      if(b.dataset.petAction==="shark-toy"&&mode==="aquarium"&&panel==="race-treats"){
        const result=P.giveSharkToy(s,s.petLife.selected,ctx.day(),ctx.persist||changed);
        message=result.message;render(result.ok);return;
      }
      if(b.dataset.petBuyTreat&&mode==="shop"&&tab==="supplies"){
        const result=P.buyRaceTreat(s,b.dataset.petBuyTreat,ctx.persist||changed);
        if(result.ok)ctx.refreshHud?.();
        message=result.message;render(result.ok);return;
      }
      if(b.dataset.petTreat&&mode==="aquarium"&&panel==="race-treats"){
        const result=P.giveRaceTreat(s,s.petLife.selected,b.dataset.petTreat,ctx.day(),ctx.persist||changed);
        message=result.message;render(result.ok);return;
      }
      if(b.dataset.petWild && mode==='shop' && tab==='fish'){
        const result=P.acquireWild(s,b.dataset.wildSpecies,Number(b.dataset.petWild),ctx.catalog,ctx.day(),s.petLife.selectedTank,ctx.persist||changed);
        message=result.message;if(result.ok)ctx.refreshHud?.();render();return;
      }
      if(b.dataset.petBuy){const result=P.acquire(s,b.dataset.petBuy,ctx.catalog,ctx.day(),s.petLife.selectedTank);message=result.message;if(result.ok)changed();render();return;}
      if(b.dataset.petInspect){inspect(b.dataset.petInspect);return;}
      if(mode==="shop"&&tab==="boarding"){
        if(["deposit","withdraw"].includes(b.dataset.petBoardingView)){boardingPage=0;boardingHelp=false;boardingView=b.dataset.petBoardingView;boardingUid=null;boardingTank=null;message="";noteFocus=`[data-pet-boarding-view="${boardingView}"]`;render();return;}
        if(b.dataset.petBoardingSpecies){boardingPage=0;boardingSpecies=b.dataset.petBoardingSpecies;boardingUid=null;boardingTank=null;noteFocus=`[data-pet-boarding-species="${boardingSpecies}"]`;render();return;}
        if(b.dataset.petBoardingFish){const source=boardingView==="deposit"?s.petLife.fish:s.petLife.boarded||[];boardingUid=source.some(f=>f.uid===b.dataset.petBoardingFish)?b.dataset.petBoardingFish:null;boardingTank=null;noteFocus="#petBoardingHeading";render();return;}
      }
      if(b.dataset.petBuybackTank!==undefined){const tank=Number(b.dataset.petBuybackTank);if(buybackTanks().includes(tank)){buybackTank=tank;buybackId=null;render();}return;}
      if(b.dataset.petBuyback){buybackId=P.residents(s,buybackTank).some(f=>f.uid===b.dataset.petBuyback&&!P.isLegend(spec(f.species)))?b.dataset.petBuyback:null;render();return;}
      if(b.dataset.petNushi){const result=P.acquire(s,b.dataset.petNushi,ctx.catalog,ctx.day());message=result.message;if(result.ok)changed();render();return;}
      const action=b.dataset.petAction;
      if(action==="notebook-receive"){if(N.canReceive(s,ctx.catalog)&&N.grant(s,ctx.catalog,ctx.day(),"existing")){changed();render();}return;}
      if(action==="notebook"){if(!N.owned(s))return;noteReturn=mode;mode="notebook";panel=null;focus=false;zoom=false;message="";render();modal.querySelector('[data-notebook-species][aria-pressed="true"]')?.focus({preventScroll:true});return;}
      if(action==="notebook-back"){returnFromNotebook();return;}
      if(["tanks","records","manage","help","race-treats"].includes(action)){panel=action;panelReturn=action;rehomeId=null;message="";render();return;}
      if(action==="panel-close"){panel=null;rehomeId=null;restoreFocus=true;render();return;}
      if(action==="tank-prev"||action==="tank-next"){const tanks=P.tankIds(s),index=tanks.indexOf(s.petLife.selectedTank);chooseTank(tanks[(index+(action==="tank-prev"?-1:1)+tanks.length)%tanks.length]);return;}
      if(action==="focus-selected"){inspect(s.petLife.selected);return;}
      if(["shop","shark-supplies","legend-shop"].includes(action)){
        // All shortcuts from the tank share the same opening condition as the front door.
        if(ctx.shopReady?.()===false){
          panel=null;focus=false;zoom=false;
          message="アスアルの店は準備中。サムの店で旅の通行証を買うと開店するよ。";
          render();return;
        }
        mode="shop";tab=action==="shop"?"fish":action==="shark-supplies"?"supplies":"legends";
        panel=null;focus=false;zoom=false;message="";render();return;
      }
      if(mode==="shop"&&tab==="boarding"&&["boarding-help","boarding-help-close"].includes(action)){boardingHelp=action==="boarding-help";noteFocus=boardingHelp?'[data-pet-action="boarding-help-close"]':'[data-pet-action="boarding-help"]';render();return;}
      if(mode==="shop"&&tab==="boarding"&&["boarding-prev","boarding-next"].includes(action)){boardingPage+=action==="boarding-next"?1:-1;noteFocus=".pet-boarding-pager span";render();modal.querySelector('.pet-boarding-pager span')?.setAttribute('tabindex','-1');modal.querySelector('.pet-boarding-pager span')?.focus({preventScroll:true});return;}
      if(action==="boarding-cancel"){boardingReturnToList();return;}
      if(action==="boarding-confirm"||action==="boarding-withdraw-confirm"){
        if(boardingBusy||mode!=="shop"||tab!=="boarding"||!boardingUid)return;
        const deposit=action==="boarding-confirm",source=deposit?s.petLife.fish:s.petLife.boarded||[];
        if(deposit!==(boardingView==="deposit")||!source.some(f=>f.uid===boardingUid))return;
        // The UID and destination are revalidated by the atomic core operation.
        // It owns persistence and rollback: do not call changed() a second time.
        boardingBusy=true;let succeeded=false;
        try{
          const result=deposit?P.boardFish(s,boardingUid,ctx.catalog,ctx.day(),ctx.persist||changed):P.withdrawFish(s,boardingUid,boardingTank,ctx.catalog,ctx.day(),ctx.persist||changed);
          message=result.message;succeeded=result.ok;
          if(result.ok){boardingUid=null;boardingTank=null;noteFocus=`[data-pet-boarding-view="${boardingView}"]`;}
        }finally{boardingBusy=false;}
        render(succeeded);return;
      }
      if(action==="buyback-cancel"){buybackId=null;render();return;}
      if(action==="buyback-tanks"){buybackId=null;buybackTank=null;render();return;}
      if(action==="buyback-confirm"){
        if(buybackTank===null||!P.residents(s,buybackTank).some(f=>f.uid===buybackId))return;
        const result=P.buyBack(s,buybackId,ctx.catalog,ctx.day());buybackId=null;message=result.message;
        if(result.ok)changed();render();
        if(result.ok)root.ShuTownRewards?.credit(result.price,s.soundEnabled);
        return;
      }
      if(action==="rehome"){rehomeId=P.selected(s)?.uid||null;render();return;}
      if(action==="rehome-cancel"){rehomeId=null;render();return;}
      if(action==="rehome-confirm"){
        if(!rehomeId||rehomeId!==s.petLife.selected)return;
        const result=P.rehome(s,rehomeId,ctx.catalog,ctx.day());rehomeId=null;message=result.message;
        if(result.ok){feeding=null;focus=false;panel=null;ctx.stopFeedSound?.();changed();}render();return;
      }
      rehomeId=null;
      if(action==="close"){stop();ctx.close();return;}
      if(action==="aquarium"){mode="aquarium";panel=null;focus=false;zoom=false;message="";render();return;}
      if(action==="focus-close"){focus=false;message="";render();return;}
      if(action==="zoom"){feeding=null;zoom=!zoom;render();return;}
      if(action==="move"){if(!Number.isInteger(moveTank))return;const result=P.moveFish(s,s.petLife.selected,moveTank,ctx.catalog,ctx.day());message=result.message;if(result.ok){feeding=null;focus=false;panel=null;changed();}render();return;}
      if(action==="feed"||action==="water"){
        const result=P.care(s,s.petLife.selected,action,ctx.day(),ctx.catalog);message=result.message;if(result.ok)changed();render();
        if(result.ok){
          if(action==="feed"){
            if(matchMedia("(prefers-reduced-motion: reduce)").matches)ctx.feedSound?.();
            else feeding={ids:result.fed,at:elapsed,origins:{...lastPoses},heard:new Set()};
          }else modal.querySelector("#petTankStage")?.classList.add("pet-cleaning");
        }return;
      }
      if(action==="nushi"){const result=P.acquire(s,"nushi",ctx.catalog,ctx.day());message=result.message;if(result.ok)changed();render();return;}
      if(action==="food-1"||action==="food-10"){
        const count=action==="food-1"?1:10;
        const ok=P.buyFood(s,count);message=ok?`魚のエサを${count*10}食買った。`:"お金かエサ袋の空きが足りないよ。";if(ok)changed();render();return;
      }
      if(action==="tank"){
        const result=P.buyTank(s);message=result.message;if(result.ok)changed();render();return;
      }
      if(action==="contest-next"){const result=P.advanceContest(s);message=result.result?"審査が終わったよ。順位と観客の評価を見てみよう。":s.petLife.contest?.phase==="performance"?"舞台へどうぞ！":result.message||"観客の審査が始まるよ。";if(result.ok){contestCue={success:true,trick:null,at:elapsed};changed();}render();return;}
      if(action==="enter"){
        const result=P.beginContest(s,kind,course,participant,ctx.day(),ctx.catalog,ctx.dogs);
        message=result.ok?"受付完了。相棒と舞台へ行こう！":result.message;
        if(result.ok)changed();render();
        modal.querySelector(".pet-contest-result")?.scrollIntoView?.({block:"nearest",behavior:"auto"});
      }
    };
    modal.onchange=event=>{
      const el=event.target;if(!live())return;rehomeId=null;
      if(el.id==="petShopSection"&&mode==="shop"&&tab==="boarding"){boardingHelp=false;boardingUid=null;boardingTank=null;message="";if(el.value==="aquarium"){mode="aquarium";noteFocus='[data-pet-action="tanks"]';}else{tab=el.value;noteFocus=tab==="boarding"?'#petShopSection':`[data-pet-tab="${tab}"]`;}render();return;}
      if(el.id==="petBoardingSpecies"&&mode==="shop"&&tab==="boarding"){boardingSpecies=el.value;boardingPage=0;boardingUid=null;boardingTank=null;boardingHelp=false;noteFocus="#petBoardingSpecies";render();return;}
      if(el.id==="petTankSelect"){feeding=null;focus=false;zoom=false;P.selectTank(s,Number(el.value));message="";changed();render();}
      else if(el.id==="petBoardingTank"&&mode==="shop"&&tab==="boarding"){boardingTank=el.value!==""&&Number.isInteger(Number(el.value))?Number(el.value):null;noteFocus="#petBoardingTank";render();}
      else if(el.id==="petFishSelect")inspect(el.value);
      else if(el.id==="petContestKind"&&P.kinds[el.value]){kind=el.value;render();}
      else if(el.id==="petContestParticipant"){participant=el.value;render();}
    };
    modal.onkeydown=event=>{
      if(naming){
        event.stopPropagation();if(event.isComposing||composingNickname||event.keyCode===229)return;
        if(event.key==="Escape"){event.preventDefault();finishName();return;}
        if(event.key==="Tab"){const items=[...modal.querySelectorAll('.pet-name-dialog input,.pet-name-dialog button')].filter(el=>!el.disabled&&el.getClientRects().length),first=items[0],last=items.at(-1);if(first&&(!items.includes(document.activeElement)||(event.shiftKey&&document.activeElement===first)||(!event.shiftKey&&document.activeElement===last))){event.preventDefault();(event.shiftKey?last:first).focus({preventScroll:true});}}
        return;
      }
      if(mode==="notebook"){
        if(event.key==="Escape"||(event.key==="x"&&!event.target.closest('input,select,textarea'))){event.preventDefault();event.stopPropagation();returnFromNotebook();return;}
        if(event.key==="Tab"){const items=[...modal.querySelectorAll('button:not([disabled])')].filter(el=>el.getClientRects().length),first=items[0],last=items.at(-1);if(first&&(!modal.contains(document.activeElement)||(event.shiftKey&&document.activeElement===first)||(!event.shiftKey&&document.activeElement===last))){event.preventDefault();(event.shiftKey?last:first).focus({preventScroll:true});}}
        return;
      }
      if(mode==="shop"&&tab==="boarding"&&boardingHelp&&event.key==="Escape"){event.preventDefault();event.stopPropagation();boardingHelp=false;noteFocus='[data-pet-action="boarding-help"]';render();return;}
      if(mode==="shop"&&tab==="boarding"&&boardingUid&&event.key==="Escape"){
        event.preventDefault();event.stopPropagation();boardingReturnToList();return;
      }
      if(!panel)return;
      if(event.key==="Escape"){event.preventDefault();event.stopPropagation();panel=null;rehomeId=null;restoreFocus=true;render();return;}
      if(event.key!=="Tab")return;
      const sheet=modal.querySelector(".pet-sheet"),items=[...sheet.querySelectorAll('button:not([disabled]),select:not([disabled])')].filter(el=>el.getClientRects().length),first=items[0],last=items.at(-1);
      if(!first)return;
      if(!sheet.contains(document.activeElement)||(event.shiftKey&&document.activeElement===first)||(!event.shiftKey&&document.activeElement===last)){event.preventDefault();(event.shiftKey?last:first).focus({preventScroll:true});}
    };
    modal.oninput=event=>{if(naming&&event.target.id==="petNickname"){naming.value=event.target.value;if(naming.error){naming.error="";const notice=modal.querySelector('#petNameError');if(notice){notice.textContent="";notice.hidden=true;}}}};
    modal.addEventListener("compositionstart",event=>{if(event.target.id==="petNickname")composingNickname=true;});
    modal.addEventListener("compositionend",event=>{if(event.target.id==="petNickname"){composingNickname=false;if(naming)naming.value=event.target.value;}});
    modal.onsubmit=event=>{if(event.target.id==="petNameForm"){event.preventDefault();event.stopPropagation();saveName();}};
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change",()=>{
      if(live()&&focus){syncObservation();pause();start();}
    });
    document.addEventListener("visibilitychange",()=>document.hidden?stop({preserveBoarding:true}):start());
    window.addEventListener("pagehide",stop);
    window.addEventListener("resize",()=>{if(live()){if(mode==="shop"&&tab==="boarding"){
      // Rendering replaces the controls. Keep the same keyboard target, including
      // a fish whose page changes, so Escape still reaches the boarding handler.
      const active=modal.contains(document.activeElement)?document.activeElement:null;
      const attribute=active&&["id","data-pet-action","data-pet-boarding-view","data-pet-boarding-fish"].find(name=>active.hasAttribute(name));
      const value=attribute&&active.getAttribute(attribute),pager=active?.matches('.pet-boarding-pager span');
      render(false);
      const target=attribute?[...modal.querySelectorAll(`[${attribute}]`)].find(el=>el.getAttribute(attribute)===value):pager?modal.querySelector('.pet-boarding-pager span'):null;
      if(target){if(pager)target.tabIndex=-1;target.focus({preventScroll:true});
        if(document.activeElement!==target){const status=modal.querySelector('.pet-boarding-pager span');if(status){status.tabIndex=-1;status.focus({preventScroll:true});}}
      }return;
    }paintSpecimens();if(mode==="aquarium"){stop();start();}}});
    return {open,render,stop,generationOf:f=>generationNumber(f,missingIdentities.get(f.uid)),get mode(){return mode;},get active(){return live();},
      get music(){return live()&&mode==="shop"&&tab==="contests"?(kind==="fish"?"contest-fish":"contest-pet"):null;}};
  }
  root.ShuPetUI={create,identityLabels};
})(typeof globalThis!=="undefined"?globalThis:this);
