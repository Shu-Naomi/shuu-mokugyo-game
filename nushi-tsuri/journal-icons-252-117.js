// Indexed pixel artwork for the fishing journal. Reuse the in-game object
// portrait whenever it already identifies the category or the item.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ShuJournalIcons = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";
  const ink = "#2e3939", pine = "#3f6960", lake = "#73a8aa";
  const tan = "#bb8d54", brass = "#d6ac61", light = "#fae9b8";
  const svg = (layers) => '<svg viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true" focusable="false">' +
    layers.map(([colour, path]) => '<path fill="'+colour+'" d="'+path+'"/>').join('') + '</svg>';
  const tackleBox = svg([
    [ink,'M11 4h10v2h2v3h5v2h2v15h-2v2H4v-2H2V11h2V9h5V6h2z'],
    [tan,'M11 6h10v3h-2V8h-6v1h-2z'],
    [pine,'M5 10h22v2h2v5H3v-5h2z'],
    [lake,'M6 11h20v2H6zm-2 3h23v1H4z'],
    ['#815937','M4 18h24v8H4z'],[tan,'M5 19h22v5H5z'],
    [light,'M6 19h1v5H6zm1-8h13v1H7z'],[ink,'M8 16h5v6H8zm12 0h5v6h-5z'],
    [brass,'M9 17h3v4H9zm12 0h3v4h-3z'],[light,'M9 17h2v1H9zm12 0h2v1h-2z'],
    ['#88693f','M6 25h15v1H6z']
  ]);
  const vest = svg([
    [ink,'M9 3h5v2h4V3h5v4h2v4h3v17h-3v2H7v-2H4V11h3V7h2z'],
    ['#6d754c','M10 5h3v2h6V5h3v4h2v4h2v14H6V13h2V9h2z'],
    ['#a3a270','M10 6h3v3h2v17H7V14h3zm9 0h2v7h3v12h-7V10h2z'],
    [light,'M10 7h2v4h-2zm9 0h1v3h-1z'],[ink,'M15 10h2v16h-2zM7 16h7v7h-2v1H8v-1H7zm11 0h6v7h-6z'],
    [tan,'M8 17h5v5H8zm11 0h4v5h-4z'],[brass,'M8 17h5v2H8zm11 0h4v2h-4z'],
    [light,'M10 19h1v1h-1zm10 0h1v1h-1z'],[pine,'M7 26h18v2H7z']
  ]);
  const tank = svg([
    [ink,'M2 5h28v21h-2v2H4v-2H2z'],['#815936','M3 6h26v3H3zM4 24h24v2H4z'],
    [brass,'M4 6h24v1H4zM5 24h21v1H5z'],['#4d8995','M4 9h24v14H4z'],
    ['#94c5bd','M4 10h24v2H4zM5 12h1v8H5z'],
    [pine,'M6 20h2v-6h2v4h2v3h-2v2H6zM23 19h1v-5h2v8h-4v-2h1z'],
    [tan,'M5 22h5v-1h4v1h7v-2h4v2h2v1H5z'],
    [ink,'M12 14h5v-1h3v1h1v3h-2v1h-6v-1h-2v1H9v-5h2v1z'],
    [brass,'M12 15h6v-1h1v2h-2v1h-4v-1h-1zM10 15h1v1h-1z'],
    [light,'M18 14h1v1h-1zM22 11h1v1h-1zM24 13h1v1h-1z']
  ]);
  const favorite = svg([
    [ink,'M8 2h16v28h-3v-2h-2v-2h-2v-2h-2v2h-2v2h-2v2H8z'],
    ['#954e3b','M10 4h12v22h-1v-2h-3v-2h-4v2h-3v2h-1z'],
    [brass,'M14 7h4v3h3v3h-2v5h-2v-2h-2v2h-2v-5h-2v-3h3z'],
    [light,'M15 8h2v4h3v1h-5z']
  ]);
  const bucket = svg([
    [ink,'M10 3h12v2h3v4h3v4h-1l-2 14H7L5 13H4V9h3V5h3z'],
    [brass,'M10 5h12v1h2v4h-2V7H10v3H8V6h2z'],
    ['#55828a','M6 11h20v2l-2 12H8L6 13z'],[lake,'M7 12h18v2H7zm2 3h3v8H9z'],
    ['#394f59','M7 13h17v1H7zm3 10h13v1H10z'],[light,'M8 11h12v1H8z']
  ]);
  const lakeWater = svg([
    [ink,'M7 8h3V6h3V4h3v3h4v4h5v2h3v4h2v7h-4v2H7v-2H3v-4H1v-5h3v-4h3z'],
    [pine,'M5 14h3v-4h4V8h3V6h1v4h3v3h5v3H5z'],
    ['#a0af7b','M10 10h3V8h2V7h1v4h-3v2h-3z'],['#4d8995','M3 16h25v6h-4v2H8v-2H5v-3H3z'],
    ['#99c4b9','M5 16h15v1H5zm11 3h8v1h-8zm-8 1h5v1H8z'],[light,'M8 16h6v1H8z']
  ]);
  const stream = svg([
    [ink,'M7 4h17v4h-3v3h5v3h3v6h-5v3h-4v4H7v-2H3v-6h3v-3h6v-3H8v-2H5V7h2z'],
    [pine,'M8 6h14v2H8zm-3 14h3v3h3v2H7v-2H5zm17-4h5v3h-4z'],
    [lake,'M11 7h8v2h-3v3h5v2h3v3h-2v2h-5v3h-2v3H9v-3h3v-3h6v-3h-2v-2h-4v-3H9V9h2z'],
    [light,'M12 8h4v1h-4zm5 6h3v1h-3zm-3 6h3v1h-3z']
  ]);
  // The last four rods share in-world sheet cells. Their shop portraits show
  // the actual rig type via a reel, an extended grip, bindings or a wave badge.
  const rodArt = (shaft, trim, reel, bindings) => {
    const layers = [
      [ink,'M26 2h3v5h-2v4h-3v4h-3v4h-3v3h-3v3h-3v3H9v3H4v-4h3v-3h3v-3h3v-3h3v-4h3v-3h3V8h2V5h2z'],
      [shaft,'M26 5h1v3h-2v3h-2v3h-3v4h-3v3h-3v3h-3v3H8v2H6v-1h2v-3h3v-3h3v-3h3v-4h3v-3h3V9h2V6h1z'],
      [tan,'M4 29h3v-3h3v-3h2v2h-2v3H7v2H4z'],[trim,bindings],
      [light,'M25 5h1v2h-1zm-5 8h1v1h-1zM6 28h1v1H6z']
    ];
    if(reel)layers.push([ink,'M14 21h5v2h2v5h-2v2h-5v-2h-2v-5h2zM21 24h3v-3h2v5h-5z'],
      [trim,'M15 23h3v1h1v3h-1v1h-3v-1h-1v-3h1z'],[light,'M15 23h2v1h-2zm1 2h1v1h-1z']);
    return svg(layers);
  };
  // At 24–32px the tall world atlas makes a bamboo pole barely a pixel wide.
  // Draw its catalogue portrait on the diagonal; keep the original full
  // illustration available for the larger preview alongside the description.
  const cane = (shaft, binding, knots, tip) => svg([
    [ink,'M3 26h3v-3h3v-3h3v-4h3v-4h3V9h3V6h4V4h5v3h-4v2h-3v3h-3v3h-2v4h-3v4h-3v3H9v3H6v2H3z'],
    [shaft,'M4 27h2v-3h3v-3h3v-4h3v-4h3v-3h3V7h4V6h4v1h-4v2h-3v3h-3v3h-2v4h-3v4h-3v3H8v3H4z'],
    [tan,'M4 27h2v-3h3v-2h2v3H8v3H6v1H4z'],[binding,knots],[light,'M5 27h1v1H5zm10-10h1v1h-1z'],...tip
  ]);
  const atlasRods = {
    bamboo:cane('#a88c50','#785539','M8 22h4v2H8zm5-6h4v2h-4zm6-7h3v2h-3z',[
      ['#aba493','M28 7h1v5h-1zm-1 5h1v4h-1z']]),
    youngBamboo:cane('#819957','#466d47','M7 23h5v2H7zm5-6h4v2h-4zm4-5h5v2h-5z',[
      [ink,'M19 9V4h2v3h2v3zM12 17V9h2v3h2v4z'],
      ['#72a35a','M13 12h1v3h-1zm7-6h1v3h-1z']]),
    clearStream:cane('#88a8a5','#428b97','M8 22h5v2H8zm4-4h5v2h-5zm6-7h4v2h-4z',[
      ['#7caaa9','M28 7h1v8h-1zm-1 8h1v5h-1z'],[ink,'M25 19h1v2h1v-2h1v3h-3z'],
      [light,'M9 22h3v1H9z']]),
    starGazer:cane('#69799f','#d2a34e','M7 24h5v2H7zm4-5h5v2h-5zm5-6h4v2h-4z',[
      [ink,'M23 12h3v3h3v2h-3v3h-3v-3h-3v-2h3z'],
      [brass,'M24 13h1v3h3v1h-3v2h-1v-2h-2v-1h2z'],[light,'M24 15h1v2h-1z']]),
    moroko:cane('#b57b60','#a65543','M6 25h5v2H6zm4-5h4v2h-4zm5-6h4v2h-4z',[
      [ink,'M28 7h1v7h-1v4h1v2h-3v-2h1v-5h1z'],
      ['#bb6353','M27 16h3v2h-3z'],[light,'M27 15h2v1h-2z']])
  };
  const rods = {
    shoreReed:rodArt('#82a89a', '#d69a66',false,'M9 22h4v2H9zm4-4h4v2h-4zm6-7h4v1h-4z'),
    tideMaster:rodArt('#65a3ab',brass,false,'M7 24h5v2H7zm1-3h6v2H8zm5-4h5v2h-5zm7-8h3v2h-3z'),
    lureRod:rodArt('#918458','#acbeb7',true,'M9 22h4v2H9zm9-11h4v2h-4z'),
    kuroshioLure:rodArt('#3e606c',brass,true,'M7 25h4v2H7zm4-4h5v2h-5zm5-5h4v2h-4zm6-6h3v2h-3z')
  };
  const originals = {tackle:tackleBox, wear:vest, aquarium:tank, favorites:favorite, waterChange:bucket, lake:lakeWater, river:stream};
  const categories = {
    bait:['ShuTackleArt','worm'], rods:['UiExtraArt','fishingRod'], hooks:['ShuTackleArt','hookMedium'],
    lures:['ItemObjectArt','silverSpoon'], hands:['ItemObjectArt','gloves'], feet:['image','trailBoots'],
    dog:['UiExtraArt','dogShuu'], dogTreats:['ItemObjectArt','samBiscuit'], dogToys:['ItemObjectArt','rubberBall'],
    items:['UiExtraArt','backpack'], food:['ItemArt','fishBento'], ingredients:['ItemArt','wildGreens'],
    parts:['ItemObjectArt','expeditionJoint'], collection:['ItemObjectArt','tideCoin'], offerings:['ItemArt','offeringDaikon'],
    vehicles:['ItemObjectArt','canoe'], method:['ShuTackleArt','float'], fight:['ShuTackleArt','liveMinnow'],
    copies:['UiExtraArt','sparkle'], sea:['UiExtraArt','wave'], dex:['UiPixelArt','book'], unknown:['UiExtraArt','question'],
    fish:['ShuTackleArt','liveMinnow'], legendary:['UiExtraArt','crown'], feed:['ShuTackleArt','shrimp'],
    fishCare:['UiExtraArt','heart'], trophy:['UiExtraArt','trophy'], breeding:['UiExtraArt','paw'],
    manage:['UiExtraArt','gear'], move:['ItemObjectArt','tarai'], previous:['arrow','left'], next:['arrow','right']
  };
  const aliases = {rod:'rods',hook:'hooks',lure:'lures',hand:'hands',equipment:'wear',bag:'items',all:'dex',
    record:'dex',freshwater:'lake',saltwater:'sea',foodBait:'feed',treats:'dogTreats',toys:'dogToys',favorite:'favorites'};
  const boots = '<img src="assets/trail-boots-252-108.svg" alt="" width="32" height="32" draggable="false">';
  const arrow = (left) => '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" transform="'+
    (left?'translate(16 0) scale(-1 1)':'translate(0 0)')+'" d="M4 3h3v2h2v2h2v2H9v2H7v2H4v-2h2V9h2V7H6V5H4z"/></svg>';
  function sprite(group,id){
    if(group==='image')return boots;
    if(group==='arrow')return arrow(id==='left');
    const lib=root[group];
    return (group==='ShuTackleArt' ? lib?.icon(id) : lib?.get(id)) || '';
  }
  function wrap(markup){return markup?'<span class="journal-icon" aria-hidden="true">'+markup+'</span>':'';}
  function category(id){
    const key=aliases[id] || id, ref=categories[key];
    return wrap(originals[key] || (ref && sprite(...ref)) || '');
  }
  function item(id,type){
    if(typeof id!=='string' || !id)return '';
    if(type==='rod'||type==='rods'||Object.hasOwn(rods,id)||Object.hasOwn(atlasRods,id)){
      if(Object.hasOwn(rods,id))return wrap(rods[id]);
      if(Object.hasOwn(atlasRods,id)){
        const tall=typeof root.rodDisplayMarkup==='function' ? root.rodDisplayMarkup(id) : '';
        return '<span class="journal-icon journal-rod-pair" aria-hidden="true">'+atlasRods[id]+tall+'</span>';
      }
      return category('rods');
    }
    if(type==='hook'||type==='hooks')return wrap(sprite('ShuTackleArt','hook'+id[0].toUpperCase()+id.slice(1)));
    if(id==='trailBoots')return wrap(boots);
    return wrap(sprite('ItemObjectArt',id)||sprite('ShuTackleArt',id)||sprite('ItemArt',id)||sprite('UiExtraArt',id)) || category(type);
  }
  return Object.freeze({category,item});
});
