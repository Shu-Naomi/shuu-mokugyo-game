(function(root,factory){
  const node=typeof module==='object'&&module.exports;
  const api=factory(node?require('./fish-additions-252-172.js'):root.ShuFishAdditions,node?require('./fish-motion-252-173.js'):root.ShuFishMotion,node?require('./fish-correspondence-252-103.js'):root.ShuFishCorrespondence,node?require('./aquarium-mutations-252-172.js'):root.ShuAquariumMutations,node?require('./fish-body-252-173.js'):root.ShuFishBody);
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ShuFishArt=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(Additions,Motion,Correspondence,Mutations,Body){
  'use strict';
  // Generated artwork is cropped by the actual silhouette, not an assumed
  // grid. Some source drawings deliberately cross a nominal cell boundary.
  const groups = {"lake":{"ids":["moroko","funa","koi","ayu"],"boxes":[[20,44,327,103],[378,40,312,114],[759,32,216,129],[1097,23,133,134],[57,181,228,124],[364,181,240,122],[638,188,299,117],[962,188,269,114],[23,321,313,152],[388,319,277,153],[733,322,206,158],[1064,318,159,156],[38,483,241,147],[348,483,235,145],[631,489,301,145],[957,492,275,141],[20,638,335,146],[390,640,306,149],[736,640,261,157],[1075,642,163,140],[32,793,267,151],[348,795,255,149],[625,810,301,129],[948,813,286,129],[22,973,335,105],[384,965,311,118],[768,953,193,138],[1093,953,139,138],[21,1109,269,116],[352,1099,246,129],[628,1114,320,110],[963,1115,271,111]]},"stream":{"ids":["yamame","nijimasu","namazu","unagi"],"boxes":[[31,31,324,119],[398,29,238,128],[716,28,187,133],[1044,29,149,134],[73,171,236,135],[364,171,243,133],[651,180,307,124],[973,186,264,118],[21,340,345,130],[403,328,231,151],[721,335,177,149],[1037,322,162,166],[79,487,226,157],[366,495,249,139],[646,503,312,132],[975,505,259,128],[26,681,363,107],[403,667,291,140],[720,663,242,147],[1043,653,169,158],[38,807,268,136],[323,812,300,138],[643,840,309,91],[968,831,271,110],[30,1006,359,67],[430,958,239,131],[777,957,141,144],[1064,963,129,125],[67,1102,207,118],[318,1122,302,79],[635,1144,316,69],[972,1142,264,71]]},"swimmers":{"ids":["bass","aji","bora","suzuki"],"boxes":[[24,36,333,112],[383,30,260,120],[713,29,229,124],[1061,29,149,124],[40,174,264,125],[346,180,236,121],[622,183,304,111],[949,178,293,121],[26,336,322,120],[396,332,245,131],[718,327,205,135],[1059,324,153,142],[48,487,258,131],[384,487,195,122],[620,498,307,112],[946,493,294,118],[25,649,338,116],[391,650,247,124],[736,652,193,122],[1063,644,154,132],[37,809,275,124],[354,809,239,121],[623,812,305,117],[949,811,292,118],[24,963,330,111],[386,952,255,127],[707,950,236,133],[1061,946,162,137],[28,1103,287,128],[354,1110,246,116],[617,1102,321,117],[952,1101,290,127]]},"reef":{"ids":["kurodai","kasago","mebaru","hirame"],"boxes":[[34,7,311,148],[395,6,263,149],[745,6,233,158],[1068,7,169,156],[57,155,226,153],[343,160,252,145],[644,160,276,147],[946,165,284,145],[22,316,309,158],[379,312,271,161],[757,312,196,168],[1035,315,208,158],[43,466,234,158],[330,460,257,156],[629,467,290,157],[943,477,296,147],[23,619,323,152],[402,617,258,160],[743,615,203,163],[1050,617,183,161],[54,769,232,150],[341,761,241,161],[631,779,291,151],[945,781,282,149],[19,927,320,147],[375,925,280,155],[729,924,233,157],[1065,929,169,151],[42,1081,257,149],[345,1075,238,152],[632,1088,294,145],[946,1087,293,146]]},"coastal":{"ids":["shirogisu","ainame","madai","streamNushi"],"boxes":[[32,44,333,109],[386,41,272,117],[727,44,201,119],[1025,41,161,125],[44,191,256,113],[373,191,233,111],[631,194,315,110],[961,200,274,109],[34,345,334,129],[389,344,276,135],[735,345,202,137],[1010,340,199,143],[55,497,250,120],[388,498,223,120],[631,505,316,127],[963,500,270,132],[38,635,311,154],[391,632,264,165],[736,637,197,163],[1020,635,197,161],[68,800,230,145],[381,788,242,163],[646,807,308,145],[975,808,255,144],[33,957,335,129],[391,955,272,140],[744,956,211,142],[1025,957,176,138],[54,1098,279,123],[373,1100,248,127],[628,1110,325,126],[968,1104,265,133]]},"legendary":{"ids":["coastNushi","caveNushi","starNushi","nushi"],"boxes":[[25,29,333,140],[398,22,260,150],[718,21,230,153],[1061,19,166,155],[40,189,277,144],[393,188,196,146],[637,203,297,127],[955,202,277,127],[18,356,353,126],[400,355,277,149],[704,348,290,158],[1055,348,180,150],[31,509,311,136],[362,512,269,132],[649,527,333,110],[998,518,245,126],[17,660,331,135],[368,661,301,137],[694,662,265,131],[1044,660,201,146],[20,814,290,123],[342,810,266,126],[644,815,318,123],[967,815,268,118],[31,955,323,135],[395,949,257,149],[711,950,277,154],[1044,945,194,158],[20,1094,316,142],[349,1098,290,138],[659,1102,310,134],[979,1105,260,132]]}};
  groups.char={ids:["iwana"],boxes:[[19,223,469,205],[506,205,359,255],[907,188,299,280],[1228,187,269,291],[13,594,288,272],[325,607,349,239],[688,640,422,189],[1128,641,395,189]]};
  const species={};
  for(const [group,definition]of Object.entries(groups))
    definition.ids.forEach((id,index)=>species[id]={group,index,asset:`assets/fish-${group}-v208.png`});
  species.iwana.asset="assets/fish-iwana-v219.png";
  for(const id of ["amago","kajika"])species[id]={group:"char",index:0,asset:`assets/fish-${id}-v219.png`};
  for(const id of ["wakasagi","dojo","isaki"])species[id]={group:"regional",index:0,asset:`assets/fish-${id}-v220.png`};
  for(const id of ["ugui","oikawa","kawahagi"])species[id]={group:"regional",index:0,asset:`assets/fish-${id}-v221.png`};
  // Species-specific originals have 25 authored yaw poses and one
  // breathing pose. Keep their true dorsal anatomy and rounded front views.
  const native={
    ugui:{"asset":"assets/fish-ugui-v221.png","dense":true,"continuousBody":true,"boxes":[[25,45,296,107],[368,43,265,110],[691,41,252,112],[1008,39,242,116],[1314,38,199,116],[68,206,232,116],[406,207,202,118],[734,207,163,118],[1045,207,147,119],[1333,206,129,124],[137,373,111,124],[459,373,105,125],[726,371,117,126],[1028,373,107,125],[1324,373,124,124],[86,540,165,117],[371,540,182,115],[657,540,216,115],[944,542,238,115],[1232,542,280,116],[31,711,277,114],[332,711,280,113],[632,711,281,114],[930,711,277,113],[1226,714,286,113],[26,872,297,116]],"heads":[[0.995,0.61],[0.995,0.62],[0.995,0.64],[0.995,0.66],[0.995,0.69],[0.99,0.65],[0.99,0.69],[0.985,0.74],[0.96,0.77],[0.91,0.79],[0.85,0.8],[0.72,0.81],[0.5,0.8],[0.28,0.8],[0.15,0.78],[0.09,0.68],[0.04,0.65],[0.015,0.63],[0.01,0.62],[0.01,0.61],[0.005,0.55],[0.005,0.55],[0.005,0.55],[0.005,0.55],[0.005,0.55],[0.995,0.63]]},
    oikawa:{"asset":"assets/fish-oikawa-v221.png","dense":true,"continuousBody":true,"boxes":[[30,21,295,132],[344,20,270,132],[643,20,256,134],[948,20,236,134],[1253,20,220,134],[38,186,253,134],[357,186,229,134],[665,186,207,134],[977,186,183,134],[1289,186,159,135],[76,354,185,137],[399,353,159,138],[708,354,120,133],[979,354,161,139],[1272,356,186,138],[57,520,214,139],[362,519,223,139],[648,519,224,140],[926,520,246,138],[1220,520,275,138],[28,685,282,138],[336,685,273,138],[634,685,273,137],[926,686,279,137],[1220,686,290,137],[27,860,291,133]],"heads":[[0.995,0.57],[0.995,0.57],[0.995,0.59],[0.995,0.6],[0.995,0.62],[0.99,0.6],[0.99,0.62],[0.985,0.66],[0.96,0.7],[0.91,0.72],[0.85,0.74],[0.72,0.76],[0.5,0.74],[0.28,0.74],[0.15,0.71],[0.09,0.6],[0.04,0.6],[0.015,0.6],[0.01,0.6],[0.01,0.6],[0.005,0.55],[0.005,0.55],[0.005,0.55],[0.005,0.55],[0.005,0.55],[0.995,0.61]]},
    kawahagi:{"asset":"assets/fish-kawahagi-v221.png","dense":true,"continuousBody":true,"boxes":[[80,14,235,152],[374,10,238,156],[669,9,222,157],[961,9,198,157],[1252,9,173,159],[83,178,216,164],[387,177,203,165],[685,178,175,168],[977,177,152,169],[1266,177,141,169],[98,353,166,165],[396,351,165,167],[712,352,113,166],[987,353,147,165],[1271,353,163,165],[117,525,184,162],[401,526,202,160],[666,526,218,159],[945,525,227,160],[1233,525,248,160],[86,695,233,155],[381,695,231,160],[665,695,242,159],[946,695,232,158],[1234,697,240,155],[79,857,239,151]],"heads":[[0.995,0.62],[0.995,0.62],[0.995,0.62],[0.995,0.63],[0.995,0.63],[0.99,0.63],[0.99,0.63],[0.985,0.64],[0.96,0.65],[0.91,0.65],[0.85,0.65],[0.72,0.65],[0.5,0.64],[0.28,0.64],[0.15,0.63],[0.09,0.56],[0.04,0.55],[0.015,0.55],[0.01,0.55],[0.01,0.55],[0.005,0.55],[0.005,0.55],[0.005,0.55],[0.005,0.55],[0.005,0.55],[0.995,0.66]]},

    isaki:{"asset":"assets/fish-isaki-v220.png","dense":true,"continuousBody":true,"boxes":[[36,28,302,138],[370,32,289,138],[690,32,263,139],[1001,29,225,141],[1302,25,187,147],[70,195,210,149],[394,194,207,151],[704,193,179,154],[1015,187,158,163],[1315,186,164,167],[83,356,170,171],[396,357,171,172],[688,355,188,173],[983,358,188,171],[1293,363,190,164],[47,533,242,160],[360,532,244,157],[661,534,245,152],[946,535,255,152],[1231,537,270,150],[24,706,281,150],[337,706,279,150],[640,706,278,150],[934,706,274,150],[1226,707,287,149],[33,863,301,144]],"heads":[[0.995,0.61],[0.995,0.6],[0.99,0.62],[0.99,0.65],[0.99,0.67],[0.995,0.62],[0.995,0.62],[0.99,0.66],[0.98,0.675],[0.8,0.66],[0.72,0.61],[0.63,0.65],[0.48,0.63],[0.4,0.62],[0.16,0.59],[0.012,0.54],[0.012,0.56],[0.01,0.58],[0.01,0.575],[0.01,0.567],[0.01,0.58],[0.01,0.58],[0.01,0.58],[0.01,0.58],[0.01,0.577],[0.99,0.638]]},
    dojo:{"asset":"assets/fish-dojo-v220.png","dense":true,"continuousBody":true,"boxes":[[21,55,349,88],[392,55,284,88],[702,56,254,87],[981,56,249,94],[1253,56,254,96],[35,209,317,100],[392,209,279,105],[703,209,244,113],[983,211,239,114],[1258,210,238,118],[52,373,270,123],[405,372,229,126],[731,372,127,126],[992,370,183,128],[1266,371,216,129],[40,540,286,123],[380,542,268,121],[673,543,272,115],[955,539,264,121],[1236,539,265,125],[18,712,315,99],[341,712,312,101],[657,717,292,99],[954,718,277,95],[1236,720,287,92],[21,874,345,96]],"heads":[[0.96,0.625],[0.975,0.66],[0.98,0.63],[0.96,0.63],[0.96,0.656],[0.95,0.61],[0.946,0.657],[0.93,0.7],[0.925,0.69],[0.9,0.73],[0.915,0.77],[0.85,0.77],[0.5,0.75],[0.68,0.8],[0.22,0.73],[0.1,0.7],[0.07,0.65],[0.052,0.56],[0.04,0.55],[0.045,0.53],[0.054,0.657],[0.045,0.673],[0.045,0.646],[0.043,0.663],[0.05,0.663],[0.97,0.563]],"scales":{"0":0.9,"5":0.8,"25":0.91}},
    wakasagi:{"asset":"assets/fish-wakasagi-v220.png","dense":true,"continuousBody":true,"boxes":[[16,52,282,78],[322,48,285,84],[632,38,281,97],[950,31,264,105],[1262,26,247,114],[33,196,251,110],[350,190,232,120],[674,187,209,123],[989,186,189,126],[1299,185,165,129],[87,347,147,132],[407,347,137,134],[705,347,133,135],[993,347,132,133],[1288,346,172,133],[58,520,208,120],[349,522,233,118],[643,523,243,116],[931,524,262,114],[1229,527,284,108],[23,698,274,103],[324,701,277,100],[623,702,279,101],[924,702,279,101],[1228,701,281,102],[19,875,280,86]],"heads":[[0.995,0.55],[0.995,0.6],[0.995,0.69],[0.995,0.695],[0.99,0.78],[0.99,0.6],[0.99,0.67],[0.99,0.71],[0.99,0.754],[0.99,0.78],[0.94,0.77],[0.78,0.78],[0.5,0.79],[0.28,0.8],[0.035,0.78],[0.01,0.55],[0.01,0.57],[0.01,0.59],[0.01,0.6],[0.01,0.61],[0.01,0.525],[0.01,0.55],[0.01,0.58],[0.01,0.63],[0.01,0.61],[0.995,0.57]]},
    iwana:{"asset":"assets/fish-iwana-v219.png","dense":true,"boxes":[[28,41,302,145],[339,40,262,149],[610,45,256,147],[875,45,258,147],[1164,46,212,149],[48,216,245,166],[350,218,222,168],[630,217,199,170],[903,221,182,167],[1176,222,169,171],[75,403,184,172],[395,404,138,171],[628,403,182,173],[924,408,132,166],[1189,407,162,168],[48,593,211,163],[333,593,230,165],[593,594,244,165],[872,594,230,165],[1142,595,241,160],[28,776,266,147],[309,774,261,149],[578,776,264,146],[851,777,265,147],[1112,780,270,145],[28,938,291,149]],"heads":[[0.995,0.72],[0.995,0.7],[0.995,0.73],[0.995,0.71],[0.995,0.73],[0.99,0.74],[0.985,0.75],[0.97,0.78],[0.95,0.8],[0.92,0.81],[0.87,0.8],[0.72,0.81],[0.5,0.79],[0.25,0.8],[0.17,0.78],[0.105,0.74],[0.055,0.74],[0.025,0.73],[0.02,0.73],[0.015,0.72],[0.01,0.68],[0.01,0.65],[0.01,0.65],[0.01,0.64],[0.01,0.64],[0.995,0.72]]},
    amago:{"asset":"assets/fish-amago-v219.png","dense":true,"boxes":[[20,60,294,133],[325,59,274,135],[606,59,262,134],[877,59,245,134],[1150,59,224,137],[35,227,263,145],[337,228,238,147],[630,231,208,146],[912,234,178,146],[1181,234,163,147],[73,406,182,152],[392,406,134,154],[635,410,170,153],[918,409,139,152],[1188,410,160,151],[57,583,201,147],[341,583,213,149],[603,587,239,146],[874,586,235,147],[1139,588,246,146],[18,761,284,142],[319,765,270,139],[599,766,264,138],[872,767,254,137],[1135,768,252,137],[21,935,284,135]],"heads":[[0.995,0.65],[0.995,0.65],[0.995,0.67],[0.995,0.68],[0.995,0.7],[0.99,0.7],[0.98,0.73],[0.97,0.75],[0.95,0.78],[0.92,0.8],[0.88,0.79],[0.73,0.8],[0.5,0.76],[0.27,0.78],[0.18,0.78],[0.1,0.74],[0.055,0.73],[0.025,0.73],[0.02,0.73],[0.015,0.72],[0.01,0.66],[0.01,0.66],[0.01,0.65],[0.01,0.64],[0.01,0.64],[0.995,0.69]]},
    kajika:{"asset":"assets/fish-kajika-v219.png","dense":true,"boxes":[[22,21,284,105],[347,20,290,109],[678,19,273,112],[1011,19,244,117],[1314,19,194,120],[48,181,225,124],[377,180,203,127],[703,180,187,129],[1039,181,166,129],[1340,182,153,131],[91,351,156,136],[408,350,160,139],[703,350,170,140],[1014,350,162,140],[1311,352,158,137],[69,529,174,132],[380,530,191,133],[676,530,222,134],[980,531,222,133],[1268,532,237,130],[21,702,262,121],[344,702,263,118],[643,703,262,116],[947,703,258,114],[1237,710,282,110],[22,874,285,115]],"heads":[[0.995,0.66],[0.995,0.69],[0.995,0.7],[0.995,0.72],[0.995,0.73],[0.99,0.74],[0.985,0.75],[0.97,0.77],[0.95,0.79],[0.92,0.8],[0.85,0.81],[0.7,0.83],[0.5,0.82],[0.29,0.83],[0.18,0.82],[0.105,0.79],[0.055,0.77],[0.025,0.74],[0.02,0.74],[0.015,0.73],[0.01,0.7],[0.01,0.69],[0.01,0.69],[0.01,0.68],[0.01,0.67],[0.995,0.8]]},
    suzuki:{"asset":"assets/fish-suzuki-v216.png","dense":true,"boxes":[[20,80,288,130],[320,80,264,131],[598,83,258,130],[872,81,243,136],[1142,82,230,136],[42,240,261,147],[337,241,239,147],[625,243,211,147],[899,244,190,149],[1175,244,174,149],[73,413,187,156],[388,413,136,157],[629,409,175,165],[914,413,135,156],[1187,415,156,153],[76,589,166,154],[342,593,201,150],[600,596,226,149],[882,597,215,145],[1150,595,221,145],[27,773,266,141],[314,776,262,136],[592,775,266,137],[866,777,247,130],[1119,777,266,132],[21,942,288,136]],"heads":[[0.99,0.65],[0.99,0.68],[0.99,0.68],[0.99,0.7],[0.99,0.73],[0.98,0.75],[0.98,0.75],[0.97,0.75],[0.95,0.76],[0.92,0.78],[0.88,0.78],[0.72,0.8],[0.5,0.77],[0.24,0.77],[0.17,0.76],[0.1,0.76],[0.055,0.77],[0.025,0.76],[0.02,0.75],[0.015,0.73],[0.01,0.68],[0.01,0.68],[0.01,0.68],[0.01,0.68],[0.01,0.68],[0.99,0.69]]},
    kurodai:{"asset":"assets/fish-kurodai-v216.png","dense":true,"boxes":[[11,86,249,152],[264,86,230,156],[502,87,210,158],[739,88,191,159],[969,90,168,157],[23,292,234,188],[284,294,202,187],[520,293,194,191],[759,291,170,195],[984,291,136,198],[76,516,138,202],[305,514,146,201],[492,517,182,199],[714,518,154,200],[949,515,143,208],[26,748,189,203],[248,754,199,195],[464,760,205,187],[681,759,219,193],[901,763,237,188],[19,990,228,175],[252,993,211,169],[466,996,214,165],[685,994,183,167],[878,998,251,163],[8,1193,254,162]],"heads":[[0.99,0.7],[0.99,0.7],[0.99,0.71],[0.99,0.72],[0.99,0.73],[0.98,0.73],[0.97,0.75],[0.96,0.77],[0.94,0.8],[0.88,0.81],[0.78,0.81],[0.66,0.8],[0.5,0.74],[0.31,0.76],[0.22,0.8],[0.13,0.77],[0.07,0.77],[0.045,0.77],[0.03,0.75],[0.015,0.74],[0.01,0.68],[0.01,0.68],[0.01,0.67],[0.01,0.65],[0.015,0.66],[0.99,0.7]]},
    moroko:{"asset":"assets/fish-moroko-v215.png","dense":true,"boxes":[[22,53,265,121],[315,52,261,122],[606,50,242,126],[888,47,236,132],[1172,47,214,132],[44,213,241,145],[340,212,225,149],[633,212,202,151],[927,221,182,144],[1216,224,157,141],[90,396,164,150],[383,401,152,146],[646,395,146,157],[926,397,158,151],[1192,397,145,151],[51,571,190,148],[332,572,209,146],[606,574,219,145],[876,576,230,144],[1133,575,245,144],[17,752,254,138],[306,753,258,136],[589,757,258,133],[861,759,250,131],[1132,759,256,130],[22,940,264,124]],"heads":[[0.99,0.63],[0.99,0.63],[0.99,0.65],[0.99,0.68],[0.99,0.71],[0.98,0.72],[0.98,0.73],[0.97,0.75],[0.95,0.78],[0.91,0.8],[0.82,0.81],[0.76,0.82],[0.51,0.79],[0.25,0.8],[0.18,0.81],[0.1,0.78],[0.045,0.76],[0.025,0.75],[0.015,0.74],[0.01,0.73],[0.01,0.68],[0.01,0.68],[0.01,0.68],[0.01,0.68],[0.01,0.69],[0.99,0.65]]},
    ayu:{"asset":"assets/fish-ayu-v215.png","dense":true,"boxes":[[19,58,282,124],[314,55,261,131],[595,55,246,135],[879,55,227,137],[1158,55,198,142],[53,234,229,146],[352,232,200,151],[637,233,177,148],[932,232,161,154],[1223,230,143,159],[98,417,182,162],[389,417,171,164],[631,422,175,160],[902,423,162,158],[1179,425,154,158],[69,614,188,159],[338,615,210,158],[599,613,220,159],[873,616,225,153],[1146,619,236,149],[20,803,267,147],[305,804,257,145],[577,811,259,138],[849,811,258,137],[1120,818,262,123],[18,971,287,134]],"heads":[[0.99,0.68],[0.99,0.67],[0.99,0.69],[0.99,0.7],[0.99,0.73],[0.98,0.72],[0.98,0.75],[0.96,0.77],[0.94,0.8],[0.89,0.81],[0.78,0.79],[0.69,0.8],[0.5,0.73],[0.28,0.76],[0.2,0.79],[0.12,0.77],[0.055,0.77],[0.035,0.73],[0.02,0.75],[0.015,0.74],[0.01,0.64],[0.01,0.64],[0.01,0.65],[0.01,0.62],[0.01,0.56],[0.99,0.63]]},
  };
  // Native wetland atlases use measured alpha silhouettes; source PNGs are unchanged.
  const wetlandArt={"tanago":{"asset":"assets/fish-tanago-v227.png","boxes":[[18,127,442,274],[500,114,353,298],[909,122,269,305],[1257,122,249,305],[26,591,274,297],[344,587,323,290],[694,614,418,257],[1147,615,375,256]],"heads":[[0.99,0.65],[0.98,0.7],[0.82,0.72],[0.5,0.72],[0.18,0.72],[0.02,0.7],[0.01,0.65],[0.99,0.6]],"continuousBody":true},"motsugo":{"asset":"assets/fish-motsugo-v227.png","boxes":[[31,200,409,198],[472,189,345,227],[872,178,316,265],[1265,192,234,250],[32,607,296,258],[371,618,323,224],[726,644,406,197],[1155,643,357,188]],"heads":[[0.99,0.65],[0.98,0.7],[0.82,0.72],[0.5,0.72],[0.18,0.72],[0.02,0.7],[0.01,0.65],[0.99,0.6]],"continuousBody":true},"medaka":{"asset":"assets/fish-medaka-v227.png","boxes":[[34,235,391,141],[467,224,353,167],[878,214,295,197],[1244,194,251,225],[45,617,308,216],[386,643,357,161],[770,649,366,139],[1170,646,346,151]],"heads":[[0.99,0.65],[0.98,0.7],[0.82,0.72],[0.5,0.72],[0.18,0.72],[0.02,0.7],[0.01,0.65],[0.99,0.6]],"continuousBody":true},"kamatsuka":{"asset":"assets/fish-kamatsuka-v227.png","boxes":[[10,191,422,185],[454,179,394,214],[896,143,266,270],[1215,113,281,315],[30,613,326,263],[366,627,376,233],[756,649,388,192],[1169,649,355,182]],"heads":[[0.99,0.65],[0.98,0.7],[0.82,0.72],[0.5,0.72],[0.18,0.72],[0.02,0.7],[0.01,0.65],[0.99,0.6]],"continuousBody":true},"nigoi":{"asset":"assets/fish-nigoi-v227.png","boxes":[[12,149,432,219],[456,147,382,232],[867,125,372,280],[1256,110,255,286],[16,575,329,283],[340,600,406,236],[744,616,404,209],[1162,621,367,197]],"heads":[[0.99,0.65],[0.98,0.7],[0.82,0.72],[0.5,0.72],[0.18,0.72],[0.02,0.7],[0.01,0.65],[0.99,0.6]],"continuousBody":true},"raigyo":{"asset":"assets/fish-raigyo-v227.png","boxes":[[7,236,472,156],[498,218,372,193],[889,198,319,232],[1236,180,282,256],[24,645,311,230],[336,653,361,200],[704,684,447,154],[1159,686,362,155]],"heads":[[0.99,0.65],[0.98,0.7],[0.82,0.72],[0.5,0.72],[0.18,0.72],[0.02,0.7],[0.01,0.65],[0.99,0.6]],"continuousBody":true}};
  Object.assign(native,wetlandArt,Additions.art);
  for(const [id,definition]of Object.entries(Additions.art))species[id]={asset:definition.asset};
  for(const [id,definition]of Object.entries(wetlandArt))species[id]={asset:definition.asset};
  for(const id of ["iwana","amago","kajika"])native[id].continuousBody=true;
  for(const [id,definition]of Object.entries(native))species[id].asset=definition.asset;
  // Aquarium age variants are drawings of the same species, never extra
  // encounter or encyclopedia entries.
  // Luminance stops keep the original belly shading, stripes, spots and eye highlights.
  // Bull sharks already have a separately painted orange atlas.
  species.kurouzu={asset:native.hoojirozame.asset};
  const sharkPalettes = {
    nekozameOchre:      ['241617','653222','b26126','f4bc5c','fff5da'],
    mitsukurizameLilac: ['191628','30203b','67478c','ae83bf','ffeaf0'],
    kurouzu:['030513','0c172c','123656','387a8a','d3fff5'],
    hoojirozameObsidian:['080916','161228','342949','786b90','e9e1fb'],
    aosameCoral:        ['211821','623346','cc6c73','f5ae96','fff2de'],
    yoshikirizameJade:  ['102324','165654','318f79','8aced0','effff6'],
    itachizameAmber:    ['231c24','443135','ae7838','e8bb70','fff3d5'],
    onagazameViolet:    ['201e30','413452','866bad','c1acd9','f8eefa'],
    torafuzamePearl:    ['212731','414954','a19a97','e6d9c6','fffbef'],
    shumokuzameCobalt:  ['131e35','233c70','396fc1','79b1dc','e8f5ff'],
    nishiondenzameSilver:['17212e','4c687c','a4bbc5','d7e6e9','f6fcfc']
  };
  const paletteSpecies = id => id==="kurouzu"?"hoojirozame":Object.hasOwn(sharkPalettes,id) ? Mutations?.sharkSpeciesForArt?.(id) || id : id;
  const colouredAtlases = new WeakMap();
  // Socket centres measured on the great white sheet. During a yaw the
  // near eye crosses the frame and the far eye only clears the snout at 45.
  const lordSockets=[
    [303,91],[301,91],[298,91],[295,91],[293,93],[289,92],[287,92],[285,93],
    [281,94],[279,94],[276,94],[274,94],[271,95],[268,96],[266,94],[263,95],
    [259,96],[255,96],[251,96],[247,97],[244,97],[240,98],[236,98],[232,99],
    [229,99],[225,99],[220,100],[217,100],[212,101],[208,101],[204,101],[201,102],
    [196,102],[190,102],[185,103],[181,103],[178,103],[172,103],[168,103],[163,103],
    [160,103],[156,103],[152,103],[149,104],[146,104,229],[143,104,226],[139,104,222],[136,104,219]
  ];
  function paintLordEyes(ctx,def){
    function socket(x,y,dir,scale){
      ctx.save();ctx.translate(x+.5,y+.5);ctx.scale(dir*scale,scale);
      // Local +x points towards the snout. A low inner corner and a single
      // catchlight stay legible at the size of the battle sprite.
      ctx.fillStyle='#082031';ctx.beginPath();ctx.ellipse(0,0,6.5,5.4,.18,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#02050d';ctx.beginPath();ctx.moveTo(-7,-4);
      ctx.quadraticCurveTo(-1,-3,7,1);ctx.bezierCurveTo(1,5,-5,6,-7,-4);ctx.fill();
      ctx.fillStyle='#e63915';ctx.beginPath();ctx.moveTo(-5.5,-2.7);
      ctx.lineTo(5,1);ctx.quadraticCurveTo(-3,5,-5.5,-2.7);ctx.fill();
      ctx.fillStyle='#ffac38';ctx.beginPath();ctx.moveTo(-4,-.8);ctx.lineTo(3,1);
      ctx.quadraticCurveTo(-2,3,-4,-.8);ctx.fill();
      ctx.fillStyle='#100610';ctx.beginPath();ctx.arc(-.6,.15,1.7,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff4c2';ctx.fillRect(-2.5,-1.1,1.25,1.25);ctx.restore();
    }
    const poses=[[592,128],[472,140],[272,154],[118,158,282],[160,154],[84,140],[66,128],[592,124]];
    poses.forEach(([x,y,far],i)=>{
      const [u,v]=def.boxes[i];
      socket(u+x,v+y,i>=4&&i<=6?-1:1,1.96);
      if(far)socket(u+far,v+y,-1,1.96);
    });
    const strip=def.yawStrip;
    lordSockets.forEach(([x,y,far],i)=>{
      const u=(i%8)*strip.w,v=strip.top+Math.floor(i/8)*strip.h;
      socket(u+x,v+y,1,1);
      if(far)socket(u+far,v+y,-1,1);
    });
  }
  function colourSharkAtlas(ctx,image,id) {
    let variants=colouredAtlases.get(image);
    if (!variants) { variants=new Map(); colouredAtlases.set(image,variants); }
    if (variants.has(id)) return variants.get(id);
    const width=image.naturalWidth||image.width, height=image.naturalHeight||image.height;
    const sheet=ctx.canvas.ownerDocument?.createElement('canvas')||new ctx.canvas.constructor(width,height);
    sheet.width=width;sheet.height=height;
    const brush=sheet.getContext('2d');
    brush.drawImage(image,0,0);
    const pixels=brush.getImageData(0,0,width,height), data=pixels.data;
    const stops=sharkPalettes[id].map(hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)));
    const levels=[0,48,102,175,255], lookup=[];
    for(let l=0;l<256;l++){
      const i=levels.findIndex(end=>end>=l), lo=Math.max(0,i-1);
      const t=i===0?0:(l-levels[lo])/(levels[i]-levels[lo]);
      lookup.push(stops[lo].map((v,c)=>Math.round(v+(stops[i][c]-v)*t)));
    }
    for(let i=0;i<data.length;i+=4){
      if(!data[i+3])continue;
      const l=(54*data[i]+183*data[i+1]+19*data[i+2]+128)>>8;
      const rgb=lookup[l];
      data[i]=rgb[0];data[i+1]=rgb[1];data[i+2]=rgb[2];
    }
    if(id==='kurouzu') {
      // Paint once in atlas space, so the tide bands deform with the actual
      // gills and spine during yaw, escape and the landing animation.
      const def=native.hoojirozame;
      function tide(x,y,w,h,angle){
        const yaw=Math.abs(angle),left=angle<0;
        for(let j=0;j<h;j++)for(let i=0;i<w;i++){
          const k=((y+j)*width+x+i)*4;
          if(!data[k+3])continue;
          const u=left?1-i/w:i/w,v=j/h;
          const dist=Math.abs(u-.5),arc=dist*.6+v;
          const gill=u+.07*Math.sin(v*6);
          const vein=yaw>.5?(gill*8.5+v*.68):(dist*10-v*1.5);
          const band=vein-Math.floor(vein);
          const flank=v<.6&&v>.26&&band<.105&&u<.78&&u>.21;
          const line=arc<.33&&v>.07&&Math.abs((v+dist*.38)-.21)<.018;
          const rim=j>2&&!data[k-width*8+3]&&v<.46;
          if(flank||line||rim){
            const power=line||rim?1:Math.max(.15,1-Math.abs(.415-v)*6);
            data[k]+=31*power;data[k+1]+=140*power;data[k+2]+=123*power;
          }
        }
      }
      def.boxes.forEach((box,i)=>tide(...box,[1,.8,.45,0,-.45,-.8,-1,1][i]));
      const strip=def.yawStrip;
      for(let row=0;row<6;row++)for(let col=0;col<8;col++)
        tide(col*strip.w,strip.top+row*strip.h,strip.w,strip.h,Math.cos((row*8+col+1)*Math.PI/96));
    }
    brush.putImageData(pixels,0,0);
    if(id==='kurouzu')paintLordEyes(brush,native.hoojirozame);
    variants.set(id,sheet);
    return sheet;
  }
  const aquarium=Object.freeze({
    ...Object.fromEntries(Object.keys(sharkPalettes).filter(id=>Mutations?.sharkSpeciesForArt?.(id)).map(id=>[id,native[paletteSpecies(id)]])),
    oomejirozameOrange:{...native.oomejirozame,asset:'assets/fish-oomejirozame-orange-252-111.webp'},
    tanagoGold:{...native.tanago,asset:'assets/aquarium-tanago-gold-v252-24.png',boxes:[[19,128,440,274],[499,115,353,297],[910,125,267,300],[1258,123,247,302],[27,592,273,293],[345,591,321,284],[694,615,417,256],[1146,615,375,257]]},
    raigyoAlbino:{...native.raigyo,asset:'assets/aquarium-raigyo-albino-v252-23.png',boxes:[[9,236,471,157],[499,217,372,195],[889,197,320,234],[1237,181,281,255],[24,642,313,235],[337,649,363,206],[704,680,449,160],[1160,683,361,160]]},
    kamatsukaAlbino:{...native.kamatsuka,asset:'assets/aquarium-kamatsuka-albino-v252-22.png',boxes:[[10,191,421,188],[454,179,395,216],[897,146,265,269],[1215,114,283,316],[30,614,328,264],[366,626,378,236],[756,650,391,191],[1168,648,358,184]]},
    madaiBlue:{asset:'assets/aquarium-madai-blue-v252-21.png',boxes:[[18,180,352,189],[454,172,308,202],[875,172,234,207],[1245,171,244,210],[43,637,312,194],[421,633,305,204],[774,651,368,192],[1179,648,333,193]],heads:[[.985,.62],[.985,.68],[.98,.75],[.5,.78],[.02,.72],[.015,.65],[.015,.62],[.985,.66]],scales:{4:.85}},
    dojoAlbino:{...native.dojo,asset:'assets/aquarium-dojo-albino-v252-15.png',boxes:[[21,52,350,93],[391,53,287,92],[701,54,258,91],[979,56,253,97],[1252,54,257,102],[33,208,321,103],[391,207,282,110],[701,209,248,115],[981,210,242,117],[1256,208,242,122],[50,371,274,129],[403,369,233,132],[731,373,130,128],[991,369,186,131],[1265,369,219,132],[39,539,289,128],[379,540,272,126],[672,543,275,118],[955,538,266,128],[1235,538,268,127],[17,711,317,103],[341,712,320,104],[649,717,308,102],[946,718,293,98],[1228,719,298,96],[20,872,348,102]]},
    unagiAlbino:{asset:'assets/aquarium-unagi-albino-v252-14.png',boxes:[[11,221,400,84],[453,181,281,154],[882,176,166,162],[1287,184,154,147],[54,671,260,153],[396,710,362,94],[781,718,376,85],[1167,724,360,87]],heads:[[.985,.65],[.96,.90],[.78,.92],[.50,.93],[.03,.78],[.015,.72],[.015,.65],[.985,.64]]},
    medakaGold:{asset:'assets/aquarium-medaka-gold-v252-13.png',boxes:[[16,190,354,131],[413,178,325,156],[822,164,275,185],[1228,154,232,204],[52,650,284,207],[413,680,328,151],[792,690,336,133],[1184,678,320,150]],heads:[[.99,.65],[.98,.70],[.82,.72],[.50,.72],[.18,.72],[.02,.70],[.01,.65],[.99,.60]],continuousBody:true},
    namazuAlbino:{asset:'assets/aquarium-namazu-albino-v252-12.png',boxes:[[18,200,413,139],[448,184,350,174],[858,176,284,184],[1275,171,203,200],[33,676,331,163],[397,684,356,160],[792,704,371,118],[1199,690,317,151]],heads:[[.90,.65],[.87,.70],[.82,.74],[.50,.76],[.14,.62],[.13,.67],[.08,.63],[.94,.56]]},
    koiGold:{asset:'assets/aquarium-koi-gold-v252-9.png',boxes:[[25,180,339,153],[421,179,313,158],[825,176,275,161],[1262,180,169,152],[51,669,286,158],[432,668,282,157],[803,673,314,145],[1198,674,296,145]],heads:[[.99,.62],[.99,.68],[.99,.69],[.5,.76],[.015,.66],[.015,.63],[.015,.57],[.985,.59]]},
    funaGold:{asset:'assets/aquarium-funa-gold-v251-8.png',boxes:[[30,174,336,176],[427,174,310,178],[847,173,236,179],[1256,161,195,199],[66,683,270,168],[443,683,276,168],[800,686,332,165],[1204,681,297,173]],heads:[[.985,.62],[.985,.68],[.98,.75],[.5,.75],[.02,.72],[.015,.65],[.015,.62],[.985,.72]]},
    buriMojako:{asset:'assets/aquarium-buri-mojako-v249.png',boxes:[[28,212,453,205],[503,205,356,233],[893,196,278,252],[1225,189,282,266],[47,598,261,251],[339,603,347,235],[691,628,421,189],[1129,628,388,203]],heads:[[.99,.615],[.99,.65],[.99,.69],[.5,.67],[.01,.71],[.01,.62],[.01,.54],[.995,.4]],continuousBody:true},
    buriYoung:{asset:'assets/aquarium-buri-young-v249.png',boxes:[[27,211,455,212],[505,203,359,232],[901,197,271,257],[1226,185,286,276],[36,591,298,242],[344,591,366,234],[712,618,407,205],[1130,623,388,199]],heads:[[.99,.63],[.99,.7],[.98,.67],[.5,.69],[.01,.76],[.01,.65],[.01,.54],[.99,.46]],continuousBody:true},
  });
  const fightVariants={shiokakure:'shiokakureFight',ishidai:'ishidaiFight',aji:'ajiFight'};
  const fight={ishidaiFight:{...native.ishidai,asset:'assets/fight-ishidai-turn-252-102.webp',registeredTurn:true},shiokakureFight:{
    asset:'assets/shiokakure-fight.png',
    // Right profile through face-on to left profile, followed by the open jaw.
    boxes:[[0,2,198,91],[198,2,192,91],[396,2,137,91],[594,2,182,91],[0,101,137,91],[198,101,192,91],[396,101,198,91],[594,101,198,91]],
    heads:[[.993,.50],[.988,.538],[.899,.593],[.496,.667],[.101,.593],[.012,.538],[.007,.50],[.994,.52]],
    continuousBody:true
  }};
  // The adopted rockfish atlas is shared by the dex and every aquarium pose.
  // Keep the fight alias so its renderer and mouth/reflection rules stay intact.
  native.shiokakure=fight.shiokakureFight;
  species.shiokakure={asset:native.shiokakure.asset};
  Object.assign(native,aquarium,fight);
  const sprites={...species,...aquarium,...fight,ajiFight:species.aji};
  const ajiTurnSheet='assets/fight-aji-front-252-103.webp';
  const assets=id=>id==='ajiFight'?[species.aji.asset,ajiTurnSheet]:[sprites[id].asset];
  const projection=()=>1;
  // A few authored poses use a larger drawing scale. Normalize both axes
  // together, preserving their anatomy while keeping the same individual.
  const cellScale=(id,cell)=>native[id]?.scales?.[cell]||1;
  const cellAsset=id=>sprites[id].asset;
  const turn=[1,.72,.36,0,-.36,-.72,-1].map((xScale,i)=>({xScale,yOffset:[0,.025,.06,.08,.06,.025,0][i]}));
  const mouth=[{xScale:1,yOffset:0},{xScale:1,yOffset:.025},{xScale:1,yOffset:.05}];
  const heads=[[.985,.62],[.985,.68],[.98,.75],[.5,.75],[.02,.72],[.015,.65],[.015,.62],[.985,.72]];
  const headOffset=.32;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,Number(value)||0));
  const specialHeads={
    iwana:[[.995,.66],[.98,.74],[.78,.78],[.50,.77],[.22,.76],[.015,.73],[.015,.64],[.995,.51]],
    namazu:[[.91,.65],[.85,.74],[.835,.74],[.43,.75],[.10,.74],[.146,.70],[.09,.65],[.95,.59]],
    unagi:[[.985,.65],[.96,.90],[.78,.92],[.50,.93],[.03,.78],[.015,.72],[.015,.65],[.985,.64]],
    caveNushi:[[.985,.51],[.96,.52],[.95,.55],[.50,.56],[.04,.55],[.015,.51],[.015,.51],[.93,.45]],
    nushi:[[.97,.52],[.95,.57],[.87,.62],[.50,.67],[.08,.60],[.05,.58],[.03,.52],[.96,.56]],
  };
  // Mouths measured on the oblique originals. Pectoral fins and whiskers
  // in these drawings can extend farther forward than the fish's mouth.
  const obliqueLips={
    kasago:[[.975,.71],[.974,.736],[.5,.725],[.017,.58],[.02,.53]],
    mebaru:[[.968,.63],[.974,.69],[.493,.75],[.014,.55],[.015,.58]],
    hirame:[[.98,.714],[.976,.80],[.5,.747],[.008,.56],[.018,.48]],
    shirogisu:[[.975,.626],[.77,.702],[.515,.67],[.013,.55],[.015,.41]],
    ainame:[[.97,.681],[.74,.736],[.515,.725],[.01,.516],[.025,.43]],
    madai:[[.984,.681],[.824,.747],[.5,.714],[.012,.57],[.012,.44]],
    streamNushi:[[.983,.67],[.974,.637],[.51,.714],[.012,.483],[.025,.308]],
    funa:[[.968,.67],[.975,.692],[.5,.736],[.01,.55],[.015,.56]],
    koi:[[.975,.65],[.981,.714],[.5,.747],[.012,.64],[.015,.52]],
    yamame:[[.975,.681],[.975,.725],[.507,.736],[.02,.725],[.015,.615]],
    nijimasu:[[.975,.681],[.981,.681],[.5,.736],[.012,.69],[.015,.65]],
    namazu:[[.85,.76],[.823,.77],[.5,.736],[.12,.56],[.14,.6]],
    unagi:[[.956,.857],[.84,.857],[.494,.934],[.038,.78],[.032,.857]],
    bass:[[.98,.665],[.976,.65],[.5,.65],[.012,.62],[.015,.62]],
    aji:[[.98,.65],[.98,.70],[.5,.73],[.012,.63],[.015,.56]],
    bora:[[.98,.65],[.98,.68],[.5,.70],[.012,.64],[.015,.55]],
    coastNushi:[[.98,.64],[.98,.65],[.5,.74],[.012,.56],[.015,.63]],
    starNushi:[[.97,.625],[.974,.65],[.5,.65],[.012,.60],[.015,.55]]
  };
  // Select progressively frontal loach originals, then matching smelt/loach
  // leftward poses. A late Kurodai drawing also needs its opposite-side pair.
  // Keep the source pixels intact while preventing an accidental reverse turn.
  const turnCells={dojo:{10:11,11:13}};
  const mirroredTurns={kurodai:{23:1},wakasagi:Object.fromEntries(Array.from({length:12},(_,i)=>[13+i,11-i])),dojo:Object.fromEntries([13,11,9,8,7,6,5,4,3,2,1,0].map((cell,i)=>[13+i,cell]))};
  // The albino loach uses the same authored turn sequence as its ordinary form.
  turnCells.dojoAlbino=turnCells.dojo;mirroredTurns.dojoAlbino=mirroredTurns.dojo;
  // These coastal sheets jump straight from the frontal head to a broadside
  // left flank. Their opposite obliques supply the missing approach angles.
  const reverseObliques=new Set(['shirogisu','ainame','madai','madaiBlue']);
  function pose(id,cells,frame,fighting=false){
    id=paletteSpecies(id);
    if(id==='ajiFight')id='aji';
    const clock=Math.max(0,Number(frame)||0),index=Math.floor(clock);
    const lipOffset=native[id]?.headOffset??headOffset;
    if(cells===7||cells===5){
      const heading=cells===5?[0,2,3,4,6][Math.min(4,index)]
        : id==='tenagaebi'||id==='zarigani'?clamp(clock,0,6):Math.round(clamp(clock,0,6)*16)/16;
      const from=Math.floor(heading),to=Math.min(6,from+1),mix=heading-from;
      if(native[id]?.dense){
        const authored=heading*4,a=Math.floor(authored),b=Math.min(24,a+1);
        // The final side matches the mirrored cruising original exactly.
        // Otherwise the last authored side can jump when CSS resumes swimming.
        const cell=Math.round(authored),mirror=cell===24?0:mirroredTurns[id]?.[cell];
        return {cell:mirror??turnCells[id]?.[cell]??cell,heading,flip:mirror!==undefined,jaw:0,
          target:[.5+lipOffset*lerp(turn[from].xScale,turn[to].xScale,mix),
            .62+lerp(turn[from].yOffset,turn[to].yOffset,mix)],
          beat:0,from:a/4,to:b/4,mix:authored-a};
      }
      const mirror=from===6||(reverseObliques.has(id)&&from>=4)||(id==="magochi"&&from===4);
      return {cell:mirror?6-from:from,heading,flip:mirror,jaw:0,
        target:[.5+lipOffset*lerp(turn[from].xScale,turn[to].xScale,mix),
          .62+lerp(turn[from].yOffset,turn[to].yOffset,mix)],beat:0,from,to,mix};
    }
    // The registered stone bream atlas has vertically offset mouth
    // cells. A live jaw rotates under a stationary upper lip.
    if(cells===3 && !fighting && native[id]?.registeredTurn){
      const jaw=Math.min(2,index);
      return {cell:0,jaw,target:[.5+lipOffset,[.62,.626875,.63637][jaw]],beat:0};
    }
    // The upper lip stays on the hook as the lower jaw opens. Catch and tank
    // poses retain the coordinates of their full open-mouth illustrations.
    if(cells===3 && fighting)return {cell:0,jaw:Math.min(2,index),target:[.5+lipOffset,.62],beat:0};
    if(cells===3){const jaw=Math.min(2,index);return {cell:jaw&&id!=="zarigani"?(native[id]?.dense?25:7):0,flip:!!(jaw&&native[id]?.mouthFlip),jaw,target:[.5+lipOffset,.62+mouth[jaw].yOffset],beat:0};}
    return {cell:0,jaw:0,target:[.5+lipOffset,.62],beat:clock%8/8*Math.PI*2};
  }
  function hookPose(id,cells,frame){
    const p=pose(id,cells,frame);
    return {xScale:(p.target[0]-.5)/headOffset,yOffset:p.target[1]-.62};
  }
  function sourceHead(id,cell,flip=false){
    id=paletteSpecies(id);
    if(id==='ajiFight')id='aji';
    const point=(native[id]?.singleSkin?native[id].heads[0]:null)||native[id]?.heads[cell]||obliqueLips[id]?.[cell-1]||specialHeads[id]?.[cell]||heads[cell];
    // Barbels extend past the actual lip: never attach the hook to a whisker.
    return flip?[1-point[0],point[1]]:point;
  }
  function source(id,cell){const d=sprites[id];return native[id]?.boxes[native[id]?.singleSkin?0:cell]||groups[d.group].boxes[d.index*8+cell];}
  // Paint in the coordinate system of the original pose. These passes run
  // once per cached cell, so the pattern follows the body through every turn.
  function fade(value){
    const t=clamp(value,0,1);
    return t*t*(3-2*t);
  }

  // The adult zebra shark is sandy above and pale underneath. Limit
  // the warm cast of the sunlit skin, preserving the pigment cells and
  // the independent cool pearl palette. Run once, before skin assembly.
  function sandAndSpots(data){
    for(let n=0;n<data.length;n+=4){
      if(!data[n+3])continue;
      const r=data[n],g=data[n+1],b=data[n+2];
      const ochre=fade((r-b-36)/60);
      if(ochre<=0)continue;
      const y=.28*r+.57*g+.15*b;
      const rim=fade((y-172)/56);
      data[n]=r+ochre*((y-r)*.61-4+3*rim);
      data[n+1]=g+ochre*((y-g)*.73-2+7*rim);
      data[n+2]=b+ochre*((y-b)*.57+4+9*rim);
    }
  }

  // Interrupt the bars on the tiger shark's flank. Their ends dissolve
  // into smaller spots, with clear water-coloured gaps between groups.
  const flecks=[
    [66,55,2,1.2],[84,52,1.5,2],[91,56,1.7,2.1],
    [103,57,2.2,2.6],[113,59,1,1.5],[121,55,2.3,2],[131,61,2.6,2.3],
    [139,53,1.7,1.9],[145,57,1.9,2.6],[152,63,1.8,2.1],
    [160,60,1.7,1.7],[170,57,2.7,3.1],[173,63,1.7,1.2],
    [185,53,2.3,2.4],[192,58,1.2,2.2],[204,53,2.1,2.6],
    [211,59,1.4,1.6],[219,54,1.4,1.2],[226,49,2.2,2.5],
    [235,49,1,1.5],[248,42,1.8,2]
  ];
  function brokenBars(data,w,h){
    if(w!==320||h!==100)return;
    for(let x=58;x<250;x++){
      const cut=52+Math.sin(x*.064-3.5)*3.3+Math.sin(x*.159+.75)*3
        +Math.sin(x*.0428)*3.8-(x-144)**2*.00053;
      for(let y=Math.max(24,Math.floor(cut)-5);y<67;y++){
        const n=4*(x+y*w);
        if(!data[n+3])continue;
        const mix=fade((y-cut+4)/6.5)*fade((65-y)/9);
        const grey=fade((131-data[n+1])/78);
        const lift=mix*grey*(22+10*Math.cos(.174*x));
        data[n]+=lift;data[n+1]+=lift;data[n+2]+=lift;
      }
    }
    for(const [x,y,a,b]of flecks){
      for(let v=-5;v<=5;v++)for(let u=-5;u<=5;u++){
        const n=4*((y+v)*w+x+u);
        if(!data[n+3])continue;
        const d=((u+.24*v)/a)**2+(v/b)**2;
        const t=fade(1.3-d*.82)*fade((data[n+1]-58)/70);
        data[n]-=36*t;data[n+1]-=36*t;data[n+2]-=33*t;
      }
    }
  }

  // Abdomen landmarks in the v227 sheet, from tail towards the chin.
  // The projecting pectoral hides part of the patch on the two steep views.
  // Values: rear, front, belly at the centre, slope, curvature, depth.
  const bitterlingBelly=[
    [155,294,219,.31,13,39], [99,188,230,.65,8,42],
    [72,111,222,1.24,4,28], null, [197,150,226,1.03,5,26],
    [242,163,222,.74,7,40], [281,144,202,.32,10,38],
    [123,245,196,.32,9,39]
  ];
  function shadeBitterling(data,w,h,id,cell){
    const mark=bitterlingBelly[cell];
    if(!mark)return;
    const [rear,front,base,slope,curve,depth]=mark;
    const gold=id==='tanagoGold';
    for(let x=Math.min(rear,front);x<=Math.max(rear,front);x++){
      const s=(x-rear)/(front-rear)*2-1;
      const belly=base+slope*s*Math.abs(front-rear)/2-curve*s*s;
      const band=depth*(1-s*s);
      for(let y=Math.max(0,Math.floor(belly-2*depth));y<Math.min(h,belly-2);y++){
        const i=4*(y*w+x),r=data[i],g=data[i+1],b=data[i+2];
        if(data[i+3]<130)continue;
        const up=belly-y;
        const ink=fade((band-up+12)/25)*fade((up-2)/7)*fade((1-Math.abs(s))*4.2);
        // Recover scale glints above the original upright black spot. Keep
        // the gold palette and the silver fish's lilac lateral stripe distinct.
        const tip=fade((up-depth*.46)/(depth*.57))*fade((.79-Math.abs(s))/.33)*fade((2-up/depth)*2.2)
          *fade(((gold?193:153)-Math.max(r,g))/95);
        const light=(r+2*g+b)/4;
        const facet=grain(Math.floor(x/3),Math.floor(y/3))-.5;
        const sheen=Math.max(0,light-147)*.44+facet*17;
        const glint=tip*facet*63;
        data[i]=lerp(r+tip*(gold?167:123)+glint,11+light*.16+sheen,ink);
        data[i+1]=lerp(g+tip*(gold?108:112)+glint,15+light*.16+sheen,ink);
        data[i+2]=lerp(b+tip*(gold?28:118)+glint,(gold?13:26)+light*.18+sheen,ink);
      }
    }
  }

  // Small, stable variations in adjacent scale highlights, independent of
  // the frame clock and of the game's random number generator.
  function grain(x,y){
    let n=Math.imul(x,374761393)+Math.imul(y,668265263);
    n=Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967296;
  }

  function shadeFilefish(data,w,h,cell){
    const reverse=cell>12&&cell<25;
    const profile=cell===25?1:Math.abs(cell-12)/12;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=4*(y*w+x),r=data[i],g=data[i+1],b=data[i+2];
      if(data[i+3]<180||r<52||g<35||r-g>70)continue;
      const u=reverse ? 1-x/w : x/w, v=y/h;
      // Keep the lips, eye, spine and fin rays clear. At the head-on pose
      // just a narrow strip of the mottled flank remains visible.
      const cx=.5+profile*.055,cy=.61-.06*(u-.5);
      const dx=(u-cx)/(.15+.205*profile),dy=(v-cy)/.317;
      const mask=fade((1-dx*dx-dy*dy)*3.5)*(.33+.67*profile)*fade((.75-u)*16);
      if(!mask)continue;
      const px=Math.floor(u*112),py=Math.floor(v*75);
      const fleck=grain(px,py),pore=grain(x,y);
      const glint=fade((fleck-.89)/.11)*fade((g-63)/65);
      const shade=(g-122)*.29+17-46*dy*dy-24*dy-15*dx*dx
        +(fleck-.5)*24+(pore-.5)*12;
      const cool=fade((dy+.04)/.86);
      data[i]+=mask*(shade-9*cool+glint*18);
      data[i+1]+=mask*(shade+6*cool+glint*30);
      data[i+2]+=mask*(shade+30*cool+glint*49);
    }
  }

  // Four stations from peduncle to gill cover for each painted side. The
  // lower edge passes above the paired fins. No flank is visible head-on.
  // Each station is [x, dorsal edge, ventral edge] in the cropped atlas.
  const troutFlanks=[
    [[45,68,122],[131,52,128],[224,40,142],[326,47,128]],
    [[37,95,154],[91,70,175],[152,51,172],[207,50,161]],
    [[42,104,171],[65,90,178],[86,74,194],[115,65,192]],
    null,
    [[204,106,173],[182,95,180],[161,77,191],[136,65,193]],
    [[313,96,151],[261,73,176],[205,53,169],[127,50,167]],
    [[353,74,123],[268,53,129],[189,42,144],[95,51,133]],
    [[43,76,119],[117,54,129],[210,43,142],[273,45,132]]
  ];

  // Store a single set of freckles in fish coordinates. Varying their
  // sizes and breaking up the rows keeps the markings legible at 1x.
  const troutSpots=[];
  for(let row=0;row<4;row++){
    for(let x=7+row*3;x<276;x+=11+Math.floor(grain(x,row)*12)){
      const y=7+row*11+grain(row,x)*11;
      troutSpots.push([x,y,1.35+grain(x+83,row)*3.1,false]);
    }
  }
  for(const [x,y,r] of [[17,49,2.2],[47,60,3],[65,45,2.6],[91,54,3.8],
    [114,64,2.5],[128,45,3.2],[155,53,3.6],[183,66,3.1],[199,46,3.5],
    [227,56,3.9],[248,43,2.5],[261,61,3.2]])troutSpots.push([x,y,r,true]);

  function shadeTrout(data,w,h,cell){
    const stations=troutFlanks[cell];
    // Subdue the original orange cast on the head and fins while keeping
    // the mouth line, pupil, outline and pale jaw intact.
    for(let i=0;i<data.length;i+=4){
      const r=data[i],g=data[i+1],b=data[i+2];
      if(!data[i+3]||r<48||r-b<30)continue;
      data[i]=r*.86+g*.09;
      data[i+1]=g*.93+9;
      data[i+2]=b*.74+g*.21+10;
    }
    if(!stations)return;
    const dir=Math.sign(stations[3][0]-stations[0][0]);
    // Show fewer marks on a steeply foreshortened flank. Avoid squeezing
    // the entire broadside pattern into a narrow strip next to the cheek.
    const extent=Math.abs(stations[3][0]-stations[0][0]);
    const width=Math.min(280,extent*1.28);
    const aspect=width/extent;
    for(let k=0;k<3;k++){
      const [x0,top0,low0]=stations[k],[x1,top1,low1]=stations[k+1];
      for(let x=x0;x!==x1;x+=dir){
        const t=(x-x0)/(x1-x0),u=(k+t)/3;
        const top=lerp(top0,top1,t),low=lerp(low0,low1,t);
        const px=280-(1-u)*width;
        const spots=troutSpots.filter(s=>Math.abs(px-s[0])<(s[2]+3)*aspect);
        for(let y=Math.ceil(top);y<Math.min(h,low);y++){
          const i=4*(y*w+x);
          if(data[i+3]<200)continue;
          const v=(y-top)/(low-top),py=90*v;
          const mask=fade(u*13)*fade((1-u)*14)*fade((v-.02)*7)*fade((.96-v)*5);
          if(!mask)continue;
          const grainY=py+.95*(grain(Math.floor(px/3),9)-.5);
          const row=Math.floor(grainY/3.6),sx=px+(row%2)*2.3;
          const gleam=grain(Math.floor(sx/4.6),row);
          const ripple=grainY%3.6+Math.abs(sx%4.6-2.3)*.48;
          const noise=grain(x,y)-.5;
          const shine=47*(gleam-.5)+noise*18+(ripple<1.6?16:ripple>3.6?-13:0);
          const gold=fade((v-.05)/.47),cream=fade((v-.61)/.32);
          const gloss=fade(1-Math.abs(v-.21)*11)*28+fade(1-Math.abs(v-.53)*27)*14;
          let r=77+133*gold+22*cream+gloss+shine;
          let g=68+93*gold+59*cream+gloss+shine;
          let b=37+43*gold+115*cream+gloss+shine;
          for(const [cx,cy,radius,red] of spots){
            const dx=(px-cx)/aspect,dy=py-cy+.22*dx;
            const distance=Math.sqrt(dx*dx+dy*dy*1.26)+noise*1.4;
            if(distance>radius+2.8)continue;
            const halo=fade((radius+2.8-distance)/2.5)*(red ? .79 : .49);
            const core=fade((radius+.65-distance)/1.4);
            r=lerp(lerp(r,250,halo),(red?168:34)+shine*.47,core);
            g=lerp(lerp(g,227,halo),(red?55:31)+shine*.4,core);
            b=lerp(lerp(b,181,halo),(red?31:23)+shine*.3,core);
          }
          data[i]=lerp(data[i],r,mask);
          data[i+1]=lerp(data[i+1],g,mask);
          data[i+2]=lerp(data[i+2],b,mask);
        }
      }
    }
  }

  const isolatedCells=new WeakMap();
  // Shade the original shell in its own cell, before rotation. Only the
  // pigment changes. Do not thicken antennae or move either attachment.
  // The dark red bumps on the crayfish and the light through the prawn's
  // segmented abdomen are already in the drawings. Follow their relief,
  // including the two raised claws when they cross in a head-on view.
  function shadeCarapace(data,id){
    const prawn=id==='tenagaebi';
    for(let k=0;k<data.length;k+=4){
      if(!data[k+3])continue;
      const r=data[k],g=data[k+1],b=data[k+2];
      const y=(r*3+g*6+b)*.1;
      if(y<14)continue;
      if(prawn){
        const olive=fade((r-b+4)/47);
        const warm=fade((r-g-6)/34);
        const shine=fade((y-158)/85);
        // Keep a slightly amber core in the arms and a grey-green shell.
        const transmission=olive*(1-.72*warm)*(1-shine);
        data[k]=r*(1-.16*transmission)-5+16*shine;
        data[k+1]=g*(1+.036*transmission)-7+18*shine;
        data[k+2]=b+24*transmission+6+10*shine;
      }else{
        // Cool wine shadows and scarlet tips on a darker red shell.
        const crest=fade((y-88)/95);
        const red=fade((r-g-27)/75),warm=fade((g-b)/40);
        const fleck=red*fade((g-40)/41);
        data[k]=r*(.94+.17*red)+16*crest+13*fleck;
        data[k+1]=g*(.82-.13*red)+27*crest+6*fleck;
        data[k+2]=b*.92+7+warm*9+28*crest;
      }
    }
  }
  function isolatedCell(ctx,image,id,cell){
    let cache=isolatedCells.get(image);
    if(!cache){cache=new Map();isolatedCells.set(image,cache);}
    const key=id+':'+cell;
    if(cache.has(key))return cache.get(key);
    const box=source(id,cell),original={image,box};
    try{
      // Atlas rows sometimes overlap by a few pixels. Keep the connected
      // fish silhouette, so a neighbouring fin cannot appear beside it.
      const tile=ctx.canvas.ownerDocument?.createElement('canvas')||new ctx.canvas.constructor(box[2],box[3]);
      tile.width=box[2];tile.height=box[3];
      const painter=tile.getContext('2d');painter.drawImage(image,...box,0,0,tile.width,tile.height);
      const pixels=painter.getImageData(0,0,tile.width,tile.height),data=pixels.data;
      const width=tile.width,height=tile.height,labels=new Int32Array(width*height),queue=new Int32Array(labels.length);
      let label=0,largest=0,best=0;
      for(let start=0;start<labels.length;start++){
        if(labels[start]||data[start*4+3]<48)continue;
        let count=1,read=0;queue[0]=start;labels[start]=++label;
        while(read<count){
          const n=queue[read++],x=n%width,y=Math.floor(n/width);
          for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
            if(x+dx<0||x+dx>=width||y+dy<0||y+dy>=height)continue;
            const next=n+dy*width+dx;
            if(!labels[next]&&data[next*4+3]>=48){labels[next]=label;queue[count++]=next;}
          }
        }
        if(count>best){best=count;largest=label;}
      }
      if(best<100){cache.set(key,original);return original;}
      for(let n=0;n<labels.length;n++){
        // Ignore barely visible colored alpha fringes around generated
        // dense atlases. The source PNG remains untouched.
        if(native[id]?.dense&&data[n*4+3]<48){data[n*4+3]=0;continue;}
        if(labels[n]===largest||!data[n*4+3])continue;
        let keep=false;
        // Preserve soft outline pixels touching the fish, including barbels.
        if(!labels[n]){
          const x=n%width,y=Math.floor(n/width);
          for(let dy=-1;dy<=1&&!keep;dy++)for(let dx=-1;dx<=1;dx++)
            if(x+dx>=0&&x+dx<width&&y+dy>=0&&y+dy<height&&labels[n+dy*width+dx]===largest){keep=true;break;}
        }
        if(!keep)data[n*4+3]=0;
      }
      if(id==='tanago'||id==='tanagoGold')shadeBitterling(data,width,height,id,cell);
      if(id==='kawahagi')shadeFilefish(data,width,height,cell);
      if(id==='browntrout')shadeTrout(data,width,height,cell);
      if(id==='tenagaebi'||id==='zarigani')shadeCarapace(data,id);
      painter.putImageData(pixels,0,0);
      const result={image:tile,box:[0,0,width,height]};cache.set(key,result);return result;
    }catch{cache.set(key,original);return original;}
  }
  const scales={};
  function scaleFor(id){
    id=paletteSpecies(id);
    // The thresher portraits are direct crops of the 448 x 224 projections.
    if(id==='onagazame')return 1;
    if(scales[id])return scales[id];
    let scale=Infinity;
    const count=native[id]?.dense?25:7,step=native[id]?.dense ? .25 : 1;
    for(const p of [...Array.from({length:count},(_,i)=>pose(id,7,i*step)),pose(id,3,2)]){
      const raw=source(id,p.cell),box=[raw[0],raw[1],raw[2]*projection(id,p.cell)*cellScale(id,p.cell),raw[3]*cellScale(id,p.cell)],head=sourceHead(id,p.cell,p.flip),tx=p.target[0]*448,ty=p.target[1]*224;
      for(const [room,extent]of [[tx-22,head[0]*box[2]],[448-tx-22,(1-head[0])*box[2]],[ty-8,head[1]*box[3]],[224-ty-8,(1-head[1])*box[3]]])
        if(extent>0)scale=Math.min(scale,room/extent);
    }
    scales[id]=scale;return scale;
  }
  const meshes=new WeakMap(),rasterCache=new Map(),imageKeys=new WeakMap(),outputs=new WeakMap();let nextImageKey=0;
  const counters={builds:0,hits:0,reuses:0,outputs:0,paints:0};
  const RASTER_LIMIT=48;
  function rasterKey(image,id,pose){
    if(!imageKeys.has(image))imageKeys.set(image,++nextImageKey);
    return imageKeys.get(image)+':'+id+':'+pose;
  }
  function reserveRaster(ctx,key){
    let raster;
    if(rasterCache.size>=RASTER_LIMIT){
      const oldest=rasterCache.keys().next().value;raster=rasterCache.get(oldest);rasterCache.delete(oldest);
      raster.data.data.fill(0);counters.reuses++;
    }else{
      const data=ctx.createImageData(448,224);
      raster={data,words:new Uint32Array(data.data.buffer,data.data.byteOffset,448*224),top:new Int16Array(448),bottom:new Int16Array(448)};
    }
    delete raster.upperLip;
    counters.builds++;rasterCache.set(key,raster);return raster;
  }
  function cachedRaster(key){
    const raster=rasterCache.get(key);
    if(raster){counters.hits++;rasterCache.delete(key);rasterCache.set(key,raster);}
    return raster;
  }
  function finishRaster(raster){
    raster.left=448;raster.right=0;
    for(let x=0;x<448;x++){
      let top=224,bottom=-1;
      for(let y=0;y<224;y++)if(raster.data.data[(y*448+x)*4+3]){top=Math.min(top,y);bottom=y;}
      raster.top[x]=top;raster.bottom[x]=bottom;
      if(bottom>=top){raster.left=Math.min(raster.left,x);raster.right=Math.max(raster.right,x);}
    }
    return raster;
  }
  function metrics(){return {...counters,cachedRasters:rasterCache.size,rasterLimit:RASTER_LIMIT};}

  function paintedMouth(pixels, width, height, hint) {
    const hx = hint[0] * width, hy = hint[1] * height;
    const px = clamp(Math.floor(hx), 0, width - 1), py = clamp(Math.floor(hy), 0, height - 1);
    if (pixels[(py * width + px) * 4 + 3] >= 180) return hint;
    // Some older sheets measured the tip of the crop, including transparent
    // padding. Find the closest solid lip texel in this isolated original.
    // A cross of neighboring pixels seats the hook inside the lip.
    let closest = Infinity, point = hint;
    for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
      const distance = (x + .5 - hx) ** 2 + (y + .5 - hy) ** 2;
      if (distance >= closest) continue;
      const i = (y * width + x) * 4 + 3;
      if (Math.min(pixels[i], pixels[i - 4], pixels[i + 4], pixels[i - width * 4], pixels[i + width * 4]) < 150) continue;
      point = [(x + .5) / width, (y + .5) / height];
      closest = distance;
    }
    return point;
  }

  // Follow the dorsal and ventral edges around the U in each cutlassfish
  // painting. Stations are [distance from tail, dorsal x/y, belly x/y,
  // projected top/bottom]. Sample the original silver markings only once,
  // preserving the point of the tail and the unmodified head at the far end.
  const ribbonRails=[
    [[0,168,112,168,111,32,34],[35,134,107,134,100,30,34],[100,68,100,68,93,29,35],
     [139,31,92,31,80,27,38],[155,9,83,21,72,24,41],[166,0,72,17,68,22,43],
     [178,0,53,22,66,20,45],[192,8,43,27,62,17,48],[207,21,32,34,58,14,50],
     [223,39,19,47,55,10,52],[250,71,9,71,52,6,53],[280,101,5,101,53,5,53]],
    [[0,151,130,151,127,24,26],[57,94,118,94,113,24,29],[107,44,109,44,100,24,33],
     [132,16,100,20,88,24,39],[145,1,90,17,81,24,43],[157,0,70,20,78,24,49],
     [174,12,48,29,73,23,55],[193,32,33,44,68,22,60],[215,62,22,62,67,21,65],[254,101,15,101,72,15,72]],
    [[0,65,126,65,122,11,14],[31,36,117,36,111,13,19],[52,13,105,15,96,15,27],
     [65,1,94,15,88,17,33],[78,0,72,18,85,19,44],[90,11,53,25,85,21,58],
     [106,31,40,36,83,24,72],[136,61,29,61,85,29,85]]
  ];
  function unfoldRibbon(tile,cell){
    const rail=ribbonRails[cell],last=rail[rail.length-1],offset=last[0]-last[1];
    const w=tile.width,h=tile.height,out=w+offset;
    const src=tile.getContext('2d').getImageData(0,0,w,h);
    const pixels=new Uint32Array(src.data.buffer,src.data.byteOffset,w*h);
    tile.width=out;
    const g=tile.getContext('2d'),data=g.createImageData(out,h);
    const dest=new Uint32Array(data.data.buffer,data.data.byteOffset,out*h);
    for(let y=0;y<h;y++){
      const end=cell===2 || y<h*.72 ? w : last[1];
      dest.set(pixels.subarray(y*w+last[1],y*w+end),y*out+last[0]);
    }
    for(let i=1;i<rail.length;i++){
      const a=rail[i-1],b=rail[i];
      for(let x=a[0];x<b[0];x++){
        const t=(x-a[0])/(b[0]-a[0]),at=j=>lerp(a[j],b[j],t);
        const top=Math.round(at(5)),bottom=Math.round(at(6));
        for(let y=top;y<bottom;y++){
          const v=(y+.5-top)/(bottom-top);
          const sx=Math.floor(lerp(at(1),at(3),v)),sy=Math.floor(lerp(at(2),at(4),v));
          dest[y*out+x]=pixels[sy*w+sx];
        }
      }
    }
    g.putImageData(data,0,0);
    const lip=sourceHead('tachiuo',cell);
    return [(lip[0]*w+offset)/out,lip[1]];
  }

  // Vertical offsets at 5% intervals from the lip to the end of the tail.
  // The two catfish sheets have different arches. Lower the middle, then
  // raise the peduncle before applying the live, horizontal swimming beat.
  const restSpines={
    namazu:[0,0,0,0,0,0,1,3,4,5,7,9,10,10,9,6,2,-3,-7,-10,-12],
    namazuAlbino:[0,0,0,0,0,0,2,4,6,9,11,13,15,15,13,10,6,1,-3,-6,-8],
    torafuzame:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,5,19,39,62],
    utsubo:[0,0,0,0,0,1,2,3,5,9,16,23,31,38,44,49,54,60,67,78,100]
  };
  function levelSpine(raster,id,p){
    const spine=restSpines[id];
    if(!spine)return;
    const yaw=p.heading||0,angle=Math.min(yaw,6-yaw);
    if(id==='utsubo' && angle>1.85){
      // In the frontal source the last third of the body is already flexed
      // to one side. Bring the tail behind the skull as the jaw faces us.
      const u=(angle-1.85)/1.15;
      for(let y=2;y<98;y++){
        const shift=Math.round(30*u*u*(3-2*u)*((98-y)/96)**1.8);
        const at=y*448;
        if(shift){
          raster.words.copyWithin(at+shift,at,at+448-shift);
          raster.words.fill(0,at,at+shift);
        }
      }
    }
    const catfish=id==='namazu'||id==='namazuAlbino';
    // The separate open-mouth catfish pose already has a straight back.
    const limit=catfish ? 1.65 : 2.4;
    if(angle>=limit || (catfish && p.cell===7))return;
    const u=clamp((angle-.08)/(limit-.08),0,1),amount=1-u*u*(3-2*u);
    const dir=yaw>3?1:-1,head=p.target[0]*448;
    let tail=dir>0?447:0;
    while(tail>=0&&tail<448){
      let found=false;
      for(let y=2;y<222;y++)if(raster.words[y*448+tail]>>>24>100){found=true;break;}
      if(found)break;
      tail-=dir;
    }
    const width=Math.abs(head-tail-.5);
    for(let x=tail;dir*(x+.5-head)>0;x-=dir){
      const pos=clamp(dir*(x+.5-head)/width*20,0,20),i=Math.min(19,Math.floor(pos));
      const shift=Math.round(amount*lerp(spine[i],spine[i+1],pos-i));
      if(!shift)continue;
      // Read in the opposite direction for upward offsets to avoid
      // overwriting the next source row in this same column.
      if(shift<0){
        for(let y=0;y<224;y++)raster.words[y*448+x]=y-shift<224?raster.words[(y-shift)*448+x]:0;
      }else{
        for(let y=221;y>=0;y--)raster.words[y*448+x]=y>=shift?raster.words[(y-shift)*448+x]:0;
      }
    }
  }

  function cellMesh(ctx,image,id,cell,flip=false){
    const isolated=isolatedCell(ctx,image,id,cell);
    let cache=meshes.get(image);if(!cache){cache=new Map();meshes.set(image,cache);}
    const key=id+':'+cell+':'+flip;if(cache.has(key))return cache.get(key);
    const box=isolated.box,tile=ctx.canvas.ownerDocument?.createElement('canvas')||new ctx.canvas.constructor(box[2],box[3]);
    tile.width=box[2];tile.height=box[3];const painter=tile.getContext('2d');
    if(flip){painter.translate(tile.width,0);painter.scale(-1,1);}
    painter.drawImage(isolated.image,...box,0,0,tile.width,tile.height);
    const ribbon=id==='tachiuo' && cell<3 && !flip ? unfoldRibbon(tile,cell) : null;
    const data=painter.getImageData(0,0,tile.width,tile.height).data,top=[],bottom=[];
    // The head-on catfish has a tail curling to its left. Let the head
    // hide that curl at the crossing so the back cannot jump to the
    // opposite side of the dorsal fin on the next 1/16 step.
    if(id==='namazu' && cell===3){
      const words=new Uint32Array(data.buffer,data.byteOffset,tile.width*tile.height);
      for(let y=0;y<84;y++)for(let x=0;x<84;x++){
        const i=y*tile.width+x,opposite=words[y*tile.width+tile.width-1-x];
        words[i]=opposite;
      }
    }
    for(let x=0;x<tile.width;x++){
      let a=tile.height,b=-1;for(let y=0;y<tile.height;y++)if(data[(y*tile.width+x)*4+3]>32){a=Math.min(a,y);b=y;}
      top[x]=a;bottom[x]=b+1;
    }
    const result={image:tile,top,bottom,pixels:data,words:new Uint32Array(data.buffer,data.byteOffset,tile.width*tile.height),head:paintedMouth(data,tile.width,tile.height,ribbon||sourceHead(id,cell,flip)),
      width:tile.width*scaleFor(id)*projection(id,cell)*cellScale(id,cell),height:tile.height*scaleFor(id)*cellScale(id,cell)};
    cache.set(key,result);return result;
  }
  // The lip is the origin of each horizontal cross section. Looking at the
  // same curved surface from the two neighboring camera angles then places
  // both original mouths at precisely the displayed hook position.
  function turnSections(mesh) {
    if (mesh.sections) return mesh.sections;
    const width = mesh.image.width, height = mesh.image.height;
    const scale = mesh.width / width, left = [], right = [];
    let area = 0;
    for (let y = 0; y < height; y++) {
      let first = width, last = -1;
      for (let x = 0; x < width; x++) {
        if ((mesh.words[y * width + x] >>> 24) <= 70) continue;
        first = Math.min(first, x);
        last = x;
        area++;
      }
      left[y] = last < first ? width / 2 : first;
      right[y] = last < first ? width / 2 : last + 1;
    }

    // A whisker or a single row of dorsal spines cannot define the curvature
    // of the entire body. Enclose nearby visible rows before smoothing.
    const envelope = [], band = Math.max(2, Math.round(height * .06));
    for (let y = 0; y < height; y++) {
      let l = left[y], r = right[y];
      for (let j = Math.max(0, y - band); j <= Math.min(height - 1, y + band); j++) {
        l = Math.min(l, left[j]);
        r = Math.max(r, right[j]);
      }
      envelope.push([l, r]);
    }
    const center = [], radius = [], blur = Math.max(2, Math.round(height * .08));
    for (let y = 0; y < height; y++) {
      let l = 0, r = 0, sum = 0;
      for (let j = Math.max(0, y - blur); j <= Math.min(height - 1, y + blur); j++) {
        const weight = 1 - Math.abs(j - y) / (blur + 1);
        l += weight * envelope[j][0];
        r += weight * envelope[j][1];
        sum += weight;
      }
      center.push(((l + r) / (2 * sum) - width * mesh.head[0]) * scale);
      radius.push((r - l) / (2 * sum) * scale + Math.max(4, mesh.width * .035));
    }
    const lipRow = Math.min(height - 1, Math.floor(height * mesh.head[1]));
    mesh.sections = {
      center, radius, angle: Math.acos(clamp(-center[lipRow] / radius[lipRow], -1, 1)),
      area: area * mesh.width * mesh.height / (width * height),
      left: (Math.min(...left) / width - mesh.head[0]) * mesh.width,
      right: (Math.max(...right) / width - mesh.head[0]) * mesh.width
    };
    return mesh.sections;
  }

  // Work space is shared only during synchronous construction of a raster.
  // Swimming and repeated headings use the existing finished-raster cache.
  let turnWork;
  function turnBuffers() {
    if (!turnWork) {
      const count = 448 * 224;
      turnWork = {
        first: new Uint32Array(count), second: new Uint32Array(count),
        firstDistance: new Int16Array(count), secondDistance: new Int16Array(count),
        field: new Int16Array(count), histogram: new Uint32Array(4097),
        left: [], right: [], rows: [], parents: [], sizes: []
      };
    }
    turnWork.first.fill(0);
    turnWork.second.fill(0);
    return turnWork;
  }

  function projectViews(a, b, p, bendAmount, buffers) {
    const first = turnSections(a), second = turnSections(b), t = p.mix;
    const tx = p.target[0] * 448, ty = p.target[1] * 224;
    const delta = second.angle - first.angle, cos = Math.cos(delta), sin = Math.sin(delta);
    const above = lerp(a.height * a.head[1], b.height * b.head[1], t);
    const below = lerp(a.height * (1 - a.head[1]), b.height * (1 - b.head[1]), t);
    const top = Math.max(2, Math.ceil(ty - above)), bottom = Math.min(222, Math.ceil(ty + below));
    const side = Math.cos(p.heading / 6 * Math.PI), width = t < .5 ? a.width : b.width;
    const bend = bendAmount * Math.min(22, width * .08);
    let left = 446, right = 2;
    for (let y = top; y < bottom; y++) {
      const dy = y + .5 - ty, v = dy / (dy < 0 ? above : below);
      const row = m => clamp(Math.floor((m.head[1] + v * (v < 0 ? m.head[1] : 1 - m.head[1])) * m.image.height), 0, m.image.height - 1);
      const ay = row(a), by = row(b), ac = first.center[ay], bc = second.center[by];
      const ar = first.radius[ay], br = second.radius[by];
      const center = tx + lerp(ac, bc, t);
      const horizontal = (1 - t) * ar + t * br * cos, depth = t * br * sin;
      const radius = Math.max(1, Math.hypot(horizontal, depth));
      const aCos = horizontal / radius, aSin = depth / radius;
      const bCos = aCos * cos + aSin * sin, bSin = aSin * cos - aCos * sin;
      const l = Math.max(2, Math.ceil(center - radius - Math.abs(bend)));
      const r = Math.min(446, Math.ceil(center + radius + Math.abs(bend)));
      left = Math.min(left, l);
      right = Math.max(right, r);
      for (let x = l; x < r; x++) {
        let u = (x + .5 - center) / radius;
        if (bend) {
          const rear = clamp((tx - x - .5) * side / Math.max(1, width * .75), 0, 1);
          u -= bend * rear * rear / radius;
        }
        if (Math.abs(u) > 1) continue;
        const facing = Math.sqrt(1 - u * u), index = y * 448 + x;
        const ax = Math.floor(((ac + ar * (u * aCos + facing * aSin)) / a.width + a.head[0]) * a.image.width);
        const bx = Math.floor(((bc + br * (u * bCos + facing * bSin)) / b.width + b.head[0]) * b.image.width);
        if (facing * aCos >= u * aSin && ax >= 0 && ax < a.image.width) buffers.first[index] = a.words[ay * a.image.width + ax];
        if (facing * bCos >= u * bSin && bx >= 0 && bx < b.image.width) buffers.second[index] = b.words[by * b.image.width + bx];
      }
    }
    return {left, right, top, bottom};
  }

  function contourDistances(words, distance, box) {
    // Two Manhattan-distance sweeps give the number of pixels to the nearest
    // edge on either side of a silhouette, including gaps between tail rays.
    for (let y = box.top; y < box.bottom; y++) for (let x = box.left; x < box.right; x++) {
      const i = y * 448 + x, inside = (words[i] >>> 24) > 80;
      const left = x === box.left || ((words[i - 1] >>> 24) > 80) !== inside ? 0 : distance[i - 1];
      const top = y === box.top || ((words[i - 448] >>> 24) > 80) !== inside ? 0 : distance[i - 448];
      distance[i] = Math.min(left, top) + 1;
    }
    for (let y = box.bottom - 1; y >= box.top; y--) for (let x = box.right - 1; x >= box.left; x--) {
      const i = y * 448 + x, inside = (words[i] >>> 24) > 80;
      const right = x === box.right - 1 || ((words[i + 1] >>> 24) > 80) !== inside ? 0 : distance[i + 1];
      const bottom = y === box.bottom - 1 || ((words[i + 448] >>> 24) > 80) !== inside ? 0 : distance[i + 448];
      distance[i] = Math.min(distance[i], Math.min(right, bottom) + 1);
    }
  }

  const colorBin = word => (word & 248) | (((word >>> 8) & 248) << 5) | (((word >>> 16) & 248) << 10);
  function edgePalette(mesh) {
    if (mesh.matchColor) return mesh.matchColor;
    // The hidden far edge is supplied by the other camera. Match those
    // texels to the selected drawing's palette so its lighting stays intact.
    const colors = new Map();
    for (const word of mesh.words) {
      if ((word >>> 24) < 128) continue;
      const key = colorBin(word);
      if (!colors.has(key)) colors.set(key, word);
    }
    const nativeColors = Array.from(colors.values());
    mesh.matchColor = word => {
      const key = colorBin(word), cached = colors.get(key);
      if (cached !== undefined) return cached;
      const r = word & 255, g = (word >>> 8) & 255, b = (word >>> 16) & 255;
      let best = Infinity, choice = word;
      for (const color of nativeColors) {
        const dr = r - (color & 255), dg = g - ((color >>> 8) & 255), db = b - ((color >>> 16) & 255);
        const distance = dr * dr + 2 * dg * dg + db * db;
        if (distance < best) { best = distance; choice = color; }
      }
      colors.set(key, choice);
      return choice;
    };
    return mesh.matchColor;
  }

  function coverageField(buffers, box, t, wanted, detailed) {
    const {first, second, firstDistance, secondDistance, field, histogram} = buffers;
    contourDistances(first, firstDistance, box);
    contourDistances(second, secondDistance, box);
    histogram.fill(0);
    let support = 0;
    for (let y = box.top; y < box.bottom; y++) for (let x = box.left; x < box.right; x++) {
      const i = y * 448 + x, av = (first[i] >>> 24) > 80, bv = (second[i] >>> 24) > 80;
      if (!av && !bv) { field[i] = -32768; continue; }
      const signed = lerp(av ? firstDistance[i] : -firstDistance[i], bv ? secondDistance[i] : -secondDistance[i], t);
      const value = Math.max(-2048, Math.min(2048, Math.round(16 * signed)));
      field[i] = value;
      if (detailed) { histogram[value + 2048]++; support++; }
    }
    // Sparse, independently painted obliques can hide an entire tail stock.
    // Interpolate their area as well as the contour to keep that stock joined.
    // Dense sets already describe the small changes between neighbouring views.
    if (!detailed) return 1;
    const target = Math.min(support, Math.round(wanted));
    let index = histogram.length - 1, area = 0;
    while (index > 0 && area + histogram[index] < target) area += histogram[index--];
    return Math.min(index - 2048, 5);
  }

  function removeIsolatedTips(words, box, buffers, limit) {
    const {left, right, rows, parents, sizes} = buffers;
    let previous = 0, runs = 0;
    function root(i) {
      while (parents[i] !== i) { parents[i] = parents[parents[i]]; i = parents[i]; }
      return i;
    }
    // Connected horizontal runs cost much less than visiting all eight
    // neighbors of every scale. Leave the original key drawings untouched.
    for (let y = box.top; y < box.bottom; y++) {
      const rowStart = runs;
      let above = previous, x = box.left;
      while (x < box.right) {
        if (!words[y * 448 + x]) { x++; continue; }
        const start = x++;
        while (x < box.right && words[y * 448 + x]) x++;
        const end = x - 1, run = runs++;
        left[run] = start; right[run] = end; rows[run] = y;
        parents[run] = run; sizes[run] = x - start;
        while (above < rowStart && right[above] < start - 1) above++;
        for (let j = above; j < rowStart && left[j] <= end + 1; j++) {
          const a = root(run), b = root(j);
          if (a !== b) { parents[b] = a; sizes[a] += sizes[b]; }
        }
      }
      previous = rowStart;
    }
    for (let i = 0; i < runs; i++) {
      if (sizes[root(i)] > limit) continue;
      words.fill(0, rows[i] * 448 + left[i], rows[i] * 448 + right[i] + 1);
    }
  }

  function projectTurn(raster, a, b, p, bendAmount, dense) {
    const t = p.mix, tx = p.target[0] * 448, work = turnBuffers();
    const box = projectViews(a, b, p, bendAmount, work);
    const area = lerp(a.sections.area, b.sections.area, t);
    const threshold = coverageField(work, box, t, area, !dense);
    const near = t < .5 ? work.first : work.second, far = t < .5 ? work.second : work.first;
    const color = edgePalette(t < .5 ? a : b);
    const out = raster.words;
    for (let y = box.top; y < box.bottom; y++) for (let x = box.left; x < box.right; x++) {
      const i = y * 448 + x;
      if (work.field[i] >= threshold) out[i] = (near[i] >>> 24) > 80 ? near[i] : color(far[i]);
    }
    if (!dense && t) removeIsolatedTips(out, box, work, Math.max(6, area * .009));
    let first = box.right, last = box.left;
    for (let y = box.top; y < box.bottom; y++) for (let x = box.left; x < box.right; x++) {
      if (out[y * 448 + x]) { first = Math.min(first, x); last = Math.max(last, x); }
    }
    if (last < first) return;
    // Keep the two distances from the lip to the tail and nose continuous,
    // concentrating the final registration at the outermost part of the fish.
    const left = clamp(Math.round(tx + lerp(a.sections.left, b.sections.left, t)), 2, 445);
    const right = clamp(Math.round(tx + lerp(a.sections.right, b.sections.right, t)) - 1, 2, 445);
    const input = work.first;
    input.set(out);
    out.fill(0);
    for (let x = left; x <= right; x++) {
      const dx = x - tx, span = Math.max(.1, dx < 0 ? tx - left : right - tx);
      const weight = Math.pow(Math.min(1, Math.abs(dx) / span), 1.4);
      const sx = clamp(Math.round(x + (dx < 0 ? first - left : last - right) * weight), first, last);
      for (let y = box.top; y < box.bottom; y++) out[y * 448 + x] = input[y * 448 + sx];
    }
  }

  // Each cell is a complete mouth-registered painting on the same 448×224
  // stage. Mirror the exact same yaw series for the return through face-on.
  function registeredRaster(ctx, sheet, id, p) {
    const step = Math.round((p.heading || 0) * 16);
    const cell = p.jaw ? 48 + p.jaw : Math.min(step, 96 - step);
    const mirrored = step > 48;
    const key = rasterKey(sheet, id, 'registered:' + cell + ':' + mirrored);
    const existing = cachedRaster(key);
    if (existing) return existing;
    const raster = reserveRaster(ctx, key);
    ctx.save();
    if (mirrored) { ctx.translate(448, 0); ctx.scale(-1, 1); }
    ctx.drawImage(sheet, cell % 7 * 448, Math.floor(cell / 7) * 224, 448, 224, 0, 0, 448, 224);
    ctx.restore();
    const pixels = ctx.getImageData(0, 0, 448, 224);
    raster.data.data.set(pixels.data);
    return finishRaster(raster);
  }
  // Dense, lip-aligned strips can live below the eight full-resolution keys.
  // Their poses are pre-drawn from the moving anatomy, so an occluded fin
  // never cross-fades through the belly. The muscle wave still runs live.
  function yawRaster(ctx,sheet,id,p,strip){
    const step=Math.round(p.heading*16), cell=Math.min(step,96-step)-1;
    const key=rasterKey(sheet,id,'yaw:'+step), cached=cachedRaster(key);
    if(cached)return cached;
    const raster=reserveRaster(ctx,key);
    const {top,cols,w,h,x,y}=strip;
    ctx.save();
    if(step>48){ctx.translate(448,0);ctx.scale(-1,1);}
    ctx.drawImage(sheet,cell%cols*w,top+Math.floor(cell/cols)*h,w,h,x,y,w,h);
    ctx.restore();
    raster.data.data.set(ctx.getImageData(0,0,448,224).data);
    return finishRaster(raster);
  }
  function fightMass(mesh) {
    if (mesh.mass) return mesh.mass;
    const {width, height} = mesh.image;
    let area = 0, xSum = 0, ySum = 0;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if ((mesh.words[y * width + x] >>> 24) < 80) continue;
      area++;
      xSum += x + .5;
      ySum += y + .5;
    }
    mesh.mass = {
      x: (xSum / Math.max(1, area) / width - mesh.head[0]) * mesh.width,
      y: (ySum / Math.max(1, area) / height - mesh.head[1]) * mesh.height,
      area: area * mesh.width * mesh.height / (width * height)
    };
    return mesh.mass;
  }

  // Register the whole torso towards the next pose, leaving the jaw and cheek
  // in one rigid patch. A separate width for every row used to elongate a
  // pupil or gill slit when an oblique was much narrower than its neighbour.
  function projectFightView(words, a, b, p, bend, first) {
    const m = first ? a : b, t = p.mix;
    const ma = fightMass(a), mb = fightMass(b), own = first ? ma : mb;
    const width = lerp(a.width, b.width, t), height = lerp(a.height, b.height, t);
    const scaleX = clamp(width / m.width, .68, 1.46);
    const scaleY = clamp(height / m.height, .82, 1.2);
    const offsetX = lerp(ma.x, mb.x, t) - own.x * scaleX;
    const offsetY = lerp(ma.y, mb.y, t) - own.y * scaleY;
    const face = clamp(Math.min(a.height, b.height) * .16, 4, 21);
    const falloff = Math.max(12, face * 1.1 + Math.hypot(offsetX, offsetY));
    const side = Math.cos(p.heading * Math.PI / 6);
    const brace = bend * Math.min(16, width * .055);
    const tx = p.target[0] * 448, ty = p.target[1] * 224;
    const imageWidth = m.image.width, imageHeight = m.image.height;
    const xScale = imageWidth / m.width, yScale = imageHeight / m.height;
    const hx = m.head[0] * imageWidth, hy = m.head[1] * imageHeight;
    const halfX = Math.abs(offsetX) + Math.abs(brace) + 3;
    const halfY = Math.abs(offsetY) + 3;
    const left = Math.max(2, Math.floor(tx - m.head[0] * m.width * Math.max(1, scaleX) - halfX));
    const right = Math.min(446, Math.ceil(tx + (1-m.head[0]) * m.width * Math.max(1,scaleX) + halfX));
    const top = Math.max(2, Math.floor(ty - m.head[1] * m.height * Math.max(1, scaleY) - halfY));
    const bottom = Math.min(222, Math.ceil(ty + (1-m.head[1]) * m.height * Math.max(1,scaleY) + halfY));
    for (let y = top; y < bottom; y++) {
      const dy = y + .5 - ty;
      for (let x = left; x < right; x++) {
        const dx = x + .5 - tx;
        const behind = clamp(-dx * side / Math.max(1, width * .72), 0, 1);
        const distance = Math.max(0, Math.sqrt(dx * dx + dy * dy) - face);
        const flex = distance * distance / (distance * distance + falloff * falloff);
        const sx = Math.floor(hx + (dx - offsetX * flex - brace * behind * behind) * xScale / lerp(1, scaleX, flex));
        const sy = Math.floor(hy + (dy - offsetY * flex) * yScale / lerp(1, scaleY, flex));
        if (sx >= 0 && sx < imageWidth && sy >= 0 && sy < imageHeight)
          words[y * 448 + x] = m.words[sy * imageWidth + sx];
      }
    }
    return {left, right, top, bottom};
  }

  const correspondenceByFish = new Map();
  const flowGridWidth = 29, flowGridHeight = 15, flowSpacing = 16;
  const pairBytes = flowGridWidth * flowGridHeight * 4;
  function unpackFlow(encoded, packing) {
    const bytes=atob(encoded);
    if (packing!=='mask8')
      return Int8Array.from(bytes,c=>c.charCodeAt(0));
    const count=bytes.charCodeAt(0)|(bytes.charCodeAt(1)<<8);
    const field=new Int8Array(count*4);
    let offset=2;
    for(let first=0;first<count;first+=8){
      const mask=bytes.charCodeAt(offset++);
      for(let bit=0;bit<8 && first+bit<count;bit++) {
        if (!(mask & (1<<bit))) continue;
        const node=(first+bit)*4;
        for(let channel=0;channel<4;channel++)
          field[node+channel]=bytes.charCodeAt(offset++);
      }
    }
    return field;
  }
  // Mid-view displacement fields for these newly painted atlases use the same
  // mask8 packing as the existing table. The orange shark shares the grey geometry.
  const coastalTurnFields={
    "torafuzame":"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",
    "nishiondenzame":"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",
    "tobiuo":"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",
    "tachiuo":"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",
    "biwakoounamazu":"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",
    "kanehira":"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",
    "hasu":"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",
    "biwamasu":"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",
    "minokasago":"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",
    "matsukasauo":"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",
    "akame":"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",
    "harisenbon":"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",
    "oomejirozame":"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"
  };
  function pairFlow(id, pair) {
    const coastal = coastalTurnFields[anatomyId(id)];
    const encoded = coastal || Correspondence?.fields[id];
    if (!encoded) return null;
    let data = correspondenceByFish.get(id);
    if (!data) {
      data = unpackFlow(encoded,coastal?'mask8':Correspondence.packing);
      correspondenceByFish.set(id, data);
    }
    const start = pair * pairBytes;
    return start + pairBytes <= data.length ? data.subarray(start, start + pairBytes) : null;
  }

  function flowAt(field, x, y, component) {
    if (!field) return 0;
    const gx = clamp(x / flowSpacing, 0, flowGridWidth - 1.001);
    const gy = clamp(y / flowSpacing, 0, flowGridHeight - 1.001);
    const ix = Math.floor(gx), iy = Math.floor(gy);
    const index = (iy * flowGridWidth + ix) * 4 + component;
    const stride = flowGridWidth * 4;
    const upper = lerp(field[index], field[index + 4], gx - ix);
    const lower = lerp(field[index + stride], field[index + stride + 4], gx - ix);
    return .5 * lerp(upper, lower, gy - iy);
  }

  // Fields contain A→B and B→A residual motion after torso registration. Invert
  // them on a small lattice and interpolate texture coordinates across a cell.
  // The art and the line share the unwarped mouth at the origin of the field.
  function warpFightViews(raw, warped, box, p, middle, field) {
    const spacing = 8, stride = Math.ceil((box.right - box.left) / spacing) + 1;
    const lx = p.target[0] * 448, ly = p.target[1] * 224, t = p.mix;
    function offsets(row,y) {
      for (let i = 0; i < stride; i++) {
        const x = box.left + i * spacing;
        const mx = x + (middle.target[0] - p.target[0]) * 448;
        const my = y + (middle.target[1] - p.target[1]) * 224;
        const distance = Math.hypot(x - lx, y - ly);
        const pin = clamp((distance - 2) / 9, 0, 1);
        for (let j = 0; j <= 2; j += 2) {
          const weight = (j ? 1 - t : t) * pin;
          const ax = flowAt(field, mx, my, j), ay = flowAt(field, mx, my, j + 1);
          // Keep six fractional bits for the scanline's nearest-texel sampler.
          row[i * 4 + j] = -64 * weight * flowAt(field, mx - weight * ax, my - weight * ay, j);
          row[i * 4 + j + 1] = -64 * weight * flowAt(field, mx - weight * ax, my - weight * ay, j + 1);
        }
      }
    }
    let upper=warped.upper,lower=warped.lower;
    offsets(upper,box.top);
    for (let y = box.top; y < box.bottom; y += spacing) {
      offsets(lower,y+spacing);
      for (let iy = 0; iy < spacing && y + iy < box.bottom; iy++) {
        const v = iy / spacing, py = y + iy, idx = py * 448;
        for (let i = 0, x = box.left; x < box.right; i += 4, x += spacing) {
          const ax = lerp(upper[i], lower[i], v), ay = lerp(upper[i + 1], lower[i + 1], v);
          const bx = lerp(upper[i + 2],lower[i + 2],v), by = lerp(upper[i + 3], lower[i + 3],v);
          const adx = (lerp(upper[i + 4], lower[i + 4], v) - ax) / spacing;
          const ady = (lerp(upper[i + 5], lower[i + 5], v) - ay) / spacing;
          const bdx = (lerp(upper[i + 6], lower[i + 6], v) - bx) / spacing;
          const bdy = (lerp(upper[i + 7], lower[i + 7], v) - by) / spacing;
          for (let ix = 0; ix < spacing && x + ix < box.right; ix++) {
            const px = x + ix;
            const sx = px + ((ax + ix * adx + 32) >> 6), sy = py + ((ay + ix * ady + 32) >> 6);
            const ex = px + ((bx + ix * bdx + 32) >> 6), ey = py + ((by + ix * bdy + 32) >> 6);
            warped.first[idx + px] = sx >= 0 && sx < 448 && sy >= 0 && sy < 224 ? raw.first[sy * 448 + sx] : 0;
            warped.second[idx + px] = ex >= 0 && ex < 448 && ey >= 0 && ey < 224 ? raw.second[ey * 448 + ex] : 0;
          }
        }
      }
      const previous=upper;upper=lower;lower=previous;
    }
  }

  // A caudal fin can disappear behind the flank and a pectoral can emerge on
  // the far side. Match the occupied spans before transferring pigment, so a
  // piece of an earlier, wider flank cannot sit next to a newly frontal face.
  function registerFightContours(input, output, box, p) {
    const height = box.bottom - box.top;
    const rows=input.coverageRows,spans=input.coverageSpans;
    for (let row = 0; row < height; row++) {
      const base = (row + box.top) * 448;
      for (let camera = 0; camera < 2; camera++) {
        const words = camera ? input.second : input.first;
        let l = box.right, r = box.left;
        for (let x = box.left; x < box.right; x++) {
          if ((words[base + x] >>> 24) < 84) continue;
          l = Math.min(l, x); r = x;
        }
        rows[row * 4 + camera * 2] = l;
        rows[row * 4 + camera * 2 + 1] = r;
      }
    }
    for (let row = 0; row < height; row++) {
      for (let c = 0; c < 4; c += 2) {
        let l = 0, r = 0, count = 0;
        for (let i = Math.max(0,row-6); i <= Math.min(height-1,row+6); i++) {
          const at = i * 4 + c, w = 7 - Math.abs(i-row);
          if (rows[at] > rows[at+1]) continue;
          l += rows[at] * w; r += rows[at+1] * w; count += w;
        }
        spans[row*4+c] = count ? l / count : NaN;
        spans[row*4+c+1] = count ? r / count : NaN;
      }
    }
    const tx = p.target[0] * 448, ty = p.target[1] * 224;
    const t = p.mix;
    for (let row = 0; row < height; row++) {
      const y = row + box.top, at = row*4, base = y*448;
      let al = spans[at], ar = spans[at+1], bl = spans[at+2], br = spans[at+3];
      if (!Number.isFinite(al)) {al=bl; ar=br;}
      if (!Number.isFinite(bl)) {bl=al; br=ar;}
      if (!Number.isFinite(al)) {
        output.first.fill(0,base+box.left,base+box.right);
        output.second.fill(0,base+box.left,base+box.right);
        continue;
      }
      const l = lerp(al,bl,t), r = lerp(ar,br,t), span=Math.max(1,r-l);
      const ry = (y-ty)/20;
      for (let x = box.left; x < box.right; x++) {
        const rx = (x-tx)/26, d2 = rx*rx+ry*ry;
        const shoulder = d2*d2 / (1+d2*d2);
        const u = clamp((x-l)/span,0,1);
        const ax = Math.round(x+shoulder*lerp(al-l,ar-r,u));
        const bx = Math.round(x+shoulder*lerp(bl-l,br-r,u));
        output.first[base+x] = ax>=box.left && ax<box.right ? input.first[base+ax] : 0;
        output.second[base+x] = bx>=box.left && bx<box.right ? input.second[base+bx] : 0;
      }
    }
  }

  // Only unmatched silhouette pixels need a decision about depth. A
  // half-resolution signed distance field supplies that decision; the edge
  // detail and pigment always come from the full-resolution paintings.
  function contourField(words, mask, dist, box) {
    const width = Math.ceil((box.right-box.left)/2), height = Math.ceil((box.bottom-box.top)/2);
    for (let y=0; y<height; y++) {
      let pixel=(box.top+2*y)*448+box.left;
      for (let x=0, i=y*width; x<width; x++,i++,pixel+=2) {
        const covered = ((words[pixel]>>>24)+(words[pixel+1]>>>24)
          +(words[pixel+448]>>>24)+(words[pixel+449]>>>24))>=384 ? 1 : 0;
        mask[i]=covered;
        const left = x && mask[i-1]===covered ? dist[i-1] : 0;
        const up = y && mask[i-width]===covered ? dist[i-width] : 0;
        dist[i]=Math.min(left,up)+1;
      }
    }
    for (let y=height-1; y>=0; y--) for (let x=width-1,i=(y+1)*width-1; x>=0; x--,i--) {
      const side=mask[i];
      const right=x+1<width && mask[i+1]===side ? Math.abs(dist[i+1]) : 0;
      const down=y+1<height && mask[i+width]===side ? Math.abs(dist[i+width]) : 0;
      const d=Math.min(dist[i],1+Math.min(right,down));
      dist[i]=side?d:-d;
    }
    return width;
  }

  let warpedFight;
  // Texture coordinates run in pairs across each transverse section of the body.
  // The indexed triangles connect the same eye, jaw, dorsal ridge and tail pixels
  // between successive originals around the frontal turn.
  // Atlas landmarks at broadside, two obliques, and head-on. Normalized
  // pairs for tail tips, peduncle, dorsal base/tip/base,
  // gill, near fin root/tip, eye, lip, chin, far fin, flank and outer cage.
  // Each adjacent pair shares a fixed triangulation of the midpoint pose.
  // Retain the far fin behind the trunk until its root clears the belly.
  const finLandmarks = {
    oomejirozame: [
      [
        [0.0,0.20886,0.07055,0.81013,0.14724,0.52532,0.45092,0.28481,0.50307,0.00633,0.67178,0.24684,0.71166,0.57595,0.58282,0.71519,0.71472,0.71519,0.55215,0.98734,0.8865,0.50633,0.98773,0.52532,0.81289,0.74686,0.76381,0.77225,0.72393,0.77215,0.7699,0.76554,0.34663,0.70886,0.29755,0.36709,-0.0184,-0.03797,1.0184,-0.03797,-0.0184,1.03797,1.0184,1.03797],
        [0.00348,0.23529,0.07317,0.78824,0.11498,0.48824,0.43206,0.25882,0.47387,0.00588,0.64808,0.23529,0.60976,0.55294,0.47038,0.71765,0.61324,0.70588,0.37282,0.98235,0.83275,0.51176,0.98955,0.52353,0.81185,0.75294,0.77352,0.93529,0.70035,0.81765,0.80139,0.77647,0.32404,0.71765,0.29965,0.32941,-0.02091,-0.03529,1.02091,-0.03529,-0.02091,1.03529,1.02091,1.03529],
        [19,4,18,9,21,20,0,20,18,0,17,2,4,17,18,17,0,18,1,9,20,0,1,20,1,0,2,21,11,19,11,10,19,9,13,21,5,4,19,10,5,19,17,16,2,16,1,2,1,16,9,9,16,7,3,17,4,5,3,4,16,3,7,3,16,17,6,5,10,3,6,7,6,3,5,15,8,6,6,8,7,13,12,21,15,12,13,12,11,21,11,12,10,12,6,10,12,15,6,14,15,13,14,8,15,14,13,9,14,9,7,8,14,7]
      ],
      [
        [0.00348,0.23529,0.07317,0.78824,0.11498,0.48824,0.43206,0.25882,0.47387,0.00588,0.64808,0.23529,0.60976,0.55294,0.47038,0.71765,0.61324,0.70588,0.37282,0.98235,0.83286,0.51179,0.98955,0.52353,0.80798,0.75183,0.77352,0.93529,0.70035,0.81765,0.80605,0.77785,0.32404,0.71765,0.29965,0.32941,-0.02091,-0.03529,1.02091,-0.03529,-0.02091,1.03529,1.02091,1.03529],
        [0.00493,0.27374,0.07882,0.72067,0.14778,0.49721,0.3202,0.24581,0.40394,0.00559,0.62562,0.27374,0.46305,0.56425,0.30542,0.7486,0.47291,0.72067,0.12808,0.98324,0.69951,0.51397,0.97044,0.53073,0.75862,0.78771,0.85222,0.97207,0.70936,0.83799,0.85222,0.78771,0.26108,0.68156,0.25616,0.34078,-0.02956,-0.03352,1.02956,-0.03352,-0.02956,1.03352,1.02956,1.03352],
        [19,4,18,9,21,20,21,11,19,0,20,18,1,9,20,0,1,20,1,0,2,5,4,19,3,5,6,5,3,4,17,3,6,0,17,2,17,0,18,4,17,18,3,17,4,9,13,21,10,8,6,5,10,6,11,10,19,10,5,19,16,1,2,1,16,9,17,16,2,10,14,8,8,14,9,14,13,9,7,8,9,16,7,9,8,7,6,7,17,6,7,16,17,15,10,11,15,11,21,13,15,21,12,14,10,15,12,10,14,12,13,12,15,13]
      ],
      [
        [0.00493,0.27374,0.07882,0.72067,0.14778,0.49721,0.3202,0.24581,0.40394,0.00559,0.62562,0.27374,0.46305,0.56425,0.30542,0.7486,0.47291,0.72067,0.12808,0.98324,0.69951,0.51397,0.95102,0.5266,0.71839,0.82455,0.85231,0.97222,0.7227,0.8266,0.91263,0.79943,0.26108,0.68156,0.25616,0.34078,-0.02956,-0.03352,1.03083,-0.03313,-0.02956,1.03352,1.02956,1.03352],
        [0.15789,0.43151,0.15635,0.75118,0.20468,0.60274,0.39766,0.22603,0.49708,0.00685,0.5848,0.23288,0.25731,0.63014,0.20044,0.72203,0.30994,0.82192,0.00585,0.9863,0.35673,0.54795,0.49708,0.65753,0.49708,0.88356,0.98246,0.9863,0.70175,0.81507,0.80117,0.69863,0.2289,0.69507,0.23977,0.50685,-0.03509,-0.0411,1.03509,-0.0411,-0.03509,1.0411,1.03509,1.0411],
        [19,4,18,11,12,10,0,20,18,4,3,18,3,0,18,21,15,19,15,11,19,5,4,19,11,5,19,5,11,10,3,5,10,5,3,4,0,17,2,3,17,0,6,3,10,6,17,3,17,6,2,1,7,9,1,9,20,0,1,20,1,0,2,9,8,12,7,8,9,12,8,10,8,6,10,13,15,21,13,9,12,13,21,20,9,13,20,11,14,12,15,14,11,14,13,12,13,14,15,6,16,2,16,1,2,1,16,7,16,8,7,8,16,6]
      ],
    ],
    maanago: [
      [
        [0.00385,0.475,0.07692,0.5,0.16154,0.525,0.30769,0.15,0.38846,0.05,0.55769,0.25,0.82308,0.55,0.77692,0.675,0.83077,0.675,0.77308,0.925,0.92308,0.55,0.99231,0.6,0.88077,0.85,0.85787,0.85353,0.8408,0.80629,0.85103,0.7843,0.51923,0.75,0.46923,0.2,-0.02308,-0.15,1.02308,-0.15,-0.02308,1.15,1.02308,1.15],
        [0.00442,0.43182,0.0885,0.47727,0.18584,0.43182,0.26549,0.15909,0.33628,0.04546,0.44893,0.22234,0.80088,0.52273,0.74779,0.65909,0.79204,0.65909,0.73894,0.90909,0.90708,0.52273,0.99558,0.63636,0.87168,0.84091,0.84958,0.8874,0.81819,0.84433,0.83218,0.83474,0.54276,0.81176,0.47328,0.38493,-0.02655,-0.13636,1.02655,-0.13636,-0.02655,1.13636,1.02655,1.13636],
        [19,4,18,5,4,19,2,1,18,1,2,20,3,2,18,4,3,18,6,5,19,6,7,5,10,6,19,9,21,20,0,20,18,1,0,18,0,1,20,17,4,5,21,11,19,11,10,19,7,16,5,9,16,7,16,17,5,2,16,20,16,9,20,3,16,2,16,3,4,17,16,4,9,13,21,15,6,10,12,15,10,15,12,13,13,12,21,12,11,21,11,12,10,6,8,7,15,8,6,8,9,7,8,14,9,14,8,15,14,13,9,14,15,13]
      ],
      [
        [0.00442,0.43182,0.0885,0.47727,0.18584,0.43182,0.26549,0.15909,0.33628,0.04545,0.44248,0.25,0.80088,0.52273,0.74779,0.65909,0.79204,0.65909,0.73894,0.90909,0.90708,0.52273,0.99558,0.63636,0.87168,0.84091,0.84958,0.88739,0.81819,0.84433,0.83218,0.83475,0.5354,0.84091,0.5,0.27273,-0.02655,-0.13636,1.02655,-0.13636,-0.02655,1.13636,1.02655,1.13636],
        [0.00654,0.22807,0.13072,0.19298,0.24183,0.17544,0.3268,0.05263,0.41176,0.03509,0.54832,0.31969,0.69281,0.66667,0.60784,0.68421,0.6732,0.75439,0.56863,0.92982,0.84339,0.7015,0.98693,0.85965,0.85113,0.97169,0.82279,0.9832,0.77778,0.96491,0.84635,0.93753,0.51276,0.6027,0.55469,0.29787,-0.03922,-0.10526,1.03922,-0.10526,-0.03922,1.10526,1.03922,1.10526],
        [19,4,18,0,20,18,3,2,18,4,3,18,3,4,5,10,6,19,6,17,19,17,4,19,4,17,5,9,21,20,1,2,20,0,1,20,2,1,18,1,0,18,21,11,19,11,10,19,9,13,21,2,16,20,16,9,20,16,3,5,3,16,2,17,16,5,10,15,6,14,13,9,15,14,6,14,15,13,16,7,9,7,17,6,7,16,17,15,12,13,12,11,21,13,12,21,11,12,10,12,15,10,8,14,9,7,8,9,14,8,6,8,7,6]
      ],
      [
        [0.00654,0.22807,0.13011,0.18587,0.24183,0.17544,0.32871,0.0769,0.41111,0.0265,0.56209,0.33333,0.69281,0.66667,0.60784,0.68421,0.6732,0.75439,0.56863,0.92982,0.8408,0.69857,0.98658,0.86312,0.80212,1.01636,0.83293,0.95784,0.8109,0.96993,0.86533,0.93687,0.5098,0.59649,0.51634,0.26316,-0.03922,-0.10526,1.03922,-0.10526,-0.03922,1.10526,1.03922,1.10526],
        [0.41419,0.15116,0.47576,0.18978,0.44267,0.25485,0.42192,0.34274,0.55354,0.21314,0.56757,0.31579,0.23137,0.68472,0.20179,0.74976,0.24324,0.82895,0.01764,0.9235,0.35135,0.71054,0.53143,0.84921,0.5,0.97368,0.96081,0.93087,0.51908,0.85043,0.7826,0.70248,0.2676,0.55099,0.34295,0.43266,-0.08051,-0.08017,1.08108,-0.07895,-0.08146,1.07872,1.08249,1.07791],
        [19,4,18,21,15,19,4,0,18,0,20,18,5,4,19,13,15,21,15,10,19,10,5,19,17,5,16,5,17,4,2,17,16,7,9,16,7,8,9,10,12,8,8,12,9,12,13,21,12,21,20,9,12,20,1,0,4,0,1,20,1,9,20,9,1,16,1,2,16,6,10,8,7,6,8,6,7,16,5,6,16,10,6,5,13,11,15,14,10,15,14,12,10,11,14,15,12,14,13,14,11,13,3,1,4,1,3,2,17,3,4,3,17,2]
      ],
    ],
    tachiuo: [
      [
        [0.0,0.29464,0.1217,0.28571,0.26369,0.28571,0.39554,0.15179,0.52738,0.05357,0.72211,0.02679,0.82961,0.03571,0.81744,0.39286,0.85396,0.35714,0.82353,0.46429,0.92495,0.22321,0.99594,0.27679,0.92698,0.38393,0.89047,0.40179,0.87424,0.38393,0.90061,0.39286,0.54767,0.47321,0.49087,0.0625,-0.01217,-0.05357,1.01217,-0.05357,-0.01217,1.05357,1.01217,1.05357],
        [0.0,0.19231,0.13095,0.2,0.25476,0.21538,0.39286,0.18462,0.5119,0.16154,0.74286,0.03077,0.82381,0.02308,0.7619,0.41538,0.81905,0.38462,0.75476,0.50769,0.88333,0.27692,0.99524,0.33077,0.90476,0.44615,0.8619,0.46154,0.84048,0.46923,0.87381,0.46154,0.50952,0.5,0.4881,0.16923,-0.01429,-0.04615,1.01429,-0.04615,-0.01429,1.04615,1.01429,1.04615],
        [16,21,20,16,9,21,0,20,18,1,0,18,0,1,20,19,5,18,5,4,18,4,5,16,5,9,16,2,1,18,3,2,18,1,2,20,2,16,20,2,3,16,4,17,18,17,3,18,17,4,16,3,17,16,21,11,19,12,11,21,9,13,21,15,12,21,13,15,21,5,7,9,7,8,9,14,13,9,8,14,9,10,15,13,14,10,13,10,14,8,15,10,12,11,10,19,10,11,12,6,10,8,6,7,5,7,6,8,6,5,19,10,6,19]
      ],
      [
        [0.0,0.19231,0.13095,0.2,0.25476,0.21538,0.39286,0.18462,0.5119,0.16154,0.74286,0.03077,0.82381,0.02308,0.7619,0.41538,0.81905,0.38462,0.75476,0.50769,0.88333,0.27692,0.99524,0.33077,0.90473,0.4452,0.86194,0.46278,0.84042,0.46763,0.87386,0.46252,0.50952,0.5,0.4881,0.16923,-0.01429,-0.04615,1.01429,-0.04615,-0.01429,1.04615,1.01429,1.04615],
        [0.0,0.07947,0.12928,0.11258,0.24335,0.16556,0.34221,0.13907,0.51711,0.19205,0.6654,0.03311,0.77567,0.02649,0.67681,0.72848,0.74905,0.70199,0.6654,0.92053,0.8251,0.5894,0.98479,0.80795,0.88002,0.93955,0.88645,0.96401,0.83926,0.93948,0.91704,0.96709,0.60837,0.64238,0.47909,0.18543,-0.02281,-0.03974,1.02281,-0.03974,-0.02281,1.03974,1.02283,1.03968],
        [0,20,18,21,11,19,11,10,19,9,21,20,16,9,20,10,6,19,1,0,18,0,1,20,17,4,16,3,17,16,17,5,4,5,17,3,5,3,18,19,5,18,6,5,19,3,2,18,2,1,18,1,2,20,2,16,20,2,3,16,12,11,21,11,12,10,9,14,21,14,13,21,12,14,10,14,12,13,7,9,16,4,7,16,5,7,4,13,15,21,15,12,21,12,15,13,8,7,5,8,6,10,8,5,6,14,8,10,8,14,9,7,8,9]
      ],
      [
        [0.0,0.07947,0.12928,0.11258,0.24335,0.16556,0.34221,0.13907,0.51711,0.19205,0.6654,0.03311,0.77567,0.02649,0.67681,0.72848,0.74797,0.7035,0.6654,0.92053,0.82848,0.58473,0.94513,0.85933,0.87505,0.96793,0.95599,0.88308,0.85159,0.91735,0.91109,0.92737,0.60837,0.64238,0.47909,0.18543,-0.02281,-0.03974,1.02281,-0.03974,-0.02281,1.03974,1.02281,1.03973],
        [0.43312,0.05514,0.42866,0.06504,0.40715,0.10731,0.41559,0.15723,0.3638,0.2516,0.50021,0.06596,0.57143,0.20126,0.25974,0.69182,0.32468,0.74843,0.09507,0.70201,0.28525,0.63525,0.53118,0.80225,0.51948,0.86792,0.97502,0.68703,0.53103,0.80506,0.79553,0.73526,0.21369,0.47539,0.32289,0.3077,-0.07774,-0.038,1.07792,-0.03774,-0.0835,1.03705,1.07792,1.03774],
        [19,5,18,16,9,20,2,16,20,21,13,19,6,5,19,12,21,20,9,12,20,12,13,21,8,12,9,2,17,16,0,20,18,5,0,18,10,6,19,13,10,19,10,13,11,6,10,16,13,15,11,12,15,13,7,9,16,7,8,9,10,7,16,7,10,8,8,14,12,15,14,11,14,15,12,14,10,11,10,14,8,3,17,2,1,2,20,0,1,20,1,3,2,1,0,5,3,1,5,4,3,5,3,4,17,6,4,5,4,6,16,17,4,16]
      ],
    ],
    yoshikirizame: [
      [
        [0.0,0.0101,0.11145,0.77778,0.1747,0.47475,0.51205,0.23232,0.53916,0.0101,0.62651,0.21212,0.8012,0.44444,0.66867,0.58586,0.74398,0.53535,0.50301,0.9899,0.9006,0.39394,1.0,0.40404,0.83434,0.53535,0.77108,0.60606,0.75301,0.58586,0.78313,0.56566,0.42771,0.59596,0.36446,0.28283,-0.01807,-0.06061,1.01807,-0.06061,-0.01807,1.06061,1.01807,1.06061],
        [0.00315,0.02586,0.08202,0.7069,0.15773,0.43966,0.50158,0.23276,0.53943,0.00862,0.64038,0.23276,0.69401,0.44828,0.54574,0.61207,0.66877,0.57759,0.34069,0.99138,0.85804,0.46552,0.99369,0.49138,0.82334,0.63793,0.71293,0.82759,0.69716,0.66379,0.77918,0.65517,0.35962,0.59483,0.35016,0.2931,-0.01893,-0.05172,1.01893,-0.05172,-0.01893,1.05172,1.01893,1.05172],
        [19,4,18,9,21,20,0,20,18,1,9,20,0,1,20,1,0,2,16,1,2,1,16,9,21,11,19,5,4,19,4,5,3,9,13,21,16,17,3,17,16,2,17,4,3,0,17,2,4,17,18,17,0,18,12,11,21,13,12,21,12,13,15,11,10,19,12,10,11,5,7,3,8,7,5,7,16,3,16,7,9,7,13,9,6,12,15,6,10,12,6,8,5,6,5,19,10,6,19,7,14,13,14,7,8,13,14,15,14,6,15,6,14,8]
      ],
      [
        [0.00315,0.02586,0.08202,0.7069,0.15773,0.43966,0.50158,0.23276,0.53943,0.00862,0.64038,0.23276,0.69401,0.44828,0.54574,0.61207,0.66877,0.57759,0.34069,0.99138,0.85804,0.46552,0.99369,0.49138,0.80329,0.64635,0.71309,0.82874,0.69677,0.66093,0.80589,0.64375,0.35962,0.59483,0.35016,0.2931,-0.01893,-0.05172,1.01893,-0.05172,-0.01893,1.05172,1.01893,1.05172],
        [0.00424,0.00763,0.16949,0.68702,0.24153,0.39695,0.50847,0.27481,0.53814,0.0229,0.64407,0.25954,0.56356,0.49618,0.42797,0.64122,0.53814,0.64885,0.12288,0.99237,0.6822,0.49618,0.86044,0.54932,0.75624,0.73331,0.99309,0.94963,0.73902,0.71881,0.82627,0.62595,0.36864,0.58015,0.41525,0.33588,-0.02542,-0.0458,1.02542,-0.0458,-0.02542,1.0458,1.02561,1.0456],
        [19,4,18,9,21,20,1,9,20,4,0,18,0,20,18,0,1,20,17,0,4,21,11,19,11,10,19,9,13,21,13,9,7,13,11,21,5,4,19,10,5,19,9,16,7,16,17,7,16,9,1,14,13,7,17,3,7,3,17,4,5,3,4,2,16,1,16,2,17,0,2,1,17,2,0,14,12,13,6,5,10,14,6,10,3,6,7,6,3,5,13,15,11,12,15,13,11,15,10,15,14,10,15,12,14,8,14,7,6,8,7,8,6,14]
      ],
      [
        [0.00424,0.00763,0.16949,0.68702,0.24153,0.39695,0.50847,0.27481,0.53814,0.0229,0.64413,0.25911,0.56356,0.49618,0.42797,0.64122,0.53814,0.64885,0.12288,0.99237,0.6822,0.49618,0.85427,0.56228,0.74323,0.71419,0.99576,0.94657,0.74488,0.71455,0.8557,0.56296,0.36864,0.58015,0.41525,0.33588,-0.02542,-0.0458,1.02542,-0.0458,-0.02542,1.0458,1.02542,1.0458],
        [0.27111,0.304,0.27111,0.68,0.30667,0.504,0.46667,0.264,0.49333,0.008,0.52444,0.272,0.34702,0.53621,0.31622,0.65662,0.36444,0.688,0.00444,1.0,0.39111,0.504,0.49333,0.592,0.49333,0.768,0.99556,1.0,0.64444,0.672,0.66667,0.624,0.32313,0.61923,0.33333,0.392,-0.02667,-0.048,1.02667,-0.048,-0.02667,1.048,1.02667,1.048],
        [19,4,18,4,0,18,0,20,18,0,17,2,17,0,4,9,21,20,0,9,20,21,13,19,13,15,19,5,4,19,15,5,19,12,8,10,12,13,21,9,12,21,12,9,8,17,16,2,5,11,10,11,5,15,11,12,10,3,17,4,5,3,4,3,5,10,6,16,17,8,6,10,6,3,10,3,6,17,16,1,2,1,0,2,1,9,0,14,11,15,11,14,12,13,14,15,12,14,13,7,1,16,7,6,8,6,7,16,9,7,8,1,7,9]
      ],
    ],
    torafuzame: [
      [
        [0.0,0.0087,0.12048,0.57391,0.19578,0.52174,0.54518,0.27826,0.55422,0.11304,0.71084,0.26087,0.81627,0.53913,0.64458,0.73043,0.78012,0.66957,0.59337,0.97391,0.91265,0.56522,0.99398,0.66087,0.85241,0.77391,0.78012,0.82609,0.75602,0.7913,0.78313,0.76522,0.45181,0.75652,0.38855,0.38261,-0.01807,-0.05217,1.01807,-0.05217,-0.01807,1.05217,1.01807,1.05217],
        [0.0,0.00787,0.13559,0.52756,0.21356,0.45669,0.52881,0.25197,0.54576,0.08661,0.69153,0.23622,0.72542,0.53543,0.55254,0.70866,0.69153,0.62205,0.44746,0.9685,0.84068,0.55906,0.98983,0.62992,0.86441,0.77165,0.78305,0.92126,0.69492,0.77953,0.84407,0.77165,0.40678,0.65354,0.38305,0.33858,-0.02034,-0.04724,1.02034,-0.04724,-0.02034,1.04724,1.02034,1.04724],
        [19,4,18,4,0,18,1,0,2,0,20,18,0,1,20,17,4,3,0,17,2,17,0,4,21,11,19,5,4,19,4,5,3,12,11,21,13,12,21,12,10,11,11,10,19,10,5,19,5,10,6,15,12,13,14,15,13,10,15,6,15,10,12,9,14,13,9,21,20,9,13,21,8,5,6,15,8,6,8,15,14,16,17,3,17,16,2,16,9,20,1,16,20,16,1,2,9,7,14,7,8,14,7,16,3,16,7,9,5,7,3,8,7,5]
      ],
      [
        [0.0,0.00787,0.13559,0.52756,0.21356,0.45669,0.52881,0.25197,0.54576,0.08661,0.69153,0.23622,0.72542,0.53543,0.55254,0.70866,0.69153,0.62205,0.44746,0.9685,0.84069,0.55899,0.98983,0.62992,0.85517,0.77139,0.78305,0.92129,0.69492,0.77953,0.85635,0.77225,0.40678,0.65354,0.38305,0.33858,-0.02034,-0.04724,1.02034,-0.04724,-0.02034,1.04724,1.02034,1.04724],
        [0.0,0.00893,0.17391,0.49107,0.27536,0.45536,0.54106,0.28571,0.57005,0.10714,0.70048,0.26786,0.66184,0.59821,0.46377,0.73214,0.61836,0.69643,0.33333,0.94643,0.76329,0.58036,0.93249,0.69631,0.83575,0.83036,0.96618,0.97321,0.78744,0.83036,0.95092,0.76857,0.42995,0.61607,0.42512,0.375,-0.02899,-0.05357,1.02899,-0.05357,-0.02899,1.05357,1.02899,1.05357],
        [19,4,18,9,21,20,1,9,20,4,0,18,0,20,18,0,1,20,17,0,4,21,11,19,11,10,19,9,13,21,5,4,19,10,5,19,9,16,7,14,9,7,14,13,9,11,15,10,15,11,21,13,15,21,5,3,4,3,17,4,16,3,7,3,16,17,16,2,17,0,2,1,17,2,0,2,9,1,2,16,9,6,5,10,14,6,10,6,3,5,14,12,13,12,15,13,12,14,10,15,12,10,8,14,7,8,6,14,3,8,7,6,8,3]
      ],
      [
        [0.0,0.00893,0.17391,0.49107,0.27536,0.45536,0.54106,0.28571,0.57005,0.10714,0.70149,0.26601,0.66184,0.59821,0.46377,0.73214,0.61836,0.69643,0.33333,0.94643,0.76329,0.58036,0.93055,0.69962,0.79727,0.83036,0.96618,0.97337,0.8001,0.83047,0.95978,0.75326,0.42995,0.61607,0.42512,0.375,-0.02899,-0.05357,1.02899,-0.05357,-0.02899,1.05357,1.02899,1.05357],
        [0.14961,0.43636,0.12526,0.83657,0.2126,0.66364,0.4252,0.34545,0.45669,0.28182,0.55118,0.27273,0.28265,0.69844,0.24128,0.76839,0.30709,0.82727,0.02569,0.96449,0.33071,0.68182,0.50394,0.81818,0.50394,0.93636,0.99213,0.95455,0.70866,0.83636,0.76378,0.75455,0.22571,0.77928,0.25984,0.53636,-0.04724,-0.05455,1.04724,-0.05455,-0.04841,1.05333,1.04724,1.05455],
        [19,4,18,9,21,20,1,9,20,4,0,18,0,20,18,0,1,20,17,0,4,5,4,19,15,5,19,17,3,6,3,17,4,5,3,4,21,13,19,13,15,19,12,13,21,9,12,21,8,12,9,16,9,1,16,17,6,3,10,6,10,3,5,10,8,6,10,12,8,7,8,9,16,7,9,8,7,6,7,16,6,2,16,1,16,2,17,0,2,1,17,2,0,10,11,12,11,5,15,11,10,5,14,11,15,11,14,12,13,14,15,12,14,13]
      ],
    ],
    itachizame: [
      [
        [0.0,0.128,0.06748,0.872,0.15951,0.52,0.49387,0.28,0.52454,0.008,0.65951,0.24,0.77914,0.584,0.63497,0.736,0.73926,0.68,0.60123,0.992,0.91718,0.504,0.9908,0.52,0.85301,0.73738,0.79462,0.80101,0.76687,0.792,0.81829,0.77145,0.44172,0.744,0.35583,0.368,-0.0184,-0.048,1.0184,-0.048,-0.0184,1.048,1.0184,1.048],
        [0.0,0.20805,0.06545,0.79195,0.13091,0.52349,0.41091,0.26846,0.44364,0.01342,0.58545,0.20805,0.62909,0.53691,0.47273,0.71812,0.61455,0.68456,0.37818,0.98658,0.82909,0.44966,0.99273,0.48322,0.86182,0.73826,0.75636,0.93289,0.67273,0.79195,0.77091,0.75839,0.32,0.71141,0.29455,0.38255,-0.02182,-0.04027,1.02182,-0.04027,-0.02182,1.04027,1.02182,1.04027],
        [19,4,18,9,21,20,0,20,18,1,9,20,0,1,20,1,0,2,16,1,2,1,16,9,21,11,19,5,4,19,4,5,3,16,17,3,17,16,2,0,17,2,17,4,3,4,17,18,17,0,18,16,7,9,7,14,9,7,16,3,5,7,3,7,5,6,12,11,21,14,8,6,8,7,6,7,8,14,12,10,11,5,10,6,11,10,19,10,5,19,15,14,6,10,15,6,15,10,12,13,12,21,13,15,12,15,13,14,9,13,21,14,13,9]
      ],
      [
        [0.0,0.20805,0.06545,0.79195,0.13091,0.52349,0.41091,0.26846,0.44364,0.01342,0.58545,0.20805,0.62909,0.53691,0.47273,0.71812,0.61455,0.68456,0.37818,0.98658,0.82909,0.44966,0.99273,0.48322,0.86182,0.73826,0.75636,0.93289,0.67273,0.79195,0.77091,0.75839,0.32,0.71141,0.29455,0.38255,-0.02182,-0.04027,1.02182,-0.04027,-0.02182,1.04027,1.02182,1.04027],
        [0.00524,0.24204,0.04712,0.72611,0.12565,0.51592,0.32461,0.26752,0.3822,0.01274,0.53927,0.21656,0.4555,0.55414,0.28796,0.70701,0.43979,0.68153,0.10995,0.99363,0.7068,0.43948,0.98953,0.43949,0.77142,0.73373,0.86915,0.96819,0.67016,0.79618,0.77069,0.73503,0.25654,0.65605,0.24607,0.34395,-0.03141,-0.03822,1.03141,-0.03822,-0.03141,1.03822,1.03141,1.03822],
        [19,4,18,9,21,20,21,11,19,0,20,18,5,4,19,1,9,20,0,1,20,1,0,2,5,3,4,3,5,6,16,1,2,1,16,9,3,17,4,4,17,18,17,0,18,0,17,2,17,16,2,14,8,6,8,14,9,5,10,6,10,14,6,14,10,15,11,10,19,10,5,19,12,11,21,12,10,11,10,12,15,7,8,9,16,7,9,8,7,6,17,7,16,7,3,6,7,17,3,9,13,21,14,13,9,13,12,21,13,14,15,12,13,15]
      ],
      [
        [0.00524,0.24204,0.04712,0.72611,0.12565,0.51592,0.32461,0.26752,0.3822,0.01274,0.53927,0.21656,0.4555,0.55414,0.28796,0.70701,0.43979,0.68153,0.10995,0.99363,0.7068,0.43948,0.98953,0.43949,0.6877,0.7819,0.86913,0.96818,0.68862,0.78119,0.80105,0.71975,0.25654,0.65605,0.24607,0.34395,-0.03141,-0.03822,1.03141,-0.03822,-0.03141,1.03822,1.03141,1.03822],
        [0.1295,0.31092,0.1295,0.70588,0.18705,0.52101,0.44604,0.2521,0.4964,0.0084,0.56115,0.2437,0.2518,0.55462,0.23022,0.69748,0.29496,0.7395,0.00719,0.98319,0.33813,0.49579,0.50352,0.60976,0.4964,0.84034,0.97509,0.99268,0.69174,0.76639,0.70335,0.77317,0.22302,0.64706,0.23022,0.40336,-0.04317,-0.05042,1.04317,-0.05042,-0.04317,1.05042,1.04461,1.04799],
        [19,4,18,21,11,19,0,20,18,4,0,18,3,0,4,9,21,20,6,3,10,5,11,10,3,5,10,5,3,4,5,4,19,11,5,19,17,6,2,6,17,3,0,17,2,3,17,0,1,9,20,0,1,20,1,0,2,9,8,12,12,8,10,8,6,10,14,12,10,11,14,10,15,14,11,13,11,21,13,15,11,13,14,15,14,13,12,9,13,21,13,9,12,1,7,9,7,8,9,16,1,2,16,7,1,6,16,2,8,16,6,7,16,8]
      ],
    ],
    nishiondenzame: [
      [
        [0.0,0.0202,0.06442,0.79798,0.1319,0.47475,0.42945,0.29293,0.48773,0.18182,0.54908,0.24242,0.78221,0.65657,0.65031,0.75758,0.74233,0.74747,0.62883,0.9596,0.89877,0.55556,1.0,0.60606,0.88344,0.81818,0.79448,0.85859,0.75767,0.83838,0.81288,0.82828,0.39264,0.80808,0.32515,0.30303,-0.0184,-0.06061,1.0184,-0.06061,-0.0184,1.06061,1.0184,1.06061],
        [0.00356,0.01786,0.07473,0.65179,0.13879,0.38393,0.34875,0.25893,0.39502,0.16071,0.45196,0.23214,0.6726,0.59821,0.51246,0.75,0.6121,0.71429,0.45907,0.96429,0.82562,0.54464,0.99288,0.57143,0.86833,0.83036,0.80783,0.90179,0.76512,0.875,0.82206,0.85714,0.37722,0.78571,0.32384,0.27679,-0.02135,-0.05357,1.02135,-0.05357,-0.02135,1.05357,1.02135,1.05357],
        [19,4,18,5,4,19,6,5,19,0,20,18,1,16,20,16,1,2,0,1,20,1,0,2,17,16,2,0,17,2,4,17,18,17,0,18,21,11,19,9,21,20,16,9,20,3,17,4,17,3,16,3,4,5,16,3,5,12,11,21,7,16,5,7,9,16,12,10,11,10,6,19,11,10,19,14,8,6,6,8,5,8,7,5,7,8,9,8,14,9,10,15,6,15,14,6,15,10,12,15,13,14,9,13,21,14,13,9,13,12,21,13,15,12]
      ],
      [
        [0.00356,0.01786,0.07473,0.65179,0.13879,0.38393,0.34875,0.25893,0.39502,0.16071,0.45196,0.23214,0.6726,0.59821,0.51246,0.75,0.6121,0.71429,0.45907,0.96429,0.82562,0.54464,0.99288,0.57143,0.86833,0.83036,0.80783,0.90179,0.76512,0.875,0.82206,0.85714,0.37722,0.78571,0.32384,0.27679,-0.02135,-0.05357,1.02135,-0.05357,-0.02135,1.05357,1.02135,1.05357],
        [0.00526,0.00893,0.04737,0.57143,0.1,0.36607,0.37368,0.19643,0.45789,0.08929,0.54211,0.17857,0.50526,0.64286,0.27895,0.70536,0.41579,0.71429,0.21053,0.95536,0.68421,0.59821,0.98947,0.61607,0.81149,0.86152,0.83947,0.93696,0.74211,0.90179,0.81277,0.87953,0.22632,0.66071,0.25263,0.23214,-0.03158,-0.05357,1.03158,-0.05357,-0.03158,1.05357,1.03158,1.05357],
        [1,20,18,19,4,18,9,21,20,0,1,18,4,0,18,1,16,20,16,9,20,21,11,19,11,10,19,14,9,8,5,4,19,10,5,19,17,0,4,6,14,8,14,6,10,5,6,8,6,5,10,11,12,10,12,11,21,2,16,1,2,17,16,0,2,1,17,2,0,7,5,8,9,7,8,16,7,9,15,14,10,12,15,10,13,12,21,9,13,21,14,13,9,15,13,14,13,15,12,7,3,5,5,3,4,3,17,4,17,3,16,3,7,16]
      ],
      [
        [0.00526,0.00893,0.04737,0.57143,0.1,0.36607,0.37368,0.19643,0.45789,0.08929,0.54211,0.17857,0.50526,0.64286,0.27895,0.70536,0.41579,0.71429,0.21053,0.95536,0.68421,0.59821,0.96319,0.60809,0.75241,0.89765,0.83697,0.93795,0.75616,0.89449,0.93554,0.87656,0.22632,0.66071,0.25263,0.23214,-0.03158,-0.05357,1.03284,-0.0532,-0.03158,1.05357,1.03158,1.05357],
        [0.04878,0.42202,0.04878,0.85321,0.11382,0.65138,0.39024,0.21101,0.4878,0.00917,0.57724,0.22018,0.18697,0.6878,0.14859,0.78121,0.23577,0.87156,0.00813,0.98165,0.26016,0.68807,0.49593,0.88073,0.49593,0.98165,0.98043,0.97601,0.76423,0.87156,0.82373,0.78612,0.1411,0.782,0.1626,0.52294,-0.04878,-0.05505,1.04878,-0.05505,-0.04878,1.05505,1.04899,1.05483],
        [19,4,18,0,20,18,4,3,18,3,0,18,1,9,20,0,1,20,1,0,2,21,15,19,15,11,19,5,11,10,3,5,10,5,3,4,5,4,19,11,5,19,7,8,9,0,17,2,3,17,0,16,1,2,17,16,2,1,16,9,16,7,9,11,12,10,12,8,10,8,12,9,12,21,20,9,12,20,6,8,7,16,6,7,6,16,17,8,6,10,6,3,10,6,17,3,13,15,21,12,13,21,13,14,15,14,13,12,15,14,11,14,12,11]
      ],
    ],
  };
  finLandmarks.oomejirozameOrange=finLandmarks.oomejirozame;
  // The far eye and fin appear from behind the cheek, while the tail
  // disappears behind the head. Register these separately from the outline.
  // Each row is [y, ...x] in the original tile, read from left to right.
  // The last two views use extra columns for the two eyes and mouth corners.
  const portraitRows={
    namazu:[
      [363,107,[
        [0,0,42,107,185,213,242,287,300,316,335,363],
        [36,0,42,107,177,211,245,287,300,316,335,363],
        [61,0,42,106,163,211,256,290,300,315,335,363],
        [71,0,42,106,163,211,256,290,300,315,335,363],
        [87,0,42,106,163,211,256,290,300,312,335,363],
        [107,0,42,106,163,211,256,290,300,312,335,363]
      ]],
      [291,140,[
        [0,0,24,65,110,126,151,181,201,215,250,291],
        [51,0,24,65,110,126,151,181,201,215,250,291],
        [86,0,24,65,92,109,149,173,199,215,250,291],
        [96,0,24,65,92,109,149,173,199,215,250,291],
        [118,0,24,65,92,109,149,173,199,215,250,291],
        [140,0,24,65,92,109,149,173,199,215,250,291]
      ]],
      [242,147,[
        [0,0,31,62,94,111,134,151,159,174,204,242],
        [48,0,31,62,94,111,134,151,159,174,204,242],
        [94,0,31,49,62,78,102,125,138,150,204,242],
        [108,0,31,49,62,78,102,125,138,150,204,242],
        [126,0,31,49,62,78,102,125,138,150,204,242],
        [147,0,31,49,62,78,102,125,138,150,204,242]
      ]],
      [242,147,[
        [0,0,28,56,82,105,111,117,124,136,149,166,186,204,242],
        [34,0,28,56,82,100,110,118,131,144,157,170,186,204,242],
        [77,0,28,57,70,100,117,129,139,151,170,190,199,205,242],
        [94,0,28,57,68,105,117,130,139,150,170,190,200,205,242],
        [109,0,28,57,68,105,117,133,143,151,174,193,201,205,242],
        [126,0,28,57,68,105,120,136,148,154,173,190,201,205,242],
        [147,0,28,57,68,86,111,125,138,149,172,192,201,206,242]
      ]],
      [169,158,[
        [0,-55,-30,-5,25,55,68,74,79,81,85,90,98,110,169],
        [30,-55,-33,-8,13,39,52,67,74,79,85,99,110,128,169],
        [76,-55,-36,-15,1,35,41,46,53,61,85,108,115,129,169],
        [93,-55,-36,-15,1,37,41,46,53,61,85,108,115,129,169],
        [111,-55,-36,-15,1,37,42,47,52,58,85,110,119,129,169],
        [128,-55,-36,-15,1,31,44,53,57,65,85,105,116,129,169],
        [158,-55,-36,-15,1,10,20,38,49,58,85,113,130,153,169]
      ]]
    ],
    tanago:[
      [442,274,[
        [0,0,85,146,199,265,322,350,386,402,419,442],
        [65,0,85,146,199,265,322,350,386,402,419,442],
        [146,0,85,146,199,265,322,350,386,402,419,442],
        [182,0,85,146,199,265,322,350,386,402,420,442],
        [226,0,85,146,199,265,322,350,386,402,420,442],
        [274,0,85,146,199,265,322,350,386,402,420,442]
      ]],
      [353,298,[
        [0,0,60,94,149,193,244,263,280,295,318,353],
        [69,0,60,94,149,193,244,263,280,295,318,353],
        [173,0,60,94,131,171,237,263,280,295,313,353],
        [209,0,60,94,131,171,237,263,280,295,313,353],
        [250,0,60,94,131,171,237,263,280,295,313,353],
        [298,0,60,94,131,171,237,263,280,295,313,353]
      ]],
      [269,305,[
        [0,0,49,76,121,157,179,190,197,205,222,269],
        [67,0,49,76,121,157,179,190,197,205,222,269],
        [171,0,49,76,99,125,163,180,191,206,223,269],
        [206,0,49,76,99,125,163,180,191,206,223,269],
        [254,0,49,76,99,125,163,180,191,206,223,269],
        [305,0,49,76,99,125,163,180,191,206,223,269]
      ]],
      [269,305,[
        [0,0,48,75,102,115,121,131,154,179,208,244,265,294],
        [68,0,48,75,88,111,140,156,172,197,218,246,265,294],
        [143,0,48,75,94,130,145,164,187,218,246,257,265,294],
        [169,0,48,75,94,141,157,179,205,227,248,259,265,294],
        [185,0,48,75,94,143,158,179,205,228,251,264,268,294],
        [216,0,48,75,94,143,158,179,202,220,243,253,264,294],
        [251,0,48,75,98,121,135,145,154,162,171,182,192,269],
        [305,0,48,65,72,78,86,101,138,150,160,171,191,269]
      ]],
      [249,305,[
        [0,-60,-32,-12,6,105,123,136,151,163,191,210,232,249],
        [68,-60,-32,-12,6,77,106,121,141,161,191,210,232,249],
        [143,-60,-30,-16,2,58,65,73,87,104,124,161,185,249],
        [169,-60,-30,-16,2,58,65,73,87,104,124,161,185,249],
        [185,-60,-30,-16,2,58,65,73,87,104,124,159,185,249],
        [216,-60,-30,-16,2,58,65,73,87,104,124,156,185,249],
        [253,-60,-30,-16,2,61,84,95,106,114,124,141,154,249],
        [305,-60,-30,-16,2,61,70,93,107,114,124,151,179,249]
      ]]
    ],
    browntrout:[
      [418,177,[
        [0,0,50,90,148,180,213,254,290,335,378,418],
        [43,0,50,90,148,180,213,254,290,335,378,418],
        [88,0,50,90,148,188,230,279,318,350,378,418],
        [107,0,50,90,148,188,230,279,318,350,378,418],
        [139,0,50,90,148,188,230,279,318,350,378,418],
        [177,0,50,90,148,188,230,279,318,350,378,418]
      ]],
      [341,234,[
        [0,0,39,61,93,105,137,169,193,232,273,341],
        [53,0,39,61,93,105,137,169,193,232,273,341],
        [115,0,39,61,93,118,148,177,205,237,273,341],
        [138,0,39,61,93,118,148,177,205,237,273,341],
        [186,0,39,61,93,118,148,177,205,237,273,341],
        [234,0,39,61,93,118,148,177,205,237,273,341]
      ]],
      [251,287,[
        [0,0,39,62,81,93,123,159,172,185,196,251],
        [60,0,39,62,81,93,123,159,172,185,196,251],
        [137,0,39,62,76,89,103,114,129,144,158,251],
        [163,0,39,62,76,89,103,114,129,144,158,251],
        [233,0,39,62,76,89,103,114,129,144,158,251],
        [287,0,39,62,76,89,103,114,129,144,158,251]
      ]],
      // Keep the crown above the near eye on a continuous curve as
      // the flank folds behind it. The dorsal fin stays farther back.
      [251,287,[
        [0,0,43,63,90,107,124,146,162,177,194,216,231,243,251],
        [61,0,43,63,82,126,149,163,174,185,201,216,231,243,259],
        [90,0,43,63,82,106,123,138,152,166,184,207,226,236,269],
        [116,0,43,63,91,107,119,130,147,169,198,225,236,242,275],
        [137,0,43,63,91,108,123,140,158,177,206,231,242,249,276],
        [161,0,43,63,91,107,123,140,158,174,207,231,241,248,276],
        [203,0,43,63,91,113,133,146,158,171,203,225,236,244,265],
        [237,0,13,27,43,77,104,114,130,151,171,192,206,227,251],
        [287,0,13,27,43,57,88,112,122,130,151,181,206,227,251]
      ]],
      [248,294,[
        [0,-54,-35,-15,16,97,124,143,157,170,184,200,215,229,248],
        [60,-54,-35,-15,16,97,124,143,157,170,184,200,215,229,248],
        [88,-54,-35,-15,12,44,62,75,91,108,124,151,177,192,248],
        [113,-54,-35,-15,1,36,48,60,66,81,124,160,181,192,248],
        [135,-54,-35,-15,1,36,48,56,66,80,124,160,181,198,248],
        [151,-54,-35,-15,1,36,48,56,66,80,124,160,181,202,248],
        [208,-54,-35,-15,1,36,48,56,66,80,124,160,181,192,248],
        [252,-54,-35,-15,1,42,77,92,104,117,131,157,173,204,248],
        [294,-54,-35,-15,1,25,54,80,93,117,131,157,182,206,248]
      ]]
    ]
  };
  function portraitView([width,height,rows]){
    const points=[];
    for(const [y,...xs] of rows)for(const x of xs)points.push(x/width,y/height);
    return points;
  }
  function portraitPair(a,b){
    const rows=a[2],columns=rows[0].length-1,faces=[];
    for(let r=1;r<rows.length;r++)for(let c=1;c<columns;c++){
      const i=(r-1)*columns+c-1;
      faces.push(i,i+1,i+columns,i+1,i+columns+1,i+columns);
    }
    return [portraitView(a),portraitView(b),faces];
  }
  const portraitTurns={};
  for(const [id,[side,slant,near,cheek,front]] of Object.entries(portraitRows)){
    portraitTurns[id]=[portraitPair(side,slant),portraitPair(slant,near),portraitPair(cheek,front)];
  }
  const pairedTurn=new Set(Object.keys(finLandmarks));
  const turnSurfaces = {
    itachizame:{
      "0":[
        .0015,.1191,.0829,.21,.1427,.3255,.1976,.444,.2198,.4412,.2404,.4274,.2592,.4113,.2716,.3864,.2757,.3598,.2745,.332,
        .2959,.328,.314,.352,.3328,.3766,.3917,.3478,.4453,.3125,.4954,.2736,.5255,.1869,.532,.0941,.5353,.0053,.5906,.0674,
        .6277,.1489,.6672,.2288,.727,.2438,.7808,.2693,.8328,.304,.8959,.3589,.9529,.4151,.9973,.484,.997,.5255,.9873,.5658,
        .9717,.604,.9536,.6519,.9341,.7002,.9017,.74,.8606,.7688,.8172,.7931,.7653,.8089,.7633,.8104,.7611,.8114,.7587,.812,
        .7549,.8135,.7509,.8147,.7469,.8158,.7427,.819,.7372,.8193,.7316,.8193,.6903,.8825,.6516,.9531,.5966,.9918,.6054,.9359,
        .6173,.8795,.6181,.8239,.5498,.8126,.4873,.7897,.434,.7519,.4067,.7572,.3806,.7877,.3484,.788,.3531,.7568,.357,.7248,
        .3482,.6942,.3145,.6603,.2816,.6847,.255,.676,.2585,.6596,.2573,.6428,.2498,.628,.2372,.6076,.2164,.5974,.1949,.604,
        .1587,.703,.1179,.8012,.0663,.86,.0832,.7566,.0953,.6523,.099,.548,.0701,.4036,.0402,.2596,.18,.53,.3,.54,
        .42,.53,.54,.5,.65,.46,.77,.56,.91,.48,.97,.48,.95,.62,.88,.65,.78,.66,.69,.74,
        .58,.7,.58,.17,.12,.49,.14,.66
      ],
      "1":[
        .0018,.2026,.0706,.2673,.1178,.3576,.1618,.4489,.18,.4422,.1948,.4285,.2054,.4114,.2166,.3867,.216,.3594,.2236,.3348,
        .2407,.3424,.2536,.3577,.2673,.3701,.3089,.3421,.3494,.3123,.3909,.2822,.4266,.1934,.4396,.0978,.438,.0034,.5018,.0508,
        .543,.1279,.5873,.2016,.667,.2146,.7448,.2399,.8127,.2823,.8859,.3266,.9536,.3817,.9979,.453,.9888,.5062,.9662,.555,
        .9376,.6007,.9175,.6526,.8873,.6995,.8455,.7342,.8224,.7503,.7995,.7647,.7764,.7772,.7765,.8391,.7713,.9011,.7423,.9362,
        .7197,.8933,.6945,.8516,.6673,.8114,.6376,.8117,.6103,.8195,.58,.8212,.5109,.8723,.452,.9479,.3783,.9899,.3969,.9264,
        .4181,.8632,.4309,.7984,.3901,.779,.3531,.7515,.3182,.7215,.2995,.7328,.2817,.7481,.26,.7543,.2585,.7287,.265,.7015,
        .2636,.6736,.2506,.6471,.229,.651,.2054,.6673,.2001,.6486,.2019,.6273,.1951,.6074,.1855,.5929,.1719,.5838,.1582,.5925,
        .1335,.6688,.1054,.7443,.0656,.7886,.0759,.7084,.085,.6279,.0801,.547,.0602,.4306,.0386,.3137,.15,.53,.27,.53,
        .39,.52,.5,.48,.59,.45,.62,.56,.83,.45,.96,.46,.93,.58,.81,.63,.65,.66,.56,.72,
        .46,.67,.47,.17,.1,.48,.11,.65
      ],
      "2":[
        .0078,.2414,.071,.2874,.1165,.3551,.1492,.4291,.1622,.423,.1725,.4122,.1806,.3996,.1885,.3861,.1892,.3696,.1918,.3535,
        .2039,.347,.2165,.3505,.2278,.3536,.2638,.3189,.3019,.2864,.3353,.2516,.3629,.1712,.3764,.087,.3778,.0032,.4461,.0438,
        .4918,.1172,.5366,.1904,.6173,.205,.6936,.2349,.767,.2717,.8509,.3125,.9324,.3568,.9995,.4172,.9861,.477,.9572,.5322,
        .9212,.5828,.8988,.6302,.8678,.6729,.8302,.7102,.8214,.7154,.8141,.7225,.8068,.7293,.8511,.8042,.8816,.8862,.8868,.9713,
        .8187,.9253,.7524,.8573,.678,.7989,.5805,.8233,.4778,.8272,.3796,.8032,.2867,.8589,.2,.9405,.1094,.9905,.1554,.903,
        .2088,.8186,.2623,.7357,.2493,.7211,.236,.7068,.2246,.6911,.2078,.6702,.1832,.6647,.1837,.6401,.1837,.6359,.1836,.6316,
        .1833,.6274,.1803,.6209,.1778,.6143,.174,.6083,.174,.6083,.174,.6083,.174,.6083,.1701,.5994,.1627,.5929,.1545,.5899,
        .1265,.6436,.0941,.6947,.0497,.7348,.0565,.6697,.0727,.6011,.074,.5319,.057,.4311,.0403,.3308,.15,.51,.22,.51,
        .3,.5,.38,.46,.45,.43,.48,.54,.71,.44,.94,.43,.89,.55,.7,.6,.55,.66,.44,.73,
        .36,.65,.41,.17,.08,.47,.1,.6
      ],
      "3":[
        .2089,.5672,.2089,.5371,.215,.5085,.2194,.4796,.2238,.457,.2326,.4353,.241,.4136,.2533,.3881,.2682,.3638,.2846,.3403,
        .299,.3265,.3129,.3119,.3277,.2983,.3704,.2655,.4158,.2363,.4525,.1975,.4708,.1325,.483,.0648,.5,.0001,.5223,.0665,
        .5334,.1396,.5575,.2101,.5978,.2409,.6402,.2697,.6799,.3016,.735,.3638,.7722,.4371,.7921,.5168,.7921,.5517,.7921,.5866,
        .7878,.6209,.7818,.6422,.7749,.6633,.7706,.6849,.7733,.6896,.7769,.6938,.7806,.6979,.8734,.7883,.9527,.8916,.9892,1.0009,
        .8968,.9219,.8019,.8464,.6942,.8016,.5775,.8485,.4155,.8425,.2986,.7982,.1884,.855,.092,.9354,-.0008,.9874,.0572,.8806,
        .1324,.7841,.2194,.6991,.2218,.6965,.2243,.694,.2266,.6913,.2334,.6798,.2294,.6676,.2266,.6547,.2256,.6535,.2247,.6524,
        .2237,.6513,.2232,.6485,.2227,.6457,.2223,.6429,.2223,.6382,.2218,.6337,.2194,.6297,.2165,.6264,.2157,.622,.215,.6177,
        .215,.6177,.215,.6177,.215,.6177,.215,.6101,.215,.6026,.2122,.5958,.2091,.587,.2089,.5771,.27,.54,.3,.52,
        .34,.5,.38,.45,.42,.42,.37,.54,.35,.5,.68,.5,.5,.59,.36,.64,.41,.72,.5,.78,
        .3,.68,.5,.15,.25,.54,.26,.61
      ],
      "4":[
        .9974,.2526,.9312,.2942,.8837,.3626,.8437,.4358,.8262,.4413,.8117,.4227,.8005,.402,.8001,.3854,.8016,.3686,.7937,.3547,
        .7818,.3548,.771,.3612,.7606,.3682,.7124,.333,.663,.2911,.6117,.2534,.5817,.1722,.5691,.0867,.565,.0034,.499,.0473,
        .4546,.1221,.411,.1969,.3279,.2285,.2485,.2719,.1754,.3246,.1101,.3718,.0496,.426,.0014,.4899,.0118,.539,.0333,.5847,
        .0602,.6275,.0861,.6747,.1208,.7154,.1649,.7462,.1676,.7505,.1689,.7551,.1678,.7601,.1347,.8329,.1146,.9098,.1178,.9872,
        .1742,.9301,.229,.8687,.2906,.8174,.3839,.8378,.4812,.8318,.5684,.8412,.6279,.9062,.69,.968,.7597,.9899,.7279,.9068,
        .6926,.824,.6728,.7476,.6909,.7305,.7079,.7121,.7231,.6926,.7424,.6652,.7666,.6492,.7932,.6676,.7999,.6658,.8041,.6593,
        .8037,.6519,.8016,.6453,.8003,.6386,.7997,.6318,.7992,.6291,.7988,.6264,.7984,.6238,.8047,.5962,.8217,.5738,.8407,.5912,
        .8605,.6456,.8848,.6992,.9188,.7432,.9134,.6757,.9054,.6069,.9108,.5372,.9336,.4396,.9593,.3432,.85,.53,.77,.54,
        .68,.51,.58,.48,.49,.46,.47,.56,.26,.5,.05,.5,.08,.62,.28,.66,.43,.71,.52,.77,
        .59,.7,.54,.16,.91,.48,.89,.63
      ],
      "5":[
        .9946,.2113,.9285,.2716,.8847,.3557,.8491,.4429,.8284,.4433,.8125,.4285,.8018,.4091,.7965,.3874,.7985,.3649,.7909,.3443,
        .7764,.3479,.7636,.3602,.7509,.3725,.6899,.35,.6302,.3153,.578,.2711,.5523,.1832,.5416,.0926,.5409,.0035,.4774,.0589,
        .4339,.141,.3892,.2218,.3123,.2528,.2399,.2887,.1691,.3302,.1008,.3788,.0362,.4335,.0024,.5106,.0157,.5548,.0334,.598,
        .0578,.6373,.076,.6922,.1131,.736,.1582,.7676,.187,.7824,.2163,.7965,.2455,.8106,.2475,.8613,.252,.9119,.262,.9613,
        .2934,.9419,.3196,.8891,.3473,.838,.3653,.8367,.3836,.8365,.4018,.8362,.4576,.8943,.5094,.9628,.5744,.9894,.556,.9295,
        .5379,.869,.5291,.8083,.5763,.7846,.62,.7562,.66,.7217,.6827,.7105,.7053,.7272,.7291,.7402,.7409,.7227,.7339,.6973,
        .7291,.6713,.7429,.6354,.7718,.6269,.8018,.6469,.8072,.6375,.8062,.6268,.804,.6162,.8137,.5861,.8391,.5723,.8509,.6021,
        .87,.6597,.891,.7167,.9182,.7709,.9225,.707,.9162,.63,.9122,.5528,.9346,.4373,.9615,.322,.85,.53,.73,.54,
        .61,.53,.5,.5,.38,.5,.34,.58,.16,.51,.02,.52,.07,.64,.18,.68,.33,.68,.43,.74,
        .52,.67,.51,.16,.9,.48,.89,.65
      ],
      "6":[
        .9985,.1191,.9171,.21,.8572,.3255,.8024,.444,.7802,.4412,.7596,.4274,.7408,.4113,.7284,.3864,.7243,.3598,.7255,.332,
        .704,.328,.686,.352,.6672,.3766,.6083,.3478,.5547,.3125,.5046,.2736,.4745,.1869,.468,.0941,.4647,.0053,.4094,.0674,
        .3723,.1489,.3328,.2288,.273,.2438,.2192,.2693,.1672,.304,.1041,.3589,.0471,.4151,.0027,.484,.003,.5255,.0127,.5658,
        .0283,.604,.0464,.6519,.0659,.7002,.0983,.74,.1394,.7688,.1828,.7931,.2347,.8089,.2366,.8104,.2389,.8114,.2413,.812,
        .2451,.8135,.2491,.8147,.2531,.8158,.2573,.819,.2628,.8193,.2684,.8193,.3097,.8825,.3484,.9531,.4034,.9918,.3946,.9359,
        .3827,.8795,.3819,.8239,.4501,.8126,.5127,.7897,.5659,.7519,.5933,.7572,.6193,.7877,.6516,.788,.6469,.7568,.643,.7248,
        .6518,.6942,.6855,.6603,.7184,.6847,.745,.676,.7415,.6596,.7427,.6428,.7502,.628,.7628,.6076,.7836,.5974,.8051,.604,
        .8413,.703,.8821,.8012,.9337,.86,.9168,.7566,.9047,.6523,.901,.548,.9299,.4036,.9598,.2596,.82,.53,.7,.54,
        .58,.53,.46,.5,.35,.46,.23,.56,.09,.48,.03,.48,.05,.62,.12,.65,.22,.66,.31,.74,
        .42,.7,.42,.17,.88,.49,.86,.66
      ],
      "3left":[
        .7911,.5672,.7911,.5371,.785,.5085,.7806,.4796,.7762,.457,.7674,.4353,.759,.4136,.7467,.3881,.7318,.3638,.7154,.3403,
        .701,.3265,.6871,.3119,.6723,.2983,.6296,.2655,.5842,.2363,.5475,.1975,.5292,.1325,.517,.0648,.5,.0001,.4777,.0665,
        .4666,.1396,.4425,.2101,.4022,.2409,.3598,.2697,.3201,.3016,.265,.3638,.2278,.4371,.2079,.5168,.2079,.5517,.2079,.5866,
        .2122,.6209,.2182,.6422,.2251,.6633,.2294,.6849,.2267,.6896,.2231,.6938,.2194,.6979,.1265,.7883,.0473,.8916,.0108,1.0009,
        .1032,.9219,.1981,.8464,.3058,.8016,.4225,.8485,.5845,.8425,.7014,.7982,.8116,.855,.908,.9354,1.0008,.9874,.9428,.8806,
        .8676,.7841,.7806,.6991,.7782,.6965,.7757,.694,.7734,.6913,.7665,.6798,.7706,.6676,.7734,.6547,.7744,.6535,.7753,.6524,
        .7763,.6513,.7768,.6485,.7773,.6457,.7778,.6429,.7778,.6382,.7782,.6337,.7806,.6297,.7835,.6264,.7843,.622,.785,.6177,
        .785,.6177,.785,.6177,.785,.6177,.785,.6101,.785,.6026,.7878,.5958,.7909,.587,.7911,.5771,.73,.54,.7,.52,
        .66,.5,.62,.45,.58,.42,.63,.54,.65,.5,.32,.5,.5,.59,.64,.64,.59,.72,.5,.78,
        .7,.68,.5,.15,.75,.54,.74,.61
      ]
    },
    itachizameTriangles:{
      "0":[
        77,72,0,72,57,48,14,13,18,71,57,72,71,63,57,63,71,70,77,76,72,57,56,48,17,14,18,23,19,24,18,1,0,9,1,18,
        25,19,18,19,25,24,47,46,39,10,9,18,13,10,18,23,22,19,63,62,57,2,1,9,76,73,72,74,73,76,12,11,13,11,10,13,
        17,16,14,16,15,14,52,49,48,43,42,41,20,22,21,22,20,19,60,58,61,62,58,57,58,62,61,53,52,48,56,53,48,55,53,56,
        46,44,39,45,44,46,68,67,63,59,58,60,5,2,9,5,4,2,65,64,66,67,64,63,69,63,70,69,68,63,4,3,2,52,50,49,
        51,50,52,8,5,9,75,74,76,6,8,7,8,6,5,53,55,54,44,43,41,64,67,66,31,30,29,37,35,38,37,36,35,44,40,39,
        47,39,48,40,44,41,39,33,32,38,33,39,38,34,33,35,34,38,36,37,40,30,31,86,40,38,39,40,37,38,36,40,41,42,36,41,
        29,85,28,28,85,27,85,26,27,86,85,29,91,21,82,83,89,82,86,31,32,85,84,26,84,85,86,84,83,24,12,13,79,80,13,14,
        13,80,79,19,17,18,17,19,91,83,88,89,83,23,24,1,76,77,1,77,0,30,86,29,84,25,26,25,84,24,49,47,48,81,91,82,
        84,87,83,87,88,83,87,35,88,33,87,32,87,86,32,87,84,86,22,83,82,22,23,83,21,22,82,61,62,79,60,80,54,80,60,79,
        60,61,79,1,2,76,73,71,72,81,16,91,16,17,91,15,80,14,15,81,80,15,16,81,42,43,88,45,46,89,34,87,33,87,34,35,
        91,20,21,19,20,91,58,56,57,55,60,54,2,92,76,89,90,82,90,81,82,81,90,80,80,53,54,90,53,80,53,90,52,44,45,89,
        88,44,89,43,44,88,35,36,88,36,42,88,4,67,68,66,67,79,62,65,79,65,66,79,59,55,56,55,59,60,58,59,56,7,12,79,
        7,11,12,11,7,10,78,4,68,46,51,89,51,90,89,90,51,52,67,5,79,5,67,4,64,62,63,64,65,62,69,78,68,71,93,70,
        93,69,70,69,93,78,73,93,71,93,73,74,78,3,4,3,92,2,3,78,92,50,46,47,50,51,46,49,50,47,10,8,9,7,8,10,
        78,75,92,93,75,78,75,93,74,92,75,76,6,7,79,5,6,79
      ],
      "1":[
        76,72,0,72,71,48,19,24,23,24,19,25,31,29,39,19,26,25,43,40,44,73,75,74,76,73,72,75,73,76,22,19,23,30,29,31,
        35,37,36,37,35,34,33,37,34,41,43,42,43,41,40,47,39,48,47,40,39,40,47,44,47,46,44,57,56,48,71,57,48,70,57,71,
        77,76,0,18,1,0,9,1,18,20,22,21,22,20,19,14,16,15,17,16,14,38,31,39,38,32,31,38,33,32,38,37,33,56,49,48,
        53,52,50,53,49,56,49,53,50,57,63,58,63,57,70,54,53,56,52,51,50,46,45,44,62,59,58,2,1,9,2,4,3,13,10,14,
        10,17,14,10,9,18,17,10,18,55,54,56,5,2,6,2,5,4,11,10,13,8,2,9,8,7,6,2,8,6,62,60,59,64,63,70,
        69,64,70,67,64,69,64,67,66,11,13,12,68,67,69,63,62,58,61,60,62,65,64,66,29,28,39,66,61,62,65,66,62,64,62,63,
        64,65,62,57,58,56,58,59,56,42,88,87,24,84,23,84,24,25,36,42,87,88,43,44,43,88,42,84,83,82,83,84,87,88,83,87,
        73,71,72,21,22,82,22,84,82,84,22,23,91,21,82,29,85,28,28,85,27,85,26,27,85,84,25,26,85,25,33,34,87,32,33,87,
        34,35,87,35,36,87,36,41,42,41,37,40,37,41,36,47,50,46,92,75,76,75,92,78,75,93,74,93,75,78,93,73,74,73,93,71,
        93,70,71,1,77,0,91,20,21,20,91,19,16,91,15,19,17,18,91,17,19,16,17,91,30,86,29,86,85,29,85,86,84,86,30,31,
        84,86,87,86,32,87,32,86,31,40,38,39,37,38,40,49,47,48,47,49,50,12,80,79,53,90,52,80,90,53,69,93,78,93,69,70,
        92,3,78,80,13,14,13,80,12,6,7,79,7,12,79,80,54,79,54,80,53,51,90,46,90,51,52,50,51,46,90,45,46,83,81,82,
        90,81,83,81,90,80,81,91,82,91,81,15,81,14,15,81,80,14,78,4,79,3,4,78,2,92,76,2,3,92,77,2,76,1,2,77,
        59,55,56,89,90,83,89,45,90,89,83,88,89,88,44,45,89,44,61,66,79,5,6,79,4,5,79,7,11,12,10,11,7,10,8,9,
        8,10,7,60,55,59,55,60,54,54,60,79,60,61,79,68,69,78,66,67,79,67,78,79,67,68,78
      ],
      "2":[
        47,39,48,47,44,39,44,43,39,47,46,44,46,45,44,29,28,38,38,27,39,28,27,38,24,23,19,17,10,18,37,29,38,43,40,39,
        41,40,43,37,30,29,25,19,18,25,24,19,23,22,19,13,10,17,33,32,37,35,33,37,32,31,37,31,30,37,61,70,62,70,63,62,
        76,75,73,72,49,48,0,72,48,73,72,0,54,56,55,56,71,70,16,15,14,13,16,14,16,13,17,22,20,19,20,22,21,61,59,70,
        68,67,70,50,72,71,56,50,71,72,50,49,58,57,70,59,58,70,75,74,73,5,2,6,12,11,13,42,41,43,13,11,10,2,7,6,
        50,56,54,66,64,63,65,64,66,63,64,62,64,65,62,50,52,51,52,50,53,60,59,61,4,3,2,66,63,70,67,66,70,76,73,0,
        77,76,0,10,0,18,70,71,73,36,35,37,10,9,0,9,1,0,1,9,8,71,72,73,56,57,55,57,56,70,11,8,10,1,7,2,
        7,1,8,53,50,54,57,58,55,58,59,55,59,60,55,74,70,73,5,4,2,60,61,62,33,35,34,8,9,10,1,77,0,77,1,2,
        43,89,88,89,43,44,19,17,18,45,89,44,29,85,28,27,85,26,85,27,28,23,24,84,24,86,84,45,90,89,89,90,88,90,83,88,
        51,45,46,51,90,45,87,86,42,87,43,88,87,42,43,86,87,84,83,87,88,87,83,84,36,41,42,86,36,42,36,37,41,40,38,39,
        40,37,38,37,40,41,30,86,85,29,30,85,86,25,85,24,25,86,85,25,26,22,23,84,21,22,84,90,80,83,49,47,48,90,54,55,
        35,86,34,35,36,86,86,33,34,32,33,86,31,32,86,30,31,86,15,91,21,91,17,19,79,80,90,83,82,84,15,82,14,82,21,84,
        82,15,21,75,76,92,91,16,17,16,91,15,20,91,19,91,20,21,2,3,92,80,81,83,81,82,83,12,81,80,81,12,13,81,13,14,
        82,81,14,7,79,6,79,7,80,7,12,80,11,7,8,7,11,12,77,2,92,76,77,92,93,68,70,53,54,90,50,51,46,50,46,47,
        49,50,47,79,5,6,3,78,92,78,75,92,78,67,68,67,78,79,79,60,62,60,79,90,60,90,55,66,67,79,74,93,70,93,74,75,
        51,52,90,52,53,90,4,5,79,78,4,79,4,78,3,69,93,75,78,69,75,93,69,68,69,78,68,65,79,62,65,66,79
      ],
      "3":[
        40,43,39,40,41,43,47,48,39,43,47,39,16,17,14,27,38,39,17,13,14,44,47,43,47,44,46,20,21,22,49,72,48,49,50,72,
        15,16,14,19,20,22,19,25,18,25,19,24,23,19,22,19,23,24,27,28,38,28,29,38,30,37,38,29,30,38,37,30,31,73,76,72,
        44,45,46,32,37,31,32,36,37,36,32,33,10,13,17,10,17,18,9,10,18,73,75,76,75,73,74,11,12,13,68,69,67,58,59,71,
        50,58,72,62,63,70,59,60,70,57,50,54,57,58,50,55,57,54,56,57,55,61,62,70,60,61,70,6,2,5,41,42,43,10,11,13,
        2,6,7,63,64,66,64,65,66,52,53,50,51,52,50,72,76,0,35,33,34,35,36,33,3,4,2,71,59,70,58,71,72,63,66,70,
        76,77,0,48,72,0,9,18,0,1,9,0,50,53,54,2,7,1,2,4,5,1,8,9,7,8,1,73,70,74,69,75,74,71,73,72,
        71,70,73,69,93,67,93,66,67,66,93,70,69,68,75,61,57,56,58,60,59,8,10,9,63,62,56,57,60,58,57,61,60,62,61,56,
        64,63,56,2,77,76,77,1,0,77,2,1,38,40,39,81,82,14,43,42,87,42,86,87,16,91,17,13,81,14,83,82,81,21,82,22,
        21,20,91,80,79,90,80,83,81,83,80,90,53,90,54,47,49,48,49,47,46,50,49,46,85,24,86,85,27,26,24,84,86,86,84,87,
        82,84,22,84,83,87,83,84,82,16,15,91,82,15,14,15,21,91,21,15,82,17,19,18,91,19,17,20,19,91,40,37,41,37,40,38,
        83,88,87,88,83,90,88,43,87,4,79,5,4,78,79,90,55,54,79,55,90,79,6,5,80,6,79,51,50,46,25,85,26,85,25,24,
        84,23,22,23,84,24,42,33,86,34,33,42,36,42,41,37,36,41,85,28,27,29,28,85,30,29,85,31,30,86,30,85,86,12,6,80,
        6,12,7,13,12,81,12,80,81,89,88,90,89,44,43,88,89,43,92,2,76,78,67,79,53,52,90,52,51,90,45,51,46,51,45,90,
        45,89,90,89,45,44,35,34,42,36,35,42,32,31,86,33,32,86,10,8,7,92,3,2,4,3,78,3,92,78,92,75,78,75,92,76,
        56,55,79,12,11,7,11,10,7,67,66,79,66,56,79,70,93,74,93,69,74,75,68,78,68,67,78,66,65,56,65,64,56
      ],
      "4":[
        1,18,0,57,72,48,14,17,18,72,73,0,73,77,0,22,19,20,39,47,48,21,22,20,19,23,24,22,23,19,40,47,39,14,16,17,
        15,16,14,8,2,3,13,14,18,31,32,39,25,19,24,40,46,47,46,43,44,43,46,40,54,49,53,49,57,48,49,54,57,57,71,72,
        5,8,3,2,9,1,8,9,2,1,9,18,76,74,75,73,76,77,74,76,73,30,31,29,43,41,42,41,43,40,52,50,51,49,50,53,
        50,52,53,32,38,39,33,38,32,54,56,57,56,54,55,58,71,57,5,6,8,10,13,18,9,10,18,67,68,69,45,46,44,70,64,69,
        13,11,12,10,11,13,4,5,3,34,37,33,65,67,69,64,65,69,70,63,64,58,63,71,63,70,71,59,61,62,63,59,62,65,66,67,
        59,60,61,59,63,58,29,31,39,6,7,8,37,38,33,67,66,62,37,34,35,36,37,35,63,65,64,66,65,62,65,63,62,59,58,57,
        74,93,75,77,1,0,17,19,18,19,17,91,20,19,91,77,2,1,55,80,79,21,20,91,84,23,83,23,84,24,86,87,32,84,87,86,
        87,88,42,87,84,83,88,87,83,17,16,91,16,15,91,2,92,3,80,54,53,54,80,55,13,80,14,13,12,79,80,13,79,21,82,22,
        82,21,91,23,82,83,82,23,22,81,15,14,80,81,14,15,81,91,81,82,91,82,81,83,31,86,32,84,25,24,43,88,44,88,43,42,
        81,90,83,90,81,80,90,80,53,47,49,48,67,62,79,62,61,79,71,73,72,75,93,69,93,74,73,71,93,73,78,75,69,78,92,75,
        92,78,3,76,2,77,76,92,2,92,76,75,30,29,86,31,30,86,29,85,86,85,84,86,85,25,84,89,90,51,88,89,44,89,88,83,
        90,89,83,52,90,53,90,52,51,50,46,51,46,50,47,50,49,47,87,33,32,38,40,39,56,55,79,61,56,79,12,6,79,6,5,79,
        10,9,8,68,78,69,85,28,27,28,85,29,26,85,27,85,26,25,46,45,51,45,89,51,89,45,44,35,34,87,34,33,87,41,36,42,
        36,87,42,36,35,87,93,70,69,70,93,71,60,56,61,68,4,78,78,4,3,4,68,67,4,67,79,5,4,79,38,37,40,37,41,40,
        37,36,41,56,59,57,60,59,56,7,10,8,7,11,10,7,6,12,11,7,12
      ],
      "5":[
        72,77,0,57,72,48,57,71,72,63,71,57,13,14,18,73,77,72,73,76,77,1,2,9,1,18,0,1,9,18,19,23,24,63,70,71,
        62,63,57,76,74,75,74,76,73,5,8,9,3,4,2,2,4,9,4,5,9,25,19,24,25,26,18,19,25,18,47,39,40,46,47,40,
        56,57,48,55,56,54,52,53,48,53,56,48,56,53,54,15,16,14,14,17,18,16,17,14,22,23,19,69,70,63,58,62,57,62,58,61,
        6,8,5,8,6,7,68,69,67,58,60,61,50,51,52,44,46,40,22,20,21,20,22,19,11,12,13,59,60,58,49,52,48,49,50,52,
        44,45,46,41,42,43,64,69,63,69,64,67,9,10,18,10,13,18,10,11,13,44,41,43,64,66,67,30,31,29,38,35,37,37,35,36,
        39,47,48,35,38,39,41,44,40,64,65,66,34,35,39,33,39,32,33,34,39,30,86,31,39,38,40,38,37,40,41,37,36,37,41,40,
        42,41,36,31,86,32,89,83,82,71,73,72,75,93,78,93,73,71,92,75,78,92,76,75,76,92,2,77,1,0,76,1,77,1,76,2,
        5,67,79,3,92,78,92,3,2,28,85,29,26,85,27,85,28,27,85,30,29,30,85,86,83,84,24,84,85,26,85,84,86,90,89,82,
        88,83,89,23,83,24,70,93,71,62,61,79,74,93,75,93,74,73,4,67,5,4,3,78,25,84,26,84,25,24,81,90,82,81,91,15,
        21,81,82,91,81,21,51,46,89,90,51,89,51,90,52,90,53,52,91,16,15,17,19,18,17,91,19,17,16,91,87,84,83,88,87,83,
        86,87,32,84,87,86,83,22,82,23,22,83,22,21,82,93,69,78,70,69,93,56,58,57,67,66,79,66,62,79,6,5,79,7,6,79,
        13,12,79,12,7,79,68,4,78,4,68,67,69,68,78,61,60,79,80,15,14,80,81,15,13,80,14,53,80,54,80,55,54,81,80,90,
        80,53,90,80,13,79,60,80,79,80,60,55,50,47,46,51,50,46,44,88,89,44,43,88,43,42,88,42,36,88,20,91,21,91,20,19,
        66,65,62,12,11,7,59,58,56,55,59,56,60,59,55,47,49,48,50,49,47,46,45,89,45,44,89,62,64,63,65,64,62,10,8,7,
        11,10,7,8,10,9,36,35,88,35,87,88,35,34,87,87,33,32,34,33,87
      ]
    },
    shumokuzame:{
      "0":[
        .0015,.2564,.1047,.3228,.1825,.4258,.2531,.5338,.2776,.5288,.298,.514,.3099,.4906,.311,.4685,.3064,.4467,.3021,.4256,
        .3243,.4264,.3408,.4442,.3543,.4639,.4096,.445,.4674,.4066,.5263,.3719,.5551,.2503,.5482,.1239,.523,.0009,.6078,.1004,
        .6579,.2313,.7071,.3618,.7786,.4062,.8443,.4611,.9159,.5031,.9301,.5089,.9448,.5062,.9586,.5001,.9811,.5097,.9918,.5338,
        .9982,.5594,.9967,.5904,.9834,.6182,.9586,.6319,.9401,.6233,.9198,.621,.9003,.6272,.8685,.6611,.8297,.6882,.7899,.7132,
        .7722,.7234,.7536,.7318,.7347,.7382,.7317,.7401,.7287,.7419,.7255,.7433,.7215,.7444,.7173,.7444,.7132,.7444,.7069,.7551,
        .7015,.7665,.6966,.7781,.6632,.8612,.6187,.9394,.5598,.9891,.5866,.9124,.6071,.8334,.6089,.7555,.5634,.7507,.5204,.7378,
        .4801,.7194,.4478,.7297,.4258,.76,.3942,.775,.3975,.7463,.4,.7168,.3942,.6882,.3675,.6745,.3432,.6799,.3236,.7031,
        .3013,.7074,.304,.6774,.2899,.6507,.2793,.6458,.268,.6431,.2561,.6437,.2139,.7414,.1713,.8403,.1132,.9094,.1382,.8216,
        .1556,.7317,.1623,.6406,.1166,.5007,.0581,.3896,.25,.59,.4,.57,.51,.52,.64,.53,.74,.58,.82,.58,
        .97,.56,.99,.56,.87,.64,.77,.68,.66,.69,.65,.43,.55,.28,.17,.53,.18,.67
      ],
      "1":[
        .0018,.2639,.1037,.3257,.1825,.427,.2474,.5382,.2751,.5437,.3012,.5271,.3158,.5,.3164,.4742,.3116,.449,.3211,.4341,
        .3382,.4461,.352,.4623,.3667,.4776,.4144,.4383,.464,.4011,.5058,.3571,.5238,.239,.5104,.1192,.4825,.0037,.5719,.0921,
        .6244,.2127,.6719,.3347,.7441,.3964,.811,.4639,.8895,.5149,.914,.5095,.936,.5096,.9597,.5024,.9811,.5169,.9918,.5421,
        .9994,.5683,.9972,.5946,.9843,.6177,.9667,.6374,.9443,.6395,.923,.6365,.9,.6404,.8714,.6659,.8469,.6956,.8123,.7087,
        .7833,.7212,.754,.7323,.7246,.746,.7271,.8076,.7367,.8742,.7337,.941,.7048,.9082,.6781,.85,.6439,.7957,.6317,.7789,
        .6121,.7789,.5912,.7788,.5154,.8346,.4501,.9196,.3737,.9937,.3985,.9226,.4442,.8309,.476,.736,.4657,.7273,.4548,.7197,
        .4439,.7116,.4174,.7131,.3961,.7386,.3702,.7578,.3712,.7313,.3757,.7026,.3722,.6739,.3442,.6656,.3241,.6908,.3,.7,
        .3032,.6823,.3,.6644,.2899,.6491,.2809,.646,.2712,.6451,.2614,.6459,.2214,.7258,.1822,.8074,.1246,.8746,.145,.7993,
        .1624,.722,.1689,.6429,.1243,.5075,.0659,.3818,.24,.6,.39,.59,.49,.53,.58,.55,.59,.59,.77,.58,
        .65,.61,.99,.58,.85,.66,.7,.73,.54,.7,.58,.42,.54,.26,.16,.54,.18,.67
      ],
      "2":[
        .0023,.2398,.113,.2986,.1984,.3973,.2734,.5037,.2919,.5026,.3066,.4909,.3161,.4745,.3206,.4501,.3157,.4256,.3108,.4022,
        .335,.4081,.3531,.4276,.3715,.4461,.4149,.4134,.4595,.3783,.507,.3496,.5387,.2343,.5331,.1134,.5117,.0007,.5836,.0892,
        .6206,.2013,.6472,.3165,.702,.3813,.7489,.4531,.7942,.5255,.846,.539,.8997,.5414,.9511,.5255,.9754,.5391,.9908,.5628,
        .9997,.5892,.9982,.6194,.9847,.6465,.9603,.6631,.9367,.6653,.9136,.6595,.8902,.6631,.8625,.6695,.8351,.6758,.8107,.6904,
        .7938,.7054,.7793,.7233,.7654,.742,.8041,.8214,.8367,.9035,.8503,.9905,.8013,.9279,.747,.8612,.6846,.8032,.628,.8037,
        .5695,.8092,.5117,.7949,.4085,.8398,.3149,.9302,.2173,.9894,.2852,.8975,.3516,.8051,.4089,.7141,.4081,.7149,.4073,.7157,
        .4065,.7166,.3952,.7305,.3832,.744,.3694,.7484,.3731,.7177,.378,.6868,.3668,.6606,.3507,.6662,.3373,.6842,.3201,.6964,
        .3175,.6766,.3174,.6552,.3108,.6351,.3037,.62,.2895,.6114,.2734,.6114,.2326,.6823,.1914,.7547,.1332,.8132,.1504,.7429,
        .1674,.6669,.1729,.5892,.1313,.4619,.0698,.349,.26,.56,.38,.55,.46,.49,.52,.55,.49,.55,.67,.56,
        .38,.61,.98,.6,.7,.69,.59,.77,.48,.71,.56,.4,.56,.24,.16,.52,.19,.65
      ],
      "3":[
        -.0007,.5821,.0057,.5471,.027,.5173,.0569,.4964,.0855,.4945,.1116,.506,.1395,.5135,.1771,.514,.214,.5064,.2483,.4921,
        .262,.4921,.2757,.4921,.2891,.4942,.3533,.453,.4006,.3822,.4524,.3162,.4748,.2122,.4842,.1052,.5,.0009,.5238,.1022,
        .5317,.2115,.5558,.3179,.5985,.3741,.6401,.4318,.6769,.4921,.7669,.4939,.8538,.5151,.9404,.4964,.9717,.516,.9926,.5464,
        .9998,.5821,.9881,.6081,.9682,.63,.9422,.6436,.9097,.6425,.8783,.6353,.8469,.6391,.8011,.6436,.7562,.6501,.7109,.6562,
        .7009,.6717,.7014,.6917,.7109,.7096,.7972,.7975,.8856,.8843,.9463,.9893,.8523,.9244,.7485,.8603,.6412,.8036,.5956,.8509,
        .571,.8722,.5,.8642,.3876,.8147,.1965,.8875,.0272,.9893,.1054,.885,.2022,.7951,.296,.7036,.3045,.6906,.3054,.6754,
        .3004,.6607,.2975,.6567,.2939,.6538,.2891,.6526,.2802,.6504,.2711,.6495,.2619,.6492,.2486,.6459,.235,.6436,.2211,.6436,
        .2097,.6436,.1983,.6436,.1871,.6419,.1758,.6388,.1643,.6365,.1531,.634,.1187,.6339,.0854,.6436,.051,.6407,.0388,.6329,
        .027,.6244,.017,.614,.0089,.6045,.0021,.5939,.06,.57,.22,.58,.36,.54,.44,.55,.43,.57,.5,.55,
        .03,.58,.97,.58,.5,.64,.5,.78,.34,.71,.5,.4,.5,.24,.05,.55,.06,.6
      ],
      "4":[
        .9977,.2498,.8978,.303,.8213,.3977,.7547,.4993,.7438,.5001,.735,.4938,.7295,.4844,.7201,.4581,.7231,.4303,.7295,.4031,
        .7088,.4049,.6935,.4256,.6799,.4476,.6378,.4157,.594,.3854,.5519,.3531,.5233,.2386,.5301,.1191,.5545,.0031,.4762,.0905,
        .4331,.2081,.3949,.3274,.3396,.3872,.2846,.4486,.236,.5146,.1745,.5181,.118,.5431,.0584,.5306,.0294,.544,.0104,.5715,
        .0006,.6031,.0039,.6274,.0164,.6488,.0347,.6656,.0702,.6694,.1031,.6565,.1379,.6559,.1794,.6569,.2191,.6642,.2497,.6906,
        .2619,.7041,.2734,.7186,.2811,.7344,.2345,.8135,.1882,.8933,.1542,.9781,.2082,.9392,.2784,.8677,.3528,.8007,.4077,.8067,
        .4654,.8132,.5223,.8031,.6136,.8276,.6923,.9073,.7734,.9836,.7336,.8962,.6776,.8112,.6285,.7257,.6339,.7197,.6382,.7127,
        .6425,.7058,.6546,.7094,.666,.724,.6799,.736,.683,.7109,.682,.6846,.6827,.6594,.6919,.649,.7038,.6639,.7173,.6757,
        .7201,.6621,.7201,.6476,.7242,.6344,.7299,.6204,.7398,.6104,.7518,.6156,.7795,.6877,.8119,.7582,.8556,.8031,.8369,.7315,
        .8289,.6579,.8311,.5844,.8778,.4652,.9363,.3593,.75,.56,.63,.55,.56,.49,.49,.54,.52,.55,.36,.54,
        .61,.6,.02,.6,.32,.66,.47,.77,.54,.7,.49,.4,.49,.24,.85,.49,.82,.64
      ],
      "5":[
        .9982,.2909,.8979,.3431,.8197,.4327,.7491,.5278,.7324,.5265,.7183,.5176,.707,.5047,.698,.4805,.6992,.4544,.7056,.429,
        .6865,.4209,.6642,.4437,.6439,.4668,.5928,.4276,.5416,.3893,.5091,.3343,.5002,.2228,.5118,.1109,.5386,.0029,.4495,.0912,
        .3926,.2112,.3443,.3343,.2644,.4059,.1847,.4783,.0895,.5141,.0698,.5207,.0501,.5176,.0298,.5224,.0175,.54,.01,.5603,
        .0018,.5803,.0008,.6067,.0129,.6299,.0298,.6504,.0513,.6574,.0729,.6513,.0965,.6515,.1314,.672,.1641,.6961,.2018,.71,
        .2259,.721,.2489,.7351,.2711,.7485,.2556,.8047,.2417,.8616,.2382,.9201,.2728,.8852,.308,.83,.3472,.7781,.3606,.7721,
        .3755,.7758,.3912,.7775,.4675,.8416,.5377,.928,.6179,.9911,.5765,.91,.5373,.8272,.5038,.7426,.5214,.7318,.5394,.721,
        .5561,.7088,.5794,.7144,.5993,.74,.6263,.7574,.6257,.7291,.6227,.7,.6284,.6716,.6545,.6548,.6756,.6735,.7,.6918,
        .706,.6791,.7049,.6614,.7105,.6447,.7209,.6339,.736,.6331,.7479,.642,.7772,.7173,.8108,.7911,.8614,.852,.8453,.7838,
        .8354,.7128,.8285,.642,.874,.515,.9363,.4041,.76,.59,.61,.58,.51,.53,.42,.55,.4,.58,.23,.57,
        .27,.6,.01,.58,.16,.66,.3,.73,.44,.7,.43,.42,.47,.24,.84,.54,.82,.66
      ],
      "6":[
        .9985,.2564,.8953,.3228,.8175,.4258,.7469,.5338,.7224,.5288,.702,.514,.6901,.4906,.689,.4685,.6936,.4467,.6978,.4256,
        .6757,.4264,.6592,.4442,.6457,.4639,.5905,.445,.5326,.4066,.4737,.3719,.4449,.2503,.4518,.1239,.477,.0009,.3922,.1004,
        .3421,.2313,.2929,.3618,.2214,.4062,.1557,.4611,.0841,.5031,.0699,.5089,.0552,.5062,.0414,.5001,.0189,.5097,.0082,.5338,
        .0018,.5594,.0033,.5904,.0166,.6182,.0414,.6319,.0599,.6233,.0802,.621,.0997,.6272,.1315,.6611,.1703,.6882,.2101,.7132,
        .2278,.7234,.2464,.7318,.2653,.7382,.2683,.7401,.2713,.7419,.2745,.7433,.2785,.7444,.2827,.7444,.2868,.7444,.2931,.7551,
        .2985,.7665,.3034,.7781,.3368,.8612,.3813,.9394,.4402,.9891,.4134,.9124,.3929,.8334,.3911,.7555,.4366,.7507,.4796,.7378,
        .5199,.7194,.5522,.7297,.5742,.76,.6058,.775,.6025,.7463,.6,.7168,.6058,.6882,.6325,.6745,.6568,.6799,.6764,.7031,
        .6987,.7074,.696,.6774,.7101,.6507,.7207,.6458,.732,.6431,.7439,.6437,.7861,.7414,.8287,.8403,.8868,.9094,.8618,.8216,
        .8444,.7317,.8377,.6406,.8834,.5007,.9419,.3896,.75,.59,.6,.57,.49,.52,.36,.53,.26,.58,.18,.58,
        .03,.56,.01,.56,.13,.64,.23,.68,.34,.69,.35,.43,.45,.28,.83,.53,.82,.67
      ],
      "3left":[
        1.0007,.5821,.9943,.5471,.973,.5173,.9431,.4964,.9145,.4945,.8884,.506,.8605,.5135,.8229,.514,.786,.5064,.7517,.4921,
        .738,.4921,.7243,.4921,.7109,.4942,.6467,.453,.5994,.3822,.5476,.3162,.5252,.2122,.5158,.1052,.5,.0009,.4762,.1022,
        .4683,.2115,.4442,.3179,.4015,.3741,.3599,.4318,.3231,.4921,.2331,.4939,.1462,.5151,.0597,.4964,.0283,.516,.0074,.5464,
        .0002,.5821,.0119,.6081,.0318,.63,.0578,.6436,.0903,.6425,.1217,.6353,.1531,.6391,.1989,.6436,.2437,.6501,.2891,.6562,
        .2991,.6717,.2986,.6917,.2891,.7096,.2028,.7975,.1144,.8843,.0537,.9893,.1477,.9244,.2515,.8603,.3588,.8036,.4044,.8509,
        .429,.8722,.5,.8642,.6124,.8147,.8035,.8875,.9728,.9893,.8946,.885,.7978,.7951,.7039,.7036,.6955,.6906,.6946,.6754,
        .6996,.6607,.7025,.6567,.7061,.6538,.7109,.6526,.7198,.6504,.7289,.6495,.7381,.6492,.7514,.6459,.765,.6436,.7789,.6436,
        .7903,.6436,.8017,.6436,.8129,.6419,.8242,.6388,.8357,.6365,.8469,.634,.8813,.6339,.9145,.6436,.949,.6407,.9612,.6329,
        .973,.6244,.983,.614,.9911,.6045,.9979,.5939,.94,.57,.78,.58,.64,.54,.56,.55,.57,.57,.5,.55,
        .97,.58,.03,.58,.5,.64,.5,.78,.66,.71,.5,.4,.5,.24,.95,.55,.94,.6
      ]
    },
    shumokuzameTriangles:{
      "0":[
        83,78,0,83,82,78,8,2,9,82,79,78,17,13,18,5,8,7,18,1,0,9,1,18,2,1,9,52,46,45,20,22,21,22,27,23,
        27,22,20,25,27,26,25,24,23,27,25,23,45,33,32,33,37,34,68,63,69,6,5,7,3,2,8,51,46,52,38,33,45,33,38,37,
        11,10,13,10,9,18,13,10,18,12,11,13,19,27,20,28,19,18,19,28,27,5,4,8,4,3,8,80,79,82,81,80,82,14,13,17,
        16,14,17,44,41,40,37,35,34,36,35,37,78,77,54,77,63,54,63,77,69,77,76,69,15,14,16,43,41,44,63,62,54,62,55,54,
        62,60,55,62,61,60,58,57,56,59,58,56,59,56,55,60,59,55,48,47,50,47,51,50,51,47,46,73,70,74,71,70,72,70,73,72,
        76,70,69,75,70,76,74,70,75,68,64,63,64,68,67,66,65,67,65,64,67,53,52,45,40,39,45,49,48,50,44,40,45,43,42,41,
        39,38,45,53,45,54,15,16,96,70,71,69,43,44,46,43,47,42,46,44,45,38,92,37,91,31,32,31,91,30,91,29,30,2,97,82,
        34,26,91,83,1,82,1,2,82,1,83,0,55,53,54,26,27,91,89,93,88,93,89,40,89,22,23,21,22,88,22,89,88,33,91,32,
        33,34,91,68,5,67,66,67,85,16,20,96,67,6,85,5,6,67,11,6,7,3,84,97,2,3,97,84,81,97,98,81,84,97,81,82,
        13,86,85,53,56,52,56,53,55,94,51,52,51,94,50,91,28,29,27,28,91,93,48,88,10,8,9,8,10,7,10,11,7,12,13,85,
        6,12,85,12,6,11,19,16,17,16,19,20,19,17,18,72,4,5,3,4,84,71,68,69,68,71,5,71,72,5,80,81,98,76,80,98,
        75,98,84,75,76,98,86,60,85,14,86,13,95,21,88,20,95,96,95,20,21,48,49,88,49,94,88,94,49,50,41,93,40,42,48,93,
        41,42,93,89,39,40,90,89,23,90,39,89,39,90,38,24,90,23,34,35,26,35,25,26,25,35,24,35,36,24,4,74,84,74,75,84,
        80,77,79,77,80,76,79,77,78,61,66,85,60,61,85,14,15,86,95,15,96,15,95,86,86,87,94,95,87,86,94,87,88,87,95,88,
        90,92,38,92,36,37,36,92,24,92,90,24,73,4,72,73,74,4,57,86,94,57,58,86,57,94,52,56,57,52,59,60,86,58,59,86,
        42,47,48,47,43,46,64,62,63,61,65,66,62,65,61,64,65,62
      ],
      "1":[
        83,78,0,33,32,45,34,33,45,19,27,20,25,27,26,53,45,54,53,46,45,18,1,0,83,82,78,36,34,37,44,34,45,34,44,37,
        44,38,37,28,27,19,9,1,18,1,9,2,27,22,20,50,52,51,52,50,46,53,52,46,78,77,54,77,55,54,41,43,42,41,40,43,
        40,39,43,39,44,43,39,38,44,50,47,46,15,14,16,10,14,13,14,17,16,17,9,18,10,17,14,17,10,9,55,69,63,69,77,76,
        77,69,55,56,55,63,9,8,2,4,8,5,8,3,2,3,8,4,80,82,81,23,25,24,23,27,25,23,22,27,49,47,50,47,49,48,
        75,69,76,58,57,56,82,79,78,80,79,82,22,21,20,8,7,5,11,10,13,12,11,13,67,65,64,62,56,63,67,66,65,62,61,56,
        59,58,56,61,59,56,74,73,72,68,67,64,68,64,63,69,68,63,60,59,61,71,70,72,70,74,72,75,70,69,74,70,75,7,6,5,
        36,35,34,82,97,81,25,37,24,85,13,86,1,83,0,1,82,83,82,1,2,25,36,37,36,25,26,46,44,45,43,44,46,37,38,24,
        38,92,24,34,91,33,91,34,26,27,91,26,91,32,33,91,28,29,28,91,27,32,91,31,31,91,30,91,29,30,13,14,86,55,53,54,
        97,84,81,97,82,2,84,98,81,34,35,26,35,36,26,92,41,42,40,41,92,38,39,92,39,40,92,43,47,42,47,48,42,47,43,46,
        89,92,42,92,89,24,48,93,42,93,89,42,19,96,16,96,19,20,14,15,86,96,15,16,17,19,16,19,17,18,56,52,53,55,56,53,
        10,8,9,3,97,2,97,3,84,3,4,84,56,57,52,77,80,76,80,98,76,98,80,81,87,93,88,93,87,89,87,88,86,89,23,24,
        23,89,22,93,49,50,49,93,48,95,15,96,89,95,22,87,95,89,15,95,86,95,87,86,6,85,5,85,12,13,6,12,85,75,98,84,
        98,75,76,52,94,51,57,94,52,79,77,78,79,80,77,21,96,20,21,95,96,95,21,22,7,8,10,11,7,10,11,12,6,7,11,6,
        90,50,51,94,90,51,90,93,50,93,90,88,88,90,86,90,58,86,90,94,57,58,90,57,64,62,63,65,62,64,85,72,5,67,72,85,
        66,67,85,61,62,65,4,74,84,74,75,84,71,72,67,58,59,86,73,74,4,73,4,5,72,73,5,68,71,67,66,60,65,60,61,65,
        60,66,85,60,85,86,59,60,86,70,68,69,68,70,71
      ],
      "2":[
        18,1,0,28,19,18,78,54,0,17,16,9,17,1,18,1,17,9,33,32,45,20,27,22,27,19,28,27,20,19,27,23,22,23,27,25,
        24,23,25,53,45,54,4,2,9,8,4,9,21,20,22,32,31,45,11,13,12,13,11,10,53,52,51,78,55,54,53,50,45,50,53,51,
        44,33,45,44,34,33,27,26,25,39,38,41,14,10,9,14,13,10,16,14,9,15,14,16,50,46,45,46,50,47,50,49,47,41,43,42,
        38,43,41,43,38,37,36,43,37,44,43,34,43,36,34,81,80,82,56,76,69,72,76,75,74,72,75,40,39,41,49,48,47,36,35,34,
        77,56,55,77,76,56,77,55,78,71,70,72,5,4,8,6,5,8,7,6,8,61,58,57,63,57,56,63,56,69,61,59,58,70,76,72,
        74,73,72,68,63,69,76,70,69,62,61,57,64,68,67,59,61,60,65,67,66,79,78,83,65,64,67,63,68,64,79,83,82,2,1,9,
        83,78,0,4,3,2,80,79,82,67,71,72,71,68,70,68,71,67,70,68,69,65,61,64,63,62,57,61,65,60,61,62,64,62,63,64,
        97,81,82,11,7,8,10,8,9,1,83,0,83,2,82,2,83,1,89,95,22,19,17,18,17,20,16,20,17,19,29,91,28,91,32,33,
        91,29,30,91,27,28,23,89,22,23,24,89,87,95,89,24,92,89,92,87,89,2,97,82,95,21,22,31,91,30,91,31,32,34,91,33,
        92,41,42,38,24,25,37,38,25,13,86,12,86,85,12,86,87,88,87,86,95,15,21,95,10,11,8,85,11,12,55,53,54,92,93,87,
        93,50,51,97,3,84,3,4,84,3,97,2,90,75,84,20,96,16,21,96,20,96,15,16,15,96,21,26,37,25,26,27,91,38,39,24,
        14,15,95,86,14,95,14,86,13,56,52,53,55,56,53,46,44,45,49,93,92,93,49,50,26,36,37,43,47,42,43,46,47,46,43,44,
        52,94,51,94,93,51,87,94,88,93,94,87,81,97,84,75,76,84,66,67,85,67,72,85,90,74,75,90,6,85,40,41,92,40,92,24,
        39,40,24,48,92,42,48,49,92,47,48,42,35,36,26,34,35,91,35,26,91,56,57,52,57,94,52,81,98,80,98,81,84,76,98,84,
        79,77,78,77,98,76,77,79,80,98,77,80,73,74,90,72,73,85,73,90,85,5,6,90,4,5,84,5,90,84,6,7,85,7,11,85,
        94,60,88,60,86,88,57,58,94,60,65,86,86,65,85,65,66,85,59,60,94,58,59,94
      ],
      "3":[
        54,78,0,45,46,54,46,50,54,55,78,54,46,47,50,55,77,78,50,53,54,1,18,0,31,32,45,44,33,34,32,33,45,33,44,45,
        56,77,55,25,27,22,27,20,22,26,27,25,23,25,22,23,24,25,47,49,50,48,49,47,39,42,38,42,43,38,8,5,7,1,17,18,
        9,17,1,16,17,9,20,21,22,43,37,38,37,43,36,43,35,36,35,44,34,35,43,44,40,42,39,2,4,9,4,8,9,8,4,5,
        56,76,77,80,81,82,16,14,15,14,16,9,10,14,9,14,10,13,63,56,57,51,53,50,51,52,53,27,19,20,19,28,18,19,27,28,
        40,41,42,13,11,12,10,11,13,76,72,75,58,62,57,62,63,57,62,58,59,71,72,76,61,62,59,73,74,75,63,69,56,69,76,56,
        72,73,75,70,71,76,68,69,64,68,66,67,5,6,7,69,70,76,66,68,65,61,59,60,64,69,63,68,64,65,79,82,78,78,83,0,
        82,83,78,2,9,1,79,80,82,4,2,3,61,66,65,64,61,65,68,70,69,71,68,67,70,68,71,66,61,60,62,64,63,61,64,62,
        98,81,80,8,10,9,44,47,46,44,46,45,53,55,54,91,29,28,31,91,32,29,91,30,91,31,30,25,24,38,24,39,38,39,24,92,
        33,91,34,91,33,32,88,92,87,85,12,7,53,56,55,88,93,92,93,88,94,83,1,0,2,83,82,83,2,1,95,96,15,27,91,28,
        24,89,92,92,89,87,89,95,87,95,89,22,89,23,22,23,89,24,44,43,47,49,93,50,49,48,92,93,49,92,48,42,92,42,48,47,
        43,42,47,97,84,3,97,2,82,2,97,3,77,79,78,80,79,77,84,98,75,60,59,94,60,86,85,88,86,94,86,60,94,86,12,85,
        86,13,12,86,88,87,95,86,87,52,56,53,52,94,57,56,52,57,12,8,7,96,16,15,16,96,20,17,16,20,21,95,22,21,96,95,
        96,21,20,37,25,38,37,26,25,37,36,26,36,35,26,91,35,34,27,35,91,35,27,26,40,39,92,84,4,3,5,4,84,6,5,84,
        98,76,75,76,80,77,76,98,80,97,81,84,81,98,84,81,97,82,14,95,15,14,86,95,86,14,13,94,58,57,59,58,94,90,67,85,
        90,84,75,90,6,84,90,85,7,6,90,7,93,51,50,51,93,94,52,51,94,17,19,18,19,17,20,42,41,92,41,40,92,11,8,12,
        11,10,8,74,90,75,90,71,67,72,71,90,66,60,85,67,66,85,73,72,90,74,73,90
      ],
      "4":[
        1,18,0,78,83,0,19,20,27,19,28,18,28,19,27,10,17,18,20,22,27,32,33,45,33,34,45,45,53,54,46,53,45,10,16,17,
        25,23,24,23,25,27,22,23,27,34,44,45,21,22,20,44,35,36,35,44,34,52,50,51,52,53,46,47,52,46,52,47,50,82,83,78,
        47,49,50,13,16,10,77,78,54,55,77,54,37,44,36,37,38,44,38,43,44,48,49,47,13,14,16,11,13,10,13,11,12,1,9,18,
        9,10,18,8,9,3,80,81,82,79,82,78,79,80,82,76,77,69,68,66,67,43,39,40,39,43,38,41,43,40,43,41,42,14,15,16,
        6,7,8,9,2,3,2,9,1,70,76,69,76,70,75,4,5,3,5,8,3,5,6,8,57,58,56,68,65,66,73,74,75,72,73,75,
        70,72,75,72,70,71,59,62,56,58,59,56,64,68,69,64,65,68,61,59,60,59,61,62,63,64,69,77,63,69,63,77,55,63,55,56,
        62,63,56,25,26,27,98,81,80,91,29,28,83,1,0,36,25,24,17,19,18,20,19,96,19,17,96,26,25,36,17,16,96,23,22,89,
        44,46,45,23,92,24,92,23,89,21,20,96,35,26,36,35,34,26,91,34,33,91,28,27,32,91,33,26,91,27,34,91,26,29,91,30,
        91,31,30,91,32,31,53,55,54,55,53,56,52,57,56,53,52,56,83,82,1,3,97,84,92,38,24,49,93,50,93,42,89,90,93,89,
        22,90,89,87,90,22,94,52,51,52,94,57,90,94,93,50,94,51,93,94,50,13,12,85,86,13,85,95,86,87,95,21,96,95,87,22,
        21,95,22,12,6,85,6,67,85,67,66,85,37,36,24,38,37,24,43,42,47,44,43,46,43,47,46,42,48,47,48,42,93,49,48,93,
        86,88,87,94,88,86,88,90,87,88,94,90,14,13,86,8,11,10,9,8,10,82,81,97,97,81,84,81,98,84,77,79,78,79,77,80,
        98,75,84,76,98,80,77,76,80,76,75,98,71,68,67,4,3,84,66,60,85,60,86,85,39,92,40,39,38,92,92,41,40,41,92,89,
        42,41,89,95,15,86,15,14,86,15,95,96,16,15,96,7,11,8,7,6,12,11,7,12,3,2,97,82,2,1,2,82,97,6,73,67,
        68,70,69,70,68,71,5,73,6,5,4,84,73,5,84,94,58,57,58,94,86,75,74,84,74,73,84,72,71,67,73,72,67,60,59,86,
        59,58,86,65,64,62,61,65,62,61,60,66,65,61,66,64,63,62
      ],
      "5":[
        77,78,54,55,62,54,24,26,23,1,18,0,60,62,55,62,63,54,63,77,54,77,63,69,26,27,23,25,26,24,33,45,32,78,83,0,
        60,61,62,67,65,66,20,27,19,59,60,55,16,14,15,14,16,17,13,14,17,19,28,18,27,28,19,52,46,51,46,47,51,46,52,45,
        82,80,81,80,82,79,79,82,78,82,83,78,9,2,3,1,9,18,2,9,1,70,77,69,70,76,77,56,57,58,59,56,58,56,59,55,
        70,71,72,63,68,69,64,65,67,64,68,63,68,64,67,27,22,23,20,22,27,22,20,21,39,44,45,43,44,41,44,40,41,33,37,45,
        37,33,34,70,75,76,74,75,70,73,70,72,73,74,70,13,11,12,6,8,5,47,50,51,48,49,47,35,37,34,35,36,37,4,9,3,
        8,4,5,4,8,9,9,10,18,10,11,13,10,17,18,10,13,17,7,8,6,52,53,45,40,44,39,49,50,47,43,41,42,38,39,45,
        45,53,54,96,16,15,37,38,45,47,43,42,46,44,43,44,46,45,28,91,29,38,37,92,29,91,30,91,31,30,31,91,32,17,19,18,
        53,55,54,26,34,91,77,79,78,94,52,51,16,19,17,85,13,12,60,86,85,86,13,85,27,26,91,25,34,26,91,33,32,34,33,91,
        83,1,0,80,79,77,76,80,77,57,52,94,57,86,58,67,66,85,66,61,85,61,60,85,61,65,62,65,61,66,86,59,58,59,86,60,
        86,95,15,21,95,88,20,95,21,14,86,15,86,14,13,28,27,91,93,89,88,41,93,42,46,43,47,38,89,39,38,92,89,89,90,23,
        92,90,89,90,24,23,83,82,1,82,2,1,98,84,81,80,98,81,98,80,76,2,97,3,97,84,3,84,97,81,97,82,81,82,97,2,
        87,57,94,57,87,86,87,95,86,87,94,88,95,87,88,52,56,53,57,56,52,56,55,53,71,70,69,6,67,85,6,85,12,72,68,5,
        68,6,5,6,68,67,71,68,72,68,71,69,64,63,62,65,64,62,16,96,19,96,20,19,96,95,20,95,96,15,22,89,23,22,21,88,
        89,22,88,40,93,41,89,40,39,93,40,89,48,47,42,93,48,42,48,93,88,75,98,76,98,75,84,75,74,84,73,72,5,74,73,84,
        50,94,51,94,49,88,49,48,88,50,49,94,35,25,24,25,35,34,36,90,92,37,36,92,90,36,24,36,35,24,4,73,5,73,4,84,
        84,4,3,8,10,9,7,6,12,11,7,12,10,7,11,7,10,8
      ]
    },
    maanago: {
      '2': [
        0.0033,0.2105, 0.0033,0.2105, 0.0033,0.2105, 0.0033,0.2105, 0.0033,0.2105, 0.0033,0.2105, 0.0033,0.2105,
        0.0461,0.2507, 0.0458,0.2456, 0.0439,0.2196, 0.0425,0.1991, 0.041,0.1777, 0.0392,0.1526, 0.0389,0.1475,
        0.1245,0.264, 0.1242,0.2544, 0.1224,0.2053, 0.1209,0.1667, 0.1194,0.1263, 0.1176,0.0789, 0.1173,0.0693,
        0.2219,0.2648, 0.2222,0.2544, 0.2241,0.2013, 0.2255,0.1596, 0.227,0.1161, 0.2288,0.0649, 0.2291,0.0545,
        0.2923,0.3068, 0.2941,0.2912, 0.3033,0.2121, 0.3105,0.15, 0.318,0.085, 0.3268,0.0088, 0.3286,-0.0068,
        0.3573,0.4247, 0.3595,0.4035, 0.3705,0.2954, 0.3791,0.2105, 0.3881,0.1218, 0.3987,0.0175, 0.4008,-0.0037,
        0.3955,0.6078, 0.3987,0.5789, 0.4152,0.4321, 0.4281,0.3167, 0.4416,0.196, 0.4575,0.0544, 0.4608,0.0255,
        0.4477,0.7118, 0.451,0.6842, 0.4675,0.5437, 0.4804,0.4333, 0.4939,0.3179, 0.5098,0.1825, 0.513,0.1549,
        0.5062,0.7994, 0.5098,0.7719, 0.5281,0.6319, 0.5425,0.5219, 0.5575,0.4069, 0.5752,0.2719, 0.5788,0.2444,
        0.5674,0.8411, 0.5719,0.814, 0.5948,0.6765, 0.6127,0.5684, 0.6315,0.4554, 0.6536,0.3228, 0.6581,0.2958,
        0.6221,0.8608, 0.6275,0.8333, 0.6549,0.6933, 0.6765,0.5833, 0.699,0.4683, 0.7255,0.3333, 0.7309,0.3058,
        0.6863,0.8865, 0.6928,0.8596, 0.7258,0.7231, 0.7516,0.6158, 0.7787,0.5036, 0.8105,0.3719, 0.8169,0.3451,
        0.7935,0.4324, 0.7892,0.4724, 0.8154,0.5085, 0.8093,0.4581, 0.8038,0.5047, 0.7946,0.4853, 0.8013,0.4731,
        0.6732,0.6825, 0.6797,0.8228, 0.5654,0.9526, 0.5752,0.8246, 0.6091,0.9404, 0.6536,0.8772, 0.6163,0.8368,
        0.6536,0.3456, 0.7386,0.3386, 0.8366,0.4035, 0.9163,0.514, 0.9542,0.6105, 0.9869,0.7123, 0.9987,0.7842,
        0.983,0.8368, 0.9817,0.9035, 0.8758,0.9895, 0.783,0.9614, 0.7255,0.9263, 0.6843,0.8649, 0.681,0.7825,
        0.6706,0.6702, 0.6405,0.5632, 0.6288,0.4421, 0.6405,0.3719, 0.8386,0.7123, 0.8601,0.7175, 0.8203,0.6982,
        0.8373,0.6596, 0.8405,0.7649, 0.9288,0.6175, 0.9205,0.6187, 0.937,0.6243, 0.9264,0.5883, 0.9325,0.6508,
        0.9216,0.7158, 0.9346,0.7842, 0.9745,0.7614, 0.9712,0.8386, 0.8294,0.8877, 0.9373,0.893, 0.8183,0.5088,
        0.8294,0.9316, 0,0.1693, 0.0343,0.0716, 0,0.2663, 0.0486,0.3274, 0.0226,0.2948, 0.011,0.1295,
        0.0327,0.3188, 0.1346,0.3361, 0.0187,0.0927, 0.1192,0, 0.1127,0.3341, 0.2336,0.3351, 0.1042,0.0008,
        0.2396,0, 0.2047,0.3265, 0.2981,0.3821, 0.2118,0, 0.3342,0, 0.2679,0.3472, 0.3524,0.5006,
        0.3172,0, 0.413,0, 0.3288,0.4314, 0.3784,0.6696, 0.3939,0, 0.477,0, 0.3704,0.6454,
        0.4416,0.787, 0.4698,0, 0.5394,0.1247, 0.4247,0.7577, 0.5037,0.8761, 0.5144,0.078, 0.6011,0.1962,
        0.4884,0.8597, 0.5724,0.9168, 0.5735,0.1688, 0.6757,0.235, 0.5523,0.9064, 0.6302,0.9346, 0.6477,0.2241,
        0.744,0.2374, 0.6066,0.9256, 0.6941,0.9605, 0.7019,0.9511, 0.7211,0.8713, 0.7084,0.9243, 0.7541,0.7347,
        0.7413,0.7877, 0.78,0.6274, 0.7672,0.6804, 0.807,0.5152, 0.7942,0.5683, 0.8388,0.3836, 0.7237,0.2314,
        0.8329,0.2812, 0.826,0.4366, 0.8453,0.3567, 0.8439,0.5168, 0.8306,0.4064, 0.824,0.5819, 0.789,0.5706,
        0.7717,0.3825, 0.7608,0.4831, 0.797,0.356, 0.8329,0.4144, 0.763,0.504, 0.7861,0.5588, 0.7969,0.5794,
        0.7692,0.5211, 0.5564,1, 0.6236,1, 0.5374,0.9694, 0.5519,0.7795, 0.6977,0.6424, 0.7071,0.8454,
        0.6711,0.6057, 0.5524,0.7778, 0.7051,0.8589, 0.6603,0.952, 0.611,1, 0.6762,0.9244, 1,0.7798,
        1,0.9581, 0.6629,0.8419, 0.6119,0.5661, 0.641,0.2764, 0.7495,0.2675, 0.7334,0.2629, 0.8543,0.3429,
        1,0.6552, 1,0.7849, 0.6596,0.9037, 0.6538,0.7585, 0.9664,0.5408, 1,0.6904, 0.8381,0.3267,
        0.9388,0.4662, 0.9258,0.4414, 0.9808,0.5813, 1,0.9615, 0.8721,1, 0.7231,1, 0.6613,0.9109,
        0.7887,1, 0.7082,0.9877, 0.6182,0.6114, 0.6005,0.4293, 0.6001,0.4421, 0.6215,0.3143, 0.6473,0.2705,
        0.6154,0.3347, 0.8846,1, 0.7684,1, 0,0.1693, 0.0343,0.0716, 0.0704,0.2171, 0.0627,0.1086,
        0.0222,0.2897, 0.0146,0.1811, 0,0.2663, 0.0486,0.3274, 0.0327,0.3188, 0.1346,0.3361, 0.0187,0.0927,
        0.1192,0, 0.1127,0.3341, 0.2336,0.3351, 0.1042,0.0008, 0.2396,0, 0.2047,0.3265, 0.2981,0.3821,
        0.2118,0, 0.3342,0, 0.2679,0.3472, 0.3524,0.5006, 0.3172,0, 0.413,0, 0.3288,0.4314,
        0.3784,0.6696, 0.3939,0, 0.477,0, 0.3704,0.6454, 0.4416,0.787, 0.4698,0, 0.5394,0.1247,
        0.4247,0.7577, 0.5037,0.8761, 0.5144,0.078, 0.6011,0.1962, 0.4884,0.8597, 0.5724,0.9168, 0.5735,0.1688,
        0.6757,0.235, 0.5523,0.9064, 0.6302,0.9346, 0.6477,0.2241, 0.744,0.2374, 0.7019,0.9511, 0.7211,0.8713,
        0.6066,0.9256, 0.6941,0.9605, 0.7084,0.9243, 0.7541,0.7347, 0.7413,0.7877, 0.78,0.6274, 0.7672,0.6804,
        0.807,0.5152, 0.7942,0.5683, 0.8388,0.3836, 0.826,0.4366, 0.8453,0.3567, 0.7237,0.2314, 0.8329,0.2812,
        0.7717,0.3825, 0.7608,0.4831, 0.797,0.356, 0.8329,0.4144, 0.8439,0.5168, 0.8306,0.4064, 0.824,0.5819,
        0.789,0.5706, 0.763,0.504, 0.7861,0.5588, 0.7969,0.5794, 0.7692,0.5211, 0.5374,0.9694, 0.5519,0.7795,
        0.5564,1, 0.6236,1, 0.6977,0.6424, 0.7071,0.8454, 0.6711,0.6057, 0.5524,0.7778, 0.7051,0.8589,
        0.6603,0.952, 0.611,1, 0.6762,0.9244, 0.6629,0.8419, 0.6119,0.5661, 1,0.9615, 0.8721,1,
        0.9258,0.4414, 0.9808,0.5813, 0.8381,0.3267, 0.9388,0.4662, 1,0.6552, 1,0.7849, 0.7334,0.2629,
        0.8543,0.3429, 0.6596,0.9037, 0.6538,0.7585, 0.6182,0.6114, 0.6005,0.4293, 1,0.7798, 1,0.9581,
        0.9664,0.5408, 1,0.6904, 0.7887,1, 0.7082,0.9877, 0.641,0.2764, 0.7495,0.2675, 0.6473,0.2705,
        0.6154,0.3347, 0.6001,0.4421, 0.6215,0.3143, 0.8846,1, 0.7684,1, 0.7231,1, 0.6613,0.9109,
        0.7451,0.8947, 0.9739,0.8246, 0.9869,0.9825, 0.7582,1, 0.5556,0.8421, 0.6209,0.8421, 0.6078,0.9737,
        0.549,0.9737, 0.7712,0.386, 0.8039,0.386, 0.8105,0.4737, 0.7778,0.4737
      ],
      '3': [
        0.4595,0.0013, 0.4595,0.0013, 0.4595,0.0013, 0.4595,0.0013, 0.4595,0.0013, 0.4595,0.0013, 0.4595,0.0013,
        0.4428,0.0526, 0.4446,0.0526, 0.4537,0.0526, 0.4608,0.0526, 0.4683,0.0526, 0.477,0.0526, 0.4788,0.0526,
        0.4216,0.1179, 0.4257,0.1184, 0.4465,0.121, 0.4628,0.123, 0.4799,0.1251, 0.5,0.1276, 0.5041,0.1281,
        0.3914,0.1974, 0.3986,0.1974, 0.4354,0.1974, 0.4642,0.1974, 0.4943,0.1974, 0.5297,0.1974, 0.5369,0.1974,
        0.3614,0.2632, 0.3716,0.2632, 0.4238,0.2632, 0.4649,0.2632, 0.5078,0.2632, 0.5581,0.2632, 0.5684,0.2632,
        0.3308,0.3289, 0.3446,0.3289, 0.4146,0.3289, 0.4696,0.3289, 0.5271,0.3289, 0.5946,0.3289, 0.6083,0.3289,
        0.2931,0.3947, 0.3108,0.3947, 0.4009,0.3947, 0.4716,0.3947, 0.5456,0.3947, 0.6324,0.3947, 0.6501,0.3947,
        0.2577,0.4605, 0.2797,0.4605, 0.3917,0.4605, 0.4797,0.4605, 0.5717,0.4605, 0.6797,0.4605, 0.7017,0.4605,
        0.2242,0.5263, 0.25,0.5263, 0.3813,0.5263, 0.4845,0.5263, 0.5923,0.5263, 0.7189,0.5263, 0.7447,0.5263,
        0.194,0.5921, 0.223,0.5921, 0.3705,0.5921, 0.4865,0.5921, 0.6077,0.5921, 0.75,0.5921, 0.779,0.5921,
        0.1725,0.6579, 0.2041,0.6579, 0.3645,0.6579, 0.4905,0.6579, 0.6223,0.6579, 0.777,0.6579, 0.8085,0.6579,
        0.1634,0.7237, 0.1959,0.7237, 0.3617,0.7237, 0.4919,0.7237, 0.628,0.7237, 0.7878,0.7237, 0.8204,0.7237,
        0.7541,0.7316, 0.7514,0.8474, 0.9973,0.9145, 0.9054,0.7829, 0.8986,0.9184, 0.8068,0.8763, 0.8514,0.8342,
        0.2041,0.7421, 0.2432,0.8553, 0.0027,0.9513, 0.0784,0.8118, 0.1014,0.9566, 0.1851,0.9039, 0.1284,0.8618,
        0.4703,0.4579, 0.573,0.4868, 0.6784,0.5355, 0.7554,0.6013, 0.7892,0.6855, 0.7851,0.7539, 0.7554,0.8263,
        0.673,0.8632, 0.6757,0.9079, 0.4919,0.9974, 0.3554,0.9697, 0.2649,0.9105, 0.227,0.8447, 0.1919,0.7697,
        0.2135,0.6987, 0.2203,0.6263, 0.2865,0.5539, 0.3649,0.4934, 0.2986,0.7118, 0.3405,0.7211, 0.2622,0.7158,
        0.3041,0.6618, 0.3,0.7658, 0.6784,0.7039, 0.6365,0.7145, 0.7176,0.7066, 0.6757,0.6579, 0.6865,0.7553,
        0.473,0.7368, 0.3932,0.7895, 0.5595,0.7947, 0.4824,0.8632, 0.2824,0.8632, 0.4838,0.8961, 0.4716,0.5882,
        0.3635,0.9132, 0.5018,0, 0.5379,0.0567, 0.4152,0, 0.3839,0.0594, 0.4185,0.1053, 0.5031,0.1053,
        0.3986,0.0142, 0.3627,0.1246, 0.5227,0.0138, 0.563,0.1343, 0.3793,0.0775, 0.3323,0.2013, 0.543,0.0846,
        0.5962,0.1968, 0.3519,0.1543, 0.3021,0.2634, 0.5757,0.1537, 0.6276,0.2624, 0.3221,0.2199, 0.2716,0.3289,
        0.6025,0.216, 0.6673,0.3225, 0.2955,0.2826, 0.2341,0.3898, 0.6415,0.2811, 0.7089,0.3872, 0.2565,0.3493,
        0.1986,0.4571, 0.6783,0.344, 0.7595,0.4474, 0.2201,0.4159, 0.165,0.5241, 0.7343,0.4123, 0.8034,0.5181,
        0.1848,0.4832, 0.1347,0.5922, 0.7819,0.4814, 0.8382,0.5894, 0.1498,0.5536, 0.1137,0.6645, 0.8188,0.5493,
        0.8678,0.6585, 0.1222,0.6274, 0.1066,0.7401, 0.1391,0.7763, 0.2203,0.7763, 0.1716,0.7763, 0.386,0.7763,
        0.3374,0.7763, 0.5162,0.7763, 0.4676,0.7763, 0.6524,0.7763, 0.6037,0.7763, 0.8122,0.7763, 0.8576,0.6255,
        0.8778,0.7379, 0.7635,0.7763, 0.8447,0.7763, 1,0.9045, 0.9364,0.7337, 1,0.9661, 0.8766,0.972,
        0.7006,0.7067, 0.6968,0.8699, 0.7489,0.6741, 0.9462,0.741, 0.7044,0.8825, 0.8026,0.9339, 0.8976,0.9761,
        0.7617,0.9139, 0,1, 0.1227,1, 0,0.9477, 0.0419,0.7663, 0.2475,0.7028, 0.3022,0.8609,
        0.1984,0.6847, 0.0305,0.7778, 0.2969,0.8797, 0.202,0.9593, 0.1102,1, 0.2349,0.9353, 0.8113,0.8454,
        0.6981,0.9613, 0.1342,0.783, 0.1718,0.5931, 0.4619,0.4008, 0.6114,0.4429, 0.5742,0.4291, 0.7235,0.4981,
        0.8444,0.7515, 0.7966,0.8679, 0.1879,0.8881, 0.1326,0.77, 0.8446,0.6649, 0.8377,0.7806, 0.6957,0.4803,
        0.8093,0.5774, 0.7969,0.5601, 0.8484,0.6884, 0.7216,0.9444, 0.4943,1, 0.2296,0.9569, 0.168,0.8498,
        0.3455,1, 0.2145,0.941, 0.1637,0.609, 0.2623,0.5013, 0.2338,0.5274, 0.3503,0.4375, 0.4756,0.4004,
        0.3242,0.4514, 0.5047,1, 0.3206,1, 0.5018,0, 0.5379,0.0567, 0.4365,0.1053, 0.5014,0.1053,
        0.4203,0.1053, 0.4851,0.1053, 0.4152,0, 0.3839,0.0594, 0.3986,0.0142, 0.3627,0.1246, 0.5227,0.0138,
        0.563,0.1343, 0.3793,0.0775, 0.3323,0.2013, 0.543,0.0846, 0.5962,0.1968, 0.3519,0.1543, 0.3021,0.2634,
        0.5757,0.1537, 0.6276,0.2624, 0.3221,0.2199, 0.2716,0.3289, 0.6025,0.216, 0.6673,0.3225, 0.2955,0.2826,
        0.2341,0.3898, 0.6415,0.2811, 0.7089,0.3872, 0.2565,0.3493, 0.1986,0.4571, 0.6783,0.344, 0.7595,0.4474,
        0.2201,0.4159, 0.165,0.5241, 0.7343,0.4123, 0.8034,0.5181, 0.1848,0.4832, 0.1347,0.5922, 0.7819,0.4814,
        0.8382,0.5894, 0.1498,0.5536, 0.1137,0.6645, 0.8188,0.5493, 0.8678,0.6585, 0.1391,0.7763, 0.2203,0.7763,
        0.1222,0.6274, 0.1066,0.7401, 0.1716,0.7763, 0.386,0.7763, 0.3374,0.7763, 0.5162,0.7763, 0.4676,0.7763,
        0.6524,0.7763, 0.6037,0.7763, 0.8122,0.7763, 0.7635,0.7763, 0.8447,0.7763, 0.8576,0.6255, 0.8778,0.7379,
        0.7006,0.7067, 0.6968,0.8699, 0.7489,0.6741, 0.9462,0.741, 1,0.9045, 0.9364,0.7337, 1,0.9661,
        0.8766,0.972, 0.7044,0.8825, 0.8026,0.9339, 0.8976,0.9761, 0.7617,0.9139, 0,0.9477, 0.0419,0.7663,
        0,1, 0.1227,1, 0.2475,0.7028, 0.3022,0.8609, 0.1984,0.6847, 0.0305,0.7778, 0.2969,0.8797,
        0.202,0.9593, 0.1102,1, 0.2349,0.9353, 0.1342,0.783, 0.1718,0.5931, 0.7216,0.9444, 0.4943,1,
        0.7969,0.5601, 0.8484,0.6884, 0.6957,0.4803, 0.8093,0.5774, 0.8444,0.7515, 0.7966,0.8679, 0.5742,0.4291,
        0.7235,0.4981, 0.1879,0.8881, 0.1326,0.77, 0.1637,0.609, 0.2623,0.5013, 0.8113,0.8454, 0.6981,0.9613,
        0.8446,0.6649, 0.8377,0.7806, 0.3455,1, 0.2145,0.941, 0.4619,0.4008, 0.6114,0.4429, 0.4756,0.4004,
        0.3242,0.4514, 0.2338,0.5274, 0.3503,0.4375, 0.5047,1, 0.3206,1, 0.2296,0.9569, 0.168,0.8498,
        0.2568,0.9079, 0.7297,0.8947, 0.7297,1, 0.2568,1, 0,0.8553, 0.1486,0.8421, 0.1486,0.9737,
        0,0.9737, 0.8649,0.8158, 1,0.8289, 1,0.9474, 0.8784,0.9474
      ],
      '3left': [
        0.4595,0.0013, 0.4595,0.0013, 0.4595,0.0013, 0.4595,0.0013, 0.4595,0.0013, 0.4595,0.0013, 0.4595,0.0013,
        0.4788,0.0526, 0.477,0.0526, 0.4683,0.0526, 0.4608,0.0526, 0.4537,0.0526, 0.4446,0.0526, 0.4428,0.0526,
        0.5041,0.1281, 0.5,0.1276, 0.4799,0.1251, 0.4628,0.123, 0.4465,0.121, 0.4257,0.1184, 0.4216,0.1179,
        0.5369,0.1974, 0.5297,0.1974, 0.4943,0.1974, 0.4642,0.1974, 0.4354,0.1974, 0.3986,0.1974, 0.3914,0.1974,
        0.5684,0.2632, 0.5581,0.2632, 0.5078,0.2632, 0.4649,0.2632, 0.4238,0.2632, 0.3716,0.2632, 0.3614,0.2632,
        0.6083,0.3289, 0.5946,0.3289, 0.5271,0.3289, 0.4696,0.3289, 0.4146,0.3289, 0.3446,0.3289, 0.3308,0.3289,
        0.6501,0.3947, 0.6324,0.3947, 0.5456,0.3947, 0.4716,0.3947, 0.4009,0.3947, 0.3108,0.3947, 0.2931,0.3947,
        0.7017,0.4605, 0.6797,0.4605, 0.5717,0.4605, 0.4797,0.4605, 0.3917,0.4605, 0.2797,0.4605, 0.2577,0.4605,
        0.7447,0.5263, 0.7189,0.5263, 0.5923,0.5263, 0.4845,0.5263, 0.3813,0.5263, 0.25,0.5263, 0.2242,0.5263,
        0.779,0.5921, 0.75,0.5921, 0.6077,0.5921, 0.4865,0.5921, 0.3705,0.5921, 0.223,0.5921, 0.194,0.5921,
        0.8085,0.6579, 0.777,0.6579, 0.6223,0.6579, 0.4905,0.6579, 0.3645,0.6579, 0.2041,0.6579, 0.1725,0.6579,
        0.8204,0.7237, 0.7878,0.7237, 0.628,0.7237, 0.4919,0.7237, 0.3617,0.7237, 0.1959,0.7237, 0.1634,0.7237,
        0.2041,0.7421, 0.2432,0.8553, 0.0027,0.9513, 0.0784,0.8118, 0.1014,0.9566, 0.1851,0.9039, 0.1284,0.8618,
        0.7541,0.7316, 0.7514,0.8474, 0.9973,0.9145, 0.9054,0.7829, 0.8986,0.9184, 0.8068,0.8763, 0.8514,0.8342,
        0.4703,0.4579, 0.4014,0.4868, 0.2959,0.5355, 0.2189,0.6013, 0.1851,0.6855, 0.1892,0.7539, 0.2189,0.8263,
        0.2824,0.8632, 0.2986,0.9079, 0.4919,0.9974, 0.6189,0.9697, 0.7095,0.9105, 0.7473,0.8447, 0.7824,0.7697,
        0.7608,0.6987, 0.7541,0.6263, 0.6878,0.5539, 0.6095,0.4934, 0.6784,0.7039, 0.6365,0.7145, 0.7176,0.7066,
        0.6757,0.6579, 0.6865,0.7553, 0.2986,0.7118, 0.3405,0.7211, 0.2622,0.7158, 0.3041,0.6618, 0.3,0.7658,
        0.473,0.7368, 0.5595,0.7947, 0.3932,0.7895, 0.4824,0.8632, 0.673,0.8632, 0.4838,0.8961, 0.4716,0.5882,
        0.6108,0.9132, 0.4152,0, 0.3839,0.0594, 0.5018,0, 0.5379,0.0567, 0.5031,0, 0.4185,0,
        0.5227,0.0138, 0.563,0.1343, 0.3986,0.0142, 0.3627,0.1246, 0.543,0.0846, 0.5962,0.1968, 0.3793,0.0775,
        0.3323,0.2013, 0.5757,0.1537, 0.6276,0.2624, 0.3519,0.1543, 0.3021,0.2634, 0.6025,0.216, 0.6673,0.3225,
        0.3221,0.2199, 0.2716,0.3289, 0.6415,0.2811, 0.7089,0.3872, 0.2955,0.2826, 0.2341,0.3898, 0.6783,0.344,
        0.7595,0.4474, 0.2565,0.3493, 0.1986,0.4571, 0.7343,0.4123, 0.8034,0.5181, 0.2201,0.4159, 0.165,0.5241,
        0.7819,0.4814, 0.8382,0.5894, 0.1848,0.4832, 0.1347,0.5922, 0.8188,0.5493, 0.8678,0.6585, 0.1498,0.5536,
        0.1137,0.6645, 0.8576,0.6255, 0.8778,0.7379, 0.8447,0.7763, 0.7635,0.7763, 0.8122,0.7763, 0.6037,0.7763,
        0.6524,0.7763, 0.4676,0.7763, 0.5162,0.7763, 0.3374,0.7763, 0.386,0.7763, 0.1716,0.7763, 0.1222,0.6274,
        0.1066,0.7401, 0.2203,0.7763, 0.1391,0.7763, 0,0.9477, 0.0419,0.7663, 0,1, 0.1227,1,
        0.2475,0.7028, 0.3022,0.8609, 0.1984,0.6847, 0.0305,0.7778, 0.2969,0.8797, 0.202,0.9593, 0.1102,1,
        0.2349,0.9353, 1,0.9661, 0.8766,0.972, 1,0.9045, 0.9364,0.7337, 0.7006,0.7067, 0.6968,0.8699,
        0.7489,0.6741, 0.9462,0.741, 0.7044,0.8825, 0.8026,0.9339, 0.8976,0.9761, 0.7617,0.9139, 0.163,0.8454,
        0.2763,0.9613, 0.8401,0.783, 0.8025,0.5931, 0.4712,0.4002, 0.3576,0.4479, 0.4002,0.4291, 0.2508,0.4981,
        0.13,0.7515, 0.1778,0.8679, 0.7864,0.8881, 0.8417,0.77, 0.1298,0.6649, 0.1366,0.7806, 0.2786,0.4803,
        0.165,0.5774, 0.1774,0.5601, 0.1259,0.6884, 0.2535,0.9453, 0.4906,1, 0.7447,0.9569, 0.8063,0.8498,
        0.6289,1, 0.7598,0.941, 0.8106,0.609, 0.712,0.5013, 0.7405,0.5274, 0.624,0.4375, 0.4604,0.401,
        0.6467,0.4485, 0.4799,1, 0.6544,1, 0.4152,0, 0.3839,0.0594, 0.4851,0, 0.4203,0,
        0.5014,0, 0.4365,0, 0.5018,0, 0.5379,0.0567, 0.5227,0.0138, 0.563,0.1343, 0.3986,0.0142,
        0.3627,0.1246, 0.543,0.0846, 0.5962,0.1968, 0.3793,0.0775, 0.3323,0.2013, 0.5757,0.1537, 0.6276,0.2624,
        0.3519,0.1543, 0.3021,0.2634, 0.6025,0.216, 0.6673,0.3225, 0.3221,0.2199, 0.2716,0.3289, 0.6415,0.2811,
        0.7089,0.3872, 0.2955,0.2826, 0.2341,0.3898, 0.6783,0.344, 0.7595,0.4474, 0.2565,0.3493, 0.1986,0.4571,
        0.7343,0.4123, 0.8034,0.5181, 0.2201,0.4159, 0.165,0.5241, 0.7819,0.4814, 0.8382,0.5894, 0.1848,0.4832,
        0.1347,0.5922, 0.8188,0.5493, 0.8678,0.6585, 0.1498,0.5536, 0.1137,0.6645, 0.8447,0.7763, 0.7635,0.7763,
        0.8576,0.6255, 0.8778,0.7379, 0.8122,0.7763, 0.6037,0.7763, 0.6524,0.7763, 0.4676,0.7763, 0.5162,0.7763,
        0.3374,0.7763, 0.386,0.7763, 0.1716,0.7763, 0.2203,0.7763, 0.1391,0.7763, 0.1222,0.6274, 0.1066,0.7401,
        0.2475,0.7028, 0.3022,0.8609, 0.1984,0.6847, 0.0305,0.7778, 0,0.9477, 0.0419,0.7663, 0,1,
        0.1227,1, 0.2969,0.8797, 0.202,0.9593, 0.1102,1, 0.2349,0.9353, 1,0.9045, 0.9364,0.7337,
        1,0.9661, 0.8766,0.972, 0.7006,0.7067, 0.6968,0.8699, 0.7489,0.6741, 0.9462,0.741, 0.7044,0.8825,
        0.8026,0.9339, 0.8976,0.9761, 0.7617,0.9139, 0.8401,0.783, 0.8025,0.5931, 0.2535,0.9453, 0.4906,1,
        0.1774,0.5601, 0.1259,0.6884, 0.2786,0.4803, 0.165,0.5774, 0.13,0.7515, 0.1778,0.8679, 0.4002,0.4291,
        0.2508,0.4981, 0.7864,0.8881, 0.8417,0.77, 0.8106,0.609, 0.712,0.5013, 0.163,0.8454, 0.2763,0.9613,
        0.1298,0.6649, 0.1366,0.7806, 0.6289,1, 0.7598,0.941, 0.4712,0.4002, 0.3576,0.4479, 0.4604,0.401,
        0.6467,0.4485, 0.7405,0.5274, 0.624,0.4375, 0.4799,1, 0.6544,1, 0.7447,0.9569, 0.8063,0.8498,
        0.7176,0.9079, 0.2446,0.8947, 0.2446,1, 0.7176,1, 0.9743,0.8553, 0.8257,0.8421, 0.8257,0.9737,
        0.9743,0.9737, 0.1095,0.8158, 0,0.8289, 0,0.9474, 0.0959,0.9474
      ],
      '4': [
        0.9967,0.2105, 0.9967,0.2105, 0.9967,0.2105, 0.9967,0.2105, 0.9967,0.2105, 0.9967,0.2105, 0.9967,0.2105,
        0.9539,0.2507, 0.9542,0.2456, 0.9561,0.2196, 0.9575,0.1991, 0.959,0.1777, 0.9608,0.1526, 0.9611,0.1475,
        0.8755,0.264, 0.8758,0.2544, 0.8776,0.2053, 0.8791,0.1667, 0.8806,0.1263, 0.8824,0.0789, 0.8827,0.0693,
        0.7781,0.2648, 0.7778,0.2544, 0.7759,0.2013, 0.7745,0.1596, 0.773,0.1161, 0.7712,0.0649, 0.7709,0.0545,
        0.7077,0.3068, 0.7059,0.2912, 0.6967,0.2121, 0.6895,0.15, 0.682,0.085, 0.6732,0.0088, 0.6714,-0.0068,
        0.6427,0.4247, 0.6405,0.4035, 0.6295,0.2954, 0.6209,0.2105, 0.6119,0.1218, 0.6013,0.0175, 0.5991,-0.0037,
        0.6045,0.6078, 0.6013,0.5789, 0.5848,0.4321, 0.5719,0.3167, 0.5584,0.196, 0.5425,0.0544, 0.5392,0.0255,
        0.5523,0.7118, 0.549,0.6842, 0.5325,0.5437, 0.5196,0.4333, 0.5061,0.3179, 0.4902,0.1825, 0.487,0.1549,
        0.4938,0.7994, 0.4902,0.7719, 0.4719,0.6319, 0.4575,0.5219, 0.4425,0.4069, 0.4248,0.2719, 0.4212,0.2444,
        0.4326,0.8411, 0.4281,0.814, 0.4052,0.6765, 0.3873,0.5684, 0.3685,0.4554, 0.3464,0.3228, 0.3419,0.2958,
        0.3779,0.8608, 0.3725,0.8333, 0.3451,0.6933, 0.3235,0.5833, 0.301,0.4683, 0.2745,0.3333, 0.2691,0.3058,
        0.3137,0.8865, 0.3072,0.8596, 0.2742,0.7231, 0.2484,0.6158, 0.2213,0.5036, 0.1895,0.3719, 0.1831,0.3451,
        0.2065,0.4324, 0.2108,0.4724, 0.1846,0.5085, 0.1907,0.4581, 0.1962,0.5047, 0.2054,0.4853, 0.1987,0.4731,
        0.3268,0.6825, 0.3203,0.8228, 0.4346,0.9526, 0.4248,0.8246, 0.3908,0.9404, 0.3464,0.8772, 0.3837,0.8368,
        0.3464,0.3456, 0.2614,0.3386, 0.1634,0.4035, 0.0837,0.514, 0.0458,0.6105, 0.0131,0.7123, 0.0013,0.7842,
        0.017,0.8368, 0.0183,0.9035, 0.1242,0.9895, 0.217,0.9614, 0.2745,0.9263, 0.3157,0.8649, 0.319,0.7825,
        0.3294,0.6702, 0.3595,0.5632, 0.3712,0.4421, 0.3595,0.3719, 0.1614,0.7123, 0.1399,0.7175, 0.1797,0.6982,
        0.1627,0.6596, 0.1595,0.7649, 0.0712,0.6175, 0.0795,0.6187, 0.063,0.6243, 0.0736,0.5883, 0.0675,0.6508,
        0.0784,0.7158, 0.0654,0.7842, 0.0255,0.7614, 0.0288,0.8386, 0.1706,0.8877, 0.0627,0.893, 0.1817,0.5088,
        0.1706,0.9316, 1,0.1693, 0.9657,0.0716, 1,0.2663, 0.9514,0.3274, 0.9774,0.2948, 0.989,0.1295,
        0.9673,0.3188, 0.8654,0.3361, 0.9813,0.0927, 0.8808,0, 0.8873,0.3341, 0.7664,0.3351, 0.8958,0.0008,
        0.7604,0, 0.7953,0.3265, 0.7019,0.3821, 0.7882,0, 0.6658,0, 0.7321,0.3472, 0.6476,0.5006,
        0.6828,0, 0.587,0, 0.6712,0.4314, 0.6216,0.6696, 0.6061,0, 0.523,0, 0.6296,0.6454,
        0.5584,0.787, 0.5302,0, 0.4606,0.1247, 0.5753,0.7577, 0.4963,0.8761, 0.4856,0.078, 0.3989,0.1962,
        0.5116,0.8597, 0.4276,0.9168, 0.4265,0.1688, 0.3243,0.235, 0.4477,0.9064, 0.3698,0.9346, 0.3523,0.2241,
        0.256,0.2374, 0.3934,0.9256, 0.3059,0.9605, 0.2981,0.9511, 0.2788,0.8713, 0.2916,0.9243, 0.2459,0.7347,
        0.2587,0.7877, 0.22,0.6274, 0.2328,0.6804, 0.193,0.5152, 0.2058,0.5683, 0.1612,0.3836, 0.2763,0.2314,
        0.1671,0.2812, 0.174,0.4366, 0.1547,0.3567, 0.1561,0.5168, 0.1694,0.4064, 0.176,0.5819, 0.211,0.5706,
        0.2283,0.3825, 0.2392,0.4831, 0.203,0.356, 0.1671,0.4144, 0.237,0.504, 0.2139,0.5588, 0.2031,0.5794,
        0.2308,0.5211, 0.4436,1, 0.3764,1, 0.4626,0.9694, 0.4481,0.7795, 0.3023,0.6424, 0.2929,0.8454,
        0.3289,0.6057, 0.4476,0.7778, 0.2949,0.8589, 0.3397,0.952, 0.389,1, 0.3238,0.9244, 0,0.7798,
        0,0.9581, 0.3371,0.8419, 0.3881,0.5661, 0.359,0.2764, 0.2505,0.2675, 0.2666,0.2629, 0.1457,0.3429,
        0,0.6552, 0,0.7849, 0.3404,0.9037, 0.3462,0.7585, 0.0336,0.5408, 0,0.6904, 0.1619,0.3267,
        0.0612,0.4662, 0.0742,0.4414, 0.0192,0.5813, 0,0.9615, 0.1279,1, 0.2769,1, 0.3387,0.9109,
        0.2113,1, 0.2918,0.9877, 0.3818,0.6114, 0.3995,0.4293, 0.3999,0.4421, 0.3785,0.3143, 0.3527,0.2705,
        0.3846,0.3347, 0.1154,1, 0.2316,1, 1,0.1693, 0.9657,0.0716, 0.9296,0.2171, 0.9373,0.1086,
        0.9778,0.2897, 0.9854,0.1811, 1,0.2663, 0.9514,0.3274, 0.9673,0.3188, 0.8654,0.3361, 0.9813,0.0927,
        0.8808,0, 0.8873,0.3341, 0.7664,0.3351, 0.8958,0.0008, 0.7604,0, 0.7953,0.3265, 0.7019,0.3821,
        0.7882,0, 0.6658,0, 0.7321,0.3472, 0.6476,0.5006, 0.6828,0, 0.587,0, 0.6712,0.4314,
        0.6216,0.6696, 0.6061,0, 0.523,0, 0.6296,0.6454, 0.5584,0.787, 0.5302,0, 0.4606,0.1247,
        0.5753,0.7577, 0.4963,0.8761, 0.4856,0.078, 0.3989,0.1962, 0.5116,0.8597, 0.4276,0.9168, 0.4265,0.1688,
        0.3243,0.235, 0.4477,0.9064, 0.3698,0.9346, 0.3523,0.2241, 0.256,0.2374, 0.2981,0.9511, 0.2788,0.8713,
        0.3934,0.9256, 0.3059,0.9605, 0.2916,0.9243, 0.2459,0.7347, 0.2587,0.7877, 0.22,0.6274, 0.2328,0.6804,
        0.193,0.5152, 0.2058,0.5683, 0.1612,0.3836, 0.174,0.4366, 0.1547,0.3567, 0.2763,0.2314, 0.1671,0.2812,
        0.2283,0.3825, 0.2392,0.4831, 0.203,0.356, 0.1671,0.4144, 0.1561,0.5168, 0.1694,0.4064, 0.176,0.5819,
        0.211,0.5706, 0.237,0.504, 0.2139,0.5588, 0.2031,0.5794, 0.2308,0.5211, 0.4626,0.9694, 0.4481,0.7795,
        0.4436,1, 0.3764,1, 0.3023,0.6424, 0.2929,0.8454, 0.3289,0.6057, 0.4476,0.7778, 0.2949,0.8589,
        0.3397,0.952, 0.389,1, 0.3238,0.9244, 0.3371,0.8419, 0.3881,0.5661, 0,0.9615, 0.1279,1,
        0.0742,0.4414, 0.0192,0.5813, 0.1619,0.3267, 0.0612,0.4662, 0,0.6552, 0,0.7849, 0.2666,0.2629,
        0.1457,0.3429, 0.3404,0.9037, 0.3462,0.7585, 0.3818,0.6114, 0.3995,0.4293, 0,0.7798, 0,0.9581,
        0.0336,0.5408, 0,0.6904, 0.2113,1, 0.2918,0.9877, 0.359,0.2764, 0.2505,0.2675, 0.3527,0.2705,
        0.3846,0.3347, 0.3999,0.4421, 0.3785,0.3143, 0.1154,1, 0.2316,1, 0.2769,1, 0.3387,0.9109,
        0.2549,0.8947, 0.0261,0.8246, 0.0131,0.9825, 0.2418,1, 0.4444,0.8421, 0.3791,0.8421, 0.3922,0.9737,
        0.451,0.9737, 0.2288,0.386, 0.1961,0.386, 0.1895,0.4737, 0.2222,0.4737
      ],
    },
    maanagoTriangles: {
      2: [
        372,373,374, 372,374,375, 368,369,370, 368,370,371, 364,365,366, 364,366,367, 3,13,135,
        3,135,134, 3,7,137, 3,137,136, 7,13,139, 7,139,138, 7,14,141, 7,141,140,
        13,20,143, 13,143,142, 14,21,145, 14,145,144, 20,27,147, 20,147,146, 21,28,149,
        21,149,148, 27,34,151, 27,151,150, 28,35,153, 28,153,152, 34,41,155, 34,155,154,
        35,42,157, 35,157,156, 41,48,159, 41,159,158, 42,49,161, 42,161,160, 48,55,163,
        48,163,162, 49,56,165, 49,165,164, 55,62,167, 55,167,166, 56,63,169, 56,169,168,
        62,69,171, 62,171,170, 63,70,173, 63,173,172, 69,76,175, 69,175,174, 70,77,177,
        70,177,176, 77,78,179, 77,179,178, 78,79,181, 78,181,180, 79,80,183, 79,183,182,
        80,81,185, 80,185,184, 81,82,187, 81,187,186, 76,83,189, 76,189,188, 82,83,191,
        82,191,190, 86,87,193, 86,193,192, 86,88,195, 86,195,194, 84,85,197, 84,197,196,
        84,87,199, 84,199,198, 85,89,201, 85,201,200, 88,89,203, 88,203,202, 93,95,205,
        93,205,204, 93,94,207, 93,207,206, 91,92,209, 91,209,208, 91,94,211, 91,211,210,
        92,96,213, 92,213,212, 95,96,215, 95,215,214, 104,106,217, 104,217,216, 111,113,219,
        111,219,218, 98,99,221, 98,221,220, 99,100,223, 99,223,222, 103,104,225, 103,225,224,
        110,111,227, 110,227,226, 102,103,229, 102,229,228, 100,101,231, 100,231,230, 101,102,233,
        101,233,232, 106,107,235, 106,235,234, 109,110,237, 109,237,236, 108,109,239, 108,239,238,
        113,114,241, 113,241,240, 114,115,243, 114,243,242, 98,115,245, 98,245,244, 107,108,247,
        107,247,246, 11,10,3, 10,9,3, 13,12,3, 12,11,3, 8,7,3, 9,8,3,
        8,12,13, 7,8,13, 11,8,10, 8,9,10, 12,8,11, 15,14,7, 8,15,7,
        16,15,8, 9,16,8, 10,16,9, 16,10,17, 11,17,10, 17,11,18, 12,18,11,
        18,12,19, 13,19,12, 19,13,20, 15,21,14, 21,15,22, 16,22,15, 22,16,23,
        17,23,16, 23,17,24, 18,24,17, 24,18,25, 19,25,18, 25,19,26, 20,26,19,
        26,20,27, 22,28,21, 28,22,29, 23,29,22, 29,23,30, 24,30,23, 30,24,31,
        25,31,24, 31,25,32, 26,32,25, 32,26,33, 27,33,26, 33,27,34, 36,35,28,
        29,36,28, 37,36,29, 30,37,29, 31,37,30, 37,31,38, 32,38,31, 38,32,39,
        33,39,32, 39,33,40, 34,40,33, 40,34,41, 43,42,35, 36,43,35, 44,43,36,
        37,44,36, 45,44,37, 38,45,37, 46,45,38, 39,46,38, 40,46,39, 46,40,47,
        41,47,40, 47,41,48, 50,49,42, 43,50,42, 44,51,43, 51,50,43, 52,51,44,
        45,52,44, 53,52,45, 46,53,45, 47,53,46, 53,47,54, 48,54,47, 54,48,55,
        57,56,49, 50,57,49, 51,57,50, 57,51,58, 52,58,51, 58,52,59, 53,59,52,
        59,53,60, 54,60,53, 60,54,61, 55,61,54, 61,55,62, 57,63,56, 63,57,64,
        58,64,57, 64,58,65, 59,65,58, 65,59,66, 60,66,59, 66,60,67, 61,67,60,
        67,61,68, 62,68,61, 68,62,69, 64,70,63, 70,64,71, 65,71,64, 71,65,72,
        66,72,65, 72,66,73, 67,73,66, 73,67,74, 68,74,67, 74,68,75, 69,75,68,
        75,69,76, 71,77,70, 77,71,78, 72,78,71, 78,72,79, 73,79,72, 79,73,80,
        74,80,73, 80,74,81, 75,81,74, 81,75,82, 76,82,75, 82,76,83, 88,87,86,
        84,90,85, 87,90,84, 88,90,87, 90,89,85, 89,90,88, 94,95,93, 97,91,92,
        97,94,91, 97,95,94, 96,97,92, 97,96,95, 100,122,132, 105,104,106, 129,105,106,
        122,126,132, 112,111,113, 98,99,132, 99,100,132, 128,105,129, 128,126,122, 104,128,103,
        105,128,104, 111,118,110, 118,111,112, 118,112,113, 123,102,103, 124,122,100, 101,124,100,
        124,101,102, 123,124,102, 131,106,107, 131,129,106, 130,109,110, 118,130,110, 130,108,109,
        114,119,113, 119,118,113, 115,119,114, 119,115,98, 119,98,132, 125,128,122, 128,125,103,
        125,123,103, 124,121,122, 121,124,123, 121,125,122, 125,121,123, 108,133,107, 130,133,108,
        133,131,107, 126,117,132, 117,119,132, 120,130,118, 120,133,130, 116,120,118, 120,116,117,
        119,116,118, 117,116,119, 133,127,131, 120,127,133, 127,120,117, 127,117,126, 131,127,129,
        127,128,129, 128,127,126
      ],
      3: [
        372,373,374, 372,374,375, 368,369,370, 368,370,371, 364,365,366, 364,366,367, 3,13,249,
        3,249,248, 10,12,251, 10,251,250, 8,10,253, 8,253,252, 3,7,255, 3,255,254,
        7,14,257, 7,257,256, 13,20,259, 13,259,258, 14,21,261, 14,261,260, 20,27,263,
        20,263,262, 21,28,265, 21,265,264, 27,34,267, 27,267,266, 28,35,269, 28,269,268,
        34,41,271, 34,271,270, 35,42,273, 35,273,272, 41,48,275, 41,275,274, 42,49,277,
        42,277,276, 48,55,279, 48,279,278, 49,56,281, 49,281,280, 55,62,283, 55,283,282,
        56,63,285, 56,285,284, 62,69,287, 62,287,286, 63,70,289, 63,289,288, 69,76,291,
        69,291,290, 77,78,293, 77,293,292, 70,77,295, 70,295,294, 78,79,297, 78,297,296,
        79,80,299, 79,299,298, 80,81,301, 80,301,300, 81,82,303, 81,303,302, 82,83,305,
        82,305,304, 76,83,307, 76,307,306, 84,85,309, 84,309,308, 84,87,311, 84,311,310,
        86,87,313, 86,313,312, 86,88,315, 86,315,314, 85,89,317, 85,317,316, 88,89,319,
        88,319,318, 93,94,321, 93,321,320, 93,95,323, 93,323,322, 91,92,325, 91,325,324,
        91,94,327, 91,327,326, 92,96,329, 92,329,328, 95,96,331, 95,331,330, 111,113,333,
        111,333,332, 106,107,335, 106,335,334, 101,102,337, 101,337,336, 100,101,339, 100,339,338,
        103,104,341, 103,341,340, 99,100,343, 99,343,342, 110,111,345, 110,345,344, 113,114,347,
        113,347,346, 104,106,349, 104,349,348, 102,103,351, 102,351,350, 108,109,353, 108,353,352,
        98,99,355, 98,355,354, 98,115,357, 98,357,356, 114,115,359, 114,359,358, 107,108,361,
        107,361,360, 109,110,363, 109,363,362, 10,11,3, 9,10,3, 3,12,13, 11,12,3,
        12,11,10, 9,8,10, 7,8,3, 8,9,3, 7,14,15, 8,7,15, 8,15,16,
        9,8,16, 10,16,17, 16,10,9, 11,17,18, 17,11,10, 12,18,19, 18,12,11,
        13,19,20, 19,13,12, 15,21,22, 21,15,14, 16,22,23, 22,16,15, 17,23,24,
        23,17,16, 18,24,25, 24,18,17, 19,25,26, 25,19,18, 20,26,27, 26,20,19,
        22,28,29, 28,22,21, 23,29,30, 29,23,22, 24,30,31, 30,24,23, 25,31,32,
        31,25,24, 26,32,33, 32,26,25, 27,33,34, 33,27,26, 28,35,36, 29,28,36,
        29,36,37, 30,29,37, 31,37,38, 37,31,30, 32,38,39, 38,32,31, 33,39,40,
        39,33,32, 34,40,41, 40,34,33, 35,42,43, 36,35,43, 36,43,44, 37,36,44,
        37,44,45, 38,37,45, 38,45,46, 39,38,46, 40,46,47, 46,40,39, 41,47,48,
        47,41,40, 42,49,50, 43,42,50, 44,43,51, 43,50,51, 44,51,52, 45,44,52,
        45,52,53, 46,45,53, 46,53,54, 47,46,54, 48,54,55, 54,48,47, 49,56,57,
        50,49,57, 50,57,58, 51,50,58, 52,58,59, 58,52,51, 53,59,60, 59,53,52,
        54,60,61, 60,54,53, 55,61,62, 61,55,54, 57,63,64, 63,57,56, 58,64,65,
        64,58,57, 59,65,66, 65,59,58, 60,66,67, 66,60,59, 61,67,68, 67,61,60,
        62,68,69, 68,62,61, 64,70,71, 70,64,63, 65,71,72, 71,65,64, 66,72,73,
        72,66,65, 67,73,74, 73,67,66, 68,74,75, 74,68,67, 69,75,76, 75,69,68,
        71,77,78, 77,71,70, 72,78,79, 78,72,71, 73,79,80, 79,73,72, 74,80,81,
        80,74,73, 75,81,82, 81,75,74, 76,82,83, 82,76,75, 90,84,85, 90,87,84,
        87,90,86, 90,88,86, 89,90,85, 90,89,88, 95,94,93, 91,97,92, 94,97,91,
        95,97,94, 97,96,92, 96,97,95, 111,112,113, 106,131,107, 101,124,102, 124,100,132,
        124,101,100, 128,104,103, 100,99,132, 118,111,110, 111,118,112, 112,118,113, 118,114,113,
        104,105,106, 128,105,104, 131,129,127, 129,105,128, 129,131,106, 105,129,106, 129,126,127,
        126,129,128, 102,123,103, 124,123,102, 108,130,109, 99,119,132, 119,99,98, 115,119,98,
        118,119,114, 119,115,114, 125,128,103, 123,125,103, 125,126,128, 126,117,127, 117,126,132,
        119,117,132, 133,108,107, 133,130,108, 131,133,107, 133,131,127, 130,133,127, 121,123,124,
        121,125,123, 130,120,109, 120,130,127, 117,120,127, 109,120,110, 120,118,110, 125,122,126,
        121,122,125, 122,121,124, 122,124,132, 126,122,132, 120,116,118, 116,120,117, 116,119,118,
        116,117,119
      ],
    },
    utsubo: {
      '2': [
        0,0, 0.0495,0, 0,0.0142, 0.0016,0.0142, 0.0107,0.0142, 0.0198,0.0142, 0.0305,0.0142,
        0.0413,0.0142, 0.0578,0.0142, 0,0.0508, 0.0083,0.0508, 0.0421,0.0508, 0.0759,0.0508, 0.0932,0.0508,
        0.1106,0.0508, 0.1271,0.0508, 0.0083,0.0955, 0.0248,0.0955, 0.1213,0.0955, 0.2178,0.0955, 0.2583,0.0955,
        0.2987,0.0955, 0.3152,0.0955, 0.0413,0.1524, 0.0578,0.1524, 0.1922,0.1524, 0.3267,0.1524, 0.3738,0.1524,
        0.4208,0.1524, 0.4373,0.1524, 0.0974,0.2256, 0.1139,0.2256, 0.3028,0.2256, 0.4917,0.2256, 0.5206,0.2256,
        0.5495,0.2256, 0.566,0.2256, 0.1832,0.3069, 0.1997,0.3069, 0.415,0.3069, 0.6304,0.3069, 0.6675,0.3069,
        0.7046,0.3069, 0.7211,0.3069, 0.2789,0.3963, 0.2954,0.3963, 0.5256,0.3963, 0.7558,0.3963, 0.7995,0.3963,
        0.8432,0.3963, 0.8597,0.3963, 0.3383,0.4736, 0.3548,0.4736, 0.585,0.4736, 0.8152,0.4736, 0.8639,0.4736,
        0.9125,0.4736, 0.929,0.4736, 0.4175,0.5671, 0.434,0.5671, 0.6279,0.5671, 0.8218,0.5671, 0.8886,0.5671,
        0.9554,0.5671, 0.9719,0.5671, 0.533,0.6646, 0.5495,0.6646, 0.6873,0.6646, 0.8251,0.6646, 0.9068,0.6646,
        0.9884,0.6646, 1,0.6646, 0.5858,0.7297, 0.6023,0.7297, 0.7203,0.7297, 0.8383,0.7297, 0.9167,0.7297,
        0.995,0.7297, 1,0.7297, 0.6056,0.7906, 0.6221,0.7906, 0.769,0.7866, 0.8597,0.7906, 0.9505,0.7866,
        0.9983,0.7906, 1,0.7906, 0.6287,0.8476, 0.6452,0.8476, 0.835,0.8516, 0.8729,0.8476, 0.9109,0.8516,
        0.9884,0.8476, 1,0.8476, 0.665,0.9085, 0.6815,0.9085, 0.7632,0.9085, 0.8449,0.9085, 0.9035,0.9085,
        0.962,0.9085, 0.9785,0.9085, 0.7145,0.9533, 0.731,0.9533, 0.7913,0.9533, 0.8515,0.9533, 0.8952,0.9533,
        0.9389,0.9533, 0.9554,0.9533, 0.7838,0.9858, 0.8003,0.9858, 0.8259,0.9858, 0.8515,0.9858, 0.8804,0.9858,
        0.9092,0.9858, 0.9257,0.9858, 0.7921,1, 0.9175,1
      ],
      '3': [
        0,0, 0.0647,0, 0,0.0126, 0.0124,0.0126, 0.0187,0.0126, 0.0249,0.0126, 0.0386,0.0126,
        0.0522,0.0126, 0.0771,0.0126, 0,0.0451, 0.0075,0.0451, 0.0361,0.0451, 0.0647,0.0451, 0.0734,0.0451,
        0.0821,0.0451, 0.107,0.0451, 0.0174,0.0848, 0.0423,0.0848, 0.1007,0.0848, 0.1592,0.0848, 0.1779,0.0848,
        0.1965,0.0848, 0.2214,0.0848, 0.107,0.1426, 0.1318,0.1426, 0.26,0.1426, 0.3881,0.1426, 0.444,0.1426,
        0.5,0.1426, 0.5249,0.1426, 0.2264,0.2112, 0.2512,0.2112, 0.4341,0.2112, 0.6169,0.2112, 0.643,0.2112,
        0.6692,0.2112, 0.694,0.2112, 0.3308,0.2834, 0.3557,0.2834, 0.5236,0.2834, 0.6915,0.2834, 0.75,0.2834,
        0.8085,0.2834, 0.8333,0.2834, 0.4204,0.3809, 0.4453,0.3809, 0.5784,0.3809, 0.7114,0.3809, 0.8122,0.3809,
        0.9129,0.3809, 0.9378,0.3809, 0.4055,0.5036, 0.4303,0.5036, 0.5684,0.5036, 0.7065,0.5036, 0.8321,0.5036,
        0.9577,0.5036, 0.9826,0.5036, 0.3905,0.5578, 0.4154,0.5578, 0.5585,0.5578, 0.7015,0.5578, 0.842,0.5578,
        0.9826,0.5578, 1,0.5578, 0.3856,0.63, 0.4104,0.63, 0.556,0.63, 0.7015,0.63, 0.847,0.63,
        0.9925,0.63, 1,0.63, 0.3806,0.6949, 0.4055,0.6949, 0.551,0.6949, 0.6965,0.6949, 0.847,0.6949,
        0.9975,0.6949, 1,0.6949, 0.4005,0.7599, 0.4254,0.7599, 0.5622,0.7563, 0.6965,0.7599, 0.8308,0.7635,
        0.9726,0.7599, 0.9975,0.7599, 0.4254,0.8141, 0.4502,0.8141, 0.6269,0.8177, 0.6891,0.8141, 0.7512,0.8177,
        0.9478,0.8141, 0.9726,0.8141, 0.4751,0.8718, 0.5,0.8718, 0.5983,0.8718, 0.6965,0.8718, 0.7973,0.8718,
        0.898,0.8718, 0.9229,0.8718, 0.5249,0.9224, 0.5498,0.9224, 0.6231,0.9224, 0.6965,0.9224, 0.7699,0.9224,
        0.8433,0.9224, 0.8682,0.9224, 0.5846,0.9765, 0.6095,0.9765, 0.653,0.9765, 0.6965,0.9765, 0.74,0.9765,
        0.7836,0.9765, 0.8085,0.9765, 0.597,1, 0.796,1
      ],
      '4': [
        0.9395,0, 0.9893,0, 0.9306,0.0137, 0.9484,0.0137, 0.9564,0.0137, 0.9644,0.0137, 0.9724,0.0137,
        0.9804,0.0137, 0.9982,0.0137, 0.927,0.049, 0.9448,0.049, 0.9528,0.049, 0.9609,0.049, 0.9778,0.049,
        0.9947,0.049, 1,0.049, 0.895,0.1039, 0.9128,0.1039, 0.9262,0.1039, 0.9395,0.1039, 0.9689,0.1039,
        0.9982,0.1039, 1,0.1039, 0.7527,0.1706, 0.7705,0.1706, 0.8247,0.1706, 0.879,0.1706, 0.9351,0.1706,
        0.9911,0.1706, 1,0.1706, 0.5107,0.2137, 0.5285,0.2137, 0.6254,0.2137, 0.7224,0.2137, 0.8496,0.2137,
        0.9769,0.2137, 0.9947,0.2137, 0.3897,0.2725, 0.4075,0.2725, 0.4528,0.2725, 0.4982,0.2725, 0.7198,0.2725,
        0.9413,0.2725, 0.9591,0.2725, 0.2651,0.3863, 0.2829,0.3863, 0.3212,0.3863, 0.3594,0.3863, 0.5916,0.3863,
        0.8238,0.3863, 0.8416,0.3863, 0.1192,0.5275, 0.137,0.5275, 0.2037,0.5275, 0.2705,0.5275, 0.4475,0.5275,
        0.6246,0.5275, 0.6423,0.5275, 0.0587,0.5902, 0.0765,0.5902, 0.1664,0.5902, 0.2562,0.5902, 0.4084,0.5902,
        0.5605,0.5902, 0.5783,0.5902, 0.016,0.6569, 0.0338,0.6569, 0.1326,0.6569, 0.2313,0.6569, 0.3746,0.6569,
        0.5178,0.6569, 0.5356,0.6569, 0,0.7275, 0.0089,0.7275, 0.1005,0.7275, 0.1922,0.7275, 0.3407,0.7275,
        0.4893,0.7275, 0.5071,0.7275, 0,0.8059, 0.0053,0.8059, 0.0427,0.802, 0.137,0.8059, 0.2313,0.8137,
        0.4644,0.8059, 0.4822,0.8059, 0,0.8608, 0.0089,0.8608, 0.0961,0.8686, 0.137,0.8608, 0.1779,0.8686,
        0.4359,0.8608, 0.4537,0.8608, 0.0089,0.9118, 0.0267,0.9118, 0.0845,0.9118, 0.1423,0.9118, 0.2696,0.9118,
        0.3968,0.9118, 0.4146,0.9118, 0.0302,0.9549, 0.048,0.9549, 0.1112,0.9549, 0.1744,0.9549, 0.2607,0.9549,
        0.347,0.9549, 0.3648,0.9549, 0.0552,0.9824, 0.073,0.9824, 0.1237,0.9824, 0.1744,0.9824, 0.2375,0.9824,
        0.3007,0.9824, 0.3185,0.9824, 0.0641,1, 0.3096,1
      ],
    },
    utsuboTriangles: {
      2: [
        1,6,0, 7,1,8, 1,7,6, 3,2,0, 4,3,0, 6,5,0, 5,4,0,
        3,9,2, 9,3,10, 4,10,3, 10,4,11, 5,11,4, 11,5,12, 6,12,5,
        12,6,13, 7,13,6, 13,7,14, 8,14,7, 14,8,15, 10,16,9, 16,10,17,
        11,17,10, 17,11,18, 12,18,11, 18,12,19, 13,19,12, 19,13,20, 14,20,13,
        20,14,21, 15,21,14, 21,15,22, 17,23,16, 23,17,24, 18,24,17, 24,18,25,
        19,25,18, 25,19,26, 20,26,19, 26,20,27, 21,27,20, 27,21,28, 22,28,21,
        28,22,29, 24,30,23, 30,24,31, 25,31,24, 31,25,32, 26,32,25, 32,26,33,
        27,33,26, 33,27,34, 28,34,27, 34,28,35, 29,35,28, 35,29,36, 31,37,30,
        37,31,38, 32,38,31, 38,32,39, 33,39,32, 39,33,40, 34,40,33, 40,34,41,
        35,41,34, 41,35,42, 36,42,35, 42,36,43, 38,44,37, 44,38,45, 39,45,38,
        45,39,46, 40,46,39, 46,40,47, 41,47,40, 47,41,48, 42,48,41, 48,42,49,
        43,49,42, 49,43,50, 45,51,44, 51,45,52, 46,52,45, 52,46,53, 47,53,46,
        53,47,54, 48,54,47, 54,48,55, 49,55,48, 55,49,56, 50,56,49, 56,50,57,
        52,58,51, 58,52,59, 53,59,52, 59,53,60, 54,60,53, 60,54,61, 55,61,54,
        61,55,62, 56,62,55, 62,56,63, 57,63,56, 63,57,64, 59,65,58, 65,59,66,
        60,66,59, 66,60,67, 61,67,60, 67,61,68, 62,68,61, 68,62,69, 63,69,62,
        69,63,70, 64,70,63, 70,64,71, 66,72,65, 72,66,73, 67,73,66, 73,67,74,
        68,74,67, 74,68,75, 69,75,68, 75,69,76, 70,76,69, 76,70,77, 71,77,70,
        78,77,71, 73,79,72, 79,73,80, 74,80,73, 80,74,81, 75,81,74, 81,75,82,
        76,82,75, 82,76,83, 77,84,76, 84,83,76, 77,85,84, 85,77,78, 80,86,79,
        86,80,87, 81,87,80, 87,81,88, 82,88,81, 88,82,89, 83,90,82, 90,89,82,
        83,91,90, 91,83,84, 84,92,91, 92,84,85, 87,93,86, 93,87,94, 88,95,87,
        95,94,87, 88,96,95, 96,88,89, 90,97,96, 89,90,96, 91,98,90, 98,97,90,
        91,99,98, 99,91,92, 94,100,93, 100,94,101, 95,101,94, 101,95,102, 96,102,95,
        102,96,103, 97,104,96, 104,103,96, 97,105,104, 105,97,98, 98,106,105, 106,98,99,
        101,107,100, 107,101,108, 102,108,101, 108,102,109, 103,109,102, 110,109,103, 104,111,103,
        111,110,103, 104,112,111, 112,104,105, 105,113,112, 113,105,106, 110,115,114, 109,110,114,
        110,111,115, 108,114,107, 108,109,114, 115,112,113, 111,112,115
      ],
      3: [
        0,3,2, 4,3,0, 5,4,0, 1,5,0, 5,1,6, 7,1,8, 1,7,6,
        2,10,9, 10,2,3, 4,11,10, 3,4,10, 5,11,4, 11,5,12, 6,12,5,
        12,6,13, 7,13,6, 13,7,14, 8,14,7, 14,8,15, 9,17,16, 9,10,17,
        11,17,10, 17,11,18, 12,18,11, 18,12,19, 13,19,12, 19,13,20, 14,20,13,
        20,14,21, 15,21,14, 21,15,22, 16,24,23, 24,16,17, 18,25,24, 17,18,24,
        19,25,18, 25,19,26, 20,26,19, 26,20,27, 21,27,20, 27,21,28, 22,28,21,
        28,22,29, 23,31,30, 31,23,24, 24,32,31, 32,24,25, 26,33,32, 25,26,32,
        27,33,26, 33,27,34, 28,34,27, 34,28,35, 29,35,28, 35,29,36, 30,38,37,
        38,30,31, 31,39,38, 39,31,32, 32,40,39, 40,32,33, 33,41,40, 41,33,34,
        35,42,41, 34,35,41, 36,42,35, 42,36,43, 37,45,44, 45,37,38, 38,46,45,
        46,38,39, 39,47,46, 47,39,40, 40,48,47, 48,40,41, 41,49,48, 49,41,42,
        42,50,49, 50,42,43, 44,52,51, 52,44,45, 45,53,52, 53,45,46, 46,54,53,
        54,46,47, 47,55,54, 55,47,48, 48,56,55, 56,48,49, 49,57,56, 57,49,50,
        51,59,58, 59,51,52, 52,60,59, 60,52,53, 53,61,60, 61,53,54, 54,62,61,
        62,54,55, 55,63,62, 63,55,56, 56,64,63, 64,56,57, 58,66,65, 66,58,59,
        59,67,66, 67,59,60, 60,68,67, 68,60,61, 61,69,68, 69,61,62, 62,70,69,
        70,62,63, 63,71,70, 71,63,64, 65,73,72, 73,65,66, 66,74,73, 74,66,67,
        67,75,74, 75,67,68, 68,76,75, 76,68,69, 69,77,76, 77,69,70, 70,78,77,
        78,70,71, 73,79,72, 79,73,80, 74,81,73, 81,80,73, 74,82,81, 82,74,75,
        75,83,82, 83,75,76, 76,84,83, 84,76,77, 77,85,84, 85,77,78, 80,86,79,
        86,80,87, 81,87,80, 87,81,88, 82,88,81, 89,88,82, 82,90,89, 90,82,83,
        83,91,90, 91,83,84, 84,92,91, 92,84,85, 87,93,86, 93,87,94, 88,94,87,
        95,94,88, 88,96,95, 88,89,96, 90,96,89, 96,90,97, 91,97,90, 98,97,91,
        91,99,98, 99,91,92, 94,100,93, 100,94,101, 95,101,94, 101,95,102, 96,102,95,
        102,96,103, 97,104,96, 104,103,96, 97,105,104, 105,97,98, 98,106,105, 106,98,99,
        101,107,100, 107,101,108, 102,108,101, 108,102,109, 103,109,102, 110,109,103, 104,111,103,
        111,110,103, 104,112,111, 112,104,105, 105,113,112, 113,105,106, 110,115,114, 109,110,114,
        110,111,115, 108,114,107, 108,109,114, 115,112,113, 111,112,115
      ],
    },
  };
  // Anatomical landmarks link each painted view to the next. Eye contours,
  // fin roots and tail tips move with the supporting trunk as they turn into
  // depth. Each triangle carries texture coordinates from both originals.
  // At the last oblique the far cheek comes into view behind the nose.
  // Register the two leading edges *before* choosing the visible pigment.
  // Only the continuous upper face participates; the far fin is separate.
  function meetCheeks(work,box,x0,y0,t){
    const start=Math.max(box.top,Math.floor(y0-54)),end=Math.min(box.bottom,Math.ceil(y0+22));
    for(let y=start;y<end;y++){
      const row=y*448;
      let a=Math.floor(x0-7),b=a;
      if((work.first[row+a]>>>24)<100 || (work.second[row+b]>>>24)<100)continue;
      while(a<box.right-1 && (work.first[row+a+1]>>>24)>80)a++;
      while(b<box.right-1 && (work.second[row+b+1]>>>24)>80)b++;
      if(a===b || Math.max(a,b)>x0+49)continue;
      const to=Math.round(lerp(a,b,t)),base=Math.min(a,b)-29;
      for(let i=0;i<2;i++){
        const input=i?work.second:work.first,edge=i?b:a;
        if(edge===to)continue;
        const step=edge>to?1:-1;
        for(let x=step===1?base+1:to; x>base && x<=to; x+=step){
          input[row+x]=input[row+base+Math.round((x-base)*(edge-base)/(to-base))];
        }
        if(edge>to)input.fill(0,row+to+1,row+edge+1);
      }
    }
  }
  function projectRiggedTurn(raster, a, b, p, bend, rig, triangleList, alignFace=false, portrait=null) {
    const t=p.mix;
    const pa=(p.from===3 && rig['3left']) || rig[p.from], pb=rig[p.to], x0=p.target[0]*448, y0=p.target[1]*224;
    const side=Math.cos(p.heading*Math.PI/6), width=lerp(a.width,b.width,t);
    const vertices=[];
    const at=portrait ? t+.5*t*(1-t) : t;
    for(let i=0;i<pa.length;i+=2){
      // Negative columns contain the trailing flank only. Contract
      // it onto the near fin as the head passes in front of the tail.
      let ax=pa[i],bx=pb[i];
      if(portrait && bx<0){
        let root=i+2;
        while(pb[root]<0)root+=2;
        ax=lerp(ax,pa[root],Math.min(1,t*1.9));
        bx=0;
      }
      const dx=lerp((ax-a.head[0])*a.width,(bx-b.head[0])*b.width,at);
      const dy=lerp((pa[i+1]-a.head[1])*a.height,(pb[i+1]-b.head[1])*b.height,t);
      const rear=clamp(-dx*side/Math.max(1,width*.72),0,1);
      vertices.push([x0+dx+bend*Math.min(16,width*.055)*rear*rear,y0+dy]);
    }
    const aw=a.image.width,ah=a.image.height,bw=b.image.width,bh=b.image.height;
    const buffers=turnBuffers();
    const box={left:446,right:2,top:222,bottom:2};
    const weight=portrait ? clamp((t-.26)/.2,0,1) : clamp((t-.35)/.3,0,1),pigment=weight*weight*(3-2*weight);
    for(let k=0;k<triangleList.length;k+=3){
      const i=triangleList[k],j=triangleList[k+1],h=triangleList[k+2];
      const [x,y]=vertices[i], [x1,y1]=vertices[j], [x2,y2]=vertices[h];
      const ux=x1-x,uy=y1-y,vx=x2-x,vy=y2-y,area=ux*vy-uy*vx;
      if(Math.abs(area)<.01)continue;
      const left=Math.max(2,Math.floor(Math.min(x,x1,x2))),right=Math.min(446,Math.ceil(Math.max(x,x1,x2)));
      const top=Math.max(2,Math.floor(Math.min(y,y1,y2))),bottom=Math.min(222,Math.ceil(Math.max(y,y1,y2)));
      box.left=Math.min(box.left,left);box.right=Math.max(box.right,right);
      box.top=Math.min(box.top,top);box.bottom=Math.max(box.bottom,bottom);
      for(let row=top;row<bottom;row++){
        const dy=row+.5-y;
        let u=((left+.5-x)*vy-dy*vx)/area, v=(ux*dy-uy*(left+.5-x))/area;
        for(let col=left;col<right;col++,u+=vy/area,v-=uy/area){
          if(u<-.00001||v<-.00001||u+v>1.00001)continue;
          const w=1-u-v;
          const ax=Math.floor((pa[2*i]*w+pa[2*j]*u+pa[2*h]*v)*aw);
          const ay=Math.floor((pa[2*i+1]*w+pa[2*j+1]*u+pa[2*h+1]*v)*ah);
          const bx=Math.floor((pb[2*i]*w+pb[2*j]*u+pb[2*h]*v)*bw);
          const by=Math.floor((pb[2*i+1]*w+pb[2*j+1]*u+pb[2*h+1]*v)*bh);
          const ca=ax>=0&&ax<aw&&ay>=0&&ay<ah ? a.words[ay*aw+ax] : 0;
          const cb=bx>=0&&bx<bw&&by>=0&&by<bh ? b.words[by*bw+bx] : 0;
          const dest=row*448+col;
          buffers.first[dest]=ca;buffers.second[dest]=cb;
        }
      }
    }
    // Move a single opaque contour through the two registered textures.
    // Semi-transparent blends would expose a second jaw, dorsal edge or fin.
    if(alignFace)meetCheeks(buffers,box,x0,y0,t);
    // Reveal the full frontal outline as soon as the tail is occluded.
    // The registered landmarks still rotate until the exact front view.
    const reveal=portrait ? Math.min(1,t*t*3.5+.12*t) : t;
    coverageField(buffers,box,reveal,0,false);
    // Keep thin fin roots from breaking at the midpoint of a whole-body turn.
    // The distance field uses sixteenths of a pixel and excludes empty texels.
    const cutoff=rig[0] ? -64*t*(1-t) : 0;
    for(let y=box.top;y<box.bottom;y++)for(let x=box.left;x<box.right;x++){
      const i=y*448+x;
      // A one-pixel whisker is narrower than the contour field. Keep
      // its full length from one registered view below the lower lip.
      if(portrait==='namazu' && y>y0+7){
        raster.words[i]=t<.375 ? buffers.first[i] : buffers.second[i];
        continue;
      }
      if(buffers.field[i]<cutoff)continue;
      const ca=buffers.first[i],cb=buffers.second[i];
      if((ca>>>24)<81){raster.words[i]=cb;continue;}
      if((cb>>>24)<81){raster.words[i]=ca;continue;}
      raster.words[i]=(255<<24)|(Math.round(lerp(ca>>>16&255,cb>>>16&255,pigment))<<16)
        |(Math.round(lerp(ca>>>8&255,cb>>>8&255,pigment))<<8)|Math.round(lerp(ca&255,cb&255,pigment));
    }
  }
  function projectFightTurn(raster, a, b, p, bend, id) {
    const meshPair=(portraitTurns[id] || finLandmarks[id])?.[p.from];
    if(meshPair && p.mix){
      const [aKeys,bKeys,faces]=meshPair;
      const portrait=portraitTurns[id] && p.from===2 ? id : null;
      const alignFace=!portrait && p.from===2 && id!=='tachiuo' && id!=='maanago';
      projectRiggedTurn(raster,a,b,p,bend,{[p.from]:aKeys,[p.to]:bKeys},faces,alignFace,portrait);
      return;
    }
    const triangles=turnSurfaces[id+'Triangles']?.[p.from];
    if(triangles && p.mix){
      projectRiggedTurn(raster,a,b,p,bend,turnSurfaces[id],triangles);
      return;
    }
    const raw = turnBuffers(), t = p.mix;
    const first = projectFightView(raw.first, a, b, p, bend, true);
    if (!t) { raster.words.set(raw.first); return; }
    const second = projectFightView(raw.second, a, b, p, bend, false);
    if (!warpedFight) {
      warpedFight = {...raw, first:new Uint32Array(448*224), second:new Uint32Array(448*224), mask:new Uint8Array(224*112), weights:new Uint16Array(4*448),
        upper:new Float32Array(57*4),lower:new Float32Array(57*4),
        coverageRows:new Float32Array(224*4),coverageSpans:new Float32Array(224*4)};
    }
    const warped = warpedFight;
    const box = {
      left:Math.max(2,Math.min(first.left,second.left)-12),
      right:Math.min(446,Math.max(first.right,second.right)+12),
      top:Math.max(2,Math.min(first.top,second.top)-12),
      bottom:Math.min(222,Math.max(first.bottom,second.bottom)+12)
    };
    const middle = pose(id, 7, (p.from + p.to) * .5);
    const pair = Math.round(p.from * (native[id]?.dense ? 4 : 1));
    warpFightViews(raw, warped, box, p, middle, pairFlow(id, pair));
    registerFightContours(warped, raw, box, p);
    const area = lerp(a.mass.area, b.mass.area, t);
    const stride=contourField(raw.first,warped.mask,warped.firstDistance,box);
    contourField(raw.second,warped.mask,warped.secondDistance,box);
    const faceX=p.target[0]*448,side=Math.cos(p.heading*Math.PI/6);
    const width=lerp(a.width,b.width,t);
    const weights=warped.weights;
    // Keep the narrow root of an exposed pectoral joined while its far edge
    // crosses the belly between a pair of independently painted shark views.
    const finOverlap=id==='torafuzame' ? 8*t*(1-t) : 0;
    const widths=[.48,.36,.23,.14];
    for(let x=box.left;x<box.right;x++){
      const rear=clamp((faceX-x)*side/Math.max(20,width*.55),0,1),handover=.44+.12*rear;
      // Matching cheeks and scales turn gradually. At unmatched high-contrast
      // edges shorten the local handover to keep a single readable contour.
      for(let contrast=0;contrast<4;contrast++){
        const half=widths[contrast];
        const mix=clamp((t-handover+half)/(2*half),0,1);
        weights[contrast*448+x]=Math.round(256*mix*mix*(3-2*mix));
      }
    }
    for(let y=box.top;y<box.bottom;y++){
      const row=((y-box.top)>>1)*stride;
      for(let x=box.left;x<box.right;x++){
        const i=y*448+x,ca=raw.first[i],cb=raw.second[i],av=ca>>>24,bv=cb>>>24;
        if(av<81||bv<81){
          if(av<81 && bv<81)continue;
          const j=row+((x-box.left)>>1);
          const da=warped.firstDistance[j],db=warped.secondDistance[j];
          const va=av>=81?Math.max(1,da):Math.min(-1,da);
          const vb=bv>=81?Math.max(1,db):Math.min(-1,db);
          if((1-t)*va+t*vb>=-finOverlap)raster.words[i]=av>=81?ca:cb;
          continue;
        }
        const difference=Math.max(Math.abs((ca&255)-(cb&255)),
          Math.abs((ca>>>8&255)-(cb>>>8&255)),Math.abs((ca>>>16&255)-(cb>>>16&255)));
        const k=weights[Math.min(3,difference>>5)*448+x],j=256-k;
        const rb=(((ca&0xff00ff)*j+(cb&0xff00ff)*k)>>>8)&0xff00ff;
        const g=(((ca&0xff00)*j+(cb&0xff00)*k)>>>8)&0xff00;
        raster.words[i]=0xff000000|rb|g;
      }
    }
    removeIsolatedTips(raster.words, box, warped, Math.max(6, area * .007));
  }
  const fightAngles = new Map();
  function denseFightPose(id, heading) {
    let keys = fightAngles.get(id);
    if (!keys) {
      const costs = [];
      let previous;
      for (let i = 0; i <= 24; i++) {
        const p = pose(id,7,i/4), box = source(id,p.cell), lip = sourceHead(id,p.cell,p.flip);
        const w = box[2] * cellScale(id,p.cell), h = box[3] * cellScale(id,p.cell);
        const point = [(lip[0]-.5)*w, (lip[1]-.5)*h, w, h];
        if (previous) {
          costs.push(4 + Math.hypot(point[0]-previous[0],point[1]-previous[1])
            + .45*Math.abs(point[2]-previous[2]) + .4*Math.abs(point[3]-previous[3]));
        }
        previous = point;
      }
      keys = [0];
      for (let half = 0; half < 2; half++) {
        const start = half * 12, total = costs.slice(start,start+12).reduce((sum,c)=>sum+c,0);
        let cumulative = 0;
        for (let j = 0; j < 12; j++) {
          cumulative += costs[start+j];
          keys.push(half*3 + .33*(j+1)/4 + .67*3*cumulative/total);
        }
      }
      keys[12]=3;keys[24]=6;
      fightAngles.set(id,keys);
    }
    const q = pose(id,7,heading);
    if (heading===6) return q;
    let i = 0;
    while (i<23 && keys[i+1]<=heading) i++;
    return {...q,from:i/4,to:(i+1)/4,mix:clamp((heading-keys[i])/(keys[i+1]-keys[i]),0,1)};
  }

// A single pixel wide feeler must stay attached to the head at an
  // intermediate angle. Filter coverage and colour together. A clear
  // background contributes no black to an edge pixel.
  // A left-facing stroke must sample the same four texels as the
  // right-facing one, including for a precisely vertical movement.
  // Keep x in joint space and reverse the memory stride on the left.
  function shellPixel(words,w,h,x,y,reflected=false){
    if(x<=-1||y<=-1||x>=w||y>=h)return 0;
    const ix=Math.floor(x),iy=Math.floor(y),i=iy*w+(reflected?w-1-ix:ix),step=reflected?-1:1;
    const a=ix>=0&&iy>=0?words[i]:0,b=ix<w-1&&iy>=0?words[i+step]:0;
    const c=ix>=0&&iy<h-1?words[i+w]:0,d=ix<w-1&&iy<h-1?words[i+w+step]:0;
    if(!(a|b|c|d))return 0;
    const u=x-ix,v=y-iy;
    if(u===0&&v===0)return a;
    // The brush grain on a shell is only a dot or two wide. Sharpen
    // the interior filter only. Preserve linear subpixel coverage at edges.
    if(((a&b&c&d)>>>24)===255){
      const x=u*u*(3-2*u),y=v*v*(3-2*v);
      const aa=(1-x)*(1-y),bb=x*(1-y),cc=(1-x)*y,dd=x*y;
      return 0xff000000|Math.round((a&255)*aa+(b&255)*bb+(c&255)*cc+(d&255)*dd)|
        (Math.round((a>>8&255)*aa+(b>>8&255)*bb+(c>>8&255)*cc+(d>>8&255)*dd)<<8)|
        (Math.round((a>>16&255)*aa+(b>>16&255)*bb+(c>>16&255)*cc+(d>>16&255)*dd)<<16);
    }
    const wa=(a>>>24)*(1-u)*(1-v),wb=(b>>>24)*u*(1-v);
    const wc=(c>>>24)*(1-u)*v,wd=(d>>>24)*u*v;
    const alpha=wa+wb+wc+wd;
    if(alpha<.5)return 0;
    // A hairline at an oblique angle can land between all four centres.
    // Preserve its ink without broadening the opaque shell.
    const edge=alpha+.12*alpha*(1-alpha/255)*Math.min(1,4*(u*(1-u)+v*(1-v)));
    const r=(wa*(a&255)+wb*(b&255)+wc*(c&255)+wd*(d&255))/alpha;
    const g=(wa*(a>>8&255)+wb*(b>>8&255)+wc*(c>>8&255)+wd*(d>>8&255))/alpha;
    const z=(wa*(a>>16&255)+wb*(b>>16&255)+wc*(c>>16&255)+wd*(d>>16&255))/alpha;
    return Math.round(r)|(Math.round(g)<<8)|(Math.round(z)<<16)|(Math.round(edge)<<24);
  }
  // 24 pairs per animal. The encoded offsets are measured AFTER projecting
  // the two adjacent cameras into a common plane at the mouth. Spacing 8px,
  // origin (-288,-128), residuals in sixteenths of a display pixel.
  const shellParallax={
    tenagaebi:[
      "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"
    ],
    zarigani:[
      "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"
    ],
  };
  const shellPlanes=new Map();
  function shellPlane(id,index){
    const key=id+':'+index;
    if(shellPlanes.has(key))return shellPlanes.get(key);
    const values=new Int8Array(72*26*2),packed=atob(shellParallax[id][index]);
    for(let y=0,p=0;y<26;y++){
      const width=packed.charCodeAt(p++);
      if(!width)continue;
      const start=(y*72+packed.charCodeAt(p++))*2;
      for(let n=0;n<width*2;n++)values[start+n]=packed.charCodeAt(p++);
    }
    shellPlanes.set(key,values);
    return values;
  }
  function shellMix(a,b,t){
    if(a===b||!t)return a;
    if(t===1)return b;
    const wa=(a>>>24)*(1-t),wb=(b>>>24)*t,alpha=wa+wb;
    if(alpha<.5)return 0;
    const u=wb/alpha,v=1-u;
    // Conserve the coverage of subpixel antennae where one arm rolls
    // in front of the other. Avoid a thread disappearing at the crossing.
    const coverage=alpha+.09*(Math.max(a>>>24,b>>>24)-alpha)*4*t*(1-t);
    return (Math.round(coverage)<<24)|Math.round((a&255)*v+(b&255)*u)|
      (Math.round((a>>8&255)*v+(b>>8&255)*u)<<8)|
      (Math.round((a>>16&255)*v+(b>>16&255)*u)<<16);
  }

  // Use both 7.5-degree originals. The camera turns about the hook on a
  // tilted plane. Antennae, pincers and abdomen are at different heights,
  // so solve the remaining parallax on the measured local planes above.
  // Texture is always read from the originals, never from an earlier turn.
  function crustaceanTurn(ctx,image,id,p,bend){
    const yaw=p.heading||0;
    const key=rasterKey(image,id,'shell:'+yaw+':'+bend);
    const cached=cachedRaster(key);if(cached)return cached;
    const n=Math.min(23,Math.floor(yaw*4)),t=yaw*4-n;
    const first=pose(id,7,n/4),second=pose(id,7,(n+1)/4);
    const a=cellMesh(ctx,image,id,first.cell,first.flip);
    const b=cellMesh(ctx,image,id,second.cell,second.flip);
    const raster=reserveRaster(ctx,key);
    const aw=a.image.width,ah=a.image.height,ax=aw*a.head[0]-.5,ay=ah*a.head[1]-.5;
    const bw=b.image.width,bh=b.image.height,bx=bw*b.head[0]-.5,by=bh*b.head[1]-.5;
    const tx=p.target[0]*448-.5,ty=p.target[1]*224-.5;
    const angle=yaw*Math.PI/6,side=Math.cos(angle),front=Math.sin(angle);
    const shrimp=id==='tenagaebi',tilt=shrimp ? .405 : .433,scale=aw/a.width;
    const step=Math.PI/24,ca=Math.cos(step*t),sa=Math.sin(step*t);
    const cb=Math.cos(step*(t-1)),sb=Math.sin(step*(t-1));
    const blend=t*.18+.82*fade(t);
    const left=Math.max(2,Math.floor(tx-Math.max(ax,bx)/scale)-18);
    const right=Math.min(446,Math.ceil(tx+Math.max(aw-ax,bw-bx)/scale)+18);
    const top=Math.max(2,Math.floor(ty-Math.max(ay,by)/scale)-10);
    const bottom=Math.min(222,Math.ceil(ty+Math.max(ah-ay,bh-by)/scale)+10);
    if(t===0||t===1){
      const m=t===0?a:b,cx=t===0?ax:bx,cy=t===0?ay:by;
      for(let x=left;x<right;x++){
        const u=x-tx;
        const brace=bend*fade((-u*side-22)/145)*(.6+front)*5;
        const px=cx+scale*(u-brace*front);
        const py=cy+scale*(tilt*brace*side-ty);
        const i=Math.floor(px);
        if(i<-1||i>=m.image.width)continue;
        const lo=Math.max(top,Math.floor((Math.min(m.top[i]??224,m.top[i+1]??224)-py-1)/scale));
        const hi=Math.min(bottom,Math.ceil((Math.max(m.bottom[i]??0,m.bottom[i+1]??0)-py+1)/scale));
        for(let y=lo;y<hi;y++)
          raster.words[y*448+x]=shellPixel(m.words,m.image.width,m.image.height,px,py+scale*y);
      }
      return finishRaster(raster);
    }
    const plane=shellPlane(id,n);
    const inverseTilt=1/tilt;
    // The yaw correction does not depend on y. Compute it once per
    // column. The vertical bounds include both views and their fringes.
    for(let x=left;x<right;x++){
      const u=x-tx,gx=(288+u)/8,ix=Math.min(70,Math.max(0,gx|0)),fx=Math.min(1,Math.max(0,gx-ix));
      const brace=bend*fade((-u*side-22)/145)*(.6+front)*5;
      const mx=u-brace*front,offset=tilt*brace*side;
      const ax0=ax+scale*(mx+(ca-1)*u),bx0=bx+scale*(mx+(cb-1)*u);
      const ay0=ay+scale*(offset-tilt*sa*u),by0=by+scale*(offset-tilt*sb*u);
      for(let y=top;y<bottom;y++){
        const v=y-ty,gy=(128+v)/8,iy=Math.min(24,Math.max(0,gy|0)),fy=Math.min(1,Math.max(0,gy-iy));
        const i=2*(iy*72+ix);
        const dx=lerp(lerp(plane[i],plane[i+2],fx),lerp(plane[i+144],plane[i+146],fx),fy)*.125;
        const dy=lerp(lerp(plane[i+1],plane[i+3],fx),lerp(plane[i+145],plane[i+147],fx),fy)*.125;
        const along=side*u+front*v*inverseTilt;
        const lift=shrimp?23*fade((-along-45)/103)-10*fade((along-21)/80):-4-5*fade((-along-3)/82);
        const depth=(v-lift)*inverseTilt;
        const src=shellPixel(a.words,aw,ah,
          ax0+scale*(sa*depth+t*dx),ay0+scale*(v+(ca-1)*(v-lift)+t*dy));
        const dst=shellPixel(b.words,bw,bh,
          bx0+scale*(sb*depth-(1-t)*dx),by0+scale*(v+(cb-1)*(v-lift)-(1-t)*dy));
        raster.words[y*448+x]=shellMix(src,dst,blend);
      }
    }
    return finishRaster(raster);
  }

  function turnRaster(ctx,image,id,p,resolveImage,resistanceBend=0,driven=false){
    if(id==='tenagaebi'||id==='zarigani')return crustaceanTurn(ctx,image,id,p,clamp(resistanceBend,-1.6,1.6));
    const heading=Math.round(p.heading*16)/16;
    // Both tank and fight draws use the registered face. Only a live
    // fight applies the counter-bend later in paintSwimming. Standalone
    // poses must still bake it into their raster, in either direction.
    const registered=driven || !!portraitTurns[id];
    const liveBrace=driven && id!=='utsubo';
    const bendAmount=liveBrace?0:Math.round(clamp(resistanceBend,-1.6,1.6)*8)/8;
    if((portraitTurns[id] || pairedTurn.has(id)) && heading>3 && heading<6){
      const key=rasterKey(image,id,'reverse:'+heading+':'+bendAmount);
      const cached=cachedRaster(key);if(cached)return cached;
      const other=turnRaster(ctx,image,id,pose(id,7,6-heading),resolveImage,-bendAmount,driven);
      const result=reserveRaster(ctx,key);
      for(let y=0;y<224;y++)for(let x=0;x<448;x++)result.words[y*448+x]=other.words[y*448+447-x];
      return finishRaster(result);
    }
    if(heading===0&&bendAmount===0)return bodyRaster(ctx,image,id,pose(id,7,0),resolveImage);
    if(heading===6&&bendAmount===0){
      const key=rasterKey(image,id,'left-side'),cached=cachedRaster(key);if(cached)return cached;
      const source=bodyRaster(ctx,image,id,pose(id,8,0),resolveImage),raster=reserveRaster(ctx,key);
      for(let y=0;y<224;y++)for(let x=0;x<448;x++)raster.words[y*448+x]=source.words[y*448+447-x];
      return finishRaster(raster);
    }
    const q = driven && native[id]?.dense ? denseFightPose(id,heading) : pose(id,7,heading);
    if (!q.mix && !bendAmount) {
      const original = pose(id,7,q.from);
      return bodyRaster(ctx,image,id,{...original,target:q.target},resolveImage);
    }
    const key = rasterKey(image, id, (registered?'fight-turn:':'turn:') + heading + ':' + bendAmount);
    let raster = cachedRaster(key);
    if (!raster) {
      const mesh = frame => {
        const cell = pose(id, 7, frame);
        const atlas = native[id] ? resolveImage(cellAsset(id, cell.cell)) : image;
        return cellMesh(ctx, atlas, id, cell.cell, cell.flip);
      };
      raster = reserveRaster(ctx, key);
      if(registered)projectFightTurn(raster,mesh(q.from),mesh(q.to),q,bendAmount,id);
      else projectTurn(raster, mesh(q.from), mesh(q.to), q, bendAmount, !!native[id]?.dense);
      levelSpine(raster,id,q);
      if(portraitTurns[id]||pairedTurn.has(id)||id==='utsubo')removeIsolatedTips(raster.words,{left:2,right:446,top:2,bottom:222},turnWork,800);
      finishRaster(raster);
    }
    return raster;
  }
  function bodyRaster(ctx,image,id,p,resolveImage){
    if((id==='tenagaebi'||id==='zarigani')&&p.cell===0&&!p.flip)
      return crustaceanTurn(ctx,image,id,p,0);
    if(native[id])image=resolveImage(cellAsset(id,p.cell));
    const key=rasterKey(image,id,'body:'+p.cell+':'+!!p.flip+':'+p.target.join(','));
    const cached=cachedRaster(key);if(cached)return cached;
    const m=cellMesh(ctx,image,id,p.cell,p.flip),raster=reserveRaster(ctx,key);
    const width=m.width,height=m.height,dx=p.target[0]*448-m.head[0]*width,dy=p.target[1]*224-m.head[1]*height;
    for(let x=Math.max(0,Math.ceil(dx));x<Math.min(448,Math.ceil(dx+width));x++){
      const sx=Math.min(m.image.width-1,Math.max(0,Math.floor((x+.5-dx)/width*m.image.width)));
      if(m.bottom[sx]<=m.top[sx])continue;
      const top=dy+m.top[sx]/m.image.height*height,bottom=dy+m.bottom[sx]/m.image.height*height;
      for(let y=Math.max(0,Math.ceil(top));y<Math.min(224,Math.ceil(bottom));y++){
        const sy=Math.min(m.image.height-1,Math.max(0,Math.floor((y+.5-dy)/height*m.image.height)));
        const from=(sy*m.image.width+sx)*4,to=(y*448+x)*4;
        raster.data.data[to]=m.pixels[from];raster.data.data[to+1]=m.pixels[from+1];
        raster.data.data[to+2]=m.pixels[from+2];raster.data.data[to+3]=m.pixels[from+3];
      }
    }
    levelSpine(raster,id,p);
    return finishRaster(raster);
  }
  // Measured upper-lip contact and direction of the existing mouth crease on
  // the 448 × 224 fight profile: lip X, lip Y, distance back, distance down.
  // Whiskers, bills and protruding pectorals make the silhouette tip unreliable.
  const fightJaws={
    hoojirozame:[367,138,36,7],
    itachizame:[367,138,22,2],onagazame:[367,138,14,2],torafuzame:[367,138,10,2],
    shumokuzame:[367,138,16,2],nishiondenzame:[367,138,18,3],
    tobiuo:[367,138,13,5],
    tachiuo:[367,138,23,5],
    biwakoounamazu:[367,138,48,8],
    biwamasu:[366,138,24,11],
    hasu:[367,138,34,16],
    kanehira:[367,138,7,4],
    matsukasauo:[367,139,18,11],
    minokasago:[367,138,24,12],
    oomejirozame:[367,138,20,3],akame:[367,138,15,10],harisenbon:[367,138,13,2],
    katsuo:[368,135,18,10],suma:[371,133,20,12],kihada:[371,132,20,12],
    binnaga:[373,135,22,11],aosame:[358,144,19,0],
    yoshikirizame:[359,141,19,0],shiira:[371,130,22,11],
    moroko:[366,132,14,9],funa:[368,133,12,7],koi:[370,138,13,6],
    ayu:[368,131,15,5],yamame:[369,129,15,7],nijimasu:[369,132,16,5],
    namazu:[371,135,14,6],unagi:[370,134,15,5],bass:[369,132,12,3],
    aji:[369,130,10,5],bora:[369,134,10,3],suzuki:[367,129,15,4],
    kurodai:[367,135,12,1],kasago:[369,133,19,10],mebaru:[370,128,16,10],
    hirame:[369,133,12,5],shirogisu:[370,133,14,6],ainame:[368,131,15,5],
    madai:[369,141,14,4],streamNushi:[368,130,13,4],coastNushi:[370,129,16,6],
    caveNushi:[370,137,14,9],starNushi:[369,131,13,7],nushi:[372,142,14,5],
    iwana:[374,126,19,5],amago:[368,129,15,5],kajika:[369,128,15,9],
    wakasagi:[366,135,8,3],dojo:[372,134,7,9],isaki:[365,134,8,2],
    ugui:[365,135,8,6],oikawa:[367,134,9,4],kawahagi:[366,132,6,2],
    kawamutsu:[368,129,9,7],herabuna:[372,124,5,6],himemasu:[368,131,15,5],
    mahaze:[366,133,11,4],sayori:[366,138,20,-1],masaba:[369,128,15,6],
    gigi:[372,134,7,5],bluegill:[365,130,11,11],aburahaya:[366,135,11,6],
    magochi:[367,139,15,5],oyanirami:[364,135,14,11],akakamasu:[367,135,18,4],
    kawayoshinobori:[366,134,12,6],utsubo:[366,137,11,2],buri:[367,133,12,5],
    hiramasa:[366,137,9,6],kanpachi:[367,136,12,5],shimaaji:[368,131,12,6],
    ishigakidai:[367,130,10,6],akahata:[364,134,16,7],donko:[367,131,15,8],
    takabe:[365,136,7,3],kuromejina:[367,136,6,5],houraihimeji:[367,136,9,4],
    browntrout:[367,136,12,3],laketrout:[368,134,14,4],kijihata:[366,134,13,10],
    umazurahagi:[366,135,3,0],akaza:[373,133,7,4],kokuchibasu:[366,132,12,10],
    juzukakehaze:[366,135,8,3],nishikigoi:[370,140,12,4],mejina:[367,136,6,5],
    hoshikagami:[370,140,12,4],aouo:[368,131,10,5],sougyo:[370,134,8,3],
    maanago:[367,136,12,1],gonzui:[371,133,11,3],itou:[370,134,16,3],
    tenagaebi:[247,138,8,2],zarigani:[286,138,8,2],tanago:[373,124,7,7],
    motsugo:[370,130,8,5],medaka:[374,127,7,9],kamatsuka:[366,128,6,4],
    nigoi:[368,138,8,2],raigyo:[372,127,17,8],shiokakureFight:[364,133,8,3],
  };
  // Upper-lip offsets measured on the 448 × 224 fight stage. Pairs follow
  // headings 1 through 5, in half steps. The two flanks have independently
  // drawn, asymmetric mouth creases.
  const turningLipOffsets={
    katsuo:[3,-2.5,4,-1.5,4,-1,1,-4,0,-3,0,-2,-1.5,0,-3.5,-2,-1.5,-2.5],
    suma:[4,-3.5,5.5,-2,5,-3,.5,-3,0,-3,-.5,-2.5,-2,0,-3.5,-2.5,-5,-3.5],
    kihada:[5,-4,5,-3.5,4.5,-3,.5,-4.5,0,-4,0,-1,-3,-3,-2.5,-4,-3,-6.5],
    binnaga:[5,-5.5,5.5,-4.5,4,-4,.5,-3,0,-4,0,-6,-2.5,-6.5,-3.5,-6,-3.5,-6],
    yoshikirizame:[-10,4,-8,3,-6,3,-3,4,0,4,3,4,6,3,8,3,10,4],
    shiira:[4,-7,4,-6,3,-6,1,-4,0,-5,-1,-3,-2,-3.5,-3,-4.5,-4,-4.5],
    aji:[2,-5,-0.5,-5,-3,-5,0,-5,0,-7,0,-5,3,-5,0.5,-5,-2,-5],
    maanago:[1,-4,0.5,-3,0,-2,0,-3,0,-4,0,-3,0,-2,-0.5,-3,-1,-4],
    utsubo:[0,-3,-2.5,-3.5,-5,-4,-7,-4,0,-5,-4,-3,-17,0,-7,2.5,3,5],
    moroko:[2,-10,5,-11,8,-12,22,-13,0,-10,-20,-11,-17,-12,-9,-10.5,-1,-9],
    funa:[5,-7,3.5,-6,2,-5,0,-7,0,-5,-3,-3,0,-3,0,-3,0,-3],
    koi:[6,6,3,1,0,-4,1,-2,0,-3,1,-3,-2,0,-2,2.5,-2,5],
    ayu:[2,-12,-2.5,-17,-7,-22,1,-23,0,-9,-15,-18,-21,-18,-11.5,-14,-2,-10],
    yamame:[4,1,3.5,-1.5,3,-4,-3,-4,0,-4,3,-4,-2,-3,-1,1,0,5],
    namazu:[2,-15,2.5,-12,3,-9,-6,-7,0,-9,6,-7,-3,-9,-2.5,-12,-2,-15],
    unagi:[8,-4,5.5,-2,3,0,-3,-4,0,-2,3,-1,-5,0,-6.5,0,-8,0],
    bass:[2,-6,0.5,-8,-1,-10,-2,-9,0,-8,1,-3,0,-3,-1,-1.5,-2,0],
    kurodai:[1,-5,3,-11,7,-14,9,-9,0,-5,-12,-12,-18,-8,-6,-10,-7,-9],
    kasago:[5,-3,0,-1.5,-5,0,-4,-5,0,-5,-10,-17,0,0,-1,-5.5,-2,-11],
    suzuki:[3,-13,6,-15,9,-17,23,-26,0,-23,10,-21,-12,-17,-5.5,-14,1,-11],
    hirame:[3,-3,3,-5.5,3,-8,-1,-4,0,-3,-5,-2,0,-6,-1,-8.5,-2,-11],
    nushi:[9,5,6.5,2,4,-1,0,-6,0,-8,0,-10,-6,-9,-8,-5.5,-10,-2],
    bora:[2,-4,1,-4.5,0,-5,-10,-10,0,-8,0,-3,0,-2,-0.5,-4,-1,-6],
    mebaru:[4,0,3,-1.5,2,-3,-2,-11,0,-9,0,-2,-2,0,-1,-2.5,0,-5],
    nijimasu:[3,-1,1.5,0,0,1,1,-3,0,-3,-3,-3,-2,-3,-1.5,2,-1,7],
    shirogisu:[5,-4,7.5,-1.5,10,1,2,-1,0,-2,2,1,-10,0,-7.5,-2,-5,-4],
    ainame:[5,-3,4,-6,3,-9,-4,-5,0,-5,-5,-8,-14,-9,-9.5,-6,-5,-3],
    madai:[2,-3,5,-4.5,8,-6,-2,-10,0,-9,-4,-6,-9,-6,-5.5,-4.5,-2,-3],
    streamNushi:[1,-5,1.5,-1,2,3,2,-6,0,-7,1,-1,-2,-3,-2,-1.5,-2,0],
    coastNushi:[3,-8,2.5,-7,2,-6,-3,-10,0,-7,1,-4,-2,-3,-1.5,-4,-1,-5],
    caveNushi:[3,5,2.5,5,2,5,-4,13,0,13,-1,10,-3,-3,-2.5,0.5,-2,4],
    starNushi:[5,-5,3.5,-6.5,2,-8,0,-10,0,-8,0,-8,-3,-9,-1.5,-5,0,-1],
    hoshikagami:[4,1,3,0.5,2,0,0,-4,0,-4,1,-5,-2,-2,-1,-1,0,0],
    iwana:[4,-10,7,-13.5,10,-17,14,-22,0,-22,-12,-19,-23,-8,-13,-8.5,-3,-9],
    amago:[0,-9,3,-2,12,-3,18,-11,0,-14,-12,-11,-19,-4,-4,-6,-1,-8],
    kajika:[4,-4,-10.5,-3.5,-25,-3,-23,-2,0,-3,7,0,-12,-4,-8,-9,-4,-14],
    wakasagi:[0,-1,0.5,-4.5,1,-8,2,-4,0,-7,2,-6,0,-9,0,-7,0,-5],
    dojo:[5,5,-3,2,-11,-1,-1,-4,0,5,-2,-5,-6,3,-5.5,4,-5,5],
    isaki:[1,-9,0,3,0,-7,-3,0,0,-1,-27,0,-11,-1,-3,3,1,-5],
    ugui:[0,-7,0.5,-7.5,1,-8,-12,-4,0,-10,-1,-9,-12,-1,-5.5,-2,1,-3],
    oikawa:[0,-4,3,-5,10,-15,29,-28,0,-17,-30,-29,-23,-21,-6,-7,-4,-8],
    kawahagi:[0,-11,1.5,-12,3,-13,14,-10,0,-5,-8,-5,-11,0,-5,0.5,1,1],
    tanago:[6,-14,16.5,-20.5,27,-27,7,-23.5,0,-20,-7,-23.5,-27,-27,-16.5,-20.5,-6,-14],
    motsugo:[4,-12,10,-14.5,16,-17,-4,-16,0,-17,-8,-17,-13,-20,-8,-16,-3,-12],
    medaka:[10,-15,23,-25,36,-35,-1,-38,0,-35,-35,-32,-40,-32,-25.5,-23.5,-11,-15],
    kamatsuka:[3,6,15.5,11.5,28,17,-13,13,0,15,-36,7,-35,15,-21.5,12.5,-8,10],
    nigoi:[4,7,16,14,42,18,-5,17,0,16,-39,15,-38,14,-11,6,-4,0],
    raigyo:[3,-9,15.5,-3.5,28,2,-4,-15,0,-17,-29,0,-32,2,-17,-2,-2,-6],
    kawamutsu:[1,-14,13,-13,31,-12,4,-18,0,-18,-36,0,-37,4,-11,1,-2,-1],
    herabuna:[8,-13,15,-13.5,22,-14,-4,-15,0,-12,-35,-14,-33,-16,-18.5,-15.5,-4,-15],
    himemasu:[0,-5,12,-6,29,-8,3,-7,0,-8,-29,-14,-37,-14,-13,-12,-1,0],
    mahaze:[0,-4,-0.5,0.5,-1,5,0,2,0,2,-12,2,-25,-1,-18,-7.5,-11,-14],
    masaba:[10,-1,11,-7,23,-13,0,-5,0,-5,-36,-10,-34,-10,-12,-10,-7,-4],
    gigi:[7,-4,7.5,-2.5,8,-1,-2,-9,0,-7,1,-6,13,-1,6,-2,-1,-3],
    bluegill:[-1,-5,7,0,15,5,2,-5,0,-6,-3,-9,-13,-4,-6,-7,1,-10],
    aburahaya:[1,-5,7.5,-1.5,14,2,4,-8,0,-8,3,-4,-6,2,-3,-0.5,0,-3],
    magochi:[2,0,9.5,0,17,0,-2,-4,0,-3,-1,0,-19,2,-9.5,2,0,2],
    oyanirami:[-2,-1,-0.5,2,1,5,-4,-12,0,-11,-24,-10,-25,-7,-10.5,-10.5,4,-14],
    akakamasu:[0,-4,1.5,-3.5,3,-3,-1,-5,0,-1,9,-5,0,-2,0,-2,0,-2],
    kawayoshinobori:[-1,-8,-1,-6.5,-1,-5,-7,-11,0,-12,-4,-9,-1,-6,0.5,-5.5,2,-5],
    shimaaji:[1,-10,3.5,-10.5,6,-11,-5,-15,0,-14,4,-2,34,-11,17,-6.5,0,-2],
    ishigakidai:[0,-12,-1.5,-13.5,-3,-15,-6,-16,0,-19,5,-4,0,-11,1,-6.5,2,-2],
    akahata:[-4,-4,2,-7,8,-10,-9,-16,0,-19,18,-7,0,-10,2,-5.5,4,-1],
    donko:[-1,-2,-1,-2.5,-1,-3,-6,-12,0,-13,0,-8,0,-5,0,-5,0,-5],
    takabe:[-1,-10,4.5,-9.5,10,-9,1,-2,0,-5,1,-4,-10,-7,-5,-5,0,-3],
    kuromejina:[-1,-11,4.5,-9,10,-7,1,-3,0,-6,0,-3,-10,-7,-5.5,-8.5,-1,-10],
    houraihimeji:[2,-5,4.5,-4,7,-3,-1,-3,0,-6,0,-3,-10,-7,-5.5,-4.5,-1,-2],
    browntrout:[1,-3,5.5,-5,10,-7,1,-8.5,0,-10,-1,-8.5,-10,-7,-5.5,-5,-1,-3],
    laketrout:[2,-7,1.5,-9,1,-11,-1,-13,0,-12,-2,-12,-1,-9,-1,-6.5,-1,-4],
    kijihata:[0,-4,4.5,-5.5,9,-7,-2,-6,0,-8,-1,-5,-8,-7,-4,-5.5,0,-4],
    umazurahagi:[1,-5,1.5,-2.5,2,0,1,1,0,0,0,1,-5,0,-3,-2.5,-1,-5],
    akaza:[12,-11,13,-9,14,-7,0,0,0,0,-3,0,-15,-5,-13.5,-8,-12,-11],
    kokuchibasu:[-2,-13,0.5,-9,3,-5,2,-6,0,-6,3,-5,-2,-5,0,-9,2,-13],
    juzukakehaze:[3,3,3.5,1.5,4,0,0,1,0,1,5,0,-3,-4,-2.5,0,-2,4],
    nishikigoi:[4,1,4,0,4,-1,2,-3,0,-3,-2,-5,0,-5,0,-4.5,0,-4],
    mejina:[-1,-11,4.5,-6.5,10,-2,1,-2,0,-3,0,-4,-9,-4,-5,-7,-1,-10],
    aouo:[1,-8,3,-6.5,5,-5,2,-4,0,-4,2,-2,-6,-6,-3.5,-7,-1,-8],
    sougyo:[3,-5,3.5,-5,4,-5,0,-2,0,-2,0,-2,-5,-5,-4,-4.5,-3,-4],
    gonzui:[4,-5,3.5,-5,3,-5,1,-2,0,-2,0,-3,-3,-5,-3.5,-5,-4,-5],
    itou:[3,-4,3,-4.5,3,-5,1,-5,0,-6,1,-4,-4,-6,-3.5,-5,-3,-4],
    shiokakureFight:[-2,-11,-1,-7.5,0,-4,-4,-4,0,-3,12,-4,0,-4,1,-7.5,2,-11],
  };
  const lipHeadings=[0,1,1.5,2,2.5,3,3.5,4,4.5,5,6];
  const anatomyId=id=>id==='oomejirozameOrange'?'oomejirozame':id;
  function estimatedFightLip(id,p){
    const jaw=fightJaws[anatomyId(id)];
    if(!jaw)return p.target;
    const heading=p.heading ?? 0,side=Math.min(heading,6-heading);
    const weight=(1-clamp(side*(native[id]?.dense?4:1),0,1))**2;
    const dx=jaw[0]+.5-(.5+(native[id]?.headOffset??headOffset))*448;
    const dy=jaw[1]+.5-.62*224;
    if(seriola[id]||id==='aosame'||id==='onagazame'){
      // Register the upper jaw on the same projected arc as the texture.
      const drop=seriola[id]?14:9;
      const angle=heading*Math.PI/6;
      return [p.target[0]+dx*Math.cos(angle)/448,
        p.target[1]+(dy*Math.abs(Math.cos(angle))-drop*Math.sin(angle)**2)/224];
    }
    const offsets=turningLipOffsets[anatomyId(id)];
    if(offsets && heading>0 && heading<6){
      const next=lipHeadings.findIndex(angle=>angle>=heading),prior=next-1;
      const mix=(heading-lipHeadings[prior])/(lipHeadings[next]-lipHeadings[prior]);
      function offset(index,axis){
        if(index===0)return axis===0?dx:dy;
        if(index===lipHeadings.length-1)return axis===0?-dx:dy;
        return offsets[(index-1)*2+axis];
      }
      return [p.target[0]+lerp(offset(prior,0),offset(next,0),mix)/448,
        p.target[1]+lerp(offset(prior,1),offset(next,1),mix)/224];
    }
    return [p.target[0]+(heading>3?-dx:dx)*weight/448,p.target[1]+dy*weight/224];
  }
  const paintedTurnLips=new Map();
  function fightLip(id,p){
    if(p.projected)return p.target;
    id=paletteSpecies(id);
    if(id==='ajiFight')id='aji';
    const painted=paintedTurnLips.get(id);
    return painted && painted.heading===p.heading ? painted.point : estimatedFightLip(id,p);
  }
  function registerTurnLip(id,p,raster){
    if(!raster.upperLip){
      const point=estimatedFightLip(id,p),x=Math.floor(point[0]*448),y=Math.floor(point[1]*224);
      let best=Infinity,lip=point;
      // Fine whiskers and the outline disappear between raster columns at
      // shallow angles. Keep contact on the nearest solid texel of this jaw.
      if((raster.words[y*448+x]>>>24)<150){
        // A foreshortened bill may end farther from the interpolated tip
        // than a thick jaw. Most outlines resolve in the first small window.
        for(const radius of [4,14,40]){
          const left=Math.max(0,x-radius),right=Math.min(447,x+radius);
          const top=Math.max(0,y-radius),bottom=Math.min(223,y+radius);
          for(let sy=top;sy<=bottom;sy++)for(let sx=left;sx<=right;sx++){
            const d=(sx-x)**2+(sy-y)**2;
            if(d<best && (raster.words[sy*448+sx]>>>24)>=150){
              best=d;lip=[(sx+.5)/448,(sy+.5)/224];
            }
          }
          if(best<Infinity)break;
        }
      }
      raster.upperLip={heading:p.heading,point:lip};
    }
    paintedTurnLips.set(id,raster.upperLip);
  }
  function breathingRaster(ctx,image,id,p,resolveImage){
    const key=rasterKey(image,id,'breath:'+p.jaw);
    const cached=cachedRaster(key);
    if(cached)return cached;
    // All three breaths share the exact same eye, operculum and flank. A
    // separate full-body painting for each breath changed the fish's size.
    const closed=usesProjectedSheet(id) ? projectedBody(ctx,image,id,0)
      : bodyRaster(ctx,image,id,pose(id,8,0),resolveImage);
    const raster=reserveRaster(ctx,key);
    raster.words.set(closed.words);
    const measured=fightJaws[anatomyId(id)];
    const [lipX,lipY,length,rise]=measured || [Math.floor(p.target[0]*448),Math.floor(p.target[1]*224),12,4];
    const crustacean=id==='zarigani'||id==='tenagaebi';
    const hinge=Math.round(lipX-length);
    const cheekHeight=closed.bottom[hinge]-closed.top[hinge];
    const gape=(crustacean?1.25:clamp(cheekHeight*.14,1.5,9))*p.jaw/2;
    const depth=crustacean?7:Math.round(clamp(cheekHeight*.48,14,25));
    for(let x=hinge;x<=Math.min(447,Math.ceil(lipX+4));x++){
      const reach=clamp((x-hinge)/length,0,1);
      const taper=clamp((lipX+4-x)/4,0,1);
      const drop=Math.round(gape*reach*reach*(3-2*reach)*taper);
      if(!drop)continue;
      const seam=Math.round(lipY+1+(1-reach)*rise);
      const rim=closed.words[seam*448+x];
      for(let row=1;row<depth;row++){
        const target=(seam+row)*448+x;
        if(row<=drop){
          // Preserve the upper edge and its contact texel. Expose a narrow
          // shadow underneath, then carry the original lip to the lower edge.
          if(row===drop||crustacean)raster.words[target]=rim;
          else {
            const shade=.29+.18*row/drop;
            const r=Math.round((rim&255)*shade),g=Math.round(((rim>>>8)&255)*shade),b=Math.round(((rim>>>16)&255)*shade);
            raster.words[target]=(rim&0xff000000)|(b<<16)|(g<<8)|r;
          }
        }else{
          const sourceRow=Math.round((row-drop)*depth/(depth-drop));
          raster.words[target]=closed.words[(seam+sourceRow)*448+x];
        }
      }
    }
    return finishRaster(raster);
  }
  // Centres of the trailing pectoral blades in the authored lateral views.
  // First coordinate runs from lip (0) to tail (1); second is pixels below
  // the lip in the 448 x 224 fight raster. Morays have no pectoral blade.
  const pectoralBlades = {
    hoojirozame:[.37,45],
    tobiuo:[0.87,-60],
    tachiuo:[0.32,5],
    biwakoounamazu:[0.37,44],
    biwamasu:[0.33,25],
    hasu:[0.36,25],
    kanehira:[0.35,17],
    matsukasauo:[0.51,-2],
    minokasago:[0.59,50],
    oomejirozame:[.41,56],akame:[.43,2],harisenbon:[.41,-19],
    katsuo:[.36,3], suma:[.39,3], kihada:[.36,-4], binnaga:[.54,-5],
    aosame:[.32,29], shiira:[.29,-1],
    moroko:[0.32,8], funa:[0.34,13], koi:[0.28,17], aji:[0.32,-2],
    ayu:[0.31,7], yamame:[0.29,6], namazu:[0.31,14], unagi:[0.23,13],
    bass:[0.35,5], kurodai:[0.43,2], kasago:[0.40,19], suzuki:[0.39,3],
    hirame:[0.23,-3], nushi:[0.39,23], bora:[0.33,3], mebaru:[0.38,4],
    nijimasu:[0.32,5], shirogisu:[0.31,3], ainame:[0.31,0], madai:[0.34,4],
    streamNushi:[0.33,4], coastNushi:[0.36,4], caveNushi:[0.33,25], starNushi:[0.34,22],
    hoshikagami:[0.29,15], iwana:[0.36,19], amago:[0.35,18], kajika:[0.35,9],
    wakasagi:[0.26,20], dojo:[0.22,15], isaki:[0.35,-2], ugui:[0.28,22],
    oikawa:[0.29,19], kawahagi:[0.35,6], tanago:[0.32,13], motsugo:[0.28,4],
    medaka:[0.32,6], kamatsuka:[0.29,4], nigoi:[0.34,14], raigyo:[0.32,15],
    kawamutsu:[0.29,25], herabuna:[0.29,13], himemasu:[0.32,25], mahaze:[0.33,19],
    sayori:[0.41,4], masaba:[0.32,-9], gigi:[0.26,16], bluegill:[0.38,4],
    aburahaya:[0.29,22], magochi:[0.36,23], oyanirami:[0.38,22], akakamasu:[0.36,4],
    kawayoshinobori:[0.33,18], buri:[.33,1], hiramasa:[.29,-4], kanpachi:[.33,1],
    shimaaji:[0.32,4], ishigakidai:[0.36,4], akahata:[0.43,11], donko:[0.37,14],
    takabe:[0.35,3], kuromejina:[0.35,7], houraihimeji:[0.34,-1], browntrout:[0.30,16],
    laketrout:[0.25,7], kijihata:[0.39,12], umazurahagi:[0.35,4], akaza:[0.29,25],
    kokuchibasu:[0.33,10], juzukakehaze:[0.32,32], nishikigoi:[0.27,14], mejina:[0.34,9],
    aouo:[0.35,22], sougyo:[0.29,15], maanago:[0.21,16], gonzui:[0.31,20],
    itou:[0.32,19], shiokakure:[0.52,22], ishidai:[0.38,4],
  };
  function limbBuffer(ctx){
    let output=outputs.get(ctx);
    if(!output){
      const data=ctx.createImageData(448,224);
      output={data,words:new Uint32Array(data.data.buffer,data.data.byteOffset,448*224)};
      outputs.set(ctx,output);counters.outputs++;
    }
    output.words.fill(0);
    return output;
  }
  // Bend the abdomen along an arc, keeping its length and the fan's width.
  // The arc is tangent to the last rigid plate. Sampling it backwards leaves
  // no seams between the plates, including during a rapid change of load.
  function paintShellTail(words,raster,mirror,shrimp,bend){
    const joint=shrimp?148:143,axis=137;
    const radius=(shrimp?103:121)/Math.max(.001,bend);
    const start=Math.max(1,(mirror?447-raster.right:raster.left)-3);
    for(let y=Math.max(1,Math.min(...raster.top)-2);y<223;y++){
      const depth=radius-(y-axis);
      for(let x=start;x<joint;x++){
        const span=joint-x;
        const sx=joint-radius*Math.atan2(span,depth);
        if(sx<start)continue;
        const sy=axis+radius-Math.sqrt(depth*depth+span*span);
        words[y*448+(mirror?447-x:x)]=shellPixel(raster.words,448,224,sx,sy,mirror);
      }
    }
    return joint;
  }
  function paintCrustacean(ctx,raster,id,p,phase,motion={}){
    const landing=Number.isFinite(motion.landingLoad);
    if(landing ? !motion.landingLoad : motion.swimDrive===0){
      ctx.putImageData(raster.data,0,0);counters.paints++;return;
    }
    const output=limbBuffer(ctx),words=output.words,yaw=p.heading??0,side=Math.min(yaw,6-yaw);
    const idle=id==='tenagaebi' ? .56 : .54;
    const fight=!landing && Number.isFinite(motion.swimDrive) && Number.isFinite(motion.shellKick);
    const drive=clamp(motion.swimDrive,0,1),kick=fight?clamp(motion.shellKick,0,1):0;
    // The feet and feelers still probe at rest. The hard kick follows the
    // actual run, independently of the looping stride and mouth animation.
    const strength=landing?1:fight?lerp(.35,1,Math.max(drive,kick)):lerp(idle,1,drive);
    // The side view has enough separation to articulate the two pincers
    // individually. Foreshorten the stroke as the near wrist turns in.
    if(side<.5){
      const effort=strength*(1-fade(side/.5));
      const shrimp=id==='tenagaebi',mirror=yaw>3;
      let joint=0;
      const flex=kick*(1-fade(side/.5));
      if(fight){
        const flick=(.5+.5*Math.sin(phase-.4))**2;
        const bend=lerp(effort*(shrimp?.49:.28)*flick,shrimp?1.17:1.49,flex);
        joint=paintShellTail(words,raster,mirror,shrimp,bend);
      }
      if(shrimp)paintLongArmShrimp(output,raster,phase,effort,mirror,joint,flex);
      else paintCrayfish(words,raster,phase,effort,mirror,motion.tailCurl,side,joint,flex);
    }else{
      const effort=strength*fade((side-.5)/.85);
      const ox=p.target[0]*448,oy=p.target[1]*224;
      const front=Math.sin(yaw*Math.PI/6),facing=Math.cos(yaw*Math.PI/6);
      const top=Math.max(2,Math.min(...raster.top)-12),bottom=Math.min(221,Math.max(...raster.bottom)+12);
      const sweep=kick*fade((side-.5)/.8);
      const reachOut=id==='zarigani'?10:-7;
      // At the front, draw the arms apart in screen space. The walking
      // legs paddle in sequence; the feelers sweep above them. All three
      // strokes die away before they reach the eyes and the hook.
      for(let x=Math.max(2,raster.left-18);x<=Math.min(445,raster.right+18);x++){
        const u=x+.5-ox,reach=fade((Math.abs(u)-19)/54);
        const lead=fade((u*facing+25)/60);
        const fan=front*clamp(u/24,-1,1)*(effort*Math.sin(phase+.6)*6+sweep*reachOut);
        const step=effort*Math.sin(phase*2-.089*u)*4;
        const feel=effort*reach*Math.sin(phase*2-.021*u)*6;
        const arm=effort*Math.sin(phase+.022*u)*5-sweep*(id==='zarigani'?3:7);
        for(let y=top;y<=bottom;y++){
          const v=y+.5-oy;
          const foot=fade((v-14)/29),hand=foot*lead;
          const dx=(fan*lead+step*(1-lead))*foot;
          const dy=feel*lead*(1-foot)*fade((v+57)/32)+arm*hand;
          words[y*448+x]=shellPixel(raster.words,448,224,x-dx,y-dy);
        }
      }
    }
    ctx.putImageData(output.data,0,0);counters.paints++;
  }

  // Long-armed shrimp do not swim by swishing a fish tail. The existing
  // broadside drawing is registered at the mouth (247,138). Inverse-map
  // its abdomen, walking legs and the long feelers/claws separately, with
  // smooth falloffs at their roots; no extra limbs or disconnected layers.
  function paintLongArmShrimp(output,raster,phase,effort,mirror,joint,kick){
    if(!output.shrimp)output.shrimp=[new Float32Array(224),new Float32Array(224),new Float32Array(224)];
    const words=output.words,[antennaWeight,footWeight,clawBeat]=output.shrimp;
    const minY=Math.max(0,Math.min(...raster.top)-24),maxY=Math.min(223,Math.max(...raster.bottom)+28);
    for(let y=minY;y<=maxY;y++){
      antennaWeight[y]=1-fade((y-111)/41);
      footWeight[y]=fade((y-145)/41);
      // Hold the elbow close, then rake the long hands back on the sprint.
      const near=fade((y-141)/30);
      clawBeat[y]=joint ? 12*Math.sin(phase+.7-near*2.4)*(1-.7*kick)+kick*(9-21*near)
        : 7*Math.sin(phase+y*.075);
    }
    for(let x=joint||Math.max(0,(mirror?447-raster.right:raster.left)-20);x<=Math.min(447,(mirror?447-raster.left:raster.right)+20);x++){
      // Distal abdomen curves down and curls a little toward the thorax.
      // A quick tuck and a longer recovery produce a visible escape flick.
      const rear=joint?0:fade((172-x)/125);
      const tuck=Math.pow(.5+.5*Math.sin(phase-(1-rear)*1.4),2);
      const tailX=effort*10*rear*tuck,tailY=effort*24*rear*tuck;
      const feeler=fade((x-269)/140);
      const legBand=(joint?fade((x-joint)/24):fade((x-90)/35))*fade((225-x)/30);
      const footBeat=Math.sin(phase*2-x*.057),footLift=Math.cos(phase*2-x*.057);
      const antennaBeat=joint ? 15*Math.sin(phase*2-x*.021)-8*kick : 10*Math.sin(phase*2-x*.021);
      const pull=kick*14*fade((x-269)/101);
      for(let y=minY;y<=maxY;y++){
        const foot=footWeight[y]*legBand;
        // The claw stroke is slower than the fine antenna sweep, with a
        // soft transition through the painted overlaps around the tips.
        const antenna=antennaWeight[y];
        const fan=effort*feeler*(antenna*antennaBeat+(1-antenna)*clawBeat[y]);
        const sx=x-tailX+pull*(1-antenna)+foot*(kick*9-effort*(joint?10:6)*footBeat);
        const sy=y-tailY-fan+foot*(kick*9-effort*(joint?5:2.5)*footLift);
        words[y*448+(mirror?447-x:x)]=shellPixel(raster.words,448,224,sx,sy,mirror);
      }
    }
  }
  // The two chelae on the v252-99 side view have separate wrists and
  // finger hinges. Keep the hard carapace and the mouth at (286,138)
  // stationary, even when the curled escape pose replaces the abdomen.
  function paintCrayfish(words,raster,phase,effort,mirror,tailCurl,side,joint,kick){
    // Raise the far claw first, then close the other. The fingers brace
    // around the backward jump while the feet fold under the rigid shell.
    const far=effort*(joint?14:10)*Math.sin(phase+.65)*(1-.7*kick)-15*kick;
    const near=effort*(joint?13:9)*Math.sin(phase-1.7)*(1-.7*kick)+9*kick;
    const top=Math.max(2,Math.min(...raster.top)-22),bottom=Math.min(221,Math.max(...raster.bottom)+31);
    const farGrip=lerp((joint?8:5)*effort*(.5+.5*Math.cos(phase-2))**2,7,kick);
    const nearGrip=lerp((joint?12:9)*effort*(.5+.5*Math.cos(phase+.5))**2,11,kick);
    const footA=effort*Math.sin(2*phase),footB=effort*Math.sin(2*phase+2.25);
    const footC=effort*Math.sin(2*phase+4.5),footD=effort*Math.sin(2*phase+6.75);
    for(let x=joint||Math.max(1,(mirror?447-raster.right:raster.left)-8);x<=Math.min(446,(mirror?447-raster.left:raster.right)+8);x++){
      // Flex the abdominal joints into a brisk tuck, followed by recovery.
      // The escape cell already has its fan pointing straight down.
      const rear=joint?0:fade((174-x)/131),tuck=effort*rear*(.5+.5*Math.sin(phase-1.1*(1-rear)))**3;
      const dx=(tailCurl?-7:12)*tuck,dy=(tailCurl?-8:31)*tuck;
      const upper=far*fade((x-300)/34),lower=near*fade((x-300)/46);
      const feel=(joint?11:7)*effort*fade((x-307)/103)*Math.sin(2*phase-.029*(x-307));
      const topGrip=farGrip*fade((x-352)/31),bottomGrip=nearGrip*fade((x-359)/21);
      // Follow the projected claw hinges as the camera turns. Blend
      // the two sides of each joint to avoid slicing a crossing feeler.
      const pitch=side*(x-270)*.21;
      const low=121+(upper+feel)*.5+pitch,split=150+(lower+feel)*.5+pitch;
      const fingers=1-fade(side/(joint?.23:.38)),tip=1-fade((x-376)/14);
      for(let y=top;y<=bottom;y++){
        let sx=x-dx,sy=y-dy;
        if(x>=135 && x<288 && y>155){
          const foot=fade((y-155)/42)*(joint?fade((x-joint)/24):fade((x-135)/10));
          const swing=lerp(lerp(footA,footB,fade((x-184+28*foot)/18)),
            lerp(footC,footD,fade((x-232-11*foot)/18)),fade((x-207)/18));
          sx-=foot*((joint?10:7)*swing+kick*8);
          sy+=foot*(3*(effort-Math.abs(swing))+kick*12);
        }
        if(x>300){
          const highStroke=upper+topGrip*fingers*fade((91-Math.max(0,x-362)*.2+pitch+upper-y)/7);
          const lowStroke=lower+bottomGrip*fingers*(.72-fade((y-174-pitch-lower)/8));
          sy-=lerp(lerp(highStroke,feel,fade((y-low+9)/18)),lowStroke,tip*fade((y-split+10)/20));
        }
        words[y*448+(mirror?447-x:x)]=shellPixel(raster.words,448,224,sx,sy,mirror);
      }
    }
  }
  // Adult Seriola only. Buri has a broad, even stroke, hiramasa drives
  // from the peduncle and kanpachi lifts the rear as it dives. The tank's
  // juvenile buri keep their original sheets and swimming profiles.
  const seriola={
    buri:    {sweep:.113,shortening:.107,shoulder:.39,wave:4.15,heave:13,kick:.09,dive:0},
    hiramasa:{sweep:.095,shortening:.10, shoulder:.52,wave:3.4, heave:9, kick:.14,dive:0},
    kanpachi:{sweep:.13, shortening:.115,shoulder:.36,wave:4.55,heave:16,kick:.28,dive:12}
  };
  // Two portrait rows followed by 49 perspective views, broadside to
  // nose-on. The blue shark also has a separate pair of moving pectorals.
  // Mako pectorals are part of each depth-tested view. Never draw a
  // second, independent blade across the snout as the far side turns away.
  const usesProjectedSheet=id=>id==='yoshikirizame'||id==='aosame'||id==='onagazame'||!!seriola[id];
  const projectedSheets=new WeakMap();
  function projectedSheet(ctx,image,id){
    let res=projectedSheets.get(image);
    if(!res){
      const jack=seriola[id],mako=id==='aosame',thresher=id==='onagazame';
      const width=jack?336:384,height=jack||thresher?176:mako?168:128;
      const tile=ctx.canvas.ownerDocument?.createElement('canvas')||new ctx.canvas.constructor(width,height);
      tile.width=width;tile.height=height;
      const brush=tile.getContext('2d',{willReadFrequently:true});
      res={brush,width,height,offset:jack||mako||thresher?352:320,left:jack?48:16,top:jack?24:mako?36:thresher?32:52};
      if(thresher){
        brush.drawImage(image,1600,0,196,96,0,0,196,96);
        const ink=new Uint32Array(brush.getImageData(0,0,196,96).data.buffer);
        const start=new Uint8Array(188).fill(96),end=new Uint8Array(188);
        for(let x=0;x<188;x++)for(let y=0;y<96;y++){
          if((ink[y*196+x]>>>24)>10){start[x]=Math.min(y,start[x]);end[x]=y+1;}
        }
        res.blade={ink,start,end};
      }
      if(id==='yoshikirizame'){
        brush.drawImage(image,1600,10,160,64,0,0,160,64);
        res.fin=new Uint32Array(brush.getImageData(0,0,160,64).data.buffer);
      }
      projectedSheets.set(image,res);
    }
    return res;
  }
  function projectedBody(ctx,image,id,heading){
    const cell=Math.round(heading*16),key=rasterKey(image,id,'trunk:'+cell);
    const cached=cachedRaster(key);if(cached)return cached;
    const result=reserveRaster(ctx,key);
    const {brush,width,height,offset,left,top}=projectedSheet(ctx,image,id);
    brush.clearRect(0,0,width,height);
    brush.drawImage(image,cell%7*width,offset+Math.floor(cell/7)*height,width,height,0,0,width,height);
    const body=new Uint32Array(brush.getImageData(0,0,width,height).data.buffer);
    for(let y=0;y<height;y++)result.words.set(body.subarray(y*width,(y+1)*width),(y+top)*448+left);
    return finishRaster(result);
  }
  // Project the two attachment points from the same section behind the
  // gills as the baked skin. Positive depth comes toward the viewer.
  // Increasing thrust sweeps both blades aft and reduces their incidence.
  // A small differential trim banks the animal without a flapping motion.
  function bluePectorals(words,texture,p,phase,activity,thrust,brace,bank){
    const yaw=p.heading||0,angle=yaw*Math.PI/6,c=Math.cos(angle),s=Math.sin(angle);
    const lip=estimatedFightLip('yoshikirizame',p);
    for(let cheek=-1;cheek<=1;cheek+=2){
      // Looking down the trailing edge, the far blade is tucked behind
      // the jaw. Its projected leverage grows as it clears the cheek.
      const free=cheek>0?1:fade((Math.abs(88*s-74*c)-68)/12);
      const trim=free*activity*Math.sin(phase-1.12),roll=free*activity*Math.sin(phase+.48);
      const set=free*thrust*(.8+.2*Math.cos(phase-1.4));
      const z=cheek*86,depth=-297*s+z*c;
      const scale=.235*(1+.39*s*s)*930/(930-depth*.23);
      const rx=lip[0]*448+(-297*c-z*s)*scale,ry=lip[1]*224-297*s*.021+3-(cheek<0?11*Math.sin(angle*2):0);
      const sweep=74+17*set+trim*3;
      const reach=88-13*set+trim*3;
      // The trailing tip recedes toward the tail as the shoulder turns.
      const dx=(-sweep*c-cheek*reach*s)*(1-.52*s*c);
      const dy=34+11*cheek*c-14*set+trim*3+cheek*((roll*6+brace*8)*c+bank*s*s);
      const length=Math.max(1,Math.hypot(dx,dy)),u=dx/length,v=dy/length;
      const bow=(dx<0?1:-1)*Math.min(1,Math.abs(dx)/45)*(7+2*trim-3*set);
      const breadth=(7.8+2.9*c)*Math.min(1,.35+length/95);
      const hidden=cheek<0?1:fade((yaw-1.52)/1.16);
      const x0=Math.max(2,Math.floor(rx+Math.min(0,dx)-23)),x1=Math.min(445,Math.ceil(rx+Math.max(0,dx)+23));
      const y0=Math.max(2,Math.floor(ry-22)),y1=Math.min(221,Math.ceil(ry+dy+23));
      const shade=1-.27*c*(cheek<0?1:0);
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const k=y*448+x;
        const along=((x+.5-rx)*u+(y+.5-ry)*v)/length;
        if(along<0||along>=1||(along<hidden && (words[k]>>>24)>92))continue;
        const chord=breadth*(.8+.45*fade(along/.16))*(1-along)**.77;
        const normal=(x+.5-rx)*v-(y+.5-ry)*u;
        const across=(normal-bow*4*along*(1-along))*(dx>0?-1:1);
        if(Math.abs(across)>Math.max(.68,chord))continue;
        const t=clamp(.5+across/(2*chord),0,1);
        const ink=texture[Math.floor(along*160)+Math.round(t*63)*160];
        const light=shade*(Math.abs(across)>chord-1 ? .53 : 1);
        words[k]=0xff000000|((ink&255)*light)|(((ink>>>8&255)*light)<<8)|(((ink>>>16&255)*light)<<16);
      }
    }
  }
  // The thresher has a tail as long as its trunk. Only the trunk and paired
  // fins are baked into the turn. The caudal lobes travel behind the body,
  // following the same three-dimensional arc in both palettes.
  function paintThresher(words,body,blade,p,phase,motion,mirror){
    const profile=Motion.profile('onagazame');
    const driven=Number.isFinite(motion?.swimDrive),landing=Number.isFinite(motion?.landingLoad);
    const active=driven ? clamp(motion.swimDrive,0,1) :
      landing || Number.isFinite(motion?.swimFrame) || p.heading===undefined ? 1 : 0;
    const run=driven && !landing ? active : 0;
    const load=clamp(profile.amplitude/8.41,0,1)*(driven ? Math.min(1,active*4)*(.26+.74*run) : active*.38);
    const direction=mirror?-1:1, angle=(p.heading||0)*Math.PI/6;
    const sin=Math.sin(angle),cos=Math.cos(angle);
    const bank=run && motion.elevated ? direction*clamp(motion.turnBank,-1,1)*sin*sin : 0;
    const [u,v]=estimatedFightLip('onagazame',p),jawX=u*448,jawY=v*224;
    // Ease into the reversal, then release the stroke. The bend propagates
    // out along the blade. No input to thrust, line tension or fish position.
    phase-=.34*run*Math.sin(2*phase-.6);
    const lift=landing?0:load*6*cos*Math.sin(phase-.45)*fade((cos-.45)/.42);
    const trim=(bank*6+direction*load*3*Math.sin(phase-.82))*sin*sin;
    const gain=1+.48*sin*sin,front=fade((sin-.82)/.18);
    // The joint is 925 model units behind the lip, at the overlapping
    // end of a 188 x 96 caudal texture (0.161 pixels per model unit).
    let x=-925*.161*cos,z=-925*.161*sin,y=0,last;
    const swing=landing ? clamp(motion.landingLoad*5,.52,.75) :
      direction*load*(.52-.33*sin*sin);
    for(let i=0;i<188;i++){
      const f=i/187,beat=phase-.5-2.75*f;
      const yaw=angle-swing*Math.sin(beat)*(.7+.5*f)-bank*.31*f;
      const pitch=landing ? 0 : load*(.105+.24*f)*Math.sin(beat+.7)*cos;
      const scale=landing?1:gain/(1-z*.00027/.161);
      const column=Math.floor(jawX+x*scale);
      // As the caudal peduncle recedes, sight along the upper lobe
      // behind the dorsal rather than displaying it as a second crest.
      const depth=landing ? 0 : z*.072+36*f*front;
      const top=Math.round(jawY+lift+(y+depth-398*.161)*scale);
      // Consecutive sections share an edge even on a foreshortened or
      // reversed tip. Paint the blade first so it never crosses the face.
      const first=last===undefined?column:last;
      for(let dx=Math.min(first,column);dx<=Math.max(first,column);dx++){
        const sx=187-i,limit=Math.ceil(blade.end[sx]*scale);
        for(let dy=Math.ceil(blade.start[sx]*scale);dy<limit;dy++){
          const ink=blade.ink[Math.floor(dy/scale)*196+sx];
          // On approach the small lower lobe recedes behind the jaw.
          const lower=Math.max(0,dy-58*scale);
          const at=(top+dy-Math.round(lower*front*.64))*448+dx;
          if((ink>>>24)>10 && (ink>>>24)>=(words[at]>>>24))words[at]=ink;
        }
      }
      last=column;
      const advance=Math.cos(pitch);
      x-=Math.cos(yaw)*advance;
      // Both flanks meet the same rest depth at the side-view endpoints.
      z-=Math.sin(yaw)*advance*sin;
      y+=Math.sin(pitch);
    }
    // Taper the spine displacement to zero ahead of the dorsal fin. At
    // the apex, only the outboard portions of the pectorals bank.
    for(let x=body.left;x<=body.right;x++){
      const shift=Math.round(lift*fade((jawX-x-66)/70)
        +Math.sign(jawX-x)*trim*fade((Math.abs(x-jawX)-25)/42));
      for(let y=body.top[x];y<=body.bottom[x];y++){
        const ink=body.words[448*y+x];
        const at=448*(y+shift)+x;
        if((ink>>>24)>=Math.min(120,words[at]>>>24))words[at]=ink;
      }
    }
  }
  function paintSwimming(ctx,raster,id,p,phase,motion,blueFin,mirror,blade){
    const blueFight=!!blueFin && motion?.elevated && motion.swimDrive>0 && !Number.isFinite(motion.landingLoad);
    // Short power stroke followed by an easy glide. Warp only the art
    // clock, leaving distance, facing, timing and line tension untouched.
    if(blueFight)phase-=.26*motion.swimDrive*Math.sin(phase*2-.8);
    const liveBrace=Number.isFinite(motion?.swimDrive) && !['utsubo','tenagaebi','zarigani'].includes(id);
    const keyframeBrace=liveBrace?clamp(motion?.resistanceBend,-1.6,1.6):0;
    if(id==='ishidaiFight')id='ishidai';
    if(id==='shiokakureFight'&&Number.isFinite(motion?.swimDrive))id='shiokakure';
    id=anatomyId(id);
    const effort=clamp(Number.isFinite(motion?.swimEffort)?motion.swimEffort:1,1,2.8);
    const driven=Number.isFinite(motion?.swimDrive)&&id!=='zarigani'&&id!=='tenagaebi';
    const drive=driven?clamp(motion.swimDrive,0,1):0;
    let output=outputs.get(ctx);
    if(!output){const data=ctx.createImageData(448,224);output={data,words:new Uint32Array(data.data.buffer,data.data.byteOffset,448*224)};outputs.set(ctx,output);counters.outputs++;}
    output.words.fill(0);
    if(blade){
      paintThresher(output.words,raster,blade,p,phase,motion,mirror);
      flushSwimming(ctx,output,mirror);
      return;
    }
    const heading=p.heading===undefined?0:p.heading/6*Math.PI,head=p.target[0]*448;
    const facing=Math.cos(heading),side=Math.abs(facing),front=1-side;
    const leftSpan=Math.max(1,head-raster.left-.5),rightSpan=Math.max(1,raster.right+.5-head);
    // Both sides of a head-on silhouette are visible. Blend the projected
    // length continuously as the tail passes behind the head onto the other flank.
    const span=lerp(rightSpan,leftSpan,(1+facing)/2),profile=Motion.profile(id);
    const mako=id==='aosame';
    const makoFight=mako && driven && drive>0 && motion.elevated && !Number.isFinite(motion.landingLoad);
    // The shortfin loads up at each reversal, then snaps the narrow
    // peduncle across. The upper jaw and anterior trunk remain steady.
    if(makoFight)phase-=.32*drive*Math.sin(2*phase-1.1);
    const jack=seriola[id];
    const jackFight=jack && driven && drive>0 && motion.elevated && !Number.isFinite(motion.landingLoad);
    if(jackFight)phase-=jack.kick*drive*Math.sin(phase*2-.6);
    const speciesStroke=jack || Motion.pelagicStrokes?.[id];
    const tankLoad=!driven && !Number.isFinite(motion?.landingLoad) && Number.isFinite(motion?.swimFrame)
      ? speciesStroke?.tankLoad || 0 : 0;
    const stroke=(driven || tankLoad>0) && speciesStroke;
    const landingLoad=Math.max(0,Number(motion?.landingLoad)||0);
    // Ease out the larger projected stroke when the current slows. Reduced
    // motion supplies zero drive and keeps the existing gentle animation.
    const load=tankLoad || (stroke ? Math.min(1,drive*8)*Math.min(1,.42+.45*drive+.13*(effort-1)) : 0);
    // The stroke lies in the horizontal plane. Looking broadside, the
    // projected tail length changes as the caudal fin swings into depth.
    // Looking along the spine, the same beat is signed left/right travel.
    const crustacean=id==='tenagaebi'||id==='zarigani';
    const power=driven ? .65+drive*(2.25+.8*effort) : crustacean ? 1 : 1.9*effort;
    const depthAmplitude=Math.min(span*(landingLoad ? .24 : .16),span*landingLoad+profile.amplitude*power+(stroke ? span*stroke.shortening*load : 0));
    const lateralAmplitude=Math.min(span*.27,profile.amplitude*power*1.8+(stroke ? span*stroke.sweep*load : 0));
    const shoulder=stroke ? lerp(profile.shoulder,stroke.shoulder,tankLoad?1:Math.min(1,drive*8)) : profile.shoulder;
    const across=Math.sin(heading),lipY=p.target[1]*224;
    // On an oblique the leading edge is the face, not the tail. The paired
    // flanks become visible together only during the approach to head-on.
    const reveal=clamp(1-2.4*side,0,1);
    const leadingFlank=reveal*reveal*(3-2*reveal);
    const brace=keyframeBrace*Math.min(9,span*.045);
    const finAmplitude=blueFin?0:front*profile.fin*(mako?1.45:1)*(driven?1.6-.55*drive:1);
    const margin=Math.ceil(depthAmplitude*side+lateralAmplitude*across+Math.abs(brace)+finAmplitude);
    const finBeat=Math.sin(phase);
    // Lateral strokes also project vertically when looking down into the
    // water. A flat side camera keeps the original horizontal-only stroke.
    const elevated=motion?.elevated && !crustacean && !landingLoad;
    const amplitude=elevated ? (id==='utsubo'?17:id==='torafuzame'?13:id==='tachiuo'?5:
      jackFight?3+drive*jack.heave:blueFin?(blueFight?8+9*drive:7):mako?(makoFight?5+drive*13:6):profile.family==='long'?6:0) : 0;
    const pitch=amplitude*side*side*(blueFin||jack||mako?fade((side-.25)/.34):1)*(1+.24*drive);
    const curtain=elevated && id==='tachiuo';
    // A flounder rolls onto its side. Its long dorsal and anal fins travel
    // along the two edges of the disc, ahead of a vertical tail stroke.
    const flat=id==='hirame' && driven && Number.isFinite(motion.flatLift);
    const lift=flat ? clamp(motion.flatLift,0,1) : 0;
    const lipX=driven && raster.upperLip ? raster.upperLip.point[0]*448 : head;
    // The porcupinefish sculls with its fins even while hovering or just
    // landed. Keep the beak and the spiny forebody still around the fin blade.
    const scullBeats=id==='harisenbon'?2:speciesStroke?.scullBeats;
    const sculling=scullBeats && Number.isFinite(motion?.swimFrame);
    const pectoral=!blueFin && (driven || tankLoad>0 || sculling) && pectoralBlades[id];
    const beakfish=id==='ishidai';
    const finY=pectoral ? lipY+pectoral[1] : lipY;
    const finBand=sculling ? clamp(span*.16,13,32) : beakfish ? 11 : clamp(span*.055,5,15);
    const finWidth=sculling || beakfish ? .15 : .085;
    // The near fin fans while holding station and tucks in as the tail drives.
    // Near face-on, its foreshortened stroke gives way to the paired side fins.
    const finExcursion=pectoral ? (sculling ? Math.sin(phase*scullBeats)*(5+5*load) : finBeat*(2.8-.9*drive+load*3))*
      (beakfish ? side : side*side) : 0;
    const middle=Math.ceil(head-.5),minX=Math.max(0,raster.left-margin),maxX=Math.min(447,raster.right+margin);
    // In these frontal views the outside columns are paired fins and
    // whiskers. Reduce the tail sweep as the head hides the caudal fin.
    // On a head-on mako the tail is behind the cheeks. A roll lifts
    // one blade and lowers the other, with no reversal at the mirror seam.
    const bank=makoFight ? (mirror?-1:1)*clamp(motion.turnBank,-1,1)*fade((.56-side)/.47)*(4+5*drive) : 0;
    const tailWeight=id==='torafuzame' ? .10+.90*fade((side-.20)/.39) : mako ? fade((side-.12)/.38) : blueFin ? fade((side-.25)/.34) : jack ? fade((side-.12)/.39) : portraitTurns[id] ? clamp(1.5*side,.13,1) : 1;
    // Head-on, the paired eyes at the ends of the hammerhead are in front
    // of its moving pectorals. Keep the texture across the head bar together.
    const protectHammer=id==='shumokuzame' ? clamp(1-side/.8,0,1) : 0;
    if(protectHammer && !output.hammerColumns)output.hammerColumns=new Int16Array(448);
    const guardLeft=Math.min(head,lipX),guardRight=Math.max(head,lipX);
    for(let direction=-1;direction<=1;direction+=2){
      const start=direction<0?middle-1:middle;
      const extent=direction<0?leftSpan:rightSpan,flank=-direction;
      const support=flank*facing>=0?1:leadingFlank;
      const headBand=lerp(12,Math.max(14,extent*.48),front),guardWidth=Math.max(7,extent*.14);
      const localDepth=Math.min(depthAmplitude,extent*(landingLoad ? .24 : .16)),localSweep=Math.min(lateralAmplitude,extent*.22);
      // A single-skin turn already includes the bend of the spine. The
      // extra clock-driven sweep must fit in the space beyond that pose,
      // especially when a long tail approaches the edge on an oblique.
      const room=native[id]?.singleSkin ? Math.max(0,(direction<0?raster.left:447-raster.right)-4) : Infinity;
      let previousSource=start-direction;
      for(let x=start;direction<0?x>=minX:x<=maxX;x+=direction){
        const distance=Math.abs(head-x-.5),rear=clamp(distance/extent,0,1);
        const alongBody=clamp((rear-shoulder)/(1-shoulder),0,1);
        const weight=Math.pow(alongBody,profile.falloff);
        const wave=Math.sin(phase-rear*(stroke ? stroke.wave : profile.wave));
        // The authored silhouette has a slight resting curvature. Opposite
        // strokes therefore have different projected lengths on a flank while
        // both still shorten the body relative to a straight spine.
        const depth=((wave+.27)/1.27)**2*(blueFight ? .48 : makoFight ? .53 : jackFight ? .61 : 1);
        const wing=clamp((distance-Math.max(12,extent*.5))/Math.max(10,extent*.5),0,1);
        const lipDistance=Math.max(guardLeft-x-.5,x+.5-guardRight);
        const lipGuard=clamp((lipDistance-headBand)/guardWidth,0,1);
        let offset=support*lipGuard*(tailWeight*weight*(facing*localDepth*depth+across*localSweep*wave+brace)
          +flank*wing*finAmplitude*finBeat);
        // Ease out only the outward stroke. Preserve the full tail, the
        // registered mouth and the inward portion of each beat.
        if(direction*offset>room*.5)
          offset=room ? direction*room*.5*(1+Math.tanh(2*direction*offset/room-1)) : 0;
        // A short foreground flank must never fold across the snout. Walk
        // outwards from the registered head so all texture samples stay in
        // anatomical order even with a tight bend or a folded eel tail.
        previousSource+=direction*clamp(direction*(x-offset-previousSource),.5,1.65);
        const source=Math.round(previousSource);
        if(protectHammer)output.hammerColumns[x]=source;
        if(source<raster.left||source>raster.right)continue;
        const top=raster.top[source],bottom=raster.bottom[source];
        if(flat && side>.01 && bottom>=top){
          // Inverse-map the whole column once. Hold the mouth in place and
          // ease out both waves as the disc turns edge-on to the camera.
          const blend=lipGuard*support*side*side;
          const trunk=blend*lift*(6+16*drive)*alongBody**1.4*Math.sin(phase-rear*4.9);
          const disc=blend*clamp((.91-rear)*8,0,1)*clamp((bottom-top)/30,0,1);
          const fringe=disc*(2+lift*(1+4*drive));
          const ripple=phase*2-rear*14;
          const upper=clamp(top+trunk-fringe*Math.sin(ripple),2,220);
          const lower=clamp(bottom+trunk+fringe*Math.sin(ripple-.85),upper+1,221);
          const mid=(top+bottom)/2+trunk;
          const half=(bottom-top)/2;
          const above=half/Math.max(1,mid-upper),below=half/Math.max(1,lower-mid);
          for(let y=Math.round(upper);y<=Math.round(lower);y++){
            const sy=clamp(Math.round((top+bottom)/2+(y-mid)*(y<mid?above:below)),top,bottom);
            output.words[y*448+x]=raster.words[sy*448+source];
          }
          continue;
        }
        if((pitch || curtain || bank) && bottom>=top && support && lipGuard){
          // Distance in the resting mesh keeps the crest moving along
          // the same painted bands even as the tail swings into depth.
          const s=clamp(Math.abs(source+.5-head)/extent,0,1);
          const q=clamp((s-shoulder)/(1-shoulder),0,1);
          const dive=jackFight ? jack.dive*drive*drive*s*side*side : 0;
          const heave=lipGuard*support*(pitch*q**(id==='utsubo'||blueFight||jackFight||makoFight?1.1:1.5)*
            Math.sin(phase-s*(speciesStroke?.wave || profile.wave))-dive+flank*bank*fade((s-.48)/.5));
          // The cutlassfish advances by rippling its dorsal ribbon. The
          // wave dies away at the gill plate and the narrow terminal point.
          const ripple=curtain ? 3.4*side*side*clamp((s-.14)*13,0,1)*clamp((.7-s)*7,0,1)*
            Math.sin(phase*2-s*23) : 0;
          const limit=Math.min(16,(bottom-top)*.42);
          const dy=Math.round(clamp(heave,2-top,221-bottom));
          const cap=limit>5?Math.round(clamp(ripple,2-top-dy,limit*.45)):0;
          const lip=top+dy+cap;
          for(let y=lip;y<=bottom+dy;y++){
            const sy=cap && y<top+dy+limit ? top+Math.round((y-lip)*limit/(limit-cap)) : y-dy;
            output.words[y*448+x]=raster.words[sy*448+source];
          }
          continue;
        }
        // Upright fish keep the caudal stroke in the lateral plane.
        const bladeShift=pectoral ? support*Math.max(0,1-Math.abs(rear-pectoral[0])/finWidth)*finExcursion : 0;
        const bladeMargin=Math.abs(bladeShift)>.5 && !beakfish ? Math.ceil(Math.abs(bladeShift)) : 0;
        const first=Math.max(2,top-bladeMargin),last=Math.min(221,bottom+bladeMargin);
        for(let y=first;y<=last;y++){
          let sy=y;
          if(Math.abs(bladeShift)>.5){
            const v=(y-finY)/finBand;
            if(Math.abs(v)<1)sy=y-Math.round(bladeShift*(1-v*v)**2);
            if(beakfish)sy=clamp(sy,top,bottom);
            else if(sy<top||sy>bottom)continue;
          }
          output.words[y*448+x]=raster.words[sy*448+source];
        }
      }
    }
    if(protectHammer){
      const strength=protectHammer*protectHammer*(3-2*protectHammer);
      const first=Math.max(0,Math.floor(lipY-34)),last=Math.min(223,Math.ceil(lipY+9));
      for(let y=first;y<=last;y++){
        const fade=clamp(Math.min((y-lipY+34)/8,(lipY+9-y)/8),0,1);
        const hold=strength*fade*fade*(3-2*fade);
        const row=y*448;
        for(let x=minX;x<=maxX;x++){
          const source=Math.round(lerp(output.hammerColumns[x],x,hold));
          output.words[row+x]=source>=raster.left && source<=raster.right ? raster.words[row+source] : 0;
        }
      }
    }
    if(blueFin){
      const activity=profile.fin && (!driven || drive>0) ? (blueFight ? 1 : motion?.elevated ? .56 : .34) : 0;
      // Keep the inside fin down across nose-on, even as the atlas
      // switches sides. Entering from the opposite flank reverses the bank.
      const turn=blueFight ? clamp(motion.turnBank,-1,1) : 0;
      const bank=motion?.elevated ? (mirror?-1:1)*(turn*9+Math.sin(phase-.63)*activity*2.4) : 0;
      bluePectorals(output.words,blueFin,p,phase,activity,blueFight?drive:0,clamp(keyframeBrace,-1,1),bank);
    }
    flushSwimming(ctx,output,mirror);
  }
  function flushSwimming(ctx,output,mirror){
    if(mirror){
      for(let row=0;row<448*224;row+=448){
        for(let l=row,r=row+447;l<r;l++,r--){
          const pixel=output.words[l];output.words[l]=output.words[r];output.words[r]=pixel;
        }
      }
    }
    ctx.putImageData(output.data,0,0);counters.paints++;
  }
  // One read on first use. The live model needs the unprojected colours
  // only, without building a second canvas and sampling the old yaw poses.
  function readSkin(ctx,image,id,sheet){
    if(sheet){
      const {x,y,rows}=sheet;
      const tile=ctx.canvas.ownerDocument?.createElement('canvas')||new ctx.canvas.constructor(320,rows);
      tile.width=320;tile.height=rows;
      const painter=tile.getContext('2d',{willReadFrequently:true});
      painter.drawImage(image,x,y,320,rows,0,0,320,rows);
      return painter.getImageData(0,0,320,rows);
    }
    if(id==='tachiuo'){
      const mesh=cellMesh(ctx,image,id,0);
      return {width:mesh.image.width,height:mesh.image.height,data:mesh.pixels.slice()};
    }
    const box=source(paletteSpecies(id),0),[,,width,height]=box;
    const tile=ctx.canvas.ownerDocument?.createElement('canvas')||new ctx.canvas.constructor(width,height);
    tile.width=width;tile.height=height;
    const painter=tile.getContext('2d',{willReadFrequently:true});
    painter.drawImage(image,...box,0,0,width,height);
    const pixels=painter.getImageData(0,0,width,height);
    if(id==='tanago'||id==='tanagoGold')shadeBitterling(pixels.data,width,height,id,0);
    if(id==='kawahagi')shadeFilefish(pixels.data,width,height,0);
    if(id==='browntrout')shadeTrout(pixels.data,width,height,0);
    if(id==='torafuzame')sandAndSpots(pixels.data);
    if(id==='itachizame')brokenBars(pixels.data,width,height);
    return {width,height,data:pixels.data};
  }
  function waterModel(id,scene){
    const base=id==='kurouzu'?id:paletteSpecies(id);
    if((scene==='tank'||base==='kurouzu')&&Body?.oceanModel?.(base))return base;
    return liveModel(id);
  }
  function liveModel(id){
    id=paletteSpecies(id);
    const name=id==='ajiFight'?'aji':id==='shiokakureFight'?'shiokakure':id==='ishidaiFight'?'ishidai':id;
    return Body?.supports(name)?name:null;
  }
  // Old turn cells have individually measured offsets to the painted jaw.
  // A single moving mesh needs only the side and head-on registrations:
  // interpolating the remaining offsets would shake the entire fish. The
  // line, the lure and the spine follow the same continuous elliptical arc.
  function bodyPose(id,cells,frame,hooked=false,scene){
    if((cells!==7&&cells!==5)||!waterModel(id,scene))return pose(id,cells,frame,hooked);
    const heading=cells===7?clamp(Number(frame)||0,0,6):pose(id,cells,frame).heading;
    const angle=heading*Math.PI/6;
    const side=pose(id,8,0,hooked),front=pose(id,7,3,hooked);
    const base=id==='ajiFight'?'aji':paletteSpecies(id);
    const [x,y]=hooked?estimatedFightLip(base,side):side.target;
    const center=hooked?estimatedFightLip(base,front):front.target;
    const target=[.5+(x-.5)*Math.cos(angle),lerp(y,center[1],Math.sin(angle))];
    return {heading,target,projected:true};
  }
  function prepareModel(ctx,image,id){
    const key=liveModel(id);
    if(!key)return null;
    if(paletteSpecies(id)!==id)image=colourSharkAtlas(ctx,image,id);
    return Body.prepare(readSkin(ctx,image,key),key);
  }
  // The field guide frames the full resting silhouette independently
  // of the battle hook point.
  // An unpacked single painting has no neighbouring poses. If the skin
  // cannot be read back, keep the source painting aligned with the line.
  function drawSide(ctx,image,id,heading,lip,guide=false){
    if(!image)return false;
    const W=ctx.canvas.width,H=ctx.canvas.height;
    const [sx,sy,w,h]=source(id,0),[u,v]=sourceHead(id,0);
    const facing=heading>3?-1:1;
    const scale=guide?Math.min(W/w,H/h)*.88:
      Math.min((H-4)*lip[1]/(h*v),(H-4)*(1-lip[1])/(h*(1-v)),
        (W-4)*(facing===1?lip[0]:1-lip[0])/(w*u),
        (W-4)*(facing===1?1-lip[0]:lip[0])/(w*(1-u)));
    ctx.save();
    ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=false;
    ctx.translate(W*lip[0],H*lip[1]);ctx.scale(facing,1);
    ctx.drawImage(image,sx,sy,w,h,-w*scale*(guide?.5:u),-h*scale*(guide?.5:v),w*scale,h*scale);
    ctx.restore();
    return true;
  }
  function drawPortrait(ctx,image,id,model=false,sheet=null){
    if(image&&id==='kurouzu'&&Body?.oceanModel?.(id))
      return Body.draw(ctx,image,id,{scene:'guide',lip:[.82,.62]},readSkin);
    if(image&&model&&sheet&&liveModel(id))return Body.draw(ctx,image,liveModel(id),
      {scene:'guide',lip:[.82,.62],sheet},readSkin);
    if(image && paletteSpecies(id)!==id){ image=colourSharkAtlas(ctx,image,id); id=paletteSpecies(id); }
    if(!species[id]||!image)return false;
    if((model||native[id]?.singleSkin)&&liveModel(id)&&Body.draw(ctx,image,id,{scene:'guide',lip:[.82,.62]},readSkin))return true;
    if(native[id]?.singleSkin)return drawSide(ctx,image,id,0,[.5,.5],true);
    // Keep the same neutral spine on the species page and in the tank.
    if(restSpines[id] || id==='tachiuo'){
      const stage=ctx.canvas.ownerDocument?.createElement('canvas') || new ctx.canvas.constructor(448,224);
      stage.width=448;stage.height=224;
      const g=stage.getContext('2d'),r=bodyRaster(g,image,id,pose(id,8,0),()=>image);
      g.putImageData(r.data,0,0);
      const top=Math.min(...r.top),w=r.right-r.left+1,h=Math.max(...r.bottom)-top+1;
      const W=ctx.canvas.width,H=ctx.canvas.height,scale=.88*Math.min(W/w,H/h);
      ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=false;
      ctx.drawImage(stage,r.left,top,w,h,(W-w*scale)/2,(H-h*scale)/2,w*scale,h*scale);
      return true;
    }
    const cell=isolatedCell(ctx,image,id,0);
    let bounds=cell.portraitBounds;
    if(!bounds){
      bounds=cell.box;
      // An isolated atlas cell can still have transparent margins after
      // neighbouring fins have been removed. Count every remaining alpha,
      // including thin antennae and claws.
      const sourceContext=cell.image.getContext?.('2d');
      if(sourceContext){
        const [sx,sy,width,height]=cell.box;
        const pixels=sourceContext.getImageData(sx,sy,width,height).data;
        let left=width,right=-1,top=height,bottom=-1;
        for(let y=0;y<height;y++)for(let x=0;x<width;x++){
          if(!pixels[(y*width+x)*4+3])continue;
          left=Math.min(left,x);right=Math.max(right,x);
          top=Math.min(top,y);bottom=Math.max(bottom,y);
        }
        if(right>=left)bounds=[sx+left,sy+top,right-left+1,bottom-top+1];
      }
      cell.portraitBounds=bounds;
    }
    const width=ctx.canvas.width,height=ctx.canvas.height;
    const scale=Math.min(width/bounds[2],height/bounds[3])*.88;
    const w=Math.max(1,Math.round(bounds[2]*scale)),h=Math.max(1,Math.round(bounds[3]*scale));
    ctx.clearRect(0,0,width,height);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cell.image,...bounds,Math.round((width-w)/2),Math.round((height-h)/2),w,h);
    return true;
  }
  function draw(ctx,image,id,cells=8,frame=0,resolveImage,motion){
    if(!sprites[id])return false;
    // Older callers provide a sprite clock but no live pose. Project the
    // new one-skin fish once per view and use the same registered muscle
    // strokes as the older sheets. A left-facing cruise must join the
    // final mirrored turn frame pixel for pixel, including palette swaps.
    if(!motion?.waterPose && native[paletteSpecies(id)]?.singleSkin){
      if(!image)return false;
      const base=paletteSpecies(id),skin=id===base?image:colourSharkAtlas(ctx,image,id);
      if(!skin)return false;
      const hanging=Number.isFinite(motion?.landingLoad);
      const turned=cells===7||cells===5;
      const heading=turned?pose(base,cells,frame,true).heading:0;
      const mirror=heading>3;
      const q=pose(base,7,mirror?6-heading:heading,true);
      const jaw=cells===3?clamp(Math.floor(frame),0,2)*.5:0;
      if(!hanging){
        if(!liveModel(base))return drawSide(ctx,skin,base,heading,pose(base,7,heading,true).target);
        const key=rasterKey(skin,base,'view:'+q.heading+':'+jaw);
        let raster=cachedRaster(key);
        if(!raster){
          const input={scene:'lure',seconds:0,frame:0,jaw,pace:.88,heading:q.heading,lip:q.target};
          if(!Body.draw(ctx,skin,base,input,readSkin))return drawSide(ctx,skin,base,heading,pose(base,7,heading,true).target);
          const source=ctx.getImageData(0,0,448,224);
          raster=reserveRaster(ctx,key);raster.data.data.set(source.data);
          finishRaster(raster);
        }
        const beat=motion?.swimFrame??(cells===8?frame:0);
        paintSwimming(ctx,raster,base,q,beat%8*Math.PI/4,motion,undefined,mirror);
        return true;
      }
      motion={...motion,waterPose:{scene:'landing',seconds:0,frame:motion.swimFrame??0,jaw,load:motion.landingLoad}};
    }
    const modelId=motion?.waterPose&&waterModel(id,motion.waterPose.scene);
    if(modelId&&image){
      const {sheet,waterPose}=motion;
      // From noticing a lure to biting, the same upper lip leads the
      // chase. Swapping the mouth cell must never move the whole body.
      const hooked=Number.isFinite(motion.swimDrive)||Number.isFinite(motion.landingLoad)||
        waterPose.scene==='lure';
      const poseData=bodyPose(id,cells,frame,hooked,waterPose.scene);
      const lip=hooked?fightLip(id,poseData):poseData.target;
      const input={...waterPose,heading:poseData.heading||0,lip,sheet};
      const skin=sheet||modelId==='kurouzu'?image:id==='ishidaiFight'?resolveImage?.(species.ishidai.asset)
        : paletteSpecies(id)!==id?colourSharkAtlas(ctx,image,id):image;
      if(skin&&Body.draw(ctx,skin,modelId,input,readSkin)){counters.paints++;return true;}
      if(sheet)return false;
      if(native[paletteSpecies(id)]?.singleSkin)return drawSide(ctx,skin,modelId,input.heading,lip);
    }
    const base=paletteSpecies(id);
    if(base!==id){
      if(!image)return false;
      image=colourSharkAtlas(ctx,image,id);
      resolveImage=()=>image;
      id=base;
    }
    const paintedAji=id==='ajiFight';
    if(paintedAji)id='aji';
    const fighting=Number.isFinite(motion?.swimDrive);
    // Moving gills and the lower jaw must not swap in a different body silhouette.
    const anchoredJaw=id==="onagazame" || id==="aosame" || pairedTurn.has(id) || id==="utsubo" || fighting || Number.isFinite(motion?.landingLoad) ||
      (cells===3 && Number.isFinite(motion?.swimFrame));
    const poseData=pose(id,cells,frame,anchoredJaw);
    const shell=id==='tenagaebi'||id==='zarigani';
    const landing=Number.isFinite(motion?.landingLoad);
    const sidePose=shell && poseData.heading===undefined && (fighting||landing);
    // Retain the independently registered jaw/feeding motion during a
    // normal fight. The leg cycle runs independently of the jaw frame.
    // Landing and reduced-motion draws keep the hook/head pose fixed.
    const p=sidePose && (landing || motion.swimDrive===0) ? pose(id,8,0)
      : id==='zarigani' && motion?.tailCurl && poseData.heading===undefined
        ? {...poseData,cell:native[id].tailCurlCell} : poseData;
    // Wait for the requested original rather than cropping the wrong image.
    if(native[id]&&(!resolveImage||!resolveImage(cellAsset(id,p.cell))||
      p.heading!==undefined&&(!resolveImage(cellAsset(id,pose(id,7,p.from).cell))||!resolveImage(cellAsset(id,pose(id,7,p.to).cell)))))return false;
    ctx.clearRect(0,0,448,224);ctx.imageSmoothingEnabled=false;
    if(usesProjectedSheet(id)){
      const mirror=p.heading>3;
      const q=mirror?pose(id,7,6-p.heading,true):p;
      const body=q.jaw?breathingRaster(ctx,image,id,q,resolveImage):projectedBody(ctx,image,id,q.heading||0);
      const phase=motion?.swimDrive===0 ? 0 : Number.isFinite(motion?.swimFrame)
        ? motion.swimFrame%8*Math.PI/4 : q.beat||0;
      const sheet=projectedSheet(ctx,image,id);
      paintSwimming(ctx,body,id,q,phase,motion,sheet.fin,mirror,sheet.blade);
      return true;
    }
    const drivenFish=fighting&&!shell;
    let raster;
    if(paintedAji && p.heading!==undefined){
      const sheet=resolveImage?.(ajiTurnSheet);
      if(!sheet)return false;
      raster=registeredRaster(ctx,sheet,'ajiFight',p);
    }else if(native[id]?.registeredTurn)raster=registeredRaster(ctx,image,id,p);
    else if(native[id]?.yawStrip && p.heading>0 && p.heading<6)
      raster=yawRaster(ctx,image,id,p,native[id].yawStrip);
    else if(p.heading!==undefined)raster=turnRaster(ctx,image,id,p,resolveImage,motion?.resistanceBend||0,
      drivenFish || pairedTurn.has(id) || !!coastalTurnFields[anatomyId(id)] || !!turnSurfaces[id]?.[0]);
    else if(anchoredJaw && p.jaw && !p.cell)raster=breathingRaster(ctx,image,id,p,resolveImage);
    else raster=bodyRaster(ctx,image,id,p,resolveImage);
    if(fighting && p.heading!==undefined && fightJaws[anatomyId(id)])registerTurnLip(id,p,raster);
    // A yaw-only atlas preview selects the authored projection at rest.
    // Live tank and fight draws supply their independent swimming clock.
    if(p.heading!==undefined && !fighting && !Number.isFinite(motion?.swimFrame) && !Number.isFinite(motion?.landingLoad)){
      ctx.putImageData(raster.data,0,0);counters.paints++;
      return true;
    }
    const phase=(motion?.swimFrame!==undefined?motion.swimFrame/8*Math.PI*2:p.beat||0);
    if(shell && (sidePose || cells!==3))paintCrustacean(ctx,raster,id,p,phase,motion);
    else paintSwimming(ctx,raster,id,p,phase,motion);
    return true;
  }
  return Object.freeze({species,aquarium,fightVariants,groups,turn,mouth,headOffset,pose,fightLip,hookPose,sourceHead,scaleFor,draw,drawPortrait,liveModel,waterModel,bodyPose,prepareModel,assets,metrics});
});
