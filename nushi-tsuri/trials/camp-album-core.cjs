/* Camp memories: one page per evening, recorded by the existing rest transaction. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ShuCampAlbum=api;})(globalThis,function albumFactory(){
  'use strict';
  const DAY=1440,DUSK=19*60,DAWN=5*60;
  const dogs=['shuu','riku','grey'];
  const safeMinute=x=>Number.isSafeInteger(x)&&x>=0&&x<=Number.MAX_SAFE_INTEGER-2*DAY;
  function nightFor(from,to){
    if(!safeMinute(from)||!safeMinute(to)||to<=from||to-from>DAY)return null;
    const day=Math.floor(from/DAY);
    for(let n=Math.max(0,day-1);n<=day+1;n++){
      if(from<(n+1)*DAY+DAWN&&to>n*DAY+DUSK)return n;
    }
    return null;
  }
  function cleanLabel(value,fallback){return typeof value==='string'&&value.trim()?Array.from(value.replace(/[\u0000-\u001f\u007f]/g,'').trim()).slice(0,80).join('')||fallback:fallback;}
  function normalize(raw){
    if(!Array.isArray(raw))return [];
    const out=new Map();
    for(const row of raw){
      if(!row||!dogs.includes(row.dog)||!Number.isSafeInteger(row.night)||row.night<0||nightFor(row.from,row.to)!==row.night||out.has(row.night))continue;
      out.set(row.night,{night:row.night,from:row.from,to:row.to,dog:row.dog,dogName:cleanLabel(row.dogName,row.dog),spot:cleanLabel(row.spot,'湖畔')});
    }
    return Array.from(out.values()).sort((a,b)=>a.night-b.night);
  }
  function record(state,{kind,from,to,dogName,spot}={}){
    if(!state||kind!=='camp'||state.dogFollowing===false||!dogs.includes(state.dog))return null;
    const night=nightFor(from,to);
    if(night===null)return null;
    const rows=normalize(state.campMemories);
    if(rows.some(row=>row.night===night))return null;
    const row={night,from,to,dog:state.dog,dogName:cleanLabel(dogName,state.dog),spot:cleanLabel(spot,'湖畔')};
    state.campMemories=[...rows,row].sort((a,b)=>a.night-b.night);
    return row;
  }
  return Object.freeze({DAY,DUSK,DAWN,nightFor,normalize,record});
});
