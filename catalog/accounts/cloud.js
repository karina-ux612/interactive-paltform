/* Автоматическая облачная синхронизация платформы с Google Диском (через Google Apps Script).
   Работает прозрачно: при наличии интернета синхронизирует аккаунты и прогресс всех 4 курсов;
   при отсутствии интернета сохраняет локально и отправляет при следующем подключении. */
window.PlatformCloud = (() => {
  'use strict';

  // Ссылка на ваше веб-приложение Google Apps Script (вставляется 1 раз после развёртывания)
  const DEFAULT_ENDPOINT = 'https://script.google.com/macros/s/AKfycby3dhxi8ChXWCPcozhVuhMzGKWdXxkla-S1wp_I2GWfOhcTx-l6MPy63HXtKFRxGMRgtw/exec';
  const ENDPOINT_KEY = 'interactive-paltform:cloud-endpoint';
  const PENDING_KEY = 'interactive-paltform:cloud-pending';
  const ROSTER_KEY = 'interactive-paltform:classroom:v1';

  function endpoint() {
    return (DEFAULT_ENDPOINT || localStorage.getItem(ENDPOINT_KEY) || '').trim();
  }
  function setEndpoint(url) {
    const clean = String(url || '').trim();
    if (clean) localStorage.setItem(ENDPOINT_KEY, clean);
    else localStorage.removeItem(ENDPOINT_KEY);
  }
  function isConfigured() {
    return /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec/.test(endpoint());
  }

  function isSyncableKey(key) {
    if (!key) return false;
    if (key === ROSTER_KEY) return true;
    if (!key.startsWith(ROSTER_KEY + ':')) return false;
    const rest = key.slice(ROSTER_KEY.length + 1);
    const sep = rest.indexOf(':');
    if (sep < 0) return false;
    const suffix = rest.slice(sep + 1);
    return /^(eduquest_platform|oge-prep:v1|primary-classes:v1|med-trainer:v1|individual-lessons:v1|office-individual:v1|computer-skills:(?:progress|workshop):v1:(?:word|excel|powerpoint|ai|scratch-move|scratch-score))$/.test(suffix);
  }

  function readPending() {
    try { return JSON.parse(localStorage.getItem(PENDING_KEY) || '{}') || {}; }
    catch { return {}; }
  }
  function writePending(obj) {
    try {
      if (Object.keys(obj).length) localStorage.setItem(PENDING_KEY, JSON.stringify(obj));
      else localStorage.removeItem(PENDING_KEY);
    } catch { /* ignore */ }
  }

  let flushTimer = null;
  function queuePush(key, value) {
    if (!isConfigured() || !isSyncableKey(key)) return;
    const pending = readPending();
    // При отправке списка класса не отправляем локальный токен активного сеанса
    let cleanVal = value;
    if (key === ROSTER_KEY && typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        delete parsed.session;
        cleanVal = JSON.stringify(parsed);
      } catch { /* keep as is */ }
    }
    pending[key] = cleanVal;
    writePending(pending);
    clearTimeout(flushTimer);
    flushTimer = setTimeout(() => { flush(); }, 500);
  }

  async function flush() {
    if (!isConfigured() || navigator.onLine === false) return false;
    const pending = readPending();
    const keys = Object.keys(pending);
    if (!keys.length) return true;
    try {
      const resp = await fetch(endpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'sync', updates: pending })
      });
      const json = await resp.json();
      if (json && json.ok) {
        const currentPending = readPending();
        for (const k of keys) {
          if (currentPending[k] === pending[k]) delete currentPending[k];
        }
        writePending(currentPending);
        return true;
      }
    } catch { /* остаётся в очереди до появления интернета */ }
    return false;
  }

  async function pull() {
    if (!isConfigured() || navigator.onLine === false) return false;
    await flush();
    try {
      const resp = await fetch(endpoint() + '?t=' + Date.now(), { cache: 'no-store' });
      const json = await resp.json();
      if (!json || !json.ok || !json.data) return false;

      const pending = readPending();
      const remoteEntries = Object.entries(json.data);

      // Если таблица на Google Диске ещё пустая, а на этом компьютере уже есть аккаунты — сразу выгружаем их в облако
      if (!json.data[ROSTER_KEY] && localStorage.getItem(ROSTER_KEY)) {
        for (let i = 0; i < localStorage.length; i++) {
          const lk = localStorage.key(i);
          if (isSyncableKey(lk)) {
            const lv = localStorage.getItem(lk);
            if (lv !== null) queuePush(lk, lv);
          }
        }
        await flush();
        return true;
      }

      for (const [k, rec] of remoteEntries) {
        if (!isSyncableKey(k) || !rec || !rec.value) continue;
        if (Object.prototype.hasOwnProperty.call(pending, k)) continue;
        if (k === ROSTER_KEY) {
          // Сохраняем локальный токен активного сеанса, обновляя список пользователей с Google Диска
          try {
            const remoteDb = JSON.parse(rec.value);
            const localRaw = localStorage.getItem(ROSTER_KEY);
            const localDb = localRaw ? JSON.parse(localRaw) : null;
            if (localDb?.session) remoteDb.session = localDb.session;
            rawSetItem.call(localStorage, ROSTER_KEY, JSON.stringify(remoteDb));
          } catch { /* ignore */ }
        } else {
          rawSetItem.call(localStorage, k, rec.value);
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  // Перехватываем localStorage.setItem, чтобы ЛЮБОЕ изменение во всех 4 курсах автоматически улетало в Google Диск
  const rawSetItem = Storage.prototype.setItem;
  if (!Storage.prototype.__platformCloudHooked) {
    Storage.prototype.__platformCloudHooked = true;
    Storage.prototype.setItem = function (k, v) {
      rawSetItem.call(this, k, v);
      if (this === localStorage) queuePush(String(k), String(v));
    };
  }

  window.addEventListener('online', () => { flush(); });

  // Регистрация Service Worker для офлайн-кэша в колледже
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    try {
      const swUrl = new URL('../../sw.js', document.currentScript.src).href;
      navigator.serviceWorker.register(swUrl).catch(() => {});
    } catch { /* ignore */ }
  }

  return { endpoint, setEndpoint, isConfigured, pull, flush, queuePush };
})();
