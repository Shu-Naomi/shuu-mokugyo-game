const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {createCanvas, loadImage} = require('@napi-rs/canvas');
const art = require('./fixtures/current-fish-art.cjs');

test('ishidai keeps its painted flank and lip when it opens its jaw after a turn', async () => {
  const id = art.fightVariants.ishidai;
  const images = new Map();
  for (const asset of art.assets(id)) {
    images.set(asset, await loadImage(path.join(__dirname, '..', asset)));
  }
  const ctx = createCanvas(448,224).getContext('2d');
  const resolve = asset => images.get(asset);
  let flankArea;
  for (const [cells, frame] of [[7,0],[8,0],[3,1],[3,2]]) {
    assert.ok(art.draw(ctx, images.values().next().value, id, cells, frame, resolve, {swimFrame:0,swimDrive:0}));
    const [u,v] = art.pose(id,cells,frame).target;
    const lip = ctx.getImageData(Math.round(u*448)-2,Math.round(v*224)-2,5,5).data;
    assert.ok(lip.some((c,i) => i%4 === 3 && c>=150), 'painted lip under the hook');
    const flank = ctx.getImageData(0,0,Math.round(u*448)-22,224).data;
    const area = flank.reduce((sum,c,i) => sum + Number(i%4 === 3 && c>=150), 0);
    flankArea ??= area;
    assert.ok(area > 0 && Math.abs(area / flankArea - 1) < .01, 'the jaw moves without replacing or resizing the flank');
  }
});

test('the body passes through the frontal drawing without jumping across the aquarium', async () => {
  const ctx = createCanvas(448, 224).getContext('2d');
  for (const id of ['ainame', 'madai', 'shirogisu', 'kasago', 'koi', 'unagi', 'hoshikagami', 'namazu', 'magochi']) {
    const image = await loadImage(path.join(__dirname, '..', art.species[id].asset));
    let previous;
    for (let step = 0; step <= 96; step++) {
      const heading = step / 16;
      assert.ok(art.draw(ctx, image, id, 7, heading, () => image));
      const pixels = ctx.getImageData(0, 0, 448, 224).data;
      let mass = 0, moment = 0;
      for (let y = 0; y < 224; y += 2) {
        for (let x = 0; x < 448; x += 2) {
          if (pixels[(y * 448 + x) * 4 + 3] <= 100) continue;
          mass++;
          moment += x;
        }
      }
      assert.ok(mass > 600, id + ' keeps a visible body');
      const center = moment / mass;
      if (previous !== undefined) {
        assert.ok(Math.abs(center - previous) < 14, id + ' jumped at heading ' + heading);
      }
      previous = center;
      const [u, v] = art.pose(id, 7, heading).target;
      const lip = ctx.getImageData(Math.round(u * 448) - 5, Math.round(v * 224) - 5, 11, 11).data;
      assert.ok(lip.some((value, n) => n % 4 === 3 && value > 100), id + ' lip at heading ' + heading);
    }
  }
});

test('the hook follows each species continuously through all 97 displayed yaw samples', () => {
  for (const id of Object.keys(art.species)) {
    let previous = art.pose(id, 7, 0).target;
    for (let step = 1; step <= 96; step++) {
      const heading = step / 16;
      const target = art.pose(id, 7, heading).target;
      const distance = Math.hypot((target[0] - previous[0]) * 448, (target[1] - previous[1]) * 224);
      assert.ok(distance < 5, id + ' hook jumped at heading ' + heading + ' by ' + distance + ' pixels');
      previous = target;
    }
  }
});

test('older atlases with transparent padding keep the hook on painted mouth pixels', async () => {
  const ctx = createCanvas(448, 224).getContext('2d');
  for (const [id, heading] of [['sayori', .75], ['mahaze', 4.75], ['medaka', 5], ['herabuna', 0]]) {
    const image = await loadImage(path.join(__dirname, '..', art.species[id].asset));
    assert.ok(art.draw(ctx, image, id, 7, heading, () => image, {swimFrame: 2}));
    const [x, y] = art.pose(id, 7, heading).target;
    const pixels = ctx.getImageData(Math.round(x * 448) - 2, Math.round(y * 224) - 2, 5, 5).data;
    assert.ok(pixels.some((value, n) => n % 4 === 3 && value >= 150), id + ' lip at heading ' + heading);
  }
});

