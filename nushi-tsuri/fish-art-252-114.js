(function(root,factory){
  const node=typeof module==='object'&&module.exports;
  const api=factory(node?require('./fish-additions-252-112.js'):root.ShuFishAdditions,node?require('./fish-motion-252-112.js'):root.ShuFishMotion,node?require('./fish-correspondence-252-103.js'):root.ShuFishCorrespondence);
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ShuFishArt=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(Additions,Motion,Correspondence){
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
    if(id==='ajiFight')id='aji';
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
    if(id==='ajiFight')id='aji';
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
    "tobiuo":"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",
    "tachiuo":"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",
    "biwakoounamazu":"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",
    "kanehira":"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",
    "hasu":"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",
    "biwamasu":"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",
    "minokasago":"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",
    "matsukasauo":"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",
    "akame":"MgoAAAAAAAAAAAAAAAAAAAAAEP8AAQAAAMD9/wT//f8C/w///wMB+wAFAAECAf4BAAD/AAD//gAA////AAD9/wT+9AQKAfX+CwX6/ggA+v8HAf4AAf8DAv8AAAP//gAA4PoHBP78AAQB/PoE///8+wgD/P0GAvAADgLy/xID9P0RBfb+DgQCAPsAAvoBBAEA/wABAP7/AAABAAUEAPsFAwP7Af8B+QEH//z/B//wChn6f+YJHvniBSQB3/whAuL/FwLy+QED/voCBQD+AQAAwAD/AAEA+gEG/wAAAQADAvsADAj/+gUEA/X8AzX82QMt/88DIf3YASD8D+EBFwHn/w8B/QABAAEB/wAA+AD/AAEA+wAFAPcBBv7+AAcBAgD//wYA/f39/y7/2v0t+s0DIv7fAhUB+QQD/foE+wD+BvwAAQECAAAA/gD9AAQA/gAD/f0CBgD7AAP//wIE+gANA+7/Ev8f8/8Q/QkB/PsQAPcABgH3AQAA/wAAAHoA/wABAAACAPgCFv/0AAUACAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8AQAAAA0D+v4HAPb9AAD8/wAA4AAB/v8BAf39Cf/9/Q8XAvH9HgLo/gIA5QAAAP0AAAD/AwH+/wb++gAH/foBCgL4BRED8v0QAvf8HgD2/xT73wADAf/jAAAA+QIA4AX/+wEJ//gEB/v0A/8Q//X/DQL5+wEDBfoDAgD/FvvyAAvz5AUA/uwGAAD9AgAA/AX9/AQMAfYFDgTz/w798gAKAv/19QUJ+B8CDf/yDQL1/QX+/AD8/wEB/wD5AQCABPb8CP8M9/cGDv3wBgT37P76/wn89QYH/Qf9+/4FBP34CwMA/AcGA//+/wDk8gAA/P4A8AP7/wIM+/cFDv74BA/98gJ/Ewf2AQMFAPsYB/oAJAzz+hEK6fIBAeHzAADs9AAA+An8/gEGAfcEAQL7/wsD+PwlB+z8BwgD3fcAAOb7AAD8/wAAfP8AAAACBAD+BwT7AAAA7fkAAPn9AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAT9/wAAAPkGAAAAHw0JAAARBQAAFvrz+wz76QwAAPkDAAD4AQIAAAoKAAAvHAAAMAIAACX57vgHHQHSBAEA3wIAAP0BAAD/BBEAACwyAAAuDgAAJA4A/yIM5O0a/9n6EvflBAAA7QsAAOAMFgAALycAACkdAAA/GR359ggF4+IAAPX3Bv//Ag3+5AUAAPcBAAD8CgsAABkK8OUcD+XXExDe2gcI1eb+AP//H/4ABQMd/uX8AADk/wAA5P8AAP8AAIAKBAAA/xME8gMaAPj0Bv7m9BH77f4E/ugMFwTxAS4D4f8AANL7AwAA1wMAAP8AAPACAAAABgD/Ax/u/g0Z9v0NPxv/7ggeBOf+FATf/QYC6P8AAOL7AAD6AAAA+AT8AAAP+AAAFPztChX68wUHAe4CAQAA/wAAAB4H/AAACP77AwX+/wECAPwBAAAAAAAAAAAAAAAAAAAAAAAAAACACQUAAAEBAPv+AAD4CAUAABoK9v0K/uj6AADyAwAA9AYAAIAEAQAAfyME/wAwA+ECEfnY+AAA0AYAANsUAAD6BwAAAAEAAPgBAQAAFQ8AAB4C7vkq9OT+FfLeDg8A/+MPAADTFAAA1j4AAP0QAAD/CwMAABwI9P0CAf3+C/j8/hTr/AMG9vYOAADWKwAAzTMBAAD9CgDwFwEAABz/+/8Z/ub9+wIGAT8AAPwBIfL3AyDY7wwcztgXDePrDgAA/gUAAP4kAwAAKfr3AB710wUaAOMDEw/iACjv9/wX8/r+Bwrw2gQKAvAEAAD9AgDABgAAABr8AAD/FwHyBCL/6wMXAeICFwrn/AIN5/ICDd7tAQP6AAAA/wAAAOABAAAAEgH5AAwG6/oHEwnq+QAA8fcAAPz7AAB4BAH+AAEB+f8EA/f9AAD5/AAAAAAAAAAAAAAAAAAAAAAAAAAAAA8BAAAABP/6AQX++gEAAP8AAADwAQAAABMA/QASAeoACP3zAwcDAP3/BgD7AAYA+f4AAP8EAwAAFwL//h0C8PsFAuH/CP/xAAgB9gEJAvYBCwLy/QMMAPr8AwD8/gDwAgEAAA4JAPwWB/fwCwL3+H/6//sO9foIE/38+QAOAO79Dwfz+A0I8/wI//b/AAD+BQAA//8BA/4D//z+A/37A/n4Cgvt9BYN9vL8AB8N/Pf+E/3oAQ8D8AIIAvH8AAD/AADgDfgAABnz/wIB/voG///8+gT99wQK+/YICvP7/wD0//ICFfftAhQG7PwQBPD6AwcE8fcAAP8AAPwD/gAAHOwAABfo/gIR7usNC/nhDhEA6AY/+v3+//8B8wMSAuwDCwft/AwH8/wCAff6AAD/Af8AAAb9AAAa+AAAJPf3BRT/2wcC+v0EBAAAAQsD+QIBAgL1/QCAB/0AAA8U+QAABAD7BP3+AgP/AQEAAAAAAAAAAAAAAAAAAAAAAAAAAABA/wEA/wAAAPz/A//+Av75A/4A//7+AAL//wAE//r/BQAB/wAAAADAAAD+/wIC/f3/BP38AvsEAf34AQf99QARAPECDf/2AAb/AAABAAD/AQAAAP4AAQD/AAT8/AQAAv/3AQYA9gII//MBEQLw/hEBP/QADAD0AAz/8P8K/P39BAL//QEFAAABAADg/wD//v0FAvv1CQ38/+oCHQHh/yEB4v0PBuf4HBDn9RoK6/oJAPD+CQD3/wgCB/3+BgT+AgAAAAEB/gD8AQD/Af8AAwDvAxcA5/8eA+L8JQPe+ycE/9n7KwfR+xoJ8vYBCfv7/gT6+wgD/AEE/f4CAf0BAQH/AIAAAP8C/wMABAUJAAYD/PwKB+b9IATe/DID0fwiA9n5DAL+/QEBH/oBBgD7BgX+/wYC+P4GAPcAAQH/AOABAAAABwH6AAsA8QD/APr9Bu38DQDzAAsB/gEDAfwDCAD7BAf6/QYE/QACAP8BAQMB/ADgBQD9AvoCDwHtAAcABf8AAAAAAQAAAAAAAAAAAAAA",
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
  // between successive originals (2: oblique, 3: front, 4: opposite oblique).
  const eelSurfaces = {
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
  // The tail in a head-on eel is folded behind its own head. Link the tip,
  // backbone, cheeks and eyes explicitly as that tail passes behind the body.
  // Coordinates are in each isolated original. A triangle carries both sets
  // of texture coordinates, so the two paintings share the same moving spine.
  function projectEelTurn(raster, a, b, p, bend, rig, id) {
    const t=p.mix, triangleList=eelSurfaces[id+'Triangles'][p.from];
    const pa=(p.from===3 && rig['3left']) || rig[p.from], pb=rig[p.to], x0=p.target[0]*448, y0=p.target[1]*224;
    const side=Math.cos(p.heading*Math.PI/6), width=lerp(a.width,b.width,t);
    const vertices=[];
    for(let i=0;i<pa.length;i+=2){
      const dx=lerp((pa[i]-a.head[0])*a.width,(pb[i]-b.head[0])*b.width,t);
      const dy=lerp((pa[i+1]-a.head[1])*a.height,(pb[i+1]-b.head[1])*b.height,t);
      const rear=clamp(-dx*side/Math.max(1,width*.72),0,1);
      vertices.push([x0+dx+bend*Math.min(16,width*.055)*rear*rear,y0+dy]);
    }
    const aw=a.image.width,ah=a.image.height,bw=b.image.width,bh=b.image.height;
    const buffers=turnBuffers();
    const box={left:446,right:2,top:222,bottom:2};
    const weight=clamp((t-.35)/.3,0,1),pigment=weight*weight*(3-2*weight);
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
    coverageField(buffers,box,t,0,false);
    for(let y=box.top;y<box.bottom;y++)for(let x=box.left;x<box.right;x++){
      const i=y*448+x;
      if(buffers.field[i]<0)continue;
      const ca=buffers.first[i],cb=buffers.second[i];
      if((ca>>>24)<81){raster.words[i]=cb;continue;}
      if((cb>>>24)<81){raster.words[i]=ca;continue;}
      raster.words[i]=(255<<24)|(Math.round(lerp(ca>>>16&255,cb>>>16&255,pigment))<<16)
        |(Math.round(lerp(ca>>>8&255,cb>>>8&255,pigment))<<8)|Math.round(lerp(ca&255,cb&255,pigment));
    }
  }
  function projectFightTurn(raster, a, b, p, bend, id) {
    const rig=eelSurfaces[id];
    if(rig && p.mix && (p.from===2||p.from===3)){
      projectEelTurn(raster,a,b,p,bend,rig,id);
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
          if((1-t)*va+t*vb>=0)raster.words[i]=av>=81?ca:cb;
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

  function turnRaster(ctx,image,id,p,resolveImage,resistanceBend=0,driven=false){
    const heading=Math.round(p.heading*16)/16;
    // A tail's changing resistance must not invalidate an otherwise identical
    // yaw raster. The two long silhouettes bend at their own spine stations.
    const liveBrace=driven && id!=='utsubo' && id!=='maanago';
    const bendAmount=liveBrace?0:Math.round(clamp(resistanceBend,-1.6,1.6)*8)/8;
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
    const key = rasterKey(image, id, (driven?'fight-turn:':'turn:') + heading + ':' + bendAmount);
    let raster = cachedRaster(key);
    if (!raster) {
      const mesh = frame => {
        const cell = pose(id, 7, frame);
        const atlas = native[id] ? resolveImage(cellAsset(id, cell.cell)) : image;
        return cellMesh(ctx, atlas, id, cell.cell, cell.flip);
      };
      raster = reserveRaster(ctx, key);
      if(driven)projectFightTurn(raster,mesh(q.from),mesh(q.to),q,bendAmount,id);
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
  // Measured upper-lip contact and direction of the existing mouth crease on
  // the 448 × 224 fight profile: lip X, lip Y, distance back, distance down.
  // Whiskers, bills and protruding pectorals make the silhouette tip unreliable.
  const fightJaws={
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
    aosame:[-7,6,-5,5,-4,4,0,3.5,0,3.5,0,3.5,4,3,5,5.5,7,6],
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
    namazu:[2,-15,2.5,-12,3,-9,1,-7,0,-9,-3,-7,1,1,3.5,-5,6,-11],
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
    tanago:[6,-14,16.5,-20.5,27,-27,-5,-20,0,-20,-36,-16,-28,-22,-16.5,-18.5,-5,-15],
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
    buri:[2,-7,2.5,-6.5,3,-6,0,-11,0,-12,-1,-8,0,-8,-1.5,-7,-3,-6],
    hiramasa:[0,-2,0,-3,0,-4,-10,-19,0,-27,7,-5,0,-6,-1,-5,-2,-4],
    kanpachi:[0,-3,0,-1.5,0,0,-2,-14,0,-16,7,-1,0,0,0,-1.5,0,-3],
    shimaaji:[1,-10,3.5,-10.5,6,-11,-5,-15,0,-14,4,-2,34,-11,17,-6.5,0,-2],
    ishigakidai:[0,-12,-1.5,-13.5,-3,-15,-6,-16,0,-19,5,-4,0,-11,1,-6.5,2,-2],
    akahata:[-4,-4,2,-7,8,-10,-9,-16,0,-19,18,-7,0,-10,2,-5.5,4,-1],
    donko:[-1,-2,-1,-2.5,-1,-3,-6,-12,0,-13,0,-8,0,-5,0,-5,0,-5],
    takabe:[-1,-10,4.5,-9.5,10,-9,1,-2,0,-5,1,-4,-10,-7,-5,-5,0,-3],
    kuromejina:[-1,-11,4.5,-9,10,-7,1,-3,0,-6,0,-3,-10,-7,-5.5,-8.5,-1,-10],
    houraihimeji:[2,-5,4.5,-4,7,-3,-1,-3,0,-6,0,-3,-10,-7,-5.5,-4.5,-1,-2],
    browntrout:[1,-3,5.5,-5,10,-7,0,-11,0,-10,0,-6,-10,-5,-5,-3.5,0,-2],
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
    const closed=bodyRaster(ctx,image,id,pose(id,8,0),resolveImage);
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
    aosame:[.32,29], yoshikirizame:[.34,29], shiira:[.29,-1],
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
    kawayoshinobori:[0.33,18], buri:[0.36,0], hiramasa:[0.36,0], kanpachi:[0.42,0],
    shimaaji:[0.32,4], ishigakidai:[0.36,4], akahata:[0.43,11], donko:[0.37,14],
    takabe:[0.35,3], kuromejina:[0.35,7], houraihimeji:[0.34,-1], browntrout:[0.30,16],
    laketrout:[0.25,7], kijihata:[0.39,12], umazurahagi:[0.35,4], akaza:[0.29,25],
    kokuchibasu:[0.33,10], juzukakehaze:[0.32,32], nishikigoi:[0.27,14], mejina:[0.34,9],
    aouo:[0.35,22], sougyo:[0.29,15], maanago:[0.21,16], gonzui:[0.31,20],
    itou:[0.32,19], shiokakure:[0.52,22], ishidai:[0.38,4],
  };
  function paintSwimming(ctx,raster,id,p,phase,motion){
    const liveBrace=Number.isFinite(motion?.swimDrive) && !['utsubo','maanago','tenagaebi','zarigani'].includes(id);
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
    const heading=p.heading===undefined?0:p.heading/6*Math.PI,head=p.target[0]*448;
    const facing=Math.cos(heading),side=Math.abs(facing),front=1-side;
    const leftSpan=Math.max(1,head-raster.left-.5),rightSpan=Math.max(1,raster.right+.5-head);
    // Both sides of a head-on silhouette are visible. Blend the projected
    // length continuously as the tail passes behind the head onto the other flank.
    const span=lerp(rightSpan,leftSpan,(1+facing)/2),profile=Motion.profile(id);
    const speciesStroke=Motion.pelagicStrokes?.[id];
    const tankLoad=!driven && motion?.landingBend===undefined && Number.isFinite(motion?.swimFrame)
      ? speciesStroke?.tankLoad || 0 : 0;
    const stroke=(driven || tankLoad>0) && speciesStroke;
    const landingBend=Number(motion?.landingBend)||0;
    // Ease out the larger projected stroke when the current slows. Reduced
    // motion supplies zero drive and keeps the existing gentle animation.
    const load=tankLoad || (stroke ? Math.min(1,drive*8)*Math.min(1,.42+.45*drive+.13*(effort-1)) : 0);
    // The stroke lies in the horizontal plane. Looking broadside, the
    // projected tail length changes as the caudal fin swings into depth.
    // Looking along the spine, the same beat is signed left/right travel.
    const crustacean=id==='tenagaebi'||id==='zarigani';
    const power=driven ? .65+drive*(2.25+.8*effort) : crustacean ? 1 : 1.9*effort;
    const depthAmplitude=Math.min(span*.16,profile.amplitude*power+(stroke ? span*stroke.shortening*load : 0));
    const lateralAmplitude=Math.min(span*.27,profile.amplitude*power*1.8+(stroke ? span*stroke.sweep*load : 0));
    const shoulder=stroke ? lerp(profile.shoulder,stroke.shoulder,tankLoad?1:Math.min(1,drive*8)) : profile.shoulder;
    const across=Math.sin(heading),lipY=p.target[1]*224;
    // On an oblique the leading edge is the face, not the tail. The paired
    // flanks become visible together only during the approach to head-on.
    const reveal=clamp(1-2.4*side,0,1);
    const leadingFlank=reveal*reveal*(3-2*reveal);
    const brace=keyframeBrace*Math.min(9,span*.045);
    const finAmplitude=front*profile.fin*(driven?1.6-.55*drive:1);
    const margin=Math.ceil(depthAmplitude*side+lateralAmplitude*across+Math.abs(brace)+finAmplitude);
    const finBeat=Math.sin(phase);
    const lipX=driven && raster.upperLip ? raster.upperLip.point[0]*448 : head;
    // The porcupinefish sculls with its fins even while hovering or just
    // landed. Keep the beak and the spiny forebody still around the fin blade.
    const scullBeats=id==='harisenbon'?2:speciesStroke?.scullBeats;
    const sculling=scullBeats && Number.isFinite(motion?.swimFrame);
    const pectoral=(driven || tankLoad>0 || sculling) && pectoralBlades[id];
    const beakfish=id==='ishidai';
    const finY=pectoral ? lipY+pectoral[1] : lipY;
    const finBand=sculling ? clamp(span*.16,13,32) : beakfish ? 11 : clamp(span*.055,5,15);
    const finWidth=sculling || beakfish ? .15 : .085;
    // The near fin fans while holding station and tucks in as the tail drives.
    // Near face-on, its foreshortened stroke gives way to the paired side fins.
    const finExcursion=pectoral ? (sculling ? Math.sin(phase*scullBeats)*(5+5*load) : finBeat*(2.8-.9*drive+load*3))*
      (beakfish ? side : side*side) : 0;
    const middle=Math.ceil(head-.5),minX=Math.max(0,raster.left-margin),maxX=Math.min(447,raster.right+margin);
    const guardLeft=Math.min(head,lipX),guardRight=Math.max(head,lipX);
    for(let direction=-1;direction<=1;direction+=2){
      const start=direction<0?middle-1:middle;
      const extent=direction<0?leftSpan:rightSpan,flank=-direction;
      const support=flank*facing>=0?1:leadingFlank;
      const headBand=lerp(12,Math.max(14,extent*.48),front),guardWidth=Math.max(7,extent*.14);
      const localDepth=Math.min(depthAmplitude,extent*.16),localSweep=Math.min(lateralAmplitude,extent*.22);
      let previousSource=start-direction;
      for(let x=start;direction<0?x>=minX:x<=maxX;x+=direction){
        const distance=Math.abs(head-x-.5),rear=clamp(distance/extent,0,1);
        const alongBody=clamp((rear-shoulder)/(1-shoulder),0,1);
        const weight=Math.pow(alongBody,profile.falloff);
        const wave=Math.sin(phase-rear*(stroke ? stroke.wave : profile.wave));
        // The authored silhouette has a slight resting curvature. Opposite
        // strokes therefore have different projected lengths on a flank while
        // both still shorten the body relative to a straight spine.
        const depth=((wave+.27)/1.27)**2;
        const wing=clamp((distance-Math.max(12,extent*.5))/Math.max(10,extent*.5),0,1);
        const lipDistance=Math.max(guardLeft-x-.5,x+.5-guardRight);
        const lipGuard=clamp((lipDistance-headBand)/guardWidth,0,1);
        const offset=support*lipGuard*(weight*(facing*localDepth*depth+across*localSweep*wave+brace)
          +flank*wing*finAmplitude*finBeat);
        // A short foreground flank must never fold across the snout. Walk
        // outwards from the registered head so all texture samples stay in
        // anatomical order even with a tight bend or a folded eel tail.
        previousSource+=direction*clamp(direction*(x-offset-previousSource),.5,1.65);
        const source=Math.round(previousSource);
        if(source<raster.left||source>raster.right)continue;
        const top=raster.top[source],bottom=raster.bottom[source];
        // A suspended catch can flop in the image plane. In water the original
        // body markings, dorsal edge and caudal lobes stay on their painted rows.
        const shift=Math.round(clamp(span*landingBend*alongBody*alongBody*(3-2*alongBody)*support,2-top,221-bottom));
        const bladeShift=pectoral ? support*Math.max(0,1-Math.abs(rear-pectoral[0])/finWidth)*finExcursion : 0;
        const bladeMargin=Math.abs(bladeShift)>.5 && !beakfish ? Math.ceil(Math.abs(bladeShift)) : 0;
        const first=Math.max(2-shift,top-bladeMargin),last=Math.min(221-shift,bottom+bladeMargin);
        for(let y=first;y<=last;y++){
          let sy=y;
          if(Math.abs(bladeShift)>.5){
            const v=(y-finY)/finBand;
            if(Math.abs(v)<1)sy=y-Math.round(bladeShift*(1-v*v)**2);
            if(beakfish)sy=clamp(sy,top,bottom);
            else if(sy<top||sy>bottom)continue;
          }
          output.words[(y+shift)*448+x]=raster.words[sy*448+source];
        }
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
    const paintedAji=id==='ajiFight';
    if(paintedAji)id='aji';
    const fighting=Number.isFinite(motion?.swimDrive);
    const poseData=pose(id,cells,frame,fighting);
    const p=id==="zarigani"&&motion?.tailCurl&&poseData.heading===undefined?{...poseData,cell:native[id]?.tailCurlCell??7}:poseData;
    // Wait for the requested original rather than cropping the wrong image.
    if(native[id]&&(!resolveImage||!resolveImage(cellAsset(id,p.cell))||
      p.heading!==undefined&&(!resolveImage(cellAsset(id,pose(id,7,p.from).cell))||!resolveImage(cellAsset(id,pose(id,7,p.to).cell)))))return false;
    ctx.clearRect(0,0,448,224);ctx.imageSmoothingEnabled=false;
    const drivenFish=Number.isFinite(motion?.swimDrive)&&id!=='zarigani'&&id!=='tenagaebi';
    let raster;
    if(paintedAji && p.heading!==undefined){
      const sheet=resolveImage?.(ajiTurnSheet);
      if(!sheet)return false;
      raster=registeredRaster(ctx,sheet,'ajiFight',p);
    }else if(native[id]?.registeredTurn)raster=registeredRaster(ctx,image,id,p);
    else if(p.heading!==undefined)raster=turnRaster(ctx,image,id,p,resolveImage,motion?.resistanceBend||0,
      drivenFish || !!coastalTurnFields[anatomyId(id)]);
    else if(fighting && p.jaw && !p.cell)raster=breathingRaster(ctx,image,id,p,resolveImage);
    else raster=bodyRaster(ctx,image,id,p,resolveImage);
    if(fighting && p.heading!==undefined && fightJaws[anatomyId(id)])registerTurnLip(id,p,raster);
    // A yaw-only atlas preview selects the authored projection at rest.
    // Live tank and fight draws supply their independent swimming clock.
    if(p.heading!==undefined && !fighting && !Number.isFinite(motion?.swimFrame) && motion?.landingBend===undefined){
      ctx.putImageData(raster.data,0,0);counters.paints++;
      return true;
    }
    const phase=(motion?.swimFrame!==undefined?motion.swimFrame/8*Math.PI*2:p.beat||0);
    paintSwimming(ctx,raster,id,p,phase,motion);
    return true;
  }
  return Object.freeze({species,aquarium,fightVariants,groups,turn,mouth,headOffset,pose,fightLip,hookPose,sourceHead,scaleFor,draw,drawPortrait,assets,metrics});
});
