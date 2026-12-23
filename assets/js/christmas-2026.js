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
    const photo = (side, src, description) => {
      const link = document.createElement('a');
      link.className = 'christmas-photo christmas-photo-' + side;
      link.href = src;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', description + '（在新分頁查看原圖）');
      const img = document.createElement('img');
      img.src = src; img.alt = description; img.width = 1920; img.height = 1080;
      img.decoding = 'async';
      link.append(img); grid.append(link); added.push(link);
    };
    photo('left', 'image/seasonal/christmas-2026-friends.webp', '冬季慶典街道合照');
    photo('right', 'image/seasonal/christmas-2026-snowmen.webp', '冬季慶典雪人合照');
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
