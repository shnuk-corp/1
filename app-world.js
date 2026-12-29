Shnuk.register({
  id: 'world', name: 'Shnuk World', accent: '#e10600',
  mount(root, ctx) {
    const { ui, sys, db } = ctx;
    const { esc, ago, plural } = ui;
    const si = ui.si || ((n, c) => ui.icon(n, c));
    const gi = ui.gi || si;
    const swTrash = ui.swTrash || (() => `<i class="sw-ic">${si('trash')}</i>`);
    const qFall = ui.qFall || (() => {});
    const giCalm = ui.giCalm || (() => {});
    const calm = ui.giCalmCheck || (() => false);

    /* ---------- контурный 3D-куб: покой стоит, при нажатии крутится ---------- */
    const cubeHTML = (cls = '') => `<span class="cube${cls ? ' ' + cls : ''}" data-cube aria-hidden="true"><span class="cube-stage"><span class="cube-body"><i class="cf fz1"></i><i class="cf fz2"></i><i class="cf fx1"></i><i class="cf fx2"></i><i class="cf fy1"></i><i class="cf fy2"></i></span></span><i class="cube-floor"></i></span>`;
    const CUBE_BASE = 'rotateX(-24deg) rotateY(-34deg)';
    const cubes = new Set();
    function cubeSpin(el) {
      const body = el && el.querySelector('.cube-body'); if (!body) return;
      cancelAnimationFrame(el.__cr);
      if (calm()) { body.style.transform = CUBE_BASE; return; }
      cubes.add(el); el.classList.add('spinning');
      const DUR = 1020, t0 = performance.now(), ease = t => 1 - Math.pow(1 - t, 3);
      const step = now => {
        const p = Math.min(1, (now - t0) / DUR), e = ease(p), s = 1 + .14 * Math.sin(Math.PI * p);
        body.style.transform = `rotateX(${(-24 + 20 * Math.sin(Math.PI * p)).toFixed(2)}deg) rotateY(${(-34 + 360 * e).toFixed(2)}deg) rotateZ(${(6 * Math.sin(Math.PI * p * 2)).toFixed(2)}deg) scale3d(${s.toFixed(3)},${s.toFixed(3)},${s.toFixed(3)})`;
        el.style.setProperty('--cube-lift', (Math.sin(Math.PI * p) * 3).toFixed(2));
        if (p < 1) el.__cr = requestAnimationFrame(step);
        else { body.style.transform = CUBE_BASE; el.style.setProperty('--cube-lift', '0'); el.classList.remove('spinning'); el.__cr = 0; cubes.delete(el); }
      };
      el.__cr = requestAnimationFrame(step);
    }
    function playHost(host) {
      if (!host) return;
      const c = host.querySelector('[data-cube]');
      if (c) { cubeSpin(c); return; }
      if (ui.giPlay) ui.giPlay(host);
    }
    function openSeq(scope, step = 80) {
      if (!scope) return;
      [...scope.querySelectorAll('.fb-btn,[data-anim]')].forEach((h, i) => setTimeout(() => { if (h.isConnected) playHost(h); }, i * step));
    }
    root.addEventListener('pointerdown', e => { const h = e.target && e.target.closest && e.target.closest('[data-wanim]'); if (h && !h.classList.contains('fb-btn')) playHost(h); }, true);

    /* ---------- звёзды, оценки, отзывы: код устройства 15 цифр ---------- */
    const STAR_PATH = 'M12 3.5l2.65 5.6 6.1.86-4.42 4.26 1.06 6.03L12 17.35l-5.39 2.9 1.06-6.03L3.25 9.96l6.1-.86z';
    const starOne = `<svg class="wd-staric" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${STAR_PATH}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"/></svg>`;
    const starFive = `<svg viewBox="0 0 120 24" aria-hidden="true" focusable="false">${[0, 24, 48, 72, 96].map(x => `<path transform="translate(${x} 0)" d="${STAR_PATH}"/>`).join('')}</svg>`;
    const starsRow = (value, w = 92) => `<span class="wd-stars" style="--w:${w}px;--fill:${Math.max(0, Math.min(100, value / 5 * 100)).toFixed(1)}%"><span class="s-b">${starFive}</span><span class="s-f">${starFive}</span></span>`;
    const QUESTION = `<svg class="qmark" viewBox="0 0 88 64" aria-hidden="true" focusable="false"><g class="q-hook" fill="none" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"><path d="M30 26 V18 Q30 14 34 14 H54 Q58 14 58 18 V26 Q58 30 54 30 H48 Q44 30 44 34 V41"/></g><circle class="q-dot" cx="44" cy="52" r="3.6" fill="currentColor"/></svg>`;
    const MAX = 500;
    const ID_KEY = 'worldIdentity', CFG_KEY = 'worldCloud', SOC_KEY = 'worldSocial', VER_PREFIX = 'wver:';
    const CODE_RE = /^\d{15}$/;
    const newCode = () => { const r = crypto.getRandomValues(new Uint8Array(15)); let s = ''; for (let i = 0; i < 15; i++) { let v = r[i] % 10; if (i === 0 && v === 0) v = 1 + (r[i] % 9); s += v; } return s; };
    const keyOf = s => String(s || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'app';
    const fmtNum = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.0', '') + 'k' : String(n);
    const revPlural = n => plural(n, ['отзыв', 'отзыва', 'отзывов']);
    const ratePlural = n => plural(n, ['оценка', 'оценки', 'оценок']);

    let ME = { id: '', name: '' };
    const SOC = { apps: {}, pending: [] };
    const CLOUD = { url: '', root: 'world', state: 'off', es: null, poll: 0, saveT: 0, err: '' };

    const bucket = key => {
      if (!SOC.apps[key] || typeof SOC.apps[key] !== 'object') SOC.apps[key] = {};
      const b = SOC.apps[key];
      if (!b.stars || typeof b.stars !== 'object') b.stars = {};
      if (!b.reviews || typeof b.reviews !== 'object') b.reviews = {};
      return b;
    };
    const cleanReview = r => r && typeof r.text === 'string' && r.text.trim() && Number(r.rating) >= 1 && Number(r.rating) <= 5
      ? { text: String(r.text).slice(0, MAX), rating: Math.round(Number(r.rating)), name: String(r.name || 'Гость').slice(0, 24), code: String(r.code || ''), at: Number(r.at) || 0 }
      : null;
    function statsOf(key) {
      const b = SOC.apps[key] || {};
      const stars = Object.keys(b.stars || {}).filter(k => CODE_RE.test(k)).length;
      const revs = Object.entries(b.reviews || {}).map(([id, r]) => { const c = cleanReview(r); return c ? Object.assign({ id }, c) : null; }).filter(Boolean);
      revs.sort((x, y) => (y.at || 0) - (x.at || 0));
      const n = revs.length;
      const avg = n ? revs.reduce((a, r) => a + r.rating, 0) / n : 0;
      const own = cleanReview((b.reviews || {})[ME.id]);
      return { stars, n, avg, revs, mine: !!(b.stars || {})[ME.id], own };
    }
    function persist() {
      clearTimeout(CLOUD.saveT);
      CLOUD.saveT = setTimeout(() => { db.put('settings', { key: SOC_KEY, value: { apps: SOC.apps, pending: SOC.pending } }).catch(() => {}); }, 400);
    }
    async function loadSocial() {
      try {
        const r = await db.get('settings', ID_KEY);
        const v = r && r.value;
        ME = v && CODE_RE.test(String(v.id || '')) ? { id: String(v.id), name: String(v.name || '').slice(0, 24) } : { id: newCode(), name: '' };
        if (!ME.name) ME.name = 'Гость ' + ME.id.slice(0, 4);
        await db.put('settings', { key: ID_KEY, value: ME });
      } catch (e) { ME = { id: newCode(), name: 'Гость' }; }
      try {
        const r = await db.get('settings', SOC_KEY); const v = r && r.value;
        if (v && typeof v === 'object') { SOC.apps = v.apps && typeof v.apps === 'object' ? v.apps : {}; SOC.pending = Array.isArray(v.pending) ? v.pending : []; }
      } catch (e) {}
      const fileCfg = window.ShnukFirebase || {};
      let url = String(fileCfg.databaseURL || '').trim();
      try { const r = await db.get('settings', CFG_KEY); const v = r && r.value; if (v && typeof v.url === 'string' && v.url.trim()) url = v.url.trim(); } catch (e) {}
      CLOUD.root = String(fileCfg.root || 'world').replace(/^\/+|\/+$/g, '') || 'world';
      CLOUD.url = url.replace(/\/+$/, '');
    }

    /* ---------- Firebase REST + поток ---------- */
    async function req(path, method, value) {
      const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 15000);
      try {
        const r = await fetch(`${CLOUD.url}/${CLOUD.root}/${path}.json`, {
          method, cache: 'no-store', signal: ac.signal,
          headers: value === undefined ? undefined : { 'Content-Type': 'application/json' },
          body: value === undefined ? undefined : JSON.stringify(value)
        });
        clearTimeout(t);
        if (!r.ok) throw new Error('Firebase ' + r.status);
        return method === 'GET' ? await r.json() : null;
      } catch (e) { clearTimeout(t); throw e; }
    }
    function queue(path, value) {
      SOC.pending = SOC.pending.filter(p => p.path !== path);
      SOC.pending.push({ path, value: value === null ? null : value, at: Date.now() });
      persist();
    }
    async function push(path, value) {
      if (!CLOUD.url) { queue(path, value); paintHint(); return; }
      try {
        await req(path, value === null ? 'DELETE' : 'PUT', value === null ? undefined : value);
        SOC.pending = SOC.pending.filter(p => p.path !== path); persist();
        if (CLOUD.state === 'error') { CLOUD.state = 'live'; CLOUD.err = ''; paintHint(); }
      } catch (e) { queue(path, value); CLOUD.state = 'error'; CLOUD.err = String(e.message || e); paintHint(); }
    }
    async function flush() {
      if (!CLOUD.url || !SOC.pending.length) return;
      const list = SOC.pending.slice();
      for (const op of list) {
        try {
          await req(op.path, op.value === null ? 'DELETE' : 'PUT', op.value === null ? undefined : op.value);
          SOC.pending = SOC.pending.filter(p => p.path !== op.path);
        } catch (e) { CLOUD.state = 'error'; CLOUD.err = String(e.message || e); paintHint(); break; }
      }
      persist(); paintHint(); refreshSocial();
    }
    function setPath(path, data) {
      const parts = String(path || '/').split('/').filter(Boolean);
      if (!parts.length) SOC.apps = data && typeof data === 'object' ? data : {};
      else {
        let o = SOC.apps;
        for (let i = 0; i < parts.length - 1; i++) { const k = parts[i]; if (data === null && (typeof o[k] !== 'object' || o[k] === null)) { o = null; break; } if (typeof o[k] !== 'object' || o[k] === null) o[k] = {}; o = o[k]; }
        if (o) { const last = parts[parts.length - 1]; if (data === null) delete o[last]; else o[last] = data; }
      }
      persist(); updateBadges(); refreshSocial();
    }
    function mergePath(path, data) {
      const parts = String(path || '/').split('/').filter(Boolean);
      let o = SOC.apps;
      for (const k of parts) { if (typeof o[k] !== 'object' || o[k] === null) o[k] = {}; o = o[k]; }
      if (data && typeof data === 'object') Object.entries(data).forEach(([k, v]) => { if (v === null) delete o[k]; else o[k] = v; });
      persist(); updateBadges(); refreshSocial();
    }
    function disconnect() { if (CLOUD.es) { try { CLOUD.es.close(); } catch (e) {} CLOUD.es = null; } clearInterval(CLOUD.poll); CLOUD.poll = 0; }
    async function pullOnce() {
      const data = await req('apps', 'GET');
      SOC.apps = data && typeof data === 'object' ? data : {};
      SOC.pending.forEach(op => {
        const parts = op.path.split('/').filter(Boolean);
        if (parts[0] !== 'apps') return;
        let o = SOC.apps;
        for (let i = 1; i < parts.length - 1; i++) { if (typeof o[parts[i]] !== 'object' || o[parts[i]] === null) o[parts[i]] = {}; o = o[parts[i]]; }
        const last = parts[parts.length - 1];
        if (op.value === null) delete o[last]; else o[last] = op.value;
      });
      persist(); updateBadges(); refreshSocial();
    }
    function connect() {
      disconnect();
      if (!CLOUD.url) { CLOUD.state = 'off'; CLOUD.err = ''; paintHint(); return; }
      CLOUD.state = 'connecting'; CLOUD.err = ''; paintHint();
      pullOnce().then(() => { if (CLOUD.state === 'connecting') { CLOUD.state = 'live'; paintHint(); } flush(); })
        .catch(e => { CLOUD.state = 'error'; CLOUD.err = String(e.message || e); paintHint(); });
      try {
        const es = new EventSource(`${CLOUD.url}/${CLOUD.root}/apps.json`);
        es.onopen = () => { CLOUD.state = 'live'; CLOUD.err = ''; paintHint(); flush(); };
        es.onerror = () => { if (CLOUD.state !== 'error') { CLOUD.state = 'connecting'; paintHint(); } };
        es.addEventListener('put', e => { try { const d = JSON.parse(e.data); setPath(d.path, d.data); } catch (x) {} });
        es.addEventListener('patch', e => { try { const d = JSON.parse(e.data); mergePath(d.path, d.data); } catch (x) {} });
        es.addEventListener('cancel', () => { CLOUD.state = 'error'; CLOUD.err = 'доступ запрещён правилами'; paintHint(); });
        es.addEventListener('auth_revoked', () => { CLOUD.state = 'error'; CLOUD.err = 'доступ отозван'; paintHint(); });
        CLOUD.es = es;
      } catch (e) { CLOUD.state = 'error'; CLOUD.err = 'поток недоступен'; paintHint(); }
      CLOUD.poll = setInterval(() => { if (CLOUD.url && CLOUD.state !== 'live') pullOnce().then(() => { CLOUD.state = 'live'; CLOUD.err = ''; paintHint(); }).catch(() => {}); }, 25000);
    }
    async function toggleStar(key) {
      const b = bucket(key); const on = !b.stars[ME.id];
      if (on) b.stars[ME.id] = true; else delete b.stars[ME.id];
      persist(); updateBadges(); refreshSocial(); ui.haptic(on ? 12 : 6);
      await push(`apps/${key}/stars/${ME.id}`, on ? true : null);
    }
    async function sendReview(key, payload) {
      const rev = { text: String(payload.text).trim().slice(0, MAX), rating: Math.round(payload.rating), name: String(payload.name).trim().slice(0, 24) || ME.name, code: ME.id, at: Date.now() };
      ME.name = rev.name;
      db.put('settings', { key: ID_KEY, value: ME }).catch(() => {});
      bucket(key).reviews[ME.id] = rev;
      persist(); updateBadges(); refreshSocial(); ui.haptic(10);
      await push(`apps/${key}/reviews/${ME.id}`, rev);
    }
    async function dropReview(key) {
      delete bucket(key).reviews[ME.id];
      persist(); updateBadges(); refreshSocial();
      await push(`apps/${key}/reviews/${ME.id}`, null);
    }

    /* ---------- каталог GitHub ---------- */
    const OWNER = 'shnuk-corp', REPO = 'world';
    const API = `https://api.github.com/repos/${OWNER}/${REPO}`;
    const FILE_MODE = location.protocol === 'file:';
    const PROXIES = [u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u), u => 'https://corsproxy.io/?url=' + encodeURIComponent(u)];
    const STRIP = ['bug', 'shield', 'gamepad', 'code', 'terminal', 'database', 'power', 'settings', 'package', 'account'];
    const STRIP_FALLBACK = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h16v4H4zM4 10h10v4H4zM4 16h16v4H4z"/></svg>`);
    const stripSet = () => `<span class="wd-set">${STRIP.map(n => `<img src="https://unpkg.com/pixelarticons@latest/svg/${n}.svg" data-fb="${STRIP_FALLBACK}" alt="" draggable="false">`).join('')}</span>`;
    const S = { items: [], tab: 'catalog', filter: 'all', loading: false, err: '', at: 0, branch: '', busy: '', via: '', view: 'list', cur: null, bCur: null, count: 0, ver: {} };
    const IMG = /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i;
    const NAMEF = /^(name|title|app-name|program|имя|название)\.(txt|text|md)$/i;
    const MAN = /^(app|manifest|program|shnuk)\.json$/i;
    const idOf = p => 'w-' + sys.slug(p);
    const rawBase = p => `https://raw.githubusercontent.com/${OWNER}/${REPO}/${encodeURIComponent(S.branch || 'main')}/${String(p).split('/').map(encodeURIComponent).join('/')}/`;
    const short = m => String(m || '').slice(0, 90);
    function netErr(e) { const m = short(e && e.message || e); if (FILE_MODE) return new Error('из file:// страница не может выйти в сеть (' + m + '). Откройте систему по http(s) или ставьте программы пакетом .shnuk через «Файлы».'); return new Error('сеть недоступна: ' + m); }
    async function grab(url, kind, ms) {
      if (!url) throw new Error('нет адреса файла — обновите каталог');
      const head = kind === 'json' ? { Accept: 'application/vnd.github+json' } : undefined;
      const read = r => kind === 'json' ? r.json() : kind === 'blob' ? r.blob() : r.text();
      const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms || 20000);
      try { const r = await fetch(url, { signal: ac.signal, cache: 'no-store', headers: head }); clearTimeout(t); if (r.status === 404) throw Object.assign(new Error('404'), { code: 404 }); if (r.status === 403 || r.status === 429) throw Object.assign(new Error('429'), { code: 429 }); if (!r.ok) throw Object.assign(new Error('http ' + r.status), { code: r.status }); S.via = 'напрямую'; return await read(r); }
      catch (e) { clearTimeout(t); if (e && e.code === 404) throw new Error('файл не найден (404)'); if (e && e.code === 429) throw new Error('GitHub ограничил запросы (429). Подождите минуту.'); if (!FILE_MODE) throw netErr(e); for (const p of PROXIES) { const ac2 = new AbortController(); const t2 = setTimeout(() => ac2.abort(), ms || 25000); try { const r2 = await fetch(p(url), { signal: ac2.signal, cache: 'no-store' }); clearTimeout(t2); if (!r2.ok) continue; S.via = 'через прокси'; return await read(r2); } catch (e2) { clearTimeout(t2); } } throw netErr(e); }
    }
    const jget = (u, ms) => grab(u, 'json', ms || 15000);
    const tget = (u, ms) => grab(u, 'text', ms || 20000);
    async function durl(u, ms) { try { const b = await grab(u, 'blob', ms || 20000); if (!b || b.size > 900000) return null; return await ui.b64(b).then(x => `data:${b.type || 'image/png'};base64,${x}`); } catch (e) { return null; } }
    async function folder(dir, branch) {
      const list = await jget(`${API}/contents/${encodeURIComponent(dir.path)}?ref=${encodeURIComponent(branch)}`);
      if (!Array.isArray(list)) return null;
      const files = list.filter(x => x.type === 'file');
      const man = files.find(f => MAN.test(f.name));
      const nf = files.find(f => NAMEF.test(f.name)) || files.find(f => /^name$/i.test(f.name));
      const icf = files.find(f => /^icon\.(png|jpe?g|webp|svg|gif)$/i.test(f.name)) || files.find(f => IMG.test(f.name));
      const entry = files.find(f => /^index\.html?$/i.test(f.name)) || files.find(f => /\.html?$/i.test(f.name));
      if (!entry) return { path: dir.path, name: dir.name, broken: 'в папке нет html-файла' };
      let meta = {}; if (man) { try { meta = JSON.parse(await tget(man.download_url)) || {}; } catch (e) {} }
      let name = String(meta.name || '').trim(); if (!name && nf) { try { name = (await tget(nf.download_url)).split('\n')[0].trim(); } catch (e) {} } if (!name) name = dir.name;
      const use = (meta.icon && files.find(f => f.name === meta.icon)) || icf;
      const iconData = use && use.download_url ? await durl(use.download_url) : null;
      const ef = (meta.entry && files.find(f => f.name === meta.entry)) || entry;
      return { path: dir.path, name: name.slice(0, 40), desc: String(meta.description || meta.desc || '').slice(0, 400), version: String(meta.version || '').slice(0, 16), iconData, entry: ef.name, entryUrl: ef.download_url || '', size: ef.size || 0 };
    }
    async function scan(force) {
      if (S.loading) return;
      const c = sys.cfg && sys.cfg.worldCache;
      if (!force && c && c.items && c.items.length) { S.items = c.items; S.at = c.at; S.branch = c.branch || ''; S.err = ''; S.via = 'из памяти'; paint(); return; }
      S.loading = true; S.err = ''; paint();
      try {
        const info = await jget(API); const branch = info.default_branch || 'main';
        const list = await jget(`${API}/contents?ref=${encodeURIComponent(branch)}`);
        const dirs = (Array.isArray(list) ? list : []).filter(x => x.type === 'dir' && !/^(\.|node_modules|assets|docs)/i.test(x.name));
        if (!dirs.length) throw new Error('в репозитории нет папок с программами');
        const out = [];
        for (const d of dirs) { try { const it = await folder(d, branch); if (it) out.push(it); } catch (e) { out.push({ path: d.path, name: d.name, broken: String(e.message || e).slice(0, 110) }); } S.items = out.slice(); paint(); }
        S.items = out; S.at = Date.now(); S.branch = branch;
        await sys.set('worldCache', { at: S.at, branch, items: out });
      } catch (e) { S.err = String(e.message || e); if (c && c.items && c.items.length) { S.items = c.items; S.at = c.at; S.branch = c.branch || ''; S.via = 'из памяти'; } }
      finally { S.loading = false; paint(); }
    }
    async function loadVers() {
      try { const all = await db.all('settings'); all.forEach(r => { const k = String(r && r.key || ''); if (k.startsWith(VER_PREFIX)) S.ver[k.slice(VER_PREFIX.length)] = String(r.value); }); } catch (e) {}
    }
    const inst = it => it ? sys.userApps.find(a => a.id === idOf(it.path)) : null;
    const ready = () => S.items.filter(i => !i.broken);
    const catalogView = () => S.items.slice();
    const mineView = () => sys.userApps.slice();

    /* ---------- каркас ---------- */
    root.innerHTML = `<div class="wd">
      <div class="wd-head"><span class="wd-title" data-title>Каталог</span></div>
      <div class="wd-body scroll" data-body>
        <div class="wd-lead" data-lead>
          <div class="wd-strip" data-strip aria-hidden="true"><div class="wd-track" data-track></div></div>
          <div class="wd-banners" data-banners></div>
        </div>
        <div data-list></div>
      </div>
      <div class="fm-bar" data-bar role="tablist" aria-label="разделы Shnuk World">
        <button class="fb-btn" data-act="catalog" role="tab" aria-label="каталог">${gi('apps')}</button>
        <button class="fb-btn" data-act="mine" role="tab" aria-label="мои программы">${cubeHTML('cube-bar')}</button>
        <button class="fb-btn" data-act="search" aria-label="поиск">${gi('search')}</button>
      </div>
    </div>`;
    const wdEl = root.querySelector('.wd');
    const titleEl = root.querySelector('[data-title]');
    const body = root.querySelector('[data-body]');
    const lead = root.querySelector('[data-lead]');
    const bar = root.querySelector('[data-bar]');
    const banners = root.querySelector('[data-banners]');
    const stripEl = root.querySelector('[data-strip]');
    const trackEl = root.querySelector('[data-track]');
    const btns = [...bar.querySelectorAll('.fb-btn')];
    root.addEventListener('error', e => {
      const t = e.target;
      if (t && t.tagName === 'IMG' && t.closest('.wd-strip') && t.dataset.fb) { t.onerror = null; const fb = t.dataset.fb; delete t.dataset.fb; t.src = fb; }
    }, true);

    /* ---------- лента: чётное число одинаковых периодов, шов без разрыва ---------- */
    function buildStrip() {
      if (!stripEl || !trackEl) return;
      trackEl.innerHTML = stripSet();
      const one = trackEl.firstElementChild;
      const period = one ? one.offsetWidth : 460;
      const need = Math.max(4, Math.ceil((stripEl.clientWidth * 2) / (period || 460)));
      const copies = need % 2 ? need + 1 : need;
      let html = '';
      for (let i = 0; i < copies; i++) html += stripSet();
      trackEl.innerHTML = html;
      trackEl.style.animationDuration = (copies * 4.6).toFixed(1) + 's';
    }
    let stripT = 0;
    const onResize = () => { clearTimeout(stripT); stripT = setTimeout(buildStrip, 220); };
    window.addEventListener('resize', onResize);

    function paintHint() { const h = wdEl.querySelector('[data-localhint]'); if (h) h.hidden = CLOUD.state === 'live'; }

    /* ---------- нижний бар ---------- */
    let pid = null, armed = null, playedBtn = null;
    const btnAt = x => btns.find(b => { const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right; }) || null;
    function setArmed(b) { const ch = b !== armed; armed = b; btns.forEach(x => x.classList.toggle('armed', x === b)); if (b && ch) { playHost(b); playedBtn = b; } }
    function fire(b) { if (!b) return; const k = b.dataset.act; if (k === 'search') { openSearch(); return; } setTab(k); }
    bar.addEventListener('pointerdown', e => { if (e.button !== undefined && e.button !== 0) return; pid = e.pointerId; playedBtn = null; try { bar.setPointerCapture(pid); } catch (x) {} bar.classList.add('drag'); setArmed(btnAt(e.clientX)); e.preventDefault(); });
    bar.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; const b = btnAt(e.clientX); if (b !== armed) { setArmed(b); if (b) ui.haptic(3); } e.preventDefault(); });
    function finish(e, apply) { if (pid === null || (e.pointerId !== undefined && e.pointerId !== pid)) return; const t = armed; try { bar.releasePointerCapture(pid); } catch (x) {} pid = null; armed = null; bar.classList.remove('drag'); btns.forEach(x => x.classList.remove('armed')); if (apply && t) { if (t !== playedBtn) playHost(t); fire(t); } playedBtn = null; }
    bar.addEventListener('pointerup', e => finish(e, true));
    bar.addEventListener('pointercancel', e => finish(e, false));
    bar.addEventListener('lostpointercapture', e => finish(e, false));
    btns.forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playHost(b); fire(b); } }));

    let lastY = 0;
    body.addEventListener('scroll', () => { const y = body.scrollTop, d = y - lastY; lastY = y; if (S.count < 15 || S.view !== 'list') { bar.classList.remove('hide'); return; } if (d > 6 && y > 40) bar.classList.add('hide'); else if (d < -6) bar.classList.remove('hide'); if (y <= 8) bar.classList.remove('hide'); }, { passive: true });
    function resetScroll() { body.scrollTop = 0; lastY = 0; bar.classList.remove('hide'); }
    function paintTabs() { btns.forEach(b => { const on = b.dataset.act === S.tab; b.classList.toggle('on', on); if (b.hasAttribute('role')) b.setAttribute('aria-selected', String(on)); }); }
    function navState() { ctx.nav(S.view !== 'list' || S.tab === 'mine' || S.filter !== 'all' ? 'back' : 'close'); }
    function setTab(t) { if (S.tab === t && S.view === 'list') return; S.tab = t; S.view = 'list'; S.cur = null; bar.hidden = false; wdEl.classList.remove('carding'); paintTabs(); paint(); resetScroll(); navState(); ui.haptic(5); }

    /* ---------- баннер ---------- */
    function bannerEl(it) {
      const b = document.createElement('button'); b.className = 'wd-banner'; b.type = 'button';
      if (!it) { b.classList.add('ph'); b.disabled = true; b.innerHTML = `<b class="wd-b-t">${S.loading ? 'Читаю репозиторий…' : 'Каталог пуст'}</b>`; return b; }
      b.setAttribute('aria-label', it.name); if (!it.iconData) b.classList.add('noimg');
      const bg = it.iconData ? ` style="background-image:url('${it.iconData}')"` : '';
      const st = statsOf(keyOf(idOf(it.path)));
      b.innerHTML = `<span class="wd-b-img"${bg}></span>${it.iconData ? `<span class="wd-b-blur"${bg}></span>` : `<span class="wd-b-ph">${si('apps')}</span>`}${st.n ? `<span class="wd-b-rate">${starOne}<b>${st.avg.toFixed(1)}</b></span>` : ''}<b class="wd-b-t">${esc(it.name)}</b>`;
      b.addEventListener('click', () => card(it)); return b;
    }
    function showBanner(it, animate) {
      if (!banners || !banners.isConnected) return;
      const old = banners.lastElementChild;
      if (!animate || !old) { banners.innerHTML = ''; banners.appendChild(bannerEl(it)); S.bCur = it; return; }
      const el = bannerEl(it); el.classList.add('in'); banners.appendChild(el);
      requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.remove('in'); old.classList.add('out'); }));
      setTimeout(() => { if (old.isConnected) old.remove(); }, 700); S.bCur = it;
    }
    function bannerTick() { if (S.view !== 'list' || S.tab !== 'catalog' || document.hidden) return; const pool = ready(); if (!pool.length) return; let n = pool[Math.floor(Math.random() * pool.length)]; if (pool.length > 1 && S.bCur && n.path === S.bCur.path) n = pool[(pool.indexOf(n) + 1) % pool.length]; showBanner(n, true); }
    ctx.interval(bannerTick, 5000);

    /* ---------- список ---------- */
    function starPill(key) {
      const st = statsOf(key);
      return `<button class="wd-star" data-starbtn="${esc(key)}" aria-pressed="${st.mine}" aria-label="звезда сообщества">${starOne}<b data-starcnt="${esc(key)}">${fmtNum(st.stars)}</b></button>`;
    }
    function rateChip(key) {
      const st = statsOf(key);
      return `<span class="wd-rate${st.n ? '' : ' empty'}" data-ratechip="${esc(key)}">${starOne}<b data-rateval="${esc(key)}">${st.n ? st.avg.toFixed(1) : '—'}</b></span>`;
    }
    function rowHTML(it, mine) {
      const key = keyOf(mine ? it.id : idOf(it.path));
      const icon = it.iconData ? `<img src="${it.iconData}" alt="">` : si(mine ? 'package' : 'file');
      const sub = mine ? (it.desc || 'Программа для ShnukOS') : (it.broken || it.desc || 'Программа для ShnukOS');
      const swipe = mine ? `<span class="fm-swipe-bg" aria-hidden="true"><span class="s-left">${swTrash()}<i class="lbl">удалить</i></span><span class="s-right"><i class="lbl">удалить</i>${swTrash()}</span></span>` : '';
      return `<div class="fm-row wd-row${it.broken ? ' broken' : ''}" data-id="${esc(mine ? it.id : it.path)}" style="--sw-open:0">${swipe}<span class="fm-row-in"><span class="wd-ic">${icon}</span><span class="wd-name"><b>${esc(it.name)}</b><span>${esc(sub)}</span></span><span class="wd-rowmeta">${rateChip(key)}${starPill(key)}</span></span></div>`;
    }
    function updateBadges() {
      root.querySelectorAll('[data-starcnt]').forEach(el => { el.textContent = fmtNum(statsOf(el.dataset.starcnt).stars); });
      root.querySelectorAll('[data-starbtn]').forEach(el => { el.setAttribute('aria-pressed', String(statsOf(el.dataset.starbtn).mine)); });
      root.querySelectorAll('[data-rateval]').forEach(el => { const st = statsOf(el.dataset.rateval); el.textContent = st.n ? st.avg.toFixed(1) : '—'; });
      root.querySelectorAll('[data-ratechip]').forEach(el => { el.classList.toggle('empty', !statsOf(el.dataset.ratechip).n); });
    }
    function paint() {
      if (S.view !== 'list') return;
      titleEl.textContent = S.tab === 'mine' ? 'Мои программы' : 'Каталог';
      lead.hidden = S.tab === 'mine';
      const pool = ready();
      if (S.tab !== 'mine' && (!S.bCur || (S.bCur.path && !pool.some(i => i.path === S.bCur.path)))) showBanner(pool.length ? pool[Math.floor(Math.random() * pool.length)] : null, false);
      const box = root.querySelector('[data-list]');
      box.innerHTML = S.err && S.tab !== 'mine' ? `<div class="note bad">${si('x')} ${esc(S.err)}${S.items.length ? ' Показан сохранённый список.' : ''}</div>` : '';
      const l = document.createElement('div'); l.className = 'fm-list'; box.appendChild(l);
      const list = S.tab === 'mine' ? mineView() : catalogView();
      S.count = list.length;
      if (!list.length) {
        const empty = document.createElement('div'); empty.className = 'empty';
        if (S.tab === 'mine') { empty.innerHTML = `${cubeHTML('cube-lg')}<b>Своих программ пока нет</b><span>Поставьте что-нибудь из каталога — оно появится здесь и на карточке главного экрана.</span><button class="btn" data-cat>открыть каталог</button>`; empty.querySelector('[data-cat]').addEventListener('click', () => setTab('catalog')); const c = empty.querySelector('[data-cube]'); if (c) setTimeout(() => cubeSpin(c), 220); }
        else if (S.loading) empty.innerHTML = `${si('clock')}<b>Читаю репозиторий</b><span>Собираю папки программ и их иконки.</span>`;
        else { empty.innerHTML = `${si('apps')}<b>Каталог пуст</b><span>Обновите каталог в меню справа от поиска.</span>`; }
        l.appendChild(empty); navState(); return;
      }
      l.innerHTML = list.map(it => rowHTML(it, S.tab === 'mine')).join('');
      l.querySelectorAll('.fm-row').forEach(row => {
        const id = row.dataset.id;
        const it = S.tab === 'mine' ? sys.userApps.find(a => a.id === id) : S.items.find(x => x.path === id);
        if (!it) return;
        const star = row.querySelector('[data-starbtn]');
        if (star) star.addEventListener('click', ev => { ev.stopPropagation(); if (row.dataset.sup) return; toggleStar(star.dataset.starbtn); });
        row.addEventListener('click', () => { if (row.dataset.sup) return; S.tab === 'mine' ? appCard(it.id) : card(it); });
        if (S.tab === 'mine') bindSwipe(row, it);
      });
      navState();
    }
    function bindSwipe(row, a) {
      const inner = row.querySelector('.fm-row-in'); if (!inner) return;
      const TH = 82; let sx = 0, sy = 0, dx = 0, pid2 = null, active = false, over = false, axis = '';
      const clearSup = () => { clearTimeout(row.__sup); row.__sup = setTimeout(() => { delete row.dataset.sup; }, 380); };
      const setOpen = v => row.style.setProperty('--sw-open', v.toFixed(3));
      const settle = () => { row.classList.remove('swiping', 'armed', 'left', 'right'); inner.style.transform = ''; setOpen(0); };
      row.addEventListener('pointerdown', ev => { if (ev.button !== undefined && ev.button !== 0) return; if (ev.target.closest('[data-starbtn]')) return; if (pid2 !== null) return; clearTimeout(row.__sup); delete row.dataset.sup; pid2 = ev.pointerId; sx = ev.clientX; sy = ev.clientY; dx = 0; active = false; over = false; axis = ''; });
      row.addEventListener('pointermove', ev => { if (ev.pointerId !== pid2 || axis === 'y') return; const mx = ev.clientX - sx, my = ev.clientY - sy; if (!active) { if (Math.abs(my) > 9 && Math.abs(my) >= Math.abs(mx)) { axis = 'y'; pid2 = null; return; } if (Math.abs(mx) < 9 || Math.abs(mx) <= Math.abs(my)) return; axis = 'x'; active = true; try { row.setPointerCapture(ev.pointerId); } catch (x) {} row.classList.add('swiping'); row.dataset.sup = '1'; ui.haptic(4); } if (ev.cancelable) ev.preventDefault(); dx = mx; const a2 = Math.abs(dx), k = Math.min(1, a2 / TH), tx = Math.sign(dx) * (a2 > TH ? TH + (a2 - TH) * .34 : a2); inner.style.transform = `translateX(${tx.toFixed(1)}px)`; setOpen(k); row.classList.toggle('right', dx > 0); row.classList.toggle('left', dx < 0); const no = a2 > TH; if (no !== over) { over = no; row.classList.toggle('armed', over); ui.haptic(over ? 12 : 3); } });
      const end = ev => { if (pid2 === null || (ev.pointerId !== undefined && ev.pointerId !== pid2)) return; try { row.releasePointerCapture(pid2); } catch (x) {} pid2 = null; const wa = active, d = dx; active = false; axis = ''; settle(); if (wa) { row.dataset.sup = '1'; clearSup(); if (Math.abs(d) > TH) { over = false; ui.confirm('Удалить программу', `«${a.name}» исчезнет из системы и из списка.`, 'удалить', async () => { await sys.remove(a.id); paint(); }, '#e10600'); } } else delete row.dataset.sup; dx = 0; over = false; };
      row.addEventListener('pointerup', end); row.addEventListener('pointercancel', end); row.addEventListener('lostpointercapture', end);
    }

    /* ---------- карточка ---------- */
    let CARD = null;
    function summaryHTML(key) {
      const st = statsOf(key);
      return `<div class="wd-sum">
        <div class="wd-avg"><b>${st.n ? st.avg.toFixed(1) : '—'}</b><span class="wd-avgmeta">${starsRow(st.avg, 96)}<span>${st.n ? `${st.n} ${ratePlural(st.n)}` : 'оценок пока нет'}</span></span></div>
        <button class="wd-starbig" data-wanim data-starbtn="${esc(key)}" aria-pressed="${st.mine}">${starOne}<b data-starcnt="${esc(key)}">${fmtNum(st.stars)}</b><span>${st.mine ? 'ваша звезда стоит' : 'поставить звезду'}</span></button>
      </div>`;
    }
    function reviewHTML(r, own) {
      const initial = esc((r.name || '?').trim().charAt(0).toUpperCase() || '?');
      const meta = `${own ? 'ваш отзыв · ' : ''}${r.code ? '#' + esc(r.code) + ' · ' : ''}${r.at ? ago(r.at) : 'только что'}`;
      return `<article class="wd-rev${own ? ' own' : ''}">
        <header><span class="wd-ava">${initial}</span><span class="wd-who"><b>${esc(r.name)}</b><span>${meta}</span></span>${starsRow(r.rating, 74)}</header>
        <p>${esc(r.text)}</p>
        ${own ? `<div class="wd-revacts"><button class="wd-mini" data-edit>изменить</button><button class="wd-mini danger" data-drop>удалить</button></div>` : ''}
      </article>`;
    }
    function reviewsHTML(key, showAll) {
      const st = statsOf(key);
      if (!st.n) return `<div class="wd-norev">${si('edit')}<b>Отзывов пока нет</b><span>Поставьте оценку и напишите пару строк — отзыв увидят все, у кого открыт World.</span></div>`;
      const list = showAll ? st.revs : st.revs.slice(0, 6);
      return `<div class="wd-revlist">${list.map(r => reviewHTML(r, r.id === ME.id)).join('')}</div>${st.revs.length > 6 ? `<button class="wd-more" data-more>${showAll ? 'свернуть' : `показать все ${st.revs.length} ${revPlural(st.revs.length)}`}</button>` : ''}`;
    }
    function refreshSocial() {
      paintHint();
      if (!CARD || !CARD.el || !CARD.el.isConnected) return;
      const key = CARD.key;
      const sum = CARD.el.querySelector('[data-social]');
      if (sum) { sum.innerHTML = summaryHTML(key); sum.querySelector('[data-starbtn]')?.addEventListener('click', () => toggleStar(key)); }
      const box = CARD.el.querySelector('[data-revlist]');
      if (box) {
        box.innerHTML = reviewsHTML(key, CARD.showAll);
        box.querySelector('[data-more]')?.addEventListener('click', () => { CARD.showAll = !CARD.showAll; refreshSocial(); });
        box.querySelector('[data-edit]')?.addEventListener('click', () => { const own = statsOf(key).own; if (!own) return; CARD.rating = own.rating; CARD.name.value = own.name; CARD.text.value = own.text; CARD.paintPicker(); CARD.countLeft(); CARD.syncSend(); CARD.text.focus(); });
        box.querySelector('[data-drop]')?.addEventListener('click', () => ui.confirm('Удалить отзыв', 'Ваш отзыв и оценка исчезнут из карточки программы. Код останется вашим, отзыв можно написать заново.', 'удалить', async () => { await dropReview(key); CARD.rating = 0; CARD.text.value = ''; CARD.paintPicker(); CARD.countLeft(); CARD.syncSend(); }, '#e10600'));
      }
      updateBadges();
    }
    function cardShell({ title, iconData, desc, foot, note, key, repo }) {
      leaveCard(true);
      S.view = 'card'; bar.hidden = true; wdEl.classList.add('carding'); ctx.nav('back');
      const bg = iconData ? ` style="background-image:url('${iconData}')"` : '';
      const el = document.createElement('div'); el.className = 'wdc';
      el.innerHTML = `<div class="wdc-banner${iconData ? '' : ' noimg'}"><span class="wd-b-img"${bg}></span>${iconData ? `<span class="wd-b-blur"${bg}></span>` : `<span class="wd-b-ph">${si('apps')}</span>`}<b class="wd-b-t">${esc(title)}</b></div>
        <div class="wdc-body scroll">
          <div class="wdc-social" data-social></div>
          ${note || ''}
          <p class="wdc-desc">${esc(desc || 'Описание не указано автором программы.')}</p>
          <div class="wd-reviews">
            <div class="wd-sechead"><b>Отзывы</b><span class="wd-repo">${si('package')}${esc(repo)}</span></div>
            <div class="wd-compose">
              <div class="wd-composehead"><b data-composetitle>Ваш отзыв</b><span class="wd-left" data-left>${MAX}</span></div>
              <div class="wd-pick" data-pick role="radiogroup" aria-label="оценка от 1 до 5">${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="false" aria-label="${n} из 5" data-v="${n}">${starOne}</button>`).join('')}<span class="wd-picklabel" data-picklabel>оцените программу</span></div>
              <input class="input wd-input" data-name maxlength="24" placeholder="Как вас подписать" value="${esc(ME.name)}" aria-label="имя автора отзыва">
              <textarea class="wd-text" data-text maxlength="${MAX}" placeholder="Что понравилось, чего не хватает — до ${MAX} символов" aria-label="текст отзыва"></textarea>
              <div class="wd-composefoot"><button class="btn" data-send disabled>отправить отзыв</button></div>
              <div class="wd-codenote">${si('info')} Одна оценка и один отзыв на устройство · ваш код #${esc(ME.id)}</div>
              <div class="note wd-localhint" data-localhint hidden>${si('info')} Отзыв и звезда сохранятся на устройстве и уйдут в облако, как только появится связь с Firebase.</div>
            </div>
            <div data-revlist></div>
          </div>
        </div>
        <div class="wdc-foot">${foot}</div>`;
      wdEl.appendChild(el);
      CARD = { key, el, rating: 0, showAll: false, name: el.querySelector('[data-name]'), text: el.querySelector('[data-text]'), send: el.querySelector('[data-send]'), pick: el.querySelector('[data-pick]'), label: el.querySelector('[data-picklabel]'), left: el.querySelector('[data-left]'), title: el.querySelector('[data-composetitle]') };
      const own = statsOf(key).own;
      if (own) { CARD.rating = own.rating; CARD.text.value = own.text; CARD.name.value = own.name; }
      function paintPicker() {
        const v = CARD.rating;
        [...CARD.pick.querySelectorAll('button')].forEach(b => { const n = +b.dataset.v; b.classList.toggle('on', n <= v); b.setAttribute('aria-checked', String(n === v)); });
        CARD.label.textContent = v ? `${v} из 5` : 'оцените программу';
        CARD.title.textContent = statsOf(key).own ? 'Изменить отзыв' : 'Ваш отзыв';
        CARD.send.textContent = statsOf(key).own ? 'изменить отзыв' : 'отправить отзыв';
      }
      function countLeft() {
        const left = MAX - CARD.text.value.length;
        CARD.left.textContent = String(left);
        CARD.left.classList.toggle('warn', left <= 60);
        CARD.left.classList.toggle('out', left <= 0);
      }
      function syncSend() { CARD.send.disabled = !(CARD.rating >= 1 && CARD.text.value.trim().length); }
      CARD.paintPicker = paintPicker; CARD.countLeft = countLeft; CARD.syncSend = syncSend;
      CARD.pick.querySelectorAll('button').forEach(b => {
        b.addEventListener('click', () => { CARD.rating = +b.dataset.v; paintPicker(); syncSend(); ui.haptic(5); });
        b.addEventListener('pointerenter', () => { if (matchMedia('(hover:hover)').matches) [...CARD.pick.querySelectorAll('button')].forEach(x => x.classList.toggle('hi', +x.dataset.v <= +b.dataset.v)); });
      });
      CARD.pick.addEventListener('pointerleave', () => CARD.pick.querySelectorAll('button').forEach(x => x.classList.remove('hi')));
      CARD.text.addEventListener('input', () => { countLeft(); syncSend(); });
      CARD.send.addEventListener('click', async () => { if (CARD.send.disabled) return; CARD.send.disabled = true; await sendReview(key, { text: CARD.text.value, rating: CARD.rating, name: CARD.name.value }); paintPicker(); syncSend(); });
      paintPicker(); countLeft(); syncSend();
      refreshSocial(); openSeq(el, 90);
      return el;
    }
    function leaveCard(quiet) {
      const c = wdEl.querySelector('.wdc'); if (c) c.remove();
      CARD = null;
      if (quiet) return;
      S.view = 'list'; S.cur = null; bar.hidden = false; wdEl.classList.remove('carding'); paint(); resetScroll(); navState();
    }
    function card(it) {
      S.cur = it.path;
      const a = inst(it);
      const key = keyOf(idOf(it.path));
      const recVer = a ? S.ver[a.id] : undefined;
      const upd = !!a && recVer !== undefined && recVer !== String(it.version || '');
      const note = it.broken ? `<div class="note bad">${si('x')} ${esc(it.broken)}</div>` : '';
      const foot = it.broken ? `<button class="btn ghost" data-back>назад</button>`
        : a
          ? (upd ? `<button class="btn go" data-inst data-wanim>${gi('refresh')}обновить</button>` : `<button class="btn go" data-run><span class="pp-play"></span>открыть</button>`) + `<button class="btn ghost" data-rm>${si('trash')}удалить</button>`
          : `<button class="btn go" data-inst data-wanim>${gi('install')}установить</button>`;
      const el = cardShell({ title: it.name, iconData: it.iconData, desc: it.desc, foot, note, key, repo: `${OWNER}/${REPO}` });
      el.querySelector('[data-back]')?.addEventListener('click', () => leaveCard());
      el.querySelector('[data-run]')?.addEventListener('click', () => sys.open(a.id));
      el.querySelector('[data-inst]')?.addEventListener('click', () => install(it.path));
      el.querySelector('[data-rm]')?.addEventListener('click', () => { const app = inst(it); if (!app) return; ui.confirm('Удалить программу', `«${app.name}» исчезнет из системы и из списка.`, 'удалить', async () => { await sys.remove(app.id); card(it); }, '#e10600'); });
    }
    function appCard(id) {
      const a = sys.userApps.find(x => x.id === id); if (!a) { leaveCard(); return; }
      S.cur = id;
      const el = cardShell({ title: a.name, iconData: a.iconData, desc: a.desc, key: keyOf(a.id), repo: a.source === 'world' ? `${OWNER}/${REPO}` : 'установлено вручную', foot: `<button class="btn go" data-run><span class="pp-play"></span>открыть</button><button class="btn ghost" data-rm>${si('trash')}удалить</button>` });
      el.querySelector('[data-run]').addEventListener('click', () => sys.open(a.id));
      el.querySelector('[data-rm]').addEventListener('click', () => ui.confirm('Удалить программу', `«${a.name}» исчезнет из системы и из списка.`, 'удалить', async () => { await sys.remove(a.id); leaveCard(); }, '#e10600'));
    }
    async function install(path) {
      const it = S.items.find(i => i.path === path); if (!it || it.broken || S.busy) return;
      if (!it.entryUrl) { ui.sheet({ title: 'Не установилось', accent: '#e10600', body: `<div class="fm-notehead">${si('x')}<p class="sh-text">В записи каталога нет адреса файла. Обновите каталог в меню.</p></div>`, actions: [{ label: 'понятно' }] }); return; }
      S.busy = path; const btn = wdEl.querySelector('[data-inst]'); if (btn) { btn.textContent = 'ставлю…'; btn.disabled = true; }
      try {
        const code = await tget(it.entryUrl, 25000); if (!code.trim()) throw new Error('html-файл пуст');
        const r = await sys.install({ id: idOf(it.path), name: it.name, kind: 'html', code, iconData: it.iconData, desc: it.desc || `${OWNER}/${REPO} · ${it.path}`, source: 'world', origin: rawBase(it.path) });
        await db.put('settings', { key: VER_PREFIX + r.app.id, value: String(it.version || '') });
        S.ver[r.app.id] = String(it.version || '');
        S.busy = ''; card(it);
        ui.sheet({ title: r.updated ? 'Программа обновлена' : 'Программа установлена', accent: '#0a8f3c', body: `<div class="fm-notehead">${si('check')}<p class="sh-text">«${esc(r.app.name)}» · версия ${esc(String(it.version || r.app.version))}. Запуск — из «Мои программы».</p></div>`, actions: [{ label: 'готово' }, { label: 'открыть', kind: 'ghost', fn: c => { c(); sys.open(r.app.id); } }] });
      } catch (e) { S.busy = ''; card(it); ui.sheet({ title: 'Не установилось', accent: '#e10600', body: `<div class="fm-notehead">${si('x')}<p class="sh-text">${esc(String(e.message || e))}</p></div>`, actions: [{ label: 'понятно' }, { label: 'повторить', kind: 'ghost', fn: c => { c(); install(path); } }] }); }
    }

    /* ---------- меню ---------- */
    function openMenu() {
      const el = document.createElement('div');
      const row = (a, ic, label, sub) => `<button class="row" data-a="${a}"><span class="row-ic">${si(ic)}</span><span class="row-main"><span class="row-label">${esc(label)}</span><span class="row-sub">${esc(sub)}</span></span></button>`;
      el.innerHTML = `<div class="sec">Показать</div>
        <div class="chips">${[['all', 'все'], ['new', 'не установлены'], ['installed', 'установленные'], ['ready', 'готовы']].map(([k, n]) => `<button class="chip${S.filter === k ? ' on' : ''}" data-f="${k}">${n}</button>`).join('')}</div>
        <div class="sec">Устройство и каталог</div>
        <div class="group">
          <div class="row"><span class="row-ic">${si('info')}</span><span class="row-main"><span class="row-label">Код устройства</span><span class="row-sub">#${esc(ME.id)} · одна звезда, одна оценка и один отзыв на код</span></span></div>
          ${row('refresh', 'refresh', 'Обновить каталог', S.at ? 'обновлено ' + ago(S.at) + (S.branch ? ' · ' + esc(S.branch) : '') + (S.via ? ' · ' + esc(S.via) : '') : 'ещё не сканировался')}
          ${row('info', 'info', 'О каталоге', 'что должно лежать в папке программы')}
          ${row('cache', 'trash', 'Очистить кэш каталога', 'список скачается заново')}
        </div>
        <div class="note">${si('package')} Иконки: Generative Icons и Pixel Art Icons (MIT). Отзывы и звёзды: Firebase Realtime Database.</div>`;
      const s = ui.sheet({ title: 'Shnuk World', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
      el.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { S.filter = b.dataset.f; el.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x.dataset.f === S.filter)); if (S.view !== 'list') leaveCard(); else paint(); }));
      el.querySelector('[data-a="refresh"]').addEventListener('click', () => { s.close(); scan(true); });
      el.querySelector('[data-a="info"]').addEventListener('click', () => { s.close(); info(); });
      el.querySelector('[data-a="cache"]').addEventListener('click', async () => { s.close(); await sys.set('worldCache', null); S.items = []; S.at = 0; S.bCur = null; paint(); });
    }
    function info() {
      const el = document.createElement('div');
      el.innerHTML = `<div class="group">
        <div class="row"><span class="row-ic">${si('file')}</span><span class="row-main"><span class="row-label">index.html — обязательно</span><span class="row-sub">сама программа, любой .html</span></span></div>
        <div class="row"><span class="row-ic">${si('photo')}</span><span class="row-main"><span class="row-label">icon.png — обязательно</span><span class="row-sub">иконка в списке и баннер на всю ширину</span></span></div>
        <div class="row"><span class="row-ic">${si('edit')}</span><span class="row-main"><span class="row-label">name.txt — обязательно</span><span class="row-sub">название в первой строке</span></span></div>
        <div class="row"><span class="row-ic">${si('install')}</span><span class="row-main"><span class="row-label">app.json — необязательно</span><span class="row-sub">name, icon, entry, description, version</span></span></div>
        <div class="row"><span class="row-ic">${si('archive')}</span><span class="row-main"><span class="row-label">Соседние файлы — необязательно</span><span class="row-sub">style.css, app.js и другие вызываются относительными путями</span></span></div>
      </div>
      <div class="note">Кнопка «обновить» в карточке появляется только тогда, когда версия в app.json на GitHub отличается от установленной.</div>`;
      ui.sheet({ title: 'О каталоге', accent: '#e10600', body: el, actions: [{ label: 'понятно' }] });
    }

    /* ---------- поиск ---------- */
    function openSearch() {
      const el = document.createElement('div');
      el.innerHTML = `<span class="search">${si('search')}<input data-sq type="text" placeholder="имя программы" aria-label="поиск"></span><div class="fm-sresults scroll" data-sr></div>`;
      const s = ui.sheet({ title: 'Поиск', accent: '#e10600', body: el });
      const inp = el.querySelector('[data-sq]'), box = el.querySelector('[data-sr]'); let t = 0;
      const paintS = () => {
        const q = inp.value.trim().toLowerCase();
        const mine = S.tab === 'mine';
        const pool = mine ? sys.userApps.slice() : S.items.slice();
        const list = (q ? pool.filter(i => (i.name || '').toLowerCase().includes(q) || (i.desc || '').toLowerCase().includes(q)) : pool).slice(0, 60);
        if (!list.length) { if (!box.querySelector('.q-empty')) { box.innerHTML = `<div class="empty q-empty">${QUESTION}<b>Ничего не найдено</b><span>Попробуйте другое имя программы.</span></div>`; qFall(box.querySelector('.qmark')); } return; }
        box.innerHTML = `<div class="fm-list">${list.map(it => rowHTML(it, mine)).join('')}</div>`;
        box.querySelectorAll('.fm-row').forEach(row => {
          const id = row.dataset.id;
          const it = mine ? sys.userApps.find(a => a.id === id) : S.items.find(x => x.path === id);
          const star = row.querySelector('[data-starbtn]');
          if (star) star.addEventListener('click', ev => { ev.stopPropagation(); toggleStar(star.dataset.starbtn); });
          row.addEventListener('click', () => { s.close(); mine ? appCard(it.id) : card(it); });
        });
      };
      inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(paintS, 130); });
      paintS(); setTimeout(() => inp.focus(), 280); ctx.cleanup(() => clearTimeout(t));
    }

    ctx.on('apps', () => { if (S.view === 'list') paint(); });
    ctx.cleanup(() => {
      giCalm(); disconnect(); clearTimeout(CLOUD.saveT); clearTimeout(stripT);
      window.removeEventListener('resize', onResize);
      cubes.forEach(c => { cancelAnimationFrame(c.__cr); c.__cr = 0; }); cubes.clear();
      try { db.put('settings', { key: SOC_KEY, value: { apps: SOC.apps, pending: SOC.pending } }); } catch (e) {}
    });

    paintTabs(); paint(); paintHint();
    requestAnimationFrame(buildStrip);
    (async () => {
      if (!window.ShnukFirebase) {
        await new Promise(res => { const s = document.createElement('script'); s.src = 'firebase.js'; s.onload = res; s.onerror = res; document.head.appendChild(s); });
      }
      await loadSocial();
      await loadVers();
      paint(); paintHint(); updateBadges(); connect();
    })();
    scan(false);
    openSeq(bar, 90);

    return {
      mode: 'close',
      setTab(t) { setTab(t === 'mine' ? 'mine' : 'catalog'); },
      back() { if (S.view === 'card') { leaveCard(); return true; } if (S.filter !== 'all') { S.filter = 'all'; paint(); return true; } if (S.tab === 'mine') { setTab('catalog'); return true; } return false; }
    };
  },
  onBack(i) { return i.back(); },
  onParams(i, p) { if (p && p.tab === 'mine' && i.setTab) i.setTab('mine'); }
});