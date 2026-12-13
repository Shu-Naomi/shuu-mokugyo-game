// Only show the studio identity on a direct launch. The hub and its
// mini-games are a single play session, including the return to the hub.
(() => {
  const script = document.currentScript;
  const base = new URL('../', script.src);
  const previous = document.referrer && new URL(document.referrer);
  const withinGame = previous && previous.origin === base.origin &&
    previous.pathname.startsWith(base.pathname) &&
    /^(?:(?:chess|othello|shogi|walk|memory)\/)?(?:index\.html)?$/.test(previous.pathname.slice(base.pathname.length));
  const reload = performance.getEntriesByType?.('navigation')[0]?.type === 'reload';
  if (!reload && (withinGame || location.hash === '#miniGameView')) return;
  globalThis.InugoyaStudio?.play({title:script.closest('main')});
})();
