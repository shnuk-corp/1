Shnuk.register({
  id: 'settings', name: 'Настройки',
  mount(root, ctx) {
    const { ui, db, sys, bus } = ctx;
    const { icon, esc, bytes, plural } = ui;
    const HERO = 'settings-hero.png';
    const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = { view: 'list', q: '' };

    const SEC = [
      { id: 'cards', name: 'Карточки и часы', icon: 'order', sub: 'Очередь карточек, слова или цифры, живые обои', banner: 'settings-cards-banner.png', items: [
        { id: 'cards', kind: 'cards', keys: 'карточки порядок очередь перетащить' },
        { id: 'clockset', kind: 'act', act: 'clock', label: 'Часы и обои', keys: 'часы обои слова цифры живые домики' }
      ] },
      { id: 'apps', name: 'Программы', icon: 'apps', sub: 'Что установлено в системе', banner: 'settings-apps-banner.png', items: [
        { id: 'apps', kind: 'apps', keys: 'программы приложения установлено удалить world shnukai ии' }
      ] },
      { id: 'store', name: 'Хранилище', icon: 'storage', sub: 'Объём, файлы, сброс', banner: 'settings-store-banner.png', items: [
        { id: 'usage', kind: 'usage', keys: 'память объём занято indexeddb' },
        { id: 'files', kind: 'act', act: 'files', label: 'Файловый менеджер', keys: 'файлы папки system downloads бэкап восстановление' },
        { id: 'reset', kind: 'act', act: 'reset', danger: true, label: 'Сброс системы', keys: 'сброс удалить стереть очистить' }
      ] },
      { id: 'about', name: 'О системе', icon: 'info', sub: 'Сборка и приветствие', banner: 'settings-about-banner.png', items: [
        { id: 'about', kind: 'about', keys: 'версия система shnukos сборка логотип' },
        { id: 'upd', kind: 'act', act: 'upd', label: 'Проверить обновления', keys: 'обновление проверить сборка' },
        { id: 'welcome', kind: 'act', act: 'welcome', label: 'Показать приветствие снова', keys: 'приветствие welcome первый запуск' }
      ] }
    ];

    function shell() {
      S.view = 'list'; ctx.nav('close');
      root.innerHTML = `<div class="ap">
        <div class="ap-body scroll" data-body></div>
        <div class="ap-find" data-find>
          <span class="find-field">${icon('search')}<input class="find-input" data-q type="text" placeholder="поиск по настройкам" value="${esc(S.q)}" aria-label="поиск по настройкам"></span>
        </div></div>`;
      const inp = root.querySelector('[data-q]');
      inp.addEventListener('input', () => { S.q = inp.value; list(); });
      list();
    }
    function navRow(s) {
      return `<button class="nav-i" data-sec="${s.id}"><span class="nav-ic">${icon(s.icon)}</span><span class="nav-main"><b>${esc(s.name)}</b><span>${esc(s.sub)}</span></span>${icon('chevR')}</button>`;
    }
    function list() {
      const body = root.querySelector('[data-body]'); if (!body) return;
      const q = S.q.trim().toLowerCase();
      if (q) {
        const hits = [];
        SEC.forEach(s => {
          if (s.name.toLowerCase().includes(q)) hits.push({ s, i: null });
          s.items.forEach(i => { if (`${i.label || ''} ${i.keys || ''} ${s.name}`.toLowerCase().includes(q)) hits.push({ s, i }); });
        });
        body.innerHTML = `<div class="set-list enter"><div class="sec">Найдено: ${hits.length}</div>${hits.length ? `<div class="group">${hits.map(h => h.i ? item(h.i, h.s.name) : `<button class="row" data-sec="${h.s.id}"><span class="row-ic">${icon(h.s.icon)}</span><span class="row-main"><span class="row-label">${esc(h.s.name)}</span><span class="row-sub">${esc(h.s.sub)}</span></span><span class="row-val">${icon('chevR')}</span></button>`).join('')}</div>` : `<div class="empty small">${icon('search')}<b>Ничего не найдено</b></div>`}</div>`;
        bind(body); fill();
        return;
      }
      body.innerHTML = `<div class="set-list enter">
        <button class="set-hero" data-sec="${SEC[0].id}">
          <span class="set-hero-media"><img src="${HERO}" alt="" data-fb="logo.png"></span>
          <span class="set-hero-t"><b>${esc(SEC[0].name)}</b><span>${esc(SEC[0].sub)}</span></span>
        </button>
        <div class="nav-list">${SEC.slice(1).map(navRow).join('')}</div>
        <p class="foot-note">Данные и сборка живут на устройстве.</p>
      </div>`;
      bind(body); fill();
    }
    function open(id, fromEl) {
      const s = SEC.find(x => x.id === id); if (!s) return;
      S.view = id; ctx.nav('back');
      const fb = `${s.banner === HERO ? '' : HERO + '|'}logo.png`;
      root.innerHTML = `<div class="ap"><div class="ap-body scroll" data-body>
        <div class="set-view enter">
          <div class="set-banner" data-banner>
            <img class="set-banner-img" src="${s.banner}" alt="" data-fb="${fb}">
            <span class="set-banner-blur" aria-hidden="true"><img src="${s.banner}" alt="" data-fb="${fb}"></span>
            <b class="set-banner-t">${esc(s.name)}</b>
          </div>
          <div class="group" data-items>${s.items.map(i => item(i)).join('')}</div>
        </div></div></div>`;
      bind(root.querySelector('[data-items]'));
      fill();
      if (fromEl) flip(fromEl, root.querySelector('[data-banner]'));
    }
    function flip(from, bn) {
      if (!from || !bn || reduce()) return;
      const fr = from.getBoundingClientRect(), br = bn.getBoundingClientRect();
      if (!fr.width || !br.width) return;
      const dx = fr.left - br.left, dy = fr.top - br.top;
      const sx = fr.width / br.width, sy = fr.height / br.height;
      bn.style.transition = 'none';
      bn.style.transformOrigin = 'top left';
      bn.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
      bn.style.filter = 'blur(18px)';
      bn.style.opacity = '.35';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        bn.style.transition = 'transform .52s cubic-bezier(.16,1,.3,1),filter .52s cubic-bezier(.16,1,.3,1),opacity .4s cubic-bezier(.16,1,.3,1)';
        bn.style.transform = ''; bn.style.filter = ''; bn.style.opacity = '';
      }));
    }
    function item(i, tag) {
      const t = tag ? `<span class="res-sec">${esc(tag)}</span>` : '';
      if (i.kind === 'cards') return `<div class="row col" data-item="cards"><span class="row-line"><span class="row-label">Порядок карточек</span></span><div class="ord-list inapp" data-ord></div>${t}</div>`;
      if (i.kind === 'apps') {
        const built = [{ id: 'ai', name: 'ShnukAI' }, { id: 'files', name: 'Файлы' }, { id: 'gallery', name: 'Галерея' }, { id: 'rec', name: 'Звукозапись' }, { id: 'settings', name: 'Настройки' }, { id: 'world', name: 'Shnuk World' }];
        return `<div data-item="apps"><div class="ac-list">
          ${built.map(a => `<div class="ac-row"><span class="ac-main"><b>${esc(a.name)}</b><span>системная программа</span></span><button class="ib" data-open="${a.id}" aria-label="открыть">${icon('play')}</button></div>`).join('')}
          ${sys.userApps.map(a => `<div class="ac-row"><span class="ac-main"><b>${esc(a.name)}</b><span>${esc(a.kind || 'html')} · v${a.version || 1} · ${esc(a.source || 'local')}</span></span><button class="ib" data-open="${a.id}" aria-label="открыть">${icon('play')}</button><button class="ib" data-pack="${a.id}" aria-label="скачать">${icon('download')}</button><button class="ib danger" data-rm="${a.id}" aria-label="удалить">${icon('trash')}</button></div>`).join('')}
        </div><button class="btn ghost block mt" data-world>${icon('world')}Shnuk World</button>${t}</div>`;
      }
      if (i.kind === 'usage') return `<div class="usage" data-item="usage"><span class="row-label">Занято в памяти</span><span class="usage-bar"><i data-fill></i></span><span class="row-sub" data-usage>…</span><div class="row-sub" data-counts>—</div>${t}</div>`;
      if (i.kind === 'about') return `<div class="row col" data-item="about">
        <div class="egg" data-egg role="button" tabindex="0" aria-label="логотип ShnukOS">
          <img class="egg-logo" src="shnuk-os-biglogo.png" alt="ShnukOS" data-fb="logo.png">
          <span class="egg-ball" data-ball hidden></span>
        </div>${t}</div>`;
      return `<button class="row${i.danger ? ' danger' : ''}" data-act="${i.act}" data-item="${i.id}"><span class="row-ic">${icon(i.danger ? 'trash' : 'chevR')}</span><span class="row-main"><span class="row-label">${esc(i.label)}</span>${i.sub ? `<span class="row-sub">${esc(i.sub)}</span>` : ''}${t}</span><span class="row-val">${icon('chevR')}</span></button>`;
    }
    function bind(scope) {
      if (!scope) return;
      scope.querySelectorAll('[data-sec]').forEach(b => b.addEventListener('click', () => {
        open(b.dataset.sec, b.classList.contains('set-hero') ? b.querySelector('.set-hero-media') : null);
      }));
      scope.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => sys.open(b.dataset.open)));
      scope.querySelectorAll('[data-pack]').forEach(b => b.addEventListener('click', () => sys.exportApp(b.dataset.pack)));
      scope.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => {
        const a = sys.userApps.find(x => x.id === b.dataset.rm);
        ui.confirm('Удалить программу', `«${a.name}» исчезнет из системы.`, 'удалить', async () => { await sys.remove(a.id); open('apps'); }, '#e10600');
      }));
      scope.querySelector('[data-world]')?.addEventListener('click', () => sys.open('world'));
      const ord = scope.querySelector('[data-ord]');
      if (ord) sys.buildOrderList(ord);
      bindEgg(scope);
    }
    function bindEgg(scope) {
      const egg = scope.querySelector('[data-egg]');
      if (!egg || egg.__bound) return;
      egg.__bound = true;
      const ball = egg.querySelector('[data-ball]');
      const R = 17, G = 2600;
      let raf = 0, live = false, t0 = 0, x = 0, y = 0, vx = 0, vy = 0, ori = null, to = 0;
      const onOri = e => { ori = { b: e.beta || 0, g: e.gamma || 0 }; };
      function step(now) {
        if (!live) return;
        const dt = Math.min(.032, Math.max(.004, (now - t0) / 1000)); t0 = now;
        const w = egg.clientWidth, h = egg.clientHeight;
        let gx = 0, gy = 1;
        if (ori) { const b = ori.b * Math.PI / 180, g = ori.g * Math.PI / 180; gx = Math.sin(g); gy = Math.cos(b); }
        vx += gx * G * dt; vy += gy * G * dt;
        vx *= .995; vy *= .995;
        x += vx * dt; y += vy * dt;
        if (x < R) { x = R; vx = Math.abs(vx) * .55; }
        if (x > w - R) { x = w - R; vx = -Math.abs(vx) * .55; }
        if (y > h - R) { y = h - R; vy = -Math.abs(vy) * .55; vx *= .98; }
        ball.style.transform = `translate(${(x - R).toFixed(1)}px,${(y - R).toFixed(1)}px)`;
        if (y < -R * 2) { found(); return; }
        raf = requestAnimationFrame(step);
      }
      function found() { end(); eggSheet(); }
      function end() {
        live = false;
        cancelAnimationFrame(raf); raf = 0;
        clearTimeout(to);
        ball.hidden = true;
        egg.classList.remove('on');
        window.removeEventListener('deviceorientation', onOri);
      }
      function eggSheet() {
        const el = document.createElement('div');
        el.innerHTML = `<img class="egg-img" src="egg.png" alt="" data-fb="logo.png"><div class="egg-t">НЕ ДАЛИ СОСИСКУ АНТИСЕПТИК</div>`;
        ui.sheet({ title: '', accent: '#e10600', body: el, actions: [{ label: 'понятно' }] });
      }
      const start = async () => {
        if (live) return;
        if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
          try { await DeviceOrientationEvent.requestPermission(); } catch (e) {}
        }
        window.addEventListener('deviceorientation', onOri);
        egg.classList.add('on');
        ball.hidden = false;
        x = egg.clientWidth / 2; y = -R; vx = 0; vy = 0;
        t0 = performance.now(); live = true;
        raf = requestAnimationFrame(step);
        to = setTimeout(() => { if (live) end(); }, 5000);
      };
      egg.addEventListener('click', start);
      egg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(); } });
    }
    async function fill() {
      const u = root.querySelector('[data-usage]');
      if (u) {
        let use = 0, q = 0;
        try { const e = await navigator.storage?.estimate?.(); if (e) { use = e.usage || 0; q = e.quota || 0; } } catch (e) {}
        u.textContent = q ? `${bytes(use)} из ${bytes(q)} · ${Math.max(.1, use / q * 100).toFixed(1)}%` : `${bytes(use)} записано`;
        const f = root.querySelector('[data-fill]'); if (f) f.style.width = q ? Math.max(1.5, use / q * 100) + '%' : '3%';
        const c = root.querySelector('[data-counts]');
        if (c) {
          const parts = [];
          for (const [st, lb] of [['files', 'файлы'], ['apps', 'программы'], ['notifications', 'уведомления'], ['settings', 'настройки']]) parts.push(`${lb}: ${await db.count(st)}`);
          c.textContent = parts.join(' · ');
        }
      }
    }
    const ACT = {
      files: () => sys.open('files'),
      clock: () => sys.openClockSheet(),
      reset: () => ui.confirm('Сброс системы', 'Файлы, программы, настройки и установленная сборка будут удалены. Система перезагрузится и установится заново.', 'стереть всё', async () => { await db.wipe(); try { await window.ShnukBoot?.purge?.(); } catch (e) {} location.reload(); }, '#e10600'),
      upd: async () => {
        const b = window.ShnukBoot; if (!b) return;
        const i = await b.recheck(); fill();
        if (i.mode === 'update') { sys.__upd = false; sys.offerUpdate(); }
        else ui.sheet({ title: i.mode === 'network' || i.mode === 'direct' ? 'Обновление недоступно' : 'Обновлений нет', accent: '#e10600', body: `<p class="sh-text">${i.mode === 'network' || i.mode === 'direct' ? 'Система запущена напрямую из файлов.' : 'Установлена последняя версия · сборка ' + b.short(i.installed)}</p>`, actions: [{ label: 'понятно' }] });
      },
      welcome: () => ui.confirm('Показать приветствие', 'При следующем запуске снова появится экран с иллюстрациями и кнопкой «Перейти в систему».', 'показать', async () => { await sys.set('welcomeDone', false); location.reload(); }, '#e10600')
    };
    root.addEventListener('click', e => {
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a && ACT[a]) ACT[a]();
    });
    ctx.on('apps', () => { if (S.view === 'apps') open('apps'); });
    ctx.on('order', () => {
      const ord = root.querySelector('[data-ord]');
      if (ord && !ord.classList.contains('dragging')) sys.buildOrderList(ord);
    });
    shell();
    return { mode: 'close', back() { if (S.view !== 'list') { shell(); return true; } if (S.q) { S.q = ''; const i = root.querySelector('[data-q]'); if (i) i.value = ''; list(); return true; } return false; } };
  },
  onBack(i) { return i.back(); }
});