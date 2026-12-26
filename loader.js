(() => {
  const CSS = 'styles.css';
  const JS = ['system.js', 'app-files.js', 'app-gallery.js', 'app-settings.js', 'app-rec.js', 'app-world.js'];
  const FILES = [CSS, ...JS];
  const DB = 'shnuk2', VER = 1, VERSION = '2.0';
  const STORES = ['settings', 'files', 'apps', 'notifications', 'system'];
  const FILE_MODE = location.protocol === 'file:';

  const fail = (title, text, list) => {
    if (window.ShnukFail) window.ShnukFail(title, text, list);
    else console.error(title, text, list);
  };

  const hash = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('00000000' + h.toString(16)).slice(-8); };
  const buildOf = f => hash(FILES.map(x => x + ':' + hash(f[x] || '')).join('|'));
  const hashesOf = f => { const o = {}; FILES.forEach(x => o[x] = hash(f[x] || '')); return o; };
  const has = f => !!f && FILES.every(x => typeof f[x] === 'string' && f[x].length);
  const pick = f => { const o = {}; FILES.forEach(x => { if (typeof f?.[x] === 'string') o[x] = f[x]; }); return o; };
  const missingOf = f => FILES.filter(x => !(typeof f?.[x] === 'string' && f[x].length));

  function up(d) {
    STORES.forEach(n => { if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: (n === 'settings' || n === 'system') ? 'key' : 'id' }); });
  }
  function attach(d, res) {
    d.onversionchange = () => { try { d.close(); } catch (e) {} };
    res(d);
  }
  function open() {
    return new Promise((res, rej) => {
      if (!('indexedDB' in window)) return rej(new Error('indexeddb недоступна'));
      let r;
      try { r = indexedDB.open(DB, VER); } catch (e) { return rej(e); }
      r.onupgradeneeded = e => up(e.target.result);
      r.onsuccess = e => {
        const d = e.target.result;
        const broken = STORES.some(n => !d.objectStoreNames.contains(n));
        if (!broken) return attach(d, res);
        const ver = d.version + 1;
        try { d.close(); } catch (e) {}
        let r2;
        try { r2 = indexedDB.open(DB, ver); } catch (e) { return rej(e); }
        r2.onupgradeneeded = e => up(e.target.result);
        r2.onsuccess = e => attach(e.target.result, res);
        r2.onerror = () => rej(r2.error);
        r2.onblocked = () => rej(new Error('indexeddb заблокирована'));
      };
      r.onerror = () => rej(r.error || new Error('indexeddb'));
      r.onblocked = () => rej(new Error('indexeddb заблокирована'));
    });
  }
  const get = (d, s, k) => new Promise((res, rej) => {
    let t; try { t = d.transaction(s, 'readonly'); } catch (e) { return rej(e); }
    const q = t.objectStore(s).get(k);
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  });
  const put = (d, s, v) => new Promise((res, rej) => {
    let t; try { t = d.transaction(s, 'readwrite'); } catch (e) { return rej(e); }
    t.objectStore(s).put(v);
    t.oncomplete = () => res(v); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });

  async function fetchWeb() {
    if (FILE_MODE) return {};
    const out = {};
    await Promise.all(FILES.map(async f => {
      try {
        const r = await fetch(f + '?v=' + Date.now(), { cache: 'no-store' });
        if (r.ok) { const t = await r.text(); if (t) out[f] = t; }
      } catch (e) {}
    }));
    return out;
  }

  function applyCSS(text) {
    let s = document.querySelector('style[data-shnuk]');
    if (!s) { s = document.createElement('style'); s.setAttribute('data-shnuk', '1'); document.head.appendChild(s); }
    s.textContent = text;
  }
  function runJS(text, name) {
    const s = document.createElement('script');
    s.textContent = text + '\n//# sourceURL=shnuk:///' + name;
    document.head.appendChild(s);
  }
  function start() {
    if (!window.Shnuk?.boot) throw new Error('system.js не запустился');
    window.Shnuk.boot();
  }
  function run(f) {
    if (f[CSS]) applyCSS(f[CSS]);
    JS.forEach(x => { if (f[x]) runJS(f[x], x); });
    start();
  }

  function loadTags() {
    return new Promise(res => {
      const stamp = Date.now();
      const got = [];
      let cssOk = false;
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = CSS + '?v=' + stamp;
      link.onload = () => { cssOk = true; got.push(CSS); };
      link.onerror = () => {};
      document.head.appendChild(link);
      let i = 0;
      const next = () => {
        if (i >= JS.length) { setTimeout(() => res({ got, cssOk }), 60); return; }
        const f = JS[i++];
        const s = document.createElement('script');
        s.src = f + '?v=' + stamp;
        s.async = false;
        s.onload = () => { got.push(f); next(); };
        s.onerror = () => next();
        document.head.appendChild(s);
      };
      next();
    });
  }

  const info = { version: VERSION, mode: 'network', installed: null, web: null, savedAt: null, pending: null, error: null, files: [] };
  window.ShnukBoot = {
    info,
    short: id => id ? String(id).slice(0, 8) : '—',
    async purge() {
      try {
        const d = await open();
        await new Promise(res => { const t = d.transaction('system', 'readwrite'); t.objectStore('system').delete('snapshot'); t.oncomplete = res; t.onerror = res; t.onabort = res; });
        d.close(); return true;
      } catch (e) { return false; }
    },
    async apply() {
      if (!info.pending) return false;
      try {
        const d = await open();
        await put(d, 'system', { key: 'snapshot', build: info.pending.build, files: pick(info.pending.files), hashes: hashesOf(info.pending.files), savedAt: Date.now(), version: VERSION });
        d.close(); location.reload(); return true;
      } catch (e) { info.error = String(e.message || e); return false; }
    },
    async recheck() {
      let web = null;
      try { web = await fetchWeb(); } catch (e) { info.error = String(e.message || e); return info; }
      info.web = has(web) ? buildOf(web) : null;
      let snap = null;
      try { const d = await open(); snap = await get(d, 'system', 'snapshot'); d.close(); } catch (e) {}
      if (!has(web)) { info.mode = has(snap?.files) ? 'offline' : (FILE_MODE ? 'direct' : 'network'); return info; }
      info.installed = snap?.build || null;
      if (!has(snap?.files) || snap.build !== info.web) { info.mode = 'update'; info.pending = { build: info.web, files: web }; }
      else { info.mode = 'cached'; info.pending = null; }
      return info;
    }
  };

  (async () => {
    let snap = null, db = null;
    try { db = await open(); snap = await get(db, 'system', 'snapshot'); } catch (e) { info.error = String(e.message || e); }

    let web = null;
    try { web = await fetchWeb(); } catch (e) { info.error = String(e.message || e); }
    const webOk = has(web);
    const snapOk = has(snap?.files);
    const wb = webOk ? buildOf(web) : null;
    info.web = wb;
    info.files = webOk ? [] : missingOf(web);

    if (webOk && (!snapOk || hash(snap.files['system.js']) !== hash(web['system.js']))) {
      try {
        await put(db, 'system', { key: 'snapshot', build: wb, files: pick(web), hashes: hashesOf(web), savedAt: Date.now(), version: VERSION });
        Object.assign(info, { mode: 'fresh', installed: wb, savedAt: Date.now() });
      } catch (e) { info.mode = 'network'; info.error = String(e.message || e); }
      try { db?.close(); } catch (e) {}
      try { run(web); } catch (e) { fail('Система не запустилась', String(e.message || e), []); }
      return;
    }

    if (snapOk) {
      Object.assign(info, { installed: snap.build, savedAt: snap.savedAt, mode: webOk ? (wb === snap.build ? 'cached' : 'update') : 'offline' });
      if (webOk && wb !== snap.build) info.pending = { build: wb, files: web };
      try { db?.close(); } catch (e) {}
      try { run(snap.files); } catch (e) { fail('Система не запустилась', String(e.message || e), []); }
      return;
    }

    try { db?.close(); } catch (e) {}

    const { got, cssOk } = await loadTags();
    info.mode = FILE_MODE ? 'direct' : 'network';
    info.files = FILES.filter(f => !got.includes(f));

    if (!got.includes('system.js')) {
      fail('Файлы системы не найдены', 'Рядом с index.html должны лежать все файлы системы. Проверьте, что папка не распакована частично.', FILES.filter(f => !got.includes(f)));
      return;
    }
    if (!cssOk) {
      fail('Не загрузились стили', 'Файл styles.css не найден рядом с index.html — система не сможет выглядеть правильно.', ['styles.css']);
      return;
    }
    try { start(); }
    catch (e) { fail('Система не запустилась', String(e.message || e), info.files); }
  })();
})();