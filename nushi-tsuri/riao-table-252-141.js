(function(root){
  'use strict';
  const G=root.ShuRiaoLeague;
  const clone=data=>JSON.parse(JSON.stringify(data));
  const names={N:'N',R:'R',SR:'SR',SSR:'SSR',UR:'UR'};
  const skinName=k=>names[k]|| (k.startsWith('杯')?'大会限定':k.startsWith('@')?'記念札':k+'限定');
  // Draw the two card-only fish on a fixed pixel grid. No new entries in the fishing guide.
  function fishPrint(art,puffer){
    const canvas=art.ownerDocument.createElement('canvas');
    canvas.width=144;canvas.height=72;art.append(canvas);
    const g=canvas.getContext('2d');
    if(!g)return;
    const ink='#122335';
    function dot(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
    function fin(x,y,dx,dy,angle,fill){
      for(let step=0;step<dx;step++){
        const offset=Math.round(angle*step),n=Math.round(dy*(1-step/dx));
        dot(x+step,y+offset,1,n+1,ink);
        if(n>2&&step)dot(x+step,y+offset+1,1,n-1,step%4?fill:'#a4a87a');
      }
    }
    function disc(x,y,r,c){
      for(let t=-r;t<=r;t++){
        const d=Math.round(Math.sqrt(r*r-t*t));
        dot(x-d,y+t,2*d+1,1,c);
      }
    }
    const x0=puffer?32:11,y0=36,finColor=puffer?'#b48d39':'#62899a';
    for(let t=0;t<28;t++){
      const y=Math.round((puffer?12:17)*(1-t/31)),inner=puffer?0:Math.max(0,10-t);
      for(let j=-y;j<=y;j++)if(Math.abs(j)>=inner)dot(x0+t,36+j,1,1,Math.abs(j)===y||!t?ink:(t+j*2)%5?'#456779':finColor);
    }
    fin(puffer?55:66,puffer?5:18,20,11,.24,finColor);
    fin(puffer?54:48,puffer?55:45,18,9,-.1,finColor);
    const back=puffer?['#303b32','#536246','#807834','#b8ab52','#d6b962','#e9d292','#fff1c4','#fef4d2','#eee3c2','#b39563']:
      ['#103452','#18567c','#268598','#51aac0','#8fdae1','#e6f9f9','#faffee','#dce9df','#a8c5d1','#6b8c9f'];
    const left=puffer?51:33,len=puffer?66:101;
    for(let i=0;i<len;i++){
      const t=i/(len-1),h=Math.round(2+Math.pow(Math.sin(Math.PI*t),puffer?.64:.85)*(puffer?24:10)*(.68+.6*t));
      for(let y=-h;y<=h;y++){
        const k=Math.floor((y/h+1)*5),shine=(i*5+y*13)%9;
        let color=back[k];
        if(shine===1&&k>2&&k<8)color=back[k+1];
        if(Math.abs(y)===h||i===len-1)color=ink;
        dot(left+i,y0+y,1,1,color);
      }
    }
    if(puffer){
      for(const [x,y,d] of [[64,31,2],[70,24,3],[83,19,2],[80,29,3],[92,24,3],[97,14,1],[88,33,2],[73,35,1],[101,22,2]])disc(x,y,d,ink);
    }else{
      for(let i=0;i<9;i++){disc(53+6*i,34-(i%2),1,ink);dot(49+6*i,37,4,1,'#ffffff')}
    }
    const x=puffer?106:121;
    fin(x-32,36,17,7,.03,finColor);
    for(let i=0;i<14;i++)dot(x-12-Math.round(3*Math.sin(i*.23)),27+i,1,1,'#385463');
    disc(x,31,5,ink);disc(x,31,4,'#f6d489');disc(x+1,31,3,ink);dot(x,29,2,2,'#fff');
    dot(left+len-8,37,8,1,ink);
  }
  function create(host,ctx,home){
    const doc=host.ownerDocument;
    const records=()=>[...ctx.getCatchCards(),...ctx.getRecords()];
    const name=id=>G.specials[id]||ctx.fishName(id);
    const owned=()=>G.owned(book,records());
    const season=()=>G.seasons[ctx.cardSeason()];
    const canClaim=()=>G.ids.filter(id=>G.catalog[id].boss&&ctx.hasLanded(id)&&!book.claims.includes(id));
    const kitName=key=>G.tools[key][0];
    const ability=id=>G.abilities[G.catalog[id].skill];
    let book=G.loadBook(ctx.leagueBook(),records()),panel,mode='',game=null,selected='',tool='none';
    let cup=-1, advanced=false, edit=0,focusId='funa',filter='owned',page=0;
    let pack=0,opened=[],turned=0,deciding=false,acePick,lockDeck=false;
    function node(tag,cls,label){
      const n=doc.createElement(tag);
      n.className=cls;
      if(label!==undefined)n.textContent=label;
      return n;
    }
    const label=(s,cls='')=>node('span',cls,s);
    function row(cls,...children){const n=node('div',cls);n.append(...children);return n}
    function button(s,key,fn,active=false,disabled=false){
      const n=node('button',active?'rt-lit':'',s);
      n.type='button';n.dataset.riao=key;n.disabled=disabled;
      n.onclick=e=>{e.stopPropagation();if(!n.disabled&&host.contains(n))fn()};
      return n;
    }
    function select(key,choices,current,fn){
      const n=node('select','');n.dataset.riao=key;n.setAttribute('aria-label',key);
      for(const [value,txt] of choices){
        const o=node('option','',txt);o.value=value;n.append(o);
      }
      n.value=current;
      n.onchange=e=>{e.stopPropagation();fn(n.value)};
      return n;
    }
    function notice(txt){
      const msg=panel.querySelector('.rt-message');
      msg.textContent=txt;
      msg.hidden=!txt;
    }
    function save(next,delta=0){
      if(!ctx.saveLeague(next,delta)){notice('保存できなかったよ。お金も札もそのまま。もう一度試してね。');return false}
      book=next;
      return true;
    }
    function frame(type,title,back=home,backText='店へ'){
      mode=type;
      const focus=doc.activeElement?.dataset?.riao;
      panel=node('section','rt');
      panel.dataset.view=type;
      const bar=row('rt-bar',label(title,'rt-title'));
      if(back)bar.append(button(backText,'back',back));
      const msg=label('','rt-message');msg.hidden=true;msg.setAttribute('role','status');
      panel.append(bar,msg);
      host.replaceChildren(panel);host.scrollTop=0;
      const here=panel;
      queueMicrotask(()=>{
        if(!host.contains(here))return;
        const items=[...here.querySelectorAll('button:enabled,select:enabled')];
        const target=items.find(b=>b.dataset.riao===focus)||items.find(b=>b.classList.contains('rt-lit'))||items[0];
        target?.focus({preventScroll:true});
      });
      return bar;
    }
    function skins(id){
      return [...Object.keys(book.stock[id]||{}),...records().filter(r=>r.species===id&&!G.catalog[id].boss).map(r=>'@'+r.id)];
    }
    function skin(id){
      const all=skins(id);
      return all.includes(book.skins[id])?book.skins[id]:all.at(-1)||'N';
    }
    function printName(k,id){
      if(!k.startsWith('@'))return k.startsWith('杯')?G.cups[Number(k.slice(1))][0]+' 優勝':skinName(k)+' ×'+(book.stock[id]?.[k]||1);
      const r=records().find(r=>'@'+r.id===k);
      return r?(r.course?'レース':'釣果')+'・'+r.name+' '+(r.rank?r.rank+'着':r.place||''):'記念札';
    }
    function face(id,{edition=skin(id),opponent=false,stats=true,caption='',dim=false}={}){
      const f=G.catalog[id];
      const n=node('div','rt-face');
      n.dataset.kind=edition.startsWith('杯')?'cup':names[edition]||'art';
      n.dataset.water=f.stats.indexOf(Math.max(...f.stats));
      if(edition.startsWith('杯'))n.dataset.cup=edition.slice(1);
      if(Object.values(G.seasons).includes(edition))n.dataset.season=edition;
      const rec=edition.startsWith('@')&&records().find(r=>'@'+r.id===edition);
      if(rec?.specimen?.mutation)n.classList.add('rt-holo');
      if(!opponent&&(book.gold.includes(id)||ctx.hasFoil(id)))n.classList.add('rt-gold');
      if(dim)n.classList.add('rt-dim');
      const art=node('span','fish-card-art');
      if(G.specials[id])fishPrint(art,id==='fugu');else ctx.drawFish(art,id,0,rec?.specimen||null);
      const tag=rec?.specimen?.mutation?'変異':skinName(edition);
      n.append(row('rt-cap',label(tag),label(caption|| (f.small?'小型':f.boss?'ぬし':'魚札'))),art,
        node('b','rt-name',rec?.name||name(id)));
      if(stats)n.append(label(f.stats.map((v,i)=>G.waters[i]+v).join(' '),'rt-stats'));
      return n;
    }
    function lobby(){
      book=G.loadBook(ctx.leagueBook(),records());mode='';
      const menu=row('rt-menu');
      for(const [title,key,fn,desc,id] of [
        ['5枚で対戦','free',()=>setup(-1),'切り札を選ぼう','funa'],
        ['勝ち抜き大会','cups',cups,book.active?'続きから遊べる':'賞金と限定札','madai'],
        ['パックを買う','packs',packs,ctx.cardCash()+'円 所持','iwashi'],
        ['魚札アルバム','album',()=>{focusId=owned()[0];filter='owned';page=0;album()},canClaim().length?'ぬしURを受け取る':owned().length+'／'+G.ids.length+'種','nishikigoi']
      ]){
        const b=button('',key,fn);
        const art=node('span','fish-card-art');
        if(G.specials[id])fishPrint(art,false);else ctx.drawFish(art,id,0);
        b.append(art,node('b','',title),node('small','',desc)); menu.append(b);
      }
      return menu;
    }
    function packs(){
      deciding=false;
      frame('packs','リアオのパック屋　所持金 '+ctx.cardCash()+'円');
      const rail=row('rt-four');
      G.packs.forEach(([title,price,count,min],i)=>{
        const b=button('','pack-'+i,()=>{pack=i;packs()},pack===i);
        b.dataset.pack=i;
        const art=node('span','fish-card-art');
        ctx.drawFish(art,['ayu','madai','hoojirozame','nishikigoi'][i],0);
        b.append(label((i===3?season()+'の': '')+title,'rt-pack-title'),art,
          label(count+'枚・'+price+'円'),node('small','',i===3?'季節柄 ＋ R以上':min?G.ranks[min]+'以上 1枚確定':'全レア度が出るよ'));
        rail.append(b);
      });
      const [,price]=G.packs[pack];
      const info=row('rt-foot',label('通常枠　N 50%　R 30%　SR 14%　SSR 5%　UR 1%','rt-info'));
      const buy=button(ctx.cardCash()<price?'所持金不足':price+'円で買う','buy',()=>{
        if(!deciding){deciding=true;buy.textContent='購入を確定';notice(price+'円を使って1パック開封。購入後の残金 '+(ctx.cardCash()-price)+'円');return}
        if(ctx.cardCash()<price)return;
        const next=clone(book),cards=G.draw(next,pack,ctx.cardSeason());
        if(!save(next,-price))return;
        opened=cards;turned=0;ctx.cue('stamp');reveal();
      },true,ctx.cardCash()<price);
      info.append(buy);
      panel.append(rail,label('季節柄は先頭、保証は最後の1枚。ぬしは記念UR受取後にUR枠へ。重複あり。','rt-info'),info);
    }
    function reveal(){
      frame('reveal','開封　'+turned+'／'+opened.length+' 枚　すべて保存済み',packs,'売り場へ');
      const deck=row('rt-hand');
      if(!turned) deck.classList.add('rt-open');
      if(turned===opened.length&&opened.some(c=>c.skin==='UR'))deck.classList.add('rt-glory');
      opened.forEach(({id,skin:k,first},i)=>{
        if(i<turned){
          const show=face(id,{edition:k,caption:first?'NEW!':'所持済み'});
          if(i===turned-1)show.classList.add('rt-flip');
          if(k==='UR'&&i===turned-1)show.append(label('虹の輝き！','rt-upgrade'));
          deck.append(show);
        }else{
          const back=button('✦','sealed-'+i,flip,i===turned,i!==turned);
          back.setAttribute('aria-label',(i+1)+'枚目をめくる');
          if(['SSR','UR'].includes(k))back.classList.add('rt-rare');
          deck.append(back);
        }
      });
      const last=opened[turned-1],done=turned===opened.length;
      const next=button(done?'アルバムへ':'1枚めくる',done?'see':'flip',done?()=>{
        focusId=last.id;filter='owned';page=Math.floor(owned().indexOf(focusId)/8);album();
      }:flip,true);
      panel.append(deck,row('rt-foot',label(last?skinName(last.skin)+' '+name(last.id)+'　'+ability(last.id).join(' ・ '):'光る札をタップ！　閉じても札は残るよ','rt-info'),
        ...(!done?[button('全部めくる','all',()=>{turned=opened.length-1;flip()})]:[]),next));
      function flip(){
        const k=opened[turned++].skin;
        ctx.cue(k==='UR'?'rainbow':k==='SSR'?'ace':k==='SR'||!names[k]?'medal':'flip');reveal();
      }
    }
    function album(){
      const ids=filter==='owned'?owned():filter==='boss'?G.ids.filter(id=>G.catalog[id].boss):G.ids;
      const pages=Math.ceil(ids.length/8);
      page=Math.min(page,pages-1);
      const list=ids.slice(page*8,page*8+8);
      if(!list.includes(focusId))focusId=list[0];
      const id=focusId,have=owned().includes(id);
      const bar=frame('album','魚札帳　'+owned().length+'／'+G.ids.length);
      bar.insertBefore(select('絞り込み',[['owned','所持順'],['all','全魚種'],['boss','ぬしUR']],filter,v=>{filter=v;page=0;album()}),bar.lastChild);
      const claims=canClaim();
      if(claims.length)bar.insertBefore(button('ぬしUR受取 '+claims.length,'claim',()=>{
        const next=clone(book);
        for(const k of claims){G.add(next,k,'UR');next.claims.push(k)}
        if(save(next)){filter='boss';page=0;focusId=claims[0];ctx.cue('rainbow');album();notice(claims.map(name).join('・')+'のURを受け取った！')}
      },true),bar.lastChild);
      const index=row('rt-list');
      for(const k of list){
        const b=button(name(k),'pick-'+k,()=>{focusId=k;album()},id===k);
        if(!owned().includes(k))b.classList.add('rt-missing');
        index.append(b);
      }
      index.append(row('rt-pager',button('◀','prev',()=>{page--;album()},false,!page),label((page+1)+' / '+pages),
        button('▶','next',()=>{page++;album()},false,page>=pages-1)));
      const side=row('rt-details',node('b','',name(id)+'　'+ability(id)[0]),label(ability(id)[1]));
      if(have){
        side.append(select('絵柄',skins(id).map(k=>[k,printName(k,id)]),skin(id),k=>{
          const b=clone(book);b.skins[id]=k;if(save(b))album();
        }));
        const gold=book.gold.includes(id)||ctx.hasFoil(id);
        const spare=Object.entries(book.stock[id]||{}).find(([,n])=>n>1);
        side.append(button(gold?'金箔加工済み':spare?skinName(spare[0])+'の余り1枚で金箔に':'同じ絵柄が2枚で金箔に','foil',()=>{
          const b=clone(book);if(G.gild(b,id)&&save(b)){ctx.cue('medal');album()}
        },false,gold||!spare));
      }else side.append(label(G.catalog[id].boss?'このぬしを釣って、釣果を見せよう。':'パックから入手できるよ。'));
      panel.append(row('rt-album',index,face(id,{dim:!have,edition:have?skin(id):G.catalog[id].boss?'UR':'N'}),side));
    }
    function cups(){
      frame('cups','勝ち抜き大会　準決勝 → 決勝');
      const grid=row('rt-four');
      G.cups.forEach(([title,reward,id],i)=>{
        const unlocked=G.access(book,i),wins=book.wins[i]||0;
        const b=button('','cup-'+i,()=>setup(i),unlocked&&!wins,!unlocked||!!book.active);
        const art=node('span','fish-card-art');
        if(G.specials[id])fishPrint(art,id==='fugu');else ctx.drawFish(art,id,0);
        b.append(art,label((wins?'★ ':'')+title),node('small','',unlocked?reward+'円 ＋ '+name(id):G.cups[i-1][0]+'優勝で解放'));
        grid.append(b);
      });
      grid.append(button('大会ルール','rules',()=>rules(cups)));
      panel.append(grid);
      if(book.active){
        const a=book.active;
        panel.append(row('rt-foot',label(G.cups[a.cup][0]+'　'+(a.stage?'決勝':'準決勝')+'　'+a.scores.join('対')),
          button('大会を再開','resume',()=>{cup=a.cup;advanced=a.advanced;game=clone(a);resetChoice();table()},true),
          button('棄権','retire',()=>{frame('retire','この大会を棄権する？',cups,'戻る');
            panel.append(label('進行中の大会だけを終了するよ。獲得済みの札と賞金は残るよ。'),
              button('棄権する','quit-cup',()=>{if(save({...book,active:null}))cups()}))})));
      }else panel.append(label('優勝で賞金と限定柄の札！ 引き分けは同じ5匹で切り札を選び直して再戦。','rt-info'));
    }
    function rules(back){
      frame('rules','魚札の遊び方',back,'戻る');
      const r=row('rt-rules');
      for(const [h,t] of [
        ['① 秘密の切り札','違う魚5匹から1匹を指定。出したときに＋2。絵柄や金箔で能力は変わらないよ。'],
        ['② 3局の読み合い','川・海・湖の順番を見て、毎局違う魚を1匹。同時に公開。勝ち2点、負け0点、引き分け各1点。'],
        ['③ 一度きりの仕掛け','1局1つまで。能力と切り札、撒き餌＋2を足し上限10。大物網は相手が上なら−3。空振りでも消費。'],
        ['④ 同点の決着','自由対戦は引き分け。拡張では残り札で決着まで最大2局延長。大会は同じ相手と3局やり直し。'],
        ['⑤ 大会の編成','どこかに6のある魚は2匹まで。淡水杯は川か湖が海より得意な魚、ノーマル杯は所持Nのみ。'],
        ['⑥ 拡張ルール','自由対戦の拡張と歴代王者杯は仕掛けを3つ選ぶ。魚群探知機と天候変更は先に使うと取り消せないよ。']
      ])r.append(row('rt-guide',node('b','',h),label(t)));
      panel.append(r);
    }
    let draft,tactics,stage;
    function setup(which,continuing=false){
      cup=which;lockDeck=continuing;
      stage=continuing?game.stage+(game.result===1?1:0):0;
      advanced=which===4;
      draft=(continuing?game.deck:book.deck).slice();
      tactics=(continuing&&advanced?game.initialKit:book.tactics).slice();
      acePick=continuing?game.aces[0]:book.ace;
      edit=draft.indexOf(acePick);if(edit<0)edit=0;
      setupView();
    }
    function setupView(){
      const title=cup<0?'自由対戦':G.cups[cup][0]+'・'+(stage?'決勝':'準決勝');
      const bar=frame('deck',title,cup<0?home:cups);
      if(cup<0)bar.insertBefore(button(advanced?'拡張戦 ✓':'基本戦 ⇄','variant',()=>{advanced=!advanced;setupView()},advanced),bar.lastChild);
      if(advanced)bar.insertBefore(button('仕掛け3種','kit',kitScreen,false,lockDeck),bar.lastChild);
      bar.insertBefore(button('遊び方','rules',()=>rules(setupView)),bar.lastChild);
      const hand=row('rt-hand');
      draft.forEach((id,i)=>{
        const b=button('','slot-'+i,()=>{edit=i;setupView()},edit===i);
        b.setAttribute('aria-label',name(id)+(id===acePick?' 切り札':''));
        b.append(face(id,{caption:acePick===id?'★切り札':'',edition:cup===6?'N':skin(id)}));
        if(acePick===id)b.classList.add('rt-ace');
        hand.append(b);
      });
      const id=draft[edit], options=owned().filter(k=>k===id||!draft.includes(k));
      const error=G.validate(draft,cup,book,records());
      const detail=label(ability(id).join(' ・ '),'rt-info');
      const selector=select('魚を入れ替え',options.map(k=>[k,(k===id?'入替 ':'')+name(k)+' '+G.catalog[k].stats.join('/')]),id,k=>{
        if(id===acePick)acePick=k;
        draft[edit]=k;setupView();
      });
      selector.disabled=lockDeck;
      panel.append(hand,row('rt-foot',selector,
        button(acePick===id?'★ 切り札':'切り札に','ace',()=>{acePick=id;ctx.cue('flip');setupView()},acePick===id),
        detail),row('rt-foot',label(error|| (cup<0?(advanced?'拡張戦 ・ 仕掛け3種と延長戦':'札を選んで入替・切り札指定。基本戦 ⇄ で拡張戦へ') :
          '対 '+G.cups[cup][3][stage]+'　基礎値6の魚 '+draft.filter(k=>G.catalog[k].six).length+'／2匹'),'rt-info'),
          button('対戦開始','start',()=>{
            const m=G.start(draft,acePick,cup,stage,advanced,tactics);
            if(!m||error)return;
            m.initialKit=tactics.slice();
            const next={...book};
            if(!lockDeck){next.deck=draft.slice();next.ace=acePick;if(advanced)next.tactics=tactics.slice()}
            if(cup>=0)next.active=m;
            if(!save(next))return;
            game=m;ctx.cue('flip');resetChoice();table();
          },true,!!error)));
    }
    function kitScreen(){
      const bar=frame('kit','仕掛けを3種類選ぶ',setupView,'決定');
      bar.lastChild.disabled=tactics.length!==3;
      const grid=row('rt-four');
      for(const [k,[title,desc]] of Object.entries(G.tools)){
        if(k==='none')continue;
        const on=tactics.includes(k);
        const b=button((on?'✓ ':'')+title,'kit-'+k,()=>{
          if(on)tactics=tactics.filter(t=>t!==k);
          else if(tactics.length<3)tactics.push(k);
          kitScreen();
        },on,!on&&tactics.length>=3);
        b.append(node('small','',desc)); grid.append(b);
      }
      grid.append(label('先に✓を外して入れ替え　'+tactics.length+'／3','rt-info'));
      panel.append(grid);
    }
    function resetChoice(){selected=game.hands[0].find(id=>G.canPlay(id,game.lock||'none'));tool=game.lock||'none'}
    function update(m){
      if(m.cup>=0){
        const next=clone(book);
        const payout=G.settle(next,m);
        next.active=m.finished&&(m.result<0||m.stage===1&&m.result>0)?null:m;
        if(!save(next,payout))return false;
      }
      game=m;resetChoice();table();return true;
    }
    function opponent(){return cup<0?'リアオ':G.cups[cup][3][game.stage]}
    function table(){
      const m=game;
      if(m.reveal){result();return}
      const i=m.log.length,w=m.waters[i];
      const bar=frame('match',opponent()+'　'+m.scores.join(' 対 '),cup>=0?cups:null,'中断');
      const route=row('rt-route');
      m.waters.forEach((a,j)=>route.append(label((j+1)+' '+G.waters[a],j===i?'rt-now':'')));
      bar.insertBefore(route,bar.lastChild?.tagName==='BUTTON'?bar.lastChild:null);
      const hand=row('rt-hand');
      for(const id of m.hands[0]){
        const b=button('','fish-'+id,()=>{selected=id;table()},selected===id,!G.canPlay(id,tool));
        const card=face(id,{caption:m.aces[0]===id?'★切り札':G.catalog[id].small?'小型':'',edition:cup===6?'N':skin(id),stats:false});
        card.append(label(G.waters[w]+' '+G.catalog[id].stats[w]+'　'+ability(id)[0],'rt-stats'));
        b.append(card);hand.append(b);
      }
      const info=label(name(selected)+' ・ '+ability(selected).join('　')+(m.aces[0]===selected?'　★＋2':''),'rt-info');
      const rack=row('rt-foot');
      for(const k of ['none',...m.kits[0]]){
        const btn=button(kitName(k),'tool-'+k,()=>{tool=k;table()},k===tool,!!m.lock||!G.canPlay(selected,k));
        rack.append(btn);
      }
      const pre=!m.lock&&['sonar','weather'].includes(tool);
      rack.append(button(pre?'先に使用':'同時にめくる','play',()=>{
        const next=clone(m);
        if(pre){
          if(G.prepare(next,tool)&&update(next))ctx.cue('stamp');
          return;
        }
        if(G.play(next,selected,tool)&&update(next)){
          const turn=next.log.at(-1);
          ctx.cue('flip');
          const ace=turn.pair.some(f=>f.ace);
          if(ace)ctx.cue('ace',.1);
          if(turn.pair.some(f=>f.hit))ctx.cue('net',ace?.62:.26);
          ctx.cue(next.finished&&next.result>0?'win':turn.gain[0]>turn.gain[1]?'lead':turn.gain[0]===turn.gain[1]?'draw':'lose',ace?.83:.46);
        }
      },true));
      const hint=m.lock==='sonar'?'残り札　'+m.hands[1].map(name).join('・'):m.lock==='weather'?'天候変更済み ・ '+G.waters[w]+'で勝負！':
        tool!=='none'?G.tools[tool][1]:i>=3?'サドンデス！ 残った札で決着をつけよう！':'仕掛けは各1回。上の数字は局の順番だよ。';
      panel.append(hand,info,rack,label(hint,'rt-info'));
    }
    function result(){
      const m=game,r=m.log.at(-1),diff=r.gain[0]-r.gain[1];
      const title=m.finished?m.result===1?(m.prize?'優勝！':m.log.some(t=>t.scores[0]<t.scores[1])?'逆転勝利！':'あなたの勝ち！'):
        m.result===0?'引き分け':opponent()+'の勝ち':diff>0?'一本！':diff<0?opponent()+'の一本':'互角！';
      const bar=frame('result',title+'　'+m.scores.join(' 対 '),cup<0&&!m.finished?null:cup>=0&&book.active?cups:home,
        cup>=0&&book.active?'中断':'店へ');
      bar.insertBefore(label('第'+m.log.length+'局 ・ '+G.waters[r.water]+(r.fog?'（濁り水）':'')),bar.lastChild?.tagName==='BUTTON'?bar.lastChild:null);
      if(m.prize)bar.classList.add('rt-victory');
      const battle=row('rt-duel');
      r.pair.forEach((a,i)=>{
        const b=r.pair[1-i];
        const card=face(a.id,{opponent:!!i,stats:false,caption:a.ace?'★切り札':'',edition:cup===6?'N':i?(G.catalog[a.id].boss?'UR':'N'):skin(a.id)});
        if(a.ace)card.classList.add('rt-cut');
        const math=[a.base];
        if(a.ace)math.push(a.base+2);
        if(a.bonus)math.push(a.base+2*Number(a.ace)+a.bonus);
        if(a.bait)math.push(a.power);
        if(a.hit)math.push(a.total);
        const effect=a.hit?' 網−3':a.block?' 網回避':a.stolen?' 奪われた':a.tool==='net'&&!b.hit?' 空振り':a.tool==='chum'?' ＋2':a.tool==='steal'?(a.bait?' ＋2':' 不発'):'';
        const special=a.bonus?' ＋'+a.bonus:G.catalog[a.id].skill==='poison'&&a.total<b.total?' 相手−1点':'';
        const data=row('rt-details',node('b','',(i?opponent():'あなた')+' ＋'+r.gain[i]+'点'),
          label(ability(a.id)[0]+special),label(kitName(a.tool)+effect),
          label('強さ '+math.join('→'),'rt-math'));
        battle.append(row('rt-side'+(a.total>b.total?' rt-won':''),card,data));
      });
      panel.append(battle);
      const foot=row('rt-foot');
      const hint=m.prize?'賞金 '+G.cups[cup][1]+'円 ＋ 限定 '+name(m.prize.id):
        m.log.map((v,i)=>(i+1)+'局 '+v.pair.map(a=>a.total).join('対')).join('　');
      foot.append(label(hint,'rt-info'));
      if(!m.finished)foot.append(button(m.log.length>=3?'延長戦へ':'次の局へ','next',()=>{
        const next=clone(m);if(G.advance(next))update(next);
      },true));
      else if(cup>=0&&book.active)foot.append(button(m.result===0?'切り札を再指定して再戦':'決勝へ','continue',()=>setup(cup,true),true));
      else if(cup>=0)foot.append(button('大会一覧','finish',cups,true));
      else foot.append(button('再戦する','again',()=>{const variant=advanced;setup(-1);advanced=variant;setupView()},true));
      if(m.prize){
        const mini=node('span','fish-card-art');
        if(G.specials[m.prize.id])fishPrint(mini,m.prize.id==='fugu');else ctx.drawFish(mini,m.prize.id);
        foot.prepend(mini);foot.classList.add('rt-prize');
      }
      panel.append(foot);
      if(r.pair.some(f=>f.ace)){
        const cast=r.pair.filter(f=>f.ace).map(f=>name(f.id)).join(' ＆ ');
        const banner=node('b','rt-banner','切り札発動！　'+cast+' ＋2');
        panel.append(banner);
      }
    }
    return {lobby,unfinished:()=>!!(mode&&game&&game.cup<0&&!game.finished&&['match','result'].includes(mode))};
  }
  root.ShuRiaoTable={create};
})(globalThis);
