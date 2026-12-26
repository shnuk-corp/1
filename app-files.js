Shnuk.register({
  id: 'files', name: 'Файлы', accent: '#e10600',
  mount(root, ctx) {
    const { ui, db, sys, bus } = ctx;
    const { esc, bytes, dateShort, plural } = ui;

    const SVG = {
      folder: '<path d="M3.5 3.5H9.8L11.8 6H20.5V20.5H3.5Z"/><path d="M3.5 3.5H9.8L11.8 6H3.5Z" fill="currentColor" stroke="none"/>',
      folderOpen: '<path d="M3.5 3.5H9.8L11.8 6H20.5V8.6H3.5Z"/><path d="M3.5 8.6H20.5L18.4 20.5H3.5Z"/>',
      menu: '<path d="M4 7H20M4 12H20M4 17H20"/><circle cx="9" cy="7" r="1.9" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.9" fill="currentColor" stroke="none"/><circle cx="7.5" cy="17" r="1.9" fill="currentColor" stroke="none"/>',
      lock: '<rect x="5.5" y="10.5" width="13" height="9.5"/><path d="M8.5 10.5V7.5A3.5 3.5 0 0 1 15.5 7.5V10.5"/>'
    };
    const li = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${SVG[n]}</svg>`;

    const IMG = /\.(png|jpe?g|gif|webp|bmp|svg|avif)$/i;
    const AUD = /\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/i;
    const TXT = /\.(txt|md|json|js|jsx|html|css|py|csv|log|xml|yml)$/i;
    const kindOf = (n, m) => {
      const s = String(n || '').toLowerCase(), t = String(m || '');
      if (IMG.test(s) || /^image\//.test(t)) return 'image';
      if (AUD.test(s) || /^audio\//.test(t)) return 'audio';
      if (/\.zip$/.test(s) || /zip/.test(t)) return 'archive';
      if (/\.shnuk$/.test(s)) return 'app';
      if (TXT.test(s) || /^text\//.test(t)) return 'text';
      return 'file';
    };
    const KIND_ICON = { image: 'image', audio: 'music', archive: 'archive', app: 'install', text: 'file', file: 'file' };
    const FILTERS = [['all', 'все'], ['image', 'картинки'], ['audio', 'звук'], ['archive', 'архивы'], ['app', 'программы'], ['text', 'текст'], ['folder', 'папки']];

    const S = { path: [], files: [], apps: [], sets: [], notes: [], q: '', kind: 'all', sel: new Set(), pick: false, view: 'list', cur: null, undo: [], urls: [] };
    let reading = false;
    const url = b => { const u = URL.createObjectURL(b); S.urls.push(u); return u; };
    ctx.cleanup(() => S.urls.forEach(u => URL.revokeObjectURL(u)));

    const locked = () => S.path[0] === 'system';
    const inDownloads = () => S.path[0] === 'downloads';
    const pathName = p => ['ShnukOS', ...(p || S.path)].join(' / ');
    const safeName = s => String(s || 'запись').replace(/[\\/:*?"<>|]+/g, '-').trim().slice(0, 46) || 'запись';

    async function load() {
      S.files = (await db.all('files')).sort((a, b) => b.createdAt - a.createdAt)
        .map(f => ({ ...f, kind: f.kind === 'image' ? 'image' : (f.kind === 'audio' ? 'audio' : kindOf(f.name, f.mime)) }));
      S.apps = (await db.all('apps')).sort((a, b) => b.updatedAt - a.updatedAt);
      S.sets = (await db.all('settings')).filter(r => !String(r.key).startsWith('uapp:')).sort((a, b) => String(a.key).localeCompare(String(b.key)));
      S.notes = (await db.all('notifications')).sort((a, b) => b.createdAt - a.createdAt);
    }
    function announce() { bus.emit('files', { from: 'files' }); }
    async function refresh() {
      if (reading) return;
      reading = true;
      try { await load(); if (S.view === 'list') paintList(); }
      finally { reading = false; }
    }
    async function commit() { await load(); if (S.view === 'list') paintList(); announce(); }

    const dir = (name, lock, sub) => ({ id: 'dir:' + name, name, type: 'folder', locked: !!lock, sub });
    function entriesAt(path) {
      const p = path;
      if (!p.length) return [dir('system', true, 'данные системы'), dir('downloads', false, 'ваши файлы')];
      if (p[0] === 'downloads') return S.files.map(f => ({
        id: f.id, name: f.name, type: 'file', kind: f.kind, size: f.size, createdAt: f.createdAt,
        source: f.source, blob: f.blob, mime: f.mime, w: f.w, h: f.h, ms: f.ms, locked: false
      }));
      if (p[0] === 'system') {
        if (p.length === 1) return [dir('settings', true, 'настройки'), dir('apps', true, 'программы'), dir('notifications', true, 'уведомления')];
        if (p[1] === 'settings') return S.sets.map(r => {
          const text = JSON.stringify(r.value, null, 2);
          return { id: 'set:' + r.key, name: r.key + '.json', type: 'file', kind: 'text', size: new Blob([text]).size, locked: true, text };
        });
        if (p[1] === 'apps') return S.apps.map(a => ({
          id: 'app:' + a.id, name: sys.slug(a.name) + '.shnuk', type: 'file', kind: 'app', size: new Blob([String(a.code || '')]).size,
          createdAt: a.updatedAt, locked: true, text: String(a.code || ''), iconData: a.iconData
        }));
        if (p[1] === 'notifications') return S.notes.map((n, i) => {
          const text = JSON.stringify(n, null, 2);
          return { id: 'nt:' + n.id, name: safeName(n.title) + '-' + (i + 1) + '.json', type: 'file', kind: 'text', size: new Blob([text]).size, createdAt: n.createdAt, locked: true, text };
        });
      }
      return [];
    }
    const entries = () => entriesAt(S.path);
    function collectDeep(path) {
      let out = [];
      for (const e of entriesAt(path)) {
        out.push({ ...e, parr: path.slice() });
        if (e.type === 'folder' && !e.locked) out = out.concat(collectDeep([...path, e.name]));
      }
      return out;
    }
    function visible() {
      const q = S.q.trim().toLowerCase();
      let l = q ? collectDeep(S.path) : entries().map(e => ({ ...e, parr: S.path.slice() }));
      if (S.kind === 'folder') l = l.filter(e => e.type === 'folder');
      else if (S.kind !== 'all') l = l.filter(e => e.type === 'file' && e.kind === S.kind);
      if (q) l = l.filter(e => e.name.toLowerCase().includes(q));
      return l;
    }
    const findEntry = id => visible().find(e => e.id === id) || entries().map(e => ({ ...e, parr: S.path.slice() })).find(e => e.id === id);
    const isEmpty = e => (e.blob && !e.blob.size) || (e.text != null && !String(e.text).trim());
    const rowOf = id => [...body.querySelectorAll('.fm-row')].find(r => r.dataset.id === id);

    /* ---------- shell ---------- */
    root.innerHTML = `<div class="fm">
      <div class="fm-path" data-path></div>
      <div class="fm-body scroll" data-body></div>
      <div class="fm-find" data-find>
        <span class="fm-field">
          <span class="fm-field-ic">${ui.icon('search')}</span>
          <input class="fm-input" data-q type="text" placeholder="поиск" aria-label="поиск файлов">
        </span>
        <button class="fm-menu" data-menu aria-label="фильтры и действия">${li('menu')}</button>
      </div>
    </div>`;
    const pathBar = root.querySelector('[data-path]');
    const body = root.querySelector('[data-body]');
    const findBar = root.querySelector('[data-find]');
    const input = root.querySelector('[data-q]');

    input.addEventListener('input', () => { S.q = input.value; paintList(); });
    root.querySelector('[data-menu]').addEventListener('click', openMenu);

    function navState() {
      ctx.nav(S.view !== 'list' || S.path.length || S.sel.size || S.q || S.kind !== 'all' ? 'back' : 'close');
    }
    function paintPath() {
      const crumbs = [`<button class="fm-crumb${S.path.length ? '' : ' on'}" data-go="-1">ShnukOS</button>`];
      S.path.forEach((seg, i) => {
        crumbs.push(`<span class="fm-sep">${ui.icon('chevR')}</span>`);
        crumbs.push(`<button class="fm-crumb${i === S.path.length - 1 ? ' on' : ''}" data-go="${i}">${esc(seg)}</button>`);
      });
      pathBar.innerHTML = `${S.path.length ? `<span class="fm-here">${li('folderOpen')}</span>` : ''}${crumbs.join('')}
        ${locked() ? `<span class="fm-lock">${li('lock')}только чтение</span>` : ''}`;
      pathBar.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.go;
        go(i < 0 ? [] : S.path.slice(0, i + 1));
      }));
    }
    function go(path) {
      S.path = path; S.q = ''; S.kind = 'all'; S.sel.clear(); S.pick = false; S.view = 'list'; S.cur = null;
      input.value = '';
      input.placeholder = 'поиск в ' + (S.path[S.path.length - 1] || 'ShnukOS');
      findBar.hidden = false;
      paintPath(); paintList(); navState();
      body.scrollTop = 0;
      ui.haptic(4);
    }

    function paintList() {
      const list = visible();
      const undo = S.undo.length ? `<div class="undo"><span>Удалено ${S.undo.length} ${plural(S.undo.length, ['файл', 'файла', 'файлов'])}</span><button data-undo>вернуть</button></div>` : '';
      if (!list.length) {
        const filtered = S.q || S.kind !== 'all';
        body.innerHTML = undo + `<div class="empty">${ui.icon('files')}<b>${filtered ? 'Ничего не найдено' : 'Папка пустая'}</b>${filtered ? `<button class="btn ghost" data-reset>сбросить фильтр</button>` : inDownloads() ? `<button class="btn" data-imp>перенести с устройства</button>` : ''}</div>`;
        body.querySelector('[data-imp]')?.addEventListener('click', importFiles);
        body.querySelector('[data-reset]')?.addEventListener('click', () => { S.q = ''; S.kind = 'all'; input.value = ''; paintList(); });
        bindUndo(); navState(); return;
      }
      body.innerHTML = undo + `<div class="fm-list">${list.map(e => {
        const isDir = e.type === 'folder';
        return `<div class="fm-row${S.sel.has(e.id) ? ' sel' : ''}" data-id="${esc(e.id)}">
          <span class="fm-thumb${isDir ? ' dir' : ''}" data-th="${esc(e.id)}">${isDir ? li('folder') : ui.icon(KIND_ICON[e.kind] || 'file')}${e.locked ? `<i class="fm-mini">${li('lock')}</i>` : ''}</span>
          <button class="fm-name" data-open="${esc(e.id)}">${esc(e.name)}${!isDir && isEmpty(e) ? `<i class="fm-tag">пусто</i>` : ''}</button>
        </div>`;
      }).join('')}</div>`;

      body.querySelectorAll('.fm-row').forEach(row => {
        const e = list.find(x => x.id === row.dataset.id);
        if (!e) return;
        row.querySelector('[data-open]').addEventListener('click', ev => {
          if (row.dataset.sup) return;
          ev.stopPropagation();
          S.pick ? toggleSel(e) : openEntry(e);
        });
        row.addEventListener('click', () => {
          if (row.dataset.sup) return;
          S.pick ? toggleSel(e) : openEntry(e);
        });
        bindSwipe(row, e);
      });
      body.querySelectorAll('[data-th]').forEach(t => {
        const e = findEntry(t.dataset.th);
        if (e?.type === 'file' && e.kind === 'image' && e.blob && e.blob.size) {
          const img = document.createElement('img');
          img.src = url(e.blob); img.alt = ''; img.loading = 'lazy';
          img.addEventListener('error', () => { t.innerHTML = ui.icon('image'); }, { once: true });
          t.innerHTML = ''; t.appendChild(img);
        } else if (e?.iconData) {
          const img = document.createElement('img');
          img.src = e.iconData; img.alt = '';
          img.addEventListener('error', () => { t.innerHTML = ui.icon('install'); }, { once: true });
          t.innerHTML = ''; t.appendChild(img);
        }
      });
      bindUndo(); navState();
    }
    function bindUndo() {
      const b = body.querySelector('[data-undo]');
      if (!b) return;
      b.addEventListener('click', async () => {
        for (const f of S.undo) await db.put('files', f);
        S.undo = []; await commit();
      });
    }
    /* выделение без перерисовки списка — анимации не перезапускаются */
    function toggleSel(e) {
      const on = !S.sel.has(e.id);
      on ? S.sel.add(e.id) : S.sel.delete(e.id);
      const row = rowOf(e.id);
      if (row) row.classList.toggle('sel', on);
      navState(); ui.haptic(4);
    }
    function setPick(v) {
      S.pick = v;
      if (!v) {
        S.sel.clear();
        body.querySelectorAll('.fm-row.sel').forEach(r => r.classList.remove('sel'));
      }
      navState();
    }

    /* свайп вбок = удаление с подтверждением */
    function bindSwipe(row, e) {
      let sx = 0, sy = 0, dx = 0, active = false, pid = null;
      row.addEventListener('pointerdown', ev => {
        if (ev.button !== undefined && ev.button !== 0) return;
        pid = ev.pointerId; sx = ev.clientX; sy = ev.clientY; dx = 0; active = false;
      });
      row.addEventListener('pointermove', ev => {
        if (ev.pointerId !== pid) return;
        const mx = ev.clientX - sx, my = ev.clientY - sy;
        if (!active) {
          if (Math.abs(mx) > 14 && Math.abs(mx) > Math.abs(my) * 1.4) { active = true; row.style.transition = 'none'; }
          else if (Math.abs(my) > 14) { pid = null; return; }
          else return;
        }
        ev.preventDefault();
        dx = mx;
        row.style.transform = `translateX(${dx}px)`;
        row.dataset.sup = '1';
      });
      const end = ev => {
        if (ev.pointerId !== pid) return;
        pid = null;
        row.style.transition = ''; row.style.transform = '';
        if (active) {
          setTimeout(() => { delete row.dataset.sup; }, 0);
          if (Math.abs(dx) > 90) removeEntries([e]);
        } else delete row.dataset.sup;
        dx = 0; active = false;
      };
      row.addEventListener('pointerup', end);
      row.addEventListener('pointercancel', end);
    }

    /* ---------- navigation & preview ---------- */
    function openEntry(e) {
      if (!e) return;
      if (e.type === 'folder') { go([...(e.parr || S.path), e.name]); return; }
      preview(e);
    }
    async function preview(e) {
      S.view = 'preview'; S.cur = e.id; findBar.hidden = true; navState();
      let inner;
      if (isEmpty(e)) {
        inner = `<div class="pv-empty">${ui.icon(KIND_ICON[e.kind] || 'file')}<b>Файл пуст</b><span>В нём пока нет данных. Как только содержимое появится, оно откроется здесь.</span></div>`;
      } else if (e.kind === 'image' && e.blob) {
        inner = `<img class="pv-img" data-img src="${url(e.blob)}" alt="${esc(e.name)}">`;
      } else if (e.kind === 'audio' && e.blob) {
        inner = `<audio class="pv-audio" controls src="${url(e.blob)}"></audio>`;
      } else if (e.text != null) {
        const t = String(e.text);
        inner = `<pre class="pv-pre scroll">${esc(t.slice(0, 24000))}${t.length > 24000 ? '\n…' : ''}</pre>`;
      } else if (e.blob && (e.kind === 'text' || e.kind === 'app')) {
        const t = await e.blob.text();
        inner = t.trim() ? `<pre class="pv-pre scroll">${esc(t.slice(0, 24000))}${t.length > 24000 ? '\n…' : ''}</pre>` : `<div class="pv-empty">${ui.icon('file')}<b>Файл пуст</b><span>Содержимого пока нет.</span></div>`;
      } else {
        inner = `<div class="pv-icon">${ui.icon(KIND_ICON[e.kind] || 'file')}</div>`;
      }
      body.innerHTML = `<div class="fm-pvhead"><b>${esc(e.name)}</b><span>${esc(pathName(e.parr))}</span></div>
        <div class="pv">${inner}</div>
        <div class="toolbar">
          ${e.blob && e.blob.size ? `<button class="btn sm" data-dl>${ui.icon('download')}скачать</button>` : ''}
        </div>`;
      body.scrollTop = 0;
      body.querySelector('[data-img]')?.addEventListener('error', () => {
        const pv = body.querySelector('.pv');
        if (pv) pv.innerHTML = `<div class="pv-empty">${ui.icon('image')}<b>Кадр не читается</b><span>Формат не поддерживается браузером. Файл можно скачать и открыть на устройстве.</span></div>`;
      }, { once: true });
      body.querySelector('[data-dl]')?.addEventListener('click', () => { ui.download(e.name, e.blob); });
    }

    /* ---------- удаление ---------- */
    function refuseSheet() {
      ui.sheet({ title: 'Удаление запрещено', accent: '#e10600', body: '<p class="sh-text">Это системные данные ShnukOS. Их нельзя удалять или перемещать.</p>', actions: [{ label: 'понятно' }] });
    }
    function removeEntries(list) {
      const ids = []; let lockedHit = false;
      for (const e of list) {
        if (!e) continue;
        if (e.locked) { lockedHit = true; continue; }
        if (e.type === 'folder') {
          if (e.name === 'downloads') S.files.forEach(f => ids.push(f.id));
          else lockedHit = true;
        } else ids.push(e.id);
      }
      if (!ids.length) { if (lockedHit) refuseSheet(); return; }
      ui.confirm('Удалить', `Будет удалено ${ids.length} ${plural(ids.length, ['файл', 'файла', 'файлов'])}. Сразу после удаления их можно вернуть.`, 'удалить', async () => {
        S.undo = S.files.filter(f => ids.includes(f.id));
        for (const id of ids) await db.del('files', id);
        S.sel.clear();
        if (S.view === 'preview') { S.view = 'list'; findBar.hidden = false; }
        await commit();
      }, '#e10600');
    }

    /* ---------- импорт / архив / бэкап ---------- */
    async function importFiles() {
      const picked = await ui.pickFiles({ multiple: true });
      if (!picked.length) return;
      for (const file of picked) {
        const kind = kindOf(file.name, file.type);
        const rec = { id: ui.uid(), kind, name: file.name, mime: file.type || 'application/octet-stream', blob: file, size: file.size, createdAt: Date.now(), source: 'device' };
        if (kind === 'image' && file.size && !/svg/.test(file.type)) {
          const d = await new Promise(res => {
            const u = URL.createObjectURL(file), im = new Image();
            im.onload = () => { res({ w: im.naturalWidth, h: im.naturalHeight }); URL.revokeObjectURL(u); };
            im.onerror = () => { res(null); URL.revokeObjectURL(u); };
            im.src = u;
          });
          if (d) Object.assign(rec, d);
        }
        await db.put('files', rec);
      }
      await load();
      go(['downloads']);
      announce();
      await sys.notify({ app: 'files', title: 'Файлы перенесены', body: `${picked.length} ${plural(picked.length, ['файл', 'файла', 'файлов'])} в ShnukOS/downloads`, silent: true });
    }
    async function makeZip() {
      const ids = S.sel.size ? [...S.sel] : visible().filter(e => e.type === 'file' && e.blob).map(e => e.id);
      const list = S.files.filter(f => ids.includes(f.id) && f.blob && f.blob.size);
      if (!list.length) { ui.sheet({ title: 'Нечего упаковывать', accent: '#e10600', body: '<p class="sh-text">Отметьте файлы в режиме выделения: пустые файлы в архив не попадают.</p>', actions: [{ label: 'понятно' }] }); return; }
      const parts = [];
      for (const f of list) parts.push({ name: f.name, data: new Uint8Array(await f.blob.arrayBuffer()) });
      const blob = ui.zipStore(parts);
      const d = new Date();
      const name = `архив-${d.getFullYear()}-${ui.pad(d.getMonth() + 1)}-${ui.pad(d.getDate())}-${ui.pad(d.getHours())}${ui.pad(d.getMinutes())}.zip`;
      await db.put('files', { id: ui.uid(), kind: 'archive', name, mime: 'application/zip', blob, size: blob.size, createdAt: Date.now(), source: 'shnuk' });
      S.sel.clear(); await load(); go(['downloads']); announce();
    }
    async function downloadSelected() {
      const ids = S.sel.size ? [...S.sel] : (S.cur ? [S.cur] : []);
      const list = S.files.filter(f => ids.includes(f.id) && f.blob && f.blob.size);
      if (!list.length) { ui.sheet({ title: 'Скачать файлы', accent: '#e10600', body: '<p class="sh-text">Включите выделение в меню и отметьте файлы: несколько файлов уедут одним zip-архивом.</p>', actions: [{ label: 'понятно' }] }); return; }
      if (list.length === 1) { ui.download(list[0].name, list[0].blob); return; }
      const parts = [];
      for (const f of list) parts.push({ name: f.name, data: new Uint8Array(await f.blob.arrayBuffer()) });
      ui.download('shnuk-files.zip', ui.zipStore(parts));
    }
    async function installDevice() {
      const p = await ui.pickFiles({ accept: '.shnuk,application/json' });
      if (!p.length) return;
      try {
        const app = await sys.parseShnuk(await p[0].text());
        const r = await sys.install(app);
        await db.put('files', { id: ui.uid(), kind: 'app', name: p[0].name, mime: 'application/x-shnuk-app', blob: p[0], size: p[0].size, createdAt: Date.now(), source: 'device' });
        await load(); go(['downloads']); announce();
        ui.sheet({ title: r.updated ? 'Обновлено' : 'Установлено', accent: '#0a8f3c', body: `<p class="sh-text">«${esc(r.app.name)}» · версия ${r.app.version}</p>`, actions: [{ label: 'готово' }, { label: 'открыть', kind: 'ghost', fn: c => { c(); sys.open(r.app.id); } }] });
      } catch (err) {
        ui.sheet({ title: 'Не установилось', accent: '#e10600', body: `<p class="sh-text">${esc(err.message || 'это не пакет ShnukOS')}</p>`, actions: [{ label: 'понятно' }] });
      }
    }
    function backup() {
      const el = document.createElement('div');
      el.innerHTML = `<p class="sh-text">Бэкап соберёт настройки, программы, записи и все файлы из downloads вместе с картинками. Файл уедет в память устройства.</p><div class="note" data-note>Собираем данные…</div>`;
      let pack = null;
      ui.sheet({ title: 'Полный бэкап', accent: '#e10600', body: el, actions: [
        { label: 'закрыть', kind: 'ghost' },
        { label: 'скачать', fn: c => { if (!pack) return; ui.download('shnuk-backup.json', JSON.stringify(pack), 'application/json'); c(); } },
        { label: 'в downloads', kind: 'ghost', fn: async c => { if (!pack) return; const b = new Blob([JSON.stringify(pack)], { type: 'application/json' }); await db.put('files', { id: ui.uid(), kind: 'text', name: 'shnuk-backup.json', mime: 'application/json', blob: b, size: b.size, createdAt: Date.now(), source: 'backup' }); await load(); go(['downloads']); announce(); c(); } }
      ] });
      (async () => {
        try {
          const stores = await db.dump();
          for (const st of Object.keys(stores)) for (const row of stores[st]) if (row?.blob instanceof Blob) row.blob = { __b: await ui.b64(row.blob), mime: row.blob.type };
          pack = { shnuk: 'backup', format: 1, version: '2.0', exportedAt: new Date().toISOString(), stores };
          const n = el.querySelector('[data-note]');
          n.className = 'note ok';
          n.textContent = `Готово: ${Object.values(stores).reduce((a, b) => a + b.length, 0)} записей · ${bytes(new Blob([JSON.stringify(pack)]).size)}`;
        } catch (err) {
          const n = el.querySelector('[data-note]');
          n.className = 'note bad'; n.textContent = 'Не собралось: ' + (err.message || err);
        }
      })();
    }
    async function restore() {
      const p = await ui.pickFiles({ accept: '.json,application/json' });
      if (!p.length) return;
      let d;
      try { d = JSON.parse(await p[0].text()); } catch (e) { ui.sheet({ title: 'Бэкап не прочитан', accent: '#e10600', body: '<p class="sh-text">Файл повреждён или это не json.</p>', actions: [{ label: 'понятно' }] }); return; }
      if (d?.shnuk !== 'backup' || !d.stores) { ui.sheet({ title: 'Это не бэкап ShnukOS', accent: '#e10600', body: '<p class="sh-text">Выберите файл, созданный кнопкой «полный бэкап».</p>', actions: [{ label: 'понятно' }] }); return; }
      const total = Object.values(d.stores).reduce((n, a) => n + (Array.isArray(a) ? a.length : 0), 0);
      ui.confirm('Восстановить бэкап', `Текущие данные заменятся копией от ${new Date(d.exportedAt).toLocaleString('ru-RU')} (${total} записей). Система перезапустится.`, 'восстановить', async () => {
        for (const st of Object.keys(d.stores)) {
          if (!Array.isArray(d.stores[st])) continue;
          for (const row of d.stores[st]) if (row?.blob?.__b) row.blob = ui.unb64(row.blob.__b, row.blob.mime);
        }
        await db.restore(d, 'replace');
        location.reload();
      }, '#e10600');
    }

    /* ---------- меню ---------- */
    function openMenu() {
      const el = document.createElement('div');
      const list = visible();
      const pickable = inDownloads() ? list.filter(e => e.type === 'file') : [];
      el.innerHTML = `
        <div class="sec">Показать</div>
        <div class="chips">${FILTERS.map(([k, n]) => `<button class="chip${S.kind === k ? ' on' : ''}" data-f="${k}">${n}</button>`).join('')}</div>
        <div class="sec">Действия</div>
        <div class="group">
          <button class="row" data-a="pick"><span class="row-ic">${ui.icon('check')}</span><span class="row-main"><span class="row-label">${S.pick ? 'Завершить выделение' : 'Выделить файлы'}</span><span class="row-sub">${S.sel.size ? 'отмечено: ' + S.sel.size : 'отмеченные строки становятся красными'}</span></span><span class="row-val">${ui.icon('chevR')}</span></button>
          <button class="row" data-a="all"><span class="row-ic">${ui.icon('plus')}</span><span class="row-main"><span class="row-label">${S.sel.size && S.sel.size === pickable.length ? 'Снять выделение' : 'Выделить всё'}</span><span class="row-sub">${pickable.length ? 'доступно файлов: ' + pickable.length : 'в этой папке нечего выделять'}</span></span><span class="row-val">${ui.icon('chevR')}</span></button>
          <button class="row" data-a="imp"><span class="row-ic">${ui.icon('upload')}</span><span class="row-main"><span class="row-label">Перенести с устройства</span><span class="row-sub">попадёт в ShnukOS / downloads</span></span><span class="row-val">${ui.icon('chevR')}</span></button>
          <button class="row" data-a="dl"><span class="row-ic">${ui.icon('download')}</span><span class="row-main"><span class="row-label">Скачать отмеченное</span><span class="row-sub">${S.sel.size ? S.sel.size + ' отмечено' : 'сначала выделите файлы'}</span></span><span class="row-val">${ui.icon('chevR')}</span></button>
          <button class="row" data-a="zip"><span class="row-ic">${ui.icon('archive')}</span><span class="row-main"><span class="row-label">Собрать в архив</span><span class="row-sub">zip появится в downloads</span></span><span class="row-val">${ui.icon('chevR')}</span></button>
          <button class="row" data-a="inst"><span class="row-ic">${ui.icon('install')}</span><span class="row-main"><span class="row-label">Установить .shnuk</span><span class="row-sub">пакет программы с устройства</span></span><span class="row-val">${ui.icon('chevR')}</span></button>
          <button class="row" data-a="backup"><span class="row-ic">${ui.icon('save')}</span><span class="row-main"><span class="row-label">Полный бэкап</span><span class="row-sub">все данные одним файлом</span></span><span class="row-val">${ui.icon('chevR')}</span></button>
          <button class="row" data-a="restore"><span class="row-ic">${ui.icon('reset')}</span><span class="row-main"><span class="row-label">Восстановить бэкап</span><span class="row-sub">заменит текущие данные</span></span><span class="row-val">${ui.icon('chevR')}</span></button>
          <button class="row danger" data-a="del"><span class="row-ic">${ui.icon('trash')}</span><span class="row-main"><span class="row-label">Удалить отмеченное</span><span class="row-sub">${locked() ? 'папка system только для чтения' : S.sel.size ? S.sel.size + ' отмечено' : 'сначала выделите файлы'}</span></span><span class="row-val">${ui.icon('chevR')}</span></button>
        </div>
        ${locked() ? `<div class="note bad">${li('lock')} Вы внутри системной папки. Файлы можно смотреть и скачивать, но не изменять.</div>` : ''}`;
      const s = ui.sheet({ title: 'Фильтры и действия', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
      el.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
        S.kind = b.dataset.f;
        el.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x.dataset.f === S.kind));
        paintList();
      }));
      const run = fn => { s.close(); fn(); };
      el.querySelector('[data-a="pick"]').addEventListener('click', () => { s.close(); setPick(!S.pick); });
      el.querySelector('[data-a="all"]').addEventListener('click', () => {
        s.close();
        if (!pickable.length) return;
        S.pick = true;
        const all = S.sel.size === pickable.length;
        if (all) S.sel.clear(); else pickable.forEach(e => S.sel.add(e.id));
        body.querySelectorAll('.fm-row').forEach(r => r.classList.toggle('sel', S.sel.has(r.dataset.id)));
        navState();
      });
      el.querySelector('[data-a="imp"]').addEventListener('click', () => run(importFiles));
      el.querySelector('[data-a="dl"]').addEventListener('click', () => run(downloadSelected));
      el.querySelector('[data-a="zip"]').addEventListener('click', () => run(makeZip));
      el.querySelector('[data-a="inst"]').addEventListener('click', () => run(installDevice));
      el.querySelector('[data-a="backup"]').addEventListener('click', () => run(backup));
      el.querySelector('[data-a="restore"]').addEventListener('click', () => run(restore));
      el.querySelector('[data-a="del"]').addEventListener('click', () => { s.close(); removeEntries([...S.sel].map(id => findEntry(id)).filter(Boolean)); });
    }

    input.placeholder = 'поиск в ShnukOS';
    paintPath();
    refresh().then(navState);
    ctx.on('files', d => { if (d && d.from === 'files') return; refresh(); });
    ctx.on('apps', () => refresh());

    return {
      mode: 'close',
      back() {
        if (S.view === 'preview') { S.view = 'list'; findBar.hidden = false; paintList(); return true; }
        if (S.pick) { setPick(false); return true; }
        if (S.sel.size) { S.sel.clear(); body.querySelectorAll('.fm-row.sel').forEach(r => r.classList.remove('sel')); navState(); return true; }
        if (S.q) { S.q = ''; input.value = ''; paintList(); return true; }
        if (S.kind !== 'all') { S.kind = 'all'; paintList(); return true; }
        if (S.path.length) { go(S.path.slice(0, -1)); return true; }
        return false;
      }
    };
  },
  onBack(i) { return i.back(); }
});