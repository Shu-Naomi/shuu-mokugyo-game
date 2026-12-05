/* The Sam counter keeps one shelf, one checkout, and the existing game transactions. */
(function (root) {
  'use strict';
  const categories = [
    { id: 'bait', name: '釣り餌', groups: [{ id: 'bait', name: '釣り餌' }] },
    { id: 'tackle', name: '釣具', groups: [{id:'rods',name:'釣り竿'}, {id:'hooks',name:'ハリ'}, {id:'lures',name:'ルアー'}] },
    { id: 'wear', name: '身支度', groups: [{id:'hands',name:'手装備'}, {id:'feet',name:'靴'}] },
    { id: 'dog', name: '犬用品', groups: [{id:'dogTreats',name:'おやつ'}, {id:'dogToys',name:'おもちゃ'}] },
  ];
  const expensive = 50000;
  const counters = new WeakMap();
  const number = value => value.toLocaleString('ja-JP');
  const yen = value => number(value) + '円';
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const pressed = yes => ' aria-pressed="' + yes + '"';
  function icon(kind, id, type) {
    return kind === 'category' ? root.ShuJournalIcons.category(id) : root.ShuJournalIcons.item(id, type);
  }
  function isFavorite(state,type,id) {
    const list=state?.journalItemFavorites;
    return Array.isArray(list) && list.includes(type+':'+id);
  }
  function toggleFavorite(state,type,id,save) {
    const key=type+':'+id;
    const list=Array.isArray(state.journalItemFavorites)?state.journalItemFavorites:[];
    state.journalItemFavorites=list.includes(key)?list.filter(value=>value!==key):[...list,key];
    return save();
  }
  function shelfItems(ui) {
    return ui.ctx.items.filter(p=>p.group===ui.group && (!ui.favoritesOnly || isFavorite(ui.ctx.state,p.type,p.id)));
  }
  function setup(scope) {
    const panel = scope.querySelector('.shop-panel');
    const book = scope.ownerDocument.createElement('section');
    book.className = 'journal-sam journal-ui';
    book.setAttribute('aria-label','サムの釣具屋');
    book.innerHTML =
      '<header class="journal-header"><h2>サムの釣具屋</h2><span class="journal-wallet"></span><button type="button" data-journal-services aria-expanded="false">サムと話す</button></header>' +
      '<nav class="journal-tabs" aria-label="売り場"></nav>' +
      '<div class="journal-workbench"><section class="journal-catalog" aria-label="商品一覧">' +
      '<div class="journal-shelf-heading"><span class="journal-path"></span><nav class="journal-groups" aria-label="品物の種類"></nav><button type="button" class="journal-filter" data-journal-filter aria-label="この売り場のお気に入りだけ表示" aria-pressed="false">しおりのみ</button></div>' +
      '<div class="journal-products" role="group" aria-label="商品を選ぶ"></div><nav class="journal-pager" aria-label="商品のページ"></nav></section>' +
      '<section class="journal-checkout" aria-label="選んだ商品と会計">' +
      '<div class="journal-detail"></div><div class="journal-quantity"><div class="journal-presets" role="group" aria-label="購入数量の候補"></div>' +
      '<label class="journal-custom-quantity"><span></span><input type="number" class="journal-input" min="1" max="100" step="1" inputmode="numeric" data-journal-quantity aria-label="購入数量を数値で指定"></label></div>' +
      '<div class="journal-receipt"></div><div class="journal-payment"><button type="button" class="journal-buy" data-journal-buy>購入する</button>' +
      '<button type="button" data-journal-cancel hidden>やめる</button></div><span class="journal-notice" role="status" aria-live="polite"></span></section></div>' +
      '<section class="journal-services" aria-label="サムに相談" hidden></section>';
    const find = cls => book.querySelector(cls);
    find('.journal-filter').insertAdjacentHTML('afterbegin',icon('category','favorites'));
    find('.journal-header').append(panel.querySelector('button[data-close]'));
    const extras = find('.journal-services');
    for (const node of panel.querySelectorAll('#shopDialogue,#samWeatherHint,#samStoryLine,#samStoryOffer,.rival-shop-actions,#tournamentOffer,#practiceOffer')) extras.append(node);
    panel.prepend(book);
    scope.classList.add('journal-store');
    find('.journal-presets').innerHTML=[1,5,10,50,100].map(v=>'<button type="button" data-journal-preset="'+v+'">'+v+'</button>').join('');
    const shortScreen = root.matchMedia('(orientation: landscape) and (max-height: 345px)');
    const narrow = root.matchMedia('(orientation: landscape) and (max-width: 655px)');
    const ui = {
      narrow, size:shortScreen.matches?4:6, scope, book, find, category:'bait', group:'bait', page:0, selected:null, quantity:'1',
      locations: new Map(), groups: new Map(), favoritesOnly:false, services:false, confirm:false, purchasing:false, cooling:new Set(), notice:'',
    };
    narrow.addEventListener('change',()=>{
      if(!ui.ctx)return;
      if(narrow.matches && ui.category!=='bait')ui.favoritesOnly=false;
      showSelectedPage();paint(ui);
    });
    shortScreen.addEventListener('change',e=>{
      ui.size=e.matches?4:6;
      if(!ui.ctx)return;
      showSelectedPage();paint(ui);
    });
    function showSelectedPage() {
      const index=shelfItems(ui).findIndex(p=>p.id===ui.selected);
      if(index>=0)ui.page=Math.floor(index/ui.size);
    }
    function remember() {
      ui.groups.set(ui.category,ui.group);
      ui.locations.set(ui.group,{page:ui.page, selected:ui.selected, quantity:ui.quantity});
    }
    function showGroup(group) {
      if(group!==ui.group)ui.favoritesOnly=false;
      ui.group=group;
      Object.assign(ui,{page:0,selected:null,quantity:'1'},ui.locations.get(group));
      showSelectedPage();ui.confirm=false;ui.notice='';paint(ui);
    }
    function pick(id) {
      if (id !== ui.selected) { ui.selected=id;ui.quantity='1';ui.confirm=false;ui.notice=''; }
      paint(ui);
    }
    book.addEventListener('click', e => {
      const b=e.target.closest('button');
      if (!b || !book.contains(b) || b.disabled) return;
      const d=b.dataset;
      if (d.journalCategory) {
        remember();ui.category=d.journalCategory;
        showGroup(ui.groups.get(ui.category) || categories.find(c=>c.id===ui.category).groups[0].id);
      } else if ('journalFilter' in d) {
        ui.favoritesOnly=!ui.favoritesOnly;ui.confirm=false;ui.notice='';ui.page=0;
        showSelectedPage();paint(ui);
      } else if ('journalMark' in d) {
        const item=ui.ctx.items.find(p=>p.group===ui.group && p.id===ui.selected);
        if(!item)return;
        const saved=toggleFavorite(ui.ctx.state,item.type,item.id,ui.ctx.save);
        ui.confirm=false;
        ui.notice=isFavorite(ui.ctx.state,item.type,item.id)?'しおりに登録した':'しおりを外した';
        if(!saved)ui.notice+=' · 保存は再試行待ち';
        paint(ui);
      } else if (d.journalGroup) { remember();showGroup(d.journalGroup); }
      else if (d.journalItem) pick(d.journalItem);
      else if (d.journalPage) {
        ui.page+=Number(d.journalPage);
        const item=shelfItems(ui)[ui.page*ui.size];
        if(item)pick(item.id);
      } else if (d.journalPreset) {
        ui.quantity=d.journalPreset;ui.confirm=false;ui.notice='';payment(ui);
      } else if ('journalBuy' in d) {
        purchase(ui,e);
      } else if ('journalCancel' in d) {
        ui.confirm=false;ui.notice='';payment(ui);find('[data-journal-buy]').focus({preventScroll:true});
      } else if ('journalServices' in d) {
        ui.services=!ui.services;ui.confirm=false;ui.notice='';paint(ui);
      }
    });
    find('[data-journal-quantity]').addEventListener('input',e=>{
      ui.quantity=e.target.value;ui.confirm=false;ui.notice='';payment(ui,true);
    });
    book.addEventListener('keydown',e=>{
      if(e.target.matches('input') && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(e.key))e.stopPropagation();
      const row=e.target.closest('[data-journal-item]');
      if(!row)return;
      const list=shelfItems(ui), n=list.findIndex(p=>p.id===row.dataset.journalItem);
      const cols=getComputedStyle(find('.journal-products')).gridTemplateColumns.split(' ').length;
      const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols,PageUp:-ui.size,PageDown:ui.size}[e.key];
      if(offset==null && e.key!=='Home' && e.key!=='End')return;
      e.preventDefault();e.stopPropagation();
      const next=Math.max(0,Math.min(list.length-1,e.key==='Home'?0:e.key==='End'?list.length-1:n+offset));
      ui.page=Math.floor(next/ui.size);pick(list[next].id);
      find('[data-journal-item="'+list[next].id+'"]').focus({preventScroll:true});
    });
    counters.set(scope,ui);
    return ui;
  }
  function chip(items,key,active) {
    return items.map(item=>'<button type="button" data-journal-'+key+'="'+item.id+'"'+pressed(item.id===active)+'>'+
      icon('category',item.id)+'<span>'+escape(item.name)+'</span></button>').join('');
  }
  function paint(ui) {
    const {find,ctx}=ui;
    const active=ui.scope.ownerDocument.activeElement;
    const attr=active && [...active.attributes].find(a=>['data-journal-category','data-journal-group','data-journal-item','data-journal-page','data-journal-mark'].includes(a.name));
    const category=categories.find(c=>c.id===ui.category), group=category.groups.find(g=>g.id===ui.group);
    const items=shelfItems(ui);
    const filter=find('.journal-filter');
    // Leave the category labels and their full targets on one row on compact phones.
    filter.hidden=(ui.narrow.matches && category.groups.length>1) ||
      (!ui.favoritesOnly && ctx.items.filter(p=>p.group===ui.group).length<5);
    filter.setAttribute('aria-pressed',String(ui.favoritesOnly));
    const pages=Math.max(1,Math.ceil(items.length/ui.size));
    ui.page=Math.max(0,Math.min(pages-1,ui.page));
    const shown=items.slice(ui.page*ui.size,(ui.page+1)*ui.size);
    if(!shown.some(i=>i.id===ui.selected)){ui.selected=shown[0]?.id;ui.quantity='1';}
    const selected=shown.find(i=>i.id===ui.selected);
    find('.journal-wallet').textContent='所持金 '+yen(ctx.money);
    const services=find('[data-journal-services]');
    services.textContent=ui.services?'売り場へ':'サムと話す';
    services.setAttribute('aria-expanded',String(ui.services));
    find('.journal-services').hidden=!ui.services;
    find('.journal-workbench').hidden=ui.services;
    const tabs=find('.journal-tabs');
    tabs.hidden=ui.services;
    tabs.innerHTML=chip(categories,'category',category.id);
    const groups=find('.journal-groups');
    groups.hidden=category.groups.length===1;
    groups.innerHTML=groups.hidden?'':chip(category.groups,'group',group.id);
    find('.journal-path').textContent=category.name+(category.groups.length>1?' › '+group.name:'');
    const shelf=find('.journal-products');
    shelf.innerHTML=shown.map(p=>'<button type="button" class="journal-product" data-journal-item="'+p.id+'"'+pressed(p.id===ui.selected)+'>'+
      icon('item',p.id,p.type)+(isFavorite(ctx.state,p.type,p.id)?'<span class="journal-shelf-mark" role="img" aria-label="お気に入り">'+icon('category','favorites')+'</span>':'')+'<span class="journal-product-words"><b>'+escape(p.name)+'</b><small>'+
      (p.equipped?'装備中 · ':'')+(p.unique?(p.stock?'所持済み':'未所持'):'所持 '+number(p.stock)+'個')+'</small></span><em>'+yen(p.price)+'</em></button>').join('');
    if(!shown.length)shelf.innerHTML='<p class="journal-empty">この売り場には、しおりを付けた商品がありません。</p>';
    const pager=find('.journal-pager');
    pager.hidden=pages<=1;
    pager.innerHTML=pages<=1?'':'<button type="button" data-journal-page="-1" aria-label="前のページ"'+(ui.page===0?' disabled':'')+'>前へ</button><span>'+
      (ui.page+1)+' / '+pages+'</span><button type="button" data-journal-page="1" aria-label="次のページ"'+(ui.page===pages-1?' disabled':'')+'>次へ</button>';
    find('.journal-checkout').hidden=!selected;
    if(selected){
      const marked=isFavorite(ctx.state,selected.type,selected.id);
      const toggle='<button type="button" class="journal-mark" data-journal-mark=""'+pressed(marked)+' aria-label="'+
        escape(selected.name)+(marked?'をお気に入りから外す':'をお気に入りに登録')+'">'+icon('category','favorites')+
        '<span>'+(marked?'登録済':'しおり')+'</span></button>';
      find('.journal-detail').innerHTML=icon('item',selected.id,selected.type)+'<div><h3>'+escape(selected.name)+'</h3><p class="journal-description">'+escape(selected.desc)+
        '</p></div>'+toggle;
      payment(ui);
    }
    if(attr && !active.isConnected) {
      const replacement=find('['+attr.name+'="'+attr.value+'"]');
      (replacement && !replacement.disabled && !replacement.closest('[hidden]')?replacement:find('[data-journal-item][aria-pressed="true"]')||filter)?.focus({preventScroll:true});
    }
  }
  function quote(ui) {
    const p=ui.ctx.items.find(v=>v.group===ui.group && v.id===ui.selected);
    if(!p)return null;
    const count=p.unique?1:Number(ui.quantity);
    const valid=p.unique || (/^\d{1,3}$/.test(ui.quantity) && Number.isSafeInteger(count) && count>=1 && count<=100);
    const total=p.price*count;
    const allowed=valid && Number.isSafeInteger(total) && Number.isFinite(ui.ctx.money) && total<=ui.ctx.money && !(p.unique&&p.stock);
    return {p,count,units:count*p.units,total,valid,allowed,key:p.group+'/'+p.id};
  }
  function payment(ui,editing=false) {
    const q=quote(ui);
    if(!q)return;
    const {find}=ui, {p,count,valid,total,units}=q, unit=p.type==='bait'?'セット':'個';
    find('.journal-quantity').hidden=p.unique;
    for(const b of find('.journal-presets').querySelectorAll('button')) {
      b.setAttribute('aria-pressed',String(valid && count===Number(b.dataset.journalPreset)));
      b.setAttribute('aria-label',b.dataset.journalPreset+unit);
    }
    find('.journal-custom-quantity span').textContent=unit+'数';
    const input=find('[data-journal-quantity]');
    if(!editing)input.value=ui.quantity;
    input.setAttribute('aria-invalid',String(!valid));
    const rest=ui.ctx.money-total,owned=p.stock+units;
    const stockAfter=q.allowed?number(owned)+'個':p.unique&&p.stock?number(p.stock)+'個':'—';
    find('.journal-receipt').innerHTML='<div class="journal-pack"><span>'+(p.type==='bait'?'1セット '+p.units+'個':'1点')+' · '+yen(p.price)+'</span><b>'+
      (valid?(p.type==='bait'?count+'セット → ':'')+number(units)+'個':'数量を1〜100で指定')+'</b></div>'+
      '<div class="journal-stock"><span>所持数</span><b>'+number(p.stock)+' → '+stockAfter+'</b></div>'+
      '<div class="journal-total"><span>合計</span><strong>'+(valid?yen(total):'—')+'</strong></div>'+
      '<div class="journal-balance"><span>'+(valid&&rest<0?'不足額':'購入後の所持金')+'</span><b>'+(valid?yen(p.unique&&p.stock?ui.ctx.money:Math.abs(rest)):'—')+'</b></div>';
    const buy=find('[data-journal-buy]');
    const locked=ui.purchasing || ui.cooling.has(q.key);
    buy.disabled=!q.allowed||locked;
    buy.textContent=p.unique&&p.stock?'所持済み':ui.confirm?'この金額で確定':valid&&rest<0?'所持金不足':'購入する';
    find('[data-journal-cancel]').hidden=!ui.confirm;
    find('.journal-notice').textContent=ui.confirm?'高額購入 · '+p.name+' '+yen(total):ui.notice;
  }
  function purchase(ui,e) {
    const q=quote(ui);
    if(!q?.allowed || ui.services || !ui.scope.classList.contains('open') || e.detail>1 ||
        ui.purchasing || ui.cooling.has(q.key))return;
    if(q.total>=expensive && !ui.confirm){
      ui.confirm=true;ui.notice='';payment(ui);return;
    }
    ui.confirm=false;
    ui.purchasing=true;
    ui.find('[data-journal-buy]').disabled=true;
    try {
      const succeeded=ui.ctx.buy(q.p,q.count);
      ui.notice=succeeded?q.p.name+' '+q.units+'個を購入 · '+yen(q.total):'購入できませんでした';
      payment(ui);
      if(e.detail===0)ui.find('[data-journal-item][aria-pressed="true"]')?.focus({preventScroll:true});
    } finally {
      // The game rebuilds the counter synchronously during a purchase. Hold the
      // transaction lock throughout that rebuild, then suppress its trailing tap.
      ui.cooling.add(q.key);
      ui.purchasing=false;
      root.setTimeout(()=>{
        ui.cooling.delete(q.key);
        if(ui.book.isConnected)payment(ui);
      },450);
    }
  }
  function render(scope,ctx) {
    const ui=counters.get(scope)||setup(scope);
    ui.ctx=ctx;
    if(!scope.classList.contains('open')){ui.confirm=false;ui.notice='';}
    paint(ui);
  }
  function back(scope) {
    const ui=counters.get(scope);
    if(!ui || !scope.classList.contains('open') || (!ui.services && !ui.confirm))return false;
    const target=ui.services?'[data-journal-services]':'[data-journal-buy]';
    ui.services=false;ui.confirm=false;ui.notice='';paint(ui);
    ui.find(target).focus({preventScroll:true});
    return true;
  }
  root.ShuJournalShop={render,back,isFavorite,toggleFavorite};
})(globalThis);
