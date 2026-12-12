/* Village geometry measured in pixels of the 1672 × 941 reference painting. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.ShuVillageReference=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const enabled=!!globalThis.ShuVillageReleaseCandidate||(typeof location!=='undefined'&&new URLSearchParams(location.search).get('villageReference')==='1');
const source={width:1672,height:941,asset:'assets/village-reference-pilot.png',reference:'11016(1).png',provisional:['riao-tcg-shop','quest-board']};
const point=([x,y])=>[x/1672*240,y/941*135], polygon=p=>p.map(point), rect=(l,r,t,b)=>({left:l/1672*240,right:r/1672*240,top:t/941*135,bottom:b/941*135});
const anchor=(x,y)=>({x:x/1672*240,y:y/941*135});
const inside=(x,y,r)=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
function contains(x,y,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))c=!c;}return c;}
const lakeWaterPolygon=polygon([[721,99],[786,100],[853,105],[920,127],[977,161],[1007,210],[1006,242],[975,270],[931,294],[869,313],[804,327],[761,335],[717,337],[653,334],[584,322],[520,304],[458,269],[431,231],[427,203],[442,173],[471,150],[517,129],[576,112],[640,104]]);
const riverWaterPolygon=polygon([[715,327],[753,329],[757,361],[748,390],[752,424],[744,445],[740,461],[739,494],[735,522],[739,554],[745,588],[758,630],[752,663],[736,694],[728,729],[725,765],[736,800],[744,821],[794,845],[796,941],[604,941],[607,831],[627,801],[641,777],[660,742],[678,708],[686,673],[690,640],[687,606],[676,580],[676,543],[681,510],[683,478],[690,442],[703,404],[715,369]]);
// Follow the upper edge of the surf, then the top of the quay walls.
const seaShoreLine=polygon([
 [0,750],[23,746],[42,739],[64,730],[85,727],[112,731],[139,731],[164,724],
 [193,722],[217,725],[241,726],[262,731],[282,730],[302,735],[324,741],
 [347,746],[370,749],[394,752],[420,756],[445,760],[470,762],[492,770],
 [521,777],[546,784],[575,795],[590,803],[615,831],[661,847],[722,849],
 [780,838],[817,819],[974,819],[991,811],[992,714],[1196,714],[1197,648],
 [1520,648],[1554,672],[1598,698],[1613,697],[1635,711],[1672,732]
]);
const harborPocketWaterPolygon=polygon([
 [1491,608],[1537,608],[1560,619],[1580,637],[1602,654],[1612,679],
 [1598,699],[1548,699],[1535,690],[1533,655],[1531,649],[1525,647],[1524,638],[1510,638],[1505,633],[1492,626]
]);
const practicePondPolygon=polygon([[1469,465],[1512,462],[1544,478],[1558,499],[1551,526],[1523,544],[1489,546],[1458,533],[1441,510],[1446,486]]);
const practicePondBounds={...anchor(1500,506),centerX:1500/1672*240,centerY:506/941*135,radiusX:61/1672*240,radiusY:44/941*135,entryX:1575/1672*240,entryY:555/941*135};
const riverBridgeBounds=rect(652,773,509,550), lakeDockBounds=rect(686,727,81,115);
const lakeDockPolygon=polygon([[701,81],[727,81],[723,95],[713,115],[686,115],[688,104]]);
// Each pier begins on the adjacent dry quay. The eastern landing is reached
// along its narrow stone edge; the blue harbor pocket stays closed on either side.
const harborWalkwayPolygons=[
 [[937,604],[1482,596],[1527,616],[1527,646],[1196,646],[1196,713],[959,713],[937,682]],
 [[781,774],[949,774],[949,710],[992,710],[992,811],[974,819],[781,819]],
 [[986,772],[1076,772],[1076,791],[986,791]],
 [[1188,689],[1278,689],[1278,701],[1188,701]],
 [[1515,641],[1524,641],[1535,652],[1535,691],[1546,701],[1530,710],[1523,695],[1523,654]],
 [[1397,710],[1440,710],[1456,701],[1494,701],[1514,691],[1537,691],
  [1543,702],[1595,702],[1605,705],[1605,738],[1569,742],[1559,754],[1397,754]]
].map(polygon);
const mainShrineApproachBounds=rect(1262,1324,348,410),samShopApproachBounds=rect(1311,1348,545,604),samShopInteractionBounds=rect(1300,1357,582,618),harborCornerPassageBounds=rect(956,986,665,704);
const danRaceFront={walls:rect(142,339,299,414),approaches:[rect(219,253,352,411),rect(208,264,411,470)],interaction:rect(208,264,364,470)};
const riaoShopFront={walls:rect(1440,1582,140,199),door:anchor(1518,211),interaction:rect(1498,1537,199,232),props:[rect(1471,1495,191,207),rect(1534,1557,192,208),rect(1573,1599,197,210)]};
const questBoardInteractionBounds=rect(1572,1611,205,238);
const structureBounds=[['farmhouse',178,349,130,188],['watermill',1236,1418,135,196],['riao-tcg-shop',1440,1582,140,199],['west-shrine',142,339,299,414],['wayside-shrine',48,113,377,411],['yaoya',427,591,420,484],['diner',874,1039,411,482],['main-shrine',1220,1366,288,393],['sam-shop',1225,1393,513,595],['fish-market',968,1145,603,663],['harbor-shop',828,957,735,792],['quest-board',1578,1596,197,209]].map(([id,...r])=>({id,...rect(...r)}));
const passages={'west-shrine':danRaceFront.approaches,'main-shrine':[mainShrineApproachBounds],'sam-shop':[samShopApproachBounds],'fish-market':[harborCornerPassageBounds],'harbor-shop':[rect(881,921,777,807)]};
// Furniture and posts use the base touching the ground, not the top of
// the sign, parasol, or lamp. Preserve the porch centres and the quay lane.
const fixtures = [
 // Inn's farm fence and the two short rails above the lake.
 [144,157,178,229],[345,359,176,225],[350,388,119,128],[423,455,110,123],
 // West cherry, greengrocer sign, pennant, signpost and trees at the forks.
 [88,105,333,355],[399,409,464,484],[607,624,470,494],
 [350,370,544,562],[536,558,569,599],[582,595,552,564],[604,617,634,648],
 [630,654,635,650],[811,824,568,586],[814,826,683,703],
 // The stone bridge has a clear deck across the middle, with piers on
 // both banks. Its masonry must never become fishable "water".
 [653,668,498,514],[750,766,498,514],[653,668,545,568],[750,766,545,568],
 [668,750,541,550],
 // Beach fixtures and driftwood. Both the stairs and the path at the
 // river mouth are kept clear.
 [438,452,686,699],[467,487,702,720],[488,503,689,706],[514,533,703,720],
 // Shrine's side altar, lanterns, and west banner, then the signs on the
 // verge outside the courtyard.
 [1152,1175,365,394],[1189,1214,368,401],[1364,1412,350,403],
 [1422,1446,364,398],[1441,1463,369,397],[1314,1326,428,446],[1185,1198,462,479],
 // Crates, barrel staves and rocks at the harbor. Keep the narrow eastern
 // connector and the dock return point (970,805) free.
 [1235,1298,590,602],[948,969,606,647],[812,842,714,737],
 [1214,1227,634,646],[1481,1498,729,744],[1517,1533,727,752]
].map(r=>rect(...r));
const propBounds=[...fixtures,...riaoShopFront.props,...[[1397,1435,687,744],[143,224,194,244],[258,354,221,241],[315,345,182,215],[562,591,474,498],[801,827,454,486],[830,872,464,487],[1045,1085,459,489],[1175,1239,399,423],[1419,1459,402,422],[1204,1234,566,593],[1372,1409,564,595],[960,988,636,669],[1100,1143,642,669],[817,842,752,789],[929,955,778,794],[1026,1054,305,318]].map(r=>rect(...r))];
const landmarks={};
for(const [id,x,y,l,r,t,b] of [['farmhouse',242,203,222,266,188,225],['watermill',1332,211,1310,1354,196,232],['riao-tcg-shop',1518,211,1498,1537,199,232],['west-shrine',236,385,208,264,364,470],['yaoya',546,508,525,562,490,528],['diner',969,509,950,990,491,532],['main-shrine',1293,383,1262,1324,348,426],['sam-shop',1330,604,1300,1357,582,618],['fish-market',1045,681,1026,1065,663,700],['harbor-shop',902,805,881,921,777,819],['quest-board',1588,222,1572,1611,209,238]])landmarks[id]={...anchor(x,y),interaction:rect(l,r,t,b),facing:'up'};
const exits={home:{bounds:rect(0,43,492,540),return:{...anchor(70,515),direction:'right'}},north:{bounds:rect(718,775,0,40),return:anchor(743,50)},mountain:{bounds:rect(1131,1192,45,85),return:anchor(1115,111)},east:{bounds:rect(1630,1672,209,253),return:anchor(1605,230)}};
/* ROUTE_ANCHORS_START */
// Every location below is measured on the supplied painting. Only village-side
// transfer anchors change; offshore/island region coordinates remain intact.
const routes={
 rural:{gate:exits.east.bounds,return:{...exits.east.return,direction:'left'},guide:anchor(1640,230)},
 mountain:{gate:exits.north.bounds,return:{...exits.north.return,direction:'down'},guide:anchor(743,26)},
 offshore:{harbor:{...anchor(1455,625),direction:'up'}},
 boat:{land:anchor(970,805),water:anchor(1037,818)}
};
const npc={
 residentRoutes:{
  'ferry-harbor':[[1430,625],[1430,625]].map(point),
  'village-fisher':[[475,321],[580,351]].map(point),
  'village-greengrocer':[[445,541],[550,541]].map(point),
  'village-worker':[[885,548],[1030,548]].map(point)
 },
 anglers:{
  liao:{...anchor(1035,225),facing:'left'},asual:{...anchor(1000,288),facing:'left'},dancer:{...anchor(420,260),facing:'right'},
  gen:{...anchor(1035,225),facing:'left'},mina:{...anchor(1000,288),facing:'left'},take:{...anchor(420,260),facing:'right'},haru:{...anchor(395,210),facing:'right'}
 },
 dogs:{crow:{...anchor(1058,240),facing:'left'},cloud:{...anchor(1030,300),facing:'left'},jamie:{...anchor(430,283),facing:'right'},chappie:{...anchor(1360,613),facing:'left'}}
};
const guide={waterPoints:{lake:anchor(715,220),river:anchor(710,620),sea:anchor(1270,850)}};
/* ROUTE_ANCHORS_END */
const forage={};
for(const [habitat,points] of Object.entries({grass:[[120,270],[390,290],[340,520],[630,550],[1090,545]],forest:[[150,110],[480,95],[1070,145],[1600,260],[1560,450]],riverside:[[680,390],[780,400],[650,480],[800,560],[645,720]],beach:[[120,670],[260,680],[430,720],[560,770],[580,800]]}))points.forEach(([x,y],i)=>{forage[habitat+'-0'+(i+1)]=anchor(x,y);});
const paths={stone:[[[1068,141],[1097,144],[1191,53],[1161,50]],[[934,604],[1481,596],[1528,615],[1528,647],[1194,647],[1194,713],[961,713]],[[782,792],[948,792],[948,710],[984,710],[984,820],[782,820]]].map(polygon),wood:[[[208,352],[264,352],[264,470],[208,470]],[[1398,706],[1535,706],[1535,752],[1398,752]]].map(polygon)};
// Ground-contact forest masses and planted islands; gaps follow the painted roads.
// Roof canopies are renderer masks, not these impassable ground envelopes.
const vegetationPolygons=[
 [[0,0],[706,0],[705,36],[670,65],[571,70],[462,83],[370,96],[343,74],[180,72],[146,103],[132,157],[122,238],[57,261],[0,263]],
 [[786,0],[1672,0],[1672,204],[1603,204],[1601,158],[1580,116],[1568,82],[1440,76],[1410,115],[1371,74],[1260,76],[1238,127],[1209,166],[1160,153],[1189,115],[1214,78],[1214,44],[1151,36],[1112,75],[1080,114],[1022,116],[978,83],[885,66],[801,60]],
 [[0,286],[39,304],[54,347],[31,398],[80,433],[129,441],[152,479],[118,488],[0,478]],
 // The hedge east of Dan ends at the grass edge, not across the dirt lane.
 [[356,299],[364,317],[358,354],[359,379],[341,367],[343,333]],
 [[415,301],[444,325],[444,361],[460,380],[443,411],[405,410],[402,374],[402,344]],
 [[1105,161],[1150,164],[1180,194],[1165,235],[1110,249],[1066,240],[1078,197]],
 [[1128,338],[1149,349],[1148,403],[1140,411],[1130,392],[1126,369]],
 [[1514,277],[1550,268],[1602,270],[1672,247],[1672,465],[1628,464],[1600,429],[1566,420],[1518,422],[1514,393],[1523,357],[1512,326],[1490,301]],
 [[1190,474],[1210,476],[1204,520],[1182,524],[1163,510],[1173,490]],
 // The beach embankment runs either side of the stone steps at x320–370.
 [[0,557],[72,549],[125,553],[175,571],[230,578],[280,579],[319,588],[313,604],[265,596],[205,592],[160,613],[123,627],[64,635],[0,651]],
 [[374,590],[398,592],[426,601],[470,620],[511,643],[553,680],[582,704],[581,729],[547,704],[508,677],[461,657],[421,630],[382,616]],
 [[765,600],[793,590],[817,608],[809,634],[782,660],[753,679],[760,645]],
 [[826,558],[844,561],[851,578],[844,596],[834,594]],
 [[878,639],[895,637],[905,651],[899,663],[876,668],[868,659]],
 [[1599,470],[1672,451],[1672,738],[1597,706],[1589,659],[1563,632],[1551,612],[1597,587],[1624,541],[1614,504]],
 [[1583,785],[1623,747],[1672,740],[1672,868],[1618,861],[1574,832]]
].map(polygon);
// The lower race fences taper towards the central boardwalk. The upper
// shrine enclosure follows the two sloping rails, not a box across the road.
const stoneAndFencePolygons = [
 [[158,410],[208,410],[208,451],[183,437],[158,430]],
 [[264,410],[324,410],[323,431],[296,440],[264,451]],
 [[1159,334],[1174,288],[1218,259],[1252,245],[1256,292],[1225,390],[1173,385]],
 [[1335,248],[1372,262],[1396,292],[1429,339],[1424,375],[1362,370],[1357,285]],
 [[365,683],[394,666],[400,673],[369,693]]
].map(polygon);

