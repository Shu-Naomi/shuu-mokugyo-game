'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const game = path.resolve(__dirname,'..');
const html = fs.readFileSync(path.join(game,'tools/templates/game-index.html'),'utf8');
const dogs = ['shuu','riku','grey'];
function sceneRuntime(){
  const calls=[];
  const ctx=new Proxy({}, {get:(obj,key)=>obj[key] ?? ((...args)=>calls.push([key,...args]))});
  const canvas={dataset:{},width:320,height:180,getContext:()=>ctx};
  const nodes={'#dogCareSceneCanvas':canvas,'#petSceneCanvas':canvas,'#dog':{style:{}},
    '#player':{style:{}},'#petScene':{style:{}}};
  const image={complete:true,naturalWidth:1280};
  const runtime={
    calls,nodes,$:id=>nodes[id],document:{hidden:false},villageSaveSuspended:false,
    matchMedia:()=>({matches:false}),dogCareScene:{startedAt:0,duration:1000},
    drawDogCareHearts(){},drawDogCareBackdrop(){},updateDogCareCatchButton(){},
    dogIds:dogs,dogIdleImage:image,dogProfileData:{shuu:{},riku:{},grey:{}},
    dogImages:{shuu:image,riku:image,grey:image},petSceneImage:image,petSceneFrame:0,
    fieldGreeting:null,companionReaction:null,s:{x:25,y:54,avatar:'boy',dog:'shuu'},
    worldToMapX:v=>v,worldToMapY:v=>v,dogDisplayLeft:()=>27,dogFollowPosition:()=>({})
  };
  const methods=['dogCareEase','drawDogCareScene','drawDogTrick','renderPetScene',
    'drawPetScene','drawPartnerPose','tracePetTail','finishFieldGreeting'];
  vm.runInNewContext(methods.map(name=>{
    const start=html.indexOf('      function '+name+'(');
    assert.notEqual(start,-1,name);
    return html.slice(start,html.indexOf('\n      }',start)+8);
  }).join('\n'),runtime);
  return runtime;
}

test('Offshore greetings show the pair before hiding either actor, and restore both',()=>{
  const css=fs.readFileSync(path.join(game,'offshore-island-252-159.css'),'utf8');
  assert.match(css,/offshore\s*>\s*:not\(#player\)[^{]*:not\(#petScene\)/);
  const r=sceneRuntime();
  for(const id of dogs)for(const avatar of ['girl','boy'])for(const paw of [true,false]){
    Object.assign(r.s,{dog:id,avatar});
    r.fieldGreeting={at:Date.now()-650,paw};
    r.calls.length=0;
    r.renderPetScene();
    assert.match(r.nodes['#petScene'].className,/\bactive\b/);
    assert.equal(r.nodes['#dog'].style.visibility,'hidden');
    assert.equal(r.calls.find(([op])=>op==='drawImage')[2],200*(dogs.indexOf(id)+(avatar==='girl'?3:0)));
    r.finishFieldGreeting();
    assert.equal(r.nodes['#dog'].style.visibility,'visible');
    assert.equal(r.nodes['#player'].style.visibility,'visible');
  }
  r.petSceneImage.complete=false;
  r.fieldGreeting={at:Date.now(),paw:true};
  r.renderPetScene();
  assert.equal(r.nodes['#dog'].style.visibility,'visible');
  assert.equal(r.nodes['#player'].style.visibility,'visible');
});

test('Call alternates front strides, anchors the feet and settles on both paws',()=>{
  const r=sceneRuntime();
  for(const id of dogs){
    Object.assign(r.dogCareScene,{dogId:id,mode:'call'});
    const poses=new Set();
    for(let t=0;t<=1000;t+=20){
      r.calls.length=0;r.drawDogCareScene(t);
      const [,img,x,y,w,h,dx,dy,dw,dh]=r.calls.find(([op])=>op==='drawImage');
      assert.equal(img,r.dogImages[id]);assert.equal(x,0);
      assert.ok(y+h<=(id==='riku'?1086:960));
      assert.ok(Math.abs(dy+dh-(119+46*r.dogCareEase(t/700)))<1.3);
      poses.add(y);
      if(t===0||t>=700)assert.equal(y,id==='riku'?413:320);
    }
    assert.equal(poses.size,3);
  }
});

test('Both paw tricks lift toward the viewer and leave the ground intact',()=>{
  const r=sceneRuntime();
  for(const id of dogs)for(const trick of ['お手','おかわり']){
    r.calls.length=0;
    r.drawDogTrick(r.nodes['#dogCareSceneCanvas'].getContext('2d'),id,trick,.5);
    assert.ok(!r.calls.some(([op])=>op==='rotate'||op==='clearRect'));
    const draws=r.calls.filter(([op])=>op==='drawImage');
    const toe=draws.at(-1),forearm=draws.at(-2);
    assert.equal(forearm[7]+forearm[9],toe[7]);
    assert.ok(toe[7]+toe[9]<(id==='riku'?232:300)-20);
    assert.equal(toe[6]<150,trick==='お手');
  }
});
