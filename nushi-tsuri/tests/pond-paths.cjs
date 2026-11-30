const M=require('./fixtures/current-game-scripts.cjs').load('mountain-region');
const samples=[[820,790],[810,820],[815,845],[1520,470]];
const stops=[['west-entrance',117,118],['south-shore',120,106],['west-bend',25,62],['west-shore',41,51],['north-path',120,20],['north-shore',93,30],['east-bend',218,67],['east-shore',202,79],['house',227,75],['ridge',212,10]];
function route(start,target,region='mountainPond',tolerance=1.1){
 const remaining=(x,y)=>Math.ceil(Math.max(0,Math.abs(x-target[0])+Math.abs(y-target[1])-2*tolerance)/4);
 const nodes=[{x:start.x,y:start.y,parent:-1,cost:0}];
 const best=new Map([[start.x+','+start.y,0]]);
 // The four-unit tap yields an integer lower bound on taps remaining. Buckets
 // avoid re-sorting thousands of quarter-step positions around each road edge.
 const frontier=[];
 let score=remaining(start.x,start.y);
 frontier[score]=[0];
 while(score<frontier.length){
  if(!frontier[score]?.length){score++;continue;}
  const index=frontier[score].pop(),p=nodes[index];
  if(best.get(p.x+','+p.y)!==p.cost)continue;
  if(Math.hypot(p.x-target[0],p.y-target[1])<=tolerance){
   const result=[];
   for(let i=index;nodes[i].parent>=0;i=nodes[i].parent)result.push(nodes[i].direction);
   return result.reverse();
  }
  for(const direction of ['up','right','down','left']){
   // These controls leave the region. Use A at the destination when the
   // calling test explicitly verifies an exit.
   if(direction==='up' && p.y<=6 && M.exitAt(p.x,p.y,region)) continue;
   if(direction==='down' && p.y>=129 && M.atReturnGate(p.x,p.y,region)) continue;
   const n=M.moveTarget(p.x,p.y,direction,4,region),key=n.x+','+n.y,cost=p.cost+1;
   if((best.get(key)??Infinity)<=cost)continue;
   best.set(key,cost);
   nodes.push({...n,cost,parent:index,direction});
   const priority=cost+remaining(n.x,n.y);
   (frontier[priority]??=[]).push(nodes.length-1);
  }
 }
 throw Error(`No route in ${region} from ${start.x},${start.y} to ${target}`);
}
module.exports={samples,stops,route};
