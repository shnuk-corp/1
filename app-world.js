Shnuk.register({
  id: 'world', name: 'Shnuk World',
  mount(root, ctx) {
    const { ui, sys } = ctx;
    const { icon, appIcon, esc, bytes, ago, plural } = ui;
    const OWNER = 'shnuk-corp', REPO = 'world';
    const API = `https://api.github.com/repos/${OWNER}/${REPO}`;
    const FILE_MODE = location.protocol === 'file:';
    const PROXIES = [
      u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u),
      u => 'https://corsproxy.io/?url=' + encodeURIComponent(u)
    ];
    const S = { items: [], q: '', tab: 'all', loading: false, err: '', at: 0, branch: '', busy: '', cache: false, via: '' };
    const IMG = /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i;
    const NAMEF = /^(name|title|app-name|program|имя|название)\.(txt|text|md)$/i;
    const MAN = /^(app|manifest|program|shnuk)\.json$/i;
    const idOf = p => 'w-' + sys.slug(p);
    const rawBase = p => `https://raw.githubusercontent.com/${OWNER}/${REPO}/${encodeURIComponent(S.branch || 'main')}/${String(p).split('/').map(encodeURIComponent).join('/')}/`;

    /* ---------- сеть ---------- */
    const short = m => String(m || '').slice(0, 90);
    function netErr(e) {
      const m = String(e && e.message || e);
      if (FILE_MODE) return new Error('из file:// страница не может выйти в сеть (' + short(m) + '). Прокси тоже не ответили. Откройте систему по http(s) — например, «python3 -m http.server» в папке системы — или ставьте программы пакетом .shnuk через «Файлы».');
      return new Error('сеть недоступна: ' + short(m));
    }
    async function grab(url, kind, ms) {
      if (!url) throw new Error('нет адреса файла — обновите каталог');
      const head = kind === 'json' ? { Accept: 'application/vnd.github+json' } : undefined;
      const read = r => kind === 'json' ? r.json() : kind === 'blob' ? r.blob() : r.text();
      const ac = new AbortController();
      const t = setTimeout(() => ac.abort(), ms || 20000);
      try {
        const r = await fetch(url, { signal: ac.signal, cache: 'no-store', headers: head });
        clearTimeout(t);
        if (r.status === 404) throw Object.assign(new Error('404'), { code: 404 });
        if (r.status === 403 || r.status === 429) throw Object.assign(new Error('429'), { code: 429 });
        if (!r.ok) throw Object.assign(new Error('http ' + r.status), { code: r.status });
        S.via = 'напрямую';
        return await read(r);
      } catch (e) {
        clearTimeout(t);
        if (e && e.code === 404) throw new Error('файл не найден (404)');
        if (e && e.code === 429) throw new Error('GitHub ограничил запросы (429). Подождите минуту или обновите каталог позже.');
        if (!FILE_MODE) throw netErr(e);
        for (const p of PROXIES) {
          const ac2 = new AbortController();
          const t2 = setTimeout(() => ac2.abort(), ms || 25000);
          try {
            const r2 = await fetch(p(url), { signal: ac2.signal, cache: 'no-store' });
            clearTimeout(t2);
            if (!r2.ok) continue;
            S.via = 'через прокси';
            return await read(r2);
          } catch (e2) { clearTimeout(t2); }
        }
        throw netErr(e);
      }
    }
    const jget = (u, ms) => grab(u, 'json', ms || 15000);
    const tget = (u, ms) => grab(u, 'text', ms || 20000);
    async function durl(u, ms) {
      try {
        const b = await grab(u, 'blob', ms || 20000);
        if (!b || b.size > 900000) return null;
        return await ui.b64(b).then(x => `data:${b.type || 'image/png'};base64,${x}`);
      } catch (e) { return null; }
    }

    /* ---------- скан репозитория ---------- */
    async function folder(dir, branch) {
      const list = await jget(`${API}/contents/${encodeURIComponent(dir.path)}?ref=${encodeURIComponent(branch)}`);
      if (!Array.isArray(list)) return null;
      const files = list.filter(x => x.type === 'file');
      const man = files.find(f => MAN.test(f.name));
      const nf = files.find(f => NAMEF.test(f.name)) || files.find(f => /^name$/i.test(f.name));
      const icf = files.find(f => /^icon\.(png|jpe?g|webp|svg|gif)$/i.test(f.name)) || files.find(f => IMG.test(f.name));
      const entry = files.find(f => /^index\.html?$/i.test(f.name)) || files.find(f => /\.html?$/i.test(f.name));
      const names = files.map(f => f.name).slice(0, 40);
      if (!entry) return { path: dir.path, name: dir.name, names, broken: 'в папке нет html-файла' };
      let meta = {};
      if (man) { try { meta = JSON.parse(await tget(man.download_url)) || {}; } catch (e) {} }
      let name = String(meta.name || '').trim(), from = man && meta.name ? man.name : '';
      if (!name && nf) { try { name = (await tget(nf.download_url)).split('\n')[0].trim(); from = nf.name; } catch (e) {} }
      if (!name) { name = dir.name; from = 'имя папки'; }
      const use = (meta.icon && files.find(f => f.name === meta.icon)) || icf;
      const iconData = use?.download_url ? await durl(use.download_url) : null;
      const ef = (meta.entry && files.find(f => f.name === meta.entry)) || entry;
      return { path: dir.path, name: name.slice(0, 40), desc: String(meta.description || meta.desc || '').slice(0, 180), version: String(meta.version || '').slice(0, 16), iconData, iconName: use?.name || '', nameFrom: from, manName: man?.name || '', entry: ef.name, entryUrl: ef.download_url || '', size: ef.size || 0, names };
    }
    async function scan(force) {
      if (S.loading) return;
      const c = sys.cfg.worldCache;
      if (!force && c?.items?.length) { S.items = c.items; S.at = c.at; S.branch = c.branch || ''; S.cache = true; S.err = ''; S.via = 'из памяти'; paint(); return; }
      S.loading = true; S.err = ''; S.cache = false; paint();
      try {
        const info = await jget(API);
        const branch = info.default_branch || 'main';
        const list = await jget(`${API}/contents?ref=${encodeURIComponent(branch)}`);
        const dirs = (Array.isArray(list) ? list : []).filter(x => x.type === 'dir' && !/^(\.|node_modules|assets|docs)/i.test(x.name));
        if (!dirs.length) throw new Error('в репозитории нет папок с программами');
        const out = [];
        for (const d of dirs) {
          try { const it = await folder(d, branch); if (it) out.push(it); }
          catch (e) { out.push({ path: d.path, name: d.name, broken: String(e.message || e).slice(0, 110) }); }
          S.items = out.slice(); paint();
        }
        S.items = out; S.at = Date.now(); S.branch = branch;
        await sys.set('worldCache', { at: S.at, branch, items: out });
      } catch (e) {
        S.err = String(e.message || e);
        if (c?.items?.length) { S.items = c.items; S.at = c.at; S.branch = c.branch || ''; S.cache = true; S.via = 'из памяти'; }
      } finally { S.loading = false; paint(); }
    }
    const inst = it => it ? sys.userApps.find(a => a.id === idOf(it.path)) : null;
    const view = () => {
      let l = S.items.slice();
      if (S.tab === 'ready') l = l.filter(i => !i.broken);
      else if (S.tab === 'new') l = l.filter(i => !i.broken && !inst(i));
      else if (S.tab === 'installed') l = l.filter(i => inst(i));
      const q = S.q.trim().toLowerCase();
      if (q) l = l.filter(i => (i.name || '').toLowerCase().includes(q) || (i.path || '').toLowerCase().includes(q) || (i.desc || '').toLowerCase().includes(q));
      return l;
    };

    let findBar;
    function shell() {
      ctx.nav('close');
      root.innerHTML = `<div class="ap">
        <div class="ap-body scroll" data-body></div>
        <div class="ap-find" data-find>
          <span class="find-field">${icon('search')}<input class="find-input" data-q type="text" placeholder="поиск по каталогу" aria-label="поиск по каталогу"></span>
          <button class="find-menu" data-menu aria-label="вкладки и сведения">${icon('apps')}</button>
        </div></div>`;
      findBar = root.querySelector('[data-find]');
      root.querySelector('[data-q]').addEventListener('input', e => { S.q = e.target.value; rows(); });
      root.querySelector('[data-menu]').addEventListener('click', tabsSheet);
      paint();
    }
    function tabsSheet() {
      const el = document.createElement('div');
      el.innerHTML = `<div class="sec">Показать</div>
        <div class="chips">${[['all', 'каталог'], ['new', 'не установлены'], ['installed', 'из каталога'], ['ready', 'готовы'], ['mine', 'мои программы']].map(([k, n]) => `<button class="chip${S.tab === k ? ' on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>
        <div class="sec">Каталог</div>
        <div class="group">
          <button class="row" data-a="refresh"><span class="row-ic">${icon('reset')}</span><span class="row-main"><span class="row-label">Обновить каталог</span><span class="row-sub">${S.at ? 'обновлено ' + ago(S.at) + (S.branch ? ' · ' + esc(S.branch) : '') : 'ещё не сканировался'}</span></span><span class="row-val">${icon('chevR')}</span></button>
          <button class="row" data-a="info"><span class="row-ic">${icon('info')}</span><span class="row-main"><span class="row-label">О каталоге</span><span class="row-sub">Что должно лежать в папке программы</span></span><span class="row-val">${icon('chevR')}</span></button>
          <button class="row" data-a="cache"><span class="row-ic">${icon('trash')}</span><span class="row-main"><span class="row-label">Очистить кэш каталога</span><span class="row-sub">Список скачается заново</span></span><span class="row-val">${icon('chevR')}</span></button>
        </div>`;
      const s = ui.sheet({ title: 'Shnuk World', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
      el.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
        S.tab = b.dataset.tab;
        el.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === b));
        paint();
      }));
      el.querySelector('[data-a="refresh"]').addEventListener('click', () => { s.close(); scan(true); });
      el.querySelector('[data-a="info"]').addEventListener('click', () => { s.close(); info(); });
      el.querySelector('[data-a="cache"]').addEventListener('click', async () => { s.close(); await sys.set('worldCache', null); S.items = []; S.at = 0; S.cache = false; paint(); });
    }
    function paint() {
      const body = root.querySelector('[data-body]'); if (!body) return;
      const ready = S.items.filter(i => !i.broken).length;
      findBar.hidden = S.tab === 'mine';
      body.innerHTML = `<div class="wd-hero">
          <b>Каталог программ</b>
          <span>Каждая папка репозитория — отдельная программа: html-файл, иконка и файл с названием.</span>
          <div class="stats">
            <div class="stat"><b>${S.items.length}</b><span>папок</span></div>
            <div class="stat"><b>${ready}</b><span>готовы</span></div>
            <div class="stat"><b>${sys.userApps.length}</b><span>у меня</span></div>
          </div>
          <div class="wd-meta">${S.loading ? 'сканирую репозиторий…' : S.at ? 'обновлено ' + ago(S.at) + (S.branch ? ' · ' + esc(S.branch) : '') + (S.via ? ' · ' + esc(S.via) : '') : 'каталог ещё не сканировался'}</div>
        </div>
        ${S.err ? `<div class="note bad">${esc(S.err)}${S.items.length ? ' Показан сохранённый список.' : ''}</div>` : ''}
        <div class="wd-list" data-list></div>`;
      rows();
    }
    function rows() {
      const box = root.querySelector('[data-list]'); if (!box) return;
      if (S.tab === 'mine') {
        if (!sys.userApps.length) {
          box.innerHTML = `<div class="empty">${icon('apps')}<b>Своих программ пока нет</b><button class="btn" data-cat>открыть каталог</button></div>`;
          box.querySelector('[data-cat]').addEventListener('click', () => { S.tab = 'all'; paint(); });
          return;
        }
        box.innerHTML = sys.userApps.map(a => `<div class="wd-card">
          <span class="wd-ic">${appIcon('apps', a.iconData)}</span>
          <div class="wd-main"><b>${esc(a.name)}</b><span>${esc(a.desc || 'Программа для ShnukOS')}</span>
            <div class="wd-tags"><span class="wd-tag">${esc(a.kind || 'html')}</span><span class="wd-tag">v${a.version || 1}</span></div></div>
          <div class="wd-acts"><button class="btn sm" data-run="${a.id}">открыть</button><button class="btn sm ghost danger" data-rm="${a.id}">${icon('trash')}</button></div>
        </div>`).join('');
        box.querySelectorAll('[data-run]').forEach(b => b.addEventListener('click', () => sys.open(b.dataset.run)));
        box.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => {
          const a = sys.userApps.find(x => x.id === b.dataset.rm);
          ui.confirm('Удалить программу', `«${a.name}» исчезнет из системы и из списка.`, 'удалить', async () => { await sys.remove(a.id); paint(); }, '#e10600');
        }));
        return;
      }
      const l = view();
      if (!l.length) {
        box.innerHTML = `<div class="empty">${icon('world')}<b>${S.loading ? 'Читаю репозиторий' : S.items.length ? 'Ничего не найдено' : 'Каталог пуст'}</b>${S.loading || S.items.length ? '' : '<button class="btn" data-scan>сканировать</button>'}</div>`;
        box.querySelector('[data-scan]')?.addEventListener('click', () => scan(true));
        return;
      }
      box.innerHTML = l.map(i => {
        const a = inst(i), busy = S.busy === i.path;
        return `<div class="wd-card${i.broken ? ' broken' : ''}">
          <span class="wd-ic">${i.iconData ? `<img src="${i.iconData}" alt="">` : icon('file')}</span>
          <div class="wd-main"><b>${esc(i.name)}</b><span>${esc(i.broken || i.desc || 'Программа для ShnukOS')}</span>
            <div class="wd-tags"><span class="wd-tag">${esc(i.path)}</span>${a ? `<span class="wd-tag on">установлено</span>` : ''}</div></div>
          <div class="wd-acts">
            ${i.broken ? '' : busy ? `<button class="btn sm ghost" disabled>ставлю…</button>`
              : a ? `<button class="btn sm" data-run="${a.id}">открыть</button><button class="btn sm ghost" data-inst="${esc(i.path)}">обновить</button>`
              : `<button class="btn sm" data-inst="${esc(i.path)}">установить</button>`}
          </div></div>`;
      }).join('');
      box.querySelectorAll('[data-inst]').forEach(b => b.addEventListener('click', () => install(b.dataset.inst)));
      box.querySelectorAll('[data-run]').forEach(b => b.addEventListener('click', () => sys.open(b.dataset.run)));
    }
    async function install(path) {
      const it = S.items.find(i => i.path === path);
      if (!it || it.broken || S.busy) return;
      if (!it.entryUrl) {
        ui.sheet({ title: 'Не установилось', accent: '#e10600', body: '<p class="sh-text">В записи каталога нет адреса файла. Нажмите «обновить каталог» в меню справа от поиска.</p>', actions: [{ label: 'понятно' }] });
        return;
      }
      S.busy = path; rows();
      try {
        const code = await tget(it.entryUrl, 25000);
        if (!code.trim()) throw new Error('html-файл пуст');
        const r = await sys.install({
          id: idOf(it.path), name: it.name, kind: 'html', code,
          iconData: it.iconData,
          desc: it.desc || `${OWNER}/${REPO} · ${it.path}`,
          source: 'world',
          origin: rawBase(it.path)
        });
        S.busy = ''; paint();
        ui.sheet({ title: r.updated ? 'Программа обновлена' : 'Программа установлена', accent: '#0a8f3c', body: `<p class="sh-text">«${esc(r.app.name)}» · версия ${r.app.version}. Соседние файлы папки доступны программе по относительным путям.</p>`, actions: [{ label: 'готово' }, { label: 'открыть', kind: 'ghost', fn: c => { c(); sys.open(r.app.id); } }] });
      } catch (e) {
        S.busy = ''; rows();
        ui.sheet({ title: 'Не установилось', accent: '#e10600', body: `<p class="sh-text">${esc(String(e.message || e))}</p>`, actions: [{ label: 'понятно' }, { label: 'повторить', kind: 'ghost', fn: c => { c(); install(path); } }] });
      }
    }
    function info() {
      const el = document.createElement('div');
      el.innerHTML = `<div class="group">
        <div class="row"><span class="row-ic">${icon('file')}</span><span class="row-main"><span class="row-label">index.html — обязательно</span><span class="row-sub">Сама программа. Подойдёт любой .html, index.html берётся первым.</span></span></div>
        <div class="row"><span class="row-ic">${icon('image')}</span><span class="row-main"><span class="row-label">icon.png — обязательно</span><span class="row-sub">Иконка в списке. Подойдёт jpg, webp, svg или gif.</span></span></div>
        <div class="row"><span class="row-ic">${icon('edit')}</span><span class="row-main"><span class="row-label">name.txt — обязательно</span><span class="row-sub">Название в первой строке. Также title.txt или app-name.txt.</span></span></div>
        <div class="row"><span class="row-ic">${icon('install')}</span><span class="row-main"><span class="row-label">app.json — необязательно</span><span class="row-sub">Манифест: name, icon, entry, description, version.</span></span></div>
        <div class="row"><span class="row-ic">${icon('archive')}</span><span class="row-main"><span class="row-label">Соседние файлы — необязательно</span><span class="row-sub">Скрипты, стили, картинки, json и шрифты можно вызывать относительными путями: при установке система запоминает адрес папки на GitHub и подставляет его как base.</span></span></div>
      </div>
      <div class="note">Система сначала качает каталог напрямую. Если страница открыта из file:// и браузер сеть не отдал, запрос автоматически идёт через публичный CORS-прокси — в шапке будет написано «через прокси». Без токена GitHub отдаёт 60 запросов в час, поэтому список кэшируется в память.</div>`;
      ui.sheet({ title: 'О каталоге', accent: '#e10600', body: el, actions: [{ label: 'понятно' }] });
    }
    ctx.on('apps', () => { if (root.querySelector('[data-body]')) paint(); });
    shell(); scan(false);
    return {
      mode: 'close',
      back() {
        if (S.tab !== 'all') { S.tab = 'all'; S.q = ''; const i = root.querySelector('[data-q]'); if (i) i.value = ''; paint(); return true; }
        if (S.q) { S.q = ''; const i = root.querySelector('[data-q]'); if (i) i.value = ''; rows(); return true; }
        return false;
      }
    };
  },
  onBack(i) { return i.back(); },
  onParams(i, p) { if (p?.tab) i.setTab?.(p.tab); }
});