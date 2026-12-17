'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read, saveKey} = require('./game-harness.cjs');

test('each catchable species has a distinct rod move and a matching input sequence',()=>{
  const app = boot();
  try {
    const w = app.window;
    const ids = read(w,'fish.map(f=>f.id)');
    const directions = {anchor:'up',leap:'up',rush:'down',dive:'down'};
    const arrows = {up:'↑',down:'↓',left:'←',right:'→'};
    const names = new Set();
    for (const id of ids) {
      const action = w.ShuRodSpecies.get(id);
      assert.notEqual(action.name,w.ShuRodSpecies.get('unknown').name,id);
      assert.ok(!names.has(action.name),id);
      names.add(action.name);
      assert.ok([1,2,3].includes(action.repeat),id);
      if (['sprint','sweep','coil'].includes(action.motion))
        assert.ok(['left','right'].includes(action.dir),id);
      else assert.equal(action.dir,directions[action.motion],id);
      const opposite = {left:'right',right:'left'}[action.dir] || action.dir;
      const expected = [action.dir,opposite,action.dir].slice(0,action.repeat).map(d=>arrows[d]);
      if(id==='kurouzu'){
        assert.doesNotMatch(action.tip,/[↑↓←→]|矢印/);
        assert.match(action.tip,/二度潜る.*鼻先/);
        assert.deepEqual(expected,['↓','↓']);
      }else assert.deepEqual(action.tip.match(/[↑↓←→]/g),expected,id);
    }
    assert.equal(w.ShuRodSpecies.get('koi').motion,'anchor');
    assert.equal(w.ShuRodSpecies.get('unagi').motion,'coil');
    assert.equal(w.ShuRodSpecies.get('bass').repeat,2);
    assert.equal(w.ShuRodSpecies.get('kihada').motion,'sprint');
    assert.equal(w.ShuRodSpecies.get('hoojirozame').motion,'rush');
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose() }
});

test('the fishing chapter teaches only discovered moves without changing the save',()=>{
  const app = boot({...seed(),caught:{kurouzu:1}});
  try {
    const w=app.window, doc=w.document;
    w.open('record');
    const before=w.localStorage.getItem(saveKey);
    doc.querySelector('[data-fishdex-id="kurouzu"]').click();
    doc.querySelector('[data-fishdex-topic="tackle"]').click();
    const pane=doc.querySelector('.fishdex-rod-move[data-dex-sections="tackle"]');
    assert.match(pane.textContent,/竿さばき.*黒潮突進/);
    assert.match(pane.textContent,/鼻先.*黒潮大渦/);
    assert.doesNotMatch(pane.textContent,/[↑↓←→]|矢印/);
    doc.querySelector('[data-fishdex-id="hoojirozame"]').click();
    assert.equal(doc.querySelector('.fishdex-rod-move'),null);
    assert.doesNotMatch(doc.querySelector('#fishdexDetail').textContent,/白い牙の急襲|黒潮突進/);
    assert.equal(w.localStorage.getItem(saveKey),before);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose() }
});
