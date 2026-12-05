// Navigate the visible tackle pages with the same controls as the player.
async function revealCastOption(page, selector, mobile = false) {
  const option = page.locator(selector);
  const pager = page.locator('#tackle .journal-cast-pager');
  if (await option.isVisible() || !await pager.isVisible()) return option;

  // Start on the current page. A category remembers its page when reopened.
  for (const direction of [-1, 1]) {
    const step = pager.locator('[data-cast-page-step="' + direction + '"]');
    const number = pager.locator('output');
    while (!await option.isVisible() && await step.isEnabled()) {
      const before = await number.innerText();
      await step[mobile ? 'tap' : 'click']();
      if (await number.innerText() === before) throw Error('Tackle page did not move: ' + before);
    }
  }
  if (!await option.isVisible()) throw Error('Tackle option unavailable on all pages: ' + selector);
  return option;
}
async function pressCastOption(page, selector, mobile = false) {
  const option = await revealCastOption(page, selector, mobile);
  await option[mobile ? 'tap' : 'click']();
}
module.exports = {revealCastOption, pressCastOption};
