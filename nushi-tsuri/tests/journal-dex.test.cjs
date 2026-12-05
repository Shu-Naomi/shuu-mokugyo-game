const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read, saveKey} = require('./game-harness.cjs');

test('the complete fish list and the reading pane keep independent positions and do not change the save', () => {
  const app = boot({...seed(), caught:{funa:2, onagazame:1}, fishCrowns:{onagazame:{tiny:true,giant:true}}});
  try {
    const w=app.window, doc=w.document;
    w.open('record');
    const saved=w.localStorage.getItem(saveKey);
    const book=doc.getElementById('book'), reading=doc.getElementById('fishdexReading');
    const rows=[...book.querySelectorAll(':scope > [data-fishdex-id]')];
    assert.equal(rows.length,read(w,'fish.length'));
    assert.equal(new Set(rows.map(row=>row.dataset.fishdexId)).size,rows.length);
    assert.equal(book.contains(reading) || reading.contains(book),false);
    assert.equal(doc.querySelector('#fishdexPageSelect, #fishdexPrevious, #fishdexNext'),null);

    book.scrollTop=218;
    const shark=book.querySelector('[data-fishdex-id="onagazame"]');
    shark.click();
    assert.equal(book.scrollTop,218);
    assert.equal(shark.getAttribute('aria-pressed'),'true');
    assert.equal(reading.querySelector('#fishdexArt canvas').dataset.artSpecies,'onagazame');
    assert.equal(reading.querySelector('.fishdex-name').textContent,'オナガザメ');
    assert.equal(shark.querySelector('.fishdex-mini-crown.earned').getAttribute('aria-label'),'金冠2個');
    assert.equal(reading.querySelectorAll('.fishdex-crown.earned').length,2);
    assert.equal(doc.getElementById('fishdexCrownTotal').textContent,'2 / '+rows.length*2);
    const chapters=[...reading.querySelectorAll('.fishdex-panel')];
    assert.ok(chapters.every(section=>!section.closest('[hidden]')));
    assert.match(reading.querySelector('.fishdex-shuu-note p').textContent,/東の潮目/);
    assert.ok(reading.querySelector('.fishdex-memories > summary'));
    assert.ok(reading.querySelector('.dex-gear-explainer > summary'));
    const memories=reading.querySelector('.fishdex-memories');
    memories.open=true;
    reading.scrollTop=371;
    book.scrollTop=420;book.dispatchEvent(new w.Event('scroll'));
    assert.equal(reading.scrollTop,371);
    assert.equal(shark.getAttribute('aria-pressed'),'true');
    w.renderRecord();
    assert.equal(book.scrollTop,420);assert.equal(reading.scrollTop,371);
    assert.equal(reading.querySelector('.fishdex-memories').open,true);

    doc.querySelector('[data-fishdex-topic="shelf"]').click();
    assert.equal(doc.getElementById('fishdexArchive').hidden,false);
    shark.click();
    assert.equal(reading.scrollTop,371);assert.equal(book.scrollTop,420);
    for (const [topic,label] of [['tackle','釣り方'],['catches','釣果']]) {
      const jump=doc.querySelector('[data-fishdex-topic="'+topic+'"]');
      const heading=doc.getElementById('fishdex-'+topic);
      assert.equal(jump.textContent,label);assert.equal(heading.textContent,label);
      assert.match(heading.parentElement.textContent,/オナガザメ/);
      if (topic==='catches') assert.match(heading.parentElement.textContent,/1匹/);
      heading.getBoundingClientRect=()=>({top:75});
      const before=reading.scrollTop;
      jump.click();
      assert.equal(reading.scrollTop,before+75);assert.equal(book.scrollTop,420);
      assert.ok(chapters.every(section=>!section.closest('[hidden]')));
    }
    doc.querySelector('[data-fishdex-topic="profile"]').click();
    assert.equal(reading.scrollTop,0);
    book.querySelector('[data-fishdex-id="funa"]').click();
    assert.equal(reading.scrollTop,0);assert.equal(book.scrollTop,420);
    assert.equal(reading.querySelector('#fishdexArt canvas').dataset.artSpecies,'funa');
    assert.equal(w.localStorage.getItem(saveKey),saved);assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});

test('habitat, discovery and normalized searches keep unrecorded species anonymous', () => {
  const app=boot({...seed(),caught:{funa:2,onagazame:1}});
  try {
    const w=app.window, doc=w.document, el=id=>doc.getElementById(id);
    w.open('record');
    const saved=w.localStorage.getItem(saveKey);
    const change=(id,value,type='change')=>{
      const field=el(id);field.value=value;field.dispatchEvent(new w.Event(type,{bubbles:true}));
    };
    doc.querySelector('[data-fishdex-filter="sea"]').click();
    change('fishdexScope','known');
    assert.deepEqual([...el('book').querySelectorAll('[data-fishdex-id]')].map(b=>b.dataset.fishdexId),['onagazame']);
    change('fishdexSearch','おながざめ','input');
    assert.equal(el('book').querySelector('.selected').dataset.fishdexId,'onagazame');
    change('fishdexScope','unknown');
    change('fishdexSearch','にしおんでんざめ','input');
    assert.equal(el('book').querySelectorAll('[data-fishdex-id]').length,0);
    change('fishdexSearch','１０５','input');
    assert.equal(el('book').querySelectorAll('[data-fishdex-id]').length,1);
    assert.equal(el('fishdexDetail').querySelector('.fishdex-name').textContent,'？？？？');
    assert.equal(el('fishdexDetail').querySelector('.fishdex-shuu-note, .fishdex-memories'),null);
    for (const topic of ['tackle','catches']) {
      assert.equal(doc.querySelector('[data-fishdex-topic="'+topic+'"]').disabled,true);
      assert.equal(el('fishdex-'+topic),null);
    }
    assert.equal(el('fishdexFavorite').hidden || el('fishdexFavorite').disabled,true);
    assert.equal(w.localStorage.getItem(saveKey),saved);assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});

test('a favorite persists on the current save and removing the last mark leaves an accessible empty list', () => {
  const app=boot({...seed(),caught:{torafuzame:3}});
  let saved;
  try {
    const w=app.window,d=w.document;w.open('record');d.querySelector('[data-fishdex-id="torafuzame"]').click();
    d.querySelector('#fishdexFavorite').click();
    assert.equal(d.querySelector('#fishdexFavorite').getAttribute('aria-pressed'),'true');
    saved=JSON.parse(w.localStorage.getItem(saveKey));assert.deepEqual(saved.fishdexFavorites,['torafuzame']);assert.equal(saved.caught.torafuzame,3);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
  const restored=boot(saved);
  try {
    const w=restored.window,d=w.document;w.open('record');
    const scope=d.querySelector('#fishdexScope');scope.value='favorites';scope.dispatchEvent(new w.Event('change',{bubbles:true}));
    assert.equal(d.querySelectorAll('[data-fishdex-id]').length,1);assert.equal(d.querySelector('.fishdex-name').textContent,'トラフザメ');
    d.querySelector('#fishdexFavorite').click();assert.equal(d.querySelectorAll('[data-fishdex-id]').length,0);
    assert.match(d.querySelector('#book').textContent,/該当する魚はいない/);
    assert.equal(d.querySelector('#fishdexFavorite').hidden || d.querySelector('#fishdexFavorite').disabled,true);
    d.querySelector('[data-fishdex-topic="shelf"]').click();assert.equal(d.querySelector('#fishdexArchive').hidden,false);
    assert.deepEqual(read(w,'s.fishdexFavorites'),[]);assert.deepEqual(restored.errors,[]);
  } finally {restored.dispose();}
});
