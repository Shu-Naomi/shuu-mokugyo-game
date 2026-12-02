const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read, saveKey} = require('./game-harness.cjs');
const story = require('./fixtures/current-game-scripts.cjs').load('lake-story');

const ids = w => [...w.document.querySelectorAll('[data-travel-to]')].map(button => button.dataset.travelTo);
const click = (w, selector) => w.document.querySelector(selector).click();
const show = w => {
  if (!w.fieldMenuIsOpen()) click(w, '#menu');
  click(w, '[data-field-menu-target="fastTravel"]');
  assert.ok(w.document.querySelector('#fastTravel.open'));
};
function travel(w,id) {
  show(w);
  click(w,`[data-travel-to="${id}"]`);
  assert.equal(w.document.querySelector('#fastTravelGo').disabled, false, id);
  click(w,'#fastTravelGo');
  assert.equal(w.document.querySelector('.modal.open'), null, id);
  assert.equal(w.eval('isWalkableWorld(s.x,s.y)'), true, id);
}
const resources = w => read(w,'[s.money,s.hp,s.gameMinutes,s.baits,s.caught,s.questCompletions,s.dogAffinity]');

test('older saves retain explicit travel evidence and ignore unrelated fish', () => {
  const save = {mapRegion:'ruralCanals', lakeStory:{visited:{stream:true,unknown:true}},
    fishCatchRecords:{aji:{last:{spotId:'offshore-cove-mid'}}},
    catchMemories:{namazu:{first:{spotId:'mountain-wetCreek-deep'}}}};
  story.normalize(save);
  assert.deepEqual(save.lakeStory.visited, {ruralCanals:true,stream:true,offshore:true,wetland:true,harbor:true});
  assert.equal(story.visit(save,'ruralCanals'),false);
  assert.deepEqual(story.normalize({caught:{unagi:88}}).visited,{});
  assert.equal(story.normalize({log:['船長タツの漁船で星見港へ戻った。帰りの運賃は支払い済み。']}).visited.offshore,true);
});