// Find connected dark patches near eye level. Ignore thin outlines, isolated
// scale marks and the long dark streaks left by distorted pupils.
function pupils(ctx,mouthX,eyeY){
  const {width,data}=ctx.getImageData(mouthX-56,eyeY-12,113,25);
  const dark=new Uint8Array(data.length/4),eyes=[];
  for(let i=0;i<data.length;i+=4)
    dark[i/4]=data[i+3]>160&&data[i]+data[i+1]+data[i+2]<105;
  for(let i=0;i<dark.length;i++){
    if(!dark[i])continue;
    const patch=[i];
    dark[i]=0;
    let left=width,right=0,top=25,bottom=0;
    for(const p of patch){
      const x=p%width,y=Math.floor(p/width);
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const j=p+dy*width+dx;
        if(x+dx>=0&&x+dx<width&&dark[j]){dark[j]=0;patch.push(j);}
      }
    }
    const w=right-left+1,h=bottom-top+1,y=(top+bottom)/2-12;
    if(Math.abs(y)<=3&&w>=3&&w<=8&&h>=5&&h<=13&&patch.length>=12&&patch.length>.45*w*h)
      eyes.push({x:(left+right)/2-56,y});
  }
  return eyes.sort((a,b)=>a.x-b.x);
}

// Approximate eye height above the lip and frontal eye spacing at 448 × 224.
for(const [id,rise,span] of [['namazu',14,65],['tanago',12,49],['browntrout',6,55]]){
  test(id+' keeps the hook on the fish and both eyes intact through the front turn',async()=>{
    const image=await loadImage(path.join(__dirname,'..',art.assets(id)[0]));
    const ctx=createCanvas(448,224).getContext('2d');
    for(let step=0;step<=96;step++){
      const yaw=step/16,label=id+' yaw '+yaw;
      const motion={swimFrame:15.3+(step-48)/6,swimDrive:.42,elevated:true,swimEffort:1};
      ctx.clearRect(0,0,448,224);
      assert.ok(art.draw(ctx,image,id,7,yaw,()=>image,motion),label);
      const [u,v]=art.fightLip(id,art.pose(id,7,yaw,true));
      const x=Math.floor(u*448),y=Math.floor(v*224);
      assert.ok(ctx.getImageData(x,y,1,1).data[3]>=150,label+' hook contact');
      // Includes 2.625 and 3.375 as well as their neighboring poses.
      if(step<41||step>55)continue;
      const eyes=pupils(ctx,x,y-rise);
      assert.equal(eyes.length,2,label+' distinct pupils');
      const [a,b]=eyes;
      assert.ok(a.x<0&&b.x>0&&Math.abs(a.y-b.y)<=3,label+' eye alignment');
      assert.ok(b.x-a.x>=.8*span&&b.x-a.x<=1.1*span,label+' eye spacing');
    }
  });
}

test('brown trout forehead widens to the eyes on both sides of a turn', async () => {
  const id = 'browntrout';
  const image = await loadImage(path.join(__dirname, '..', art.species[id].asset));
  const ctx = createCanvas(448, 224).getContext('2d');
  const fight = {swimDrive: .42, elevated: true};
  const samples = [{swimFrame: 3}, {...fight, swimFrame: 14.66},
    {...fight, swimFrame: 0, resistanceBend: -1.2}, {...fight, swimFrame: 0, resistanceBend: 1.2}];
  for (let step = 40; step <= 56; step++) {
    const yaw = step / 16;
    for (const motion of samples) {
      assert.ok(art.draw(ctx, image, id, 7, yaw, () => image, motion));
      const lip = Math.round(art.fightLip(id, art.pose(id, 7, yaw))[1] * 224);
      // Trace from the crown to just above the eyes. Allow one pixel of
      // stair-stepping, but no cut-in as the nearer cheek becomes visible.
      const {data} = ctx.getImageData(0, lip - 34, 448, 25);
      let left = 448, right = -1;
      for (let y = 0; y < 25; y++) {
        let x0 = 0, x1 = 447;
        const alpha = x => data[4 * (448 * y + x) + 3];
        while (x0 < 448 && alpha(x0) < 128) x0++;
        while (x1 >= 0 && alpha(x1) < 128) x1--;
        assert.ok(x0 <= x1 && x0 <= left + 1 && x1 >= right - 1,
          'forehead contour at yaw ' + yaw + ', row ' + (lip - 34 + y));
        left = Math.min(left, x0);
        right = Math.max(right, x1);
      }
    }
  }
});