// A movement segment checks many adjacent points. Restrict the exact
// polygon and rectangle tests to shapes crossing this horizontal strip.
const strips = Array.from({length:17},()=>({rects:[],polygons:[]}));
function indexByY(kind,shape,top,bottom) {
 for(let row=Math.floor(top/8);row<=Math.floor(bottom/8);row++)
  strips[row][kind].push(shape);
}
for (const r of [...structureBounds,...propBounds]) indexByY('rects',r,r.top,r.bottom);
for (const p of [...vegetationPolygons,...stoneAndFencePolygons]) {
 const ys=p.map(pt=>pt[1]);
 indexByY('polygons',p,Math.min(...ys),Math.max(...ys));
}
function blocked(x,y) {
 const strip=strips[Math.floor(y/8)];
 if(!strip)return false;
 for(const r of strip.rects) {
  if(!inside(x,y,r))continue;
  if(!r.id||!passages[r.id]?.some(p=>inside(x,y,p)))return true;
 }
 return strip.polygons.some(p=>contains(x,y,p));
}
function lineY(x){for(let i=1;i<seaShoreLine.length;i++){const a=seaShoreLine[i-1],b=seaShoreLine[i];if(x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}return seaShoreLine.at(-1)[1];}
const onHarbor=(x,y)=>!contains(x,y,harborPocketWaterPolygon)&&harborWalkwayPolygons.some(p=>contains(x,y,p));
// Source river mouth reaches the sea near pixel y836 (world y120).
// Only reference zone geography moves; fish IDs/weights/rewards are unchanged.
function water(x,y){if(contains(x,y,practicePondPolygon))return 'practice';if(contains(x,y,lakeWaterPolygon)&&!contains(x,y,lakeDockPolygon))return 'lake';if(contains(x,y,riverWaterPolygon)&&!inside(x,y,riverBridgeBounds))return y<120?'river':'sea';if((y>=lineY(x)||contains(x,y,harborPocketWaterPolygon))&&!onHarbor(x,y))return 'sea';return null;}
function walkable(x,y){return Number.isFinite(x)&&Number.isFinite(y)&&x>=2&&x<=238&&y>=2&&y<=133&&!blocked(x,y)&&!water(x,y);}
function segment(x,y,a,b){const n=Math.ceil(Math.hypot(a-x,b-y)/.5);for(let i=0;i<=n;i++)if(!walkable(x+(a-x)*i/(n||1),y+(b-y)*i/(n||1)))return false;return true;}
function rescuePosition(state){
 // Layout migration deliberately returns to a verified connected road even if
 // legacy coordinates happen to be dry. It changes position, never game progress.
 if(state.mapRegion&&state.mapRegion!=='village')return {x:state.x,y:state.y};
 return {...exits.home.return};
}
const geometry={lakeWaterPolygon,riverWaterPolygon,seaShoreLine,harborPocketWaterPolygon,practicePondPolygon,practicePondBounds,riverBridgeBounds,lakeDockBounds,lakeDockPolygon,harborWalkwayPolygons,mainShrineApproachBounds,samShopApproachBounds,samShopInteractionBounds,harborCornerPassageBounds,danRaceFront,riaoShopFront,questBoardInteractionBounds,structureBounds};
return {enabled,source,point,polygon,rect,anchor,geometry,landmarks,exits,routes,npc,guide,forage,paths,vegetationPolygons,propBounds,passages,inside,contains,blocked,water,walkable,segment,rescuePosition};
});
