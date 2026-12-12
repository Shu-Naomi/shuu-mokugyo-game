const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read} = require('./game-harness.cjs');
const aquarium = require('./fixtures/current-game-scripts.cjs').load('aquarium-life');

test('duplicate rods and discoveries acknowledge actual awards without rewriting money or the selected entry', () => {
  const app = boot({...seed(), soundEnabled:false, ownedRods:['bamboo','starGazer'],
    rodCopies:{starGazer:3},rodLevels:{starGazer:3}}, {money:[40,16],rod:[60,16],fishdexDiscovered:[60,18]});
  const w=app.window, doc=w.document, fx=w.ShuTownRewards;
  const label=()=>doc.querySelector('.town-reward')?.textContent;
  const click=id=>doc.querySelector('#inventory [data-rod-duplicate="'+id+'"]').click();
  try {
    const animated = [];
    w.Element.prototype.animate = function() { animated.push(this);return {cancel(){}}; };
    w.eval('lakeEffects.reward=1');
    w.openInventory('tackle');
    click('upgrade');
    assert.equal(label(),'星見の竿　＋4');
    assert.deepEqual(read(w,'[s.rodCopies.starGazer,s.rodLevels.starGazer,s.money]'),[2,4,4321]);
    click('sell');
    assert.deepEqual(read(w,'[s.rodCopies.starGazer,s.rodLevels.starGazer,s.money]'),[1,4,16321]);
    w.close();
    fx.credit(1250,false);
    assert.equal(label(),'＋1,250円');
    assert.equal(doc.getElementById('money').textContent,'16321');
    assert.equal(doc.querySelector('.town-reward').style.pointerEvents,'none');
    doc.dispatchEvent(new w.Event('pointerdown'));
    assert.equal(label(),undefined);
    w.eval('s.caught.iwana=1;fishdexSelectedId="funa"');
    fx.caught(500,'iwana',false);
    w.open('record');
    assert.equal(label(),'図鑑に 1 種登録');
    assert.equal(read(w,'fishdexSelectedId'),'funa');
    assert.ok(animated.some(el=>el.dataset.fishdexId==='iwana'));
    doc.dispatchEvent(new w.Event('pointerdown'));
    w.renderRecord();
    assert.equal(label(),undefined);
    w.eval('lakeEffects.reward=0');
    fx.credit(700,false);
    fx.rod('upgrade',5,false);
    assert.equal(label(),undefined);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});

test('rare partners echo a dive in the tank without moving ordinary fish or changing feeding poses', () => {
  const app=boot(),w=app.window;
  try {
    const box={width:380,height:160};
    const group=['funa','koi','moroko'].map((species,i)=>({species,uid:'pet-'+i,length:1800,
      ...(i<2?{mutation:{checked:true,kind:'gold'}}:{})}));
    const old=JSON.stringify(group);
    const sample=t=>aquarium.layout(group,[],box.width,box.height,t,()=>2).poses;
    let dives=0;
    for(let i=0;i<=320;i++){
      const time=i/20, poses=sample(time), before=structuredClone(poses);
      w.ShuTownRewards.school(group,poses,box,time,null);
      assert.deepEqual(poses[2],before[2]);
      if (before[0].y!==poses[0].y && before[1].y!==poses[1].y) dives++;
      for (let k=0;k<2;k++){
        const pose=poses[k];
        assert.equal(pose.x,before[k].x);
        assert.equal(pose.yaw,before[k].yaw);
        assert.ok(pose.y-pose.height/2>=box.height*.08-1e-6);
        assert.ok(pose.y+pose.height/2<=box.height*.78+1e-6);
      }
    }
    assert.ok(dives>50);
    const unchanged=sample(2);
    w.ShuTownRewards.school(group,unchanged,box,2,{at:1});
    assert.deepEqual(unchanged,sample(2));
    w.eval('lakeEffects.reward=0');
    w.ShuTownRewards.school(group,unchanged,box,2,null);
    assert.deepEqual(unchanged,sample(2));
    assert.equal(JSON.stringify(group),old);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});
