(() => {
  'use strict';
  const endpoint = 'https://mabi-visitor-stats.piaorinstudio.workers.dev/heartbeat';
  const allowed = new Set(['https://www.piaorinstudio.com', 'https://piaorinstudio.com']);
  if (!allowed.has(location.origin) || !globalThis.crypto?.randomUUID) return;
  const panel = document.getElementById('visitorStats');
  const views = document.getElementById('visitorViews');
  const online = document.getElementById('visitorOnline');
  const storageKey = 'mabi-visitor-session-v1';
  const ttl = 5 * 60 * 1000;
  let visitor = crypto.randomUUID();
  let pageView = crypto.randomUUID();
  let inFlight = false, lastSent = 0;
  const format = new Intl.NumberFormat('zh-TW');
  function sessionId() {
    const now = Date.now();
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved && typeof saved.id === 'string' && /^[0-9a-f-]{36}$/i.test(saved.id) && saved.expires > now) visitor = saved.id;
      else visitor = crypto.randomUUID();
      localStorage.setItem(storageKey, JSON.stringify({id: visitor, expires: now + ttl}));
    } catch { /* Storage is optional; use this page's in-memory ID. */ }
    return visitor;
  }
  async function heartbeat() {
    if (document.visibilityState !== 'visible' || inFlight || Date.now() - lastSent < 5000) return;
    inFlight = true;
    lastSent = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const body = {visitor: sessionId()};
      if (pageView) body.view = pageView;
      const response = await fetch(endpoint, {
        method: 'POST', headers: {'Content-Type': 'text/plain;charset=UTF-8'},
        body: JSON.stringify(body), credentials: 'omit', cache: 'no-store',
        referrerPolicy: 'no-referrer', signal: controller.signal
      });
      if (!response.ok) return;
      const data = await response.json();
      if (!Number.isSafeInteger(data.views) || data.views < 0 || !Number.isSafeInteger(data.online) || data.online < 0) return;
      pageView = null;
      if (panel && views && online) {
        views.textContent = format.format(data.views);
        online.textContent = format.format(data.online);
        panel.hidden = false;
      }
    } catch { /* Statistics must never interrupt the archive. */ }
    finally { clearTimeout(timeout); inFlight = false; }
  }
  heartbeat();
  setInterval(heartbeat, 60000);
  document.addEventListener('visibilitychange', heartbeat);
  window.addEventListener('pageshow', heartbeat);
})();
