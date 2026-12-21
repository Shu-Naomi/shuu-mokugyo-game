// Run against a locally served production build. Every context starts with a disposable 12-shark save.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');
const startAdventure = require('./browser-start-adventure.cjs');

const sharkSpecies = ['aosame', 'yoshikirizame', 'itachizame', 'onagazame', 'torafuzame',
  'shumokuzame', 'nishiondenzame', 'oomejirozame', 'yoshikirizame', 'onagazame', 'torafuzame', 'aosame'];

function savedTank(count) {
  const fish = Array.from({length: count}, (_, index) => ({
    uid: 'pet-' + (101 + index), species: sharkSpecies[index % sharkSpecies.length], tank: 8, length: 21000 + index * 100,
    bornSize: 15000, origin: 'shop', generation: 0, sex: index % 2 ? 'female' : 'male',
    acquiredDay: 180, lastDay: 188, fedDay: 187, changedDay: 187, water: 60, health: 80,
  }));
  return {
    mapVersion: 102, money: 55000, gameMinutes: 188 * 1440 + 360, hp: 100,
    soundEnabled: false, caught: Object.fromEntries(sharkSpecies.map(id => [id, 1])),
    petLife: {version: 6, unlockedTanks: 1, sharkTank: true, selectedTank: 8,
      selected: fish[0].uid, nextId: 101 + count, sharkSupplies: {food: count + 8, toy: 1}, fish},
  };
}

// Verify that the displayed text fits each ancestor's clip, including the tank-name button.
// Geometry on the text range reveals a clipped name even when the button itself fits.
function fullyReadable(node) {
  const range = document.createRange();
  range.selectNodeContents(node);
  const text = range.getBoundingClientRect();
  for (let parent = node; parent; parent = parent.parentElement) {
    const rect = parent.getBoundingClientRect();
    const style = getComputedStyle(parent);
    if ((style.overflowX !== 'visible' || parent === node) &&
        (text.left < rect.left - 1 || text.right > rect.right + 1)) return false;
  }
  return text.width > 0 && text.height > 0;
}

async function checkDetails(profile) {
  const clipped = await profile.evaluate(panel => {
    const view = panel.getBoundingClientRect();
    const outside = rect => rect.left < view.left - 1 || rect.top < view.top - 1 ||
      rect.right > view.right + 1 || rect.bottom > view.bottom + 1;
    const hidden = [...panel.querySelectorAll('h3,.pet-profile-length,.pet-vitals,.pet-xp-line')]
      .filter(item => outside(item.getBoundingClientRect())).map(item => item.className || item.tagName);
    const heading = panel.querySelector('h3');
    const range = document.createRange();
    range.selectNodeContents(heading.firstChild);
    const name = range.getBoundingClientRect(), row = heading.getBoundingClientRect();
    const badge = heading.querySelector('small').getBoundingClientRect();
    if (name.left < row.left - 1 || name.right > row.right + 1 ||
        (name.right > badge.left && name.left < badge.right && name.top < badge.bottom && name.bottom > badge.top)) {
      hidden.push('name or ID');
    }
    return hidden;
  });
  assert.deepEqual(clipped, [], 'name, specimen ID, size and vital gauges fit with no profile scrolling');
}

// The browser's tap helper automatically scrolls into view, even for overflow:hidden.
// Reveal offscreen cards with the same horizontal gesture a player can use.
async function revealCard(page, card, touchSession) {
  for (let attempts = 0; attempts < 32; attempts++) {
    const location = await card.evaluate(button => {
      const roster = button.closest('.pet-fish-roster');
      const r = roster.getBoundingClientRect(), b = button.getBoundingClientRect();
      const y = (b.top + b.bottom) / 2, x = (b.left + b.right) / 2;
      return {visible: button.contains(document.elementFromPoint(x, y)),
        left: r.left + 8, right: r.right - 8, y: (r.top + r.bottom) / 2,
        offset: roster.scrollLeft, direction: x > (r.left + r.right) / 2 ? 1 : -1};
    });
    if (location.visible) return;
    const distance = Math.min(160, location.right - location.left - 8) * location.direction;
    const x = location.direction > 0 ? location.right : location.left;
    if (touchSession) {
      const send = (type, dx) => touchSession.send('Input.dispatchTouchEvent', {
        type, touchPoints: type === 'touchEnd' ? [] : [{x: x - dx, y: location.y}],
      });
      await send('touchStart', 0);
      for (let step = 1; step <= 5; step++) {
        await send('touchMove', distance * step / 5);
        await page.evaluate(() => new Promise(requestAnimationFrame));
      }
      await send('touchEnd', distance);
    } else {
      await page.mouse.move(x, location.y);
      await page.mouse.wheel(distance, 0);
    }
    await page.waitForFunction(offset => Math.abs(document.querySelector('.pet-fish-roster').scrollLeft - offset) > 1,
      location.offset, {timeout: 2000});
  }
  assert.fail('The player could not scroll to ' + await card.getAttribute('data-pet-inspect'));
}

