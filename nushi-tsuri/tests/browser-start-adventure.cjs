// Old feature checks use this common, real UI entry after the staged title was added.
module.exports=async function startAdventure(page,mobile=false,options={}){
 if(await page.locator('#villageCandidateBootstrap').count()){for(let i=0;i<450;i++){if(await page.evaluate(()=>globalThis.ShuVillageReleaseGate?.started===true))break;if(i===449)throw Error('Production save gate did not start');await new Promise(r=>setTimeout(r,100));}}
 const press=q=>page.locator(q)[mobile?'tap':'click']();
 if(await page.locator('#game.active').count())return;
 // Gameplay tests can pause the clock before navigation. Use the real skip
 // control, since a paused requestAnimationFrame cannot finish the intro.
 await page.evaluate(()=>document.getElementById('studio-launch')?.shadowRoot?.getElementById('studio-intro')?.click());
 const slot=options.slot||await page.evaluate(()=>(globalThis.ShuVillageReleaseGate?.adapter||ShuSaveSlots.create(()=>localStorage)).initial(location.search));
 const saved=await page.evaluate(id=>(globalThis.ShuVillageReleaseGate?.adapter||ShuSaveSlots.create(()=>localStorage)).read(id),slot);
 if(saved.ok===false)throw Error('Selected save is protected: '+saved.error);
 const fresh=options.isNew??!saved.exists;
 await press(fresh?'#titleNew':'#titleContinue');await press(`[data-save-slot="${slot}"]`);
 if(!fresh){await press('#titleResume');await page.locator('#game.active').waitFor({state:'visible'});return;}
 await press('#titleSlotsNext');if(options.avatar)await press(`[data-avatar="${options.avatar}"]`);
 if(options.name!==undefined)await page.locator('#titlePlayerName').fill(options.name);
 await press('#titleCharacterNext');if(options.dog)await press(`[data-dog="${options.dog}"]`);
 await press('#titleDogsNext');await press('#start');await page.locator('#game.active').waitFor({state:'visible'});
};

// Only call on first completion of the prologue. Replaying the story from
// the notebook must return there without making another lesson choice.
module.exports.chooseSolo = async function chooseSolo(page, mobile) {
 const assert = require('node:assert/strict');
 const panel = page.locator('#journey.open');
 assert.equal(await page.locator('#lakeIntro.open').count(), 0);
 assert.equal(await panel.locator('[data-journey="learn"]').isVisible(), true);
 const solo = panel.locator('[data-journey="skip"]');
 assert.equal(await solo.isVisible(), true);
 await solo[mobile ? 'tap' : 'click']();
 assert.equal(await page.evaluate(() => s.journey.lesson), 'skip');
 assert.equal(await page.locator('.modal.open').count(), 0);
 assert.match(await page.locator('#rescueToast.show').textContent(), /フナを3匹/);
};

// The field menu opens automatically after five idle seconds. It can be
// visible before a browser test taps Menu, or open during that first tap.
async function chooseFieldTarget(page, mobile, target) {
 const assert = require('node:assert/strict');
 const press = q => page.locator(q)[mobile ? 'tap' : 'click']();
 await page.waitForFunction(() => canShowFieldMenu());
 const panel = page.locator('#fieldMenu');
 for (let n = 0; n < 2 && await panel.getAttribute('aria-hidden') === 'true'; n++) await press('#menu');
 assert.equal(await panel.getAttribute('aria-hidden'), 'false');
 // The stepped slide can look stationary for two frames and move again
 // between pointerdown and pointerup, especially on a narrow screen.
 await panel.evaluate(el => Promise.all(el.getAnimations()
   .filter(a => Number.isFinite(a.effect?.getComputedTiming().endTime))
   .map(a => a.finished)));
 await press(`#fieldMenu.show [data-field-menu-target="${target}"]`);
}
module.exports.chooseFieldTarget = chooseFieldTarget;

module.exports.openPetAquarium = async function openPetAquarium(page, mobile) {
 await chooseFieldTarget(page, mobile, 'items');
 await page.locator('#openPetAquarium')[mobile ? 'tap' : 'click']();
};
