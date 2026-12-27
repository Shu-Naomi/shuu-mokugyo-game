// The journal uses a fixed pixel grid. Only actors, ripples and light are
// updated after the backdrop has been drawn. No simulation time or game RNG.
(function(root){
  'use strict';
  const playing=new WeakMap();
  const stop=canvas=>playing.get(canvas)?.();
  function paint(canvas,scene,state={},seconds=null){
    stop(canvas);
    const show=compose(canvas,scene,state);
    if(!show)return false;
    show(seconds);
    return true;
  }
  function play(canvas,scene,state={}){
    stop(canvas);
    const show=compose(canvas,scene,state);
    if(!show)return false;
    const media=root.matchMedia?.('(prefers-reduced-motion: reduce)');
    const doc=canvas.ownerDocument;
    if(!doc||!root.requestAnimationFrame){show(null);return true;}
    let handle=0,elapsed=0,last,drawn=-100;
    function tick(now){
      if(!canvas.isConnected)return cancel();
      // Pause on a hidden tab. The page and its bookmark never advance here.
      elapsed+=last==null?0:Math.min(180,Math.max(0,now-last));
      last=now;
      if(elapsed-drawn>=78){
        drawn=elapsed;
        show(elapsed/1000);
      }
      handle=root.requestAnimationFrame(tick);
    }
    function sync(){
      root.cancelAnimationFrame(handle);
      last=null;
      if(media?.matches){show(null);return;}
      if(!doc.hidden)handle=root.requestAnimationFrame(tick);
    }
    function cancel(){
      root.cancelAnimationFrame(handle);
      media?.removeEventListener?.('change',sync);
      doc.removeEventListener('visibilitychange',sync);
      playing.delete(canvas);
    }
    playing.set(canvas,cancel);
    media?.addEventListener?.('change',sync);
    doc.addEventListener('visibilitychange',sync);
    if(!media?.matches){show(0);drawn=0;}
    sync();
    return true;
  }
  // A transparent seated pose for the catch result, driven by the existing
  // catch clock. Keep a separate surface from any open journal page.
  const seated=new WeakMap();
  function companion(canvas,id,seconds=null){
    if(!canvas||!Object.hasOwn(companions,id))return false;
    let current=seated.get(canvas);
    if(!current||current.id!==id||canvas.width!==100||canvas.height!==100){
      const show=compose(canvas,'companion',{dog:id});
      if(!show)return false;
      seated.set(canvas,current={id,show});
    }
    const frame=Number.isFinite(seconds)?Math.floor(Math.max(0,seconds)*12):null;
    if(frame!==current.frame){
      current.show(frame===null?null:frame/12);
      current.frame=frame;
    }
    return true;
  }
  function compose(canvas,scene,state){
    if(!['nap','star','home','pier','dive','pillow','rise','ledger','companion'].includes(scene))return false;
    const c=canvas?.getContext?.('2d');
    if(!c||!c.createImageData)return false;
    const solo=scene==='companion',W=solo?100:320,H=solo?100:180;
    const night=scene==='star',old=scene==='nap',dawn=scene==='pier'||scene==='pillow';
    canvas.width=W;canvas.height=H;
    const image=c.createImageData(W,H),pixels=image.data;
    const {sin,round,sqrt,floor,max,min,abs}=Math;
    let seed=31415;
    const rnd=n=>floor(n*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
    const layers=[];
    let seconds=0,moving=false;
    function gleam(x,y,span,tint,rhythm){
      for(let i=0;i<18;i++){
        const cycle=seconds*rhythm+i*1.75;
        const n=round(1.9+sin(cycle*1.3)*1.7);
        if(n>0)box(tint,x+(i*13)%span+sin(cycle)*2,y+i*7%11,n,1);
      }
    }
    let dx=0,dy=0;
    // Each actor moves in whole pixels about its contact point. The dock,
    // the photograph border and objects behind an actor stay in place.
    function place(x,y,draw){
      dx+=x;dy+=y;
      draw();
      dx-=x;dy-=y;
    }
    function dot(color,x,y){
      x=round(x)+dx;y=round(y)+dy;
      if(x<0||x>=W||y<0||y>=H)return;
      const i=4*(x+y*W);
      pixels[i]=color>>16;pixels[i+1]=color>>8&255;pixels[i+2]=color&255;pixels[i+3]=255;
    }
    function mix(a,b,f){
      f=max(0,min(f,1));
      return round((a>>16)*(1-f)+(b>>16)*f)<<16|
        round((a>>8&255)*(1-f)+(b>>8&255)*f)<<8|round((a&255)*(1-f)+(b&255)*f);
    }
    function box(color,x,y,w,h){
      for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(color,x+i,y+j);
    }
    function oval(color,x,y,r,h=r){
      for(let j=-h;j<=h;j++){
        const u=round(r*sqrt(1-(j/h)**2));
        box(color,x-u,y+j,2*u+1,1);
      }
    }
    function line(color,x,y,...points){
      for(let i=0;i<points.length;i+=2){
        const a=points[i],b=points[i+1],d=max(1,abs(a-x),abs(b-y));
        for(let k=0;k<=d;k++)dot(color,x+(a-x)*k/d,y+(b-y)*k/d);
        x=a;y=b;
      }
    }
    function poly(color,...p){
      const ys=p.filter((_,i)=>i%2);
      for(let y=min(...ys);y<=max(...ys);y++){
        const xs=[];
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
          if((p[i+1]>y)!==(p[j+1]>y))xs.push(round(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1])));
        }
        xs.sort((a,b)=>a-b);
        for(let i=0;i<xs.length;i+=2)box(color,xs[i],y,xs[i+1]-xs[i]+1,1);
      }
      line(color,...p,p[0],p[1]);
    }
    function twinkle(x,y,r,color=0xfff9c7){
      line(color,x-r,y,x+r,y);line(color,x,y-r-1,x,y+r+1);
      if(r>1)box(color,x-1,y-1,3,3);
      dot(0xffffff,x,y);
    }
    const shore=night?114:79,sun=old?213:229;
    const sky=night?[0x090f34,0x364d9e,0x70caff]:old?[0xba8359,0xffdc96,0xfff5c1]:dawn?[0x598db1,0xffdbab,0xffdf96]:[0x53b7db,0xa7eeef,0xfff5b5];
    const water=night?[0x3876ad,0x172866,0x0e1339]:old?[0xedbb79,0x966343,0x5e3933]:dawn?[0x99c3b9,0x428c98,0x113958]:[0x8cd9ca,0x378eb0,0x125c78];
    function lake(){
      for(let y=0;y<shore;y++){
        const t=y/shore;
        for(let x=0;x<W;x++){
          const ray=night?abs(x+1.54*y-228+sin(x*.12)*4+sin(y*.1)*6+rnd(16)):abs(x-sun);
          const grad=mix(sky[0],sky[1],(floor(t*19)/19)**1.45);
          dot(mix(grad,sky[2],night?(1-ray/55)*(.13+rnd(75)/100):max(0,1-ray/115)*.81),x,y);
        }
      }
      if(night){
        for(let i=0;i<1850;i++){
          const y=rnd(103),x=225-1.54*y+rnd(59)-rnd(59);
          dot([0x557dda,0x6290e5,0xd7c9ff,0x8ccaff,0x786bb6][rnd(5)],x,y);
        }
        for(let i=0;i<660;i++)dot([0x998acb,0xeaffff,0x85aeff][rnd(3)],rnd(W),rnd(108));
        for(let i=0;i<16;i++)twinkle(rnd(W),rnd(86),rnd(2)+1);
        for(const [x,y,d] of [[41,50,71],[68,54,34],[257,33,42],[160,20,38]]){
          for(let i=0;i<d;i++)dot(mix(0xfffee3,0x213776,i/d),x+i,y-i*.54);
          twinkle(x,y,d>50?2:1);
        }
      }else{
        oval(0xfffbd8,sun,45,17);
        for(let i=0;i<15;i++){
          const x=rnd(W),y=19+rnd(34);
          for(let j=0;j<12;j++)oval(old?0xffe8ac:dawn?0xffecd0:0xfffae5,x+rnd(56),y-rnd(3),5+rnd(12),1+rnd(4));
          box(old?0xeec189:dawn?0xffce9d:0xbde6e7,x,y+2,55,2);
        }
        for(let i=0;i<4;i++){
          const x=sun+12+i*10,y=19+abs(i-1)*4+rnd(5);
          line(old?0x88523e:0x40718a,x-3,y,x,y+2,x+3,y);
        }
      }
      const hills=night?[0x474e9a,0x253573,0x131b48]:old?[0xd59b66,0xba784e,0x73503d]:dawn?[0xbba69b,0x798e9b,0x426774]:[0x86bed0,0x539fa5,0x337677];
      for(let layer=0;layer<3;layer++){
        let ridge=0;
        for(let x=0;x<W;x++){
          ridge=max(-3,min(3,ridge+rnd(3)-1));
          const side=abs(sun-x)/120;
          const y=min(shore-1,round(shore-(1+side)*((night?22:15)-layer*5+sin(x*.032+layer*2)*5+sin(x*.107)*2)+ridge));
          box(hills[layer],x,y,1,shore-y);
          if(layer===2&&rnd(5)===0){
            const h=2+rnd(7);
            for(let j=0;j<h;j++)box(hills[layer],x-floor(j/4),y-h+j,1+2*floor(j/4),1);
          }
        }
      }
      for(let y=shore;y<H;y++){
        const t=(y-shore)/(H-shore),base=mix(water[0],water[1],t*1.7);
        for(let x=0;x<W;x++){
          const glow=max(0,1-abs(x-sun+rnd(10)-5)/(22+52*t));
          dot(mix(mix(base,water[2],t*t),sky[2],glow*.62),x,y);
        }
        for(let i=0;i<17;i++){
          const x=rnd(W),glint=abs(x-sun)<20+t*32;
          box(glint?(night?0xa0eaff:0xfffbd4):mix(base,rnd(2)?sky[1]:hills[2],.25+rnd(42)*.01),x,y,2+rnd(11),1);
        }
      }
      for(let i=0;i<12;i++)twinkle(sun+rnd(49)-24,shore+6+rnd(43),rnd(2)+1);
    }
    function leaves(x,y,r,palette){
      oval(palette[0],x,y,r,round(r*.55));
      for(let i=0;i<r*8;i++){
        const dx=rnd(r*2)-r,dy=rnd(r)-r*.55;
        if(dx*dx+dy*dy*3<r*r)box(palette[rnd(2)+(dy<-r*.15?1:0)],x+dx,y+dy,2+rnd(5),1+rnd(3));
      }
    }
    const ink=0x422737,cream=0xffe6ab;
    function summer(){
      const bark=0x563332,light=0xffdc90;
      poly(bark,0,0,16,0,29,87,55,149,0,160);
      poly(0x794033,0,86,22,43,72,9,88,10,37,40,9,137,0,147);
      line(0xc8783a,32,46,75,16,145,8);
      for(let i=0;i<22;i++)leaves(i*8-8,rnd(20)-5-i*.42,16+rnd(15),[0x744132,0xb96635,0xeaa03e]);
      for(let i=0;i<8;i++)leaves(rnd(48),113+rnd(20),18,[bark,0x96552e,0xc38337]);
      // The boards run across the frame; paired rod grips rest at the right.
      poly(bark,0,133,219,119,319,165,319,179,0,179);
      for(let i=0;i<5;i++){
        const x=217+i*23,y=120+i*10;
        poly(i%2?0xb06d40:0xa66038,0,y+13,x,y,x+17,y+8,0,y+21);
        line(light,0,y+13,x,y,x+17,y+8);
        for(let j=0;j<40;j++)box(rnd(2)?0xd8904b:0x8f4f33,rnd(x),y+3+rnd(8),rnd(16),1);
      }
      for(let i=0;i<2;i++){
        const x=181+12*i,y=148+10*i;
        line(ink,x,y,304,y-51);
        line(light,x+2,y,304,y-50);
        line(ink,x,y+1,x+38,y-14);line(ink,x,y+2,x+38,y-13);
        oval(ink,x+28,y-7,5,5);oval(0xdfae6b,x+28,y-7,3,3);
      }
      oval(0x693730,122,159,88,10);
      // Grandfather wears his olive fish cap and pocket vest in this photo.
      // Keep some of their local colour under the warm tint of the print.
      const olive=0x585439,shadow=0x40352e,moss=0x797043,leaf=0xa39756,peak=0xcab576;
      const canvasTan=0xd19a52,leather=0x70422e,flax=0xf4c477,brass=0xfbe5a1;
      // Knees, hip and the shirt underneath the old vest.
      poly(ink,85,156,146,101,156,99,162,108,178,139,160,157);
      poly(olive,90,153,147,104,155,103,159,111,172,139,149,151);
      poly(0x795133,145,111,153,103,163,119,161,137);
      poly(ink,57,153,62,108,71,89,102,79,120,84,136,118,153,145,137,157,77,159);
      poly(olive,60,151,63,131,122,120,144,144,134,153,80,156);
      line(moss,62,148,78,149,91,153,109,152);
      poly(0x36343d,60,141,64,109,74,91,101,84,119,87,132,119,144,143,88,148);
      poly(ink,73,93,82,82,98,80,114,86,122,103,112,128,99,143,59,147,62,112);
      poly(0xaa6434,75,94,80,88,98,83,112,87,118,104,107,127,96,141,61,144,65,109);
      poly(canvasTan,76,94,86,88,102,89,113,100,102,124,88,138,64,140,68,107);
      line(0xfed98b,63,133,67,107,74,96,82,90,92,90,108,99);
      poly(leather,83,89,94,89,112,94,110,99,94,92,82,95);
      poly(shadow,91,83,110,81,116,90,119,101,108,96,98,90);
      // Faded check weave and the pocket with the two float stems.
      for(let i=0;i<5;i++){
        line(0xb87b41,70+i*5,103,67+i*5,126);
        line(0xe5ae65,70,105+i*5,93,105+i*5);
      }
      poly(leather,65,111,83,112,81,133,76,137,63,135);
      poly(0xb67b3d,66,113,81,114,79,132,76,135,65,134);
      line(flax,66,130,67,117,81,116);line(0x8e5538,65,120,80,121);
      line(ink,72,105,71,117);line(ink,76,103,76,118);
      box(0xea5324,71,108,2,4);box(cream,71,112,2,4);box(0xd43f20,75,107,2,3);box(cream,75,110,2,4);
      poly(leather,65,115,83,116,82,120,75,123,65,121);
      poly(flax,66,116,81,117,81,119,75,121,66,120);box(shadow,73,119,2,2);
      line(ink,95,95,92,111,89,132);line(0x87452d,96,96,93,112);
      layers.push(()=>{
        const nod=moving?max(0,sin(seconds*1.15-1.4)):0;
        place(round(nod),round(nod*2),()=>{
          // Silver tufts, sun-browned cheek and a short beard.
          const silver=0xf5dfbf,grey=0xba8b65;
          oval(ink,100,68,26,27);oval(0x9e542a,102,71,22,22);
          poly(ink,104,55,121,51,125,67,132,73,132,76,128,77,129,84,121,93,112,93,101,80);
          poly(0xe58d49,103,56,119,53,123,67,130,73,130,75,125,76,127,83,120,91,109,87,102,79);
          line(0xffcf7c,123,68,130,73,129,74,126,74);
          poly(ink,80,57,65,60,76,65,69,69,79,71,74,77,81,77,79,83,89,82,93,87,101,83,103,68,110,66,109,56);
          poly(grey,82,57,72,61,79,65,73,68,83,69,78,75,84,74,83,80,91,79,95,84,99,80,101,65,106,62);
          poly(silver,75,61,89,56,105,58,105,63,100,61,100,66,94,62,91,68,89,63,82,65,85,62);
          line(cream,80,70,88,65,86,70,91,67);line(0xe5bb8a,83,76,89,72,88,76,94,72);
          poly(ink,103,67,109,65,112,78,119,76,124,75,130,77,131,81,128,83,127,89,121,96,115,96,111,99,106,95,102,96,98,90,101,80);
          poly(grey,103,74,109,70,111,80,121,79,126,81,125,88,120,94,115,93,111,97,108,93,103,94,100,88);
          poly(silver,106,67,109,66,111,80,117,86,126,82,124,89,118,93,117,90,112,95,112,91,107,93,103,86);
          poly(0x7c3c22,112,82,123,79,128,81,123,85,117,86);
          line(0xffc471,115,82,118,84,123,84,125,83);
          poly(cream,112,82,115,78,122,76,127,76,130,79,130,81,125,79,124,81,120,80,116,82);
          line(brass,105,83,108,88,107,85,112,89);line(cream,118,88,121,89,123,86);
          // Sunglasses sit below the brim, with the lake reflected on the top rim.
          const glass=0x211e25;
          line(glass,94,61,123,61);line(glass,96,62,120,64);
          poly(glass,109,60,125,60,125,64,123,71,120,73,114,73,110,70);
          poly(0x393443,110,62,123,62,122,66,114,69,111,67);
          line(0x806969,112,63,121,63,118,64,112,65);line(cream,120,62,122,62);
          line(ink,111,59,116,58,124,58);
          oval(ink,99,70,6,8);oval(0xe79250,100,70,5,7);
          line(leather,100,74,97,72,98,68,101,67,101,70);line(flax,97,65,101,64,103,67);
          // Olive baseball cap. The embroidered fish points towards the lake.
          poly(ink,71,59,72,43,77,34,88,28,98,28,98,26,104,26,104,28,113,30,121,35,126,46,126,51,142,54,144,58,122,60,103,56,90,58,83,56);
          poly(olive,73,57,74,43,79,34,89,30,104,29,113,32,120,37,124,48,123,52,103,54,88,56,82,54);
          poly(moss,77,45,80,36,90,31,105,30,116,35,121,42,122,50,100,50,80,49);
          poly(leaf,95,47,98,34,106,31,114,34,119,39,122,49,109,48);
          line(0x56422c,97,30,92,36,90,44,89,54);line(peak,79,38,83,34,91,31);
          line(0x685233,74,51,88,52,96,49,108,48,122,50);
          box(moss,99,27,4,2);line(cream,109,32,115,35,119,39);
          for(let i=0;i<18;i++)dot(i%3?0x988047:0xb4a556,78+(i*7)%12,41+(i*3)%9);
          // Forked tail, dorsal stitch, eye and gill.
          poly(cream,101,39,106,40,110,37,114,38,118,41,119,42,116,44,110,45,106,43,101,45,103,42);
          dot(shadow,115,41);line(leaf,112,40,111,42,112,43);box(cream,110,37,3,1);
          poly(ink,97,53,106,49,122,49,140,53,144,56,143,59,130,60,116,58);
          poly(moss,99,53,108,50,122,50,139,54,142,56,139,57,126,56,114,55);
          line(peak,111,50,121,50,137,54,141,56);
          line(0x7c6243,116,56,138,58);
        });
      });
      // A child asleep against his sleeve. The forearm wraps around the back.
      poly(ink,141,128,191,129,203,136,199,146,175,148,156,155);
      poly(0xe2a355,159,132,190,131,201,137,196,143,176,145);
      poly(bark,120,120,135,107,159,111,177,143,151,150,129,140);
      poly(cream,123,121,137,110,157,113,174,141,148,145);
      poly(0xd39154,140,129,158,115,167,134,151,147);
      layers.push(()=>{
        const lift=moving?round(1-Math.cos(seconds*1.9)):0;
        place(0,-lift,()=>{
          oval(ink,142,107,19,19);oval(0xffca87,142,108,17,16);
          oval(bark,139,99,18,9);oval(ink,133,106,8,10);
          poly(bark,123,105,120,97,130,97,133,87,137,92,151,87,157,96,160,103,151,103,154,109,143,102,145,113,132,113);
          line(0xb56839,126,99,133,94,145,93,149,95);
          oval(0xf9ae70,134,113,4);oval(0xfb995e,145,116,4,2);
          line(ink,143,111,145,113,148,113,150,111);line(ink,152,109,154,110,157,108);
          line(0x753b2e,143,112,146,114,149,113);
          line(0x954634,152,117,155,116);
        });
        poly(bark,106,125,119,111,135,132,154,134,166,124,171,133,165,141,126,151);
        poly(0xea9552,110,124,118,114,132,134,156,135,164,126,169,133,163,139,127,148);
        for(let k=0;k<3;k++)line(0xb25a3c,164+k*2,131+k,159+k*2,134+k);
        // Rolled navy sleeve and sunlit stitching above the supporting arm.
        poly(ink,91,109,94,99,102,94,110,96,118,101,131,122,113,137,98,132);
        poly(0x393444,93,109,96,99,103,96,110,98,117,102,129,122,112,135,99,131);
        poly(0x564a51,94,110,98,100,105,97,114,102,122,114,112,122,101,122);
        line(0xb58b65,94,106,98,99,103,97,110,99,114,103);line(ink,96,116,104,123,101,116);
        poly(ink,100,128,124,113,131,123,113,137,103,133);
        poly(0x665560,103,128,124,115,129,123,112,135,104,132);
        line(0x987964,105,128,123,117);line(0x3d3240,114,133,127,123);
        for(let i=0;i<75;i++)dot(light,rnd(320),rnd(180));
        for(let i=0;i<2;i++){
          box(cream,3,3+i*172,314,1);box(cream,3+i*313,3,1,172);
        }
      });
    }
    function legend(){
      const navy=0x111938,blue=0x4b7bc0,white=0xebffff,silver=0x92dcff,gold=0xffd071;
      // Broken rings of displaced water and the receding wake.
      for(let i=0;i<610;i++){
        const x=rnd(212)-106,y=rnd(43)-21;
        const r=sqrt(x*x+y*y*23)/113;
        if(r<1)box(r>.85?silver:r>.6?blue:0x1a3d83,x+112,y+132,rnd(10)+2,1);
      }
      function spray(x,y,h,dir){
        poly(0x418beb,x,y,x+dir*h*.8,y-h,x+dir*h*.64,y-h*.42,x+dir*h*1.1,y-h*.57,x+dir*h*.85,y-h*.14,x+dir*h*1.35,y-h*.32,x+dir*h*1.1,y);
        for(let i=0;i<30;i++){
          const a=rnd(50)*.01+.5;
          const b=h*a,d=dir*(h*.66+rnd(26));
          line(i%2?0x87dffa:0xe4fcff,x+rnd(14),y,x+dir*b*.45,y-b*.58,x+d,y-b);
          box(white,x+d+rnd(6),y-b-2-rnd(15),2,rnd(3)+1);
        }
      }
      spray(115,131,39,-1);spray(152,135,26,1);
      // Bifurcated tail and trailing silver fins framed by warm tips.
      function fin(a,b,x,y,p,q,r,t){
        poly(gold,a,b,x,y,p,q,r,t);
        for(let i=0;i<=20;i++){
          const f=i/20,X=x*(1-f)+p*f,Y=y*(1-f)+q*f;
          const color=i%4?blue:silver;
          line(color,a,b,(X+a)*.5,(Y+b)*.5,X*.9+a*.1,Y*.9+b*.1);
          line(color,r,t,X*.9+r*.1,Y*.9+t*.1);
        }
        line(white,a,b,x,y,p,q);
      }
      poly(gold,92,92,72,70,48,63,24,65,52,79,64,94,60,107,44,119,30,121,52,126,78,120,100,105);
      poly(blue,94,95,70,72,48,65,31,66,53,77,67,94,63,108,36,121,53,124,80,117,99,103);
      poly(navy,94,98,73,80,58,76,68,91,66,106,54,116,78,108);
      for(const [x,y] of [[42,66],[50,72],[59,80],[67,90],[67,97],[66,106],[51,116],[38,121],[57,121]]){
        line(silver,x,y,x+(85-x)*.5,y+(99-y)*.32,94,101);
      }
      line(white,26,65,48,63,72,70,91,89);
      fin(137,63,120,27,161,37,190,56);
      fin(148,90,111,123,140,122,169,99);
      // Silvery scales climbing a bowed midnight-blue back.
      function levels(x){
        const t=(x-85)/162;
        return [103-62*t-11*sin(t*Math.PI),7+24*sin(t*t*.8*Math.PI)];
      }
      for(let x=85;x<=247;x++){
        const [axis,r]=levels(x);
        for(let y=-floor(r);y<=r;y++){
          const k=y/r;
          const v=k<-.9?silver:k<-.82?blue:k<-.52?navy:k<.14?0x233165:k<.42?0x395696:k<.68?blue:k<.84?0xaae2ff:cream;
          dot(v,x,axis+y);
        }
      }
      for(let row=-3;row<5;row++){
        for(let x=97+abs(row%2)*5;x<223;x+=10){
          const [axis,r]=levels(x),y=axis+row*r/6;
          line(row<1?0x4765a2:0x91bef9,x,y,x+3,y+1,x+6,y-4);
          dot(cream,x+4,y-1);
        }
      }
      for(let i=0;i<120;i++){
        const x=107+rnd(116),[y,r]=levels(x);
        dot(rnd(2)?white:gold,x,y+(rnd(128)-70)*r/100);
      }
      for(let x=133;x<218;x+=17){
        const [y]=levels(x);
        twinkle(x,y+rnd(22)-10,1+rnd(3));
      }
      // Gill cover, eye and whiskers.
      poly(navy,209,23,222,21,240,24,258,31,256,37,248,41,255,42,243,51,221,64,207,63,219,47);
      poly(blue,216,26,223,24,235,25,244,31,232,41,224,38);
      poly(0x233165,213,27,225,30,233,35,225,46);
      poly(0x4467a3,222,25,238,26,254,33,244,40,248,43,223,55,213,59,222,48);
      poly(silver,223,52,244,42,252,42,236,54,218,61,210,62);
      poly(0x82abda,220,49,225,42,241,40,232,46);
      line(silver,226,38,233,42,241,40);line(0xa4cbf5,218,28,229,25,244,30);
      line(gold,203,24,221,20,240,23,256,30,259,34,245,40,256,41,246,49);
      line(white,237,52,252,43);
      line(white,205,26,217,34,219,46,213,54,205,58);
      oval(navy,235,34,6);oval(gold,235,34,5);oval(navy,236,34,4);oval(white,238,32,1);
      line(gold,252,40,271,47,275,55,274,62,266,68);
      line(cream,251,42,262,50,263,56,260,59);
      fin(207,55,176,106,151,113,188,64);
      poly(0x5978be,203,55,195,76,167,106,190,67);
      line(silver,148,111,163,103,180,84,192,60);
      line(white,154,112,169,103,183,85,193,64);
      line(gold,202,58,195,84,182,102,146,117);
      line(white,208,62,195,92,186,102,162,113,124,115);
      for(let i=0;i<100;i++){
        const x=rnd(244)+30,y=rnd(44)+110;
        dot(white,x,y);
        if(i%8===0)twinkle(x,y,rnd(3)+1);
      }
      for(const [x,y] of [[109,47],[148,38],[253,75],[273,36],[186,114],[115,83],[43,73],[215,20]])twinkle(x,y,3);
    }
    // Eye centres on the sitting cells, an individual blink and breathing rate.
    const cues={shuu:[12,26,23,1.35,4.85,2.04],riku:[18,35,29,2.81,5.3,1.70],grey:[13,28,22,3.68,4.72,1.87]};
    function dogFrame(id,pose,center,ground){
      const [w,palette,indices]=companions[id][pose],h=indices.length/w;
      const x=center-floor(w/2),y=ground-h+1;
      const [a,b,ey,delay,cycle,rate]=cues[id];
      const asleep=pose==='sleep',back=pose==='back',seated=pose==='sit';
      const breath=moving?(1-Math.cos(seconds*rate*(asleep?.77:1)))*.5:0;
      const tick=(seconds+cycle-delay)%cycle;
      const flick=moving&&tick<.44?sin(tick*14.28):0;
      const turn=back&&moving?sin(seconds*.86)*sin(seconds*2.3)*1.5:0;
      // The ribs expand above the tucked hind legs. The chin, paws and the
      // hands supporting them are the fixed contacts of the sleeping pose.
      const height=new Int8Array(w);
      if(asleep)for(let u=0;u<w;u++){
        const shoulder=min(1,max(0,(u/w-.34)*4)),hip=min(1,(1-u/w)*4);
        height[u]=round(4*breath*shoulder*hip);
      }
      for(let v=asleep?-4:-1;v<h;v++){
        const tip=seated||back?max(0,1-v/(h*.23))*flick:0;
        const head=seated?round(breath*max(0,1-v/h)):0;
        const lean=round(turn*max(0,1-v/(h*.48)));
        for(let u=-2;u<w+2;u++){
          const U=u-round(tip*min(2,max(0,(u/w-.5)*5)));
          if(U<0||U>=w)continue;
          const r=asleep?v+round(height[U]*max(0,1-v/(h*.7))):v+head;
          if(r<0||r>=h)continue;
          const k=indices[r*w+U];
          if(k==='.')continue;
          dot(palette['0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-'.indexOf(k)],x+u+lean,y+v);
        }
      }
      if(seated&&moving&&tick<.22){
        // Close each eye within the fur, without moving either eyebrow.
        const mid=y+ey-round(breath*(1-ey/h));
        const shut=tick>.05&&tick<.18;
        const red=id==='shuu',black=id==='grey';
        const top=red?0xce6818:black?0x282321:0x201e1e;
        const edge=red?0xb35914:black?0x352d29:0x302c2a;
        const cheek=red?0xf8d8b4:black?0xf3c490:0x36312e;
        for(const eye of [x+a,x+b]){
          box(top,eye-2,mid-3,5,1);
          box(top,eye-3,mid-2,7,2);
          box(edge,eye-3,mid,7,1);
          if(shut){
            box(edge,eye-3,mid+1,7,1);
            box(cheek,eye-2,mid+2,5,2);
            line(0x100d0b,eye-3,mid,eye-1,mid+1,eye+1,mid+1,eye+3,mid);
          }else line(0x190f0e,eye-3,mid-1,eye,mid,eye+3,mid-1);
        }
      }
    }
    function puppy(x,y,id){
      const span=id==='riku'?31:id==='grey'?23:22;
      if(!solo){
        oval(0xa76a37,x,y-1,span+3,5);
        oval(0x68432e,x,y-1,span,3);
      }
      if(id==='riku'){
        const wag=moving?round(sin(seconds*3.5)*sin(seconds*1.4)*(solo?4:2)):0;
        place(wag,-abs(wag)-(solo?3:0),()=>{
          poly(0x191719,x+16,y-17,x+29,y-15,x+35,y-10,x+39,y-4,x+37,y+1,x+31,y+3,x+18,y+2,x+15,y);
          poly(0x282626,x+20,y-16,x+27,y-14,x+33,y-10,x+37,y-6,x+35,y,x+17,y);
          line(0x443e3d,x+22,y-13,x+27,y-12,x+30,y-9);
          poly(0xc9b59c,x+31,y-10,x+38,y-6,x+37,y-2,x+35,y+1,x+27,y+2,x+24,y-1,x+27,y-2);
          poly(0xffecd2,x+35,y-6,x+37,y-5,x+34,y-1,x+28,y,x+24,y-2,x+29,y-2,x+27,y-4,x+31,y-3);
        });
      }else{
        const wave=moving?round(1.5*sin(seconds*4)*(1+sin(seconds*1.3+(id==='grey'?2:0)))*.5):0;
        const edge=(id==='shuu'?x+17:x+19)+wave,ty=y-9-abs(wave);
        dogFrame(id,'tail',edge,ty);
        // The walk frame joins a hip at the lower edge. Tuck that edge
        // behind the hind leg of the seated dog.
        const warm=id==='shuu';
        line(0x311e19,edge-1,ty+1,edge+5,ty,edge+8,ty-2,edge+10,ty-5);
        line(warm?0xad4c13:0x1b151c,edge,ty,edge+5,ty-1,edge+7,ty-2);
      }
      dogFrame(id,'sit',x,y);
    }
    function companionAtPier(){
      const x=130,y=150;
      const wool=riku?0x232329:grey?0x201e25:0xc56823;
      const fur=riku?0x323138:grey?0x292628:0xe47d27;
      const lit=riku?0x46444a:grey?0x403d3b:0xf09b42;
      oval(0x492630,x,y,24,4);
      // Rounded, resting haunches behind the original rear view hide the stride.
      for(const d of [-1,1]){
        const a=x+d*(riku?14:11);
        oval(0x1a1519,a,y-9,9,11);
        oval(wool,a,y-9,8,10);
        oval(fur,a+d,y-11,6,7);
        line(lit,a+2*d,y-17,a+d*5,y-14,a+d*6,y-11);
        box(wool,a-4,y-4,9,3);
      }
      dogFrame(dog,'back',x,y-4);
      oval(wool,x,y-4,riku?14:10,4);
      if(riku){
        // The folded ears, ruff, tied scarf and long, white-tipped brush are
        // legible even from behind. The tip lies across the dock to the right.
        poly(0xede0c8,119,119,122,117,124,118,125,115,129,116,130,114,134,117,136,117,141,120,137,120,132,119,121,121);
        poly(0x082b33,129,119,133,119,139,123,137,124,141,128,135,127,132,124,129,126,124,130,124,127,121,128,125,122);
        poly(0x0a827d,129,120,132,120,137,124,138,126,134,125,131,122,126,128,125,126);
        line(0x1ea29b,129,121,132,120,134,122);line(0x095357,128,122,125,125);
        const wag=moving?round(sin(seconds*3.8)*sin(seconds*.9)*2):0;
        place(wag,-abs(wag),()=>{
          poly(0x131217,126,143,133,138,141,142,149,146,153,145,162,150,160,151,162,153,157,153,151,156,140,155,129,152);
          poly(wool,127,144,134,140,144,145,156,149,154,153,138,154,130,150);
          poly(fur,127,146,138,149,135,145,145,148,150,148,146,152,143,152,136,151);
          poly(0xc1ada0,144,150,146,146,153,147,159,150,156,151,159,152,151,155,146,154,147,153);
          poly(0xfff1d9,145,149,146,146,152,148,151,146,159,150,155,150,157,152,151,152,148,153,148,151);
        });
      }
    }
    function cottage(){
      const brown=0x62372f,wood=0x965132,roof=0x304864,sunlit=0xffdd86;
      const meadow=[0x376b45,0x729841,0xbdd851];
      box(0x85a945,0,116,W,64);
      for(let i=0;i<16;i++)leaves(rnd(183),98+rnd(16),24,meadow);
      poly(0xe2b65f,0,169,81,112,109,112,286,179,0,179);
      for(let i=0;i<380;i++){
        const x=rnd(W),y=rnd(64)+116;
        const path=x>86-(y-115)*1.6&&x<113+(y-115)*2.5;
        box(path?(rnd(2)?0xf1cd7e:0xc4904b):meadow[rnd(3)],x,y,1+rnd(7),1+rnd(2));
      }
      for(let i=0;i<7;i++){
        const x=283+rnd(32);
        const y=48+rnd(30);
        for(let j=0;j<6;j++)poly(j%2?0x337157:0x355f58,x-4-j*2,y+13+j*6,x,y+6*j,x+4+j*2,y+13+j*6);
      }
      box(brown,166,112,153,4);box(0xebad55,166,111,153,2);
      for(let x=171;x<320;x+=28){
        box(brown,x,103,6,20);box(0xde9a54,x+3,103,3,16);box(0xffdea1,x,103,6,2);
      }
      // Warm clapboards, a gabled roof and the open front door.
      box(brown,18,57,157,62);box(0xe1954e,22,64,149,46);
      for(let x=25;x<171;x+=9){
        box(0xfcc769,x,64,2,45);box(0xb46736,x-1,64,1,46);
      }
      box(ink,126,13,15,28);box(0x9d5444,128,13,11,30);
      for(let i=0;i<4;i++)box(0xcb7a55,127,16+i*5,13,1);
      box(brown,123,10,21,6);box(0xe4a369,124,10,19,2);
      oval(0xffffe9,136,5,6,3);oval(0xffffe9,143,2,5,4);
      poly(ink,5,64,33,29,151,29,187,64,184,69,10,69);
      for(let j=0;j<6;j++){
        const x=32-j*4,y=30+j*6,w=118+j*11;
        box(roof,x,y,w,6);
        for(let k=0;k<w;k+=8){
          box([0x347485,0x3b687e,0x548799][rnd(3)],x+k,y,7,5);
          box(0x6fb099,x+k,y,6,1);
        }
      }
      line(sunlit,29,29,152,29,185,63);
      poly(brown,25,68,72,19,120,67,110,70,30,70);
      poly(0xebaf63,32,67,72,26,113,67);
      for(let i=0;i<5;i++)box(wood,69-i*6,34+i*6,7+i*12,2);
      box(brown,70,24,5,45);
      for(let j=0;j<7;j++)line(j<2?sunlit:j<5?0xa95d34:brown,19,64+j,72,14+j,126,65+j);
      oval(brown,72,48,11);oval(0xffcb67,72,48,8);oval(roof,72,48,6);
      box(0xf1ae4e,71,41,2,14);box(0xf1ae4e,65,47,14,2);
      for(const x of [19,33,112,169])box(brown,x,68,6,44);
      box(ink,56,63,34,49);box(wood,58,65,13,44);
      for(let j=0;j<5;j++)box(brown,58,67+j*9,13,2);
      box(sunlit,60,69,9,12);box(0xaf542b,64,69,1,12);box(0xaf542b,60,74,9,1);
      oval(sunlit,68,92,1);
      box(wood,50,110,48,7);box(sunlit,50,110,48,2);
      box(wood,47,117,54,6);box(sunlit,47,117,54,2);
      box(ink,123,72,36,27);box(0x39788b,126,75,30,20);
      for(let j=0;j<5;j++)line(0x83d5d9,126,84+j,135,75+j,155,75+j);
      box(sunlit,141,74,2,22);box(sunlit,125,84,33,2);
      box(wood,121,96,40,8);box(brown,119,94,44,3);
      leaves(141,93,17,meadow);
      for(let i=0;i<26;i++)oval([0xff8352,0xffec99,0xdb4036][rnd(3)],125+rnd(32),87+rnd(9),1);
      // Bamboo poles and creel.
      for(let i=0;i<3;i++){
        const x=96+4*i,u=104+i*8;
        line(ink,x,114,u,47-i*4);line(sunlit,x+1,114,u+1,47-i*4);
        line(brown,x-1,114,x+2,92);
        oval(ink,x+1,92,3);oval(0xe89243,x+1,92,2);
      }
      oval(brown,111,106,10);oval(0xe8a545,111,107,8);
      box(brown,98,105,27,14);box(0xeeb161,100,106,23,11);
      for(let i=0;i<3;i++)box(wood,100,107+i*4,23,1);
      for(let i=0;i<4;i++)box(wood,102+i*6,106,1,11);
      // Bankside shade, petals and grasses.
      poly(0x654438,287,130,297,95,290,62,261,30,296,48,301,9,319,0,319,141);
      line(0xb67e4e,287,130,300,98,298,75,301,62,270,31);
      for(let i=0;i<16;i++)leaves(282+rnd(52),rnd(54),21+rnd(20),meadow);
      for(let i=0;i<8;i++)leaves(255+rnd(33),rnd(9),18,meadow);
      for(let i=0;i<11;i++)leaves(rnd(21),20+rnd(89),24,meadow);
      for(const d of [-1,1]){
        for(let i=0;i<18;i++)leaves(160+d*(113+rnd(44)),134+rnd(43),20,meadow);
        for(let i=0;i<95;i++){
          const x=160+d*(104+rnd(56)),y=128+rnd(56);
          line(0x346843,x,y,x+1,y+7);
          if(i%2===0){
            oval(i%4?0xffcd61:0xfff1e0,x,y,2);dot(0xf38435,x,y);
          }
        }
      }
      layers.push(()=>{
        if(moving)gleam(211,85,29,0xffefb4,1.4);
        puppy(104,154,'riku');puppy(224,154,'grey');puppy(166,169,'shuu');
      });
    }
    // The two seats face the water. The player's right sleeve and Sam's
    // left one change sides when we cut to the front of the pier.
    const girl=state?.avatar==='girl',grey=state?.dog==='grey',riku=!grey&&state?.dog!=='shuu';
    const dog=riku?'riku':grey?'grey':'shuu';
    const [cloth,fold,light]=girl?[0xcf3e35,0x8d292e,0xff7250]:[0x168287,0x135164,0x53bcc1];
    const navy=0x161c35,paper=0xfff4d6,honey=0xffce7b;
    // The same profiles appear in the two pencil portraits on the last page.
    function profile(x,y,child,sketch=false){
      const d=child?1:-1,px=a=>x+d*a,py=b=>y+b;
      const color=v=>sketch?mix(v,0xd7b382,.38):v;
      const pen=sketch?0x674831:0x271e2f;
      function path(fn,v,...points){
        fn(v===pen?v:color(v),...points.map((p,i)=>i%2?py(p):px(p)));
      }
      const P=(v,...a)=>path(poly,v,...a),L=(v,...a)=>path(line,v,...a);
      const O=(v,a,b,r,h)=>oval(v===pen?v:color(v),px(a),py(b),r,h);
      const hair=child?0x512d25:0x4c3a39,tips=child?0x884128:0x945e40;
      O(pen,0,-1,20,20);O(hair,0,-1,19,19);
      P(pen,9,-14,19,-10,20,0,23,5,20,7,18,13,12,18,6,17,0,9);
      P(0xe78c51,9,-12,18,-9,19,0,21,5,19,6,17,12,11,16,6,15,1,9);
      P(0xffc47a,12,-8,18,-5,18,1,21,5,18,6,16,12,12,14,7,11);
      L(0xffedab,19,0,22,5,20,6);
      P(pen,-20,0,-13,10,2,14,1,22,-6,17,-11,21,-11,16,-19,15,-16,11,-23,8,-19,6,-24,1);
      P(hair,-18,-3,-13,9,0,15,0,19,-6,14,-10,19,-10,14,-16,14,-13,10,-20,8,-17,5,-21,3);
      L(tips,-18,2,-12,10,-16,10);L(tips,-9,11,-6,14,-7,9);
      if(child){
        P(pen,0,-9,15,-11,16,-1,11,-5,10,6,5,0,2,10,-3,11,-1,0);
        P(hair,0,-8,13,-10,14,-4,10,-7,9,3,4,-1,-2,7);
        L(tips,4,-4,7,-2,8,1);L(tips,-11,1,-8,5,-8,9);
        L(pen,13,-2,15,-3,18,-2);O(pen,16,2,1,3);L(paper,16,0,17,0);
        L(0x8d3b2c,14,9,16,10,18,9);L(0xef754e,12,6,15,6);
        const cap=girl?0xd33b31:0x2f436f,seam=girl?0x8a2028:0x1c2a53,top=girl?0xff6841:0x546da4;
        P(pen,-22,-3,-21,-13,-15,-21,-6,-25,7,-24,16,-18,20,-10,20,-5,0,-6,-19,0);
        P(cap,-21,-4,-20,-13,-14,-20,-6,-24,6,-23,15,-17,19,-10,19,-6,0,-7);
        P(top,-10,-21,-5,-24,7,-23,15,-17,18,-11,8,-14,-16,-12);
        L(seam,-21,-6,-9,-9,8,-10,18,-8);L(seam,2,-22,6,-20,9,-14,10,-9);
        L(seam,0,-22,-8,-18,-11,-11,-11,-6);
        O(pen,0,-25,3,1);L(honey,-6,-24,5,-23,14,-18,18,-12);
        if(girl){
          P(pen,-15,-8,-26,-5,-32,-1,-33,1,-25,2,-13,-2,-5,-6);
          P(cap,-16,-7,-25,-4,-31,0,-25,1,-14,-3,-7,-6);
          L(top,-16,-7,-26,-4,-31,0);
          P(pen,12,-7,13,-11,16,-13,18,-12,20,-6);L(cap,12,-7,19,-6);
          P(hair,-9,6,-5,6,1,12,-1,19,-4,18,-5,21,-10,17,-16,18,-12,14);
          L(tips,-9,11,-8,15,-11,17);
        }else{
          P(pen,4,-9,19,-8,29,-4,31,-2,23,-2,16,-4,10,-4);
          P(cap,8,-8,19,-7,28,-4,25,-3,15,-5);
          L(top,8,-8,19,-7,28,-4);L(honey,13,-18,15,-15,14,-12,12,-12);
          P(pen,-18,-3,-15,-8,-9,-9,-6,-6,-5,-5);L(top,-18,-3,-5,-5);
        }
      }else{
        P(0xe4c6a0,0,6,7,6,10,10,13,10,17,7,20,7,18,14,14,18,10,18,3,14);
        L(paper,4,7,5,12,11,16,15,15,18,12);L(0xb65b41,12,10,15,11,18,10);
        P(pen,-22,-8,-25,-14,-18,-13,-15,-20,-12,-18,-6,-23,1,-22,8,-27,7,-21,20,-24,16,-18,24,-16,18,-12,21,-8,16,-10,12,-17,7,-10,-2,-8,-9,-1,-15,3,-19,-1);
        P(hair,-20,-7,-22,-12,-16,-11,-14,-17,-11,-16,-6,-21,0,-20,6,-24,5,-19,17,-22,13,-17,21,-16,16,-13,12,-17,8,-13,-2,-9,-8,-2,-14,2);
        P(tips,-21,-5,-16,-9,-10,-10,-7,-15,1,-18,11,-19,1,-14,-7,-10,-14,-4);
        L(0xd79361,-13,-13,-3,-18,7,-20,11,-21);
        L(tips,-7,-6,1,-12,8,-12,12,-17);L(honey,16,-22,13,-17,21,-16);
        P(0xb2a49b,-15,6,-10,-2,-1,-8,6,-6,2,-2,5,7,0,3,-12,10);
        L(cream,-12,5,-4,-3,2,-5,-5,1,-8,6);
        L(pen,2,-1,19,-4);L(pen,3,0,18,-3);
        P(0x111729,10,-3,21,-4,20,3,17,6,12,5,10,2);
        L(0x53818e,12,-2,18,-3,14,0,12,0);L(paper,18,-3,20,-3);
      }
      O(pen,5,5,4,5);O(0xea9054,5,5,3,4);L(0xad5137,4,7,3,4,5,3,6,5);
      L(honey,3,2,5,1,7,3);
    }
    function boards(){
      for(let j=0;j<6;j++){
        const y=118+j*12,x=61-j*11,w=150+j*22;
        poly(0x432837,x,y,x+w,y,x+w+11,y+12,x-11,y+12);
        poly(j%2?0xa75839:0xb76739,x+1,y+1,x+w-1,y+1,x+w+8,y+10,x-8,y+10);
        for(let k=0;k<27;k++)box([0xd88443,0x914632,0x813a2b][rnd(3)],x+rnd(w-12),y+2+rnd(8),3+rnd(21),1);
        line(honey,x,y,x+w,y);line(0xdf8f4b,x-1,y+1,x+w,y+1);
        for(const u of [x+4,x+w-10]){
          oval(ink,u,y+5,2,1);box(honey,u-1,y+4,2,1);
        }
      }
    }
    function piling(x,y){
      box(navy,x-10,y,21,29);box(0x703e35,x-9,y,19,27);
      for(let i=0;i<5;i++)box(i<2?0x422638:0xa25d38,x-9+i*4,y,2,22+rnd(5));
      for(let i=1;i<=2;i++){
        line(0x3d2730,x-10,y+3+i*4,x+2,y+6+i*4,x+10,y+2+i*4);
        line(0xc28954,x-10,y+2+i*4,x+3,y+5+i*4,x+10,y+1+i*4);
      }
      oval(ink,x,y,11,4);oval(0xfec173,x,y-1,10,3);
      oval(0xb46b3e,x,y-1,7,2);oval(0xffdb83,x,y-1,5,1);dot(ink,x,y-1);
    }
    function pier(){
      // Reflected mist softens the break between the far pines and the lake.
      for(let i=0;i<65;i++)box(i%3?0xbdcec0:0xffe6ad,rnd(320),77+rnd(8),3+rnd(40),1);
      for(let i=0;i<46;i++)box(0xffebb8,sun+rnd(64)-31,85+rnd(60),1+rnd(9),1);
      poly(0x243649,0,0,20,0,26,13,84,4,58,14,30,21,14,38,1,75);
      line(0xbf8361,2,59,16,31,28,19,100,3);
      for(let k=0;k<15;k++)leaves(k*10-19,k%3?rnd(16)-4:10,13+rnd(11),[0x243649,0x326259,0x729343]);
      for(let k=0;k<7;k++)leaves(k*6-10,33-rnd(15),16,[0x243649,0x35575a,0x637a42]);
      for(let k=0;k<32;k++)box([honey,0xc5b954,0xa4b458][rnd(3)],rnd(116),rnd(27),1+rnd(4),1);
      boards();
      oval(0x6a3631,128,150,87,11);piling(54,110);piling(215,112);
      for(const [a,b,x,y] of [[78,150,27,64],[189,148,283,63]]){
        const d=x>a?1:-1;
        const bend=round((x-a)*.54)+a;
        line(0x3a2830,a,b,bend,96,x-d*11,y+8,x,y);
        line(honey,a+d,b,bend+d,96,x-d*11+d,y+9,x,y+1);
        line(0x5c3031,a-d,b,a+d*11-d,b-22);
        line(0xe8efdd,x,y,x+d*4,y+18,x+d*5,97);
        oval(navy,a+d*10,b-14,5);oval(0xba6b3b,a+d*10,b-14,3);dot(honey,a+d*10+1,b-15);
      }
      // Fishing vest, knees and a sunlit edge along the child's near sleeve.
      poly(navy,67,141,62,131,62,120,70,115,84,117,105,113,119,119,122,137,114,150,71,150);
      poly(girl?0x975128:0x2e3957,65,128,67,122,73,119,101,117,117,123,118,136,113,147,72,147);
      poly(ink,68,137,71,105,81,95,100,93,113,101,119,124,111,139,81,143);
      poly(cloth,70,136,72,106,81,96,99,95,111,102,117,124,110,137,80,141);
      const vest=girl?0x9b302b:0xcf8842,edge=girl?0xff6b45:0xffcf70;
      poly(vest,70,136,76,103,86,99,104,99,108,104,102,113,105,138,85,141);
      poly(girl?0xc74233:0xe8ac56,77,134,81,108,102,105,99,114,102,132);
      line(edge,77,104,84,100,105,100,99,114,104,134);
      line(ink,73,119,101,116,99,122,74,124);line(edge,75,120,99,117);
      box(ink,84,120,2,2);line(0x79352c,78,135,100,132);
      poly(ink,105,102,112,101,119,110,123,126,118,134,105,130,101,112);
      poly(cloth,106,103,111,102,117,110,121,125,118,132,106,129,103,112);
      poly(light,112,102,118,109,121,121,116,119);
      line(fold,105,122,117,116,114,120,120,121);line(light,107,126,120,123);
      poly(ink,107,131,120,126,128,133,125,139,113,139);
      poly(0xf2a45d,109,131,119,128,126,134,124,138,114,137);

      // Sam's navy jacket, bent elbow, silver temples and sunglasses.
      poly(navy,146,124,158,116,194,121,202,116,209,125,204,139,195,149,157,148);
      poly(0x785444,151,126,184,124,204,121,205,133,194,146,159,145);
      poly(navy,147,120,153,97,163,90,166,85,190,85,195,95,202,108,205,137,193,144,156,140);
      poly(0x344866,150,122,155,98,166,94,185,89,193,95,199,108,202,135,193,141,159,138);
      poly(0x253354,163,135,169,114,165,97,189,93,196,106,198,131,192,137);
      line(0x526587,181,99,189,103,188,116,193,128,183,123);
      line(0x526587,167,134,176,124,170,126,176,117);
      line(navy,174,105,171,135);line(0x6d8195,164,98,181,98,193,95);
      poly(navy,141,122,150,101,158,96,165,98,168,112,157,132,144,130);
      poly(0x405378,143,121,151,103,158,98,164,99,165,111,156,130,146,129);
      poly(0x243357,152,115,158,107,155,115,163,111,157,124,149,120,155,120);
      line(0x778399,145,117,151,105,158,100);line(0x7a8fab,144,122,156,128);
      poly(ink,145,126,158,132,153,140,138,139,135,133);
      poly(0xe69a59,145,128,156,132,152,138,140,138,137,134);
      line(honey,194,96,199,104,202,119,203,133);
      layers.push(()=>{
        const lift=moving?round((1-Math.cos(seconds*1.9))*.53):0;
        const nod=moving?max(0,sin(seconds*1.48-.7)):0;
        profile(87,84-lift,true);
        profile(174-round(nod),75+round(2*nod),false);
        // Each cork responds at a different instant. The ripples do not
        // disturb the two anglers, who are sitting on the fixed pier.
        for(const [x,y,v]of [[24,106,0xd13b24],[288,105,0xf4a91e]]){
          const p=moving?seconds*2.2+(x===24?0:2.1):0;
          const j=round(sin(p)*1.5);
          for(const r of [8,13]){
            const w=r+round(sin(p+r)*2);
            line(paper,x-w,y,x-w+4,y+1,x+2,y+2,x+w,y);
          }
          line(navy,x,y-8+j,x,y);box(v,x-1,y-6+j,3,5);box(paper,x-1,y-4+j,3,2);
        }
        if(moving){
          gleam(215,84,52,0xfff3b5,1.84);
          gleam(221,97,34,0xfcffda,1.22);
          if(seconds%5.6>3.15&&seconds%5.6<3.36){
            box(0xffc47a,102,84-lift,3,6);
            line(ink,101,86-lift,102,87-lift,104,86-lift);
          }
        }
        companionAtPier();
      });
      // Creel and an enamel flask at the near edge.
      oval(0x5b342d,64,167,28,5);
      oval(ink,62,150,13,15);oval(0x643d2d,62,149,11,11);
      poly(ink,43,148,81,148,78,166,48,167);
      poly(0xc17943,45,150,79,150,76,164,49,165);
      for(let k=0;k<4;k++)line(0x683728,47+k,152+3*k,78-k,152+3*k);
      for(let k=0;k<6;k++)line(0xffbb5b,48+k*6,149,51+k*5,164);
      oval(ink,62,148,20,4);oval(0xf0a94b,62,147,19,3);oval(0x68382a,62,147,14,2);
      box(navy,79,145,11,23);box(0x28748a,80,146,9,20);box(0x81c4bd,86,146,2,20);
      box(paper,80,148,9,3);box(0xb53426,80,142,9,5);box(0xf7964d,85,142,3,4);
      // Reeds frame the open water instead of crossing the floats.
      for(let k=0;k<50;k++){
        const x=rnd(2)?312-rnd(42):rnd(25),h=9+rnd(43),d=(x<60?1:-1)*(rnd(27)-6);
        const v=[0x123243,0x1f4b44,0x657c42,0x9b9c47][rnd(4)];
        poly(v,x,179,x+round(d*.6),179-round(h*.72),x+d,179-h,x+2,179);
        if(k%9===0){
          line(0x49252c,x,179,x+d,168-h);line(0x862e27,x+d,174-h,x+d,166-h);
          line(0xfeab55,x+d+1,175-h,x+d+1,166-h);
        }
      }
    }
    function floats(up){
      // Same angle on both passes. The leaf has drifted past the float by the
      // time it rises. Submerged tips are visible through the rings.
      const top=0x91c4bd,deep=0x195772,gold=0xffe8a7;
      function pixel(x,y){const i=4*(x+y*W);return pixels[i]<<16|pixels[i+1]<<8|pixels[i+2]}
      for(let y=0;y<H;y++){
        const base=mix(top,deep,floor(27*(y/H)**.78)/27);
        const band=sin(y*.23)*13+sin(y*.7)*6;
        for(let x=0;x<W;x++){
          const shade=sin(.039*x+.7*sin(y*.19))*.16+sin(y*.17)*.05;
          const glow=max(0,1-abs(x-227+band+sin(x*.11-y*.38)*5)/(91-y*.15));
          const v=mix(base,0x193e55,shade+.65*max(0,1-min(x,330-x)/60));
          dot(mix(v,gold,glow**1.8*(.75-y*.002)),x,y);
        }
        for(let k=0;k<6;k++){
          const x=rnd(320),len=rnd(24)+3;
          const v=mix(pixel(x,y),rnd(2)?0xeefff0:deep,.07+rnd(18)*.01);
          box(v,x,y,len,1);
        }
      }
      for(let k=0;k<240;k++){
        const y=rnd(178),x=220+sin(y*.23)*13+rnd(90)-45;
        box((y<68||rnd(3)===0)?paper:gold,x,y,rnd(13)+1,1);
      }
      for(let k=0;k<16;k++)twinkle(221+rnd(44)-22,rnd(173),1+rnd(3));
      // A faint pair of turning backs below the surface. No fish is hooked.
      function shadow(x,y,d,time){
        for(let j=-8;j<=8;j++)for(let i=-53;i<=20;i++){
          const along=(i+18)/38;
          const bend=sin(i*.087+time*6.7)*max(0,10-i)*.09;
          const width=i< -36?2+(-36-i)*.42:max(1.5,7.5*sqrt(max(0,1-along*along)));
          if(abs(j)>width||i< -48&&abs(j)<-48-i)continue;
          const X=x+i*d,Y=round(y+j+bend+i*.17);
          dot(mix(pixel(X,Y),0x0b4252,(1-abs(j)/width)*.57+.055),X,Y);
        }
      }
      const rings=(x,y,rx,aspect,v)=>{
        const ry=rx*aspect;
        for(let k=0;k<=260;k++){
          const t=k*Math.PI/130,dx=Math.cos(t)*rx,dy=sin(t)*ry;
          if(sin(9*t+rx)+sin(t*13+y)<-.96)continue;
          const X=x+dx,Y=y+dy+.55*sin(dx*.4+dy*.3);
          dot(dy>0?0x1e6678:0x447480,X,Y+1);
          box(dx>0&&dy<0||dy>0&&dx<0?v:0xa5cebf,X,Y,2,1);
        }
      };
      layers.push(action);
      function action(){
        const time=moving?seconds:0;
        if(!up){
          const t=min(time,5);
          if(t<5){
            shadow(86+round(t*31),119+round(t*t*3),1,t);
            shadow(230-round(t*35),88-round(t*t*5),-1,t);
          }
        }
        if(moving)gleam(194,41,54,0xffffcc,2.1);
        for(const [x,y,v,dir] of [[86,108,0xdd3720,1],[213,77,0xffb525,-1]]){
          const q=dir===1?1:.84;
          const elapsed=moving?max(0,time-(dir>0?.24:.38)):2;
          const p=min(1,elapsed/(up?.42:.58)),travel=p*p*(3-2*p);
          const dive=up?1-travel:travel;
          const fallen=round(33*dive);
          const bob=up&&p===1&&moving?round(1.5*sin(elapsed*3)+4*Math.exp(-3*(elapsed-.42))*sin((elapsed-.42)*11)):0;
          const ell=(r,c)=>rings(x,y,r*q+min(12,elapsed*9)-6+sin(time*2+r)*1.3,.25,c);
          if(up){
            ell(77,0xc8e6d2);ell(50,paper);ell(22,0xfffbd7);
            for(let k=0;k<21;k++){
              const dx=round(sin(k*.62-time*2)*2-k*dir*.18);
              box(mix(pixel(x,y+1+k),k<11?navy:k<14?paper:v,.55-k*.02),x-3+dx,y+k+1,4+rnd(4),1);
            }
          }else{
            ell(56,0xc3e1d5);ell(34,gold);ell(25,paper);ell(11,0xfffbda);
          }
          // The float is painted at an angle to keep the projecting antenna thin.
          function at(k){return round(x+dir*k*((dir===1?.18:.07)+sin(time*1.9)*.04));}
          for(let height=0;height<=31;height++){
            const Y=y-height+fallen+bob,X=at(height);
            if(Y>y+12)continue;
            const radius=height<11?4:height<15?3:height<17?2:height>24?1:0;
            const c=height<5?navy:height<8?v:height<11?paper:height<16?v:height<23?navy:height<26?paper:v;
            const base=pixel(X,Y);
            const under=Y>y;
            box(under?mix(base,0x227888,.63):navy,X-radius-1,Y,2*radius+2,1);
            box(under?mix(base,c,.38):c,X-radius,Y,2*radius+1,1);
            if(!under&&radius>=3)dot(honey,X+radius-1,Y);
          }
          const tx=at(31),ty=y-31+fallen+bob;
          line(ty<y?0xe4ecdf:0xaccfc4,tx,ty,tx-dir*6,ty-16,tx-dir*28,ty-37,tx-dir*156,ty-127);
          if(ty<y){
            line(paper,tx-1,ty,tx+1,ty);
          }
          if(up&&(!moving||elapsed>.12&&elapsed<1.02)){
            for(let k=0;k<9;k++){
              const life=moving?(elapsed-.12)/.90:.5;
              const X=x+(k%2?1:-1)*(rnd(19)+6)*life*2,Y=y-4*life*(1-life)*rnd(16);
              box(0xd9ffff,X,Y,1+k%2,2);dot(0x318192,X,Y+2);
            }
          }
          line(paper,x-7,y,x-2,y+1,x+5,y,x+9,y-1);
        }
        // The reed canopy is in the near foreground, cut by the frame.
        seed=601;
        for(let k=0;k<12;k++){
          const x=rnd(35)-17,h=rnd(87)+17,d=5+rnd(51);
          for(let j=0;j<h;j++){
            const t=j/h,u=x+round(d*t*t),w=round((1-t)*4);
            box([0x122d40,0x133f44,0x295746][k%3],u-w,179-j,w*2+1,1);
            dot(t>.65?0x90a650:0x58783e,u+w,179-j);
          }
        }
        for(let k=0;k<5;k++){
          const x=319-rnd(7),h=46+rnd(63);
          poly([0x21504e,0x272e40][k%2],x+10,0,x-31,20,x-h,26-k*4,x-28,11,x-5,0);
          line(0x839342,x-31,20,x-h,26-k*4);
        }
        const X=(up?144:132)+round(sin(time*.63)*3),Y=(up?142:134)+round(sin(time*1.64));
        rings(X,Y,22,.18,0x8dc7c6);
        poly(0x18495a,X-16,Y+1,X+18,Y+2,X+3,Y+6,X-7,Y+6);
        poly(0xcf7f28,X-17,Y,X-7,Y-5,X+5,Y-6,X+18,Y-1,X+7,Y+2,X-6,Y+4);
        poly(0xffd958,X-17,Y,X-7,Y-5,X+5,Y-6,X+18,Y-1,X-1,Y-1);
        line(0x883e2a,X-22,Y+2,X,Y-2,X+11,Y-1);
        if(up){
          const a=X+1,b=Y-14;
          for(const d of [-1,1]){
            poly(0xbce0da,a,b,a+d*18,b-10,a+d*22,b-9,a+d*19,b-6);
            poly(0x79b3b6,a,b,a+d*17,b+1,a+d*17,b+4,a+d*11,b+4);
            line(paper,a,b,a+d*19,b-10,a+d*21,b-9);
          }
          line(navy,a-2,b,a+1,b+7,a+2,Y-2);
          line(navy,a+1,b+1,a+11,b-2,a+20,b-6);
          line(0xc63b27,a+1,b,a+11,b-3,a+20,b-7);oval(navy,a-2,b,3,2);dot(0xffba53,a-3,b-1);
        }
      }
    }
    function pillow(){
      // A shallow foreground in the same morning light. The two sleeves meet
      // under the dog's weight, with the lower paws draped across the wrists.
      const skin=0xf5a461,sand=0xbc623c,warm=0xffcd87;
      for(let k=0;k<19;k++){
        const x=rnd(304),y=41+rnd(43);
        if(x<64||x>276)leaves(x,y,15+rnd(14),[0x305565,0x427764,0x89ab55]);
      }
      for(let k=0;k<8;k++){
        const y=127+k*9;
        box(0x6f3d31,0,y,320,9);box(0xdd8545,0,y+1,320,7);
        for(let j=0;j<40;j++)box([0xbd6335,0xf6a250,0x9e4629][rnd(3)],rnd(320),y+2+rnd(6),5+rnd(17),1);
      }
      oval(0x74352f,147,160,132,11);
      // Sam's rolled cuff and outstretched palm.
      poly(ink,0,78,53,96,129,133,169,136,177,144,160,156,136,161,106,161,0,136);
      poly(sand,0,80,53,98,129,134,168,138,174,144,158,155,136,159,106,159,0,134);
      poly(skin,5,83,54,99,134,136,166,139,173,143,154,150,112,155,50,138);
      poly(warm,35,99,121,136,156,139,148,145,116,149,69,139,42,126);
      poly(navy,0,46,39,66,55,90,67,98,61,142,49,151,0,141);
      poly(0x243253,0,49,37,68,53,91,63,100,56,140,48,148,0,140);
      poly(0x424e70,0,58,34,70,53,94,29,84,46,111,25,104,15,89,4,98);
      line(0x8b91a2,0,48,35,67,55,92);line(0x555c77,0,105,19,119,38,123,18,121,6,118);
      poly(navy,27,142,42,107,53,98,70,102,56,146,48,151);
      poly(0x4d5e7e,29,141,44,108,52,101,68,103,55,144,48,149);
      line(0x9a8b8a,31,138,45,109,53,101);line(0x747f8c,39,142,53,111,53,126);
      oval(navy,45,138,4);oval(0xc18b4c,45,137,3);box(cream,45,135,2,1);
      // The child's short sleeve, warm rim and relaxed fingers.
      poly(ink,319,72,266,91,204,124,163,132,134,137,128,144,134,152,148,155,182,157,225,153,282,138,319,123);
      poly(sand,319,74,266,94,204,126,163,134,135,139,130,144,136,151,149,153,182,155,225,151,282,136,319,121);
      poly(skin,319,76,266,97,204,127,163,135,136,139,132,143,154,149,193,151,237,146,290,131,319,117);
      poly(warm,319,89,265,106,227,125,171,142,232,144,281,131,319,112);
      line(0x8c4636,130,144,145,148,157,148);line(0xa95034,144,152,166,153);
      line(0xffdc9a,266,119,311,94);line(0xce6a3c,286,127,270,130,274,127);
      poly(ink,319,20,304,37,281,86,273,91,286,132,302,122,319,118);
      poly(fold,319,23,306,38,284,88,276,93,287,130,301,120,319,116);
      poly(cloth,319,24,302,49,289,88,299,79,293,90,311,86,302,97,319,94);
      poly(light,317,28,303,50,291,86,312,55,307,57);
      line(light,283,94,294,112,319,102);line(navy,279,97,291,119,318,108);
      // A sleeping frame curls into the hollow of the two arms.
      oval(0xba5b37,157,142,riku?87:77,6);
      layers.push(()=>dogFrame(dog,'sleep',159,148));
    }
    function ledger(){
      const leather=0x654133,edge=0xc89157,sepia=0x674533;
      for(let k=0;k<7;k++){
        const y=k*28;
        box(0x422936,0,y,320,28);box(k%2?0x9a5131:0x8b462d,0,y+2,320,25);
        box(0xda894d,0,y+2,320,1);
        for(let i=0;i<95;i++)box([0xb96534,0x783e30,0xcc8048][rnd(3)],rnd(W),y+4+rnd(23),2+rnd(23),1);
      }
      // Worn leather, a linen hinge and two page blocks lifted at the fold.
      poly(0x462833,8,36,146,22,286,28,311,158,151,176,15,161);
      poly(0x2a3e3c,11,26,138,17,150,23,167,16,289,24,307,160,166,165,151,173,137,166,20,159);
      poly(0x42685a,14,29,143,23,157,23,286,26,303,157,161,163,150,170,139,164,22,155);
      for(const d of [-1,1]){
        const l=d<0?20:280,r=d<0?29:294;
        poly(leather,150,23,150+d*17,13,l,22,r,154,150+d*15,162,150,166);
        for(let j=4;j>=0;j--){
          const v=[0xfeefbf,0xce9c59,0xf6ce81,0xc0895a,0xffce73][j];
          poly(v,150,20+j,150+d*19,11+j,l-d*j,18+j*2,r-d*j,144+j*2,150+d*17,151+j*2,150,158+j);
        }
        for(let i=0;i<16;i++)box(mix(0xad6e38,paper,i/16),150+d*i,24-floor(i/3),1,128);
        for(let j=0;j<15;j++){
          const y=23+8*j;
          line(0xeed49b,150+d*15,y,150+d*45,y+1,d<0?27+round(j*.6):272+j,y+5);
        }
        for(let i=0;i<210;i++)dot(rnd(2)?0xeac986:paper,150+d*(18+rnd(101)),19+rnd(125));
      }
      line(0xbc8a50,150,21,150,157);line(paper,151,22,151,157);
      poly(0x882535,153,148,161,148,166,175,158,172,153,179);
      poly(0xd4472c,154,148,159,148,163,173,158,171,154,176);
      // A small victory wreath in pencil and watercolour.
      const x=87,y=80;
      for(const d of [-1,1]){
        for(let j=0;j<9;j++){
          const t=.25+j*.216,u=x+d*round(49*sin(t)),v=y+round(45*Math.cos(t));
          const dx=round(d*9*Math.cos(t)),dy=-round(9*sin(t));
          line(0x966032,u,v,u+dx,v+dy);
          poly(j%2?0x9b752f:0xc47721,u,v,u+dx-d*7,v+dy-2,u-d*4,v+dy);
          poly(j%2?0xedac31:0xffcc53,u,v,u+dx+d*6,v+dy+3,u+d*4,v+dy+2);
        }
      }
      for(let i=0;i<3;i++)twinkle(53+i*33,41-(i%2)*14,i===1?4:2,0xe39b1e);
      // A portrait from the care sheet. The first-place badge is pinned to
      // the page beside it, leaving the dog's own scarf or pendant visible.
      dogFrame(dog,'portrait',x,110);
      line(0xc99747,52,110,66,112,87,113,108,112,122,110);
      line(0xffda76,57,112,87,115,116,112);
      const ribbon=riku?0x057a74:grey?0x734176:0x165491;
      for(const d of [-1,1])poly(ribbon,119+d*9,121,119+d*14,136,119+d*8,134,119+d*6,138,119,123);
      oval(sepia,119,116,11);oval(0xf7b224,119,116,10);oval(0xffe18e,119,115,8);
      line(sepia,116,113,120,110,120,120);line(sepia,119,112,119,120);line(sepia,116,120,123,120);
      // Two anglers and, underneath each one, a round, emphatic zero.
      profile(194,70,true,true);profile(248,70,false,true);
      for(const a of [194,248]){
        oval(sepia,a,109,6,9);oval(0xffe7ab,a,109,4,7);
        line(0xa46931,a-13,122,a+12,121);
      }
      // Paw stamp and the pencil Sam just laid down.
      oval(0xb44827,257,137,7,4);
      for(const [u,v]of [[248,134],[253,129],[259,129],[265,132]])oval(0xc1592c,u,v,2,3);
      for(let j=0;j<4;j++)line(edge,267+j,151,292+j,53);
      poly(ink,265,153,266,137,291,42,301,45,275,139);
      poly(0xefaf39,266,149,268,137,291,44,299,46,274,139);
      line(0xffdf69,268,137,292,47);line(0x944430,274,139,298,47);
      poly(0xf5cf92,265,152,267,136,275,138);
      poly(0x312434,265,153,266,146,269,147);
      poly(0xa3a49a,289,50,291,43,300,46,298,53);
      poly(0xd86446,291,43,293,37,302,40,300,46);
      line(paper,293,38,291,47);
      // The leaf from the water is drying on the page.
      poly(0xa0602d,8,42,17,22,48,16,39,31,22,41);
      poly(0xffb42d,8,41,18,21,48,15,38,30,22,39);
      poly(0xffda61,9,40,18,21,48,15,26,29);
      line(0x994829,1,47,23,30,41,19);
    }
    // Riku and Grey have a transparent row under their paws. The brush
    // hanging below Riku's paws must not change the seating height.
    if(solo)layers.push(()=>puppy(46,dog==='shuu'?94:95,dog));
    else if(scene==='dive'||scene==='rise')floats(scene==='rise');
    else if(scene==='ledger')ledger();
    else{
      lake();
      if(old)summer();
      else if(night)legend();
      else if(scene==='pier')pier();
      else if(scene==='pillow')pillow();
      else cottage();
    }
    if(scene==='nap')layers.push(()=>{
      if(moving){
        gleam(182,90,72,0xffefb2,1.4);
        gleam(200,103,44,0xffdc90,.9);
      }
      const y=129+round(sin(seconds*2.9));
      line(ink,304,107,308,y);oval(0x9f3925,308,y,2,4);box(cream,306,y-1,5,2);
      line(cream,301,y+4,309,y+5,315,y+4);
    });
    if(scene==='star')layers.push(()=>{
      if(!moving)return;
      for(const [x,y,k]of [[109,47,1],[148,38,3],[253,75,5],[273,36,4],[43,73,0],[215,20,2]]){
        const size=round(2+2*sin(seconds*1.7+k));
        if(size>0)twinkle(x,y,size);
      }
      gleam(130,151,76,0xabe0f5,2.3);
      for(let k=0;k<24;k++){
        const p=(seconds*.84+k*.53)%1;
        const x=148+(k%2?1:-1)*(13+k*1.9+p*27);
        const y=138-4*p*(1-p)*(12+k%7*4);
        box(k%3?0xd1faff:0x75ccee,x,y,1+k%2,2);
      }
    });
    if(scene==='ledger')layers.push(()=>{
      if(!moving)return;
      // Light catches the prize. The ink drawing itself stays on the page.
      const s=seconds%4.6;
      if(s<1.2)twinkle(113+round(s*8),110-round(s*2),round(3*sin(s*2.6)),0xfffbea);
      if(s>2.8&&s<3.5)twinkle(257,138,1,0xffcf82);
    });
    const background=pixels.slice(),fixedSeed=seed;
    return t=>{
      moving=Number.isFinite(t);
      seconds=moving?max(0,t):0;
      pixels.set(background);
      seed=fixedSeed;
      for(const layer of layers)layer();
      c.putImageData(image,0,0);
    };
  }
  // BEGIN journal sprites
  // Generated by tools/build-lake-companions.cjs from the game sprites.
  const companions={
    shuu:{
      sit:[39,[0x110c08,0x280f04,0x2b1e0b,0x3c1704,0x4d1a04,0x402a08,0x53280d,0x553a0d,0x112133,0x0f3151,0x272627,0x52402f,0x113c67,0x1a4e7f,0x6b2b07,0x6f350c,0x724a0f,0x843609,0x86480d,0x9c460a,0xa94809,0xae530d,0x724727,0x894f27,0xa15627,0xa56832,0x785a45,0x8d674b,0x8b735e,0xab7042,0xa9714f,0xac8971,0xbf590f,0xcd6515,0xcf6b16,0xc97216,0xcf8b0b,0xdb6d18,0xdf721b,0xe1761c,0xde8907,0xf3ab10,0xcf6d22,0xdf741f,0xe17821,0xe77f24,0xeca628,0xbd753d,0xbf824e,0xde843b,0xe39145,0xeaac48,0xc79061,0xda9d65,0xdaa374,0xe1ac7a,0xeebc7c,0xcdb38d,0xe3ba91,0xf2c292,0xf6d2a8,0xf8d8b4,0xf8dcba,0xf4e2c9],
        "......5E.......................77......"+
        ".....5giH.....................FnZ7....."+
        ".....FLLbY...................ZbKW4....."+
        ".....Jy-JbW................7ZdH_mZ....."+
        "....1gy-zgYI..............7Zig___Y3...."+
        "....2WysywghJ.............gihytt-W3...."+
        "....Jtztr_lhYH...........WYbm-qw-n4...."+
        "....JszwT__WbK4.4EHFFE5.IXYOzyqx-o4...."+
        "....JtxqOO-NXLKFLLbXYXL6KXYNyNTszo4...."+
        "....JrxqNU-wLKWiccdjdccbKKLz_6Tt_o4...."+
        "....JrTmIO-5XbcddcdbjbbbbbHMzFOsTn4...."+
        "....JrzNHVHddXbbcibbddibbbXg66Om_n4...."+
        "....Jt_x6gbcbdbjjdcbbcdbjbcbXHNx-n3...."+
        "....7P__OccjcccccdccibbibcdbbW6xzO2...."+
        "....3Jy6ccbcccbbcdjddcWbbbbcbbXmyJ3...."+
        "....5WLcccccdonbcdjddccbnhcdccbWLK5...."+
        "....5WXWcYhd__zybcddccczzybhbdbbXH0...."+
        "....GXbbbcdn__zzodcXbht___xbbbdchW5...."+
        "...5KbbbbcchrzzzycbXbYz___nbbbcibXE...."+
        "...IJXccchhYYnz-zbbXbYy__hbbcididLEI..."+
        "...5WcbcdYXIILXrWbcbhWgtXWWXddcXcbJ3..."+
        "..3WYbcccY0M003LWWdbcWLK00B2EbbbbYYL..."+
        "..FJWbXbY3MQ0S0ELccdbbL40S0v5YbbbdWL4.."+
        "..7bhYYXX4-S000EccccXbY0002-SLhcdibWG.."+
        ".ELjXYotyS-S606FichXdcc000E-VyzuiXWWW4."+
        ".4JWXXxyz-QvEH3WbhbbciiF4H4-gzzzulWKH5."+
        ".5GXnyzzzzxUF3JujnnnnnybF4VoyzzyyuhX7.."+
        ".HLixyzzzyyyzt_yz2010ByxryyyyzyyyyjhK2."+
        "..7WWnyzzzyz_y_zA0BAA0_y_uyyyyxyyhXK5.."+
        "..2Kgzzzzzyzyy_zB00000_yzuzyzyyyzzWJ5.."+
        "..5ELryz_zzzxzz__Q000ByzzyxzzzyyoX46..."+
        "...24LyyzyyzUyzz_zS0wzzzyyVzyy_utWJ...."+
        "....3JLntyyzyRz_zyt2ux_zz2yyyxtnLI7...."+
        ".....3JLrt___vAxsm202qqv2zyyysrLH2....."+
        "......03Nrtxw__SQQwywSSRzyxsrPH10......"+
        "......090Pmrrssszz_---sssstqm1080......"+
        "......09CAMqNrsrqqtwstPqrTqR08990......"+
        "......09CCC0BmmTrlmmqqqmmP08D9982......"+
        "......H6CCDC99AQRTmolMQB89DDC98FI......"+
        ".....1JJ19C9CCDDDC1I0CDDDCCCC96KJ......"+
        ".....1KXL299DCDDDD2p8CDDDCCC91JWK......"+
        ".....IKhLJ28DCDDDC2f8CDDDCCA6LXWKI....."+
        ".....HhWbWrTR99DDC2a8CDC88RmmYhXWI....."+
        ".....JcdcxytssV8881L0880qqtuxoibbH....."+
        "....7XbbXuz_wysqm5NG7PqswxxzzbbcXK5...."+
        "....4LcXbuz_zzyw2kkpePyyzzzyyzYLYK3...."+
        "....4Wbcco__zzyvakupka2zzzyztuXbYK3...."+
        "....4ibci___zzyvaefkfJ1zyzyzybbcbb3...."+
        "....4hccirx_zzyvZWefWW0yzz_zxcibYb3...."+
        "....4Lcibd_yzyyy7eLFWIwyzz_yihbcdW1...."+
        "....4WbiijryyxzzyM522szzzzy-hhchhJ1...."+
        "....3Kbcjicyyxz_zytsryzzyzoncbbYhH1...."+
        ".....Hbcibcbywz_z_zyyyy_xybhcchLhH....."+
        "....3HYWbjcbWst-uz_zyyuyuyXchicbXE2...."+
        "...FJHWcdcdcWos_u_tzzysutTXicYccJEJH..."+
        "..6XW3KdiccccgMrrytt_wqqTYcbbcbXJFYb2.."+
        "..bbWJHYdbcccWKmqrzswtqmJbcjcXcWHLbbZ.."+
        "..XcbJ4LcbbcdYLFqrrqrqmHLbciccbL1WhbW.."+
        ".EXhXKEWddddccLLFqrmqT7KYdciccXH4WddYE."+
        ".3WibLFJdcdcdcdL1Ommm61WhcdchXX4JXdciE."+
        ".4cccXHJbbcccdhL1PTmUP1KdibcbXW4JbdiY6."+
        ".4WbbXL4KcidcdYJ1TmPmP3XdcibbYLHLbddK3."+
        ".3LXbLK1JdijdcbK1mqPqm3YhhchcbLHLbhWK3."+
        ".5JWWLKEHYjhjhbW1mmqqm3KbcidbbJHLLgLJ5."+
        "..JLLLJJ3Yhhdhhh3TqPql3XbcijjW3JWWLLJ.."+
        "..EWKWKK3Yinbxon3lqPqP1XphnonX3JJWLHI.."+
        "..0JJJJK4inuxuyn4TmOlP3YruxouX4JJKJH0.."+
        "...5H6FF1nyyyyyx6PTITJ4xx_yyxP36F4J6..."+
        "...56rsqOu_zyyzy3NTIOI4zzzzyxmPmrqF7..."+
        "...1wqxtTm_zzyzy2IIEII5zzzyzzqUtxtu2..."+
        "...1ywxNPyz___zyQGI3FEqzzyz__ysqyTu1..."+
        "...1PmmM6zyw_yrzR20.00t_wwzsy_MPs7P1..."+
        "....7MM65_lyztzzQ....2szywz_lz6FN35...."+
        "........2q6yySrs6....2NstV__6m1........"+
        ".........G3PPFNF2.....2NINll35........."+
        "..........00000.........01100.........."],
      back:[33,[0x231802,0x2e1603,0x1b100b,0x1c1f1b,0x2c170f,0x391404,0x3c2407,0x4e2005,0x5f2506,0x6b2809,0x5a310d,0x554307,0x663609,0x6a3816,0x122331,0x162c47,0x173758,0x222433,0x1f3951,0x624636,0x1a3e65,0x224773,0x224d7c,0x2a598b,0x7d3308,0x7b3f09,0x87400b,0x98460a,0x844315,0x924e14,0x84522f,0x925330,0x976339,0xa3490a,0xa6510e,0xb2550e,0xa54e15,0xa85a15,0xb65a14,0xb36429,0xb07945,0xa8784c,0xb88b5c,0xc05d11,0xc76716,0xd36d17,0xd5721d,0xdc751c,0xe17a1d,0xdf7c23,0xe67f22,0xbe824e,0xd69051,0xe29146,0xcd9864,0xe4a461,0xd4a87b,0xe4ba88,0xefb77a,0xf1c18c,0xf1cb9b,0xf5d2a5,0xf7d6ac,0xf8dcb5],
        "..........................15....."+
        ".....jjB.................Djn....."+
        "....Okllc...............hmmm8...."+
        "....QlmljT.............bmonm8...."+
        "....nkooliP...........hmlnni8...."+
        "...0ilmlmjiT.........bjklnkli1..."+
        "...0jklolmkY0.......5jomllnkh5..."+
        "...1ZklmlllhCRXZXRa7Ohmllnnlh5..."+
        "...1iklklllZjomllkommXnklllnh1..."+
        "...1XlllmomomllnlmlmllkhlllhX1..."+
        "...0ZnomnmlmmllljjmllooojmmYX1..."+
        "....QYhhomlomlmmllmmmommmchX9...."+
        "....9RjmmmmlllmmlmlmolllmjXX8...."+
        "....7bmmmomlmmmlmlmoomlolkkO7...."+
        "....TjommoomlmlllllmmlllmljZ9...."+
        "...ChmnlomoolmommommomlklomkX2..."+
        "...RiZlkllmmlmmmmommmmmmmjnkZR..."+
        "..BCjllkmoommlollmlmmmooommkZO0.."+
        "..7YhllolmmojmmlllolkolmlojkYiC.."+
        "..QYmllojmmllommmmmllkjmmlmkZXY.."+
        ".A7imknjmllkoooolollllkjllmklY86."+
        ".6YkZjjllljlkoomllmmlmlojllkoiA0."+
        ".CZZijjlmmlmoolommllmljmojlliZYB."+
        "6QRZjmijkjkjnlkkjnlllllilmjlXXX9."+
        "..1XkchjjRjikYkiZmlklcjZZliXYX4.."+
        "..PRYcZjYihX644444444XRZRcZZYXO.."+
        "..1PchZXXZIFKMMNNNNLKEEDSXXXZRB.."+
        "....XXRDIMMMLNMNNNNMMKKKIARRP...."+
        ".....6AGGLKMFIIGFFFFFKLKKGD6....."+
        "......EGGK22bYjihcchi14IKG3......"+
        "......GF6aijmlkljiRdijiZQFH......"+
        "......3RZmjllmndX9uSUVhkhZH......"+
        ".....3Tijlnlnna-g--y_-uQcZY2....."+
        ".....SXijiknYXu---_zz_yy4ccT....."+
        ".....bkjkklazfz_---z__zyyWic6...."+
        "....5bjkhkkq-____-_______-6h7...."+
        "....Rhjklkiy-z-z_z__-zz___ybO...."+
        "....YkniklD____zzzxzxyww_zyXY6..."+
        "....cZhjj7y-_-_zzyrrnnnt-zzJc6..."+
        "...AhXljnyy____zwynkhbinzyzJcQ..."+
        "...8hill1yu_____rrkZ9bikntxxAO..."+
        "..0YXjil7wzzzz_xrkiO8OXjlqxwCa1.."+
        "..0a7jom8u-_yzzxriY5RXOinwyU7Z5.."+
        "..1YOlolku_zzz_nrnX7XXRjntxUhR5.."+
        "..1Tklll8fv--__tnkY8XXRhhttTl95.."+
        "..1Anolk8vs__zzyikjTYXRiZq5iia1.."+
        "...OnnmkiVzvxzzyrlhXQQRXQYcljY6.."+
        "...Onlnki9syytyzxzhZR155ZiillZ7.."+
        "...9Zmlnkj7pvyv--wiYRRRiiljnnX5.."+
        "...8YhmmliOAWsv---rrZkikllljjX5.."+
        "....bnnmlkcSpszvvyxwhnllknmjjB..."+
        "....bnnnlmkRpeuusxssqrnnllmkh5..."+
        "....7innkkjiX97sgpgsOoonllmoY5..."+
        "....6bklmlmlZReUUWDXjjmoklkcO...."+
        ".....QkillomkRDWepThmklljlja6...."+
        ".....PcikmmljY5UfCCZlllllmcP....."],
      tail:[24,[0x150f05,0x221005,0x251b05,0x242516,0x331304,0x311c03,0x32290b,0x401004,0x4a210e,0x592609,0x53390e,0x534712,0x443622,0x51481e,0x6d2f08,0x7d390e,0x8a3e0a,0x95430b,0xa14a0c,0x6e4525,0x6b4c32,0x78402d,0x845233,0x727222,0x886a43,0x8b7d44,0x9d5b38,0x986b43,0xad4f0c,0xb7570e,0xb75d13,0xb75d18,0xb16529,0xc86213,0xcd6919,0xd56d15,0xd7721d,0xe0771d,0xdc7d27,0xe88328,0xe58632,0xe6903d,0x976c4c,0xab855c,0xbc9768,0xd49863,0xcfa576,0xe89a4d,0xdf9e62,0xdca16c,0xeba16b,0xeeb372,0xe1ad7b,0xe0b787,0xeeb37c,0xf5c17f,0xefc38e,0xf0cea0,0xf6d1a2,0xe1caaa,0xf4d4a9,0xf8d6a9,0xf7d7ad,0xf6dcb7],
        "........................"+
        "..........N4JA6........."+
        ".......PhhhRKxxL0......."+
        "......KMvvyyuyyvi.2....."+
        "....2hvvvyyy_wy_-368...."+
        "...8v_vwvzwzv_vyz_Ki4..."+
        "..DCwzvww_pwwwyyvzwyM..."+
        "..Ckw_yz_yztw_zywyyyx6.."+
        "..LuwsupldcYewt_yyyzxB.."+
        "..gzzcuedZcYYcfpyzwz-O.."+
        ".AQw_ecdbSTcUace-pw_-g.."+
        ".FkstebUYSGXSacbfwy__OD5"+
        ".9o_ecYXUH8GIcaaaf_zzR-5"+
        ".BQwfcaUIFF9ISYYaczwu-q2"+
        "..JlfabXXSGE1HHfYc_vv-j2"+
        "5.1oeYYYYTIG4HSfSffwz-n."+
        "ZE474ZTXTIGG4IYHaew_zz0."+
        "bXbbZUS9GGG4GVSXdar_zi3."+
        "ZabbbZZU7GE9HSSeaXmvrJ6."+
        "ZdbbbbbbS49GIUYXXXuqngg."+
        "bbbbZbbYaXEISYSYSmnryr2."+
        "bbbdaYabbYXFSTTTnjrrr9.."+
        "bdbbbbZbbaZXHSISWjn821.."],
      sleep:[196,[0x060401,0x140401,0x131105,0x210701,0x300b02,0x271a06,0x292903,0x2e2b13,0x3f1103,0x4e1604,0x4b2606,0x483c05,0x492b15,0x464313,0x4d3d2d,0x5f2005,0x6e2506,0x6d3009,0x6f3a0a,0x695308,0x69371a,0x70441d,0x6d671b,0x6d4931,0x843006,0x8c3f08,0xa04508,0xaf4c09,0xbb530b,0x853c17,0x8a4f20,0x9f4e19,0xb85a17,0x885430,0x9e5e32,0xb46b36,0x9f714b,0xb97b49,0xa37b5b,0x988875,0xbc8c5b,0xbd9f7c,0xc65c10,0xd16212,0xd76b15,0xd76f1d,0xdf7019,0xe4761c,0xe67c23,0xca7e4b,0xcd8e52,0xcf9562,0xea9545,0xe39a5f,0xecaa63,0xd7a476,0xe7aa79,0xefbb7f,0xefc190,0xf5cda0,0xf9d4ac,0xfad9b4,0xfae3c0,0xfbeed1],
        "...................................................................................................................................................................................................."+
        "...................................................................................................................................................................................................."+
        "......................................................................010134B......................................................................................................................."+
        ".....................................................................MHHFFFFJ......................................................................................................................."+
        "...................................................................24QjmjmjWO42....................................................................................................................."+
        "..................................................................MBFWjjjjjjT45....................................................................................................................."+
        ".................................................................2FjjjjmjjjihhW00..................................................................................................................."+
        ".................................................................6FjmjWQPRWihkg02..................................................................................................................."+
        "................................................................BMVmmjZUHGPkili2D..................................................................................................................."+
        ".......255522..................................................25RmmmTy_tFGkklgAA20................................................................................................................."+
        "......2484446.................................................B14RjmqTx-wKFllihWO81................................................................................................................."+
        ".....29FWjjjRB200............................................2IjijjWVx----_PjikihI4................................................................................................................."+
        "....13TPhjmmW98326...........................................2FgihjVGw--_--GWhiihH3................................................................................................................."+
        "....13WWjjjmgQRRRWM..........................................6FgihjWVu-__-_bZghlhF8B................................................................................................................"+
        "....21WghjklhhllmWI625.....................................0BB9Wijjsxz_--___vWSigOH600.............................................................................................................."+
        "....21WgjWFOSkkkjWVVOJ.....................................0APjjhjWx-_wxy_-_yYQjhhW402.............................................................................................................."+
        "....23WWWVHYWglkjjlljVA20..................................0BgkjjjYz-_uvvx_-zUQlhjW80..............................................................................................................."+
        "....23WSRozzY9SiijllmW8306.................................28gjjjWXz_zrutwy-yIPiiih40..............................................................................................................."+
        "....21SSRo-zbXZhjjlllhVVQVB62............................265AgkjmWXzzyrruvx-_ephhihGAD2..................6AAAAABABBBBBBBBBBAA6......................................................................"+
        "....21WWRnz__-wGQgmljjkklgF86...........................22APRjjjjPLwyxorrtv----RgihhiI20................JFGGGGGOOOOOOOOGOGGGF95....................................................................."+
        "....23WgRZy___zttnjljjkklkWRUJ5...................66522566Fhkjjijttxxwooruu--__QghighH25....56666666656.MWWWWWWggggghhhhiggWOHM.........B666........................................................"+
        "....23ghWnzyy__-zUGlklkllllkP520.................248853315GikjlhWz-_zwonput_-__QghihgH3202JB8998448889HJHWhgWgjjllmmmlmllmjPOPPPPQQQQQPPF432........................................................"+
        "....23ghjt_xvwy-zaXjllkllklkQTLBJ................BFGGFFF94OiiklSVy-__uZZorrvwz_QgihhhQI513AHOPPPPQPQQRRQRghgSimkjmllllkklkgPPQRSSSSSRRRRO9FFJ......................................................."+
        "....24Shsz_xvuuz___HRlkkllllilhj96.......133333334PgggSPOGQlklkSOu___uZYppnrux_QSiiikhgA1ThRWWShhiijggikllkkkkkllklllhgSSghhiklllmllllliiiiW933333335..............................................."+
        "....24Shu__xwvtxzz_TWjkkllmlihhjPJ.......8FGGGGHGFQhgWWOOGRlilkSFu___uYYueZuuxzVWjkkkihA1IVQRPQgjjhgRSklkkklkllllllmmigghjihhhlmmllmmlkihhiRGGGOOOOOJ..............................................."+
        "....24Shs--ywvttx__xvZWkkkllihhiSPB20202BPRWWggggSSggWQ9OGRmilkR9txtuuHHnUZruxzusqilkiiFAA4HgRWjkiikjklkiiikkkllkllkiklkliklklmmlikklmihhiiiijkiikkjP622200........................................."+
        "....23Rhs--zwwupw_--_YGkkjlkikihhQI833114GghhhghghihggP8GPRlkmlQ8txZnvG9UIZruxz__qimlljPWH0AihjjkkkmmmkgilkillmmlmmhSkmllllmmmmllkkkllkkkkkllllklkilO331335........................................."+
        "....23Rgr_-_wwupv_--_YGjijjihiiigSVHFFFGGOghigghgikjhSP4GjjikkiQ8tztpwFGUTZrux_-_jhmmjjQgH0AggjiilkilmlhllkkkmmmmlmmjkklllllllkkklmmmkikkllkkikihillSOOOPQQM6......................................."+
        "....23QSqy--wvubYOU____VOhjjljgggRF8ShghhhihkRSkkkhPRSQ4GjkhiikQ8f_zwuFGHGUruw_-_WimmmlSgH1FggggkkikiklllkhilkkiimklmmmlllihikkkkkhggklhgiklllllkkiikkkkiihG1110...................................."+
        "....53QWoy--wutnbVY_z__GFmljjhgggSPGgihhghkklShmkjhSWSR8OmighijS9u_ywoHTFGTruwy-_WimlllSSO4FQQSgkkklikmlliShkkkkllllllkkllliklllkkllklmlhillllliiiillkkkikkQGOGI...................................."+
        "....23Sgqsx-wttebYVxyyyGGjhhggghSSgSilmkkikkkiilkijjjRQFPjgghhigOw-tnPtwK9Unron-zWhlmkjSSQOH4OWShjkmikklkkhggklkkkllkiiiilkkiikllklmmkmmllllliikkkhlkllkiihiikkR775................................."+
        ".....6RWjjw-xuupbXTyzyzT9QgghhghSShhilllllkkkllkiilkjPPORiggighhWwzpnY_xF9TVZVV-zWgllkkSSSRP1ThSgjjihilkklkgSkllklkkiiihikklkilkklllmlllmllkkkikmlklmmmikkiklllW4832................................"+
        "......4OWjw-xvtpbUYC7czwvWOSggSShiihmmlllmmSgmllkkkhhjjjSSliilO99t____F9FVOHoy__zVSjkjkSSRRQ0HSSRSghkkiikklllkiiklklkkkkklkkklllkkllkkkkkkkmmmkiklmmmmmmlkiilllkjjjW600............................."+
        "......3GWjv-ywupbTV30a-__Z9QggSgkmkhmmmllmmhilklkkiggkikhgkiklG88t---_88GPG4e___zVRjjjjSSRRQ0FWSQRRgjkkkkkklmmkhikklliikklliilmkiikkikkkkkilmmklllkmmlkkihhhlmlklkkg135B............................"+
        "......3Ggju-xuuoZTV4Cx-__Y4QggjmmlmhhmmllllllllllkhhhkilikkklkgWWnfae_F8FFGXuz__zVRjikjRSRRV08HOWRQhklmlllkklmlikllllklklkklllkkliiiklllkkkkkkkmlmmmmiiklkklmkkkiiigIUVH6..........................."+
        "......3Ggju-pVobYTUFf-_-_U3TShjmmmlhSklmkikllmlllkiikikikllkkimmmSF8T_K498UxxxzzzVRjjjlQRRRP1318SSSgllllllkSgllllllkkkllmllmmkhklighklkkkkkkikkkllllkkkkkmmmliiikjhhhiWF4J.........................."+
        "......3GWjr_uorVYOV9CXwcbWPWklkkkklkhilmhSikkkllkikkkkikklmkklkkikkkkjQRQFFYuxy_uFGhjjjQRRQP3TPPOPShggikkllkklkgghhiillkkkkkikmkkikllmmlkkkiiikkiikllllkllkkkkkkiiiiijjVTs.........................."+
        "......3GWjozwwvYYTT938r8FgmllmklkkkkmlklhSilkkklkiklllllklkhilkkkklkkhhlQ844n_y-p8FSihhgWQQP4QSS48PgSSkkklllllhSSSgkkklkkkkiillmmkmlkkmmmlkkkkkkikklmkkmmmkkiikkklllkkkijqs........................."+
        "......3Ggjn_xwvbVTT98CrHPhlkkllkkikmmlklhShlmkilkikmmkklkkiikkllikkilkkkQ9FFpxw_b8TRgSSgSRQP4PSSGGPQShkkklllkkihighiiiikllkkkillllkkiiklmmklkkkikkillklmlklkiiiklllllkkhhRW........................."+
        "......3Gghj_xwvrZVVGTFLmllkkkklklkjklkilhShlmmklkklkkkkkllmmmklliklkkkkkhhjjVKXxo9PSgSSSSSQP4PgSShQGRiiklllkkkllkiighkkkllllkklkkikllkkmlikllkkkllkkkmmlkklkllkiiikllkihkgSWJ50....................."+
        "......3Gggn_yywusVOHTHTlmkmmllklmlgSmmllkikkkmmiilmikllkkmmlllkikklllmkkklkkhQVpsHOSRRWRQQPP8PggSgQFQSiikkkmliilmlmgRkkllllkkkkkklkkklkkkkkkllkkikllllmilliimliillklkllkiklSH8A....................."+
        "......3GWgn-zyxvvnb8HWhkmmllllklkiiiklllkklkllklkmlllllkmmmiikkkkkklmmihklkkkkhAK9ORRRSQPPPP8PgghSF8SSSSShklkhhklmkgSghkllllkilkkkkiklhgklkkllmlklmkkllkkkkikkiillmmiillkkilkgRA0..................."+
        "......19Rjn-zyxwvsv3VmkklmlllllkkkmkikiilklllkkmliimmkkmqmllkklmklkklkihkllkkkkF8FORSRRQPQQP8PhhigF9SRRRRShkkhiklmkhgSilllllkiklkkkkklihklklkllmmlkhimmlkkkkikkikmmlklliikkllmR10..................."+
        ".......BWjnntxwwuUYTgkkklkmlllkikkllkkhhkkkllkkllilmmkkmmmlllilkkklkkkllkllkkkkhWWWQWRQQPQQPPWhhhiRQOGQSRSghiiikmlikigilllkiiikkkkllkllkkkklkkkmmlihikllkiikkiiiiklllllkhillklgTI62................."+
        "........ZWjQoxxwuF8jkkkkklllkkkmlkllmlhgkkkkklkklmmmlkiklkmllkklllkklllllllkkklkklmOPPPQQPQRjihhhihi98QgSgggikiklkkllikkllikkkggkmkhillmkklkkkkllkllkikkkkkkikkkikllllllkkkllkkli10................."+
        "........69RWqwxaePOjkkkkkkkiiikmliikikhSkkkkkllmmkkklkkllmlkllkllklkkkkllmlilkkkiikWWWhRQQSihgSghhggPPQORSSggillkllkkhhhhkllllgjmliikkhikkikklkilkkmlSRjjjkkmmmkkkkklkllkkkkkhhhhFJ................."+
        "........28RRWrw8HggiikkmkiikikikkkkkkkgSkklkkllmmikkkkkkkmliimliiklkkikkmlkikkkihhilmlljSQRhhQQWghSRRRPFQSSSSgijkkkigSgSSgkmkiiklkkllhSggggghmmhiklljgSjjjikmlhhkkkkklmmhkllkkgRSSQA2..............."+
        "........18RRSns8GhhiiiklliklkkkikklikkhSklmkllkllkllllkklmliimmkilkllkklllkkiklhgghklkklgQRhjWRgghRQRSO9RSSSSShilkihSSSgggkkihlihilllgRSSSSRSmmghkljjjjkijkikkiikkkkkmmmiklllkgRRhWF5..............."+
        "........18QRWjo4IhhiiiiiiilklmkkkkkkiihgklmmlkllllkikkiklmlklkllmllklkllkllkkkihhihklllihggjjjiggSQQPOOOSSSSShhhiliSSSRSgjhhiklgSSijhSSSggSSShiRSSSlkkkkjjjiikmkiklkkkklliillhihWSWIHB2............."+
        "........08QSWOPOWihiiiihikllkkkkkkiiklkkllhgilklkmmlklmmkilkkkkkklkklkmmlkkkkiiikiilmlkkikjkjijjgRSg83OSSSRRhmjgghhhSRRRSmmkkmgSSRRRRRSSRQRRRQQQRRQhklkjiijkiiikmmlkiikklkiiiiiiiWPPQ30............."+
        "........2BPgV3HghhiiiikkikmliiklilkihghkkklklklmkkllklmlklkkkllliikklkllmmmkiklkklkllllkiihiijlljhijQQQOQQQRSjjhhghjgRRRSlkghkSSSSRRRRRO98999FFOPRRgjkjhgikjkiilllkkkmlkkmlhhiihijgWW46............."+
        "..........BQI1HghhikikmlikllikkklmlihRgkkillllkllikkkiilkllkkmmliikiikiilmmhkilmmmlmmlmkigSRgjmklkkkhkQ3GPQRRRhliSgkkSRRSSgRShSRPGGGGGQRPOOOOPQWWQQQRSSRRhlikkklkkklmmmkkmlhihiiikkig86............."+
        "..........6IP9PhikkklmlkikkkllikmliihRglkkkkklkllkkikikklmmkkklkkkkiikkkiklikikmlkkmmmlihggShklkkiklghRGHGORSQhjhSgimgRRSSggSgSRO94444QmlkihiikmhQPPQRSRRhkkkkllllklmmlklmlihiiijjiihOAJ............"+
        "..........2AQShhkklmllkkllkiikklkilkgSgkklkklkllkkkkkklmmliiikkliikkiikklklikkiklmkikllmkllkgSSggkkjgSSSG4FQQSRRRgSRRQRRRRgO4489RihhiiiiikklkikkkillllkSRRRghkkkklllkkklikllmjhghimjRhSP2..........."+
        "..........29QSgikkmmmkilkklkiiikllmmgRgliklklkkkkkkkkklmlikklillllkiiiklikllkkkkkllkkilklklkigggSgkmRQSQG8GPQRRRSSSRQQRQRSSOFF49WihhhhiklkklllkkklllllkSRSgghllkklllkllkkiilqjgghiljSRSP3..........."+
        "..........29QRgllllmlkkkklkkkiijkmmlhSgliklkliikkikklllmlllkkiklkliilkklkkkmmkilkklmlkmkllllmlkhSSggPQH9OOGOPRSSgSSRQQQQQGGQhkSWiiihhiikllmmlklmmmkllllihiljmjhkklklkllkkiikmkiiiiilkRSH2..........."+
        "..........2FRQhlmmkkklkikkiiikjjikkkigglkklmliikkiihikikklkkkkikiikiklllkkimmkkklkikllllmmkklllkgSRRQQ80HQOGORSSSgSRQQRRQ48RkklkiiiikkkkkmmmlklmmlkkklklkkkllSQkllkklllkkkihhkmljhhllhgH3B.........."+
        "..........6OSgmlmkkikkkiiikkikjkjilllhhllkkiklkkkhrwwwwwvmkklmiikkkikkkkklkklllllmmmmmlklllkklkkkjihSPGA8GOPQRSSggSRQQO9HSShilllllmmmmmliikkkkmkklmmmmmlkkkikkklkkklmmlklkkihlllkihillkSSJ5........."+
        "..........MQhilkljikjjkihhhhhhikklmllhimkkijlkjkkSu____-yjkkklkliklkkiklkkkklkklmmmmmlllkkmkgillkkkjWOOQ4FOQRRSSgSRRQRP89iklllmmlklmmmmlikkllikikmmmllmliikkiklkgkllmmmklkikikmkilhhmkhgiH10........"+
        ".........JUSijikkkkjjkimqqqqqqjkllmmlihkkklkkjjkmtwyyyzzxsmklkllkimmlkmmkikkkkkkklllkkmlkkmmhkmkllkjjWSROPPQQRSSSRRQRGQRQkkllmmmkklmlkkllkkkkkikklmkkilkkkklkikkhkllklmmiikkkklkkmkkkhhggH32........"+
        "........28Phhggkklljkliqzzyy_yjhmlmmlkShkklkkkkgm-_yzzzzy_qikkkllkmkkklkiikkkkkkkkllkkllkklmlllkkljikjhggSG9ORSSSRRRR1FilmllmmlkklmlkiijkklkkkklkllikkkkllkklkkkmlikikmmiillkkklmmllhSghgI15........"+
        "........18QhgSSklkllkkiqzzzz_yjimmmmliSglkkkkkljn_zyzzzzz_qikkklllkikkkkikkkkkkkkmlklkkkkllmkikkiiiijijhhhH8ORSRRRRPP8TkllmmmmlkklmlikjihlmlkkllllkkklkkllkklkiklllkiilmklikkkilmmkkihgSgP37........"+
        "........18PQgijikklkhmxxxxxyyy__jkmmlhRhlllkjhq-_yzzzzzyyzqkllkkklmlkkkkkkkkkiiggmlikkkllkkklkkigijmmllhghhhW3OSRQP43hghlmmkiillkiikkklllkklmmmmlllkkkkiikmmkkkklkkkkiiklllmlkllllkkkmkSRP9M........"+
        "........1APQilmkkklkhm_yxxyyyzz_gjmmliRiklljjhq-zzzzzzyyz-qillllkkmkikkkkkkiikikkllkkkklkkikklmigiikligSSgRRQ4ORQQP44ighllliklkkkkikkkllllkmmlkmllliikklmkkmkllklkikkkiilmlikkklkmllhkkkiOOP52......"+
        "........1APQiklllkklkkswxxyyzzzzuujmliSkkkkjjhq-zzzzzyyyywmikkkkklihikklkikkkiikkklklkkjghilklmkRggggSSRSROFGPQQQGPA8kiiklkiklllkiiikllkkllmmkilllkkkikmmkiklkllmmklmkiilmmhilkikllliRikjRQP30......"+
        "........1FQRkkllkkklkkhszxyyyzzz-yjmlhSklkkkkhq-zzzzzyyzvjkkkkkkklhilmlkkkkkkikkkkklmkkiShiklkklgggSSRSRRP94FRRPQ4FHHklkkmlllkmmmlkiklkikklklkkkkkklkiklkkkklklllllmliikkmmkkkkiklklmOWjiigV32......"+
        ".......DIPSikklkklliklkqxxyyzzzzzwhkkhSkjjjiihq-zzzzyyvssjjjkkkklklklkikjljhkiikkiikkllmlkiiijjhlhghSSRPGHGGPQPPP39giiklkkkmmmklmmlkkkkkkkllkllikkikkllkklmlklkllkimkkljlllmmikkkiikkggiijiV31......"+
        "......0ARghmhSklkkllkjlihr_zzzzy_wikihRShghghgq-_zzzy_rSiikikkklkkkiihijlmiijkkkihklmklllmkhgSRSmkSSggQ84FPOOPQPQ3AjkklklkmmlkmkiikkkkkllklllllmmmmllllkkllllklmmkilllmmklllmhhkliilkhihhjiW41......"+
        "......1FRgimSRkllkkkjjikhq-zzzzy-xhkigQRhhhhhgq-_yyz__shhikjkihhiiikkkjijlkkkkkihhimmkkllmhgSRRgllSSSSRH9GOOOPQPO1FilklkllmmkmmkhhkkkkiShlklmlkmmlmmlklkllklllllmlkkmmllkmlmmihklkikkikgRijW43......"+
        "....6BFPRRghghlklkkjjjijjqrvzyzzvshiigQRghhhhhmsryxvvqmkijjlkhiiikkikkkjhklklkikihglkiklihhhhijikliigSRQOGGFFQO88GVkkkklllmllmkiijkjjkhRimlllmllkkllklllkkklllllkkkklmlkklkmmikkklkikkkSQjjWHHJ....."+
        "....54OPQRShikkkkihkkihjkkhnyx__gkkiigQRhhSQRhjhj_xsqhjkkkkjlllllkkllkkkkkkiihkkllhilkikikiikjjkjklmlkihggQ88PH11giikllkkllmlkijllkllkkllllllkkkkllklklklllmklmmiklliklklliklklkkkkllijgRhjjWQA5...."+
        ".....BAAFGQiiiikkjkjjiikkklmoozzjkkiigRRhhhSSghhhqnjjijjjliiilkllkkkklijkkkkkikillikliglklkikkkkjkkklkhgSgO49PH11ghlkhklllllkjiikkmlkkkklllkkikkklkllkllmlikllmlkkkkklmijlkilkklklkkliiigWWWQQ82...."+
        "......2258Okiiijjkllikkiklkhijx_hiiiihRShhhggggggRQQRijjkljhjklmlikkljijjkllliikikklkihlllkkkkkkklkkkgSSQF89HPH11gimlgkllllkklkiilmkiklkkllkkkkkkkklllkmmigilllkkkklmmmihllklkkllkkkiikjiRQQQR30...."+
        "......06IPSiijijjjiikkikkkhgjmrugiihhgRShihSSgSggSSRgjilklljjillkkklkjjkiilikiikikkliikklmkliklkkiiihSQQP84HPPH11hillklkklkkklkiilkiilklkklllkkkkklklllmlkklkllkikllmlkkhkklkkklkkkkiikijSQRRR12...."+
        "......1HSghiijiijjihkkklliSSSgSghghgSSRShihSSggSSSSSgiklllllkkkkkljijjjjjkkikikkkklkiilkllllikkhggSSRSQFHFFPPPH31ikjikkkklkllklklkikklkllkkllkllkkklmmlkklmlkkklkkklkkkkihikkkkiiiikkiiikgRQRR32...."+
        ".....BHPRgkkhSgijikikllkkiihRRRSgggRSgSSihhhiSSSSSgggiiklllllkkkkhWWghiijjljmmmqvqiklkklkkkkllgSSSSRPHO839OPP49PHSShiklkklllllllikkklklllkkmlkkllkkkkkllllkkklljikkkkkkkkhhkkkgRhjikkijihiSRRR32...."+
        "....0BQQRkmmSPSiijkkkkkkkllkigRRRSSRghgSSikllRSSSggghhikklmklkijjA34HjjivxxxxxyxxsikiikkiijghkhgSSRSF4HG38OPQ18SRSSikkllkmklmlmihkkkkklkmllllklllkkkklllkhiillmhglkkkikkkiilkkgRgijijilSRiiSRS32...."+
        "...B4HQQSimjSQSijjjmmmlklllkljgRRRRRgiihRklklRRSgghghiklklmllmmmj100Fmgj_-______vmllmmmkiijgghggSSRQF4GO4FPPQ18SRSgiillkjmklkklggkkkkklllmkhilllmigkllllkhghlllijlkkkikkikklkjhSSjjjjjjRQijjgS32...."+
        "..BJOPQRSRSggghikjlVVjkklkkkiigRgSRRjiklillklgghhghggRQgiljljWPVP4AHRljrzyxyyyyywrssvxshiikjghjhggRQPHFFFPQQQ18SRRghhjhgjkiiilkSgkkljhlllmhShlllmiSklllklihhiijkkkkkkkikillkliiggjikijjRQhimkg32...."+
        ".5APPPQQQQQgghiijjm83GhmlkkiigRWRgRiilkklklkklkiihRGG39hkmmmj30009iiivzyxyyzzyyyyzyywhShhjijhmmmhgRRRgG4QRQQQ18SSgSghgggjlikkihikhkhgggllkigghlllmlkiilkjljjQgjilliikggkiilliiijijkjkiiijiikli12...."+
        "..BJIOPPPPQgghjqjjmHFTTVllhjRVPVSSShllkklklkklkjhiSQV14TPTTTTF8AFWmqnvyyyyyzzyyyyyyywqqqqjiihghgRSRQHPF8QRRQQ18SSggggghjjhhihhhhhghgSggiikkhSgkllllgRRhlkkkjRgjilkilgghkkklkkigShkkkkiijlkklmk46...."+
        "...655A9FPSShgmxsqqjV903VqjW9435hggglklimkkllghkihggW00000000Wjlllqyzyyyyyyyzyyyyzyyz__-_nghgRQQQQRP489GQRRQQ14RSSghgggggSggghhggSRRRRgghhhgSghlmllSQQSkkkkjgghjkkkkSilikkkkkgRQgjjmkijjkhgmmiVPB6.."+
        "....0023FQWgign_xvmmjF438XLA0000jhhhilkklmlklShkkiggR01111213Zmmqjrzzyyyyyyyzzyyzzyyyy_yznSgSQQQQQQO49PQRRRQQ34RgSgggRRRSghggghhggQOQRSggggSggghkmmhRSgijkijgRgkklkghlkilklmiSSRgkkjjikjkRRmlhhR98.."+
        ".....72IRSgSrsvyyxxsSgm98884AA30miikklmlikkiklkiijhghhikillkliisy_zzzzyyyyyyzyxyyzzzzz-jggSRQQQPPO988ORSRRRRR34RSggggGGOOGFF9F9FRiQ9fx389GRSSSgggijgggghhjjjWQglmjggkklijmjgRSgSgliShkkkigRhlmRQ84.."+
        ".....D4PSgjnvwxyyxysjmqgggWRgiH3jjkiklmlhhkkklkkjjkiiihiikkkklqsyzzzzzyyyyzyyxxyyyzxxwwjhgSRQOOPO84HGOQSRSRRR34QSSWhW9AFKKKKKKKKWjPFeyNNLTWRRWWRSggSWSghgjjjhhjjhgRgikmggkhSRSSShilkiiikihRSlmRQ83.."+
        "....6BGQShn_xxxyyyxwvwsmmmmkggQGjjlklmkkljkkkjkljllikkhikkiikvyyzzzzzyyyyyyzyxyyyyzrqmmggSSSQPPO834HPPSRRRRRR54QSQPQVffwxxwwwxwwbPG9Lp__ztOOPZqHOQRSSgggggghjljhSRRShllhSggSSSRRgllmlhikkiSRigSQ83.."+
        "...23FRQRSZ-xxyyyxxxxxvmmhihRQRWiikkmljkmkjjjjjklkmqqhhihihhiyzzzzzzzyzzyyyzyxyxyyyjmjhgggSRRRRP134FPRWRRRSRQ43QgOFFOz----------a8843a---t9FGZs99GQRSgWSgSRgmjigSSggikjhRRSSSSSRglkmliklliSRgRSQ83.."+
        "...23FQRSSgonsxxxxxxxxxxvqgSQQjjjjjkkkkmjklljlklmxxqmqsssqwyxxzzyzzzyyzyyyyzzyyyxxxxyxzWSSSWG484APPQQRRRRRQQQ939A9FHF9GYnuz_zzzzyxyxvw_--z-yU48_-tORROFWWSSghhggSSggjgSRRRQQGOklkllkkllkkkhRQRRQ83.."+
        "....2FQRRRgQQnrxxxxxyyxxyvmjQRmjjjkkikklljkjjllkk-ymqvvvwqx_yyyzzzzyyyzzyzzyzyyyyyxxyz-WRgSWH841FQQQRSSRQRQQQG433994489Vntyzzzzyyyyz_y_---_wT48--fFQPGFWWRSSSSggSRShhRQRRSRQFOikkmikkllllkiSQRRP83.."+
        "....5BOOOORQWWZxxxxxyxyxxwvsGVlijjklklijmjiikklqqxzxxyxxxvxyyyyzyyzyyyzzyyyxyyyyxxxttptQQQOH9HIFOQQQWRRQQQQPOH848HUXXcepbwzzzyyyyxxxyxz__-zvnYYxzvePOYoPPRRSSggSSRRWSQQRRRSPGWhkllllkllllljSRPRP83.."+
        "......5499QQnooxxxxyxyyyyxxsGWmijjkklljjjjjikimxywzz_z__z_yyzyzzyyyzzyzzyyxxyyyyyyxojWRQPG430FPPQRQQRRQQQQRO894489az__-_wwyzzzyyyyzzzz_---_y__xu_--GFoz8FRgggggSSRRRRQQRRRQFFlhkmmmllllllljgWGRP83.."+
        ".......269OVsvvxxxyyyyyyyywqVgiiiklkkkkijjkiimqxxzzyyzzzzzxxyzyzyyzzzyyyyyxyyzyyxwwqnjWQPG448FPPRSQRRQRQQQRO4143C8X_-yyzzyxyyyzyzyxyxwvz-_zxwvuv-__TFYvFHWWRWSgSSWRQQQQQQRO9FlkklmkmmgklkligRFRO83.."+
        "........D9QYruwxyyxyyyzyyyrRvqjmqmqqmmmmllmllvzzzyyzzyzzzzyswyyyyyyzzyyyyyxz_z_tont833311OWggSQRSgggRQQQH8984x___-_zzzyyyyyxxxrmlr-zvqmmmu_xqlliiqw-vH9zzn938ORSRRRRO30103VmmljiimllmSkhkkjgRVFHF3.."+
        "........58WVZruwwwxzyyyyxwvmvvqqqqqqqqqqqqqmqryzyyyyyyyzzzyyzyyyyyyxyyyyyyyyzzzoopsA89A38VRSSSSghiiiRQQQ9149Fvyzzyzyyyyyyzzyyxsqkm_-zwmmku-wqllhhs_vrVOz_nGFGOQRRRQQP83458VmllliillllikggljSRR18A1.."+
        "........08OGOYZprtwzyyyywuvvxvYUXXXULLLLXXZrvxyyxyyyyzyzzzyzzyyyxyxxyxyyxyyptutXXLKQQQQOPWSSiihgiiigSRQPA3Xptxyyzyyyyyyyyyyyyxxwqimqrvqmlmsuvqhihqsimmgx_oSjhPFFAA88AOQRWWhmmlmikkkkkkhSRmjSRR0131.."+
        "........0598GTYZruwxyyyxvuvx-w100000000000N__yxyyyyyzyyzyzyyyyyyxyyyxxyyzzyboor3011PRRSSSgghlligiiggSRQO81a_-zzyyyyyyyyyyzzzyzyzvmkllmqmlllsyqikiihkmmlqsqilkG1300001FghihhlmmlkkkkllkiRRljSRQ0323.."+
        ".........6534FOZbntuyzywuwx_EE55dda77EEE705EEzxyxyzyy_zyyyyyyyyyyxxxyxptuubACA9QWWSRjllihhkkmlihiihhSgT3ffwzyyyyyxyyyyyyzsqqqqmqzxkmmmmmmlmmjilkkllkkllkkllkkjjjhhiihghiillllllllkkkklhRRmjRSR3B65.."+
        "..........02018jrsuxyyzuvxy_2022--_E7EEE72002_xyyyzyzzyxyyyyyyyyyxxxwvuuuvX0001ShhgkmklkhikimighhhhhggG0w-_zzyyxyyyyyyxxzqilllhs-ykmmmmmkklihilkkkkkkllikkikikkkhihhihimklllillklmkkkkhRQjhRSR16...."+
        "............026LXZottwwuwyy_2222fdd77EEE50222_yyyyzzzyxyyyyyyyyyyywvurccaeUFHFFgiihkmmmkkkkljgghhhghQOLNtwuwuwxyyyyyyxxyzvsqqqmqsqlmmllmmkkkkkkmkiklllmijklkiiihiihhihhkmmlkilllljkkkkgRQRSSSR12...."+
        "..............B018Zbbppuwxy_22222222222200222-yzzyzzyzzzyyyyyyzzxxutwb3314GijgWiillklllkkkkkhgiiSgSgF4pxutnZZoxzyyyyyyxxyxzxqmlkikllmmkmmhiliikkiikmllmjghhhiikkiikmmjhillkikklmkRjkilgQQRRgSR12...."+
        ".............2AHHIYXXbntxxz_22575222222200222-z_zyzzyyzyyyyzzywwwaLXXYIIIVggihhkmmimlklllklkjjhjSggg91LbaaYtwvyyyyyyxxqmsxxyskllmllmmlkkmlihklkkikikmmllljjjjijjikmmkklkkkklklkkjgjkjgSRRRRRSR12...."+
        "............01FQVVF01Lbuxxz_22522222220001212-z_zzz_yyyyyyyyzztttA101Fjjkmmlkhklmmmmiimlmmkimljmgggg9333314w-zyyyyyyyshkvqjqqllkllmmljkllmmihjlmlklkiikkklmlmjiikkliikllkklllkljjlmjhQRRRRRRSR12...."+
        "...........521HPQVH43KYtxxz_57722222222000222-zzzzzzzyyyyyyxz_upeH88KUhkmmlmkmmljmmlhjmkmmjljmmmgSgg998477Kw_yyyyyyyywsswmimmllmkklkklllilmhgjlmmllihilkikllkkkkikmiklklkkkkkkligljkjRRRRSQRRR32...."+
        "..........06A4OQVQVIHT8ayx__dfE02222220000Edc-z_zzzyyyyyxxxxxteKCLZZnmmmmqqmlmmmmjijljlmlkjkljihSgSSPPUHcwwyzyyyyyyyyz__wqqqmlllljiilmkkkmliiklilmkiiiklkkklkkllllkkkkllkkklljjSSjhlmRSSSSSQPP32...."+
        "..........05OPVVVWWVQT4YwtyzyxX75522000077a_zzzzzzyyyyxxxxwuvYXCCXorsrrwywqqqqmmmmlllkkkllkkjhggSSSSRQTKf_yyyyyyyzzzzz_zxqmmmlmmlmklkimmlklmmiilkkmkilmkkkiklllliiklllkkkighhjhRggijgRRSSSgP4410...."+
        "..........05PVVVWWWWWZCCKLwzxywtffC00000fww__zzzzyzyyxxxwwcKC8attvwwxwvsvqkqqmmmmmjljllkkkkihhjjRSRRPHctxzyyyyyyyzzzzzyxxvvsqmlmmmkjkkmlkiklmhhmkhkllmmhklhhmkklkkikmlkijiSSijgQWghhQRRRSSRP85......"+
        "..........05QVZZZZZZZZC00KxzxyyzzxC00000w_yz__zzzyyzyyxyyxL000FwxxyyyxskmqsxmmmmmmlkjlklkkiSShmjRRRR98w_yyyzyzzzyzzzzzuqw_yrrvllmllkklkijkkkliimkhhlmjgkkihimlkkllklkiikkjhjlkhQWiWRQRRRSSSQ82......"+
        "..........08VVZZZZZbbnY78NtwxxxxwvaE70CNuwwyzzzzzzyxxxwwtfX7CNewwxzxxxvruwxvjmmmmlljlijikliigSgSRRQQ44txyyyyyzzzzyzzz_smswsmqvjklillkikikkkllkklkihilkhlhhkkkkikkkikkkiihhilkkhQRgSQQQRRRRSP42......"+
        "..........08VWWYZbnoopecK14bwxxxxxxxa0aywwxz____z_yuuwutC3Aepw__zzyyyxxxxwrllmmmmlmjijmikklmiRRRRRQP34tyxyzzzyzzzzzzz_xsqmmmlmlllkkkkkkkkkkkkllkklliilmihilkkkkkkkllkklhRghjjjhRRSRQQQRRROOF12......"+
        "..........19RVbpppppptpeYNLXXctttepp707NepttuvwwwxxaXaYaXNwwcwzzzzzyyyxxxwsswvqmmmjjmjjiiljhSSWSRVF4XXwxxxxxxzzzzzzzzz_wqqmllmmmlklkihlljhjkkklllklkikkkkkkkklllkhkmligSWjjjiggSSRQQQQQRS8362......."+
        "..........19RVotpttuptpeorZ813abbZbe2000aprrrpppopp91311Y_wx_zyzyzzyyyxxxxxxvqqjmlijjggggggSSSRRQP81y_ywttttw__zzzzzzzzzxzqikllmlllhRRlmjWWjklllkkkkkiikiilkkklljRglkhgRgiijgRSSSRQF9QQQR816........"+
        "..........19RVotvwwtuutebnZA37bpeeee0000Xeopptrpprb45888XwwxxyzzzzzyyyyyxxwwrqqklijWQRgjgWRRWRRQQP80tttpepttwz_zzzzzzzzzzxqjmllllmhSWglljWgjkkljikikkkkiiiikkklligjkhSSgghjjSRSRSRQ99RQQQ422........"+
        "..........19VVotwxtpwuupeebYXXLKCCC700007CKKLNNNNXNcdffftxyyyyyzyzyyzyyywwvvsqqijhjQPQWWWQQRQRRQQP80YUNYtwvwxzzzzzzzzzzywuuwvmlkklihmmijjjjijjkgShkikkiihgSgkkllkmmjgRRgghihSRSRRQQPQRQH9B6........."+
        "..........19VUbvwwwuuwwvpYZbbbH8AA510000557CEECCCCNwxxxxxyyyyyyyzzzzyzxurrqqjkkhjmgQVQPQQQPPVQVQQP93LHK4euttwyzzzzzyyyyyvmqxvmkklkllljjjjjjjiijgShijjjhSSgSglkkkkllhgRRhljgSRQRRR9FQQQPF56.........."+
        "..........0ATFYtwxytavwuuppoZnZWZZK10000aepuwwwwwxyyyyyyyyyyyyyzyzzzzyxtuvrmglmWQPOPQQQQQQF3488444438431LLbvwwxzzzyyxyyywmmmqsmkmmmmgSmjjlkijjkjjjhSWSRRSgiligghmgSSgRRigSRQQQQRQ18QQOFAD..........."+
        "..........2DA4LpwxwtItwvvtpeInnnWjT32000ewvxxzz_zzyxxxxyyyyyyyzyyy_z_zturrrSjliRPPPPPPQPPI8220000202200144YwwovxyyxxxyyxvqqqqsqkmmllgRjljjklkkkllkhQQRRSSgikhgghmgSSgRRgSQQQQQQQQ09QP836............"+
        "............B4UbpvweHpwuvtupAbZZZZK5210EawxwpxzzyxyxxyyyyyyyyyzyzzyyywnrnonSlhWPOOOOOHG94436777565557666D5CaauuuxvuwyyzywsqqmmkillkkiggljghjihhjhggRRRShiiihgghgkgSSSRSWRRRRQRQGF4HQG856............"+
        "............6215LbnU9UnbbYYY8YZY8452215vy_xpnyzzyyxuxyyyyyyyyyyzyypuwwZoorZOPH82121107D75225...........761CLHntuuruuuyzyyxsqmmmkiikihggSSSSSSghRRRRRQRikihgSRggSSSSSRWRRRRQRRRG13G911B.............."+
        "............5668XobYFUonnZZY3UZYA7BD615wxyptyzyyyywVbyyyyyzyyyxyyxuvtuUbZZUHVUD6666527..................5AbpbpwwwuttuvwwwwurrrqmmqihggSSSggSRSSRRRRRRRggggggSSSSRRSRRRQQRQRQPPG449865..............."+
        "..............DMXUTHFTYYYXUL1CLLDDD.D1CxywnxzzyyyxxopyyyyzzzyyxpppbZZZ884833CM.........................70Lptuwwwwututrrttuwy__xwxxSSgSSSSSSSSSSRRRRSSRRSSggSSSggRRRRSQOQRQRP989448B................."+
        "................A4444443333100137...70CyzuYx__zyywwxyyyyyyzyzyxonnnZZZ3311100..........................70Kpwuvwyywutttuuuwx____yxuSgSSSSSSSSSRRRRRRRRRRSSSSSRSgSRQQRWOOPQRQO843336.................."+
        ".................556555555555556....50CYrpGZvxxxx9bzyyyyyxubobZZU4488AD76...............................7D58KboepuuttttttttttttppossrqqjSSSSSSSSSRRRRRRRRSRRRPQQQQRP8QSRF433JBB52..................."+
        "....................................52BYppGYwxxxyFbzyyyyyxwonbZZU11115...................................D658ottrputtttttuuutttpppoprqmgSgSSRRRSSWWQRRSSSRRSQOPQQQQIFQRR9002B......................."+
        ".....................................7DLLL8Xtponb8TpppppppnTTTUUIC7552...................................66DDKLNXbutttttttttttppppoprZWWWjjjjZZWQWqQRRRSSRRQOPRQQF889GGGJ722........................"+
        ".......................................73339UYYVY8FZZZZZbbZF833327..........................................D2333XeeeeeeppttttpppppppZZnpruussuZQQRQRRRSSSQGFQRQP40333316..........................."+
        ".......................................7554KbbZZZ4FboononnZTA456.............................................77BBXptppeepeeeptpppppopooppprrrorWQQPQQQRQQQPOOQQPPA232222............................"+
        "..........................................D633333334444888AD.....................................................53313334KoZoutpppppppppptYQRRRQQQQQQQR43433311126.................................."+
        "...........................................0000222222622552......................................................22555556LoootppoeeeooppppZQRQQQQQQPPQQ6666666522..................................."+
        ".........................................................................................................................DBAAKHHHHHKKKKKKHHGGGFFF99999A............................................."+
        "..........................................................................................................................61111111111111111111111000105............................................."+
        "...................................................................................................................................................................................................."+
        "...................................................................................................................................................................................................."],
      portrait:[55,[0x0a0604,0x0d1217,0x1e140b,0x311808,0x461a05,0x392d05,0x4b2e05,0x422f1f,0x0e253a,0x31393f,0x4e3e30,0x0e355a,0x16436e,0x1a4f81,0x612306,0x65380a,0x7a3008,0x7e420c,0x943b09,0x97490b,0x985b09,0xab4e0c,0x634328,0x7b4b28,0x695644,0x846748,0x87735e,0xa15a2a,0xa57540,0xa77c59,0xaa8f75,0xc15a0e,0xc5631a,0xd86b17,0xdf721b,0xe2781c,0xe19509,0xf0a915,0xde7825,0xe58128,0xe2a027,0xc28249,0xdc853f,0xdf954e,0xf1b741,0xc68e5f,0xc5986d,0xbea282,0xd99b64,0xdba477,0xdeb07e,0xeeb478,0xf3c57d,0xd5b590,0xe8bc90,0xf2c695,0xccb9a6,0xe8c9a6,0xf3d1a8,0xf9d5ad,0xf9d9b6,0xf9dfbe,0xf9e8ca,0xf5eee3],
        "......................................................."+
        "........6IIK...............................KJHF........"+
        ".......5FXcWH.............................JWdcJ2......."+
        ".......3WJLXWX...........................WXXLLV2......."+
        ".......4LlPWXXeF.......................KdZYWkkLE......."+
        "......5LW-_kVXYK6.....................HccZfk_zLJ3......"+
        "......3WmxtzrWXcJ5...................5WccWvzwwhJ3......"+
        "......3WttmwySYcc6..................5RXcXT_onthI3......"+
        "......FVrtnmoyIYcYH.................WXYXR-kmozfIF......"+
        ".....6LW_wojo_uLYXVG..............5IXXXIw_jmt_yWJ......"+
        ".....6VW_zsfSz-kXXXI2..4EGGGFFE6..3VXXVwzyjmt__WJ......"+
        ".....4WgzsjfGm-uWXWLI3FLLXXWXXJF24LVXYHxyNNjnozVJ......"+
        ".....3WcxpmfGsyzSVWLLIVYYYdVddXWWGLVVLrxxTNjotzWJ......"+
        ".....3WcxojfES__PLVLVYZYYZZZZYYYYXLIVLryz4HjowzWJ......"+
        ".....3WcymjREHUrMLXYYYZYYZYXZdYYXXXYXElzMEHjns_XJ......"+
        ".....3WczjRRHTUkRXXYXYdZXXZXZZYZYXXXXWEuvNHfjm_XJ......"+
        ".....3Wc_wfIEOWYZdZXXYdZdYZXYZYYYZYYXXWLU4FRow-XI......"+
        ".....3Wd_ytE4WXXZYYdXZZdZYXXYYZZYYZXZYXXXI4Rty-XI......"+
        "......LJyywPFXZYZZYYYYZYYYXYYYYZYZYYYZXXXV7jtzNVH......"+
        "......EGmzlLYZZXYZYYYXYYZZYYdZYYZYXYYZXYXWWSrzsG3......"+
        "......GLJTJYYYYZYYYYYYXZZZZYZZYVXYXXYXYYYXXXfPLI3......"+
        "......HLLGZYYYYYYYZZYYXYZYYYdYYYXXXXXYYdZYXXVELL6......"+
        "......HVIWXXYYYYYZqyzcYYYZYZYYYYYpxtcYZYYXXWWVGL6......"+
        "......3LXVXXYXYZd_zyyycXYZYYYYYdpxxxtcYZVZYXYXV42......"+
        "......EVYXYYYYYYtzzyyxyXYZXVWYYmzzyyxxXXYXZXYYXGF......"+
        ".....5VYYXXYXYZYYwxyyyywYYXWXXXyyzzzyqXXXXYZYcZVH3....."+
        ".....HLVVYYZXYYXXXptyzzyXXWWXXXxyzzwpYXXXYYYcYVVJ4....."+
        "....3JIVYYYdYYXXXXWtzz_yXXXXXXVxyzzmYXXYYZZZZYVLGH....."+
        "....26XYZXYYZXXWWWXYc_xLXYXXZVWc_sXZYYYYZdYZXZYWGE3...."+
        "....3VXYXXYYZXWF000FVWVVXXYXZXVVVVV4444cYYZZYXYXWH6...."+
        "...3IVVVXYYYXW22P0003LLVLZYYZWVLLG000A60WXYYXYYVXWF...."+
        "..0HILWXXVYXX33l202O04LLYYYZYYXLL00Q02lM2XXYXVYYXLL6..."+
        "...2HVYXXXLWV3Pu20Au00VWYXYZYYXVJ00u02ll2JWXXXYYYW46..."+
        "..3HWYZXXWXggMu-300000YYYYXYWWXXo00004U-7ddhYYYYYXLF..."+
        ".FHLccXXWppwwQu-3E0062cZYZYWYZYXp0302GU-7wxypgXVVVVVE6."+
        ".GILWVVXpxxxyrl-AEE444cZZYXYYYZZX244EEurWyyyyshVVVLJH3."+
        "..26LVXtpxxyyykUlE4E4VqWZXXYYYZgXV3E4QlWyyyyxxtWXVJ60.."+
        ".56LWXqwyyyyxxwsGGHJWwedqqqqppmphXVJIGWwxyxxxxxtmYVJ5.."+
        ".6JLXgxyxyyyyxwtttshwwpxA7AA77rqpqdptwtwxyyxxxxypdVLF.."+
        "..6HVXWmhwyyyxxxxyxsxxyA2QO7O22yxxxpyxwxxwxtwxdZXWLG5.."+
        "...5JVWctyyywyxwxysyyyy22222220vyxymwxxxxxxsxxqgWL45..."+
        "...5HLmqyyyyyyxwywsyyyy72222000yxxytsyxxxxxwxxtwVL45..."+
        "...FELVptxyyyxxxxswyyyyz202000UwwxxxhtxyyxxxxwhWLEF5..."+
        "....24IWcpsxzxyyxotxyyyzvA20AOvxxyxxftyyzyyspcXLEFF...."+
        ".....5FLhwwwyxtyySTxyyyyyvA0PyyyyxxwAUyyowzzstVLK6....."+
        ".....5FJVWhmnswxyTTjyyyyxtnAnsxyyxwMlwxxxoomhWLJF......"+
        "......6HJVWhoxyxyzPkvyywojT0jkxxxvrMlwwwxtsmWLG6......."+
        ".......2FGJfmnwwzzzQATTTSAMMM7TTTOOryyxttmjfHG4........"+
        ".........24HRmnswsvzzTPOOoswwTPPQUywsvsnmRJG30........."+
        ".........014Rfmnonnvsoszyyzz__ztowzosokjfRE210........."+
        ".........1B81RSjmjkkmmnotxzzzyxkmmkknnTjj01880........."+
        ".........1BBC82jkNTmmmjmjnnnonkSjmjRTjT118BB80........."+
        ".........8BBCCC23MTffRjmffjfjkkjSjjSS22CDBBB80........."+
        ".........71BCCCCC2777TjkjjfjfjkmRS022CDDDBBB3H........."+
        "........HIE8CBDDBCCD02337fggfS2221BCCDCCBB81LJ6........"+
        "........EIJF8BCCBCCCBCCCB7EG22CCCDDBDDCCB81MLJ5........"+
        "........ELVIG8BBBCDBDDDDD8Se1BCDDDDBDCCCB1HJLL4........"+
        "........IVXLLI88BDDBDDDDD8fq1BCCDDDBCBB81JJVWWH........"+
        ".......6ILcVLI33BDDBDDDCC8Sb1BBCDDDBCB87HVWWVWL6......."+
        ".......4VWWXVVfh77CDDDDDC8Sa1BCCDDCBB7MhLVYcWVL4......."+
        ".......4VXXYYVwjjk318DDDC1HV0BCCCB103jjqgXccXWL3......."+
        ".......EXYYYXwxtsnnnj23300FJ00273NnmfsnxxpYcXXW4......."+
        ".......IYYXXXpxyyryvkjjfFMNNF2fkkkstnttztXXYYVYG6......"+
        "......GLXXYXVyxyyyyyonnf2bbabFSnlvxxxwxz_gXXYXYIF......"+
        "......GLYYVXphpyzyyyxwU5ieqxebFkvxxyyyyhw_XXLXWJE......"+
        "......GVXXYYXhzzyxyxwy2aWqqiiab3lyxxwwyyXqXXXXVVG......"+
        "......IcVYYcXzzzyxyxxx2aJbbibaa2lyxxywyxpXXXYXXXG......"+
        "......IYZYYZczm_yyyxwx2aHabbbXa2lxxxyyyyyYZYYXXXG......"+
        "......IZYYYYYcpyyyyxxy2KXVaaLLX2UxxyyzzcyYZYYZZXE......"+
        "......GXXYZYYZsyxxxxxxs5aXKKJX6lsxxyyzzdcZYdYZZVE......"+
        "......GWXYVZcZtpxxowxxwoMeeea6TsxxxytzzqYYXYYYLVE......"+
        "......GLWXYYYdccwxtxxyyxlNNNNTsxyyyxwywgYYcXYYVL4......"+
        "......GLVYYYdcYdqtxsyyyyxsommoxyyywxwhtZYYYYXYLG4......"],
    },
    riku:{
      sit:[61,[0x090808,0x0d0f0d,0x071915,0x141312,0x1b1917,0x24201e,0x2b231e,0x3c231b,0x052828,0x053632,0x152f2b,0x2a2826,0x302c2a,0x36312e,0x40362f,0x034142,0x055253,0x0e4544,0x0c5757,0x294d48,0x43453c,0x475c52,0x0b5f61,0x0e6b6c,0x147476,0x177c81,0x08739c,0x553025,0x554335,0x564c42,0x65352a,0x64493b,0x753a2f,0x605a4d,0x705d4c,0x6d675b,0x6e716a,0x806e5d,0x91745e,0x87806f,0x98836f,0xa78870,0x8f8a82,0x908f8a,0x8399a4,0xa29482,0xa39d92,0xb2957c,0xbe9e84,0xbeaa95,0xccad94,0xcdb69d,0xdaba9f,0xcec0ac,0xdec5ac,0xdfd1bc,0xe9cdb0,0xf1d8be,0xc3d1cd,0xdddad2,0xeaddc9,0xf4e3cd,0xfbe7cc,0xfbecd6],
        "............................................................."+
        "...........344.........................441..................."+
        "............5B5.......................4C5..00................"+
        "....3BCCCB310CD100.................101DC003556CB51..........."+
        "...45KDBCBDCC5BB151................535CBCCCC5BDDD3..........."+
        "...5DDCBBCEDDBCC0B50..............BC3CCDDDDDCBBDED1.........."+
        "..3BCDCDDEED454CCC50.............0DDB65CBBCDEDDCEC4.........."+
        "..05DBDEEE6534455C50.............0DCB5C5555BDDBB5B40........."+
        "..0BBDEDDB0000335C500............1CB5B5400045BCD5530........."+
        "..0BCEDB317510034641003366CC531313B54430007003CDCB40........."+
        "..BEED540777313145453BKCyvvyzkB543B45310377R705CDDC5........."+
        ".1DDCD007777R01134BBBCjjv_--zkZCBB54440077RRR715CECB........."+
        ".1CB51077UWU771415BCBDjv_----zYCCBB55107RUWWWR033BDB........."+
        ".044000UWWUU3034BBCCDDju-----_ZCBCCCC5430RUWWW1103440........"+
        ".131014RRWU7414BCCCCDCZr-----uTCCDCCCB536RRWW6130013........."+
        "....01547W76355DCCDDCDCh-----rCCCDECCBB4666RW4430............"+
        "....00356W7045CDDCEDDDCk-----rCCEEDDCCBC413WW6410............"+
        "....141447U75CDDCDDDEECk-----rCEDEDDDCCC41UUC6543............"+
        "....11444576CCBDDCEBCDjn-----yTDDDECCBBBB376543110..........."+
        "....003CC6455CCDBCBBBC--------XCCCCCCCDB45044BB14............"+
        ".....3BCC5555CCCCBBBBBzv------ZCCCDCCDCB543434CB4............"+
        "....14B445146CCDCSUSE6yv-----yXCSVVECDCC5B31B53410..........."+
        "...3113B414566D455SURETn-----tDSVU7344DB44444B6110..........."+
        "...0.15410545DDDC54ERB5g-----hCESE445CC5B44334550............"+
        "....03311315CCCCBB33E45g-_---h6B43456CCDB534413331..........."+
        "....1331331BDCB41344331g_----g3350004BCD5B33510001..........."+
        "......5B4314CB30E000041g__-_zg010000504C55403530............."+
        ".....3BB4135550Sk1ag043h____zh4504h0LZ0B553034B53............"+
        "....35B43034440nw8Za044jz____h6B00X1ax05544334BBB1..........."+
        "...4554313135B0xxN01O5Snu____nDC1M8Qix0BB44CB344550.........."+
        "...000005515BBBZxPI9QBev-uqq_zSBO9QQih5CB554B400000.........."+
        "......0BC53B4BDDkwQQ8Dlv__z_-_cC2QQixCDD56446B00............."+
        ".....3BB44BB6CCDB3101e--______zSD3335DDCC5631454............."+
        ".....45434C555BDDDCBEz_---_____-dCCCDDCCB455145B4............"+
        "....143313B4356CCDDCz__zyxxttz_--SDCDCCC5344034B5............"+
        "...34300045144B65Bhz-_rK55655Tz--zjKBC543115000344..........."+
        "...11029053343455Ky--zk3hkZaD4t---ucC5433314329001..........."+
        ".....1FF041451446j---_k1135343t---zsT530331332G8............."+
        ".....8F903014300Dp_-__n1333110y---_yd100340302FI90..........."+
        "....2GFFF02010lY3fp__--x30006r_---toXDn634008FFIGFH.........."+
        "....8MGF22900eofbClz----mb0btz---zmY6eoo00892FFIM2OH........."+
        "....2222.298KmoflbSopz-_mf4luv_zunVYcfqqX1F9022289PN90......."+
        ".........0FF8XeVllE1Xnnm6333Tmmmm3Vcl4mo2GF912FFINPMG90......"+
        ".........0FFF95llmlm6311lpqqY6113fclod43HFFF292GGGGF80......."+
        "........002GFGHElqmlfc4Sqssrpc7Yffmqp69FGFF2082299820........"+
        "........102F9FG9Tuvlmflc64434SlllmmupAFGF9F011FG200.........."+
        "........0139G9GGLpsmvommfcceefoqmvqoZFGGFF90339GM0..........."+
        "........0412FI9GHKpuvupoommmopqzvvpD9GGFIF8143G9N1..........."+
        ".......04541FMHINM9dl-vqvqqquvv-yZLHGM9GG903452INF..........."+
        ".......054548GIFNONHZzuq_vvvv_q-kAINNFHGF804440FNM0.........."+
        ".......35B550GNMGNONIdZf_____sdkJNONMGMG20456108GI0.........."+
        ".......44CBB32MPMGMNNIHJXv--gKHINOOMINMF045BB310080.........."+
        ".......43BCC63HNNIINNNMNHXXZJMMMNNIMPNI8555B650.............."+
        ".......0545B542IOOGGNOOONMNOOONNMGMONM91BBB5450.............."+
        ".......353BB53gAGONGGMOOOOOPOOOIGGGMG8gnBCD5150.............."+
        ".......444B55nvYAINOGGIMNOOOOPMGGNMG9EzyECCCB30.............."+
        ".......415DC5nvuZAGNOGMMOOOOONMNOMGH4o_-gDDC510.............."+
        ".......11BED5kz_odAGNPPOIMNMGMOONG8dou__gDDE500.............."+
        "........0BBB5kz_vvoD9NPPPMIIOPONIAcv_u_vgCC551..............."+
        "........055C5kzqq_qvDHNOPPPOONMGJCvvvvuvgBB540..............."+
        "........034C5jyno-svvEHGMOOOMGHJervu__cudB5430..............."+
        "........003B5Kp4b_qv_oaKHHMIG8Zpv-tsv_Cb555410..............."+
        ".......0101B55Z4bzlq_spjA9GG8Lssv-rlyyDC56530011............."+
        "......444014B533XvYl-pqvbAFHKnvouzdCpT43BBB3034551..........."+
        "......554104BB455TB6tolvvpEdsuulqu33k6BBB54004BBCB..........."+
        ".....4BC4304BBB65433nSbvuvsusoqScp03B5CCCB4004BBCB3.........."+
        "....05C553034BBBB555E6Tuoszvoql7eT3345DCCB4014BCCB5.........."+
        "....145B4434BBBBBBB540DllquomoE334555CCCCB3043BBCB51........."+
        "....45BB55315BCCCCC5441E6lsmfl1045BBDDDBCB3145BBBC64........."+
        "....4BC4B4305BBDDCCB54110Eofc40045DCCCDCC51145BDBCC6........."+
        "....4B5CC43145CCKCCCC4103Eme700045CCCDCCB5045CBDDBEC........."+
        "....4C5CC5310BDCCCDCB43033b6330045CCCCCCB3034BCBDD55........."+
        "....5BCCB5300CCCCCBBDT4033564400ErBBCCCC63034BBBCC54........."+
        "....345B53311CBCCCBBDY6133134401VrBBCCCDr40445CBCB43........."+
        "....13C4543303ECCB5ZEud333334306oyDCCBCT411455BB3633........."+
        "....1354B43303rCCB5tzve33333440cuvbCCB6rE14445553310........."+
        "....0334444310YSEbEv-vmV3433440bszjkbErpS043453B4430........."+
        ".....114434431cvbp_--_mS3443440Yv__-nt_o003444444413330......"+
        ".....303334441cuvz-___oV3441440ev_--z-_c01333444441444541...."+
        ".....1033443400q_--___pY3341437ov__----e1344434331035BC43...."+
        "......001333300s_-----te3330337oz--_--sc144333331034CBCDC0..."+
        ".......01000001u-----uvf3330337pv--___qE011113300314BDCDDD0.."+
        "........1SfeeC1l-----_ue111033Es---___qD1bcec00034B55CCCDC53."+
        ".......1evvvom6lzuusu_uc0010437s-_usu-pElmqzvn33354BB45B4300."+
        "......0Rupuvoo7p--__vusc010001Esv_____pElmv_zzf045BCB636501.."+
        "......0ovn_volRy--____se000000bv____--zSlmvzssn045C4566444..."+
        "......0mufzrm6V--z__v--j00..00e_-_z--__nEqc-ron0344B33431...."+
        "......47bSleS3tzsv_vq-zj3....3k--sy-_svv4eEobRE13133110......"+
        ".......6S5VE43rve_-tj-sb3....3du-pz--Yvu3E5XE44.............."+
        "............31elVuvpYsfS4....4YfsktzvEpl0433................."+
        ".............44S7ffYEc75......57bScff4cE6...................."+
        "...............4044314E.........3034414C....................."+
        "............................................................."],
      back:[43,[0x030303,0x060609,0x0b0609,0x0f060e,0x100715,0x080c0b,0x0a0e0f,0x0b1112,0x061124,0x110f10,0x091815,0x09231e,0x151513,0x151717,0x14201e,0x1a1516,0x1b1a19,0x1e1e1c,0x22201f,0x242421,0x272624,0x292826,0x2b2827,0x342521,0x082d29,0x053427,0x0a3731,0x2a2b28,0x2f2f2c,0x33322f,0x373633,0x3f2d26,0x503329,0x3c3a36,0x094438,0x09473f,0x095146,0x0a5f4e,0x086257,0x0d6b5b,0x0d7461,0x114339,0x11554b,0x125f4c,0x14725e,0x3f3e39,0x514137,0x706058,0x107b67,0x128271,0x1d7f6c,0x1d8971,0x21927a,0x149882,0x209d86,0x269e84,0x27a691,0x2d8b77,0x2d9f89,0x33a78f,0x887d73,0xa29586,0xb8a192,0xe8dac9],
        "..........2................................"+
        "..........FG...................F32........."+
        "......000.2M3.................1SG2.000....."+
        "....00FGD00IKD0..............FGM200II900..."+
        "...979SRKHIDRT1.............49M9CRSRKG93..."+
        "..0CUUTTSSSSCSS20..00000...4UTSRSSSSTTUE31."+
        "..0SSTXjUTTTRHS51.299522100TUUSSSTUjXTSS11."+
        "..0LTXXXUTKLTHRF09CMMJIH001jSSTKJLKXXTSK10."+
        "..5TUjXTMLJJRIKH9MTTTIIRSSIUMMUIIJIKTTUS61."+
        ".69XjXSRIIIIIIIHCRSSTMKTSSKKIIJIIIHHMTXXGF."+
        ".3SXjSJIFIHHIIIHGRSSSTKTTTSHHIIIIHH9GKXXLH1"+
        ".3SUJG6HJIHHIIIIRSSSSTTTTTTSHIIIIIII9CIUJH1"+
        ".9IG00VWWSHHHIISTSSSSSTTTTTTLLIIIIJNVN29F91"+
        ".CK502VWWVNGGGJTTTSTSSTTTTTTTSJHIJNVVF00CF1"+
        ".53..5VWWWWGHGSSTTTTTTSTTTTTTTRHHKNVN0..00."+
        ".....0CNVKIIHRSSUTUXTTTTTTTTLKSIGGFNC00...."+
        "....2H19FHHHSTSXMTXXXTTTTSTTUUMRHGGC91....."+
        "....96JKIGHSUTTSSSTUjTTXTXTTTUTRIGHHHI0...."+
        "....29KSKHKSTTUSSSTUjTTXTTTTTTTSJGHIJK40..."+
        "....069GJISTTTTTSSTjXTTXTURTTTSTSHHJH59...."+
        ".....2LMLGSTTRURSSTUTTTTjTTTJHTTUK9KJI0...."+
        "....3LJG9STKGTTIUTTTTTTTTTTTTRHTTLHFJII0..."+
        "...2CCC9FSIIUTTSSTTTTTTSSTTKTUSHHLG9CGH9..."+
        ".....20KJJIXUTSGRSTSTTTSISTRLSUSGFGG064...."+
        ".....2IMJJTUTSJJSTSRUTTSSKTTJMUTKGGGG00...."+
        ".....0IJIIUTSSHKUTTKUTSSTHTUKMTTSGCDG2....."+
        ".....2HHGTTTJSHTUSRJTTSSTSTUMKJTSKC2G95...."+
        "....9GC2SUMITGKTUJIRTSISHSTJRRHIGIFC074...."+
        "....030KRJHTGLTUJIISSHISRGSIIKIHFGGG000...."+
        ".....0IKKHITGSTUKLKSKIITTHKJHIHIHGIIG0....."+
        ".....3HGC9THGKXKHLRHGHHIJIGHHHHHHI9JJ4....."+
        ".....CG65IRCIKK6CGHH7EEDJI1CGGGCHHG9I5....."+
        ".....3969RL6IJEAABEBYooZEDBBEECGGGC020....."+
        ".......3GRE7HI5OOOBBcwtmA5PPQO5D9GC00......"+
        ".......1EAfn5AvqwnogrissAanpusoBZ2D0......."+
        ".......0BYeBQxxobZaadmqbAcZadoutPca0......."+
        ".......1QdeBwxphdooZAcbB1cnndiquqZZ0......."+
        ".......1QcbhxxoopehBCOOA5OdrnpqsqPZ0......."+
        ".......EZcBxxpqsefBDJHHGGCBeprqqpvO8......."+
        "......0OaZ5xwotqiB9HSJLIGG2gioqqptYa4......"+
        "......1Qa5ixxtea5HRUSTLSSSG2QahssuuY3......"+
        "......4OY7pmnc51KSTTUSTTSSRICGAbeemi0......"+
        "......1AB91115JUTSSSUTTXSSSSTTH6515B0......"+
        ".......57HD9CHSTTTSSTTTTTTSTTSLCC961......."+
        ".......09JRKLSTUTTSRTTTTTTTSSSSRIGE0......."+
        ".......09ITSRTXTSTSJTTTTTTTTSSTTMGH1......."+
        ".......09LTLUTXSSSSKTjXTTTTTTTSSTGD0......."+
        "........FJSSXTTSSGGKTjTTRJTSSTSKLL0........"+
        ".......1FSRUUTTTIHIUUTTTTDTRIKSRHSC1......."+
        ".......1FSSUTSTTIHJUUUTTTCKLIJSTJJI1......."+
        ".......1FTTXTLTTHGIUTTTTT9GKIJKTIIH0......."+
        ".......0FJTUUTTJ2SUUTTTTSJ1HLLISGCD1......."+
        ".......02HUTUKIH1SUUTTTJTU1GIIHJGC01......."+
        ".........9UTTTICCRTSIUULJXJ9HHHHG50........"+
        ".........3THJJH1SRRKUUXXHSL2HHHGG60........"+
        ".........2SGIHH1TSMMUUUjLJR0GGHGG61........"+
        ".........2IHIGG5USSUXXSXUIR0DGHGGC0........"+
        ".........3GHHH09XSSUUSTRTXK0GFGHG1........."+
        "..........1III09LRUXSTTRUIJG02HHE0........."+
        "..........0HIHG1GRMLTUSMMGIG06IIC0........."+
        "..........3Gz_G0DJKLMU-yF-kJ19Vl0.........."],
      sleep:[208,[0x050404,0x080c06,0x0b0b0c,0x071511,0x11100f,0x171311,0x1a1818,0x201c1b,0x24201e,0x2a1813,0x282120,0x371b17,0x052c24,0x1d261e,0x262522,0x2b2826,0x312d2a,0x043b39,0x054c48,0x14423e,0x302f2f,0x095757,0x0b6664,0x126f70,0x187f7f,0x363130,0x3d3734,0x4e2620,0x4e3c30,0x4e443d,0x60342c,0x614739,0x70382f,0x7f3c33,0x5e5342,0x6f5644,0x665b51,0x746355,0x846853,0x887160,0x8a7e71,0x97765d,0x99806b,0xa6826a,0xad8d70,0xa08b79,0xa0978a,0xaf9079,0xb19b87,0xbf9d83,0xc6a992,0xd3b197,0xd9bb9e,0xcec0ac,0xddc1a8,0xe6c8ac,0xcfc7ba,0xe4cfba,0xeed5bc,0xf7dec2,0xfae7cf,0xfcecd6,0xfcefdc,0xfbf7e7],
        "................................................................................................................................................................................................................"+
        "...................................................................................4444........................................................................................................................."+
        "..................................................................................76E41........................................................................................................................."+
        "................................................................................78G8F71.............5..........................................................................................................."+
        ".........................................................................41....7DFP55...........424220.........................................................................................................."+
        ".........................................................................72...DKFPQ64...........E66620.........................................................................................................."+
        "...........................0221........................................22621..3PGP6445100124446EFK7D............................................................................................................"+
        "...........................035DP7......................................76624.DDQPE25566666778AGQKE22............................................................................................................"+
        "............................64666E...................................1DFGA2136KQQFFGGPKPPKPPPFGPE67DE4245......................................................................................................."+
        "..............14212222210....04FQP41.................................3EGQF0004KPPFPQPPPKGFFFGFFA226600000000000................................................................................................."+
        "..............424454555525...02EQQFF................................6DKGQG212APPPPQQQQPPGGGFFFFE655688AFAAA77624................................................................................................"+
        "...............6EPPKPPPPP2000417QQQP60.............................13EPPQK2EGPGGPPQQQQGA77777EEFFGGFGFGKKPPPQQK10..............................................................................................."+
        "...............8DEPPGPPPPEEDD405PPPPE5.............................3DKQKQG4EGFFGPPQQQPGGGGGFGFFGPGGGGGFKPQKPPED10..............................................................................................."+
        "........00400026425GPPPQPQQQQ407PGPGGG00...........................3FPQQQPEGGGGPF8A8AEEGPPGKPPEAQQQTTQFFFFKQF11................................................................................................."+
        "........01566756524FPPPPGQQPQ648GFPGPG00..........................FDGPPPPPGGFKPFA777777GGGGGGPEEQQQTTQFFEFGQF41................................................................................................."+
        "......0668FPPPPKFGKPGKGGPPQQQKGG8AGGGG21..............21111..444408KPQPF8GPPPPPAEEFE887FKGPGPQPPQPPGPGGPGKGPKDD10..............................................................................................."+
        "......3KQQQQQQQQPPPG8EGGEGFAEPGE15GFFF20............24521444556666EQPPP85GPPFGE7E7776667KFGGPQQQGFGGFGPQPFFGGEF11..............................................................................................."+
        "....03DPQPQPQQPKPQQQPQPGF8867FPPFFA8FF20.....222.246PGPTT6DDD8E7E66QPPPE5AKE777665212406767APPPQPGFEFEGPFEFFFED10..............................................................................................."+
        "....3EPQQPPPKGE8GQQQQQQTQ6777EGPPP57FG20....01132446FASbkDDDEDEDG66QPPPE6FP86678600000045446GPPQQPGFFFFFEFFFFFF21..............................................................................................."+
        "..57EKFFPQPKFFGGQQQPQPPQG45665EGFG47GG424..404468FGGGaeek7EEEE8EE65PPPEE8GGF656640000025668AGGPQQPPFFFA88EEEGEF10..............................................................................................."+
        "..0DEF74PQPGFFPQQPQQGA777542547AEF48GG652004668FGQQQQr-yu7EGFFEFF66QPG8EGPPG7742222202002265A68GPQQPGEEFEEEFGFF40........233110113113331112....................................................................."+
        "..143348QPKFAFQQQPQG886542024657EF58FP76566FGFGAFPPGjzyre58EEPPFE48QK6FFGPK878754020000020257EEFGQQQGAEGFGFEFEE21........CC3CCCCCCCCC33333DD...................................................................."+
        "...7KKF8PPGE8GQQPGPF6522000245458F57FF658E8QP78adVmu_-rG6abdYPKGKGPPG6FFKGE777655000002970025577FQQPF8AFFPF8E8E20655.012HLNNNNOOOOONNNMLLLC00..................................................................."+
        "....FYTFQQGFAGPQPPE88722000665456867FF8FPQPSQAFmkVr-yzvT7owmdPPGQPPQP86FPK7886665200005BB000278AEGQPGFFEFPKEA8E2025GP500CNOOOOOOOOOOOOOOMMC00..................................................................."+
        "....0EPKQGFEFGPQGG557610000454554666878QQPQGYkkQbjszxyydQrxYAQQKPPPPPFEPQQ77775200000249B41148786FGGQPFFFGF78E72002D7KJCJNOONNONOOOONNMLIHC0...................................................................."+
        "....0DQKPE8GGGGFG812000000000445565555FQPQQQmzuGjyyyyyxlo_-YEQQPPPPPGKPKPG77640000009RRRBBRB000588FGPQPAEKF77872000231LONNNNNNNNNNNNNMLLC12....................................................................."+
        "....0DPKKFGPGPGEF802029B402245456667EFGPPQQSr_vbxyyyyxxz-ojFPQPQPGGGGPGKG8675001005BRRRRRRRR95455878GQGEEGKE8872000HHIMMMMMNNNNNNNN..IHHC345...................................................................."+
        "...006KKEGQGGPPF740009RR900254554458GFGQPQQGo_yrzyyyyxxy_QTTPQQPQPGPGGG876642204104BBRRRRBRBBG400455888EAEKKK864200HLLLLIIHHHHINN.NMLH33331001111013330........................................................."+
        "...006KFFPPPPPF8501109RB9124555646EEFFPQPQQPo_xyzzyyyxyy_TTYPQQQQPGGPKF8767201220005BB99BRRRRR504577878FEEFFF856400HLILIHHIIICINN.MLHH303244566666677756........................................................"+
        "...006DEGPPPGG75201029RRRB9000256EGAAGGPPGbuyyxzzzyyyyyy_QPTQQQQQPGQPGAEFE852244525554005RRRRR959976668EE8777666600ILIIHCHILLLNONMLHHH0025EGKPPKGGGFFF8420000242................................................"+
        "...00358KPPPF778005BRRRRBBA00005GGGE8FPPPAbwwwy_zzyyzyyz_beYGQQQQGPQQFGFFGGFFF75442000001BUWWURRU920007E7776776D303CHHHCCHIILMNNNLLIHC028FGFKPPKKGKPE545445455666..............................................."+
        "...0036EGGPGE54424BRRRR944522E7AFGFAEFPPQAbxxyzzzzyzzyy_zz-e8QQQQPPQQPPFFFFGEF842000005BRUXWXWRRRBBB50242222244221HC3HIIILMOONMIIIHC3125FGKGGGPKEFKQKGGGGGGGGGGK8000000........................................."+
        "...003DFFFGA851202RRRR9200024FFFEFFFGFQPPAbyyyzzzzzzyyzz_y-eEQQQPPPAPQPPFAFFE7665000009UWWWXXWRRRBRR9000000000000CL30CLILLMOONIHHII100478GKFEFPGEEGPPQQPPPPPPPPP70000001........................................"+
        "...00DGKKFF8F72409RUBB9520552EEGFGGPPPPPP8byzyzzzzzzyzzz_wvYGQQPQQPEPQPGGFGF86676202129RRUWWXWUUWRRR9004200000013HIC0CIIIILLLLLIHJJ10267EFGFEGPPGGPKPPQPPPPPPGGPF4445449........................................"+
        "....3FKKG87EA504RRR9029RB9740FGGFGQQQQQQF8eyyzzzzyyyzyzz-PPQQQTPPGPQPPGGKGFE65454048AGF79RRBBRWXXWB950455500000JHHH303CCHHHHIILC0004568EEE58KPGGKPPGGPQQGEEFFGGGKPGGGKA42210...................................."+
        "...8DFFE86677204RRRR999950455FFGFGQQQQQQT5byyzzzzzyyyzzz_QQQQQQQPGQGPPGFFGFE8788E78AA75559BRUWWXXWRB504644000003CHH303CCHHHHHHIC00266688E8E8EPPGKPKGKKPPPPPKGPPPGFGGGGA567D55..................................."+
        "..17GFED77664005UUUUUS9000078GGKPQFGQQQTreezzyzzz_zzyyzy_QQQQQQQQGPGPQQGGGFFFGGPPFGF8645744RXXXXXWUWB046554000003C311CH300011023267667666EFFFGPQPKGPKGKPQQQQQQPGGFGGGGPGGPG710010..............................."+
        "..2EFED7EE720004RRURRR5000178FGGPQAQTQQSv-y_zyz_zzzzzyyz_GPPQQQQQPGPQQQPKFFFFFFFGFAAA842520RXXXXXWWVB0455652002003003HH300001026677777667EGPGFGPPGGKPKGGGPPPPPGFEFFGGPPPQQE655515..............................."+
        "..2EE8E7752000054BWU542242568FGPQTGQTQQQu-___zz_zzzzzyyxyFPQPQQQGPQQQPPQPKPKFFGGK88F77424BRUXXXXXWB95156560005630313CHIIIJMJ115687EE88EEFFGGGGPGGGKKKKGGGGGPGPGFFGPQPQQPPGGGPPKE752............................."+
        "..2888751000002509VR1204567AGGEGQTGQTQQQu-z__z_zzzzzyz_Q5QQQQQQQQQQQPGPGPPKFGPGKG76666425UVUWWWWWV9267885011124003CHHHHHNNOICCDD788FGGGGPGGGFPQGGPPKPGFGGGFFGGKGFGPQQQPPQQPQPQQF642............................."+
        "..2D76600410012509UURB0056EEFGFGPPPQQQQQu-z_zzz_zzzzyyzQ6PPPQQQQQQPGPQGGKKFGGGGGKGPKPPGG8949WXWURR768788878766600CHHIC0CMMNNOL3467EEGGGGGGGGKGGGPKGFGPKFFFGGFGGGKGGGPQQQQPQPGQGGGF8810.........................."+
        "..0542000..0144509UWXR0057EFGGPPGQQQQQQQu-yzzzz_zzzzzz_P4FQQQQQQQQGGQQPGFGFGGGGGGPPPPPPPG400WXXU968888EEEE7786500HHII13CHLNOOJ015EE8FKKKKKGKGGGGPKKFFPPGGGFGGFGQQFGGGGPQQPQQQQPGPQQ600.........................."+
        "..220110...01122459BRR0057FGGPGPPPPQPPQGu-yzzzzz__zzyz_Q6PPQQQQQQPGPPPPGPFGFGGGGPGPGGPGFA615UUWU40556888886562000HHIHCCCILNOONC34866FPKGKKGGGPGGGGKFFFPGGFAGGFFQQFFPPFGPQQGQQQGGPPPF55..1......................."+
        "...0000......500454200687EFFPQQTQQQQQQPGu-yzzz__zzzzzy_bAQQQQPPGPPQPQPPQQQKQQQGGPPK7677A776752RR52567687401100000JILLLLLHHMONNOL313DE8FPPKGGGGGGGGFPKGGGGGQQPGGFFKGGPGGPGGGGGFQQGGPQPF4201......................"+
        "............5401666502EFAFGGPQQQPPQQGGPGu-yz_zzzz_z_zz_bEPQPPPPPQPPQQQQPQGGPPGFGPGG88FFA766654BR67EEE8EA51224454433LMMMLIINNNNNLHD27EDFPQPGGGGGGGGGPGGGGGKKGGPKFFPGGQGPPGKGGGFQQQPGPGG7621......................"+
        "...........01567766602AEEFPPPGGGPQQQ8EGFu-y_zzzzzz__zy_a8PPPFPGQQPPQPQQQPGPFFGFGGGGGPPG8654416997EFFGGE622105777500LMMNNNONNNNNNNJ02ED8GQQG86APPEEGGGGGFFGGFGGGGGGGPPQGGGGKFFGGQTQGGGEE74410...................."+
        "...........0268E777615FEAGPPPFFGGQQPFFGGu-z__z______---bAQQQGPQQQGPQQQQPGPPGGGGGGGPGPPGA76620755AFFGPP8547404667511LLLNNNNN...N.NH02D88FQQGA7APP87FGGGFFKGFFPGPPPGPQQPGGKKGGPPPQQQQQGFGE8424...................."+
        "..........142557766604FE8GGKGPQGGGGGPFGGu-z__z____z_ujkTGQPPGGPQQGPQQQPGGGGGFFPGPGGPPPPGGFE402248FGGGKGFAE402564201JHHLMNNN...NNNJ046DEFFEFPGFGF778EA8AFGF88GGGGPGGPQPQPGGPPPPGPPPQQGGGGE64400.................."+
        ".........0011201666502AFFGGGGQQGFGGFGKGGu-z__zz_z___jFQPQPGGKGFFPKPPGPPPGPPPFFGGPGFFGPGPGFFE7202467EKPQQPP766410010CHHHINNNNNNNNNL11267EEEEEEE88EA86657GKFEFPQPGGPGFKGQQPGQQQQPGGPP8FQPPGE8601.................."+
        ".........0005646666425FGFGKGGPGGGGGGGGKGu-z__zz_____eEQPQPGGGSQGPPPPQQQPPPPPPPGGPPPGGGGGGFE7776655666778AEFEE6455663CCCHILIIILLMMLHD446EEEAEEE888777667EAEFEEGPPQGGGKPPPGKGQPQPPPPPFFKKGGGGG445................."+
        "..............G7510267AEGKKFGFFGGGGGGGGFr-z__z__zz__e7QGGPGEGVTSQPGPPPPPQPGGQPPGPPPPFFFE6567AA74102455788A7784266771110CIIIHHHHHHHIJ2267788E876665555556777778GPQFFGGPPGGGGFGPPGPGGGEFPGGPQKE500................"+
        "..............63100066EGGFFFFGGKGKGGPGGFr-yzzzz_zzzze7QFGGAFFVSSQGPQPPPPQPFGQQPPQPPGGGFF655FGG800011447E887872154662000CIIHHHHHHHHJJ3267874220000000002678888FGKKEGGGPPPKGGGGGQQPGGQGGPPQPQQP805................"+
        "..............100000658FGFFGGGFGGPSSSPGEr-xzzyzzzzzzj6PFFQPQQVSSSSFGGGGPPPPPPPGPPPGGGGGKFEFGFFF8788740456666654566146203CCCCCCC3C33302666421000111000147666688FFEGGGGGKPKGGPGGQQGGPPGGFPQQQQKF650..............."+
        ".............401740066877FGFFPPG8AVVVSFFu-yyyyyzzyyzj4PFFVVVVUVVVVA7A8GGGPPGEEGGFAGGKGGGFFGFFGFGGFGP72240104545510024442011100000000000000PQPPPPPPPGPPG000004776EPQPFKPGGGPPPGFEGQQFFGGEGPQQKKF65..............."+
        ".............200D40157FFFFGGGPQSPSVVVSQGbdjyyyyyyzzzj4PGGVVVVVVPAGA8EEKGKGPPGPGQGFGGGGFGF878877AGGGGF88E7522221000044455566533000024444454GGGPGPPPGPPPP78767AG856FF8FPPGKGPPFGFGPGPPPPGPPPQPGPGF620............."+
        "..............8E540147GGGFGGGFQVVVVSSSSG60Syyyyyyyzzk4PQPVVVUVZF47887FGGGFFQPPPPPGFGFFGGF768A56FFGKFFFFKF7000000000224556666640002EGFGFGKKGKKGPGGFGGPPPQQQQQQP602655APGKGFGFGGQQPFGQGGGQQPFFQPFG8411............"+
        ".............166131458KKGFKGGFGTVVSSSSSQP6Tyyyyyzzz_k4KPGVVVVVVG788EFGKGGFFPPGGGPGGFAFGGKE7FG8AGFEA7EGFE541000000002455677766521028FFGGPPPGPPPKGFGPPPGGPPPQPPPA67G87FGKGKGFFPGQPGFGQPPQPPGFEPPPPG655............"+
        "...............624458FE67KKKKGE865FSSSSQG5Tyyyyzz___k4GEAZVVZ7777AGGGGGGFFGGFFFFFFGA8FEGGFGGPA5666658AFFFFPPGGP600044567840004GGGPPQQQQPPPEEEFFFGGGGGGPPQQQQQPQPQQPF877GPGPPPQFFGGGGQQPPQPGAAGQQGFGD1..........."+
        "............0454144678EEEFKPGEEE75FSSSQQA2Szyzz_zyyzk4GEAYSSV88877PPGPGFGFFGFGGFFFFF778EFGPPQPAE86545877AFFFGFF600000476544426GGGGGPPQQQTQQPPPPPPPPPGPGGGPQPPGGPPQGFF78FFEGPQPPKGFFGPPPGQQGF8FPPPGGE2..........."+
        "............1102044677FPKFGEEEFF8E54ASPG84Szyzz_zwyzk4KGFFAAA78AFEPPKKGFGGGFFGFGGFFF8656FKQQQQQQPF74454568FFFA8F887004A404FPKPQPGGFFFFGQQQQQQQQQQQQQQTQGGGGGFGPPPQPPPKPF7EKKGPQPGFGGGPQPQQKEFFFPQKK72..........."+
        "............00020446777FGGF88FAEEE205GA785Syzz__xxyyk4FEFE8E766PPGGGGGGGGFGFGGFFFFGF7745AFKQQPQPPG62451226GGGEFFFGE0006404FPQQPPPPPPPPPPPQQQQQPQQQPQQTTPPPPGGGGPPPPPKQQE7FFFFGPQPPGGGGGPQQGEGFFGPPG624.........."+
        ".............1.1055678658GGEEFAEFF66868785Tyyxyzxxyyk5FAFFA8767PQPGGGKGPPGFGGGGFFEFAEGA778EAAGQQPGA8FF4556877667665201557AEPPPPPPQQQQQQPPPPPPGGGPPGPPPGPQPGGKGGGPPPPPQPGGKFGGGPQQQQGGFGPQPGGGPPPGPPF7E4........."+
        "................056667648FGFGFGGAEF7547874Tzwtwxxxxxm467A887777PPGGGPPQQQGFGGGGFFFFFGGGF77788FPQGGPGGG644455466666544205PPPPPPFFPQQQPQQPPGFFFFFGGFGFGGGGGGGGGGGGGPPPGPQPGGFFGGGGGQQPFFGGGQQGGPGGGAFGP702........"+
        "................055656568FFEEFGFFFFFE66775QqvxxxxxxxmQaA78777AFGPGGPPPGGPGGFGGGFGFEEA87777876AA8AFFGFE88EE44444542200568PPGGQPPPPQPGPQQGFGPFAFPGGPPPPPGFPPFGPPGGGGPPGPQQPGGGFGFFPPQGFGFFGPPPGEFGPGE7E521........"+
        "................035655578FFEEGGGGGGKG87786GZtyxxxxxxocj7687A7PPPPPPQQQPGGGGGGPGGGFF6556A77777875AGPPPGGQF500200000000EQGPPFGQQTQQPGFGGFFFPQGFGQQQQQQQQPGPQPQQGGGGKGGQGFQTGPGFGFGKPQPGGFGGGQQGEFPQQG77621........"+
        "...............2156644558EFEFFPPFGGFE87875Qctyxwxxwxqgj968887GPPPPPPQQQGFFGKGGGGGKG8678AA8778645EPPPPGPPPA40200000002FPPFFKPQQQQPGFFFFGGGGGPFFPQQQQQQPGGGPQQPGGGGGGGPGAPQQGGGGGFGQQPGFFGFFGQFGEKPGGE8621........"+
        "..............00666602556FFFGGGPGGGGGFEE85GcsyxwwwwwtwwQ4EAA7QPGGGPPGGPPQK2115GPPPPKGGGPGPPF7565567668GPFG700000000EFFGGPPKPQGFGGGKGGPQQPGFPGGFGGGGGGGGGGGGGPQQQPGGGFPQGGPQPFFGFFFGGGQPFFGFFGFGGFFGFFD8720......"+
        "..............14655702547FGGKPGPPPPPPGFEE5GcsyxtwwwwxwwQ5FAEEFFGPGGGGPGAGE1525KPPKPPQPGGPPQG8EF7667777GGFG7225420008FGPGQQQQPGGKPGGGPGPPPGGPPGFFGGGGGKGGGGGGGPQQPGGGGPQPGPQPGFGGGFGPQPGGGGGPGGFGFFGFFEEE40......"+
        ".............60266660045677657GGPPPGGGFFA5GcsywwwxxxwwwT7FAAE45GGGGKGGG2020FFGPKPGGPQPFFPGPGGGGF66666688A8878667720AFGPGGPQQFGGGGGPQGFGGGGFFGGFFFFFGGGGGGGGGGGPPFPQPFPQQPGQPGGGGFFFQQFFFGFKPPFAFFEEFGEDE20......"+
        ".............24566750056666206PPPPQGGGFFA6GcsyxxxxxxxyxQ4GFFE14KGGGGGGK20008PQPPPGGQPGGPPGGGPPQG5555667777777668700KPFGPGPPPGGPGFQTQPFGGFGGFGFGGFGFGGGPGGGGGGGGGGQTPGPQQGFPPQQGGGGGQPFFFGFFFGGFFFFFEFFFE20......"+
        "...........574466664014668E628PGPPPPFEFF86GfqyxwwxxxxxydTPAFE12EEEFGFG60024GPPGPPGPGGGGGFEFGKPPG7677656655666562444PGGPPPGGKPKGGGPQPGFFFGGGFFFFGGFGGGGGGGGGGGGGGKGPGGGPPGGFPQQGFFGGGGQPFFGFFFPGEFFF65FFF40......"+
        "..........124666666414677GPQA1106KQP601686ShqnowwxvpsxxtxG8A70000000000005QPPQPGQTQGGGFA57AFKPPQQQQP4224444464002EGEGKPQQPFGPPPPPGEFGGGGFGFFGFGFFFFQFFGQGGGGGFGGGGGKGGGGPPPGPQGFGFFGFPPFGFGGFQQAGFF77EFF50......"+
        ".........21245565222568AFPQQG55268E62006E5avxvtywywtwzysv98A52400000047648QPPQPPQPPPPGGGE888EEGQPQQP8765241000000EFGKGPQPGKPPKKKPGGGGGFGKFGKGGGGKGFGGGGGGGKKGPPGGGGKKGGGPKGGKQPGGFGGGGGGGFGGFPGEGFFFFEFG85......"+
        ".........10544441002688GPQQPGKF010000005F6bz_yzyyyyyzyzyzP78754100000FQQPPPPGGPTQGPPGPGGGE86458FGGKGKPG70100000007GFKPPKGPQPFFKPPGGFFGGGGFPQPFGGPPGFGGGFGKGPPTTPFGGGKGGGKGFGFGPKGFGGKKGFGFFFFFFFFFFEE86AKD10...."+
        ".........1000001112577APQPGGGQF000000045A9dyyyzzzzyzzzz_-G9GFA7620112EQPQPPPGPPQPGPPGGGGGFF6468FFGFGKGK6020000022AGGPPPGFQQPFGPKKGGFFFGKGGPPFGGPPGFGFFGGGGGKPQTPGPGKGGGGGFGGFGGQQGGGKPPGFFGFFFGGFFFEF846G820...."+
        "...............4168FEE566GPGGGGFEEE8884QokvyzyyzzzzzzyzyyrogeTPAEFGPPPPQQPPPPPGFGGGGG76GPGPF76655677EFFK752210267FFGKGGGGGPKQQKGGGFFEFKGKGEEFGFGFFGFQQGGGGKGGGGPPPPKGGGGFGGGPGPQPFGGGGGGPF6AGGFGGFFGGGA88721...."+
        "................06E8E7544PQPGGFGFFF8EA5Qw_zyzyyzzyzzyyyyy_zwzTAPPPQPPQQPPPPPGFFGGGFFF75FQGPG6445455578EGE7565018FGFGGFKGGPGGQQPFGGKGFGGGGFFFGFGFFGFGQQPFGGGGGGGGPPKFGGFFGGKKGPPGFFGGGGGGPA48FFGGGGGFFGGF7421...."+
        "...............43DF887445E87FGFFEFAFG7GTyzyzzzzzyzzzyyzyzywwycVQQQPPQQQPPPKFFEFGPGGGAFFFGPQF5545566566786556601EFGGGGGKPPPGGPPKGKGFEFPFFGGGFGGGFGGGGKKGGKGGPGGGGGQGFPGFPPGGGGGGFGGGGGGGFPG6EGFGGGGG76GPG6220...."+
        "..............01DD8876555625EFFEEEEFF8kr_yyzzzzy__zyyyzzyxxxwyybQQQQQQQPPPGFEEEGGGKE8GGA7GPA5522446520222122201FFGGGGKGGQPFFFGKKGG847GEEFFFGFGGGFGGKFFGKGPPGGGGF8PGGKGGPPPFGGGFFGGGFGGGFGGFFGGGGFFG75KGF5220...."+
        "..............21ED6544555757EFEAAFFA79u_yyyzzzzzzzyyyzzyxyxyxy-c9GAA8GPPKGGEEFFGGPGFFFF78FGF6642057600000022204KFGGGGKGGQPGGFFKKGG858GEFGFGGGKKGFGKGGGGKGPKGPPKE7PPKGGGPPGGGKGGGFPPFGGFGGFGGGKFFFFF76KGG6420...."+
        ".............0476550000567766878EEA6o-yyyzyzyyyyyyyyzzyyzyyyyyyz-_zzzTGGFEEE8AFFFFG8777A878785620000004557405EEKGKEAGKPKGGKGGGGGG7EFKKKGFFFKKGGKKGGGGGFKPGFKPPGGPGGKGKPGPKPPGGKKK75KGGK88FFGGPKFFFG85EGFKE40...."+
        ".............2052410000456787778E8TYrzyyzzyyyyxyyyxyzyyyzyyyyyyyzzzzyYA8A8FFFGA8FA887766655666640042005625404F7PGK78FGKKGGKGGGGGF7FPGKKFAAFFGGGGKKKGGGFPGFGGGGGGGGGGGKKGGGGGGGPKG77GGGG66FGFFGGPGFFE78AFGK60...."+
        ".............204220000255676667887mxtxyzzzzyyxxyxyyzyyyzzyyzyyyyzyyyzvuuururrmEAF88777657665554508egba6557405E7PPF7FKGKPFKKGGGFFGFFF766AFFGFGGPPGKKKKKKFEKQKFFGGGPGGGGPPEAGGPKFAFGPGGGG76FGGFEFGGFFFF87FKP60...."+
        ".............004100002565554455665ptwyzzzzzzyyxxxyyyxyzzyzyyyyyyyyyyz---___xzp65887665566662210002gjfl4257405E7KK87GGGKGGGGGGGGFFFF87766EGGKGKGPPPPPPQPE8KQGFKGGGGGKGKPG76PGGGA78PQGFGG768GKFFFFFFFFFA68GG65...."+
        ".............0220002360024555545SfwwzyzzzzzyyxxyyyyyyyyyzzyyyyyyyyyyyzzzzyxvsqooT256541042422QdddghlV6dgT540586KF8FFGGKKGKKGKGA8EGFE77877EGFFGGGE8EEE87KGFGFGGGKPGPPPGFAFPGKKGF78PPKFE7667FGFFGGFFFFG857GGF7514."+
        "...................3330015666409inyyyyyz__zzzyz_z__zzyyyzyyzyyxyyyyyyzzzzyywtwtxY055540000000TjihllnS1gnZ550487767FFGKKGPPKKKF45FGKF77767AGFGPGF8787668GGGFFGGGGPPPPP77GPPGKGGF78PPPF75677EFGGFGGFFGG75APGFA745."+
        "...................0CC3026643409hixyyy-------____--_zyzzyyyyyyxyyyyyyzzzzyxwttqqQ04421010AQA5SgjhjlmbSimY45047755FGFFKF8PPKKGG66FFPG766787EGPPKE77EA78FFFFFGFFFFEKPPPAFPPKGFEG87AGPFE767EEFEGGGGFGGGGA7EPGFE754."+
        ".................000HLIIC2443305fhyyxyaTTTTTTTTTTTYvyzzzyzxxyyyyyyyyyz_zyyyxsplnF04212220YmjjjmmmmmmllgVB55047656GGFFPE7QPPKFGFEFGKF767EF88PQPPF68KGGGGFFFGGFKF76FFAFQPGPQPGEE88GGGAA878FGFFFGGFGGGGKGFFA8FE744."+
        ".................013ILILH2322105dfzyz-7020000000004v-_zzzyyyxz_zyyyyyy_soyzwqpovS02200000SllmnnnnnnllnZ4555046657FFFKGE7PPKFEEFEEKG8666EE78FPQPFEFPPPGGFFFFFFGF76FA68QPGPQQK878GPF88677FFFGFFFEEKPPKKPGF67FE742."+
        "..................13MMHCIHHCC105df--kFF1TdbFPGQQQQEQb-__zyyyzyyyyyyyyyxxtpqlnmV99565blgiilllnnnoooonlnYVS46026646FGFA7EGGGPK68EEE8777654678E88AAEE8APG88888788767EKPPGPQPGE777FG87A7642EFFFFFFEF75FPPPPG68E8621."+
        ".................40CNMHCLLLLI305df--e047u-_FQQTTQTF5T-___yx_-yyyyyyyxyxwwstpqhB24000VnnnnnnopnnqvqomlnVcb56026646GKA76GPKQQP46FF8767765467888888887EPPE67E745787AFKPPPPGGKA867PF77A6642FFFFFEFFG86GKPQPF7887621."+
        "................3CHLNMIILLLII305df--e056ekkAKKPPFG87a-z_zyy__yyyyyyyyxsopobScZRVaYZVcnnnnnpqtplowtollmghc57006656FF688F8FGGF468E76676640256778788768EF877EA6688AAKPPGFPFFG7767FFE872666FFFFFEFFGGGKEGPKG6667521."+
        "................0JONMMMMLLIII305df--j064244664454557b-z_zz__yyzyyyyyyxpilf204BSnposqqsqsqtwtwsllooommnnnc98005566888FE8877777667666666400257787776766665557887AEGQPK87GPGF66888888705EFFFFFFPPGGKPG7EPPK5147521."+
        "................0JOMNMMMMIIII305cc--e042022422100244b-yzzzzyyyyyyyyyxsqnng0009Binoqqssqstwwxwqqspoolnmllc9700266676AEEF8776666767776665000467787666766554467777GQQF8768PP877887665502FGGGFFFQQPGPGG77PPF4056421."+
        "................1HNMNNMMLHCC3105cZyzvr4524444222247kvzyyyyyyyyzyzyyywnc509Zgglnoposxyzywqwxxtptttpnllmlhb5500266777664221000000000026650068201002565655556787777777778888878777641105FFGFFGFAEFGGPG77KPF4246411."+
        "................2JMLLIHHH3000026YZz_y-4002245421004yyyyyyyyyyzyyzz_ztod45Sbfhlopqqwzz_zxtxyxqssttpolilgcb94002655668524211000000000166510EE000000465566667877776767768767888876551047GFFGGGGFFFGGPF77KPF5415111."+
        "................3HJC332330427TY24AoovxYY42222221Tbdxxxyxxxxyyyz_wtvtnZVVdjonosqwxxxyzzyxwxxwttqponnlhgVVV9400268AFFdbG7EFFFE7667766542200275577652222222578777776666666677876444578FAEFEGGGPGFFGKGF77PPK6500121."+
        "...............033110011018Tbdb000ontyvo12222022e-yyxxxxxxxxxyzztqnog99bnnqqpstxyxxyzzxxyxqqxwqllnnlhfcbV540026PQSFZbS8GPGGPFFGGPF520000005EEFGG400000026878767766666666668720004FKKFEKFFFPPGFFFKGF66QPP8500021."+
        "................000001100YbbdccZG7TGfwpoljdY70BdltstwxxxxxxxwtvpplZYTbgnppsxxxxyytwzzywxxystxtolhhhfcV86202148SghpwqtZ6FFQPGFGPPGPPPGFFFE62458FEE77667852455426776666122444446EEE8GGGGGGFKPGFFEFGFE65GQP8400204."+
        "......................002dffffcbSF15gyptttpoQ0Stssstxxyyyyyytqtqsf001dhpswxxxxxxwnsyyspwyxxxwpnlloojgb00010124Axyx-toT7FAFA57PQQPPQQQQQG850005F88FEAFFP70000015766677000000016FGKPKPGGGKQPGAGGFFFF8667PK7400401."+
        ".....................103GffhgcZZYS5GcjnihifhG0SgininopsttwxtnopoofGFQmowyxyxyyyyxtwxxqowxwwtsnnnnccZdb9A5200245jgbdbQ8GFGA88GPQQPQQPPPPFA76657FEAE8EFFGF6676556666666244222246FFGPKGPPFQQFAEFGFFFFE666FF7400...."+
        "....................005acghiiffggeYY96ccZccZ7076ShfhiilllnlZRGRGFVooosxyyxxyyyyxxyxxxwttqpponmlll999B9A55RVTQPTTQPKPKGGGFGGPPGFPQQQQQQQQQQPGFGEFEEFFFGFGGPPKE654222206E88EEEEFFGGGGPPGGQPFFG68FFFE8667886400...."+
        "....................008ghinlnillhjgd40cfdgfg70609iilnoonnni900001Vpqopyyyyyyyyyxwtwwwxwvoopomnllm9952225RgqnaQQKKPKFPPFFGPPPQPFPTQQQQQQQQQPPKGFEAEGGE67FGPPPK602000008FEEFFFFFGGGFGPGPPGFGPP57GG866667676500...."+
        "...................1Yfhnnnoonomlmldgga100221000117965554444dqnniinxyyzyzzyyzzyyxtttssqtsoolocGA999r-_xz-ylYPPQQQQQQQQPPPPGFPGGGGGFFGPPQQQQQPPQFEFGFFFEEGFFQPPPGKKKGGGEEFFGGGGGGFFGGQQQFPPFFFAGKG756677766500...."+
        "...................0anhnnoooooonmjgjgc641000000000000000000dqoqsspyyyzzzzzzzyzywtwtttssqnppoV00009ovwwy-o95578A8787PQPPPGFAEGGPKGGPPGGPQQQQQQQQPGGGGGKKE67KPPPQQPGGPPGFFPQQPGGGFFGPQQGFKPPF7FGGK666667656500...."+
        "...................0bolnopqqsqppolljgeZYQQ70009ZZZbcddffgdgqtvwxyxyzyzzzz_z___ywtxwqqsoodccV9Yggjotstwy_vmokjjkkjeeaPPQPPQPQQQTTQTQQQGKPQQQQQQQPPPPKPPPFFGKPPPPPPGPPGGGGGPQPGGGGGPQQPGKGPPF7FGGK757767206400...."+
        "...................0cqnoqstvwtqqonlljdcbSQA000Bffhhlqsttwwwyyzzzyyyyyzzzz_twwvswxxtnnpnoZ5501jxxyzyyzzzyz_zyyxyzzzzjFGQPQQQTQQQQTQQQPFGGGFGGGPGPPPKKPPGPQQGGPPPPKPGGGGGGFGGFPQPGQQPPGPKPPGF8EGPP757787004401...."+
        "..................PYlqoqtvvvtsqpoomljddeT42GdbgpstsswxyxwvxzzyzyyyyyyzzzzzyzyyvpwtpnlVSZRemjjrtxyyyyyyyzyxywwtseaaYQPQQPPPPPQQQPPQQQPPPPPPPPQPGQQQPPPGGGGGGGGPGGPPKGFPQQQPGGPQGPGGPGF8EGGGE7FF88657878402420...."+
        ".................0PlnqqwyxxxwvsqoomllgjjG05Bilqtppns_z_-____zzyyyyyyyzyyzyyz_-wosolnm9042r---_z__zyyyyyzyxxxz_zj6EAGPPQQQQGGGPGGGQQQQQPQQQQPPGPQQQQQQQGPPGGGGPGGGGGFFTQQQPPPGFGKPGGQG66GPF86FA566478874104......"+
        ".................0SlnwxyyxxxxwtsspnljjYZS4BUlqwvonovzyzz__zzzzzyyyyyyyzyyxxyxxsoonlgg419SszwwwtwzyyyyyzyyywyvrrkPPQPPPPQQQGFPGGGFQQQQQQQQQQQGEPPPPPQTQGKGGGGGGGPGFFGPQQPPGPKGFGGGGFPG88PGF75E74665788D2111......"+
        ".................0Soyyxyxxxxxxwncfnjjj2Smjmsx__zyyzzyzzz_zzzzyyyyzyyyyzxttttssonnnmVBVjmsxywtspqzyyyyyyzyyw_eGPQPPPPPPQQQPFGQQQQPQQQPGGPQQPPGKGGKKGKPKGGGKGGGFGQTQPPPGPPPGGGFFGFGGG78GPPKF76775566778D2111......"+
        ".................0SpzyxxxyxxxxxhBVmmmj0Stvxz______zzyyzzz__zyyyyzzzzzzyqppsqponnnlmR0mz-_ywttqopyyyyyxxxwwx-e7FFPPGPPPQQPPGPQQQQQQPGFEFFGPQQQQPGGFFGGGKPKGPKGFGQTQQPGGGGGGFEFFFFFGG68KPKPF8677515777862100......"+
        ".................0Snwzxyxfnxwxwsqsld59nlxwvy___zzzyyyyyyz_zyyzzyz_ywqttqtqpppolfdjd9SS57AntqtyyyyxxxxxxyyzGAPPPPGPGGGP77QPPPPPPKGGFFFGFGGGEE8878FGPGGKKPQPPPQQQPGKKKKPPQG6EGFGFFE76FFFFKF776564047767400........"+
        ".................0Sfx_xyxfpxwytqqsoe05tlwwwyz_zyyyyyyyyyz_zyyz_y__ytpqtonnnnnldZZga15104Sptqt_zzywwxxy_---GGQPPGPPGGFPFAPPPQPKPKGFEFGGGGGFE87668KPKGGGPQQQQQQQQGKKKPGKKPPAGGFGFA855FFFFF8677554555666200........"+
        ".................0SbsyxxwswwwplpqtZa54vpyyxxzzzyyyyyyyyyzzyyzz_zxwtvsqsfZcffccURRSP000TmsxxvwzzzywwwxxykddPPQPPGGGGGGGPPFGGGFEEFGFFEFKPGFFQQQPGPPPPGGGQPGGGGGFGKGKGGPF77GPFGGGF8656EEGF6666652266455446........."+
        ".................0QZoyxxwxxwwcZqsv25GV_xytlozzzyyyyyyyyyzzyzz__zvsqtqpqcVdffffYBB59500d-_zzyy_zzywwwy-_T55GPPPPGGGGFFFGGGGFEE766EPGEFPPPGGTQQQQQPPPGGPPPGGGGEFGGGKKGKF67GGGFGGA7656FFKE556656015655214.........."+
        ".................0GYdihnpttttRRnss15j-_zwpwxzyyytnpyyyyzzyz_zyztpnhlihhB4AA755259159mpvzzzzzz_zzyxwzmP97AAGGQPPFFF87E8EEE8EKQQPGGGPPGPQQQPQQQQPPPGGPGGG77EFFGFFGKKKGEFPGGQGFA866765QG86554451016665005.........."+
        ".................0FSfiilntwwwSBhqp04dyxqqtzyyyzxpchxyyzzzzz_zzzvqphihhhA0000000295VUpyxyzzzzzzyyxyy-g55999BBPQQFGF656778F87PQPPPGGGPPQQQPGPQQPQPPPPPPGE667FGGGFFKQPE7GPPPPPF8667777QF66554420046521146.........."+
        ".................8TSSbfhinpopB5Vil02cyncnwxxyyxttpsyyyzzz_xstsspnnZccccR1665555G81VpxyxyzzzzzywtwvstojggggeeTFGGGF6767FGPGFPPGGGFGGGKGPKPPQQQKFFPPKGGGGFEFKGGKFFFKFA8QPQQGFEE77778FA766545400254401FG..........."+
        "...................D05Zcfinno94Vmm01avdUpzyyyytowxyyzzz___xonllihh24445204......50Tyyzzyzzzz_ztswphipsqsstsxb5AE88688FPQQQPPPGGFFFGGE778EGKPQP67777668GGFFFGGGGE678FGPQQPG788876AQP6675655200464101G............"+
        "...................55EYcfinno94Vhg00YsZUp_yyzzwlwwxyzyzy__xsniiiin45441112.....F51d_zzzxyzzz_yttxtpqspppoppsa6F8888FGGPPPPPPGFAEFEFFFFEEEFKKPG7777766AGGGGFFFEFE66FPPGQPKF875776FQP66765422004444149............"+
        ".....................E000000000000005dVBcssssslUtyxxyxvppnihi20111G...........51ow___-wsqqsqqqsvwttssqqqsv57EGFGGKKPPQE6788766655556FGGPPG8776667EQQQPPPPPA545667GKGK87887665468A8786650000200005..............."+
        "......................245666665D55547bYBVmopppiRosstttsnnfggg7D6557...........50l-_ywwsqppqqsqtvtsqqppnomm7FKFGGGKKQQTG6777765555557GPPGGF6666566FQQPPPKGF8544568AFGF8766776226EA7877621000002221..............."+
        "............................A898...9FQ859RcfffV9cfhhhffZcBBGBGGF.............91SoywonnnnnnoopqstsqsonpSG7AFFGFFF8AEFFKE776675547GGFFGGF8886667EEEGPQPF876666446EFA887886672446A88887762780111..................."+
        ".....................................4045BfiiiZ4cllnniihh00008...............71pyyvlnonnnnonnttwtttsopA24688AAE76666776666665548GQPGF87666655EQQQPPPGA66655525FQQ86666667600688777666508.0011..................."+
        ".....................................45AGAYcccV2Zdcdddfcf97D9................52qstqgggfggghlqtoonoggbb76E87777777878865566657657AFEA8866665567GGGGGFFA88765446AFF7656554520266666555465...0....................."+
        "........................................50000000000000000...................5DoqG2200000041Stplnnf5554444666666776777665667KKGE6677888887776687777788776874265544555442000555662000014.........................."+
        ".........................................111111011111111....................5FmnSA8555599dgipiZcZZ9664222445556666566787556EE86557777765655678866777777245677665555520000012444430011..........................."+
        "..............................................................................GF5......79chfdY599542200000000012220467765555556566667665421677867666678005FE76665540005200000115................................"+
        "..............................................................................00.......40199970100000000000000000027E877666666677D776664424666666787546016E76555541004E500000001................................"+
        "........................................................................................5EFEEE8766655556666679E0024422211111122222255222466666455542224787520000204B9999777765.................................."+
        "..............................................................................................................7000000000000000000007.846D86666622004524666654444111............................................."+
        "...............................................................................................................55555555555442110000..76D76654585555A50044444248.5..............................................."+
        ".....................................................................................................................................0333311004459..0000000011.................................................."+
        ".....................................................................................................................................000000000.................................................................."+
        "................................................................................................................................................................................................................"+
        "................................................................................................................................................................................................................"],
      portrait:[62,[0x070707,0x09100c,0x05201b,0x131210,0x1a1615,0x1e1d1b,0x25211f,0x292522,0x391b16,0x342822,0x052d2e,0x063d3a,0x282b29,0x2f2b29,0x38322f,0x034748,0x094847,0x134744,0x2b4844,0x075556,0x012961,0x074965,0x065e60,0x415a68,0x0c6263,0x0e6c6d,0x147576,0x09557d,0x167e7f,0x06769d,0x1c8687,0x0f86a8,0x447689,0x522820,0x4f3c30,0x67392d,0x783b30,0x574d43,0x60594f,0x5c6257,0x506d70,0x715d4d,0x74685d,0x717973,0x847d6d,0x937e67,0x92897d,0xa2846d,0xa8927b,0xa79b8e,0xb9987f,0xbaa792,0xcdad93,0xd3b79c,0xc3beaf,0xd6c1a8,0xe3c5a9,0xecd3b8,0xf5dfc2,0xf8e6ce,0xd9e0df,0xebe6db,0xf4ecdd,0xfcedd8],
        ".............................................................."+
        ".............314..............................300............."+
        ".............1C44............................4C3.............."+
        ".......410010.3DC3.0......................0.4EC1.000100......."+
        "....34EEDDD6310CE6100....................101ED3015677DE7510..."+
        "....3EEEDDDDEDD67E6161..................3716D7DEDDD67DEEE3...."+
        "...1EEDD7DDEEEEDDD61D60................3CC0EDEEEEEED7DDEEE3..."+
        "...5DDEDEEEEEE6777D7D50................4EC7D7EDDDEEEEDEDEE50.."+
        "..06EEDEEEEE76443C7DD50................4E7D6D76677DEEDDCED50.."+
        "..06D7DEEEED4314433DD510..............04E767C544436DDED76740.."+
        "..07CEEEDD644000033C7500.03356796431..17C757430044445DED6640.."+
        "..1EDEED610483300354D4400543bbbbbb44433774633000884047DEDD63.."+
        "..7EEEE5518888434144D4635Ec5xwwwx-EC753C737410088XXX076EEEE70."+
        ".1EEDED0088888X033145D77DDwbwx---xbgD77735450088XXXXX047EEDD1."+
        ".0DD640098XZaXX833356DDDDDwwx----xxcDDDC75510X8ZaaaaX80447ED0."+
        ".0565100ZaaaX8334565DCDDEDww------xfDEDDDD776330XZaaa80014650."+
        ".1540013ZaaaZZ40337DDDDEE7wx------ucEDEDDDD5330XZZaaZ83100350."+
        ".000.05634aZX45557DDCEDEDE6z------qEDDDDEDDDD49X88Xa01300.000."+
        ".....0465aa880057EEDEEEDDE6z------YD7DEEDEDDC74048XaX5500....."+
        ".....00355aZ3357DEEEDEEEEE6z----x-YDEEEEEDDDDD5508aa66330....."+
        "....0403548aX36DEEEDEEEEEE6__---x-YDEEEEEEEDDD648ZX9774610...."+
        "....0145544X45DD7DEDDEDDEgg__-----pbEEEDEDDD77D68875544110...."+
        ".....0137D773767DDD7DDC7Dkr-------xcDDDDDD77DD65435566301....."+
        "......06DE66577DDDDDDC77Ckx--------cDDDDDDDEDD64445467D53....."+
        ".....0676664375DDEDDYYYE7iu-------_cDYYYEDDEDD765335546530...."+
        "....1354664347D6DEEDEZZYEcpx------tbEZZZE77DED575336763100...."+
        "....110474336577E7565YZYY5fx------mEYZZX3455ED64444477540....."+
        "......165111646DEEE764XYE65z-----_DDYYY354DDD5D6444444640....."+
        ".....043133145DDDDD7743E553zxx----67D534567DDE7D4454333331...."+
        ".....333034355EDD7334543430zx----_5346100167DE7D5036100011...."+
        ".......1764155EDD3000000530zxx--x-5140000001EDD551035500......"+
        "......1CC431567700EI0140041zxxxxx-53400D30i507D553035641......"+
        ".....0C7640357550EpI0yy0053zxxxxx-66700zE0sp077643144C7C1....."+
        "....0C66443335450b_NA110076_xwxxx-7DD0012Ay_0674455446DD70...."+
        "...066553133335C1c_eR01T37b_vxwwx-fED0P0RKyz07C544D73445650..."+
        "...00000057347DDC4zhTLAT3Ev--uuuu-wY9eALVRzk6DC755476010000..."+
        ".......0CDD35C47EDE_WTVA3Yvuxxwxx-wg91TTRysDEE675457740......."+
        "......1CD554CC7DEEEYIAA03p--xxxxxxxvE3AACbbEEDD6D4344641......"+
        "......667437D577DDEDC643px---xxxxxxwtg7CCDEEDDD5755047661....."+
        ".....075333C55467DDEEE7pwxx----xx-xx-vEEDEEDDD553551347D3....."+
        ".....4533007544476DDE7kxxx-ggdccccxxw-sEDDDD7D743550345673...."+
        "....44300045434475666n_-x-gD667765cx---pk77D64440560003455...."+
        "....3102A06544545654iw--x-66nsggg70w---xtbD6543403441G20013..."+
        "....0.1BB0543563454bvx--x-651354370w----xm75303403341FJ1.0...."+
        "......ABA0440553100pv--xx-C33343310xx---xw41001501301BJB2....."+
        ".....1JBB2100340Yb0juv-xx-ib31000bgx----vv46b4343030AFFM222..."+
        "....0FMFBB0A0007ooEYppxxx-__9400En_-xx-rqjYYqf341212BBFMMAP2.."+
        "....0FJFB10F000lqooEfpvx---xul3grw---xwql9flru601FB0ABFJJ2QQ1."+
        ".....1000.0ABAclqjooY3pqvwwvoo3lqqwvvuol5jllqul5ABB01011ABSQP2"+
        "..........0ABG2cl8oomY0brppp53333mpoop30jlo4orEBFBB12ABJMPSPFF"+
        "..........0AFBBA4mooomp63303nrttr73000ljlprj43HFBBB2B2AJFJFFB1"+
        "..........10BFBJG4mqqommlY0muvvutt59flllrrt9ABFFFF102B12BBA10."+
        "..........00BFAFFB1tuuoomlm4543333jjlmmmuuu2BJJ2FJ001BFA0000.."+
        ".........010GFFAFJ2tvworooomjgfffgopomuurvDBFJBFF10331BJA....."+
        ".........0430FFFBJGCrtrxrqooomooooqrvuvvpEHFJJFJF00432FFO0...."+
        ".........1550AFMFGMJdbuwvxqvqqqqqrrv-wvvDAGJJBJJ203442MJP1...."+
        "........046540FJJBOPOBhmx-rvvtruuwuw-xgiBFJOAGJF1035652PPG0..."+
        "........064661AJMJFQQPGdtxrrxwwwu-ut-nCIOPPFFJFA1154451MPP1..."+
        "........354D540FOPJMPQPJekirxxxxxvuisIOPPPMFJMA03457331FOO0..."+
        "........146D764BJPPJJQPPOGApux--xqqHGOSSQMJOOF2056771001BJ1..."+
        "........63DDDD51GPQJJJOPPOGHCvwwwIHGOPQPOMPQMFA567D7610.010..."+
        "........0475DD64BJQQJJOPPQQQHABBBPQPPPPJMSSPO2577776610......."+
        "........166377653HJQQJJMPQQQQQQSSQQPPOJFPPMFI67DDD63530......."+
        "........47067663nEHJQQJFFQQQQQQQQQQPOFJFJJJ2mw7DDDD3540......."+
        "........4507765nvt4HOPQJFJJOOQQQQQSMJFPPJF2Dx-YDDDDD340......."+
        "........433DED5nwvv3HJPQJJMMQQQQQSOMOQOMG21qx--DEDD6330......."+
        "........115EED6nwwuv3AJOQSSOJOPPJOOQQPMG1sqvwx-DEEY7000......."+
        "..........4E5D5nwxwwtjHFPSUUSJJJJQQSQMG1kvvvwwxDED661.0......."+
        ".........05C3D6nxxuxvrmCGPSUUQPPPSQPMH3suxwvxwxDDD6510........"+
        ".........044CD7kxurxxuvnEGPPQQQSSOMMGdivwuwwlwx7C75400........"+
        ".........0117C6kxgYwxrwwp5BGOOQQPJGAeqvxtvxxbpkD744400........"+
        "..........00676ErE3vxrwxvkbCGFOOJFHdrv--qu-xEgE7644303........"+
        ".........1005766g45vxmrxwqtd5BFJF2ituv-_mp-xED5774300310......"+
        ".......454004676443txfn-vqvvf5FJ2dvwquwx6gxb6367743034565....."+
        ".......4640017C6554iv5gxulvwvYC4bvvvorwk44xD5577740146DED4...."+
        "......2CC4400DDD5664k53tqjuwvwfYvuuulqv315p6DDDD4400447DDD1..."],
    },
    grey:{
      sit:[43,[0x080705,0x100f0f,0x181512,0x1e1b1b,0x281a0c,0x26201b,0x262221,0x2c2727,0x37210f,0x342b23,0x492610,0x4d3420,0x32262e,0x322e2c,0x412240,0x4e2450,0x3e3630,0x503f2d,0x524a3f,0x603316,0x67411f,0x5e4935,0x6e5236,0x7c4920,0x7d5939,0x91582c,0x602d61,0x683c66,0x67594d,0x713971,0x7e4180,0x7f6946,0x90693e,0xa36d39,0x9f7b4d,0xb17138,0xbf783a,0xb1824e,0xc5864d,0x726b62,0x9b8061,0x9d968d,0xb28e67,0xc39764,0xbea57f,0xb4a89a,0xd48e4a,0xd4955b,0xdba461,0xeaa755,0xebaa65,0xd1a66f,0xd4b577,0xe4b173,0xf1b674,0xf5c182,0xe9c18c,0xf4c790,0xf9ca91,0xf8cf9d,0xd2cbc1,0xe7dab7,0xe8e1d0,0xfad8ac],
        "......39ug9D9................366VxV5......."+
        "......35vuW772..............155Dttg50......"+
        ".....36errvH666............1631ialq33......"+
        ".....36gultM6732..........0376ewZtv361....."+
        ".....37gsXlr27630.1233220.1675wuPcu231....."+
        ".....35-oXBmu765026DGG7D101669vgPlvi61....."+
        ".....33xmPBtv22236DDDDGDD3662qtuPali30....."+
        ".....11wcPKHe3777775DDG7677D7BuAPari30....."+
        ".....12WlX8YDD77776D67777767665VNZs460....."+
        ".....1Svwa5GD77677777D7777777676Pmwi60....."+
        ".....33psO7DD7777D776777D77D77DD3qt530....."+
        ".....634B67777D7777757D7777777D776J520....."+
        ".....2206767776767667D7767D7DD77776110....."+
        ".....105DDD67667D767367D7DDD776D7DD300....."+
        ".....3777D7777HHGDDD36777GIHD777DDDD52....."+
        "....263D77777pwxxG77535D6uxwmH7DDDD332....."+
        "...023777777DgwxxxD7667DixwxL77DG7D7600...."+
        "...06777776666uwwv773526qwxv76DDD777732...."+
        "...676767367762Vsp676623Vvg33777D7736610..."+
        "..1237D666320000H63333332H50002D3D776321..."+
        "..10D377751L9000033636732101088036777711..."+
        "..037367991zI0II035366D5310d01z0599DDD31..."+
        ".335225ovm2yS1080577777771004Az0MvvKG6732.."+
        ".1333boswwL6fAJAA57D7775658J8b50bwwtb6511.."+
        "..1254stvvV10210Nk7D77776P144001uwwoK310..."+
        "..123nswwwx92104koM77777nnZ1129xxwwtsY21..."+
        "..156mstwwx-OLWwstaOPPWWottpOOxxwwwtc5200.."+
        "...313BtwwxxwxmxwtO1122LuwxvxwwxwwwZ5010..."+
        "...012ptxxxwxxuxvv12fG62iwxvtwwvwwwlB22...."+
        "...0019qvxwwxmxxwv112211iwwxmxwwwwv8221...."+
        "....1134rtwwxmxxwwi2101MvvwxlxwwtoY100....."+
        ".....1228ktwxopxxxxv209vxwvtMuwwmB210......"+
        "......001MBowuLxxwttXBmsxwvhYwtcO630......."+
        "......00135XkohMvvaK42BossbWtocH76300......"+
        "......1123695Zms5448mmb454YncK5332130......"+
        "......1F135322MZmsvwwxxtoaaP5631111E0......"+
        "......1R62322328BXlmrrmcXPJ3333111FE0......"+
        "......0ECF23233212244441012322212FQ60......"+
        "......1EFTU221112223653211222102FTQC10....."+
        ".....067RUUE3001226333322121036TURC120....."+
        ".....266ETTFTT11236311222111CTTFTQ0122....."+
        ".....7765ERQTUQFRQQEIS1FRTTETUUEQ122260...."+
        ".....62D621FTUEQUTQQj_2ETUQQTTQC1667370...."+
        ".....12DD633FTEUUUFEf_1QQUTFFFE06676632...."+
        "....1377D76563CTTUFEdf2QTQQ6E1167676675...."+
        "....276D67767761CFC3Sd1EFE713667D777625...."+
        "....36776777G7D5621001016636D3777777732...."+
        "....13D7777777DD760fyyy27D7DD77677D7551...."+
        "....277776777777D3Sfyydj77DDD7777667661...."+
        "....2676677DD77771jy__jId77DD7777667723...."+
        "....2776669DD77671fjyjjGd677777677DD772...."+
        "....27773qWwYB7771jdffded67D9BlKpHDD6D2...."+
        "....26773btwwsL9D27jIISf1799huwwg7DD762...."+
        "....127766qwwwrrmH23DD715Vmqtxxxe763311...."+
        "....127276twtwttwHL73225ipwxxxxv6766710...."+
        "....0127D7LtwwtwwxqD755Lrxwwwwwt9672710...."+
        "...1123D777lwwwmrthe776hWxrtwwtPD77D3112..."+
        "..023166766MmtowYbMI777GWhvwwtkG77D330330.."+
        "..2630337723blbHc2H37373q8tHmb5633D2113D2.."+
        "..763203333331n2O51277761m0NYB332331023570."+
        "..67320267D7711022236372110B23327322026DD1."+
        ".37D7201767733210222223211123377772003DD76."+
        ".6767520D67777332111111211236677756025D775."+
        ".3777320677777D322000100153272773330377723."+
        ".3377320377D7776Y20200010Z3777776230227762."+
        ".2367330277D7D75X10220100PM777DD7511223733."+
        ".22663312677D779kW0221110Xl7DDDD7982222621."+
        ".02333230577D7GBna0231320klDD7DDMB02332220."+
        ".03333220ZK7DhBooc0231331moO6679WJ02233210."+
        "..0223321NAkBnnsoo422023Anobq3HBaJ1116210.."+
        "..01222108kosntvws8220228nwtobmsa11122210.."+
        "...020110Answwvvwr8330218nwwovsta4000220..."+
        "....04PPJ4awwwvvtr8220228owwwwtvJ4NZP10...."+
        "....8ZlcPJkwwwvxtwB11021AswwwvxwJZclkk4...."+
        "...0XmmmbAcvwwxwvx401032AswwxwwwJZcmckP0..."+
        "...1mPmmZAcxxx-v--800010A-xwwwxxJXPmmPl1..."+
        "...1PBccPAc-------B00400P--xxxv-OZKkcAP4..."+
        "....84NNJ4u--x-xx-L1...1e--xxxr-tA8KK48...."+
        ".....00014-vhxxtu-L....2e-ux-xp-xB4100....."+
        ".........4cxOx-h-x8....2O--i--Oxl8........."+
        ".........8JlLxxelZA.....9lrg--MlN0........."+
        "..........4NAZZKP8.......KPNaa8N1.........."+
        "..........................................."],
      back:[34,[0x070607,0x0a0d0b,0x0f0f11,0x131514,0x181615,0x1a191a,0x1c1d1c,0x21201f,0x2a2018,0x262320,0x262423,0x2a2827,0x2c2b2a,0x2d2b2b,0x2e2b2c,0x302533,0x2f2e2d,0x333130,0x403527,0x3b3739,0x4b3723,0x573d25,0x4b3e2f,0x574b3b,0x3f2245,0x432e4b,0x4e2e57,0x563160,0x67492f,0x724d2c,0x6a5842,0x75593e,0x825626,0x855c36,0x8c6943,0x92693b,0x9e6739,0x5f3968,0x674071,0x897250,0x9f7b54,0xaa6f31,0xae7d3d,0xae7c45,0xba7d42,0xc0864b,0xaf865c,0xa9916e,0xc89153,0xc09b62,0xc2a073,0xd1985b,0xe0a663,0xd3aa76,0xe0ad73,0xe8ae6f,0xe6b57d,0xdab78a,0xe9be8a,0xedc087,0xf0c590,0xf1c998,0xf3cc9e,0xf4d3a6],
        ".................................."+
        "......5B1.................3AA....."+
        ".....1BGB1...............5HA6....."+
        ".....6BCHA2.............4HEH60...."+
        ".....5HHGHH1...........3HHHHD1...."+
        "....2CEHJHGC..........3GJHHJHA1..."+
        "....5JEHHGGC6.........AGCHJDGA0..."+
        "....6JGHGHHDA0.......6CCBBGD991..."+
        "....BBBGBHDB6155HGB6A2AGBCDB791..."+
        "....B7GBBBB77CCCJHGBA94ABBEBGA1..."+
        "....6BBBBCCHJDGBCGBCGABDCDEEA61..."+
        "....66AD9EGHHGCDBGGCCBDHHCHHB51..."+
        "....57AAHHGGDGDBCBCDBDHJCHAC730..."+
        "....077HGCGDCGEDECCGGHGHGGH752...."+
        "....37JEGDCDEGBCCBCEHJHHHGGB761..."+
        "...12HCGECGDBCGADDCBDGHGGGCD532..."+
        "....66ADACCGBDCBDHEGGHBDBDE9D61..."+
        "...17ACAJAHGDCCBBGDHJGCCDHCGB72..."+
        "..16BABEDDBBCCCBABDHDGCDBGJGCC70.."+
        "..56A7CEEBCBAGCGABDBCDBBEGHBG662.."+
        "..02BBCGGBCBBDBEBBHAHHBHCDGGA762.."+
        "..15AEECAHBCGCDGBCBHCGCBCAGGGB74.."+
        ".17AG6G7AGABC9CCBCCGBGHGCCBD6AG92."+
        ".26B7BGAA6JHCCBAACGBHBBGE99AB6662."+
        "..35A7A7A7GG6D9B6BGH6BCD5GB67632.."+
        "..1444AA4B79A55G45AEB77E56773360.."+
        "..1255966J43A5650355GB4676754320.."+
        "...374A5563311321012377544655320.."+
        "...177445344OQcbRbcbb4442346550..."+
        "....350APbbOQcbbbcccbQbQO11542...."+
        "....10OQObbQAFFFFJJPPORbOQF11....."+
        "....3PQbOQ125957DGDE300PPRQF3....."+
        "....2QQ456ABCCBAGGBBDB5725QO2....."+
        "....2F1AA4CG352n435ACGE6A62O2....."+
        "....139DABIdrdz__zoUBGGGEA631....."+
        "...02AGBB8Lwyy-y_zyxzNHGGGA53....."+
        "...26AGC8-e_yzyyyyzz__UHGCCC71...."+
        "...66CC2v___wzzywwzz__-UCCCCA1...."+
        "..3ACCBLz-zz__okeov-rz_z4GDBA1...."+
        "..5AGA1u_-z_zxGIBGI-vyyylBCDC70..."+
        "..37GCMzzyyyUK9ABCHUouxylAGBB71..."+
        "..3HC5vyxyzUSC5AAACDEexwkNGCB91..."+
        ".0AHH5vxxuwAGAAB35BBBZYy_NHGBH3..."+
        ".0CGB7VxxspAA6A513269LtxsMG95B70.."+
        ".0ABA6LwyxkBA6613324778pqI67B770.."+
        ".07B73nsxu8596123424ABVqpIABA770.."+
        ".0A6B3ppxu87B7037A5A9BStT8ACH560.."+
        ".07BB4Lpqtq7A71156BGBdTqLCCGB430.."+
        "..4AEAXtiqeYA73024C6BZh85DABC30..."+
        "..2AHD3XijiS954325767g14ACG3B71..."+
        "..27BA9fhijja4433324227AGGHGAB1..."+
        "..1AGCB8jmphZ45654543BBBDGGHBA1..."+
        "...6B9GCBWaiha9B7565CACBDBJGCA1..."+
        "...57GHGH48KTfiTX63ABDBBCCCG951..."+
        "...1GGDHB9558K7V566BBACBHJHE740..."+
        "...1AGCGEA77776556A5BDCGCCHC60...."+
        "....67CBBB69955653AACBCGGGH7A0...."+
        "....16GBAA7DB445517CHCEEED7A60...."+
        "....065677B65213317BDGDCCAE93....."+
        ".....14755652330016GA67667H31....."],
      tail:[22,[0x0a0a07,0x110f0c,0x17140b,0x1f1e0f,0x181717,0x1f1c1b,0x222121,0x2a1a10,0x2a231d,0x282625,0x2b2a29,0x302d2b,0x333130,0x381d0d,0x382d1d,0x3f3c1f,0x563315,0x3a3836,0x584835,0x693b1c,0x754b26,0x78692b,0x675b3d,0x85633e,0x826a4b,0x916c3a,0x9f6635,0x9c6d44,0x967951,0xa78655,0x9d7c5f,0xaf7437,0xac843a,0xae7744,0xb18141,0xb3814c,0xbb7d40,0xc38b45,0xc88e48,0xc49253,0xd1944f,0xac8258,0xbf8d59,0xc29569,0xd1a167,0xd1ab78,0xceb282,0xd99d59,0xdaa263,0xe8ac64,0xdaa86d,0xe6ae6e,0xd8ae79,0xe3b176,0xe0bd7f,0xefbb79,0xedbd82,0xe9ba89,0xebc08a,0xf2c28c,0xf2c693,0xf3ca9a,0xf1cfa0,0xeacfb1],
        ".......000220........."+
        ".....00vkkS_g0........"+
        "....UyyuvzyzzT2E3....."+
        "...1fxyywv_wxwmFjF...."+
        "..2-zyyyrwwxwxxwvK1..."+
        "37uzzzyyosvwyyyzxx31.."+
        "1qyz_zhUYZHNuquxxup3.."+
        "2oyyjOIHBBBBSMRpxxow0."+
        "kuxuP9CBABCACB9drtyZ0."+
        "vxtiIAB9A54B9998opxJk0"+
        "hupsBABH544A0696Strms0"+
        "2nn8CC96040146AA8ncxq0"+
        "glamB9644440449A8denX0"+
        "1XZNI969444004499EmaG0"+
        "59A85411411014545QlVL."+
        "CHHCB96A565005568Vcc2."+
        "HCHBCBAHCA99C0654DcWL."+
        "AB9BAHB9BB9HCH152YbP0."+
        "CCBAACBAACAACC90KXK1.."+
        "ABBCBBBAABA9BBB6DQ7..."+
        "AAAABAAACAAH999900...."+
        "AB9AABA9AAA9AA994....."],
      sleep:[187,[0x070504,0x0d0d08,0x121111,0x1b0f0b,0x1c190d,0x1a1716,0x201d1d,0x29140b,0x292215,0x282321,0x381b0d,0x342b18,0x422d16,0x2b2726,0x2f2b2b,0x332e2d,0x393432,0x542911,0x563819,0x683d1a,0x533c29,0x66442a,0x604b35,0x645544,0x637074,0x763d19,0x87451c,0x7f5126,0x915523,0x7b5434,0x906036,0x856444,0x8b7053,0x897e66,0xa45a20,0xa55f2d,0xa86c33,0xb86a2d,0xc17a36,0xa37548,0xb97d46,0xca8547,0xac8358,0xc99258,0xac8a66,0xca9b66,0xb79c72,0xcda474,0xc8b18a,0xc3beb5,0xdd8d3f,0xda9252,0xe39f57,0xeead5a,0xdfa56b,0xeead6b,0xf2b672,0xf5c173,0xf3bd82,0xf7c586,0xf7c68f,0xfad093,0xf9d49d,0xf7dfac],
        "..........................................................................................................................................................................................."+
        "..........................................................................................................................................................................................."+
        ".................................................................0000000..................................................................................................................."+
        ".................................................................12669656.................................................................................................................."+
        "...............................................................006EGGGG920................................................................................................................."+
        "...............................................................26FFEEFEDD54................................................................................................................"+
        ".............................................................006FEEFEFEEEE00..............................................................................................................."+
        ".........00000...............................................22DFFFEFFEEEF11..............................................................................................................."+
        "........122111..............................................01DFFEFD59GFEE5520............................................................................................................."+
        ".......556EED92000..........................................05FFFED502GEFED521............................................................................................................."+
        ".......06EFFFF0000..........................................05GFEE5121GEEDE5204............................................................................................................"+
        ".......1DEEEDDFFG54........................................52DEFF6NkNV9EFEEE6910..........................................................................................................."+
        ".......0DDEFFEFFGF9100....................................06FGFFG3d_-m4FFEDD9D21..........................................................................................................."+
        ".......0DDEDDFFFFG91001..................................006GGFFEBUu-l1FEEDD6900..........................................................................................................."+
        ".......1DFE056GFGFFGGD81.................................10DFFDE5y-yxwg96699990140........................................................................................................."+
        ".......2DGE002GFEFFFFF62...............................0002EFEDE5m_yyu_32699992500........................................................................................................."+
        ".......2999WNX66DFEFGDE9B.10...........................126DEFED65m_yywz8196999DE50........................................................................................................."+
        "......52965-z_469EEFFDFE5000...........................10DGFFF931m_xzwwK19999DDE90........................................................................................................."+
        ".....02D995_wzULK9DFEEFFGF924..........................51DFFFF8y__xxfquw-G9DDEEEE54..............1421111112222424222234...................................................................."+
        ".....25E962zxxvzm259EDFGFGE6500.......................0205FEFF7m-zwvcqu__3DEDEFEE920............503111100013344444422100..................................................................."+
        ".....25DD62zwvvzw169DFFFGGF6515......................20215FFFF1k_yxtctu_y3DEEFGFFE51E9011000000029D99666669DDDDDEEDDD951..................................................................."+
        ".....22DD65jppvxz_i16FGGGGFDD9200.............000000010EGGFFFF0i-wsfftuzwi6EGGGGG6225665565252226EEFGGGFGFGGGGGGGGGGF9521123311000001......................................................"+
        ".....22DD50jpqvvuxd05FGGGFFD99510.............025525520EFFFFGD1d_thacquys-49FGGFF6221596696655215EFFEEEEDDFGFGFFGGGG65266999996655555......................................................"+
        ".....229D24ystqffvlTMDFFFGFED9651000....01000126D966660EFGGFGE0KzspaZpqus-55DFGFFDD9226FEFGGFEEEEGGFEDEEE9FGGGFFGFDD99DFFFFFFFFFFFFE52100011..............................................."+
        ".....12D8Mmywwqffttzl16DFFFEED662220....15322269DD66650FGGGGF5ijxsffZpfsw-42DGGGFEDF12FGGGGGFFFGF966FGFFFGGGDDFED559EDDFGGGFEGFFFE96666655512.............................................."+
        ".....12DF9G-xwqffrtvjMG6EEEDD665252001126DED9DDDE966210FGGGGF1_xvqpfapfpw_XXGFGFF99901EGFFFEDEEDDEGFFFFEDEFFD9DFGD9EFFFFGFEEGFFGDEE9FFFFFFFD60000.........................................."+
        ".....12DF98-ywsffpqtu_X19DD99566552000019DDEEDEDFFF9019EFGGFF1wuupofZpqpww_-K6GFF9DD1269EFDDDFEDDGGGDFF9D9FFEDDFGGFFGGGFFE9EGGGFGFFGGGGGGGGF921004........................................."+
        ".....12DDD8-wxspfPp_wwT0999996295156EGEFEDD969FFE66602FDDFFFE1wvufbhAUSptuuzK9FEFFEF6915DEDEFEEEEDDDED9DDFFFFGGFFEEEEEDDFGGEFFEEFGGFGGGGFFEFFEFGG9221......................................"+
        ".....129998-wxsffPpzxuW26696695951559DFFEFF66DFE966505EEDDDFF1uvtpffAHHputwzK6FEGDFE6915999DEFDEEDEDFD6FFDFFEFFEDFEEEEEFGGGGGEEEEFEEGGGGD9FFFFGGF62210....................................."+
        ".....129998-uspffPeufui369999D5652999EGGGFE99FF99F6505FEEEEEF1uvtaeaQPRputuzK6FFGFFF69156966DEDEEDDEFE6DFFEEFFEDDEFFEEEEFGGGGGFFEDEFGGGGFFGGFEFFED9E95....................................."+
        ".....116968-uapffPSHArqdC699DD1255FGGGFFGEDEFFE69F9205FEDFEDE1suvHRHecQqsttyK5FGGFEF650559555DDDDDDEEE96EFEEFGGEEDFFEDDEEFFEDFGGD9EFFFEFGGGFEFEGFGGGGE210.................................."+
        ".....216665-wxpffQJ0RvvxJ05566DFDFGGGGGGE9DGGG99DF5565EFEEDD91jvtqxaHZbftttyK5FFFFEF95055265699DDDDDDDEEEDEDFEFGFDDFGDDDEFD9D9EFEEDEEDDEEGFGGGGGGFFFED965.................................."+
        ".....116655-wxpffQK0TtwxH05256GGGGGGGGGGFDFGGGD9E626FDFFEE9662Tuuqvj3AYpqtuxC2FEFFEGE5120025669EFEDDEEEFGFEEDEE99DDEFFFGGFEDDD99EFEEEEEEEEFGFEGGGEFFEEFFG60000............................."+
        ".....116655_wwpffQH0TvxvC02126FGGGGGGFGGEEGGGEE9D659EEFEDDD5510eurve33SaaqtuC0DDFDEFD512005255DGGE9DEDEEDFFD9DDDDEEDDDGGGEFEDEEDEEEFEFFEFDEDDDDFGGFFFFFED60000............................."+
        ".....116655_vvfphPUI73SvC02EGGFGGGEFFGGEFGFEFFEFEFEEFDFD6D620KhrrpARtU3AUborqw46DDED56220002566659EDEFE96D5DF9EDDDEFEFEEDEDDFGGGFGGDGGGGGGDFGGEDEFGGGFFFFEFE5220..........................."+
        ".....005652_utbeeJeV30IrI2EGGGFFGGEEGGGDFFGDEFFFFEDEFGGE9D910Trrrp7Uve3Iqporrv359DED56520002255559EDEFEDDD6DE6EEEEEEEEFEEFEEFFFFGGFDGGFGGGDFGGGFDFGGEEFFEEFF9204..........................."+
        "......16652zrqaSZIJA3LLRB9FGGGEEGGEDGGFEDEGFDDDFEEDDFFFDDFF92KUUapaaLA7Rqqrrrv1296E9255201660156269EEDDEFEED6DDDDFDDEEEFEEEDDEDEEEEDGGEGGGFDFFGGFEEEFFDEFFEED52BI.........................."+
        ".......26563AepZaSI1L_i3FFFFGFDEEGFDFEDGE9DGE9EDEEEEDFEFEDDDD9563Uul10Wfcrrruz126D965252009D21126666FGEDEEE629DDDEEEDDFF99EFFEEEEDFFDEFEEGGGEEEFGGEEFFEDEEEEFGGEL.........................."+
        ".......2666KKdqpePUACVK9FGFFGGEEEGFEEDDGFEEFDDEDEEDEEEEFEEEDEEEFFCCA103IQrrrjj029966966500665512529D9EEDEED9656DEEEEEEFEFFEFEGFEEEGFEEGFFGGEEEFFEFFEDFFGFFEEFEEECB........................."+
        ".......2664xxvqqbJW801DGFFFGGFEEDDFE9D9DGFF99FEEEEDEEDEEEFDDEDDEE9522217ervp70126556996200656920269D56DDDFDED556DEEFEFDEGGEEFFFEFFFFEFFGGFFDEEEF9DGGEFGGGFFFEFFG500........................"+
        ".......1554wttqofIB02EGFGGFFEDDDDDEGD99FEFEEDDEDDDGGEEGGD9DEFEEEEDFEEED8WTTURL25696665220066662522259DDEEDD999556DDEEEEDEEFEFFDDGGGFFFFGF9FEEFEEEDEEDDDFFGEFFGGGGGG20......................"+
        ".......1554xvvrrrC815FGGFFFEEEDDD9FG9DFGEDEEDDDDFEGGEEGFEEGEFEEEEEFEFFE93003fr359DDD622200666669202566DEEEEDD69656EEEEFEEEFEFEEFGFEEFFFGEDEGGFEEFEEDEFEDEGGGFGGFGGG220....................."+
        ".......1558jsurrvA89DFFFFEEEGFD9D9FG99GG9DEDEDEDFDDGEEGEFGGEDEDDEEEFEEDEF601Zo156DD95251006666695025556DEE9DD99959FEEEEFEEEEEEEDEEFFFEFFFEEGGEFFFFDDFGGEDEGGFEFGFFEE664...................."+
        ".......155963UqqV69DFFFEEFDFGGDEDDDD69EFEDDDDEEGGGDEGFDFEEFFFEEEDFFEEED999550025665655210056666661255556DD15DEEE9EDDDEEEEEEF96DE6EGGEFFFFFED99FFDFFEDEGGFEFEEGGGDDFEFD10..................."+
        ".......055694dedV6DEEFFFEFEFFFGFDEE9DDDGEEFEDEEDEGFEGFFFEFEEFEDEEEFDDEEDD99D655255565221256566662156665599569DE95DEDDDDFEDEFDDEEEFFFFFFFEEEEE99DEFGFDEFFFEFFFGGEFFDFED62F.................."+
        ".......025550UI039DEEEEFEEFEDEGGGED9D9DEGFGDDEEDFEF9EFGGFFDDEEDEEDDEDDDD9699990002555200695566210026666566GE5555269DDDDE95DDFFEFGF96FEFEFEDEF69DEFGFDDDEDEEFEEFGFF9EEEF910................."+
        ".......002554UT1DDDEEEFFEEEEEEGGGFD6DEEEGGFDEEFFFEDDDFGGFEEEEDEEEDDEEE99999D9E1001555211565566200115655566GG6255556D9DE956DEEFFGFF66FFEEEEDFF69GEEEEEEEEFEFEEEEGFEEDFFFE11................."+
        "........62266019DDDEEEDGGDEFFFEDEGDEGGFFDDDFEEEGGGFEEEFFFFEFFEEFFEFDEFEDFEEEDDDEFE9526DD65559DDD9661005566699DD965229FDFGG9555556D95DEE625DDEEFFDDDEEDFGGFEGGGEDGGGEEFFF960................"+
        ".........126216EDEDEEEDEGEEEEFEFFFDEFFFDD9EFEDEFGFEDEEEEEFFGGEDFEDEEEFDDEEDED9DDD99999D965569D99665000256655669962229E9DD966555656666DE5226DDD9DEEFEEDEGGFEGGGFDGGGFEFEEEF11..............."+
        ".........029219EEEEDDDDDEFGEFEEFEFEEFFEEEEGFD9FGFDEEFDEEDEEFFDDEEDDEDDEGFDDFDDD9D69EE999669DD96652201215556656655555DD66669652555565569655566666FFFFEEEEEEFFFEFFDFGGGGFFFG8B..............."+
        ".........02115EFFD99EEFEEFGGFDEEEDFEEEEEEDEEFEFFFFEFEGFEEEDDDEDEDDEDFFD9DEDD99D99DEEEEEGFFFGG6221000255555D9555555566669665620000000000000556D66GFFEFFFEEEEDEGFFFFFDEFGGGG921.............."+
        ".........00116DFFDDEDDDFFFFGFEDEDEDEEEEEDEEEDEDFFEFDGGGEDDFDFDDEDDDDFFD9EEDD99DDEDDDFEGFGF999D96200002566666655555556522225521112222111101255655FFEFEFFEEDDEEGGDGGED9EFFGGG981............."+
        ".........0112DFFEFDEDFFFFE9DFGFEDE66EFEFFFEDDDDEFFFEGGFEEFFFFEDDEDDDEDDDDD99DEEEEDDEEFGGGF6559FF965000166656ED555556665000000DGEEEFFDDDD9F501111D9DFEEEEEEEGGDEDEFEDDEFGGGGD600............"+
        ".........0256FGGGEDDEF99DFEDDGEDEEDDFFEEFFDEEEEEFFEFFDDFEFED9FEDDEEDDEEDD9EGFDDDDEDD66ED9969EED996952550265566555652225966666DDDFFEEEGFEEFD69DDED96DDEEEEEEEEEGGDEFGGEFGGF9FG11............"+
        ".........0DF9DGGGEDDEFDEDDDD9DDEDDEFEEDDEEFEEEDEFEDDFDFDEDDED9E9DEEEDDDDD9FGDDDDDDED556966DEFEDD66525660155555555610006GGGEEE99DDEEEEEFEDDEFGGGGE6555DEDDDFEFGGFDDFGGFFEGG99E62............"+
        ".........09EDEGGFEEFEEFFEEEDEDEEDED9EFEEEEFFEEFFFEDEGFEEEDEEED9DEDEEEFED9ED9DFEDEEEED99666EEDD966555652025555555555556EGFFD99EFEEEDDEGGFEEEEFGFGF9656DEDDEEEFGGFFFFGGGEEFGG69D51..........."+
        ".........02DEFEEEGFE9DEEEEDDDEEEED66FEDFGFEEEFEEDFEEFDEFDDDDEDDEEEFGGFDDGG9DFGEDDEEEFGG656555555555500156656556611EGEEFEDDDEGGGGGGGGFEDFGGGGGEFFFFGGGG56GEEED9EFGFEFGGFFEEGGE5110.........."+
        ".........02DDEEDFEGFEEEEEDEDDDFEDD66EEEEFEEEEEDDEEEDE9EDDDDEDDDDEDEFFDDEFE9DDED9DEEDFEE966965255256500255565555525DE9FGFED9EGGFFGGGGEEDEEFGGGEFFEEFFFE6DEDDDEEDDGEDFGGGFEEFGG9201.........."+
        ".......0026DEFFEFGGGFFFEFEDEEDDDDE6DEGFDDDEFDEDDEEEDEEE59FDEDEDE9999DDDDD9DD9999EGDEEDEFEFFF955551001156666565016EDEFGGGGGEFFDDDFFFFFFFGGFFFFFFFEFFFEEFE25FEDEDDDDEFGGGGFFFFGGD22.........."+
        ".......015D9FGFDDGFFFEEEEEDEDDDEDD6DFFFEFEEEEDEDDEDEEFD6EDDDEDED99D9DDDDD9DEDDDDFGDDDEFEFEEE655551000155666662106FEFGFGGGGGFEDEEDEFFFEFGGGEEDFFFFEFEFFEE9DEDEDEE9DFFEGFGGGFFFEE66.........."+
        ".......026696DEDEDEFEFFEEEDDDEDDFE55EEDFEFFEEE669DEEFD9FDEDDEEDDFDDDDDDDDDEFFFED9DEEEDDEDEEDEED9696911252155516FGGGGFFEEFFD9EFDEEEEFFEDEEDEDEEFFFFFFEFFEFEDEDGGGEEDEFEGGGEEED56ED00........"+
        ".......0266959FEFEFFEFED9DDDEEDEFE55EEEFFFFF9DMMNK9DFEEFFFEEED9DEEEDDDEDDDEFEDDEEEDEDDEDDEEDEFFFFED66625216522DGGGGGFFDGGG99DFFEEEFFGFEEDEFFFEFFEEGGEEFEEEEFFEFGFFDEEEFGFDFDD56DE21........"+
        ".......0156669FFEFEEEEGKNNGDD9DEED55DEEDFEFD99-_zsgWFEEEFEDED9D99FEDEFDDDEEEDDEEEDDDEEED9DEDDDEEEFGDDD50225216DFGGGEFDEEGGEEDEEEEEDFFFGEFFFFGFEEDDGGEEFEDEEFFDDGGEEDEEEFFFDD9955620........"+
        ".......1111EFEEEFFFFE7g-wzm3DEDEED65EDEEEED8m-yxzuxw1DEEEDEDDDEE99DEEDDDEEEEDDDEEDFF2556DEDDD9DFEFFFED510200DFGFFF9DD99D9EEEFDEGGEEEEFGGFGEDGGFEEEEDEEEFFDEDEDFGFFEDDDDDFGF99DD6651........"+
        ".......2259EEFDDFFFEGTsywywTKDEFEE66DDEDEDGLlyzzzxxwKMDEEEFDDEF99DED9DDEEEEEGFEEDEDEEFEDDEEEFDDDEGG9D9651001EEGEEEDEFE9DDEEDDEEEEDEEGGFFFFEEFFFFEEEEEFEFFGFFDFFEFGFDEFDEEGEDEFFD9954......."+
        "......0269EDEEDEFFF9M_xwwxx_W2EEEE659EDED8gyzyzyyxwxzi6EDEEFEDFD9DDFEFDDEDDEGGDDDEDDEEDEDDEDE969DFD6665500116EDEEFFDGGDDEDD9DDEEDEDDFFEFFEEEEEFFEDEFDEFEGGGFDFFEGGGDDDEEEEEEEEEF99900......"+
        "......0569DEEDFEEFE9KwuwwxxxhVEEFE66DDEDD6gwxyzxzwzsKG9DDEEDEEDEDDDDDDE9DDEFDDEDDEEEDDEDEE69E9656696522000DFEEFDEDGGEEDDDD9DDD9DDDEDDDEEEEDEEFEDFGGEEEEFFEFGGFDDFGGF929EDEFF96EFEED10......"+
        ".....1199D66DEEEEEF9CuuwxxxxxzBEFE66EFFEE6gwxxyxyx_kEDDDEEEDEEEEE99DEEEDDDD99DEEEEEEEEEFGG59ED556666520000EGFFFFFFGGEDDDDDDDDDDDED99EEEEEDEEEEEEFDEFFEEEDEFGGEDEFGGGE69EEFED99DGEDE30......"+
        ".....0169656DDDDEDE68xuwvvxwww9DEE96FFEF96gwwxxxxw_XDD9DDDEDDDEDD9D9DEDDDDD99DDEEEEEED9EGE26ED5555551000009FFFEFGFEEED9D9DDDDED9EEDDFDDEFEEDEDFFDDEFEEEEEEEEGFFEEFGFFEDDEFDDEDDEEDE10......"+
        "....011125DFEDEFEE99D1Buvvvvvx669E96DF9665iuwxxwxW6D99D99DDFGE9DDDD9999DD9DEDDEDEEFFEED55565555552000000699DEEFEEFEEDDEDEFFDDDEDDEGG9DDEFFGFEEEDFEEEFEDFGGDDDGGGDDFEF9EFEEFEDE62DED20......"+
        "....010259FEEEEED9DD92Gwuuvvvx99EE96FG9695guvvuuxW69999DDDDDD9DEDDDDDDDDDDD622FFEEFFD6966D965555550000019DDDEEEEFGEDEEDEEEDDEDEDEEEFEEFDDFGGEFEDFDEFFFEDFFEDFFFEDEEFFDGGFEEEFE96DDF60......"+
        "......0159DFEDD99999969Fdxuvuv96DG96GF9562VututjK666652DEDE99DDDD9DDEE99ED9969FE969999DEEDD655555225100169DEEEDEGEDDEDEEDDDDDEDDDEFEEFFEEEEDDGEDEEEFEEEEDDEFDFDDDDDGFFFFFFEEEEEE66DE610...."+
        "......06DDDFFFEDDD9D9996Wghvtu86ED62996654VpqqpjG6556DEDDDDDDDDDDEEEDED9656669999669DFGFFFE965552225110199DEFEEEEEEEDEEFDD99EDEEEEEDEDEFFEEFEEGGEDEEFFFFEEFEEEFDE99DFG66FFEEDFEE6229910...."+
        "....016DEEE56EFEEDEDDDD950ItRC6995526966665AcqA56659DEFDDEEEEDEEED65EFED65669D9DD9DFEFFGFGEEE966525500009DDEEEFEDFFEEFFFEEDED9FGFFEEEEDDDEEEFEEFEFEFFGEEFG9DEEEEDDEEEED9EEEEDFEFD659910...."+
        "....016DDEE25EEDDDDDD9DD95KuL266652559656668ju52566DEDEEDDDEDEDDED65FFED966969D9DEDFEEGFEFEGGGE62252000099DEDDDDEEEEFFFFEDEF6DGFFEDDEFEEEEEDEEEEEDFGFFEDGF6DFDED9DGE9DDEDDDEEEEEFE96510...."+
        "..042569DDD66EEEDEDEDDDDD68VB66665526D656565CI5669EEFFFEDDEEEDDEEFD9GFFED9GG99D9DDDFFFGFFF9DEFD655210005EDEEEEDDEEEFEFFFFFFGDFGFD9EEEFFEEEEEEEEEFDDFFFFDFE9EEEEDEGFEDDDEDEEFFEDDGFE5210...."+
        ".1155666666D96DDEEDEDFFFED66666665555525656666669EEGFFFEEEDEEEDEEFGF9D9668rorg596lmKEEEE6522525552000029DDEFEEEEDEEFDDEGGF69FFFF66DEEEEEFEEFEEEFFFD6DEEEEFEEEDDEDDDEFEFEDDFGGD56FGE2210...."+
        ".11222552566699D99DEEFGFED66666652255556555556656DFFEDFEDDDD65699FFGVTLLLTrqrfCCLfJ8DDD6666525222000002966EED9EEDFD9EFFFFFE99EFFD9DDEEDEDEEEEEFFEDEEFEDEFEEDD699EDDEEE9EEDEGG956EFE6210...."+
        "..01110155666665502FFFGFEED5666652555566555556669EGGFFFFEDE200199E9K_zyzzxturtuuxUAGD996666522222015005655FE96DDFFD6EGGD9FGE6EFEDDDEEDDEDFE9EFD9FEEEEEEFEEED6669EDDEFE5DFEEEEED9DEFE510...."+
        "....1201522RaaaL10164EFEEDD6965559629E625555565269FGFGG5662000294NLdyyyyyyxwvuprrJZaRI86695222110026105696E96EE999DD9FFED96DFDD99996DEEEFEE96D99EEEFED96EFFFF529EEDEEE59EEEEEEED9DEEE50...."+
        ".....601220eurrd110009GFEF6156555E65FG925225560009GGFGG0000000551yyxxyzzzyxwwvtrttvvxj86665220000025105666669EE65699DDDDD99DDF95EE626DEGFEEE65DGEEFFE956DFEEG526EDDFFD56EEDDED9D659D922...."+
        ".....20129Bfrqra110006EDGG5026556D669D999555590006DDGGG0000155587sxxyzyyzyxwwwvvvvuoqU666522510002551066992699655666DDE9DD99EF62FG956EFE99EE969EFFFFF959EEFFF559EEEDD656EEDEDEDD659D956...."+
        "....01112Urtvvvwz32910000000199DD55256DEDD965600000000002999D60i_wxxxxyyxwxxxwwwwthLC66655255200255510699655525556669999699DE6656FF99996999DEF62FFFE996FFFED6596DGF52669DD9DEEDD955EDD521.."+
        "....04183aqtvwwvx7CB301111001D9DD69D9D9DD99666000000222259ED6CLlwwwxwwxywwxxxxwwx_W866955521210025551066965252445666968BE96965652699966D99DEE956EEED66DEFFD96569DFE5256DDD69DD9DD52FD9621.."+
        "....041TZpquvvwwwmk7484311116FDDD9EEEEDED9D996522256EFFFDE998kyywwxxxxxyxwxyxxwysK139666651000011555106996522CIIC8885BVLCKL825552566666D9EFD656EEDD659GGGED9969FE965529DDDDEDDDED66E99621.."+
        "....183IZoqvuwwwwylJLIC8888BKEDD9DED9999E9DBCT455669FFFGDKgVdsyxxxxxxyyyyyyyxxuuqeJT469665620125225500569E17AHHHHHCAAAIA8RoP325556566996FGD6569EE9665DGEGE966DEE9665569EDDFE99DEDD6159920.."+
        "....08113RctuxwwwxwwlAAA783MgBDD9DED999DDEDHew596669EEFG8T-__zxyxxyxxyyyyyyywtrpqccqL5665521022555220058NLestssssssshdLCCarqeI423665966DDE66665666969GG99699EEE9555116DEED9DDD9DE95256610.."+
        "....110114IquwwwwyyyuHB78B7ReAEDD9D99DDEDECHfo34256DEEF43V-yzyyyyxyyyyyxyxyzuqrrroqoT556100016555525005CIS___xxzzzzzzgB431pvvg303KC189DD666666655666DGG6556EGFE9555006EDDEDEFEDEED6566610.."+
        "......0112KcftwwxxwwwUJLAACSZADDDD9999D9E9CZooSRJK869DBVWl_yyyyyyxwzzywwxxxyxurrrofR725200255555555200143IhswwyyyyyyugVTLKfvveHK8CLJC895226666665556DGG66569DD96522116D9DEDEDDEEEED552500.."+
        ".......24USobqwwxxyxwwszJAZcZADD99D9999997UooooooY30331_yxwwwwyyyyxwyyxxxwxyyxttrqI0211100565665552000003325FWyyyyyyyyxvxxvvvuvzM0VvxL011226666565669666656565555109DD9D99GG6DDEFEE212200.."+
        ".......14abrotwwxxxyyywtQHoYHADDD9999999MUfoqrttttjgddUywyyxxxyzzyxxxyxxwwxyyyrvfP30111222656666510007CdgghhswxwxxxyyxwxhMduxutuUTdTaR85522566556666666666566222511DDDDD99GG9E9EFFE212200.."+
        ".......11AQootwwwxxyxywcpcoYAB9DD9999969Rqoooryxyyxxoqwwwyyyzyyz_wxwxxxxxuxzwtbfP0000012556565652111CMTuzxzzzxwwwxwwwwuwT1EKLsuuuziBdvp6D62565005666655665556201101DDDDDDDGEEE66FFD501100.."+
        ".......1011HPZvwwwxyxytbptccH49D999D988ToopxtuyyxxwwuwwwxxxyyyyyxwxxwwxwwwhfecPA8012212555556511CCNVVggsxxyyywxwwlVVWWWqujKKGMNWjsTEGMRLKG5005652221256665221012569DEEEDDEDDFD56FEF611110.."+
        ".........11BJYppuxwyyupbtuobP778444477Abbqz_yxyxxxwwxwxxxxyyyyywxxyywwwwwteeZS301225655555556530Ld_zxzxxxxyzywxwwV026D5guqlVGEFDiwNDGEBxW92005GF0000056662000001FGGEEDEDDDDDED69GFF950000.."+
        "..........04BJccvwwwuffftvobbZZaaaaabbbocp_yyyxxwwwxxwwwwyxyyyxxyyyxwxwxwpfede12522555555552211ATazxwuwwxxyzxwwwuiLKFEDWhhgKDGGFWiNFGFElN25215DD1111156662111222DFGFEDDDDDD9DD66DDF950000.."+
        "...........104SYYsswtfquwxuuR7788888AHouwyyywwxwxxwwwwwuwwxwxyxwxyzywfcfcY000052559D656655222BARxzyyxxxxxxxyxuuuvvvvV6E999WWGGGGFFFGFGFDDDDEE966DEDD2000002DDDFGFEDEEDDD9DEDF9555EG520120.."+
        "..........108CUQavtwtfqx_-kI300001111Awxyyyywwxxyywxwxxwwxwwyyxwyyzwupffqc010066999DEE9655301NPayyyzyxyyxyzzvtvrqheqMDFEGGGKFGFFFGGFFFFFFEED9699DDED5111226DDEFFEEEFEDEEDED9E95559G550000.."+
        "..........03IC33CSjqfcqw--n0353547857AKLyyyywwywyyxwxwwwuwwwxywwyupcaHHHHH018796D999FFE655077guwxxzyyyyxywuxxLMK9D9KFDEFFFDDFFFFFEEFEEEEDEDD999DDDE96DD999DDDDEEEDDDEGFDDE69E6252566600...."+
        "..........4HSYPHAdeeccqwV2507KE9989D6656i_yxwyxyyywxxxxwwxzwxyuqtpeaYA7337J759DDDEDE9996543ltzvxxzzyyzyxuuwtsxV9FEFEFEEEFFFEEEDEFEDEFFEEFFD9FGGGEEEDED9DDDDD9DDDDEDFGFDEGF6DD6222256500...."+
        "........00CQYYYPHA7AQcqwV010N-XDDGOO6596T_xyyxxyzyyyyyxxwtfuzwooqI7AbcbbcZcI9DDD9FE96996547AJRIPaquzyyyxxuwxVgiG6GEEDEFEFFEDFF9GGEDEFFFEGGDFF99EEEEDFFFEFG999EDEEFEEFFFFD9DED9525256500...."+
        "........01IYYYYQHA77PcpwM020NnO59GOO5552K_wyxxyyyyyyyxxwxjQqutopr303ZccccccLGED99DD999937IIAJ73HQbpyyyyxwuxzgKVKDFFD99DEDFDEGF9FGDDEEEFFFFEEF629DFEDDGGGGG9DEDEDEFEEFFEE52EDD6555555500...."+
        "........01JbYbcbZJA773e_T020001552110112C_yyzy-zwyyyyyywwhHqrRAAAZccopfppZILLCDD99699DE311333HputxzyxxxuwjGEDFEEDE999D9EEFEDDEEDFGFFFD9EDEEFFFD9EEEFEDDDDEEDDDDFEEDDDEEE66DD66656555500...."+
        "........14RbbbcbbSPH30d-T010135552220110I_yyyy_ywyyyyyxyxsare1003booooqqpZHhrUDEE969DDD611331Jqxwxxxxyxtzj2FFDEFEEDEDD9FFEDEEEEEEFGGF99EEFGGFFFDFFFEDDDEEDEEEDDEEFD11DED9DDD65666106500...."+
        "........CHSbbcccbaaR70T_dCB113555521101Bd_xyxyyyyyyyyyyhRRPPSRSdaoqpprrqrraRURF9DD99D99965538UtxwwxxyxwupfVG9FEDEEEDDDEFEDFEDDEEDDEGEDDFFFGGEFFFEEEDDEFEEDDEE9DDDDF96E996D9D65666005500...."+
        "......01QSYbfofcccaaI0L_y-i43345543110B_yyxyyyyyyyyyzyyJ3730AYcoorvutvvttrtL4AKKFE96999999337ezyxxxyzxwvppvhGEEEEFFEDFGEDDFFFEEDEEDDFFF56GFFEFGGD9DEEEFEFE999EEEDDDFFE9969ED65666106210...."+
        "......00QYcqpfbbcaaaR1LUw_lLA3333110CVUtwxxwxyyxyyyzwugJHJURaswxuwxyxxxuqpqqffaKG6566666660LwuxxxxxwuuvuuthUTNFEFEFFDFGDDFEFEDFFEEFEEEFFFEEEFFFGFFFFFFEFFDEEDDFEF66EEE5596D65566621111....."+
        "......00QYfppfccccaaS07Awxz-d0331100T_xxyxxyxxxxxyxwwsA37euqwwwxxwwwxzxuqpppooH565666666661T_xxxxxxutvutruFFddFDFEEEEDEEEEFFD9EFEEEEDEDGFDEEEEFEFGGFEEFEEDDEEDDD965DED569652255562000......"+
        "......00YYfppprpfcaaZHAAsssxg3333311dwuwxwxxwwxwwutswl7AHjsuyyxxwwwwwxxuutqqqrI622266665561V_yxyxwwwuvuuvx2GgKDFFFEEFEDFFEEEDEEEFEEEDDEFFEEFFEFEEEFEEFFEDDEEDE9D966DFD699611255552000......"+
        "......00YbffqtstqbbeahS33a_wxxuwh1Rypttwxxyxwyywxsve003__yyzyyxxxxxwqootvurve3CCSvg6655201-xxxyyxxxxxwue72dM9DFEFEEEEF96EFEEEEFFEEDEEDDEDEFEFFFFED9DEEEED55DEDD656DEFG596555512561000......"+
        "......00YZfqqsuqffeeacSHHJUhheaeS0LjaeehphspfppeZaaZLLHzyzyyyyxxxxwututqrqqqpSaSaqT5655101_wwyxyyyxxwwusTLqT5EEFFFDDDF96EEFFFDDED9DEFE9DEFFEDEFF999DDFF9D99DDDD62DEEFE665521222220000......"+
        "......00YafuutpfpqffeaYZQ77HZbZca03ASaahppppffcP3313uzwzzzyyyyxxxxwvuxwtpoooooocaC65655101yuwxyyyxxxxwvvuuqeKEEFEEEEEFEFFEDEFED9529FE96DFFFF99DE9DFFGGD5DFFED9969DD6696555000512100........"+
        "......00YYfuwvbfpqsshSaYSHAAHHAA7033AAACHHIIHIJP3Hw_yyyzzyyyzyxyyxxuttrqqococbcaT566522103vtqtxyyxwwxwuuttpjKEGEEDDFEDDFEE66EGF956DDDD9DDDDEFE9DFFEEEE6DEEFE95259D96656655101222000........"+
        "......00YSeuuutqfsqsqheSaaaI3000000000000000000JghxyyxyyyzyyyyyyyxxvooooooccbbI8555542210CSaqfwyywwwxwvtuwCK9EFEF96669EEEEFFEFFEDEEDD9D99666699FFFF6569DEEFD6552699665555212221126........."+
        "......00ZSauuuvtYqssstjPacbaB000007IRTTUUUUTTUUjzutxyyyyyzyzzyz__zzupoooqocbYc7664454220047Jefwzywwxwxvuxs056FGGF65569EDEFFFFEEFEEDDD999965555EGFFE5569DEFED66656D955555511522101.........."+
        ".......B7AZZeutsPhqqssjHacYSH0000Aacpssw____zzzyyyzyzyyzyzz___qsssqpcbbbbYQPHA885422210884B7CSffhwywzxwtqshjdKKGEE96556969999EFFED965555559FFFGED95659DFED66965566655556201440194.........."+
        "........03JSauuvSjssuthARbaaI0007Pbsyzuw____yyyyzyyyzzzyyzz___qttqqqbbbYYYYbP3100000001.B8000HocfuwxyxwqpqtvrjM9ED95225555569DFGD9622522259DDEED65556DFFD5566656D56552521022401............"+
        "........18LUahpeIUfhjhU7LcRL8000Cfw_taey__-_z_zzzzyzzyzyzxswwwffcccfPPPPPPPQH0BB9645424...444CZShsuvxxxutrttahK9FDD6525222DEE999995555556699DD99665569FD96666629D56555100022213............"+
        ".........C8AJUZZAHZaaaS7JaI10000Hqx_bQs_____sezyzzyzzzyzywptttbbYbba3311111110C............BB37AeppfwyxxwsvhCK89ED96652555D9965566655559E99FF666665FE596666565259555550000221.............."+
        ".........84CIJJJACRPPJI7CJC88840Hpwvtyyz__-wwlzzzzzyzxqqspccccHHHHHH4444441432.............80RJdsqutuwxwwuusgddgM9D999995255666555565669D669955556656666656525666655225200211.............."+
        "...........C311013333331114...80Hpxjawwz__ye--_z_zzyzxqpqbYZbZ0111134......................40foqsuwwuuuuvutttttxU9D969F952655566555555555555666655555666656206665652001100................."+
        "............000001111000004...80CqxhQwwzy_la-___z_zzywtqqSSYYS4444414.......................1eehtvwuutqtttrqqqpqeMD6666522555655666655565655666665665655555105555651251000................."+
        "..............................417PQQJtuyyzwU-____wpppbbcS30000B.............................800Uffutuuuqpfpsusffa5222555555555696521566666655666225655555212525510104......................"+
        "...............................04SURHefhffdJjststsfcbSacQ34441...............................44TReqqsqpffftxvrcfaCCB835552555FE99965666556656665222555620114455210003......................"+
        "................................CCC83PYabbQAaccccbYYA7AA7B....................................BB3BCIUeacffsvtpfpqqhfjK3555556CB9DFGGD6655666565555225550012211104.........................."+
        ".................................488AQYZYbQAabZZZZYYB8441......................................84487QbaafffffpopoooobH8CCB87IoP6999966655666655221166650102200001.........................."+
        "....................................47AAAAA7AAAAAAAAC8...........................................48BJA7IecbbaecffqpofehecbaaboQ5966656655555620000021100105................................"+
        "....................................0000000000000000................................................800AceeeecZacccccffcccocYHA5666655555565620000000000001................................"+
        "......................................................................................................8IB3331307YbbbbbbbbS03335555552221001114B888444488..................................."+
        "........................................................................................................1001348CQSSQSSSSYQ00001111000000000001............................................."+
        "...............................................................................................................4B7777777770000000000000143333.............................................."+
        "...............................................................................................................0000000000000000000000000..................................................."+
        "..........................................................................................................................................................................................."],
      portrait:[54,[0x080607,0x0f100e,0x191515,0x1f1e1b,0x26211d,0x282524,0x2e231b,0x2c2725,0x382112,0x37291f,0x4a2211,0x4c3420,0x2d2929,0x332d2d,0x3a3330,0x4e3c2c,0x3c1c3e,0x4c204d,0x512e51,0x524c42,0x663615,0x634229,0x5f4c37,0x715739,0x7f5028,0x7b5b3d,0x94582e,0x612d62,0x673567,0x68555b,0x733973,0x804282,0x826642,0x786a55,0x996d3e,0x997957,0xad6d3c,0xb77c41,0xad8557,0xbe8c56,0x736e67,0x857d72,0xa08a69,0x968c80,0xa0998f,0xb4956f,0xbda375,0xb6a790,0xbeb3aa,0xd4893f,0xcf904f,0xd39f62,0xe9aa64,0xd2af7a,0xe4b577,0xefb576,0xf6c280,0xdfbe8b,0xf4c78e,0xf9c98e,0xf8cd98,0xf6d2a1,0xd4c9bc,0xeae4d6],
        "......................................................"+
        ".......043zyv6CC53..................3347ZxzP40........"+
        ".......034zqwj7752.................2334Futw930........"+
        "......052kybuuN4452...............15432zoatz352......."+
        "......1C3jytauY45721.............02552jxobwy351......."+
        "......1C3jyaQtt245331.012232220.02355lywOQty241......."+
        "......1CEvwaOBqkJ55310177EEC771001354ZyvAQsyf51......."+
        "......15MzaaOjpr247203DDEEEDE7721454NwwcQabtl41......."+
        "......03MztQO2zyv13334DE7DE7DEC4C732Nwuv8adtk20......."+
        "......02FxoQKrBM345C55454E4DD75577CC4Lr8QQbur21......."+
        "......023coa8Bw7CC553C75E54E75777555532r1QbsB32......."+
        "......02mwybY4EDCDC35C775DCD7D57757757718Qqxr43......."+
        "......122vxp45EED57C7CC57D7CCCC77C75C7CC48yxB62......."+
        "......331pw85CDC7C7777C7C757CCDCDCC55DDDC9Oq431......."+
        "......3322Q45C7C7CC57CCCC54DDC7D77C7C7C7C74a331......."+
        "......121035455C5C5C55755C7C7553CCCCC77CC5C21210......"+
        "......0103CDC5CC5555CCCC5C357CCCDDDCCD5C7CDC1100......"+
        "......2135CCED5755CDDC74C4357C5CDEDCCD5CCCDC530......."+
        "......15CCCC57CC7Pjrj7CDDC257C77jkjZ47CCD4CDC721......"+
        ".....1435D757777gsyzylCC77234D4jyyyup7CDCDDD2331......"+
        "....02275CCCC77C9yyyyyXC753CCDkyyyyv5CCCECCCC7100....."+
        "....025C7757C5547PyyxwXCC33337ryyyyMC2DDDCC77C511....."+
        "....2CC5CCC747CC54NyxuX5572422kyyyM77CDCCCCC57230....."+
        "...1452DC3543472310BxaD47535232Zu9103C37CDC5547321...."+
        "..02137CC534510620002433233333224000001423C55532110..."+
        "...11C54CC55108L20000333353C332210000Z10374D755210...."+
        "...13C55777410_J00-E03334525C33202-00Ov0045CCDC731...."+
        "..0332233stu40-T100103CDCC4DD45500008Y-01czpBCD3442..."+
        ".133432Bqqxyp6JeA0K20477DC7774440882AvN0gwyuwk5C5332.."+
        "..1334WottxyY43iPAK88977DCCCC3542AAAKW208wxxusX32111.."+
        "..21236ctuxxr30012108n9CC777774YA1880000gyxxqdF2000..."+
        "...124Ypuxxxyv311004QnYF775577qnnL10001kzyxxuqb611...."+
        "...347atuxxxyzvF62WsqqnQ344696qnupk66Zzzyyxxxtb4210..."+
        "...247LotxyyyzzrrrwwxxnnooooopquxwuvvvxywxxuqpB3100..."+
        "...14229QuyyzyyywwsyxwvM11121Msxyzyyyxyyyxxxa81010...."+
        "....1113uuyzyyyyyuzywwX12iDD42gwxzzpyxywyxxxpa113....."+
        "....00026vzzyyyyyszyxwX0122111jyyyztuyxxxxxx94220....."+
        ".....00149awywyzyszywxrX121203ryywztsyxxxxxL21001....."+
        "......1236ptwwwyyqzyxxyvM2103gywwwysdyxxxqc41000......"+
        ".......0112YpwxyyQwyyyyyyN09cwyyxxucjyyywr3210........"+
        "........0001bbuyyNvzzyyxwt1stuyyxxv2yyxps83200........"+
        "........00122Wottq9vyxwqbO0OctwwtvLsxuqL354300........"+
        ".......010023CLNaqpNprpOBLLL9ddppLYtobP4343221........"+
        "........521247432QaqPPPPYsstZWWWNnnb6B22321040........"+
        "........5I02433226LbotuyxyyzyxqqnOQF5421110GG0........"+
        "........2SG22322231BBQoppssspoaOQ4333331114GH0........"+
        "........1GG52332332210KKOOOOKKB01233222101GH401......."+
        "........2GGRIC22222222223332111112222211GRUR501......."+
        ".......21HGVVS3101022222334331121121100GUVUH4110......"+
        ".......335IVVVH4100222343333322211102C5SVSR10220......"+
        ".......354DUUUHSSI112244311122220213SUUHVII01221......"+
        "......15DC3ISSRUVSSR534311MJ12455HRIVUVGSH5122220....."+
        "......1545D0THRUVUSIVVUSI3XJGIVVVSRHVUUGRH1242230....."+
        "......123EC514ISURSUVVRHR7-iGISVVRVHSRRC21C47543......"+
        "......034DD7422GSRSVRVSHG4_fGRRVUURGIGD0355D57342....."+
        "......1C7CD5543372RUSURHG2heGRUVHRGG51157C5C43752....."+
        ".....0545C5CC75752212USGG2eJGRUSS5003337CC77C3442....."+
        ".....1E57CD4ED7CCD54200002TJ000001355357557D7C521....."+
        ".....17DCC5D777DDCD454322C55D155545DDC75577C74531....."+
        ".....13C5575CCC7CC7DD717iiiimJCDDDDCCC7C55CC53530....."+
        ".....1CC5557C77C7C7CD52ehm-lem777DDC77577553C7230....."+
        ".....15357775CDCC7D5C3hm_---lef1CCCCD5DC5557C5241....."+
        ".....1CC735544DDC75542eimm_mlDf07CCCDC557C47CC741....."+
        ".....1C7C7543jFDC55573eihmmliEe05CC7CC9799CCCC731....."+
        ".....1CCCC5rsLyZs97CC3eiehiiJfe05CDDBspLsk7DDC441....."+
        ".....1C2CC5ddxxxxp99F30ElJJJTi13C77LupxxdNCDCD520....."+
        ".....0335C57rxxxxxLYoF325iiii134LYBtzzzzs7753C220....."+
        ".....023C55CMZxxxuuxbc4420000246tavyyzzyk55124220....."+
        ".....01542CCptxuxxxuxvrPD74444rcyxyyyyyx47743D300....."+
        ".....0033CCC7EuxxxuxyyyrE7743NwxyyxxxxwtEC4C33410....."+
        "....12135C7CCEpxxxxtwxLpcC774pWszstxxuuQDCC7D44123...."+
        "...133225CC757cquxtxdjdFgC776PFszswxxupFCCCD4322332..."+
        "...133213257543BtupuuMdP35C554NcLuwwtYc5755D3201331..."],
    },
  };
  // END journal sprites
  root.ShuLakeMemoryArt=Object.freeze({paint,play,stop,companion});
})(globalThis);
