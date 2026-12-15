const test = require('node:test');
const assert = require('node:assert/strict');
const {createCanvas} = require('@napi-rs/canvas');
const camera = require('./fixtures/current-game-scripts.cjs').load('white-shark');

test('Kurouzu keeps both eyes and hook fixed through the entire bite', () => {
  const c = createCanvas(448,224).getContext('2d');
  let brow, lastChin = 0;
  for (const gape of [0, .2, .5, .8, 1]) {
    c.clearRect(0,0,448,224);
    camera.drawLordHead(c,gape);
    const head = c.getImageData(168,115,112,37).data;
    if (brow) assert.deepEqual(head,brow);
    brow = head;
    for (const x of [176,248]) {
      const rgba = c.getImageData(x,130,24,14).data;
      const fire = rgba.filter((r,i) => i%4===0 && r>190 && rgba[i+1]<200 && rgba[i+2]<100);
      assert.ok(fire.length>10, 'both eyes retain the hot edge');
    }
    const seam = c.getImageData(224,157,1,67).data;
    const chin = seam.findLastIndex((v,i) => i%4===3 && v>200);
    assert.ok(chin > lastChin, 'the jaw opens steadily');
    for(let i=3;i<=chin;i+=4)assert.ok(seam[i]>220,'lip and chin remain connected');
    lastChin=chin;
  }
  assert.ok(lastChin >= 54*4 && lastChin < 65*4);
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
          assert.ok(h*.5+p.offsetY+(78+25*shot.gape)*scale < floor-3,'lower jaw clears the card');
          assert.ok(h*.5+p.offsetY-17*scale > 0,'the crown stays on screen');
        }else{
          const center=.65*w+p.offsetX;
          assert.ok(center-54*scale > w*.37,'cheek clears the tension meter');
          assert.ok(center+54*scale < w*.96-202,'cheek clears the reel button');
        }
      }
    }
  }
});
