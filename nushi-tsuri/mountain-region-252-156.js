(function (root, factory) {
  const commonJS = typeof module === "object" && module.exports;
  const api = factory(
    commonJS ? require("./world-life-252-132.js") : root.ShuWorldLife,
    commonJS ? require("./rural-canals-252-127.js") : root.ShuRural,
    commonJS ? require("./outdoor-light-252-142.js") : root.ShuOutdoorLight,
    commonJS ? require("./pond-collision-252-105.js") : root.ShuPondCollision
  );
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ShuMountain = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (Life, Rural, OutdoorLight, PondCollision) {
  "use strict";
  // Geometry is opt-in and captured after village-reference.js loads.
  const reference = globalThis.ShuVillageReference?.enabled ? globalThis.ShuVillageReference : null;
  const width = 240, height = 135;
  const asset = "assets/mountain-world-v252-31.png";
  // Approved hillside redesign is composited only inside this region. The river,
  // bridge, ponds and every pixel outside it retain the original painting.
  const hillside = {asset:"assets/valley-hillside-v2.png",clip:[[145,0],[240,0],[240,45],[213,52],[190,63],[183,77],[140,77],[140,64],[134,59],[140,49],[145,42],[149,31],[148,20]]};
  const villageGate = reference?.routes.mountain.gate || { left:116, right:132, top:2, bottom:10 };
  const returnGate = { left:146, right:158, top:125, bottom:133 };
  const entry = { x:152, y:128, direction:"up" };
  // v252-55: return on the renewed north road, with a straight clear step to the gate.
  const villageReturn = reference?.routes.mountain.return || { x:120, y:8, direction:"down" };
  const bridge = { left:87, right:140, top:69, bottom:75.5 };
  // v252-31: widened dirt and bridge traced against the finished painting, in the same 240 x 135 world units
  // as the village. The deck covers the stream; the waterfall and cliffs do not.
  const waters = {
    // The river widens immediately below the bridge and bends back east at
    // the bottom of the valley. Include both banks all the way past the frame.
    stream: [[129,0],[139,0],[133,13],[126,21],[134,26],[137,34],[134,42],
      [131,48],[130,54],[125,57.5],[119.5,60],[120,65],[125,70],[130.5,78],
      [129.5,85],[123,93.5],[116,97],[111,98],[110.5,102],[106,110],
      [101,113],[100.5,117],[96.5,121],[99,127],[100,136],[73.5,136],
      [72.5,126],[77,119],[78,116],[82,112],[86,105],[95,93],[100,87],
      [104,78],[101,73],[103.5,66],[100.5,63],[98,57],[102,51.5],
      [108,48],[109,44],[110.5,37],[106,32.5],[108,27],[117,21],[121,14]],
    pond: [[26,30],[35,27],[43,26],[53,27],[58,32],[65,33],[72.5,38],
      [72,44],[68,49],[62,52],[57,54],[51,53],[46,51],[38,50],[32,46],
      [29,44],[24,44],[20,40],[21,35]],
    marsh: [[171,86],[178,83],[189,82],[196,81],[209,81],[221,83],[228,89],
      [232,95],[230,102],[225,108],[220,111],[211,113],[205,113],
      [196,111],[186,109],[175,104],[171,98],[168,92]],
  };
  const trails = [
    // Village road, bridge approach, and the east bank fork.
    [[150,133],[152,125],[154,119],[154,113],[156,105],[155,100],[152,94],[148,86],[147,77],[147,72],[139,72]],
    [[139,72],[147,72],[156,71],[171,70],[179,64],[181,58],[187,53],[194,47],[200,40],[207,35],[219,30]],
    // West-bank trail, pond shore and northern pass.
    [[87,72],[82,70],[79,68],[79,61],[79,55],[80,46],[80,39],[78,33],
      [75,26],[74,18],[71,10],[73,2]],
    [[79,69],[73,66],[64,64],[59,61],[56,58],[48,54],[39,53],[31,50],[24,46],[19,41],[20,35],[24,31]],
    // The path ends behind the pond. The dense stand of trees to its
    // east isn't a shortcut to the pass.
    [[24,31],[28,28],[35,25],[42,23]],
    // The ridge follows the painted switchback, rather than crossing a cliff.
    [[207,35],[202,29],[200,24],[194,20],[185,17],[175,15],[166,12],[158,7],[152,2]],
    // Marsh approach, with both banks reachable on foot.
    [[170,79],[165,86],[167,95],[170,102],[185,109],[198,114],[211,117],[221,111]],
    [[147,74],[158,76],[170,79],[185,78],[198,76],[216,78],[228,84],[231,96],[225,108],[221,111]],
    // The west-bank dirt track runs down between a boulder and the bluff.
    // It is farther from the water than the automatic shoreline allowance.
    [[93,89],[88,93],[84,94],[79,93],[75,93],[76,99],[81,103],
      [80,107],[74,111],[69,115],[65,119],[66,123]],
    [[76,26],[81,26],[87,25],[95,24]],
    [[27,48],[39,54],[50,59],[60,65],[68,68]],

  ];
  // Only the ground around a trunk is solid; overhanging foliage does not
  // turn a neighbouring dirt road into an invisible wall.
  const treeBases=[
    {x:143.6,y:127.6,rx:2.1,ry:1.6}, {x:144,y:116,rx:2.2,ry:1.6},
    {x:137.1,y:95.4,rx:1.8,ry:1.4}, {x:164.5,y:81.5,rx:1.8,ry:1.4},
    {x:55.6,y:56.2,rx:1.9,ry:1.5},
    {x:40.6,y:55.5,rx:1.8,ry:1.3}, {x:74.1,y:51.7,rx:1.8,ry:1.4},
    {x:73.3,y:73.6,rx:1.8,ry:1.5},
  ];
  const landmarks = [
    { id:"pass", x:73, y:8, name:"北の峠", message:"尾根を渡る風が、遠くの森の匂いを運んでくる。" },
    { id:"cave", x:219, y:30, name:"岩窟の入口", message:"岩窟の奥から、かすかな水音が聞こえる。" },
  ];
  const regions={
    stream:{asset,overlay:hillside,name:"星見渓流",waters,trails,trailRadius:5.2,treeBases,bridges:[bridge],entry,returnGate,landmarks,
      bridgeFishingEdges:[{...bridge,direction:"up"},{...bridge,direction:"down"}],
      bridgeHint:"橋の中央で上流（上）か下流（下）を向くと釣れるよ。",
      bridgeCastHint:"橋の上から星見渓流へ、Aで釣りを始める。",
      // Level interior of the shop terrace; the retaining wall stays outside.
      trailRadii:[5.8,4.6,5.2,5.2,2.5,3.9,5.2,5.2,2.2,2.1,2.4],
      clearings:[[[140,69],[145,62],[151,57],[165,53],[176,53],[180,57],[179,67],[174,73],[155,76],[143,74]],
        [[156,38],[159,34],[177,34],[184,38],[190,40],[190,44],[181,45],[170,46],[158,44]],
        [[202,37],[208,35],[215,31],[217,27],[221,26],[221,35],[215,37],[206,40]],
        [[179,53],[184,49],[190,45],[195,41],[201,38],[202,40],[198,45],[190,50],[180,55]],
        [[143.5,85],[150.5,84],[152,88],[158.5,94],[161,100],[157,107],[158,110],
          [154,116],[154,118],[158,124],[153,132],[144.5,132],[146,124],[146,117],
          [145.5,114],[147,111],[151,108],[152,103],[153,100],[150,97],[146,94],[143,92]]],
      // Solid downhill retaining faces separate the two terraces. Walk around
      // their eastern end instead of stepping through a painted cliff.
      walls:[[[149,46],[157,46],[166,47],[175,47],[183,46],[184,48],[176,50],[165,50],[154,49],[149,48]]],
      // Rock feet and forest floor on the outside of the pond and marsh.
      obstacles:[
        [[43,17],[71,17],[72,27],[74,32],[70,33],[61,34],[53,32],[43,27]],
        [[154,82],[155,78],[161,78],[166,80],[162,83],[159,87],[155,89]],
        [[158,94],[163,94],[165,102],[166,107],[169,113],[157,113],[159,105],[161,100]],
        [[79,95],[86,95],[88,99],[86,101],[80,100]],
        [[93,26],[96,25],[98,27],[97,31],[92,31]]]},
    mountainPond:{asset:"assets/pass-pond-v252-51.png",name:"峠の池",entry:{x:120,y:128,direction:"up"},
      returnGate:{left:106,right:134,top:122,bottom:133},bridges:[],
      // Keep the guidebook's original selectable lake outline. The mask controls
      // the actual walking shore and the water reached by the interaction ray.
      waters:{highPond:[[120,27.3],[133.6,29.6],[146,32.8],[158.7,36.9],[172.2,42.6],
        [182,48.3],[193,52.9],[198.2,59.1],[200.7,65],[198.5,71],[192.5,78.6],
        [183,85.2],[169.7,90.4],[156.5,94.8],[142.7,98.4],[130,101],[118.1,102.2],
        [103.5,97.3],[88.6,92.7],[74.9,88.1],[63,83.5],[50.8,79],[47.2,78.5],[45,73.5],
        [39.8,65.3],[39.6,58],[48,51.3],[59,48.5],[60.5,39],[65,37],[74,36.5],[83,36],[93,32.7]]},
      landmarks:[{id:"marsh",x:218,y:7,name:"沼へ続く尾根",message:"尾根の先に、葦の揺れる水辺が見える。"}]},
    mountainMarsh:{asset:"assets/pass-marsh-v252-50.webp",name:"峠の沼",entry:{x:48,y:128,direction:"up"},
      returnGate:{left:45,right:54,top:126,bottom:133},trailRadius:5.1,bankRadius:0,
      // v252-50: independently traced from the rebuilt 1671 x 941 painting.
      // Only timber floors bridge the marsh. Rails, posts and the bench stay solid.
      bridges:[{left:42,right:214,top:63.5,bottom:77},
        {left:97,right:145.2,top:57.1,bottom:85.7}],
      bridgeFishingEdges:[{left:116,right:129,top:57.1,bottom:61.5,direction:"up"},
        {left:116,right:129,top:81.3,bottom:85.7,direction:"down"}],
      bridgeHint:"沼を渡る木の橋。中央の広場の、柵が開いた上と下で釣れるよ。",
      bridgeCastHint:"中央の釣り台。水面へ向いてAで釣る。小魚はハリ小、ライギョは活き小魚＋ハリ大で。",
      // Trace the four short timber fishing ledges into the bank itself.
      // They face the water like shore, unlike the long fenced crossing.
      waters:{highMarsh:[[40,44],[44,41],[47,38.5],[47.5,40],[55.5,38],[56,36],[70,36],[84,33],[98,27],[109,22],
        [119,21],[129,17],[143,19],[155,23],[167,26],[176,29],[177,36],[181,41],
        [192,46],[202,51],[210,58],[213.8,66],[214,77],[217,85],[209,91],[203,98],
        [191,102],[174,105],[162,105.5],[161,103.5],[152,104.5],[152,106.5],[147,106],
        [134,104],[123,103],[113,105],[111,103],[104.5,105.5],[104,108],
        [101,108],[92,107],[83,103],[72,101],[60,102],[51,103],[46,98],[45.5,95],
        [50,96],[51,91],[46,90],
        [46,88],[46,81],[42.1,77.5],[42.1,63],[34.5,61],[32.6,56],[33.5,51],[36.5,47]]},
      trails:[[[50,133],[48,125],[47,116],[46,111],[42,106]],
        [[42,106],[37,102],[36,96],[40,88],[40,81],[37,73],[32,65],[27,57],
          [27,52],[30,46],[36,40],[44,35],[56,32],[69,32],[81,30],[93,26],
          [105,19],[117,14],[130,13],[144,14],[158,18],[173,22],[181,27],
          [183,34],[186,39],[197,43],[208,48],[216,54],[220,62],[221,71],
          [223,80],[223,84],[216,89],[212,96],[205,102],[194,107],[177,110],
          [160,111],[146,110],[131,108],[119,108],[106,112],[94,112],
          [82,108],[72,107],[61,108],[51,110],[42,106]],
        [[55,32],[61,26],[68,22],[77,23],[82,27]],
        [[221,82],[230,82],[238,83]],
        // Dry abutments join the last planks to both banks without a water seam.
        [[37,70],[44,70]],[[212,70],[222,70]]],trailRadii:[5.4,5.1,5.1,5.2,6.6,6.6],
      clearings:[[[57,19],[62,16],[72,16],[81,21],[82,26],[73,29],[60,28],[56,24]],
        [[38,91],[44,90],[46,95],[49,100],[50,103],[43,105],[38,99]],
        [[29,44],[39,40],[39,43],[35,49],[33,56],[34,59],[30,60],[28,54]],
        [[49,107],[57,107],[54.5,116],[52,122],[48,122],[46,114]],
        [[179,22],[184,22],[188,26],[188,33],[182,35],[181,27]],
        [[47,36],[56,34],[56,39],[47,41]],
        [[43,90],[52,90],[51,97],[43,96]],
        [[103,105],[112,102],[114,109],[104,111]],
        [[151,104],[162,103],[163,109],[151,110]]],
      walls:[
        // Upper and lower rail footprints along both bridge wings.
        [[42,59],[97,59],[97,63.5],[42,63.5]],
        [[145.2,59],[214,59],[214,63.5],[145.2,63.5]],
        [[42,77.1],[97,77.1],[97,82],[42,82]],
        [[145.2,77.1],[214,77.1],[214,82],[145.2,82]],
        // Terrace rail sections leave the two explicit casting windows open.
        [[96,51.5],[115,51.5],[115,57.1],[96,57.1]],
        [[130,51.5],[146.2,51.5],[146.2,57.1],[130,57.1]],
        [[96,83.5],[115,83.5],[115,88],[96,88]],
        [[130,83.5],[146.2,83.5],[146.2,88],[130,88]],
        [[95.5,55],[97,55],[97,63.5],[95.5,63.5]],
        [[145.2,55],[146.5,55],[146.5,63.5],[145.2,63.5]],
        [[95.5,77],[97,77],[97,87],[95.5,87]],
        [[145.2,77],[146.5,77],[146.5,87],[145.2,87]],
        // Bench, basket and lantern, all above the unobstructed through route.
        [[99.5,56],[117.5,56],[117.5,62.7],[99.5,62.7]]],
      // The east abutment leads down the dry outside edge into a painted fork.
      // Keep the bridge planks and the fishable inner shore outside the exit.
      landmarks:[{id:"wetland",x:228,y:82,
        area:[[221.5,69],[225.4,69],[227.2,76.4],[231,79.6],[239,79.8],[239,85.2],
          [229,85.4],[225.5,87],[225.5,81],[224.5,79.5],[223.8,78],[221.5,75]],name:"湿地へ下る道",message:"山道の先に、睡蓮の池と葦の広がる水郷が見える。"}]},
    // Explicit paths already include the open banks. Extending them around
    // every water polygon would permit walking the reed beds up both cliffs.
    wetland:{asset:"assets/wetland-world-v227.png",overlay:{asset:"assets/wetland-trail-edges-252-115.webp"},name:"水郷の湿地",entry:{x:220,y:6,direction:"down"},bankRadius:0,
      returnGate:{left:216,right:231,top:2,bottom:10},returnDirection:"up",
      // The reed bed separates the bridge spur from the southern bank.
      walls:[[[129,73],[136,74],[142,86],[143,94],[140,99],[139,102],[136,103],[131,94],[126,86]]],
      // The rails sit outside this nine-unit timber deck. Only the deck spans the creek.
      bridges:[{left:99,right:126,top:53,bottom:62}],
      waters:{
        wetPond:[[26,27],[34,20],[49,18],[67,20],[79,26],[88,37],[89,43],[87,48],[80,57],[68,61],[60,64],[51,64],[44,62],[35,58],[24,51],[21,39]],
        // This shallow stream has a sandy bed. Both its blue margins and
        // the ochre channel between them belong to the same waterway.
        wetCreek:[[109,-1],[121,-1],[127,5],[132,12],[134,17],[131,23],
          [125,29],[123,35],[119.5,41],[118,47],[120.5,52],[121,61],[120,68],
          [117,73],[112,78],[108.5,83],[108,88],[110,94],[115,99],[118,106],
          [115,112],[109,119],[109,124],[113,130],[115,136],[90,136],[89,130],
          [90,125],[88,122],[82,118],[81,114],[87,106],[91,101],[91,97],
          [86,92],[83,87],[81,84],[83,80],[90,76],[97,72],[102,68],[103,62],
          [103,54],[101.5,48],[104,41],[108,34],[111,28],[116,22],[120,17],
          [119,14],[115,10],[111,5]],
        wetMarsh:[[183,38],[199,36],[215,35],[220,38],[225,41.5],[230,45],[232.3,48.8],[231.8,52],[229,57],[226,63],[226,74],[227,83],[222,96],[217,105],[213.5,113.5],[202,114.5],[191,114],[185,114],[164,110],[151,104],[140,94],[131,81],[127,70],[130,59],
          // Dry tongue at the east end of the bridge, surrounded by reeds on three sides.
          [134,61],[140,64],[145,69],[151,71],[157,70],[159,68],[158.5,66],[154,64],[148,62],[143,58],[137,55],[136,51],[143,47],[162,41]],
      },
      trails:[
        [[220,2],[220,9],[213,18],[214,25],[217,32],[204,31],[189,32],[167,34],[145,40],[133,47],[128,55],[124,58]],
        [[100,58],[96,60],[89,66],[74,70],[57,71],[39,67],[24,62],[16,52],[15,36],[23,21],[37,13],[52,11],[70,12],[83,19],[92,31],[96,45],[96,60]],
        [[145,99],[144,102],[139,106],[143,111],[159,115],[175,119],[189,119],[205,122],[215,117],[218,110],[222,101],[223,95],[230,89],[231,82],[230,72],[231,62],[236,54],[237,48],[233,43],[225,37],[217,32]],
        [[125,57],[133,57],[139,60],[146,64],[153,67]],
        // These parallel strips widen the lily-pond bend, shop frontage and eastern shore.
        [[59,69.5],[68,68.2],[76,67.3],[80,66],[84,64.6],[88,61.7],[92,58.3]],
        [[148,40.3],[152,39],[156,37.2],[160,35],[164,35],[168,35],[180,33.8],[188,33.9],[197,32.3]],
        [[231,64],[231,68],[230.5,72],[231.5,76],[231.5,80],[231.2,84],[229.7,88]],
      ],trailRadii:[6.8,6.6,6.8,5.3,5.4,6.1,6.0],
      clearings:[[[222,35],[229,38],[235,43],[236,48],[233,49],[228,43],[223,40]],
        [[89,53],[93,49],[96,50],[96,56],[92,60],[89,59]]],landmarks:[]},
    cave:{asset:"assets/cave-lake-v202.png",name:"岩窟の地下湖",entry:{x:120,y:128,direction:"up"},
      returnGate:{left:112,right:128,top:122,bottom:133},bridges:[],
      // Outer faces meet the gravel circuit. The inner shoreline follows the
      // rock feet at the water, including the deep bays beside the east wall.
      bankRadius:0,
      waters:{underground:[[95,15],[110,16],[126,14.8],[141,16],[154,16.5],
        [161,20.5],[170,21.5],[180,24.5],[194,28.5],[201,35.5],[208,38.5],
        [213,44],[220.5,48.5],[224.8,57.2],[226.2,63],[223.5,69.5],[222,77.5],
        [216,82],[209,85],[205,91],[200,97],[188,99],[173,101],[161,103.5],
        [147,105],[133,106.5],[117.5,106.5],[104,106],[91,104],[78,102.5],
        [69,97],[61,95],[52,91.8],[48,86.5],[40,83],[33,81],[25,73],
        [23.5,69],[24,59],[22.5,54],[26.5,47],[29,41],[33,35.5],[43,32.5],
        [50,29],[59,27],[67,22.5],[78,20],[87,19.5]]},
      // The wide return trigger reaches over the two columns flanking the
      // entrance. Keep the trigger while cutting the columns out of the floor.
      obstacles:[[[105,117],[111,116],[116,120],[115,134],[107,134]],
        [[130,116],[135,117],[135,134],[123.5,134],[125,121]],
        [[168,20],[170,18.5],[174,20],[177,23],[174,26],[166,25]]],
      trails:[],clearings:[[[113,136],[112,122],[107,115],[98,114],[87,114],
        [76,111],[62,110],[54,105],[45,103],[37,100],[28,95],[20,91],[17,86],
        [13,79],[11,73],[10,62],[9,54],[13,47],[16,41],[22,34],[29,30],
        [37,26],[47,21],[57,17],[69,13],[80,13],[91,10],[105,9],[117,9],
        [129,10],[142,9.5],[155,10.5],[169,13],[183,17],[193,20],[207,26],
        [211,28],[219,25],[224,25],[223,28.5],[217,32],[216,37],[222,40],[229,49],
        [233,53],[234.5,61],[233,70],[231,78],[227,83],[222,88],[218,96],
        [214,101],[206,101],[200,105],[190,109],[181,107],[170,110],[155,113],
        [139,115],[132,117],[126,126],[125,136]]],landmarks:[]},
  };
  regions[Rural.id]=Rural.data;
  const isRegion=id=>Object.hasOwn(regions,id);
  const regionData=id=>regions[id]||regions.stream;
  function exitAt(x,y,region="stream"){
    const data=regionData(region);
    if(inRect(x,y,data.returnGate) && data.returnTarget)return {...data.returnTarget};
    if(inRect(x,y,data.returnGate))return region==="wetland"
      ?{region:"mountainMarsh",x:227,y:78,direction:"up"}:region==="stream"
      ?{region:"village",...villageReturn}:region==="mountainMarsh"
        ?{region:"mountainPond",x:212,y:10,direction:"left"}:region==="cave"
          ?{region:"stream",x:215,y:34,direction:"down"}:{region:"stream",x:73,y:12,direction:"down"};
    const landmark=landmarkAt(x,y,region);
    if(landmark?.id==="pass")return {region:"mountainPond",...regions.mountainPond.entry};
    if(landmark?.id==="cave")return {region:"cave",...regions.cave.entry};
    if(landmark?.id==="marsh")return {region:"mountainMarsh",...regions.mountainMarsh.entry};
    if(landmark?.id==="wetland")return {region:"wetland",...regions.wetland.entry};
    return null;
  }
  function inRect(x,y,r) { return x>=r.left && x<=r.right && y>=r.top && y<=r.bottom; }
  function inside(x,y,poly) {
    let hit=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++) {
      const [xi,yi]=poly[i],[xj,yj]=poly[j];
      if((yi>y)!==(yj>y) && x<(xj-xi)*(y-yi)/(yj-yi)+xi)hit=!hit;
    }
    return hit;
  }
  function segmentDistance(x,y,a,b) {
    const d=(b[0]-a[0])**2+(b[1]-a[1])**2;
    const t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/d));
    return Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1]));
  }
  function edgeDistance(x,y,poly) {
    return Math.min(...poly.map((a,i)=>segmentDistance(x,y,a,poly[(i+1)%poly.length])));
  }
  function onBridge(x,y,region="stream") {
    if (region === "mountainPond") return PondCollision.kindAt(x,y) === "bridge";
    return regionData(region).bridges.some(b=>b.polygon?inside(x,y,b.polygon):inRect(x,y,b));
  }
  function waterType(x,y,region="stream") {
    if(!Number.isFinite(x)||!Number.isFinite(y)||x<2||x>238||y<2||y>133||onBridge(x,y,region))return null;
    if (region === "mountainPond") return PondCollision.kindAt(x,y) === "water" ? "highPond" : null;
    return Object.entries(regionData(region).waters).find(([,poly])=>inside(x,y,poly))?.[0] || null;
  }
  function walkable(x,y,region="stream") {
    if(!Number.isFinite(x)||!Number.isFinite(y)||x<2||x>238||y<2||y>133)return false;
    if(region === "mountainPond") return PondCollision.walkable(x,y);
    const data=regionData(region);
    if(data.walls?.some(polygon=>inside(x,y,polygon)))return false;
    if(data.obstacles?.some(polygon=>inside(x,y,polygon)))return false;
    if(Life?.solid(x,y,region))return false;
    if(data.treeBases?.some(p=>((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2<=1))return false;
    if(onBridge(x,y,region))return true;
    if(waterType(x,y,region))return false;
    if(Life?.access(x,y,region))return true;
    if(data.clearings?.some(polygon=>inside(x,y,polygon)))return true;
    if(inRect(x,y,data.returnGate))return true;
    if(data.trails.some((path,trail)=>path.slice(1).some((b,i)=>segmentDistance(x,y,path[i],b)<=(data.trailRadii?.[trail]??data.trailRadius??4))))return true;
    // Zero means no implicit bank path, including exact polygon boundaries.
    // Otherwise a former save can remain stranded on a zero-width shoreline.
    if(data.bankRadius===0)return false;
    // Dry stone banks remain available for fishing. The waterfall is cliff-bound.
    return Object.entries(data.waters).some(([id,poly])=>(id!=="stream"||y>=26) && edgeDistance(x,y,poly)<=(data.bankRadius??6));
  }
  function moveTarget(x,y,direction="up",stride=4,region="stream") {
    const delta={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[direction];
    if(!delta||!Number.isFinite(stride)||stride<=0||!walkable(x,y,region))return {x,y};
    const [dx,dy]=delta;
    if (region === "mountainPond") {
      // Each cardinal substep sweeps every crossed mask pixel at the feet.
      // Keep the safe part of a stride when a rock clips its final fraction.
      const endX = x + dx * stride, endY = y + dy * stride;
      if (PondCollision.walkableSegment(x,y,endX,endY)) return {x:endX, y:endY};
      for (let moved = 0; moved < stride; moved += .25) {
        const amount = Math.min(.25, stride - moved);
        const nextX = x + dx * amount, nextY = y + dy * amount;
        if (!PondCollision.walkableSegment(x,y,nextX,nextY)) break;
        x = nextX;
        y = nextY;
      }
      return {x,y};
    }
    // A rejected final tile must not cancel the safe approach to a corner.
    // Sweep every quarter unit, retaining each complete safe one-unit step.
    for(let moved=0;moved<stride;moved+=1){
      const amount=Math.min(1,stride-moved);
      if(![.25,.5,.75,1].every(t=>walkable(x+dx*amount*t,y+dy*amount*t,region)))break;
      x+=dx*amount;y+=dy*amount;
    }
    return {x,y};
  }
  function atVillageGate(x,y) { return inRect(x,y,villageGate); }
  function atReturnGate(x,y,region="stream") { return inRect(x,y,regionData(region).returnGate); }
  function fishingWater(x,y,direction="up",region="stream") {
    if(!walkable(x,y,region))return null;
    const data=regionData(region),fromBridge=onBridge(x,y,region);
    // Each fishable deck declares its permitted positions and directions.
    // Trace straight past the planks to find actual water there.
    const bridgeEdge=fromBridge && data.bridgeFishingEdges?.find(edge=>edge.direction===direction&&inRect(x,y,edge));
    if(fromBridge&&!bridgeEdge)return null;
    const [dx,dy]={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[direction]||[0,-1];
    const rays=(bridgeEdge?[0]:[0,-.1875,.1875,-.375,.375]).map(slope=>({slope,blocked:false}));
    for(let d=.5;d<=8;d+=.5)for(const ray of rays) {
      if(ray.blocked)continue;
      const px=x+dx*d-dy*ray.slope*d,py=y+dy*d+dx*ray.slope*d;
      if(data.walls?.some(p=>inside(px,py,p)) || Life?.solid(px,py,region)){ray.blocked=true;continue;}
      if(onBridge(px,py,region)){if(!bridgeEdge)ray.blocked=true;continue;}
      const type=waterType(px,py,region);
      if(type)return {zone:["stream","wetCreek","canalCurrent"].includes(type)?"river":"lake",type,x:px,y:py};
      // A cast from the pond bank can pass over low shoreline stones. Building
      // footprints still stop the ray, and only fishing water accepts a cast.
      if(region !== "mountainPond" && !walkable(px,py,region))ray.blocked=true;
    }
    // Sloped pond edges fall between the four cardinal directions. Only
    // extend the near fan, never bridge permissions or the original range.
    const pond = {stream:"pond",mountainPond:"highPond",wetland:"wetPond"}[region];
    if (!pond || fromBridge ||
        (region === "stream" && (x>81 || y>63)) ||
        (region === "wetland" && (x>97 || y>73))) return null;
    for (const slope of [-.625,.625,-1,1]) {
      if (waterType(x+(dx-dy*slope)*5.5,y+(dy+dx*slope)*5.5,region)!==pond)continue;
      for(let d=.25;d<=5.5;d+=.25) {
        const px=x+(dx-dy*slope)*d, py=y+(dy+dx*slope)*d;
        if(onBridge(px,py,region) || data.walls?.some(p=>inside(px,py,p)) || Life?.solid(px,py,region))break;
        const type=waterType(px,py,region);
        if(type===pond)return {zone:"lake",type,x:px,y:py};
        if(type || (region!=="mountainPond" && !walkable(px,py,region)))break;
      }
    }
    return null;
  }
  function landmarkAt(x,y,region="stream") { return regionData(region).landmarks.find(p=>p.area ? inside(x,y,p.area) : Math.hypot(x-p.x,y-p.y)<6)||null; }
  const names={stream:"星見渓流",pond:"木漏れ日の池",marsh:"葦の沼",highPond:"峠の池",highMarsh:"峠の沼",underground:"岩窟の地下湖",wetPond:"睡蓮の池",wetCreek:"砂底の小川",wetMarsh:"水郷の葦の沼"};
  const populations={
    stream:[{ugui:.13,iwana:.24,amago:.18,kajika:.22,yamame:.16,ayu:.12,moroko:.08},
      {ugui:.12,iwana:.28,amago:.33,kajika:.12,yamame:.16,nijimasu:.10,ayu:.04,unagi:.02},
      {ugui:.08,iwana:.31,amago:.15,kajika:.26,yamame:.08,nijimasu:.12,unagi:.04,namazu:.04}],
    pond:[{wakasagi:.22,moroko:.23,funa:.35,bass:.20},
      {wakasagi:.28,funa:.28,koi:.18,bass:.18,namazu:.08},
      {wakasagi:.16,koi:.37,funa:.16,bass:.16,namazu:.15}],
    marsh:[{dojo:.28,funa:.29,bass:.24,moroko:.19},
      {dojo:.22,bass:.29,namazu:.25,unagi:.14,funa:.10},
      {dojo:.12,namazu:.32,unagi:.32,koi:.14,bass:.10}],
  };
  populations.highPond=populations.pond;
  // Give the upper reed marsh its own small-fish and predator population.
  // These species already use the shared tackle, art and catch-record systems.
  populations.highMarsh=[{dojo:.20,tanago:.20,motsugo:.19,medaka:.17,funa:.12,moroko:.08,bass:.04},
    {dojo:.16,tanago:.14,motsugo:.12,raigyo:.18,namazu:.14,funa:.12,bass:.08,unagi:.06},
    {dojo:.12,raigyo:.24,namazu:.24,unagi:.20,koi:.12,bass:.08}];
  populations.underground=[{funa:.45,koi:.2,namazu:.2,unagi:.15},{namazu:.4,unagi:.35,koi:.15,funa:.1},{namazu:.42,unagi:.38,koi:.15,funa:.05}];
  populations.wetPond=[{tanago:.28,motsugo:.25,medaka:.26,funa:.13,moroko:.08},
    {tanago:.30,motsugo:.28,medaka:.12,funa:.18,koi:.12},
    {tanago:.18,motsugo:.22,funa:.26,koi:.24,namazu:.10}];
  populations.wetCreek=[{kamatsuka:.34,motsugo:.23,medaka:.14,nigoi:.10,ugui:.10,dojo:.09},
    {kamatsuka:.35,nigoi:.28,motsugo:.14,ugui:.15,dojo:.08},
    {kamatsuka:.22,nigoi:.42,ugui:.14,dojo:.08,unagi:.14}];
  populations.wetMarsh=[{raigyo:.15,tanago:.18,motsugo:.22,medaka:.14,dojo:.18,funa:.13},
    {raigyo:.32,nigoi:.12,namazu:.22,funa:.16,dojo:.18},
    {raigyo:.39,nigoi:.18,namazu:.23,unagi:.12,koi:.08}];
  Object.assign(names,Rural.names);
  Object.assign(populations,Rural.populations);
  const spots=Object.keys(names).flatMap(type=>["shallow","mid","deep"].map((depth,i)=>({
    id:`mountain-${type}-${depth}`,zone:["stream","wetCreek","canalCurrent"].includes(type)?"river":"lake",depth,
    name:`${names[type]}・${["岸際","流心・中層","淵・深場"][i]}`,
    role:`${names[type]}の${["浅場","中層","深場"][i]}`,weights:populations[type][i],
  })));
  const images={};let pendingScene,blendedHillside;
  const canPaintPending=region=>pendingScene?.[2]===region && (!pendingScene[0].dataset?.region || pendingScene[0].dataset.region===region) && (typeof document==="undefined" || !document.hidden && !document.querySelector(".modal.open") && !document.querySelector("#fieldMenu.show"));
  function hillsideLayer(image,overlay){
    if(blendedHillside)return blendedHillside;
    const c=typeof OffscreenCanvas!=="undefined"?new OffscreenCanvas(image.naturalWidth,image.naturalHeight):typeof document!=="undefined"?document.createElement("canvas"):null;
    if(!c)return image;
    c.width=image.naturalWidth;c.height=image.naturalHeight;const g=c.getContext("2d");
    const outline=()=>{g.beginPath();overlay.clip.forEach(([x,y],i)=>i?g.lineTo(x/width*c.width,y/height*c.height):g.moveTo(x/width*c.width,y/height*c.height));g.closePath();};
    g.save();outline();g.clip();g.drawImage(image,0,0);g.globalCompositeOperation="destination-out";g.lineJoin="round";
    // Feather inward only: no altered pixels escape the approved hillside.
    for(let i=24;i>=1;i--){g.globalAlpha=1/i;g.lineWidth=i*2;outline();g.stroke();}
    g.restore();blendedHillside=c;return c;
  }
  function paint(canvas,environment={},region="stream") {
    if(!canvas?.getContext)return;
    pendingScene=[canvas,{...environment},region];
    if(!images[region] && typeof Image!=="undefined") {
      const img=new Image();images[region]=img;img.decoding="async";
      img.onload=()=>{if(canPaintPending(region))paint(...pendingScene);};img.src=regionData(region).asset;
    }
    const overlay=regionData(region).overlay;
    if(overlay && !images[overlay.asset] && typeof Image!=="undefined"){
      const img=new Image();images[overlay.asset]=img;img.decoding="async";
      img.onload=()=>{if(canPaintPending(region))paint(...pendingScene);};img.src=overlay.asset;
    }
    const repair=regionData(region).shadowRepair;
    if(repair && !images[repair.asset] && typeof Image!=="undefined"){
      const img=new Image();images[repair.asset]=img;img.decoding="async";
      img.onload=()=>{if(canPaintPending(region))paint(...pendingScene);};img.src=repair.asset;
    }
    const image=images[region];
    // Match the master before compositing patches. World coordinates remain 240x135.
    if(image?.complete && image.naturalWidth && image.naturalHeight && canvas.id==='mountainPixels' &&
       (canvas.width!==image.naturalWidth || canvas.height!==image.naturalHeight)){
      canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    }
    const ctx=canvas.getContext("2d");ctx.save();ctx.imageSmoothingEnabled=false;
    if(image?.complete && image.naturalWidth>0)ctx.drawImage(image,0,0,canvas.width,canvas.height);
    else {ctx.fillStyle="#183b31";ctx.fillRect(0,0,canvas.width,canvas.height);}
    const patch=overlay && images[overlay.asset];
    if(patch?.complete && patch.naturalWidth>0 && !overlay.clip){
      ctx.drawImage(patch,0,0,canvas.width,canvas.height);
    }else if(patch?.complete && patch.naturalWidth>0){
      ctx.save();ctx.beginPath();overlay.clip.forEach(([x,y],i)=>i?ctx.lineTo(x/width*canvas.width,y/height*canvas.height):ctx.moveTo(x/width*canvas.width,y/height*canvas.height));ctx.closePath();ctx.clip();
      ctx.drawImage(hillsideLayer(patch,overlay),0,0,canvas.width,canvas.height);ctx.restore();
    }
    const repaired=repair && images[repair.asset];
    if(image?.complete && image.naturalWidth>0 && repaired?.complete && repaired.naturalWidth>0){
      // Retouch only the baked rail shadow on dirt. The bridge, terrain and
      // collision geometry stay unchanged; lighting is applied afterwards.
      const [x,y,w,h]=repair.bounds,[sw,sh]=Rural.size;
      ctx.drawImage(repaired,x/sw*canvas.width,y/sh*canvas.height,w/sw*canvas.width,h/sh*canvas.height);
    }
    if(image?.complete && image.naturalWidth && canvas.id==='mountainPixels')
      globalThis.ShuScenery?.finishField?.(ctx,canvas,region==='cave'?.66:.86);
    if(region!=="cave")OutdoorLight.paint(ctx,canvas,environment);
    ctx.restore();
    return Boolean(image?.complete && image.naturalWidth>0 && (!overlay || patch?.complete && patch.naturalWidth>0) && (!repair || repaired?.complete));
  }
  return {width,height,asset,villageGate,returnGate,entry,villageReturn,bridge,waters,trails,
    landmarks,names,spots,regions,isRegion,regionData,exitAt,inRect,onBridge,waterType,walkable,moveTarget,atVillageGate,atReturnGate,fishingWater,landmarkAt,paint};
});
