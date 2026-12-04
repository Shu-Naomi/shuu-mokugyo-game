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

test('the seven pelagic fight sprites sweep further laterally under load while the hooked head stays registered',async()=>{
  const path=require('node:path');
  const {createCanvas,loadImage}=require('@napi-rs/canvas');
  const {reference,silhouette,sourceMarks,trackColumns,quantile,range}=require('./projected-fish-silhouette.cjs');
  const art=current.load('fish-art'),ctx=createCanvas(448,224).getContext('2d');
  for(const id of species){
    const image=await loadImage(path.join(__dirname,'..',art.assets(id)[0])),resolve=()=>image;
    const heading=1.5;
    reference.ShuFishArt.draw(ctx,image,id,7,heading,resolve,{swimFrame:0,swimDrive:.85});
    const lip=reference.ShuFishArt.fightLip(id,art.pose(id,7,heading,true));
    const mouth=()=>Buffer.from(ctx.getImageData(Math.round(lip[0]*448)-7,Math.round(lip[1]*224)-7,15,15).data);
    const neutral=silhouette(ctx),source=sourceMarks(neutral),originalMouth=mouth(),sweeps=[];
    for(const drive of [.12,.85]){
      const edges=[],motion=[];
      for(let frame=0;frame<16;frame++){
        assert.ok(art.draw(ctx,image,id,7,heading,resolve,{swimFrame:frame/2,swimDrive:drive,swimEffort:1.6}));
        assert.deepEqual(mouth(),originalMouth,id+' upper lip holds the hook through the stroke');
        const painted=silhouette(ctx),track=trackColumns(painted,source,lip[0]*448,neutral.left,.62,1.35);
        assert.ok(track.samples.length>10,id+' same markings found behind the head');
        assert.ok(track.samples.every(mark=>mark.y===0),id+' caudal marks stay level');
        edges.push(painted.left);
        motion.push(quantile(track.samples.map(mark=>mark.x),.5));
      }
      assert.ok(range(edges)>=12,id+' visible sweep on the 448px sprite');
      sweeps.push(range(motion));
    }
    assert.ok(sweeps[1]>=20 && sweeps[1]>sweeps[0]*1.25,id+' tail markings travel further under load '+sweeps);
  }
});

test('the lake and marine fish keep their hooked lip through the full painted turn',async()=>{
  const path=require('node:path');
  const {createCanvas,loadImage}=require('@napi-rs/canvas');
  const art=current.load('fish-art'),ctx=createCanvas(448,224).getContext('2d');
  for(const id of ['oomejirozame','oomejirozameOrange','akame','harisenbon','kanehira','hasu','biwamasu',
    'biwakoounamazu','tobiuo','tachiuo','minokasago','matsukasauo']){
    const image=await loadImage(path.join(__dirname,'..',art.assets(id)[0]));
    for(let i=0;i<=96;i++){
      const heading=i/16,frame=i%8;
      assert.ok(art.draw(ctx,image,id,7,heading,()=>image,{swimFrame:frame,swimDrive:.75,swimEffort:1.7}));
      const [u,v]=art.fightLip(id,art.pose(id,7,heading,true));
      const alpha=ctx.getImageData(Math.floor(u*448),Math.floor(v*224),1,1).data[3];
      assert.ok(alpha>=150,id+' upper jaw at heading '+heading);
    }
  }
  assert.ok(aquarium.gait('oomejirozame').turnSeconds>aquarium.gait('akame').turnSeconds);
  assert.ok(aquarium.gait('harisenbon').speed<aquarium.gait('oomejirozame').speed);
});
