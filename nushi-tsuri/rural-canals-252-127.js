/* v252-127: traced walkable surfaces on the original 1672 × 941 rural map. */
(function(root,factory){
  const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
  root.ShuRural=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  // Geometry is opt-in and captured after village-reference.js loads.
  const reference = globalThis.ShuVillageReference?.enabled ? globalThis.ShuVillageReference : null;
  const id='ruralCanals',name='田園の用水路・水車小屋',asset='assets/rural-canals-v252-48.webp';
  const size=[1672,941],point=([x,y])=>({x:x/size[0]*240,y:y/size[1]*135});
  const polygon=points=>points.map(p=>{const q=point(p);return [q.x,q.y];});
  const entry={x:114,y:129,direction:'up'},villageReturn=reference?.routes.rural.return || {x:214,y:32,direction:'left'};
  // v252-55: center the existing transition on the renewed village lane.
  const villageGate=reference?.routes.rural.gate || {left:216,right:225,top:29,bottom:35};
  const returnGate={left:108,right:120,top:126,bottom:133};
  const atVillageGate=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=villageGate.left&&x<=villageGate.right&&y>=villageGate.top&&y<=villageGate.bottom;
  // The wheel current and reed-fringed backwater are the only fishable waters.
  // Flooded rice paddies and sluices stay solid, never become accidental spots.
  const waters={
    canalCurrent:polygon([[236,203],[329,237],[391,272],[486,296],[582,312],[650,335],[713,360],[752,395],[842,420],[944,440],[1048,440],[1060,468],[1019,501],[989,509],[947,516],[906,527],[884,532],[874,534],[865,527],[852,526],[843,524],[830,519],[801,503],[770,499],[745,486],[704,468],[642,449],[603,415],[556,370],[452,332],[331,300],[260,263],[221,233]]),
    canalBackwater:polygon([[1151,387],[1200,330],[1270,272],[1350,229],[1424,194],[1478,169],[1544,170],[1580,191],[1609,226],[1600,259],[1550,302],[1480,343],[1370,388],[1250,422],[1182,419]])
  };
  // Walkable outlines traced on the 1672 × 941 map. A constant radius
  // around a centre line cut through the mill's retaining wall and bushes
  // on bends, but missed the steps and the inside of the bends themselves.
  const rawTrails=[
    // West lane, from the stones at the sluice down to the fork.
    [[161,99],[179,90],[206,87],[228,96],[234,110],[225,119],[206,124],
      [202,137],[184,141],[151,167],[131,189],[128,205],[143,230],
      [167,252],[181,278],[171,308],[139,342],[119,373],[111,400],
      [123,432],[149,465],[181,496],[225,522],[278,537],[363,543],
      [436,540],[517,545],[575,549],[630,561],[683,573],[733,590],
      [784,600],[813,603],[813,648],[777,656],[739,636],[690,610],
      [659,599],[592,585],[512,574],[446,571],[331,577],[259,573],
      [204,559],[162,540],[124,511],[97,476],[71,430],[61,410],[64,383],
      [79,355],[118,309],[139,279],[126,257],[104,234],[92,212],
      [94,191],[115,168],[144,148],[165,136],[180,123],[172,112]],
    // Stairs widen into the paved apron. The log pile, barrels, waterwheel
    // and the two wall faces beside the steps remain out of bounds.
    [[404,552],[405,527],[382,485],[334,482],[320,474],[350,464],
      [409,457],[472,460],[531,451],[550,455],[516,466],[436,478],
      [425,482],[442,514],[467,542],[464,559]],
    // Village gate and south approach, between the two lanterns.
    [[730,926],[740,872],[750,826],[754,776],[758,699],[752,669],[738,641],
      [714,619],[747,601],[794,602],[843,595],[884,586],[905,606],
      [854,632],[837,655],[830,692],[831,736],[840,809],[846,850],
      [866,926]],
    // South bank up to the east bridgehead and the spur above the sluice.
    [[786,601],[837,597],[901,579],[987,558],[1062,539],[1114,523],
      [1141,481],[1157,475],[1184,460],[1214,464],[1254,457],[1278,479],
      [1266,503],[1261,527],[1273,555],[1297,585],[1297,597],[1258,597],
      [1240,576],[1212,553],[1190,545],[1153,556],[1110,568],
      [1058,577],[997,594],[907,615],[851,638],[792,650]],
    // Between the stone wall and paddy fence, then round the tree to the
    // north of the backwater. In particular the dirt lane turns north at
    // x=1140, rather than clipping the tree trunk by the rice terraces.
    [[656,280],[693,283],[742,293],[799,306],[870,321],[931,332],
      [1004,341],[1034,321],[1097,275],[1122,255],[1126,217],
      [1148,196],[1194,171],[1262,147],[1351,126],[1433,111],[1498,103],
      [1504,114],[1447,123],[1362,142],[1302,158],[1240,177],[1182,207],
      [1166,226],[1160,262],[1148,276],[1100,301],[1068,331],
      [1048,365],[1053,387],[1072,403],[1098,406],[1097,420],[1066,431],
      [1032,414],[1012,390],[990,371],[959,359],[894,340],
      [842,329],[783,317],[724,305],[667,294]],
    // East bank. Keep the dry strip below the irises, not the reeds.
    [[1205,472],[1250,443],[1306,424],[1360,406],[1381,388],[1419,389],
      [1460,387],[1510,375],[1554,356],[1588,335],[1604,313],[1616,315],
      [1608,349],[1570,375],[1517,397],[1448,415],[1391,430],
      [1316,455],[1260,489],[1240,508],[1214,501]],
    // Short approaches to the original two fishing stones. Stop just at
    // the fishable edge, with no continuous path through the reed beds.
    [[920,593],[889,562],[860,535],[860,524],[879,526],[905,543],
      [963,576],[954,590]],
    [[1381,405],[1386,378],[1392,378],[1395,391],[1414,405]]
  ];
  const bridges=[{polygon:polygon([[1046,426],[1097,412],[1195,462],[1141,486]])}];
  // The ends of the diagonal rails are the posts at either side of each
  // ramp. Extending them along the road sealed off part of the dry junction.
  const bridgeRails=[polygon([[1035,421],[1045,422],[1142,474],[1142,502],
      [1131,500],[1131,487],[1035,449]]),
    polygon([[1098,385],[1206,432],[1206,468],[1195,466],[1195,460],[1098,414]])];
  const paddies=[
    [[541,129],[778,66],[940,4],[1170,4],[1258,68],[1131,119],[1019,168],[1004,290],[929,305],[858,294],[798,282],[749,269],[699,254],[588,225]],
    [[161,638],[292,605],[453,617],[647,662],[601,730],[482,766],[268,733],[183,696]],
    [[961,670],[1162,632],[1266,621],[1283,684],[1242,755],[1057,765],[949,733]],
    [[1368,534],[1514,483],[1672,465],[1672,733],[1467,761],[1374,714],[1335,651]]
  ].map(polygon);
  const mill=polygon([[275,367],[370,260],[501,238],[630,300],[703,344],[704,425],[618,445],[551,449],[470,456],[409,453],[345,460],[281,451]]);
  const shadowRepair={asset:'assets/rural-bridge-shadow-repair.png',bounds:[1138,465,140,130]};
  const data={name,asset,shadowRepair,entry,returnGate,returnTarget:{region:'village',...villageReturn},waters,
    trails:[],
    bridges,clearings:rawTrails.map(polygon),bankRadius:0,walls:[mill,...paddies,...bridgeRails],landmarks:[],
    notes:{canalCurrent:'水車の流れ。岸際のフナ、底を探るドジョウ、深場のナマズを狙おう。',canalBackwater:'草陰のよどみ。浅場はドジョウとフナ。草陰のザリガニはミミズとハリ小で。深場はナマズが多い。'}};
  const names={canalCurrent:'水車下の流れ',canalBackwater:'草陰のよどみ'};
  const populations={
    canalCurrent:[{funa:.65,dojo:.30,namazu:.05},{funa:.55,dojo:.25,namazu:.20},{funa:.25,dojo:.20,namazu:.55}],
    canalBackwater:[{funa:.40,dojo:.55,namazu:.05},{funa:.30,dojo:.45,namazu:.25},{funa:.15,dojo:.20,namazu:.65}]
  };
  const fishingPoints=[{id:'current',type:'canalCurrent',...point([865,530]),direction:'up'},
    {id:'backwater',type:'canalBackwater',...point([1390,397]),direction:'up'}];
  function guideEntries(){return [{id:'village-rural',kind:'exit',name,point:reference?.routes.rural.guide || {x:220,y:32},notes:[{text:reference?'村の右端へ続く道へ。Aで田園の畦道に入り、南口からいつでも村へ戻れる。':'村の北東、水車のペットショップ右手にある「田園へ」の道標へ。Aで畦道に入り、南口からいつでも村へ戻れる。'}]}];}
  return {id,name,asset,size,point,entry,villageReturn,villageGate,returnGate,atVillageGate,data,waters,bridges,rawTrails,paddies,mill,bridgeRails,names,populations,fishingPoints,guideEntries};
});