test('discover a road and a pier, return to the village by menu, then reload the same slot', () => {
  const app=boot(), w=app.window;
  let raw;
  try {
    const before=resources(w);
    show(w); assert.deepEqual(ids(w), ['village']);
    w.eval("$('#fastTravel').dataset.destination='offshore'");
    assert.equal(w.takeFastTravel(),false);
    w.document.querySelector('#fastTravel').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    assert.ok(w.fieldMenuIsOpen());
    assert.equal(w.document.activeElement.dataset.fieldMenuTarget,'fastTravel');
    w.hideFieldMenu();
    w.eval('Object.assign(s,{x:120,y:6,direction:"up"})');
    w.move('up');
    assert.equal(w.eval('s.lakeStory.visited.stream'),true);
    travel(w,'village');
    assert.equal(w.eval('s.mapRegion'),'village');
    assert.deepEqual(read(w,'[s.x,s.y]'),read(w,'[PLAYER_HOME_MAP_RETURN.x,PLAYER_HOME_MAP_RETURN.y]'));
    w.eval('Object.assign(s,{...ShuOffshore.harbor,x:ShuOffshore.harbor.x-3})');
    w.move('right');
    assert.equal(w.eval('s.lakeStory.visited.harbor'),true);
    w.save();
    assert.deepEqual(resources(w),before);
    raw=JSON.parse(w.localStorage.getItem(saveKey));
    assert.equal(raw.lakeStory.visited.harbor,true);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
  const resumed=boot(raw);
  try {
    const w=resumed.window;
    travel(w,'stream');
    assert.equal(w.eval('s.mapRegion'),'stream');
    show(w); assert.deepEqual(ids(w),['village','stream','harbor']);
    click(w,'#fastTravelBack'); assert.ok(w.fieldMenuIsOpen());
    assert.deepEqual(resumed.errors,[]);
  } finally {resumed.dispose();}
});

test('all visited landings have an exit step on the production village layout; ferry uses normal fare each trip', () => {
  const visited={stream:true,mountainPond:true,mountainMarsh:true,cave:true,wetland:true,ruralCanals:true,coast:true,offshore:true};
  const app=boot({...seed(),money:800,lakeStory:{visited}},undefined,{url:'http://localhost/nushi-tsuri/?villageReference=1'});
  try {
    const w=app.window,before=resources(w);
    for (const region of ['stream','mountainPond','mountainMarsh','cave','wetland','ruralCanals','village','harbor']) {
      travel(w,region);
      assert.equal(w.eval('s.mapRegion'),region==='harbor'?'village':region);
      assert.ok(w.eval('[[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>isWalkableWorldSegment(s.x,s.y,s.x+x,s.y+y))'),region);
    }
    assert.deepEqual(resources(w),before);
    show(w);
    const map=w.document.querySelector('#fastTravelPlaces');
    const pins=[...map.querySelectorAll('button[data-travel-to]')];
    assert.equal(new Set(pins.map(p=>p.style.getPropertyValue('--map-x') + ',' + p.style.getPropertyValue('--map-y'))).size,9);
    assert.ok(pins.every(p=>p.getAttribute('aria-label') && p.textContent.trim()));
    assert.equal(map.querySelector('[aria-current="location"]').dataset.travelTo,'harbor');
    click(w,'[data-travel-to="offshore"]');
    assert.equal(map.querySelector('[aria-pressed="true"]').dataset.travelTo,'offshore');
    assert.equal(map.querySelector('[aria-current="location"]').dataset.travelTo,'harbor');
    assert.match(w.document.querySelector('#fastTravelStatus').textContent,/800円.*60分/);
    w.backAction(); assert.deepEqual(resources(w),before);
    travel(w,'offshore');
    assert.deepEqual(read(w,'[s.money,s.gameMinutes,s.mapRegion,s.boatActive]'),[0,before[2]+60,'offshore',false]);
    assert.equal(w.takeFastTravel(),false);
    show(w); click(w,'[data-travel-to="ruralCanals"]');
    assert.match(w.document.querySelector('#fastTravelStatus').textContent,/田園.*支払い済み/);
    click(w,'#fastTravelGo');
    assert.deepEqual(read(w,'[s.money,s.gameMinutes,s.mapRegion]'),[0,before[2]+120,'ruralCanals']);
    show(w); click(w,'[data-travel-to="offshore"]');
    assert.equal(w.document.querySelector('#fastTravelGo').disabled,true);
    assert.equal(w.takeFastTravel(),false); assert.equal(w.eval('s.money'),0);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('tournaments, coastal sailing and shore, interiors, active fishing and invalid landings preserve their state', () => {
  const app=boot({...seed(),lakeStory:{visited:{stream:true,offshore:true}}}),w=app.window;
  try {
    for(const setup of ['s.tournament={phase:"active"}','s.mapRegion="coast";s.boatActive=true',
      's.boatActive=false;s.mapRegion="coast"','s.mapRegion="village";playerHomeState.area="interior"']) {
      w.eval(setup);
      show(w);
      assert.equal(w.document.querySelector('[data-travel-to="stream"]').disabled,true);
      if (w.eval('s.mapRegion') === 'coast') {
        const here=w.document.querySelector('#fastTravelPlaces [aria-current="location"]');
        assert.equal(here.textContent,'星見沿岸');
        assert.equal(here.matches('button'),false);
      }
      w.selectFastTravel('offshore'); assert.equal(w.takeFastTravel(),false);
      w.eval('s.tournament=null;playerHomeState.area=null;s.mapRegion="village";s.boatActive=false');
      w.close(); w.hideFieldMenu();
    }
    w.open('store'); assert.equal(w.openFastTravel(),false); w.close();
    w.eval('battle={phase:"prep"}'); assert.equal(w.openFastTravel(),false); w.eval('battle=null');
    const before=read(w,'[s.mapRegion,s.money,s.gameMinutes,s.x,s.y,s.lakeStory.visited]');
    show(w); click(w,'[data-travel-to="offshore"]');
    w.eval('nearestWalkableWorld=()=>({x:-100,y:-100})');
    assert.equal(w.takeFastTravel(),false);
    assert.deepEqual(read(w,'[s.mapRegion,s.money,s.gameMinutes,s.x,s.y,s.lakeStory.visited]'),before);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});
