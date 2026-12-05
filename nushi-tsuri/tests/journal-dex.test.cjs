const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read, saveKey} = require('./game-harness.cjs');

test('journal pages, fish searches and shelf topics preserve discovery, money and the current save', () => {
  const app = boot({...seed(), caught:{funa:2, onagazame:1}});
  try {
    const w=app.window, doc=w.document, el=id=>doc.getElementById(id);
    w.open('record');
    const saved=w.localStorage.getItem(saveKey);
    const change=(id,value,type='change')=>{
      const field=el(id); field.value=value; field.dispatchEvent(new w.Event(type,{bubbles:true}));
    };
    doc.querySelector('[data-fishdex-filter="sea"]').click();
    change('fishdexScope','known');
    assert.deepEqual([...doc.querySelectorAll('#book [data-fishdex-id]')].map(b=>b.dataset.fishdexId),['onagazame']);
    doc.querySelector('[data-fishdex-topic="tackle"]').click();
    assert.match(el('fishdexDetail').querySelector('[data-dex-sections="tackle"]:not([hidden])').textContent,/東の潮目/);
    doc.querySelector('[data-fishdex-topic="shelf"]').click();
    assert.equal(el('fishdexArchive').hidden,false);
    change('fishdexScope','all');
    change('fishdexSearch','にしおんでんざめ','input');assert.equal(doc.querySelectorAll('#book [data-fishdex-id]').length,0);
    change('fishdexSearch','１０５','input');assert.equal(doc.querySelector('.fishdex-name').textContent,'？？？？');
    assert.equal(doc.querySelector('[data-fishdex-topic="tackle"]').disabled,true);
    change('fishdexSearch','','input');doc.querySelector('[data-fishdex-filter="all"]').click();
    change('fishdexPageSelect','0');el('fishdexNext').click();assert.equal(el('fishdexPageSelect').value,'1');
    const page=el('fishdexPageSelect').selectedIndex;
    assert.equal(doc.querySelectorAll('.dex-sheet[aria-hidden="false"]').length,1);
    assert.ok(doc.querySelectorAll('.dex-sheet')[page].contains(doc.querySelector('.fishdex-entry.selected')));
    const book=el('book');
    Object.defineProperty(book,'clientWidth',{value:240});
    book.scrollLeft=480;book.dispatchEvent(new w.Event('scroll'));
    const swiped=doc.querySelectorAll('.dex-sheet')[2].firstElementChild;
    assert.equal(swiped,doc.querySelector('.fishdex-entry.selected'));
    w.renderRecord();
    assert.equal(el('fishdexPageSelect').value,'2');assert.equal(book.scrollLeft,480);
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
    assert.equal(d.querySelector('#fishdexNext').disabled,true);assert.deepEqual(read(w,'s.fishdexFavorites'),[]);assert.deepEqual(restored.errors,[]);
  } finally {restored.dispose();}
});
