const {test}=require('node:test');
const assert=require('node:assert/strict');
const current=require('./fixtures/current-game-scripts.cjs');
const motion=current.load('fish-motion'),aquarium=current.load('aquarium-life');
const species=['katsuo','suma','kihada','binnaga','aosame','yoshikirizame','shiira'];

test('pelagic tail strokes use the rear of the body and distinguish the two sharks',()=>{
  const profiles=species.map(id=>motion.profiles[id]);
  assert.equal(new Set(profiles.map(p=>JSON.stringify(p))).size,7);
  for(const id of ['katsuo','suma','kihada','binnaga','aosame']){
    const p=motion.profile(id);
    assert.ok(p.shoulder>motion.profile('yoshikirizame').shoulder,id+' keeps a firmer forebody');
    assert.ok(motion.fightProfile(id).cadence>motion.fightProfile('yoshikirizame').cadence);
  }
});

test('inspection and tank turns follow each pelagic gait while the tail continues beating',()=>{
  for(const id of species){
    const {speed,turnSeconds}=aquarium.gait(id);
    const start=4.2/speed;
    const frames=[0,.25,.5,.75,1].map(step=>aquarium.inspection(id,start+step*turnSeconds));
    assert.ok(Math.abs(frames[0].yaw)<1e-6 && Math.abs(frames[4].yaw-Math.PI)<1e-6,id);
    assert.ok(Math.abs(frames[2].yaw-Math.PI/2)<1e-6,id+' rotates through face on');
    for(let i=1;i<frames.length;i++){
      assert.ok(frames[i].yaw>frames[i-1].yaw && frames[i].swimFrame>frames[i-1].swimFrame,id);
    }
    const resident={species:id,uid:'fish1',length:5000};
    const poseAt=seconds=>aquarium.layout([resident],[],640,320,seconds,()=>3).poses[0];
    const centre=Math.PI/(2*.2*speed);
    assert.ok(Math.abs(poseAt(centre).yaw-Math.PI/2)<1e-6,id+' faces forward at the wall');
    assert.ok(poseAt(centre-.25).yaw<poseAt(centre+.25).yaw);
    assert.equal(poseAt(centre).swimFrame,motion.phase(id,centre,speed,false,0),id+' runs the shared stroke clock');
  }
  assert.ok(aquarium.gait('yoshikirizame').turnSeconds>aquarium.gait('suma').turnSeconds);
  assert.ok(aquarium.gait('shiira').depth<aquarium.gait('binnaga').depth);
});
