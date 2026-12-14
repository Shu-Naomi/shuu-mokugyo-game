const test=require('node:test');
const assert=require('node:assert/strict');
const G=require('./fixtures/current-game-scripts.cjs').load('riao-league');
const {boot,seed,read}=require('./game-harness.cjs');
const fixed=()=>.50;
const starter=G.starter.slice(0,5);
function round(left,right,{water=1,aces=['',''],hand=[],scores=[0,0]}={}){
  return G.resolve({log:[],waters:[water],hands:[hand,[]],aces,scores},
    [left,right].map(([id,tool='none'])=>({id,tool})));
}
test('all faces have legal water values and effects, and all opponent decks obey cup rules',()=>{
  assert.equal(G.ids.length,require('./fixtures/fish-roster-counts.cjs').total+2);
  assert.ok(G.catalog.kurouzu.boss);
  assert.equal(G.canPlay('kurouzu','net'),false);
  for(const f of Object.values(G.catalog)){
    assert.equal(f.stats.length,3);
    assert.ok(G.abilities[f.skill]);
    assert.ok(f.stats.every(n=>Number.isInteger(n)&&n>=0&&n<=6));
  }
  G.enemies.forEach((deck,i)=>assert.equal(G.validate(deck,i>>1),''));
  const strong=['itou','madai','buri','aji','iwashi'];
  assert.ok(G.validate(strong,1));
  assert.equal(G.validate(strong,-1),'');
  assert.ok(G.validate(['funa','funa','aji','koi','ayu'],-1));
  assert.ok(G.validate(starter,5));
  assert.ok(G.validate(strong,6,G.newBook()));
  assert.equal(G.validate(starter,6,G.newBook()),'');
  assert.equal(G.access(G.newBook(),1),false);
});
test('ace, species, bait and net are ordered and simultaneous; extra strength is capped',()=>{
  let r=round(['bora','net'],['suzuki','chum'],{aces:['bora','']});
  assert.deepEqual(r.pair.map(x=>x.total),[6,4]);
  assert.deepEqual(r.gain,[2,0]);
  r=round(['madai','chum'],['bora','net'],{aces:['madai','']});
  assert.deepEqual([r.pair[0].power,r.pair[0].total],[10,7]);
  assert.equal(round(['funa'],['itou'],{water:0}).pair[0].bonus,3);
  assert.equal(round(['iwashi'],['bora'],{hand:['iwashi','ayu','aji']}).pair[0].bonus,2);
  assert.equal(round(['iwashi'],['bora'],{hand:['iwashi','ayu']}).pair[0].bonus,0);
  assert.equal(round(['namazu'],['aji','net'],{water:2}).pair[0].block,true);
  assert.equal(round(['unagi','chum'],['suzuki','steal']).pair[0].bait,true);
  assert.deepEqual(round(['fugu'],['madai']).gain,[0,1]);
  assert.equal(G.canPlay('hoojirozame','net'),false);
  assert.deepEqual(round(['suzuki','steal'],['bora','chum']).pair.map(x=>x.total),[7,4]);
  assert.deepEqual(round(['bora','fog'],['suzuki']).pair.map(x=>x.total),[3,3]);
  assert.deepEqual(round(['bora','wager'],['madai']).gain,[0,3]);
});
test('scouting and weather cannot be rerolled; opponent is committed before player choice',()=>{
  const m=G.start(starter,'funa',-1,0,true,['weather','sonar','steal'],fixed);
  const other={...m.opponent},w=m.waters[0];
  assert.ok(G.prepare(m,'weather',fixed));
  assert.notEqual(m.waters[0],w);
  assert.equal(G.prepare(m,'sonar'),false);
  assert.equal(G.play(m,'funa','none'),false);
  assert.deepEqual(m.opponent,other);
  assert.ok(G.play(m,'funa','weather'));
  assert.equal(G.play(m,'ayu','none'),false);
  assert.ok(G.advance(m,fixed));
  assert.equal(G.prepare(m,'weather'),false);
  assert.ok(G.prepare(m,'sonar'));
  assert.equal(G.play(m,'funa','sonar'),false);
  assert.ok(G.play(m,'ayu','sonar'));
  assert.deepEqual(m.kits[0],['steal']);
});
test('tied advanced duels extend only while cards remain; a tied cup keeps its stage',()=>{
  for (const cup of [-1,0]){
    const m=G.start(starter,'funa',cup,1,true,['fog','net','chum'],fixed);
    m.hands[1]=[...starter];m.aces[1]='funa';
    for(const id of starter){
      m.opponent={id,tool:'none'};
      assert.ok(G.play(m,id,'none'));
      if(m.finished)break;
      assert.ok(G.advance(m,fixed));
    }
    assert.equal(m.result,0);assert.equal(m.log.length,cup===0?3:5);
    assert.equal(m.stage,1);
    assert.equal(G.settle(G.newBook(),m),0);
  }
});
test('guaranteed slots, seasonal editions, locked UR and duplicate-only gilding',()=>{
  const b=G.newBook();
  for(const index of [0,1,2,3]){
    const cards=G.draw(b,index,'winter',()=>.99);
    assert.equal(cards.length,G.packs[index][2]);
    assert.equal(cards.at(-1).skin,G.ranks[G.packs[index][3]]);
    if(index===3)assert.equal(cards[0].skin,'冬');
  }
  let n=0;
  const ur=()=>++n%2===1?0:.9999;
  assert.ok(G.draw(b,0,'spring',ur).every(c=>!G.catalog[c.id].boss));
  b.claims.push('starNushi');
  assert.ok(G.draw(b,0,'spring',ur).every(c=>c.id==='starNushi'&&c.skin==='UR'));
  assert.ok(G.gild(b,'starNushi'));assert.equal(b.stock.starNushi.UR,2);
  assert.equal(G.gild(b,'starNushi'),false);assert.equal(G.gild(b,'funa'),false);
  assert.deepEqual(G.loadBook(b).gold,['starNushi']);
});
test('winning a final grants exactly one trophy and prize; losing or winning a semifinal pays nothing',()=>{
  const b=G.newBook();
  for(const [stage,result] of [[0,1],[1,-1],[1,1]]){
    const match={cup:0,stage,finished:true,result};
    assert.equal(G.settle(b,match),stage===1&&result>0?300:0);
    assert.equal(G.settle(b,match),0);
  }
  assert.equal(b.stock.funa['杯0'],1);assert.ok(G.access(b,1));
});
function shop(w){
  w.eval('s.x=74;s.y=39.5;s.direction="up";render();action()');
  return key=>{
    const control=w.document.querySelector('[data-riao="'+key+'"]');
    assert.ok(control&&!control.disabled,key);
    control.click();
  };
}
test('real shop rolls back failed purchases, persists sealed cards, honors old catches and resumes a cup',()=>{
  const app=boot({...seed(),money:100,soundEnabled:false,caught:{funa:2,nushi:1}});
  const w=app.window;
  try{
    assert.deepEqual(read(w,'petCatalog.map(x=>x.id).sort()'),G.ids.filter(k=>!G.specials[k]).sort());
    let tap=shop(w);
    tap('album');tap('claim');tap('back');
    assert.equal(read(w,'s.villageFishGames.league.stock.nushi.UR'),1);
    tap('packs');tap('buy');
    w.eval('window.origSave=save;save=()=>false');
    const before=read(w,'s.villageFishGames');
    tap('buy');assert.equal(read(w,'s.money'),100);assert.deepEqual(read(w,'s.villageFishGames'),before);
    w.eval('save=window.origSave');tap('buy');assert.equal(read(w,'s.money'),0);
    w.eval('close()');tap=shop(w);tap('packs');
    assert.ok(w.document.querySelector('[data-riao=buy]').disabled);
    assert.equal(read(w,'Object.values(s.villageFishGames.league.stock).flatMap(Object.values).reduce((n,x)=>n+x,0)'),12);
    tap('back');tap('cups');tap('cup-0');tap('start');tap('play');
    const saved=read(w,'s.villageFishGames.league.active');
    w.eval('close()');tap=shop(w);tap('cups');tap('resume');tap('next');
    assert.deepEqual(read(w,'s.villageFishGames.league.active.log'),saved.log);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose()}
});