async function run(browser, url, width, height, touch, count = 12) {
  const save = savedTank(count);
  const context = await browser.newContext({viewport: {width, height}, isMobile: touch,
    hasTouch: touch, locale: 'ja-JP', serviceWorkers: 'block'});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const press = locator => touch ? locator.tap() : locator.click();
  const button = selector => page.locator(selector);
  try {
    await context.addInitScript(state => {
      if (!localStorage.getItem('nushi-inugoya-v2'))
        localStorage.setItem('nushi-inugoya-v2', JSON.stringify(state));
      localStorage.setItem('nushi-inugoya-options-v1', JSON.stringify({textSpeed: 'instant'}));
    }, save);
    await page.goto(url);
    await startAdventure(page, touch);
    if (await button('#lakeIntroSkip').isVisible()) await press(button('#lakeIntroSkip'));
    await press(button('#menu'));
    // The sliding menu uses discrete animation steps. Two identical animation
    // frames can still be followed by a sideways jump during a touch.
    const menu = button('#fieldMenu.show');
    await menu.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
    });
    await press(menu.locator('[data-field-menu-target="items"]'));
    assert.equal(await page.evaluate(() => document.querySelector('.modal.open')?.id), 'inventory');
    await press(button('#inventory.open #openPetAquarium'));
    await button('#petTankStage').waitFor();
    if (count === 12 && process.env.AQUARIUM_SCREENSHOT_DIR) await page.screenshot({
      path: path.join(process.env.AQUARIUM_SCREENSHOT_DIR, 'shark-tank-' + width + 'x' + height + '.png'),
    });
    const title = button('.pet-tank-current strong');
    assert.equal(await title.innerText(), 'サメ専用水槽');
    assert.ok(await title.evaluate(fullyReadable), width + 'px: complete tank name must fit');
    assert.ok((await button('.pet-tank-current').innerText()).includes(count + '/30'));

    const actions = button('.pet-care-dock');
    const details = button('.pet-tank-info');
    await checkDetails(details);
    const profile = await details.boundingBox();
    const dock = await actions.boundingBox();
    assert.ok(dock.y >= profile.y + profile.height - 1 && dock.x >= profile.x - 1,
      'care controls are directly below the selected fish details');
    const overlap = await actions.evaluate(dock => {
      const roster = document.querySelector('.pet-fish-roster').getBoundingClientRect();
      return [...dock.querySelectorAll('button')].some(b => {
        const r = b.getBoundingClientRect();
        return r.left < roster.right && r.right > roster.left && r.top < roster.bottom && r.bottom > roster.top;
      });
    });
    assert.equal(overlap, false, 'care controls and resident labels must have separate space');
    const roster = button('.pet-fish-roster');
    const touchSession = touch ? await context.newCDPSession(page) : null;
    const residents = save.petLife.fish;
    // A legacy shark collection can fill all 30 slots. Exercise the farthest cards at that capacity.
    const targets = count === 12 ? residents : [residents[0], residents.at(-1)];
    for (const fish of targets) {
      const card = roster.locator('[data-pet-inspect="' + fish.uid + '"]');
      await revealCard(page, card, touchSession);
      await press(card);
      assert.equal(await page.evaluate(() => s.petLife.selected), fish.uid);
      assert.equal(await card.getAttribute('aria-pressed'), 'true');
      assert.ok(await button('#petInspectStage').isVisible());
      await checkDetails(details);
    }
    await press(button('[data-pet-action="water"]'));
    assert.equal(await page.evaluate(() => s.petLife.fish.every(f => f.water === 100)), true);
    await press(button('[data-pet-action="feed"]'));
    assert.equal(await page.evaluate(() => s.petLife.sharkSupplies.food), 8);
    assert.deepEqual(errors, []);
    console.log(width + '×' + height + ': ' + count + ' residents, ' + targets.length + ' selections, name, gauges, feed and water passed');
  } finally {
    await context.close();
  }
}

async function portableAquarium(url) {
  const browser = await chromium.launch({headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
  try {
    for (const [w, h, touch] of [[667, 375, true], [740, 320, true], [844, 390, true], [915, 440, true], [915, 515, true], [1280, 720, false]])
      await run(browser, url, w, h, touch);
    await run(browser, url, 915, 515, true, 30);
  } finally {
    await browser.close();
  }
}

module.exports = portableAquarium;
if (require.main === module) {
  portableAquarium(process.argv[2] || 'http://127.0.0.1:8000/nushi-tsuri/').catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
