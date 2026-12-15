'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const start=require('./browser-start-adventure.cjs');

// Both pages run with the normal release gate and a fresh, disposable profile.
module.exports=async function albumCheck(browser,url,dir){
  const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,locale:'ja-JP',serviceWorkers:'block'});
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(8000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400&&r.url().includes('/nushi-tsuri/'))errors.push(r.url())});
  const tap=q=>p.locator(q).tap();
  const shot=name=>p.screenshot({path:path.join(dir,name+'.png'),animations:'disabled'});
  const resume=()=>start(p,true,{slot:1,isNew:false});
  const state=()=>p.evaluate(()=>({time:s.gameMinutes,rows:s.campMemories}));
  const other=()=>p.evaluate(()=>['nushi-inugoya-v2','nushi-inugoya-v2-slot2',ShuVillageProductionSession.keyFor(2)].map(k=>localStorage.getItem(k)));
  async function openAlbum(expected){
    await tap('#menu');
    await tap('[data-field-menu-target="campAlbum"]');
    assert.equal(await p.locator('#campAlbumPosition').textContent(),expected);
  }
  async function camp(value,cancel=false){
    await tap('#menu');
    await tap('#lakeCampMenu');
    await p.locator('#timedRestTime').fill(value);
    if(cancel)return tap('#timedRestCancel');
    await tap('#timedRestStart');
    assert.equal(await p.evaluate(()=>beginTimedRest()),false);
    await p.clock.runFor(480);
    if(value==='00:15')await shot('fire-shuu');
    if(await p.locator('#timedRestFilm').isVisible())await tap('#timedRestFilm');
  }
  try{
    await p.clock.install({time:new Date('2026-12-15T00:00:00Z')});
    await p.clock.pauseAt('2026-12-15T00:00:01Z');
    await p.goto(new URL('release-252-148.html',url).href);
    await start(p,true,{slot:1,avatar:'girl',dog:'shuu',name:'旅人'});
    await tap('#lakeIntroSkip');
    await p.evaluate(()=>{
      s.mapRegion='village';s.tournament=null;s.dogFollowing=true;s.gameMinutes=1080;
      for(let x=1;x<240;x+=2)for(let y=1;y<135;y+=2){
        s.x=x;s.y=y;
        if(isWalkableWorld(x,y)&&canCampAtLake()){
          if(!save()||!ShuVillageReleaseGate.adapter.writeNew(2,{...s,playerName:'別の冒険'}))throw Error('fixture');
          return;
        }
      }
      throw Error('shore missing');
    });
    const marker=await other();
    assert.ok(marker[2]);
    await p.goto(url);
    await resume();
    assert.deepEqual(await state(),{time:1080,rows:[]});
    await openAlbum('0 / 0');
    await tap('#campAlbumClose');
    await camp('21:00',true);
    assert.deepEqual(await state(),{time:1080,rows:[]});
    await camp('19:00');
    assert.deepEqual(await state(),{time:1140,rows:[]});
    await camp('00:15');
    const first=await state();
    assert.equal(first.time,1455);
    assert.equal(first.rows.length,1);
    assert.equal(first.rows[0].dogName,'シュウ');
    await p.reload();await resume();
    assert.deepEqual(await state(),first);
    await camp('04:59');
    assert.deepEqual((await state()).rows,first.rows);
    await p.evaluate(()=>{s.dog='grey';s.dogFollowing=false;s.gameMinutes=2660;render();});
    await camp('21:00');
    assert.deepEqual((await state()).rows,first.rows);
    await p.evaluate(()=>{s.dogFollowing=true;s.dogNames.shuu='改名';render();});
    await camp('22:00');
    const saved=await state();
    assert.equal(saved.rows.length,2);
    assert.equal(saved.rows[1].dog,'grey');
    await p.reload();await resume();
    assert.deepEqual(await state(),saved);
    await openAlbum('2 / 2');
    assert.match(await p.locator('#campAlbumEntryDate').textContent(),/21:00/);
    await tap('#campAlbumPrev');
    assert.match(await p.locator('#campAlbumEntryStory').textContent(),/シュウ/);
    assert.equal(await p.locator('#campAlbumPrev').isDisabled(),true);
    await shot('album-shuu');
    await tap('#campAlbumNext');
    assert.equal(await p.locator('#campAlbumNext').isDisabled(),true);
    await tap('#campAlbumClose');
    await p.setViewportSize({width:640,height:320});
    await p.clock.runFor(100);
    await openAlbum('2 / 2');
    await shot('album-grey-small');
    for(const id of ['campAlbum','campAlbumPage']){
      const size=await p.locator('#'+id).evaluate(el=>[el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth]);
      assert.ok(size.every(d=>d<2),id+' overflow '+size);
    }
    await tap('#campAlbumPrev');await tap('#campAlbumNext');await tap('#campAlbumClose');
    assert.deepEqual(await other(),marker);
    assert.deepEqual(errors,[]);
    console.log('CAMP_ALBUM_PASS old save, cancel, day, midnight, reload, absent, two nights, names, 844x390, 640x320, slot separation');
    await p.evaluate(()=>{
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key===ShuVillageProductionSession.keyFor(1))throw new DOMException('full','QuotaExceededError');
        return write.call(this,key,value);
      };
      s.gameMinutes=4080;
    });
    await tap('#menu');await tap('#lakeCampMenu');
    await p.locator('#timedRestTime').fill('21:00');await tap('#timedRestStart');
    await p.locator('#villageSaveGate').waitFor({state:'visible'});
    assert.match(await p.locator('#villageSaveGate').textContent(),/保存保護/);
    await p.reload();await resume();
    assert.deepEqual((await state()).rows,saved.rows);
    assert.deepEqual(await other(),marker);
    assert.deepEqual(errors,[]);
    console.log('CAMP_QUOTA_PASS previous save survives failed write');
  }catch(e){
    console.error('album failure',errors,await p.locator('#villageSaveGate').allTextContents());
    await shot('album-failure').catch(()=>{});
    throw e;
  }finally{await ctx.close();}
};
