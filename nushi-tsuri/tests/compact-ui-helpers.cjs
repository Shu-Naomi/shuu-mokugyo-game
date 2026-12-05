// Choose a product through real category, page and cursor buttons, then operate it.
async function revealProduct(page,selector,mobile=false){
 const press=n=>n[mobile?'tap':'click']();
 const product = selector.match(/\[data-buy-(bait|hook|rod|lure|hand|feet|dog-good)=["']([^"']+)["']\]/);
 if(product && await page.locator('#store.journal-store.open').count()){
  const [,kind,id]=product;
  const scopes={bait:['bait'],hook:['tackle','hooks'],rod:['tackle','rods'],lure:['tackle','lures'],
   hand:['wear','hands'],feet:['wear','feet'],'dog-good':['dog',kind==='dog-good' && await page.evaluate(id=>dogCareData[id]?.type,id)==='toy'?'dogToys':'dogTreats']};
  const [category,group]=scopes[kind];
  const button=(key,value)=>page.locator('#store [data-journal-'+key+'="'+value+'"]');
  const primary=button('category',category);
  if(await primary.getAttribute('aria-pressed')!=='true')await press(primary);
  if(group){const sub=button('group',group);if(await sub.getAttribute('aria-pressed')!=='true')await press(sub);}
  const row=button('item',id);
  const previous=button('page','-1'),next=button('page','1');
  while(!await row.count()&&await previous.count()&&await previous.isEnabled())await press(previous);
  while(!await row.count()&&await next.count()&&await next.isEnabled())await press(next);
  await press(row);
  return page.locator('#store [data-journal-buy]');
 }
 const target=page.locator(selector).first();
 const where=await target.evaluate(n=>({
  scope:n.closest('.compact-window,.modal')?.id,
  samService:!!n.closest('#store .journal-services'),
  bag:n.closest('[data-inventory-category-panel]')?.dataset.inventoryCategoryPanel,
  tab:n.closest('[data-inventory-panel]')?.dataset.inventoryPanel,
  group:n.closest('[data-compact-group-panel]')?.dataset.compactGroupPanel,
  location:n.closest('[data-location-category-panel]')?.dataset.locationCategoryPanel,
 }));
 if(!await target.isVisible()){
  if(where.samService)await press(page.locator('#store [data-journal-services]'));
  if(where.tab)await press(page.locator('#inventory [data-inventory-tab="'+where.tab+'"]'));
  if(where.bag)await press(page.locator('#inventory [data-inventory-category="'+where.bag+'"]'));
  if(where.group)await press(page.locator('#inventory [data-compact-group="'+where.group+'"]'));
  if(where.location){const c=page.locator('#locationInterior [data-location-category="'+where.location+'"]');if(await c.count())await press(c);}
 }
 const catalog=target.locator('xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " compact-catalog ")][1]');
 if(await catalog.count()){
  const row=target.locator('xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " compact-product ")][1]').locator('[data-compact-select]');
  const previous=catalog.locator('[data-compact-page="previous"]'),next=catalog.locator('[data-compact-page="next"]');
  if(await row.count()){
   if(!await row.isVisible())while(!await previous.isDisabled())await press(previous);
   for(let i=0;i<60&&!await row.isVisible();i++){if(await next.isDisabled())break;await press(next);}
   await press(row);
  }
 }
 if(!await target.isVisible()&&!await catalog.count()&&where.scope){
  const guide=page.locator('#'+where.scope+' [data-compact-guide]');
  if(await guide.isVisible())await press(guide);
 }
 return target;
}
async function pressProduct(page,selector,mobile=false){const target=await revealProduct(page,selector,mobile);if(await target.isDisabled())return;await target[mobile?'tap':'click']();const confirm=page.locator('[data-sam-confirm-buy]');if(await confirm.isVisible()){if(await confirm.isDisabled()){await page.locator('[data-sam-confirm-cancel]')[mobile?'tap':'click']();}else await confirm[mobile?'tap':'click']();}}
module.exports={revealProduct,pressProduct};
