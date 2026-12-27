// Live figures on the same pixel grid as the player. Only rendering data lives
// here. Native atlas frames, facing, positions, clocks and saves stay with the
// map and the tournament controllers.
(function(root,factory){
  const figures=factory();
  if(typeof module==='object'&&module.exports)module.exports=figures;
  else root.ShuFigures=figures;
})(globalThis,function(){
  'use strict';
  const {round,floor,ceil,max,min,sin}=Math;
  // The atlas columns are not equally spaced. Each interval includes the
  // cap, pack and forward boot of one pose. The last value centres the torso.
  // Horizontal units are those of the original PNG, even on the 956px walk.
  const actors={
    boy:{width:540,stand:[[39,201,118],[201,371,288],[371,530,452]],
      walk:[[35,192,113],[192,373,295],[373,530,451]]},
    girl:{width:500,stand:[[29,176,104],[176,313,253],[313,482,391]],
      walk:[[29,167,103.25],[167,326,236],[326,477,395]]},
  };
  // The hero's original walking sheets already contain alternating strides.
  // At rest only the top half breathes. Never shift the planted boots.
  function playerAtRest(canvas,track,seconds){
    const {avatar,column,image,left,top,sw,sh,dx}=track;
    const {width:w,height:h}=canvas,ctx=canvas.getContext('2d');
    const girl=avatar==='girl';
    const t=Number.isFinite(seconds)&&seconds>0?seconds:0;
    const lift=sin(t*1.91)>.57?1:0;
    const blink=t&&column!==2&&(t+.74)%4.45<.19;
    const key=lift+(blink?2:0);
    if(key===track.key)return false;
    track.key=key;
    const belt=round(h*(girl ? .61 : .59)),dw=sw*h/sh;
    ctx.clearRect(0,0,w,h);
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='high';
    // Each half uses exactly the original scale. The belt row is the overlap.
    ctx.drawImage(image,left,top,sw,sh,dx,0,dw,h);
    if(lift){
      ctx.clearRect(0,0,w,belt);
      ctx.drawImage(image,left,top,sw,sh*(belt+1)/h,dx,-1,dw,belt+1);
    }
    ctx.imageSmoothingEnabled=false;
    if(blink){
      const eyes=column===0?(girl?[[82,166],[124,166]]:[[100,151],[138,151]]):
        girl?[[274,160]]:[[259,145]];
      ctx.save();
      ctx.globalCompositeOperation='source-atop';
      for(const [x,y] of eyes){
        const u=floor(dx+(x-left)*h/sh),v=floor(y*h/sh)-lift;
        eyelids(ctx,u,v,2,2,'#ffc785');
      }
      ctx.restore();
    }
    return true;
  }
  function hero(canvas,image,avatar,column,walking=false,row=0){
    const cells=actors[avatar],crop=cells?.[walking?'walk':'stand'][column];
    if(!canvas||!crop||!image?.naturalWidth||!image.naturalHeight)return false;
    const unit=image.naturalWidth/cells.width,sh=image.naturalHeight/(walking?2:1);
    const [left,right,pivot]=crop,sw=(right-left)*unit;
    const dx=canvas.width/2+(left-pivot)*unit*canvas.height/sh;
    const track={avatar,column,image,left:left*unit,top:sh*row,sw,sh,dx,key:null};
    if(walking)tracks.delete(canvas);
    else tracks.set(canvas,track);
    return playerAtRest(canvas,track,0);
  }

  // Both character sheets place the chin, belt, knee and boot at about
  // 36.5%, 58%, 78% and 86.5% of the visible height. Keep these anchors
  // independent of the rod, the spacing around each sprite and the gait.
  const joints=[0,.365,.58,.78,.865,1];
  // Coordinates below use a frame 400 units tall with x=0 at its centre.
  // height is the standing height in the 96x128 field cell. The rod does
  // not count towards it. Crown, chin, belt, knee, ankle and sole describe
  // each source pose. The edge follows the underside of the hat and jaw.
  function pose(height,landmarks,neck,width,head,edge,rod=null){
    return {height,landmarks,neck,width,head,edge,rod};
  }
  const cast={
    sam:[
      pose(124,[1,126,220,302,349,399],-1,.96,.96,[-75,94,-42,108,-28,118,-17,113,4,123,21,128,62,128]),
      pose(124,[0,130,225,306,352,399],1,.99,.97,[-66,102,-45,110,-32,122,-20,120,-10,128,4,131,19,125,24,121,35,122,68,97]),
    ],
    liao:[
      pose(102,[33,127,225,299,341,396],55,1,.94,[7,94,25,106,30,120,48,126,59,126,72,121,90,114,119,115],[5,119,-16]),
      pose(104,[29,112,206,296,346,394],4,.96,.94,[-53,98,-27,103,-18,102,1,112,10,114,22,111,31,102,49,98],[1,115,-58]),
    ],
    asual:[
      pose(115,[37,109,201,302,350,397],54,1.02,.94,[0,101,15,108,21,108,26,98,34,108,44,109,65,99,79,85,90,79,103,75],[4,127,-6]),
      pose(118,[18,91,178,288,350,397],1,1.02,.94,[-48,83,-29,86,-22,82,-8,88,-2,92,10,87,22,80,34,71,51,62],[4,129,-53]),
    ],
    dancer:[
      pose(112,[25,103,214,299,351,397],49,1.02,.97,[6,81,19,88,24,99,33,106,52,102,73,93,101,86],[5,122,-10]),
      pose(113,[22,96,197,293,348,395],-16,1.03,.98,[-55,75,-32,91,-22,95,-12,98,-3,95,12,80,32,75],[1,128,-76]),
    ],
    gen:[
      pose(103,[54,175,247,302,340,389],46,.91,.97,[-15,115,-6,165,8,173,23,176,43,172,66,158,89,143,111,160,132,154],[6,139,-19]),
      pose(105,[51,170,236,300,337,393],-6,.90,.96,[-83,123,-64,136,-45,139,-36,141,-32,159,-14,169,8,171,25,164,34,143,45,140,75,140],[6,151,-73]),
    ],
    mina:[
      pose(105,[46,140,219,293,317,390],50,.95,.90,[-19,137,8,139,25,140,50,140,81,135,91,139,100,132,119,120,141,110],[7,150,-20]),
      pose(106,[47,148,227,304,339,393],2,.98,1,[-66,148,-44,155,-31,143,-19,139,-8,147,5,149,20,145,28,141,44,158,64,160],[8,169,-63]),
    ],
    take:[
      pose(112,[30,128,211,295,337,395],22,.93,.91,[-33,92,-21,100,-14,119,1,128,12,129,38,123,57,117,86,124,112,118],[16,131,-47]),
      pose(115,[18,129,221,306,345,393],-3,.89,.97,[-68,101,-43,107,-32,121,-14,130,3,132,21,128,35,120,45,115,78,120],[2,134,-72]),
    ],
    haru:[
      pose(83,[85,187,253,316,343,390],38,.91,.97,[-33,159,-15,166,-4,181,12,186,33,188,49,185,61,191,93,169],[12,177,-21]),
      pose(86,[47,165,254,308,348,392],-16,.96,.98,[-76,130,-60,149,-39,160,-28,165,-3,167,14,160,30,152,56,133],[7,177,-76]),
    ],
    // The legacy filename 'sam-front' contains the grandfather from the
    // family sheet. Keep him separate from both today's shopkeeper and Gen.
    grandpa:[
      {...pose(113,[16,142,244,293,317,370],13,1,1,[-43,107,-29,111,-22,123,-17,130,-12,133,-2,137,7,143,18,143,30,137,42,129,49,128,57,123,68,117,78,108],[14,196,-50]),collar:21},
    ],
  };
  const grandfather={id:'grandpa',asset:'assets/sam-front.png',frame:[0,0,190,390]};
  // Cap, headscarf and beret residents. Their shoulders travel between
  // strides; the face stays centred on its own neck throughout the cycle.
  const residents=[
    [ [-5,3,5,0], [2,126,228,302,335,396], .92,.97 ],
    [ [9,-3,-3,0], [2,128,220,296,351,398], .94,.97 ],
    [ [16,4,7,0], [3,130,231,299,333,396], .90,.96 ],
  ];
  function residentPose(index,frame){
    const [offsets,marks,width,head]=residents[index];
    const pivot=offsets[frame];
    const edge=frame===3?[-108,105,-50,117,-23,130,0,136,26,133,54,113,107,97]
      :index===0?[-112,102,-50,106,-21,107,-4,111,24,127,59,128,116,108]
      :index===1?[-111,133,-44,128,-24,121,-14,117,6,119,26,128,62,130,103,121]
      :[-89,108,-34,115,-26,108,12,129,44,132,76,124,91,100];
    return pose(115,[marks[0],marks[1]+(frame===3?5:0),...marks.slice(2)],pivot,width,head,
      edge.map((v,i)=>i%2?v:v+pivot));
  }
  const W=96,H=128,ground=126;
  function project(figure){
    const {height,landmarks:y,neck,width,head,edge,rod}=figure;
    const dest=joints.map(k=>ground-height*(1-k));
    const kx=height*width/(y[5]-y[0]);
    const ky=(dest[1]-dest[0])/(y[1]-y[0]);
    const headX=W/2+neck*kx,headWidth=ky*head;
    const point=(x,p,q,r,s)=>r+(x-p)*(s-r)/(q-p);
    function convert(v,a,b){
      let i=1;
      while(i<4&&v>a[i+1])i++;
      return point(v,a[i],a[i+1],b[i],b[i+1]);
    }
    const targetY=v=>convert(v,y,dest);
    const sourceY=v=>convert(v,dest,y);
    const hand=rod?targetY(rod[1]):0;
    const tip=rod?max(3,dest[0]-(y[0]-rod[0])*height/(y[5]-y[0])):0;
    function under(x){
      if(x<edge[0]||x>edge[edge.length-2])return -1;
      for(let i=2;i<edge.length;i+=2)
        if(x<=edge[i])return point(x,edge[i-2],edge[i],edge[i-1],edge[i+1]);
      return -1;
    }
    return {kx,ky,headX,headWidth,sourceY,targetY,tip,hand,under,dest};
  }
  // The mask splits the atlas at the collar and the top of the grip.
  // Sample each surface separately, including colour from partly covered
  // pixels. A single coverage test keeps the edges crisp, without a stroke.
  const cache=new WeakMap();
  function surface(canvas,w,h){
    const c=canvas.ownerDocument?.createElement('canvas')||new canvas.constructor(w,h);
    c.width=w;c.height=h;
    return c;
  }
  function prepare(canvas,atlas,frame,figure){
    const [ox,oy,sw,sh]=frame,unit=sh/400;
    const crop=surface(canvas,sw,sh).getContext('2d');
    crop.drawImage(atlas,ox,oy,sw,sh,0,0,sw,sh);
    const rgba=crop.getImageData(0,0,sw,sh).data;
    const {landmarks:y,neck,rod,collar=31}=figure;
    const p=project(figure),{kx,ky,headX,headWidth,hand,tip,sourceY,dest,under}=p;
    const cuts=Array.from({length:sw},(_,x)=>under((x+.5-sw/2)/unit)*unit);
    function part(name,start,end){
      const dst=surface(canvas,W,H),ctx=dst.getContext('2d');
      const image=ctx.createImageData(W,H);
      const head=name==='head',pole=name==='rod',sx=head?headWidth:kx;
      const x0=head?headX:W/2,u0=head?neck:0;
      const reach=rod&&rod[2]<-50?min(6,max(0,6+rod[2]*.027)):0;
      // All nine samples in a cell share three source rows. Compute the
      // joint mapping once per row and skip the transparent side margins.
      const rows=new Int32Array(3),offset=new Float64Array(3);
      const left=max(0,floor(x0+(-sw/2/unit-u0)*sx-reach));
      const right=min(W,ceil(x0+(sw/2/unit-u0)*sx));
      const last=min(H,ceil(end));
      const threshold=(pole ? .31 : .4)*12*255;
      for(let j=max(0,floor(start));j<last;j++){
        for(let dy=0;dy<3;dy++){
          const v=j+.5+(dy-1)*.33;
          const py=head?y[0]+(v-dest[0])/ky:pole?rod[1]+(v-hand)*(rod[0]-rod[1])/(tip-hand):sourceY(v);
          const cy=floor(py*unit);
          rows[dy]=cy>=sh||pole&&py>=rod[1]?-1:cy;
          offset[dy]=pole?reach*min(1,(hand-v)/(hand-tip)*1.55):0;
        }
        for(let i=left;i<right;i++){
          let r=0,g=0,b=0,a=0;
          for(let dy=0;dy<3;dy++){
            const cy=rows[dy];
            if(cy<0)continue;
            for(let dx=-1;dx<=1;dx++){
              const px=u0+(i+.5+dx*.33-x0+offset[dy])/sx;
              const cx=floor(sw/2+px*unit);
              if(cx<0||cx>=sw)continue;
              const ix=4*(cy*sw+cx);
              if(!rgba[ix+3])continue;
              if(pole){
                if(px>rod[2])continue;
              }else{
                if(rod&&px<=rod[2]&&j+.5+(dy-1)*.33<hand)continue;
                const overlap=!head&&Math.abs(px-neck)<collar?10*unit:0;
                if((cy+.5+overlap<cuts[cx])!==head)continue;
              }
              const weight=rgba[ix+3]*(dx===0&&dy===1?4:1);
              r+=rgba[ix]*weight;g+=rgba[ix+1]*weight;b+=rgba[ix+2]*weight;a+=weight;
            }
          }
          if(a<threshold)continue;
          const out=(j*W+i)*4;
          image.data[out]=r/a;image.data[out+1]=g/a;image.data[out+2]=b/a;image.data[out+3]=255;
        }
      }
      ctx.putImageData(image,0,0);
      return dst;
    }
    return {body:part('body',dest[0]-1,H),head:part('head',dest[0]-1,dest[2]+4),
      rod:rod&&part('rod',tip-1,hand+1),figure,p};
  }
  function rig(canvas,atlas,frame,id,poseIndex){
    let frames=cache.get(atlas);
    if(!frames){frames=new Map();cache.set(atlas,frames);}
    const key=id+':'+poseIndex;
    if(!frames.has(key)){
      const figure=typeof id==='number'
        ?residents[id]?.[0][poseIndex]!=null&&residentPose(id,poseIndex)
        :cast[id]?.[poseIndex];
      if(!figure)return null;
      frames.set(key,prepare(canvas,atlas,frame,figure));
    }
    return frames.get(key);
  }
  // Source eye centres, radius and skin colour. At the awards ceremony the
  // four neighbours already have smiling, closed eyes. Keep the smile.
  const lids={
    liao:[[ [[35,91],[54,97]],1,2,'#deb487' ],[ [[-6,84],[14,81]],1,2,'#e7b784' ]],
    asual:[[ [[32,79],[53,81]],2,2,'#f5c499' ],[ [[-13,63],[7,63]],2,2,'#f5c093' ]],
    dancer:[[ [[28,75],[49,80]],1,2,'#a4623d' ],[ [[-22,66],[-1,69]],1,2,'#ad7046' ]],
    gen:[[ [[11,108],[40,119]],2,3,'#e9a270' ]],
    mina:[[ [[10,96],[41,109]],3,4,'#ffca98' ]],
    take:[[ [[-8,76],[19,87]],2,3,'#edac73' ]],
    haru:[[ [[1,139],[30,152]],3,3,'#ffc288' ]],
    0:[[ [[28,76]],2,2,'#edac70' ],null,null,[ [[-20,78],[20,78]],2,2,'#f2b87c' ]],
    1:[[ [[48,77]],2,3,'#f5bc8d' ],null,null,[ [[-20,80],[20,80]],2,3,'#ffca96' ]],
  };
  function eyelids(ctx,x,y,r,h,skin){
    ctx.fillStyle=skin;
    ctx.fillRect(x-r,y-h,2*r+1,2*h+1);
    ctx.fillStyle='#452921';
    ctx.fillRect(x-r,y,1,1);ctx.fillRect(x+r,y,1,1);
    ctx.fillRect(x-r+1,y+1,2*r-1,1);
  }
  const tracks=new WeakMap();
  function paint(canvas,track,lift,nod,bend,blink){
    const {layers,id,poseIndex,flip}=track;
    const {body,head,rod,figure,p}=layers;
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.scale(canvas.width/W,canvas.height/H);
    if(typeof id==='number'){
      // A short stepped shadow sits directly under both boots.
      ctx.fillStyle='#18332655';ctx.fillRect(31,126,34,1);ctx.fillRect(36,127,24,1);
    }
    if(flip){ctx.translate(W,0);ctx.scale(-1,1);}
    // Bend from the grip out to the tip. Keep the reel and both hands
    // together. Only the part above the belt rises with the shoulders.
    if(rod){
      const n=Math.abs(bend)+1;
      for(let i=0;i<n;i++){
        const y0=floor(p.hand*i/n),y1=i+1===n?ceil(p.hand)+1:floor(p.hand*(i+1)/n);
        ctx.drawImage(rod,0,y0,W,y1-y0,bend-Math.sign(bend)*i,y0-lift,W,y1-y0);
      }
    }
    const belt=round(p.dest[2]);
    if(lift){
      ctx.drawImage(body,0,belt,W,H-belt,0,belt,W,H-belt);
      ctx.drawImage(body,0,0,W,belt+1,0,-1,W,belt+1);
    }else ctx.drawImage(body,0,0);
    const dy=nod-lift;
    ctx.drawImage(head,0,dy);
    if(blink){
      ctx.globalCompositeOperation='source-atop';
      const [points,r,h,skin]=lids[id][poseIndex];
      for(const [u,v] of points){
        const x=floor(p.headX+(u-figure.neck)*p.headWidth);
        const y=floor(p.dest[0]+(v-figure.landmarks[0])*p.ky)+dy;
        eyelids(ctx,x,y,r,h,skin);
      }
    }
    ctx.restore();
  }
  function advance(canvas,seconds){
    const track=tracks.get(canvas);
    if(!track)return false;
    if(track.avatar)return playerAtRest(canvas,track,seconds);
    const {id,poseIndex,delay}=track;
    // The walking cells already contain their own shoulder and bag motion.
    const walking=typeof id==='number'&&(poseIndex===1||poseIndex===2);
    const t=Number.isFinite(seconds)&&seconds>0&&!walking?seconds+delay:0;
    const lift=t&&sin(t*(1.64+delay*.09))>.42?1:0;
    const nod=t&&t%(5.2+delay*.3)<.49?1:0;
    const blink=!!(t&&lids[id]?.[poseIndex]&&t%(3.86+delay*.37)<.19);
    const bend=track.layers.rod?round((poseIndex ? .76 : 1.6)*sin(t*1.55)*sin(t*2.25)):0;
    const key=lift+nod*2+(blink?4:0)+bend*8;
    if(track.key===key)return false;
    track.key=key;
    paint(canvas,track,lift,nod,bend,blink);
    return true;
  }
  function draw(canvas,atlas,frame,id,poseIndex,flip=false,seconds=null){
    if(!frame||!canvas||!atlas?.naturalWidth||!atlas.complete)return false;
    const layers=rig(canvas,atlas,frame,id,poseIndex);
    if(!layers)return false;
    const order=typeof id==='number'?id+Object.keys(cast).length:Object.keys(cast).indexOf(id);
    const delay=.19+order*.41;
    tracks.set(canvas,{layers,id,poseIndex,flip,delay,key:null});
    advance(canvas,seconds);
    return true;
  }
  // The counter has its own large SVG viewport. Reuse the same head and
  // shoulder anchors at that resolution, below the existing counter mask.
  // Clipping the source first prevents the adjacent profile from showing up.
  function shop(view,frame){
    if(!view||view.dataset.fitted)return;
    const [x,y,w,h]=frame,unit=h/400;
    const {landmarks,edge,neck,width,head}=cast.sam[1];
    const X=u=>x+w/2+unit*u,Y=v=>y+unit*v;
    const pivot=X(neck),chin=Y(landmarks[1]),target=y+h*joints[1];
    const tall=h*joints[1]/(chin-y),wide=tall*head;
    const torso=h*(joints[2]-joints[1])/(Y(landmarks[2])-chin);
    const cut=[];
    for(let i=0;i<edge.length;i+=2)cut.push([X(edge[i]),Y(edge[i+1])]);
    const [l,r]=[x,x+w];
    const seam=[[l,cut[0][1]],...cut,[r,cut[cut.length-1][1]]];
    const headPath=[[l,y],...seam,[r,y]];
    const coatPath=[[l,y+h],...seam.map(([a,b])=>[a,b-5*unit]),[r,y+h]];
    view.querySelector('#samHeadEdge polygon').setAttribute('points',headPath.join(' '));
    view.querySelector('#samJacketEdge polygon').setAttribute('points',coatPath.join(' '));
    const align=(a,b)=>'translate('+pivot+' '+target+') scale('+a+' '+b+') translate('+(-pivot)+' '+(-chin)+')';
    view.querySelector('.sam-jacket use').setAttribute('transform',align(width,torso));
    view.querySelector('.sam-head use').setAttribute('transform',align(wide,tall));
    view.dataset.fitted='true';
  }
  return {draw,hero,advance,shop,rig,grandfather};
});
