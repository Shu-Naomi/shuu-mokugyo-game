/* Shared physical scale and deterministic swim/feeding poses; no save mutations. */
(function(root,factory){const node=typeof module==='object'&&module.exports,api=factory(node?require('./pet-life-252-125.js'):root.ShuPetLife,node?require('./aquarium-mutations-252-125.js'):root.ShuAquariumMutations,node?require('./fish-motion-252-158.js'):root.ShuFishMotion);if(node)module.exports=api;else root.ShuAquariumLife=api;})(typeof globalThis!=='undefined'?globalThis:this,function(PetLife,M,Motion){
  'use strict';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const smooth=p=>{p=clamp(p,0,1);return p*p*(3-2*p);};
  const travelClock=(id,t,individual=0)=>typeof Motion.travelClock==='function'?Motion.travelClock(id,t,individual):Math.max(0,Number(t)||0);
  const bottom=id=>['torafuzame','biwakoounamazu','minokasago','matsukasauo','tenagaebi','zarigani','aouo','maanago','gonzui','hirame','kasago','namazu','unagi','shirogisu','ainame','kajika','dojo','kawahagi','kamatsuka','nigoi','mahaze','gigi','magochi','kawayoshinobori','utsubo','donko','houraihimeji','kijihata','akaza','juzukakehaze'].includes(id);
  // Each fish has its own tank pacing and water column. Gameplay and feeding
  // use the same layout and never change catch records or reel physics.
  const gaits=Object.freeze({
    // Speed, depth variation, water-column offset and seconds for a half turn.
    itachizame:[1.08,.42,.025,2.64],onagazame:[1.38,.48,-.035,2.38],
    torafuzame:[.70,.31,.047,3.12],shumokuzame:[1.25,.46,-.018,2.49],
    nishiondenzame:[.48,.24,.13,3.65],hoojirozame:[1.16,.36,.028,2.91],kurouzu:[.79,.28,.085,3.48],
    kanehira:[.94,.66,-.025,1.86],hasu:[1.55,.59,-.055,1.80],biwamasu:[1.29,.54,-.018,2.04],
    biwakoounamazu:[.64,.50,.035,2.85],tobiuo:[1.72,.72,-.14,1.82],tachiuo:[.92,.89,.032,2.35],
    minokasago:[.60,.91,-.035,2.65],matsukasauo:[.65,.54,.015,2.26],
    oomejirozame:[1.13,.43,.025,2.65],akame:[.89,.55,.052,2.12],
    harisenbon:[.71,1.16,-.035,1.86],
    katsuo:[1.64,.60,-.055,1.84],suma:[1.52,.72,-.045,1.90],
    kihada:[1.70,.52,-.035,2.18],binnaga:[1.44,.46,-.018,2.10],
    aosame:[1.61,.55,-.028,2.25],yoshikirizame:[1.20,.44,-.012,2.48],
    shiira:[1.62,.94,-.10,1.88],
    nishikigoi:[.68,.58,.055],mejina:[.98,.62,.012],hoshikagami:[.55,.47,.045],
    kijihata:[.73,.32,.064],umazurahagi:[.89,.48,-.015],akaza:[.57,.24,.077],
    kokuchibasu:[1.18,.75,.038],juzukakehaze:[.49,.22,.082],
    tenagaebi:[.42,.34,.065],zarigani:[.35,.29,.08],
    aouo:[.60,.40,.065],sougyo:[.86,.61,-.02],maanago:[.79,.33,.074],gonzui:[1.05,.45,.062],itou:[1.21,.67,.012],
    shiokakure:[.58,.43,.068],
    kawamutsu:[1.31,.82,-.018],herabuna:[.73,.56,.03],himemasu:[1.21,.96,-.035],laketrout:[.93,.68,.045],browntrout:[1.08,.86,-.025],
    mahaze:[.59,.25,.07],sayori:[1.32,.35,-.11],masaba:[1.48,.88,-.045],gigi:[.68,.37,.06],
    bluegill:[.98,.65,-.015],aburahaya:[1.36,.7,-.025],magochi:[.63,.26,.075],
    oyanirami:[.79,.49,.015],akakamasu:[1.58,.91,-.055],ishidai:[.92,.68,.035],
    donko:[.46,.12,.085],kawayoshinobori:[.54,.23,.08],utsubo:[.70,.25,.085],buri:[1.67,.84,-.065],
    hiramasa:[1.83,.68,-.05],kanpachi:[1.52,.72,-.015],
    takabe:[1.36,.58,-.045],kuromejina:[1.03,.63,.015],houraihimeji:[.64,.26,.07],
    shimaaji:[1.43,.67,-.03],ishigakidai:[.83,.48,.03],akahata:[.68,.39,.065],
    tanago:[.78,.65,-.01],motsugo:[1.23,.72,-.02],medaka:[.86,.38,-.09],
    kamatsuka:[.62,.27,.065],nigoi:[.89,.58,.04],raigyo:[.71,.42,.02],
    moroko:[1,1,0], funa:[.84,.65,.02], koi:[.64,.6,.08],
    aji:[1.28,.95,-.03], ayu:[1.18,1.05,-.04],
    yamame:[1.11,1.15,-.03], nijimasu:[1.16,1.2,-.04], iwana:[1.13,1.09,-.025], amago:[1.15,1.04,-.025], kajika:[.62,.30,.065],
    namazu:[.74,.48,.02], unagi:[1.17,1.12,.035],
    bass:[1.08,.85,0], kurodai:[.83,.65,.05],
    kasago:[.77,.4,.04], suzuki:[1.22,.82,-.02],
    hirame:[.66,.28,.055], nushi:[.52,.4,.08],
    bora:[1.07,.73,.02], mebaru:[.86,.63,.04],
    shirogisu:[1.36,.42,.025], ainame:[.69,.35,.06],
    madai:[.89,.68,.035],
    wakasagi:[1.25,.78,-.02], dojo:[.57,.32,.055], isaki:[1.03,.74,.015], ugui:[1.19,.63,-.015], oikawa:[1.42,.86,-.025], kawahagi:[.81,.41,.043],
    streamNushi:[.71,.78,-.01], coastNushi:[.62,.54,.055],
    caveNushi:[.46,.36,.07], starNushi:[.38,.26,.10],
  });
  const gait=id=>{
    const [speed,bob,depth,turnSeconds=1.8]=gaits[id]||gaits.moroko;
    return {speed,bob,depth,turnSeconds};
  };
  // A slight slope across the viewing plane keeps gliding fish in their
  // water column. The body can keep beating while the fish rests in place.
  function cruiseDepthOffset(swim,fractionAcrossTank){
    return (fractionAcrossTank-.5)*.012*Math.min(1,swim.bob);
  }
  function orientation(yaw){
    yaw=clamp(yaw,0,Math.PI);
    const turning=yaw>0&&yaw<Math.PI;
    // The painter supplies perspective; never flatten a side sprite to zero.
    return {yaw,facing:Math.cos(yaw),flip:turning||yaw===0?1:-1,
      spriteMode:turning?'turn':'swim',turnFrame:Math.round(yaw/Math.PI*4)};
  }
  function dimensions(fish,catalog){
    // Keep scale stable as a specimen grows. Larger species use a larger tank.
    const max=Math.max(30,...fish.map(f=>(catalog.find(s=>s.id===f.species)?.max||f.length)/100));
    const widthCm=[120,180,240,360,600,900,1200].find(n=>n>=max*2.8)||Math.ceil(max*2.8/100)*100;
    return {widthCm,rulerCm:widthCm<=240?20:widthCm<=600?50:100};
  }
  // One straight and a half-circle, seen from slightly above. The turn starts
  // a radius before the wall. Choose that radius so the incoming speed of
  // the glide equals the horizontal speed at either end of the circular arc.
  // Both tangents are horizontal there; only the near-facing instant has
  // zero lateral speed, while the fish is still moving towards the glass.
  function swimPass(seconds,travel,turn,ease){
    const leg=travel+turn,cycle=seconds%(2*leg),right=cycle<leg,local=cycle%leg;
    const distance=(1-ease)*turn;
    const r=distance/(Math.PI*travel+2*distance);
    let along,near,heading;
    if(local<travel){
      const u=local/travel;
      along=r+(1-2*r)*(u-ease*Math.sin(2*Math.PI*u)/(2*Math.PI));
      near=1-2*smooth(u);
      heading=0;
    }else{
      const u=(local-travel)/turn;
      along=1-r+r*Math.sin(Math.PI*u);
      near=-Math.cos(Math.PI*u);
      heading=smooth(u);
    }
    return {across:right?along:1-along,near,yaw:Math.PI*(right?heading:1-heading)};
  }
  function inspection(id,seconds,reduced=false){
    const swim=gait(id),travel=4.2/swim.speed,turn=swim.turnSeconds;
    const pass=swimPass(travelClock(id,seconds),travel,turn,.32);
    return {...orientation(reduced?0:pass.yaw),x:reduced?50:44+12*pass.across,
      y:reduced?43:43+pass.near*1.4,
      swimFrame:reduced?0:Motion.phase(id,seconds,swim.speed,bottom(id))};
  }
  // A common reference for a species, rather than fitting every specimen to
  // the same box. Small fish retain a readable minimum; the whole tank keeps
  // its physical centimetre scale.
  function specimenDimensions(fish,spec,width,height,ratio=2){
    ratio=Math.max(.6,Number(ratio)||2);
    const bound=Math.max(1,Math.min(width*.76,height*.60*ratio,420));
    const fraction=clamp(fish.length/Math.max(1,spec.max),0,1);
    const w=Math.min(bound,Math.max(Math.min(14,bound*.3),bound*Math.sqrt(fraction)));
    return {width:w,height:w/ratio,referenceCm:spec.max/100};
  }
  function shrimpStep(seconds){
    // A continuous clock with two pauses. One short lift per circuit.
    const t=seconds%12;
    return {clock:seconds-t+4*smooth(t/3)+5*smooth((t-4.6)/3.4)+3*smooth((t-9)/2.3),
      rise:smooth((t-9)/.52)*(1-smooth((t-9.65)/1.55))};
  }
  function appearance(fish,catalog){
    const spec=catalog.find(s=>s.id===fish?.species);
    const fry=!!spec&&fish.origin==='bred'&&fish.generation>0&&fish.length<spec.min;
    const stage=PetLife?.growthStage(fish);
    const form=M.mutationForm(fish);
    if(form)return {kind:'base',strength:0,fry,rare:true,gold:form.kind==='gold',adultIsaki:false,artId:form.artId,label:`${form.appearance}${fry?'の稚魚':''}`,key:`${fish.species}:${form.kind}:${fry?1:0}`};
    if(stage)return {kind:'buri',strength:0,fry,adultIsaki:false,artId:stage.art,label:`${stage.name}の姿 · ${stage.alias}`,key:`buri:${stage.id}:${stage.art}`};
    if(['torafuzame','itachizame'].includes(fish?.species)){
      const lengthCm=fish.length/100,zebra=fish.species==='torafuzame';
      const stage=lengthCm<(zebra?90:145)?0:lengthCm<(zebra?125:275)?1:2;
      const label=(zebra?['白い縞の幼魚','縞と斑点が混じる若魚','砂色の地に黒い斑点']:
        ['斑点の目立つ幼魚','斑点が縞に変わる若魚','薄れた縞の成魚'])[stage];
      return {kind:'base',strength:0,fry,lengthCm,label,key:fish.species+':'+stage+':'+Number(fry)};
    }
    const kind=fish?.species==='nijimasu'?'parr':fish?.species==='isaki'?'stripes':'base';
    // Qualitative growth changes follow aquarium observations. These fade
    // intervals are an art choice for the game's accelerated growth.
    const adultIsaki=kind==='stripes'&&fish.length>=2400;
    const strength=kind==='parr'?clamp((2200-fish.length)/1000,0,1)*clamp(fish.length/200,0,1):kind==='stripes'?(adultIsaki?0:1):0;
    const label=kind==='parr'?(strength>.1?'パーマークの残る幼魚の姿':'幼魚斑が薄れた赤い帯の姿'):kind==='stripes'?(strength>.1?'三本の縞が目立つ幼魚の姿':'縞が目立たなくなった姿'):fry?'水槽で生まれた稚魚の姿':fish?.length<spec?.start?'育ち途中の幼魚の姿':'育った魚の姿';
    return {kind,strength,fry,adultIsaki,label,key:`${kind}:${strength.toFixed(3)}:${fry?1:0}`};
  }
  function decorate(context,look,pose=null){
    if(!look)return;
    const w=context.canvas.width,h=context.canvas.height;
    context.save();context.globalCompositeOperation='source-atop';
    if(look.fry&&!look.rare){context.globalAlpha=.13;context.fillStyle='#d2f0df';context.fillRect(0,0,w,h);}
    const sideways=pose?.yaw===undefined?1:Math.abs(Math.cos(pose.yaw));
    context.globalAlpha=look.strength*.64*sideways;context.fillStyle='#283943';
    if(look.kind==='parr')for(let i=0;i<8;i++){
      const x=Math.round(w*(.25+i*.058)),y=Math.round(h*.43),bw=Math.max(2,Math.round(w*.025)),bh=Math.round(h*.19);
      context.fillRect(x,y+bh*.15,bw,bh*.7);context.fillRect(x+bw*.2,y,bw*.6,bh);
    }
    // Isaki stripes are painted in its juvenile atlas; the adult atlas
    // removes them. Do not add stripes on top of the existing artwork.
    context.restore();
  }
  function layout(fish,catalog,width,height,seconds,ratioFor,feeding=null,reduced=false){
    const scale=dimensions(fish,catalog),floor=height*.78;
    const poses=fish.map((f,i)=>{
      const swim=gait(f.species);
      const ratio=Math.max(.6,ratioFor(f.species)||2),depth=.84+(i%3)*.08;
      const w=Math.min(Math.max(8,width*f.length/100/scale.widthCm*depth),width*.37,height*.20*ratio),h=w/ratio;
      const minX=w/2+width*.045,maxX=width-minX;
      // A full shark tank holds 30. Bound the pace variation so the last
      // arrival never has to swim at three times its species' speed.
      const speed=(bottom(f.species)?.12:.20)*(1+(i%6)*.075)*swim.speed;
      // Keep the stagger between neighbours, including Donko's rests.
      const turn=Math.max(.48/speed,swim.turnSeconds),travel=Math.PI/speed-turn;
      const shrimp=f.species==="tenagaebi"?shrimpStep(seconds+i*2.4):null;
      const time=(shrimp?.clock??travelClock(f.species,seconds,i))+i*2.399/speed+travel/2;
      const pass=swimPass(time,travel,turn,.32);
      let yaw=reduced?0:pass.yaw,x=minX+(maxX-minX)*pass.across;
      const band=(bottom(f.species)?.68+.018*(i%3):.25+(i%5)*.08)+swim.depth;
      // Leave room above the floor even for a large bottom dweller. This
      // is a change of depth during the turn, independent of the tail beat.
      const rise=height*(.012+.016*Math.min(1,swim.bob));
      const center=clamp(height*band,h/2+height*.09+rise,floor-h/2-rise);
      let y=center+rise*pass.near+height*cruiseDepthOffset(swim,width>0?x/width:.5);
      if(shrimp)y=floor-h/2-height*.115*shrimp.rise;
      if(reduced){
        if(fish.length<=6){x=width*(.18+i*.16);y=height*band;}
        else{
          x=width*(.24+(i%6)*.104);
          y=height*(.20+.46*Math.floor(i/6)/(Math.ceil(fish.length/6)-1));
        }
      }
      let bite=false,food=null;
      const feedIndex=feeding?.ids.indexOf(f.uid)??-1;
      if(feedIndex>=0){
        const age=seconds-feeding.at,at=.95+feedIndex*.28;
        const tx=width*(.18+feedIndex*.155),ty=height*(.23+(feedIndex%2)*.13);
        const origin=feeding.origins?.[f.uid]||{x,y,yaw};
        const approach=smooth(age/Math.max(.6,at-.1)),leave=smooth((age-2.5)/1.2);
        const px=origin.x+(tx-origin.x)*approach,py=origin.y+(ty-origin.y)*approach;
        x=px+(x-px)*leave;y=py+(y-py)*leave;
        const targetYaw=tx>=origin.x?0:Math.PI;
        const originYaw=origin.yaw??(origin.facing<0?Math.PI:0);
        const approachYaw=originYaw+(targetYaw-originYaw)*smooth(age/.45);
        yaw=approachYaw+(yaw-approachYaw)*leave;
        bite=age>=at&&age<at+.24;
        if(age<at)food={x:tx+Math.cos(targetYaw)*w*.39,y:height*.075+(ty-height*.075)*clamp(age/at,0,1)};
      }
      x=clamp(x,minX,maxX);y=clamp(y,h/2+height*.08,floor-h/2);
      return {uid:f.uid,species:f.species,x,y,hover:reduced?0:shrimp?.rise||0,width:w,height:h,...orientation(yaw),depth,bite,food,bottomDweller:bottom(f.species),
        swimFrame:reduced?0:Motion.phase(f.species,seconds,swim.speed,bottom(f.species),i*1.618)};
    });
    // Calculate avoidance from unshifted positions. Reusing an already
    // displaced neighbour in a 30-shark tank caused a cascade of jumps.
    // Feeding origins already include avoidance; ease it back in on return.
    const weight=feeding?smooth((seconds-feeding.at-2.5)/1.2):1;
    if(weight&&poses.length>1&&!(reduced&&fish.length>6)){
      const offset=poses.map(()=>0),crowd=poses.map(()=>0);
      for(let i=1;i<poses.length;i++)for(let j=0;j<i;j++){
        const a=poses[i],b=poses[j],gap=(a.height+b.height)*.43+3;
        const approach=smooth(1-Math.abs(a.x-b.x)/((a.width+b.width)*.65));
        const close=approach*smooth(1-Math.abs(a.y-b.y)/gap);
        const drift=a.depth>=b.depth?close:-close;
        offset[i]+=drift;offset[j]-=drift;
        crowd[i]+=close;crowd[j]+=close;
      }
      poses.forEach((p,i)=>{
        const shift=weight*Math.min(height*.10,p.height+3)*offset[i]/(1+crowd[i]);
        p.y=clamp(p.y+shift,p.height/2+height*.09,floor-p.height/2);
      });
    }
    return {...scale,poses};
  }
  return Object.freeze({shrimpStep,dimensions,layout,orientation,gait,isBottomDweller:bottom,cruiseDepthOffset,swimPass,inspection,specimenDimensions,appearance,decorate});
});
