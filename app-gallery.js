Shnuk.register({
  id: 'gallery', name: 'Галерея',
  mount(root, ctx) {
    const { ui, db, sys } = ctx;
    const { icon, esc, bytes, plural } = ui;
    const VID = /\.(mp4|webm|mov|m4v|mkv|ogv)$/i;
    const isVid = f => f.kind === 'video' || /video\//.test(f.mime || '') || VID.test(f.name || '');
    const S = { items: [], view: 'grid', i: 0, sel: new Set(), pick: false, urls: [], undo: [], pl: null };
    const url = b => { const u = URL.createObjectURL(b); S.urls.push(u); return u; };
    const hideSys = on => sys.hideSysBtns(on);
    ctx.cleanup(() => { S.urls.forEach(u => URL.revokeObjectURL(u)); hideSys(false); closeOverlay(); });

    root.innerHTML = `<div class="ap"><div class="ap-body scroll" data-body></div><div class="ap-bar" data-bar></div></div>`;
    const body = root.querySelector('[data-body]');
    const bar = root.querySelector('[data-bar]');

    function closeOverlay() {
      if (S.pl) { try { S.pl.querySelector('video')?.pause(); } catch (e) {} S.pl.remove(); S.pl = null; }
    }

    async function load() { S.items = (await db.all('files')).filter(f => (f.kind === 'image' || isVid(f)) && f.blob && f.blob.size).sort((a, b) => b.createdAt - a.createdAt); }
    function shell() { S.view = 'grid'; ctx.nav(S.pick ? 'back' : 'close'); hideSys(false); closeOverlay(); paint(); paintBar(); }
    const cells = () => [...body.querySelectorAll('.gal-cell')];
    function syncSel() { cells().forEach(c => c.classList.toggle('sel', S.sel.has(c.dataset.id))); }
    function setPick(v) {
      S.pick = v;
      if (!v) S.sel.clear();
      body.querySelectorAll('.gal-grid').forEach(g => g.classList.toggle('picking', v));
      syncSel(); ctx.nav(v ? 'back' : 'close'); paintBar();
    }

    function paint() {
      if (!S.items.length) {
        body.innerHTML = `<div class="empty">${icon('gallery')}<b>Галерея пустая</b><button class="btn" data-add>добавить</button></div>`;
        body.querySelector('[data-add]').addEventListener('click', add);
        return;
      }
      const days = {};
      S.items.forEach(p => { const d = new Date(p.createdAt); const k = `${d.getDate()} ${['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'][d.getMonth()]} ${d.getFullYear()}`; (days[k] = days[k] || []).push(p); });
      body.innerHTML = Object.entries(days).map(([k, list]) => `<div class="gal-day">${esc(k)}</div><div class="gal-grid${S.pick ? ' picking' : ''}">${list.map(p => {
        const vid = isVid(p);
        const wide = !vid && (p.w || 1) / (p.h || 1) > 1.5;
        return `<button class="gal-cell${wide ? ' wide' : ''}${S.sel.has(p.id) ? ' sel' : ''}${vid ? ' vid' : ''}" data-id="${p.id}">
          ${vid ? `<span class="gal-vid">${icon('play')}</span>` : `<img src="${url(p.blob)}" alt="${esc(p.name)}" loading="lazy">`}
          <span class="gal-mark">${icon('check')}</span></button>`;
      }).join('')}</div>`).join('');
      body.querySelectorAll('.gal-cell').forEach(c => c.addEventListener('click', () => {
        const id = c.dataset.id;
        if (S.pick) {
          S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id);
          c.classList.toggle('sel', S.sel.has(id));
          paintBar(); ui.haptic(4);
          return;
        }
        const p = S.items.find(x => x.id === id);
        if (!p) return;
        if (isVid(p)) player(p); else { S.i = S.items.indexOf(p); viewer(); }
      }));
    }
    function paintBar() {
      bar.innerHTML = '';
      bar.classList.toggle('bar-center', S.view !== 'view');
      if (S.view === 'view') {
        const p = S.items[S.i];
        bar.innerHTML = `<span class="bar-info">${S.i + 1} / ${S.items.length}${p?.w ? ' · ' + p.w + '×' + p.h : ''}${p ? ' · ' + bytes(p.size) : ''}</span>
          <button class="btn sm ghost" data-dl aria-label="скачать">${icon('download')}</button>
          <button class="btn sm ghost danger" data-del aria-label="удалить">${icon('trash')}</button>`;
        bar.querySelector('[data-dl]').addEventListener('click', () => { if (p) ui.download(p.name, p.blob); });
        bar.querySelector('[data-del]').addEventListener('click', () => remove([p.id]));
        return;
      }
      if (S.pick) {
        bar.innerHTML = `<button class="btn sm ghost" data-all>${S.sel.size === S.items.length ? 'снять' : 'все'}</button>
          <button class="btn sm ghost" data-dl>скачать</button>
          <button class="btn sm ghost danger" data-del>удалить</button>
          <button class="btn sm" data-done>готово</button>`;
        bar.querySelector('[data-all]').addEventListener('click', () => {
          if (S.sel.size === S.items.length) S.sel.clear(); else S.items.forEach(p => S.sel.add(p.id));
          syncSel(); paintBar();
        });
        bar.querySelector('[data-dl]').addEventListener('click', dlSel);
        bar.querySelector('[data-del]').addEventListener('click', () => remove([...S.sel]));
        bar.querySelector('[data-done]').addEventListener('click', () => setPick(false));
        return;
      }
      bar.innerHTML = `<button class="btn sm ghost" data-pick>выбрать</button>
        <button class="btn sm" data-add>добавить</button>`;
      bar.querySelector('[data-pick]').addEventListener('click', () => setPick(true));
      bar.querySelector('[data-add]').addEventListener('click', add);
    }

    function viewer() {
      const p = S.items[S.i]; if (!p) { shell(); return; }
      S.view = 'view'; ctx.nav('back'); hideSys(false);
      body.innerHTML = `<div class="gal-view" data-stage>
        <img src="${url(p.blob)}" alt="${esc(p.name)}">
        <button class="gal-nav prev" data-prev ${S.i === 0 ? 'disabled' : ''} aria-label="предыдущий">${icon('back')}</button>
        <button class="gal-nav next" data-next ${S.i === S.items.length - 1 ? 'disabled' : ''} aria-label="следующий">${icon('chevR')}</button>
        <span class="gal-count">${S.i + 1} / ${S.items.length}</span>
      </div>`;
      body.scrollTop = 0;
      body.querySelector('[data-prev]')?.addEventListener('click', () => { if (S.i > 0) { S.i--; viewer(); } });
      body.querySelector('[data-next]')?.addEventListener('click', () => { if (S.i < S.items.length - 1) { S.i++; viewer(); } });
      let sx = null;
      const st = body.querySelector('[data-stage]');
      st.addEventListener('pointerdown', e => { sx = e.clientX; });
      st.addEventListener('pointerup', e => {
        if (sx === null) return; const dx = e.clientX - sx; sx = null;
        if (dx < -60 && S.i < S.items.length - 1) { S.i++; viewer(); }
        else if (dx > 60 && S.i > 0) { S.i--; viewer(); }
      });
      paintBar();
    }

    /* ---------- плеер ---------- */
    function player(f) {
      S.view = 'player';
      ctx.nav('close');
      hideSys(true);
      closeOverlay();
      const ov = document.createElement('div');
      ov.className = 'pl';
      ov.innerHTML = `
        <video class="pl-video" playsinline preload="auto"></video>
        <div class="pl-load" data-load><span class="pl-spin"></span><span data-loadt>Загрузка ${esc(f.name)}</span></div>
        <div class="pl-err" data-err hidden>
          <b>Не удалось загрузить файл</b>
          <span>${esc(f.name)} · ${bytes(f.size || 0)}</span>
          <button class="btn sm" data-dl>скачать</button>
        </div>
        <div class="pl-status" data-st>${esc(f.name)}</div>
        <div class="pl-bar" data-bar>
          <button class="pl-pp" data-pp aria-label="пуск пауза">${icon('play')}</button>
          <span class="pl-time" data-t>00:00 / 00:00</span>
          <span class="sld pl-seek"><i class="track"></i><i class="fill"></i><i class="knob"></i><input type="range" min="0" max="1000" step="1" value="0" aria-label="перемотка"></span>
        </div>
        <button class="pl-x" data-x aria-label="закрыть плеер">${icon('close')}</button>`;
      root.appendChild(ov);
      S.pl = ov;

      const v = ov.querySelector('video');
      const loadBox = ov.querySelector('[data-load]');
      const loadT = ov.querySelector('[data-loadt]');
      const errBox = ov.querySelector('[data-err]');
      const stEl = ov.querySelector('[data-st]');
      const pp = ov.querySelector('[data-pp]');
      const tEl = ov.querySelector('[data-t]');
      const seek = ov.querySelector('.pl-seek input');
      const fill = ov.querySelector('.pl-seek .fill');
      const knob = ov.querySelector('.pl-seek .knob');

      const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return ui.pad(Math.floor(s / 60)) + ':' + ui.pad(s % 60); };
      const clamp01 = x => Math.max(0, Math.min(1, x));
      const paintSeek = () => {
        const d = v.duration || 0;
        const p = d ? clamp01(v.currentTime / d) : 0;
        fill.style.width = (p * 100) + '%';
        knob.style.left = (p * 100) + '%';
        if (!seek.matches(':active')) seek.value = String(Math.round(p * 1000));
        tEl.textContent = fmt(v.currentTime) + ' / ' + fmt(d);
      };
      const setPP = on => { pp.innerHTML = on ? icon('pause') : icon('play'); };
      const showLoad = txt => { loadBox.hidden = false; if (txt) loadT.textContent = txt; };
      const hideLoad = () => { loadBox.hidden = true; };
      const fail = () => { ov.classList.add('bad'); hideLoad(); errBox.hidden = false; stEl.textContent = ''; };

      v.addEventListener('loadedmetadata', () => { hideLoad(); paintSeek(); v.play().catch(() => setPP(false)); });
      v.addEventListener('loadeddata', () => { hideLoad(); paintSeek(); });
      v.addEventListener('canplay', hideLoad);
      v.addEventListener('waiting', () => showLoad('Буферизация…'));
      v.addEventListener('playing', () => { hideLoad(); setPP(true); });
      v.addEventListener('play', () => setPP(true));
      v.addEventListener('pause', () => setPP(false));
      v.addEventListener('timeupdate', paintSeek);
      v.addEventListener('ended', () => { setPP(false); paintSeek(); });
      v.addEventListener('error', fail);
      v.addEventListener('stalled', () => showLoad());

      pp.addEventListener('click', () => { if (v.paused) v.play().catch(fail); else v.pause(); });
      v.addEventListener('click', () => { if (v.paused) v.play().catch(fail); else v.pause(); });
      seek.addEventListener('input', () => { if (v.duration) v.currentTime = (seek.value / 1000) * v.duration; paintSeek(); });
      errBox.querySelector('[data-dl]').addEventListener('click', () => ui.download(f.name, f.blob));
      ov.querySelector('[data-x]').addEventListener('click', () => closePlayer());

      v.src = url(f.blob);
      v.load();
      showLoad();
    }
    function closePlayer() {
      closeOverlay();
      hideSys(false);
      S.view = 'grid';
      shell();
    }

    async function add() {
      const p = await ui.pickFiles({ accept: 'image/*,video/*', multiple: true });
      if (!p.length) return;
      for (const f of p) {
        const vid = /video\//.test(f.type) || VID.test(f.name);
        const rec = { id: ui.uid(), kind: vid ? 'video' : 'image', name: f.name, mime: f.type || (vid ? 'video/mp4' : 'image/*'), blob: f, size: f.size, createdAt: Date.now(), source: 'device' };
        if (!vid && f.size && !/svg/.test(f.type)) {
          const d = await new Promise(res => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { res({ w: im.naturalWidth, h: im.naturalHeight }); URL.revokeObjectURL(u); }; im.onerror = () => { res(null); URL.revokeObjectURL(u); }; im.src = u; });
          if (d) Object.assign(rec, d);
        }
        await db.put('files', rec);
      }
      await load(); Shnuk.bus.emit('files'); shell();
    }
    async function dlSel() {
      const ids = [...S.sel]; if (!ids.length) return;
      const list = S.items.filter(p => ids.includes(p.id));
      if (list.length === 1) { ui.download(list[0].name, list[0].blob); return; }
      const parts = [];
      for (const f of list) parts.push({ name: f.name, data: new Uint8Array(await f.blob.arrayBuffer()) });
      ui.download('shnuk-media.zip', ui.zipStore(parts));
    }
    function remove(ids) {
      if (!ids.length) return;
      ui.confirm('Удалить файлы', `Будет удалено ${ids.length} ${plural(ids.length, ['файл', 'файла', 'файлов'])}. Сразу после удаления их можно вернуть.`, 'удалить', async () => {
        S.undo = S.items.filter(p => ids.includes(p.id));
        for (const id of ids) await db.del('files', id);
        S.sel.clear();
        await load(); Shnuk.bus.emit('files');
        if (S.view === 'view') { if (!S.items.length) shell(); else { S.i = Math.min(S.i, S.items.length - 1); viewer(); } }
        else shell();
      }, '#e10600');
    }

    load().then(shell);
    ctx.on('files', async () => { if (S.view === 'grid') { await load(); paint(); paintBar(); } });
    return {
      mode: 'close',
      back() {
        if (S.view === 'player') { closePlayer(); return true; }
        if (S.undo.length) {
          const back = S.undo; S.undo = [];
          (async () => { for (const p of back) await db.put('files', p); await load(); Shnuk.bus.emit('files'); shell(); })();
          return true;
        }
        if (S.view === 'view') { shell(); return true; }
        if (S.pick) { setPick(false); return true; }
        return false;
      }
    };
  },
  onBack(i) { return i.back(); }
});