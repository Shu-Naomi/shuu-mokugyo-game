// Three album plates, drawn on a fixed pixel grid. The lake's profile stays
// the same across generations. No shared random state or external textures.
(function(root){
  'use strict';
  function paint(canvas,scene){
    if(!['nap','star','home'].includes(scene))return false;
    const c=canvas?.getContext?.('2d');
    if(!c||!c.createImageData)return false;
    const W=320,H=180,night=scene==='star',old=scene==='nap';
    canvas.width=W;canvas.height=H;
    const image=c.createImageData(W,H),pixels=image.data;
    const {sin,round,sqrt,floor,max,min,abs}=Math;
    let seed=31415;
    const rnd=n=>floor(n*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
    function dot(color,x,y){
      x=round(x);y=round(y);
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
    const sky=night?[0x090f34,0x364d9e,0x70caff]:old?[0xba8359,0xffdc96,0xfff5c1]:[0x53b7db,0xa7eeef,0xfff5b5];
    const water=night?[0x3876ad,0x172866,0x0e1339]:old?[0xedbb79,0x966343,0x5e3933]:[0x8cd9ca,0x378eb0,0x125c78];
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
          for(let j=0;j<12;j++)oval(old?0xffe8ac:0xfffae5,x+rnd(56),y-rnd(3),5+rnd(12),1+rnd(4));
          box(old?0xeec189:0xbde6e7,x,y+2,55,2);
        }
        for(let i=0;i<4;i++){
          const x=sun+12+i*10,y=19+abs(i-1)*4+rnd(5);
          line(old?0x88523e:0x40718a,x-3,y,x,y+2,x+3,y);
        }
      }
      const hills=night?[0x474e9a,0x253573,0x131b48]:old?[0xd59b66,0xba784e,0x73503d]:[0x86bed0,0x539fa5,0x337677];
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
        if(!i)continue;
        line(ink,304,y-51,308,y-31);
        oval(0x9f3925,308,y-29,2,4);box(cream,306,y-30,5,2);
      }
      oval(0x693730,122,159,88,10);
      // Bent knees and the old fisherman's weathered work shirt.
      poly(ink,87,156,149,104,161,103,176,139,160,157);
      poly(0x764439,93,151,150,108,157,108,168,139,147,151);
      poly(ink,57,153,62,108,71,89,102,79,120,84,136,118,153,145,137,157,77,159);
      poly(0x965034,60,151,65,110,73,90,100,84,119,86,132,119,143,145,134,153,80,156);
      poly(0xc2743d,65,137,68,103,81,91,109,89,125,106,115,132,91,143,114,131);
      line(0xe59c56,62,128,70,103,79,97,99,92);
      poly(bark,88,94,102,86,119,92,109,91,96,99,71,134);
      // White hair, cheek, turned-up moustache and brim.
      oval(ink,102,73,25,27);oval(0xe59250,104,75,21,22);
      poly(0xf4ae60,117,71,124,73,131,80,125,82,120,90,110,83);
      line(ink,123,73,131,80,125,82);
      line(cream,113,74,118,71,122,72);line(ink,115,77,118,75,121,76);
      for(const [x,y] of [[86,76],[88,85],[95,88],[102,87],[103,80],[110,91],[118,91],[121,86]]){
        oval(bark,x,y,8);oval(x>100?cream:0xd49759,x+1,y-1,7);
      }
      oval(0xf3a861,108,79,4,6);line(0x95482f,107,82,106,78,109,77);
      line(bark,116,86,120,88,125,86);
      oval(ink,98,63,42,10);oval(0xc97b2d,98,61,41,10);
      poly(ink,70,59,76,41,86,36,104,34,117,38,124,59);
      poly(0xf6b049,72,58,78,42,87,37,104,36,116,39,122,59);
      poly(0xffdc83,86,38,104,36,116,39,120,53,106,49);
      for(let i=0;i<60;i++)box(0xca762c,78+rnd(38),41+rnd(12),2,1);
      poly(bark,72,53,89,56,120,51,123,57,95,63,70,59);
      line(light,58,61,68,66,99,69,128,66,139,61);
      // A child asleep against his sleeve. The forearm wraps around the back.
      poly(ink,141,128,191,129,203,136,199,146,175,148,156,155);
      poly(0xe2a355,159,132,190,131,201,137,196,143,176,145);
      poly(bark,120,120,135,107,159,111,177,143,151,150,129,140);
      poly(cream,123,121,137,110,157,113,174,141,148,145);
      poly(0xd39154,140,129,158,115,167,134,151,147);
      oval(ink,142,107,19,19);oval(0xffca87,142,108,17,16);
      oval(bark,139,99,18,9);oval(ink,133,106,8,10);
      poly(bark,123,105,120,97,130,97,133,87,137,92,151,87,157,96,160,103,151,103,154,109,143,102,145,113,132,113);
      line(0xb56839,126,99,133,94,145,93,149,95);
      oval(0xf9ae70,134,113,4);oval(0xfb995e,145,116,4,2);
      line(ink,143,111,145,113,148,113,150,111);line(ink,152,109,154,110,157,108);
      line(0x753b2e,143,112,146,114,149,113);
      line(0x954634,152,117,155,116);
      poly(bark,106,125,119,111,135,132,154,134,166,124,171,133,165,141,126,151);
      poly(0xea9552,110,124,118,114,132,134,156,135,164,126,169,133,163,139,127,148);
      for(let k=0;k<3;k++)line(0xb25a3c,164+k*2,131+k,159+k*2,134+k);
      poly(ink,94,110,107,98,120,101,132,123,112,137,101,132);
      poly(0xe9954c,96,111,107,100,119,104,130,122,112,135,102,129);
      poly(0xfac779,101,106,112,101,119,104,128,120,116,126);
      line(0x9b5232,107,129,127,116);
      for(let i=0;i<75;i++)dot(light,rnd(320),rnd(180));
      for(let i=0;i<2;i++){
        box(cream,3,3+i*172,314,1);box(cream,3+i*313,3,1,172);
      }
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
    function puppy(x,y,id){
      const [fur,lit,shade,collar]=[
        [0xca5421,0xff9735,0x833422,0x2374ed],
        [0x252333,0x494657,0x181826,0xc34434],
        [0x707884,0xadbdc8,0x414057,0x38715d]
      ][id],snow=0xfff4da,sock=0xe4c7aa,mark=id===1?0xcf8044:cream;
      const side=id===2?1:-1;
      oval(0x977049,x,y+35,27,4);
      // Curled tail.
      oval(ink,x+side*19,y+17,11,12);oval(lit,x+side*19,y+17,10,11);
      oval(fur,x+side*20,y+19,9);oval(snow,x+side*21,y+19,6);oval(shade,x+side*20,y+17,4);
      oval(ink,x,y+21,18,15);oval(fur,x,y+21,16,14);
      oval(snow,x,y+21,10,12);
      for(const d of [-1,1]){
        box(shade,x+d*8-4,y+24,9,12);box(lit,x+d*8-3,y+19,7,14);
        oval(ink,x+d*8,y+34,6,4);oval(snow,x+d*8,y+34,5,3);
        dot(sock,x+d*8,y+36);
        poly(ink,x+d*20,y-1,x+d*19,y-23,x+d*16,y-25,x+d*5,y-13);
        poly(fur,x+d*18,y-5,x+d*17,y-23,x+d*7,y-12);
        poly(0xde846e,x+d*16,y-9,x+d*16,y-19,x+d*11,y-13);
      }
      oval(ink,x,y+1,21,17);oval(fur,x,y+1,20,16);
      oval(lit,x-2,y-4,15,10);
      oval(collar,x,y+14,15,5);
      oval(ink,x,y+19,3);oval(0xffc644,x,y+19,2);dot(snow,x-1,y+18);
      for(const d of [-1,1]){
        oval(snow,x+d*9,y+8,9,6);
        oval(mark,x+d*9,y-6,3,1);
        oval(ink,x+d*9,y,3,4);
        box(0xffffff,x+d*9-1,y-2,2,2);
        dot(cream,x+d*9,y-2);
        box(0xf49e77,x+d*13-2,y+5,4,1);
      }
      oval(snow,x,y+8,10,8);oval(ink,x,y+6,4,2);
      box(0x908078,x-2,y+5,3,1);
      if(id!==1){
        oval(ink,x,y+11,4,3);oval(0xf57577,x,y+13,3,3);
      }
      line(ink,x-6,y+9,x-4,y+10,x,y+8,x+4,y+10,x+6,y+9);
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
      puppy(120,120,1);puppy(220,120,2);puppy(170,134,0);
    }
    lake();
    if(old)summer();
    else if(night)legend();
    else cottage();
    c.putImageData(image,0,0);
    return true;
  }
  root.ShuLakeMemoryArt=Object.freeze({paint});
})(globalThis);
