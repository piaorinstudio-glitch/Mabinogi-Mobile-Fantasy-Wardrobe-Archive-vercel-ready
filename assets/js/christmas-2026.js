/* Christmas 2026 — set enabled to false to turn off immediately.
   All calendar dates are Taiwan time. No permanent changes to hero contents. */
(() => {
  'use strict';
  const config = {
    enabled: true,
    startsAt: '2026-12-23T00:00:00+08:00',
    endsAt: '2026-12-26T00:00:00+08:00'
  };
  const start = Date.parse(config.startsAt);
  const end = Date.parse(config.endsAt);
  const root = document.documentElement;
  let added = [];
  function active(now) { return config.enabled && now >= start && now < end; }
  function mount() {
    if (added.length) return;
    const hero = document.querySelector('.hero');
    const grid = hero?.querySelector('.hero-grid');
    const card = grid?.querySelector('.hero-card');
    if (!card) return;
    const group = side => {
      const cluster = document.createElement('div');
      cluster.className = 'christmas-cluster christmas-cluster-' + side;
      grid.append(cluster); added.push(cluster);
      return cluster;
    };
    const left = group('left'), right = group('right');
    const photo = (cluster, src, description, width, height) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'christmas-photo';
      button.dataset.image = src;
      button.setAttribute('aria-label', '放大查看' + description);
      const img = document.createElement('img');
      img.src = src; img.alt = description; img.width = width; img.height = height;
      img.decoding = 'async';
      button.append(img); cluster.append(button);
      // Use the archive's existing lightbox: close, arrows, Escape and touch swipe.
      button.addEventListener('click', () => {
        if (typeof openViewer === 'function') openViewer(button, '.christmas-photo');
      });
    };
    photo(left, 'image/seasonal/christmas-2026-friends-crop.webp', '冬季慶典街道合照', 1000, 787);
    photo(left, 'image/seasonal/christmas-2026-trio.webp', '聖誕三人合照', 912, 846);
    photo(right, 'image/seasonal/christmas-2026-snow-spray.webp', '聖誕噴雪合照', 858, 586);
    photo(right, 'image/seasonal/christmas-2026-snowmen.webp', '冬季慶典雪人合照', 1920, 1080);
    const greeting = document.createElement('p');
    greeting.className = 'christmas-greeting';
    greeting.textContent = '✧ 聖誕快樂 · Merry Christmas ✧';
    card.append(greeting); added.push(greeting);
    const snow = document.createElement('div');
    snow.className = 'christmas-snow'; snow.setAttribute('aria-hidden','true');
    hero.prepend(snow); added.push(snow);
    root.classList.add('christmas-2026');
  }
  function unmount() {
    if (added.length && document.querySelector('#viewer.show') &&
        document.querySelector('#viewerImg')?.getAttribute('src')?.includes('image/seasonal/christmas-2026-') &&
        typeof closeViewer === 'function') closeViewer();
    root.classList.remove('christmas-2026');
    added.forEach(node => node.remove()); added = [];
  }
  function refresh() { if (active(Date.now())) mount(); else unmount(); }
  refresh();
  // Revert even if a visitor leaves the page open past midnight.
  if (config.enabled && Date.now() < end) {
    const timer = setInterval(() => {
      refresh(); if (Date.now() >= end) clearInterval(timer);
    }, 15000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  }
})();
