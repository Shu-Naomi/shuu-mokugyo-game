const test = require('node:test');
const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../studio-logo.js'),'utf8');

function launch(t,{ready=true,width=1659,reduce=false,soundError=false}={}) {
  const {window:w}=new JSDOM('<main><button>Play</button></main>', {
    url:'https://game.test/',runScripts:'outside-only',pretendToBeVisual:true
  });
  t.after(()=>w.close());
  const d=w.document, title=d.querySelector('main');
  title.inert=false;
  title.firstChild.focus();
  let frame, barks=0, clicks=0;
  const drawings=[];
  Object.defineProperty(d,'currentScript',{value:{src:'https://game.test/nushi-tsuri/studio-logo.js?v=test'}});
  w.performance.now=()=>0;
  w.requestAnimationFrame=fn=>{frame=fn;return 1};
  w.cancelAnimationFrame=()=>{frame=null};
  w.matchMedia=()=>({matches:reduce});
  Object.defineProperties(w.HTMLImageElement.prototype,{
    complete:{get:()=>ready},naturalWidth:{get:()=>width}
  });
  w.HTMLCanvasElement.prototype.getContext=()=>({
    drawImage(img,x,y){drawings.push([x,y]);},clearRect(){},fillRect(){},
    createLinearGradient(){return {addColorStop(){}}}
  });
  d.addEventListener('click',()=>clicks++);
  w.eval(source);
  const host=()=>d.getElementById('studio-launch');
  w.InugoyaStudio.play({title,onBark(){barks++;if(soundError)throw Error('audio disabled')}});
  return {w,host,title,drawings,barks:()=>barks,step:ms=>frame(ms),done(){
    assert.equal(host(),null);
    assert.equal(title.inert,false);
    assert.equal(d.activeElement,title.firstChild);
    assert.equal(clicks,0);
    assert.equal(frame,null);
    assert.equal(w.localStorage.length,0);
  }};
}
test('six cels, one bark, title restored at four seconds even when sound fails',t=>{
  const a=launch(t,{soundError:true});
  assert.equal(a.title.inert,true);
  const shadow=a.host().shadowRoot;
  assert.equal(shadow.querySelector('img').src,'https://game.test/nushi-tsuri/assets/studio-shu.webp');
  for(const ms of [130,1260,1720,2100,2460,2670,3999])a.step(ms);
  assert.equal(new Set(a.drawings.map(String)).size,6);
  assert.equal(a.barks(),1);
  assert.ok(shadow.querySelector('.studio-stage.signed'));
  a.step(4000);
  a.done();
});
for (const key of ['click','Enter','Escape',' ']) test('skip only the logo with '+JSON.stringify(key),t=>{
  const a=launch(t);
  if(key==='click')a.host().shadowRoot.querySelector('button').click();
  else assert.equal(a.w.dispatchEvent(new a.w.KeyboardEvent('keydown',{key,cancelable:true})),false);
  assert.equal(a.barks(),0);
  a.done();
});
test('reduced motion shows one still frame',t=>{
  const a=launch(t,{reduce:true});
  a.step(1800);
  assert.equal(a.drawings.length,1);
  assert.equal(a.barks(),0);
  a.step(4000);
  a.done();
});
test('unavailable or stalled illustration releases title',t=>{
  launch(t,{width:0}).done();
  const a=launch(t,{ready:false});
  a.step(2001);
  a.done();
});
