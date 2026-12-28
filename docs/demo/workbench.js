(() => {
  'use strict';
  const player = document.getElementById('player');
  const tabs = document.querySelectorAll('nav a[href^="#"]');
  const {styles, mount} = globalThis.VibeInk;
  function show() {
    const id = Array.from(tabs).find(tab => tab.hash === location.hash)?.hash.slice(1) || 'stack';
    const model = styles[id].sample;
    if (!mount(player, model)) return;
    const heading = player.querySelector('.vi-top b');
    heading.setAttribute('role', 'heading');
    heading.setAttribute('aria-level', '1');
    document.title = model.title + ' · Vibe Learning';
    for (const tab of tabs) {
      if (tab.hash === '#' + id) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange', show);
  show();
})();
