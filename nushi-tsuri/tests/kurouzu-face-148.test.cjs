const test = require('node:test');
const assert = require('node:assert/strict');
const {createCanvas,loadImage} = require('@napi-rs/canvas');
const camera = require('./fixtures/current-game-scripts.cjs').load('white-shark');

test('the offline strike sheet pins the brow and hook while the whole lower jaw opens', async () => {
  require('./release-assets.cjs').releaseAssets().assertCached(camera.lordAtlas);
  const image = await loadImage(require('node:path').join(__dirname, '..', camera.lordAtlas));
  assert.deepEqual([image.width,image.height],[1280,688]);
  const c = createCanvas(896,448).getContext('2d');
  c.scale(2,2);
  let brow, lastChin = 0;
  for (let frame=0;frame<20;frame++) {
    c.clearRect(0,0,448,224);
    camera.drawLordHead(c,frame/19,image);
    const head = c.getImageData(336,230,224,66).data;
    if (brow) assert.deepEqual(head,brow);
    brow = head;
    for (const x of [178,270]) {
      const rgba = c.getImageData(2*x-11,266,22,26).data;
      const amber = rgba.filter((r,i) => i%4===0 && r>90 && r>rgba[i+1]*1.3 && r>rgba[i+2]*1.5);
      assert.ok(amber.length>2 && amber.length<38, 'a small glint at each eye');
    }
    const seam = c.getImageData(448,292,1,156).data;
    const chin = seam.findLastIndex((v,i) => i%4===3 && v>200);
    assert.ok(chin >= lastChin, 'the jaw opens steadily');
    for(let i=3;i<chin-4;i+=4)assert.ok(seam[i]>220,'lip and chin remain connected');
    lastChin=chin;
    if(frame===0)assert.ok(chin<100*4);
    // The hook meets the red gum above the teeth at the same place in every cell.
    const [r,g,b,a] = c.getImageData(448,314,1,1).data;
    assert.ok(a===255 && r>g && r>b, 'the gum stays on the hook');
  }
  assert.ok(lastChin >= 142*4 && lastChin < 150*4);
});

test('the turn eases out in shadow without changing the great white camera', () => {
  assert.equal(camera.lordMix(3),1);
  for (const dir of [-1,1]) {
    const half=camera.lordMix(3+dir*.10);
    assert.ok(half>.45 && half<.55);
    assert.equal(camera.lordMix(3+dir*.2),0);
  }
  for(const boss of [false,true]) {
    const scene={classList:{add(){}}};
    const state=camera.begin(scene,createCanvas(640,320),0,false,boss);
    const light=t=>camera.tick(state,t,6,false).light;
    assert.ok(light(1100)>1);
    assert.ok(boss ? light(1340)<.25 : light(1340)>1);
    assert.ok(light(1650)>.9);
  }
});

test('the rushing head clears the rod status card and fits between side controls', () => {
  const fish = {offsetWidth:208,offsetHeight:104};
  for (const [w,h,floor] of [[568,281,208],[640,281,207],[844,351,262]]) {
    const panel={'#rodCard':{offsetTop:floor},'#battleUi':{offsetLeft:w*.03,offsetWidth:w*.34},
      '.battle-actions':{offsetLeft:w*.96-202}};
    const scene={clientWidth:w,clientHeight:h,querySelector:s=>panel[s],classList:{add(){}}};
    const state=camera.begin(scene,createCanvas(640,320),0,false,true);
    for(let ms=960;ms<=1180;ms+=10){
      const shot=camera.tick(state,ms,5,false);
      for(const rod of [true,false]){
        const p={displayScale:1,rotation:0,stretch:1,squash:1,offsetX:0,offsetY:0};
        camera.frame(p,shot,fish,scene,65,50);
        if(rod)p.offsetY-=h*.085*shot.focus;
        camera.frameLord(p,shot,fish,scene,65,50,rod);
        const scale=p.displayScale*fish.offsetHeight/224;
        if(rod){
          assert.ok(h*.5+p.offsetY+(79+29*shot.gape)*scale < floor-3,'lower jaw clears the card');
          assert.ok(h*.5+p.offsetY-17*scale > 0,'the crown stays on screen');
        }else{
          const center=.65*w+p.offsetX;
          assert.ok(center-55*scale > w*.37,'cheek clears the tension meter');
          assert.ok(center+55*scale < w*.96-202,'cheek clears the reel button');
        }
      }
    }
  }
});
