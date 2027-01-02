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
  const viewKey = 'mabi-visitor-view-v1';
  const viewTtl = 30 * 60 * 1000;
  const validId = id => typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  let pageView; // undefined: not yet checked; null: no further count on this page.
  function readView() {
    const value = JSON.parse(localStorage.getItem(viewKey) || 'null');
    return value && validId(value.id) && Number.isFinite(value.expires) ? value : null;
  }
  function reserveView() {
    try {
      const now = Date.now();
      let value = readView();
      if (!value || value.expires <= now) {
        value = {id: crypto.randomUUID(), expires: now + viewTtl, counted: false};
        localStorage.setItem(viewKey, JSON.stringify(value));
      }
      return value.counted ? null : value;
    } catch {
      // Without persistent storage, skip counting rather than inflate totals on every reload.
      return null;
    }
  }
  function lockView(action) {
    return navigator.locks?.request ? navigator.locks.request(viewKey, action) : Promise.resolve(action());
  }
  function confirmView(id) {
    try {
      const current = readView();
      if (current?.id === id && !current.counted) {
        localStorage.setItem(viewKey, JSON.stringify({...current, counted: true, expires: Date.now() + viewTtl}));
      }
    } catch { /* The server still deduplicates the same token. */ }
  }
  async function pendingView() {
    if (pageView === undefined) pageView = await lockView(reserveView);
    if (!pageView || pageView.expires <= Date.now()) { pageView = null; return null; }
    try {
      const current = readView();
      if (!current || current.id !== pageView.id || current.counted) {
        pageView = null;
        return null;
      }
    } catch { pageView = null; return null; }
    return pageView.id;
  }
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
      const viewId = await pendingView();
      if (viewId) body.view = viewId;
      const response = await fetch(endpoint, {
        method: 'POST', headers: {'Content-Type': 'text/plain;charset=UTF-8'},
        body: JSON.stringify(body), credentials: 'omit', cache: 'no-store',
        referrerPolicy: 'no-referrer', signal: controller.signal
      });
      if (!response.ok) return;
      const data = await response.json();
      if (!Number.isSafeInteger(data.views) || data.views < 0 || !Number.isSafeInteger(data.online) || data.online < 0) return;
      if (viewId) await lockView(() => confirmView(viewId));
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
