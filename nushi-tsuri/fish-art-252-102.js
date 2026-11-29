(function(root,factory){
  const node=typeof module==='object'&&module.exports;
  const api=factory(node?require('./fish-additions-252-99.js'):root.ShuFishAdditions,node?require('./fish-motion-252-102.js'):root.ShuFishMotion);
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ShuFishArt=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(Additions,Motion){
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
  const aquarium=Object.freeze({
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
  const fightVariants={shiokakure:'shiokakureFight',ishidai:'ishidaiFight'};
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
  const sprites={...species,...aquarium,...fight};
  const assets=id=>[sprites[id].asset];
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
  function pose(id,cells,frame){
    const clock=Math.max(0,Number(frame)||0),index=Math.floor(clock);
    const lipOffset=native[id]?.headOffset??headOffset;
    if(cells===7||cells===5){
      const heading=cells===5?[0,2,3,4,6][Math.min(4,index)]:Math.round(clamp(clock,0,6)*16)/16;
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
    if(cells===3 && native[id]?.registeredTurn){
      const jaw=Math.min(2,index);
      return {cell:0,jaw,target:[.5+lipOffset,[.62,.626875,.63637][jaw]],beat:0};
    }
    if(cells===3){const jaw=Math.min(2,index);return {cell:jaw&&id!=="zarigani"?(native[id]?.dense?25:7):0,flip:!!(jaw&&native[id]?.mouthFlip),jaw,target:[.5+lipOffset,.62+mouth[jaw].yOffset],beat:0};}
    return {cell:0,jaw:0,target:[.5+lipOffset,.62],beat:clock%8/8*Math.PI*2};
  }
  function hookPose(id,cells,frame){
    const p=pose(id,cells,frame);
    return {xScale:(p.target[0]-.5)/headOffset,yOffset:p.target[1]-.62};
  }
  function sourceHead(id,cell,flip=false){
    const point=native[id]?.heads[cell]||obliqueLips[id]?.[cell-1]||specialHeads[id]?.[cell]||heads[cell];
    // Barbels extend past the actual lip: never attach the hook to a whisker.
    return flip?[1-point[0],point[1]]:point;
  }
  function source(id,cell){const d=sprites[id];return native[id]?.boxes[cell]||groups[d.group].boxes[d.index*8+cell];}
  const isolatedCells=new WeakMap();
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
      painter.putImageData(pixels,0,0);
      const result={image:tile,box:[0,0,width,height]};cache.set(key,result);return result;
    }catch{cache.set(key,original);return original;}
  }
  const scales={};
  function scaleFor(id){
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

  function cellMesh(ctx,image,id,cell,flip=false){
    const isolated=isolatedCell(ctx,image,id,cell);
    let cache=meshes.get(image);if(!cache){cache=new Map();meshes.set(image,cache);}
    const key=id+':'+cell+':'+flip;if(cache.has(key))return cache.get(key);
    const box=isolated.box,tile=ctx.canvas.ownerDocument?.createElement('canvas')||new ctx.canvas.constructor(box[2],box[3]);
    tile.width=box[2];tile.height=box[3];const painter=tile.getContext('2d');
    if(flip){painter.translate(tile.width,0);painter.scale(-1,1);}
    painter.drawImage(isolated.image,...box,0,0,tile.width,tile.height);
    const data=painter.getImageData(0,0,tile.width,tile.height).data,top=[],bottom=[];
    for(let x=0;x<tile.width;x++){
      let a=tile.height,b=-1;for(let y=0;y<tile.height;y++)if(data[(y*tile.width+x)*4+3]>32){a=Math.min(a,y);b=y;}
      top[x]=a;bottom[x]=b+1;
    }
    const result={image:tile,top,bottom,pixels:data,words:new Uint32Array(data.buffer,data.byteOffset,tile.width*tile.height),head:paintedMouth(data,tile.width,tile.height,sourceHead(id,cell,flip)),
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
  function fightRows(mesh){
    if(mesh.fightRows)return mesh.fightRows;
    const w=mesh.image.width,h=mesh.image.height,rows=[],smooth=[];
    let count=0,cx=0,cy=0;
    for(let y=0;y<h;y++){
      let first=w,last=-1,mass=0,sum=0;
      for(let x=0;x<w;x++)if((mesh.words[y*w+x]>>>24)>64){
        first=Math.min(first,x);last=x+1;sum+=x+.5;mass++;
      }
      if(mass){rows[y]=[first,sum/mass,last];count+=mass;cx+=sum;cy+=mass*(y+.5);}
    }
    const range=Math.max(2,Math.round(h*.10)),scale=mesh.width/w;
    for(let y=0;y<h;y++){
      const sums=[0,0,0];let total=0;
      for(let j=Math.max(0,y-range);j<=Math.min(h-1,y+range);j++){
        if(!rows[j])continue;
        const weight=range+1-Math.abs(j-y);total+=weight;
        for(let i=0;i<3;i++)sums[i]+=weight*rows[j][i];
      }
      smooth[y]=sums.map(x=>(total?x/total-mesh.head[0]*w:0)*scale);
    }
    mesh.mass={x:(cx/count/w-mesh.head[0])*mesh.width,y:(cy/count/h-mesh.head[1])*mesh.height,area:count*mesh.width*mesh.height/(w*h)};
    mesh.fightRows=smooth;
    return smooth;
  }
  function projectFightTurn(raster,a,b,p,bend,foldedTail){
    const ar=fightRows(a),br=fightRows(b),t=p.mix,m=t<.5?a:b,w=m.image.width,h=m.image.height;
    // Predominantly lateral views preserve their drawn spine, tail fork and
    // stripes as a whole. Their mass and thickness agree at the texture switch.
    if(!foldedTail&&(p.to<=2||p.from>=4)){
      const sa=a.mass,sb=b.mass,s=m.mass;
      const cx=lerp(sa.x,sb.x,t),cy=lerp(sa.y,sb.y,t);
      const length=Math.max(1,Math.hypot(cx,cy)),originalLength=Math.max(1,Math.hypot(s.x,s.y));
      const dx=cx/length,dy=cy/length,ux=s.x/originalLength,uy=s.y/originalLength;
      const axial=length/originalLength,across=lerp(sa.area,sb.area,t)/Math.max(1,s.area*axial);
      const tx=p.target[0]*448,ty=p.target[1]*224,brace=bend*Math.min(14,length*.08);
      const headX=m.head[0]*w,headY=m.head[1]*h,xScale=w/m.width,yScale=h/m.height;
      const top=Math.max(2,Math.floor(ty-Math.max(a.height,b.height))),bottom=Math.min(222,Math.ceil(ty+Math.max(a.height,b.height)));
      for(let y=top;y<bottom;y++)for(let x=2;x<446;x++){
        let rx=x+.5-tx;
        const ry=y+.5-ty;
        const behind=clamp((rx*dx+ry*dy)/(length*1.8),0,1);
        rx-=brace*behind*behind;
        const u=(rx*dx+ry*dy)/axial,v=(-rx*dy+ry*dx)/across;
        const sx=Math.floor(headX+(ux*u-uy*v)*xScale),sy=Math.floor(headY+(uy*u+ux*v)*yScale);
        if(sx>=0&&sx<w&&sy>=0&&sy<h)raster.words[y*448+x]=m.words[sy*w+sx];
      }
      return;
    }
    const above=lerp(a.height*a.head[1],b.height*b.head[1],t);
    const below=lerp(a.height*(1-a.head[1]),b.height*(1-b.head[1]),t);
    const tx=p.target[0]*448,ty=p.target[1]*224,side=Math.cos(p.heading*Math.PI/6);
    const lipBand=Math.max(1,Math.min(a.height,b.height)*.33);
    const brace=bend*Math.min(16,m.width*.055),head=m.head[0]*w;
    const clipStart=Math.max(2,Math.ceil(ty-above-.5)),clipEnd=Math.min(222,Math.ceil(ty+below-.5));
    // Match the spine, flanks and tail at the same height relative to the lip.
    // Each scanline samples one continuous piece of one authored drawing.
    for(let y=clipStart;y<clipEnd;y++){
      const dy=y+.5-ty,ratio=dy<0?dy/above:dy/below;
      const ay=clamp(Math.floor((a.head[1]+ratio*(dy<0?a.head[1]:1-a.head[1]))*a.image.height),0,a.image.height-1);
      const by=clamp(Math.floor((b.head[1]+ratio*(dy<0?b.head[1]:1-b.head[1]))*b.image.height),0,b.image.height-1);
      const ra=ar[ay],rb=br[by],src=t<.5?ra:rb,sy=t<.5?ay:by;
      const g=clamp(1-Math.abs(dy)/lipBand,0,1),face=g*g*(3-2*g);
      const pivot=row=>lerp(row[1],clamp(0,row[0],row[2]),face);
      const pa=pivot(ra),pb=pivot(rb),dstPin=lerp(pa,pb,t),srcPin=t<.5?pa:pb;
      for(let dir=-1;dir<=1;dir+=2){
        const edge=dir<0?0:2;
        const srcSpan=Math.max(.15,dir*(src[edge]-srcPin));
        const target=Math.max(.15,dir*(lerp(ra[edge],rb[edge],t)-dstPin));
        // No sliver of lip or fin is stretched across the far side of the head.
        const destSpan=lerp(target,Math.min(target,srcSpan*1.65+1),face);
        const core=face*Math.min(18,srcSpan*.58,destSpan*.58);
        const slope=(srcSpan-core)/(destSpan-core),tip=dstPin+dir*(destSpan+8);
        const start=clamp(Math.ceil(tx+Math.min(dstPin,tip)-Math.abs(brace)-.5),2,446);
        const end=clamp(Math.ceil(tx+Math.max(dstPin,tip)+Math.abs(brace)-.5),2,446);
        for(let x=start;x<end;x++){
          let dx=x+.5-tx;
          const rear=clamp(-dx*side/Math.max(1,m.width*.72),0,1);
          dx-=brace*rear*rear;
          const distance=(dx-dstPin)*dir;
          if(distance<0)continue;
          const local=distance<=core?distance:core+(distance-core)*slope;
          const sx=Math.floor(head+(srcPin+dir*local)*w/m.width);
          if(sx>=0&&sx<w)raster.words[y*448+x]=m.words[sy*w+sx];
        }
      }
    }
  }
  function turnRaster(ctx,image,id,p,resolveImage,resistanceBend=0,driven=false){
    const heading=Math.round(p.heading*16)/16,bendAmount=Math.round(clamp(resistanceBend,-1.6,1.6)*8)/8;
    if(heading===0&&bendAmount===0)return bodyRaster(ctx,image,id,pose(id,7,0),resolveImage);
    if(heading===6&&bendAmount===0){
      const key=rasterKey(image,id,'left-side'),cached=cachedRaster(key);if(cached)return cached;
      const source=bodyRaster(ctx,image,id,pose(id,8,0),resolveImage),raster=reserveRaster(ctx,key);
      for(let y=0;y<224;y++)for(let x=0;x<448;x++)raster.words[y*448+x]=source.words[y*448+447-x];
      return finishRaster(raster);
    }
    const q = pose(id, 7, heading);
    if (!q.mix && !bendAmount) return bodyRaster(ctx, image, id, q, resolveImage);
    const key = rasterKey(image, id, (driven?'fight-turn:':'turn:') + heading + ':' + bendAmount);
    let raster = cachedRaster(key);
    if (!raster) {
      const mesh = frame => {
        const cell = pose(id, 7, frame);
        const atlas = native[id] ? resolveImage(cellAsset(id, cell.cell)) : image;
        return cellMesh(ctx, atlas, id, cell.cell, cell.flip);
      };
      raster = reserveRaster(ctx, key);
      if(driven)projectFightTurn(raster,mesh(q.from),mesh(q.to),q,bendAmount,id==='utsubo');
      else projectTurn(raster, mesh(q.from), mesh(q.to), q, bendAmount, !!native[id]?.dense);
      finishRaster(raster);
    }
    return raster;
  }
  function bodyRaster(ctx,image,id,p,resolveImage){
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
    return finishRaster(raster);
  }
  function paintSwimming(ctx,raster,id,p,phase,motion){
    const keyframeBrace=id==='ishidaiFight'?clamp(motion?.resistanceBend,-1.6,1.6):0;
    if(id==='ishidaiFight')id='ishidai';
    if(id==='shiokakureFight'&&Number.isFinite(motion?.swimDrive))id='shiokakure';
    const effort=clamp(Number.isFinite(motion?.swimEffort)?motion.swimEffort:1,1,2.8);
    const driven=Number.isFinite(motion?.swimDrive)&&id!=='zarigani'&&id!=='tenagaebi';
    const drive=driven?clamp(motion.swimDrive,0,1):0;
    let output=outputs.get(ctx);
    if(!output){const data=ctx.createImageData(448,224);output={data,words:new Uint32Array(data.data.buffer,data.data.byteOffset,448*224)};outputs.set(ctx,output);counters.outputs++;}
    output.words.fill(0);
    const heading=p.heading===undefined?0:p.heading/6*Math.PI,head=p.target[0]*448;
    const facing=Math.cos(heading),side=Math.abs(facing),front=1-side;
    const span=Math.max(1,facing>=0?head-raster.left-.5:raster.right+.5-head),profile=Motion.profile(id);
    // A side view sees the tail shorten as it swings into depth. Oblique
    // views also see its signed lateral excursion across the image plane.
    const amplitude=driven
      ? side*Math.min(span*.10,profile.amplitude*(.32+drive*(1+.65*effort)))
      : Math.min(span*.035,profile.amplitude*effort);
    // Long fish flex along their visible silhouette. The original eel and its
    // albino share a folded-back tail drawing and retain their depth stroke.
    const longBody=profile.family==='long' && profile!==Motion.profile('unagi');
    const longStroke=driven ? .42+drive*(1.9+.4*effort) : 2+.55*(effort-1);
    const bodyAmplitude=longBody?side*side*Math.min(span*.105,profile.amplitude*longStroke)
      : driven?side*amplitude*.25:0;
    // The tail can travel toward the head and sideways in the same oblique frame.
    const margin=Math.ceil(amplitude*(driven?1.42:1));
    const across=Math.sin(heading),lipY=p.target[1]*224;
    const finBeat=Math.sin(phase),oppositeFinBeat=Math.sin(phase+Math.PI),finBand=11;
    for(let x=Math.max(0,raster.left-margin);x<=Math.min(447,raster.right+margin);x++){
      const rear=clamp((facing>=0?head-x-.5:x+.5-head)/span,0,1);
      const alongBody=clamp((rear-profile.shoulder)/(1-profile.shoulder),0,1);
      const weight=Math.pow(alongBody,profile.falloff);
      const wave=Math.sin(phase-rear*profile.wave);
      const depth=driven?wave*wave:.67*wave*wave+.33*wave;
      const offset=amplitude*weight*(facing*depth+across*wave);
      const source=Math.round(x-offset);
      if(source<raster.left||source>raster.right)continue;
      const top=raster.top[source],bottom=raster.bottom[source];
      const wingSpan=Math.max(1,x<head?head-raster.left:raster.right-head);
      const wing=driven?clamp((Math.abs(x+.5-head)-Math.max(14,wingSpan*.5))/Math.max(10,wingSpan*.5),0,1)
        : clamp((Math.abs(x+.5-head)-36)/24,0,1);
      const fin=wing*front*profile.fin*(driven?1.6-.55*drive:1)*(x<head?finBeat:oppositeFinBeat);
      // Translate whole source columns. The wave grows smoothly behind the
      // shoulder without stretching markings or moving the lip registration.
      const bodyShift=(bodyAmplitude*wave+keyframeBrace*side*Math.min(7,span*.035))*alongBody*alongBody*(3-2*alongBody);
      const shift=Math.round(clamp(fin+bodyShift,2-top,221-bottom));
      // On the striped beakfish the folded near pectoral extends behind its
      // gill at lip height. Deflect its blade gently while its root stays put.
      const blade=driven&&id==='ishidai'?clamp(1-Math.abs(rear-.38)/.15,0,1)*side:0;
      const bladeShift=blade*(2.8-.9*drive)*finBeat;
      for(let y=top;y<=bottom;y++){
        let sy=y;
        if(Math.abs(bladeShift)>.5){
          const v=(y-lipY-4)/finBand;
          if(Math.abs(v)<1)sy=clamp(y-Math.round(bladeShift*(1-v*v)**2),top,bottom);
        }
        output.words[(y+shift)*448+x]=raster.words[sy*448+source];
      }
    }
    ctx.putImageData(output.data,0,0);counters.paints++;
  }
  // The field guide shows the authored side view at rest. Its subject is
  // framed by its full silhouette, independently of the battle hook point.
  function drawPortrait(ctx,image,id){
    if(!species[id]||!image)return false;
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
    const poseData=pose(id,cells,frame);
    const p=id==="zarigani"&&motion?.tailCurl&&poseData.heading===undefined?{...poseData,cell:native[id]?.tailCurlCell??7}:poseData;
    // Wait for the requested original rather than cropping the wrong image.
    if(native[id]&&(!resolveImage||!resolveImage(cellAsset(id,p.cell))||
      p.heading!==undefined&&(!resolveImage(cellAsset(id,pose(id,7,p.from).cell))||!resolveImage(cellAsset(id,pose(id,7,p.to).cell)))))return false;
    ctx.clearRect(0,0,448,224);ctx.imageSmoothingEnabled=false;
    const drivenFish=Number.isFinite(motion?.swimDrive)&&id!=='zarigani'&&id!=='tenagaebi';
    let raster;
    if(native[id]?.registeredTurn)raster=registeredRaster(ctx,image,id,p);
    else if(p.heading!==undefined)raster=turnRaster(ctx,image,id,p,resolveImage,motion?.resistanceBend||0,drivenFish);
    else raster=bodyRaster(ctx,image,id,p,resolveImage);
    const phase=(motion?.swimFrame!==undefined?motion.swimFrame/8*Math.PI*2:p.beat||0);
    paintSwimming(ctx,raster,id,p,phase,motion);
    return true;
  }
  return Object.freeze({species,aquarium,fightVariants,groups,turn,mouth,headOffset,pose,hookPose,sourceHead,scaleFor,draw,drawPortrait,assets,metrics});
});
