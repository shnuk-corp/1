window.Shnuk = window.Shnuk || {};
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2, 9);
  const pad = n => String(n).padStart(2, '0');
  const MON = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  const DAY = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

  const P = {
    files:'<path d="M4 6H10L12 8H20V19H4Z"/><path d="M4 6H10L12 8H4Z" fill="currentColor" stroke="none"/>',
    gallery:'<rect x="4" y="5" width="16" height="14"/><path d="M4 16.5L9 11.5L13 15.5L16 12.5L20 16.5"/><circle cx="15.8" cy="9" r="1.7" fill="currentColor" stroke="none"/>',
    settings:'<path d="M4 7H20M4 12H20M4 17H20"/><rect x="6.6" y="5.4" width="3.2" height="3.2" fill="currentColor" stroke="none"/><rect x="14.2" y="10.4" width="3.2" height="3.2" fill="currentColor" stroke="none"/><rect x="9.4" y="15.4" width="3.2" height="3.2" fill="currentColor" stroke="none"/>',
    rec:'<rect x="9.2" y="3.4" width="5.6" height="10.4" rx="2.8"/><path d="M6 11.4C6 14.7 8.7 17.4 12 17.4C15.3 17.4 18 14.7 18 11.4M12 17.4V20.6M9 20.6H15"/>',
    world:'<circle cx="12" cy="12" r="8.2"/><path d="M12 3.8C8.6 7.4 8.6 16.6 12 20.2C15.4 16.6 15.4 7.4 12 3.8Z"/><path d="M3.8 12H20.2"/>',
    apps:'<rect x="4.5" y="4.5" width="6" height="6"/><rect x="13.5" y="4.5" width="6" height="6"/><rect x="4.5" y="13.5" width="6" height="6"/><rect x="13.5" y="13.5" width="6" height="6" fill="currentColor" stroke="none"/>',
    order:'<path d="M5 7H19M5 12H14M5 17H9"/><path d="M17 14V20M14.4 17.4L17 20L19.6 17.4"/>',
    home:'<path d="M5 11L12 4.4L19 11V20H5Z"/><path d="M10 20V14.6H14V20"/>',
    back:'<path d="M14.5 5.5L8 12L14.5 18.5"/>',
    close:'<path d="M6 6L18 18M18 6L6 18"/>',
    plus:'<path d="M12 5V19M5 12H19"/>',
    minus:'<path d="M5 12H19"/>',
    check:'<path d="M5 12.5L10 17.5L19 7"/>',
    chevR:'<path d="M9.5 5.5L16 12L9.5 18.5"/>',
    chevD:'<path d="M5.5 9.5L12 16L18.5 9.5"/>',
    chevU:'<path d="M5.5 14.5L12 8L18.5 14.5"/>',
    up:'<path d="M12 19V5M6.4 10.6L12 5L17.6 10.6"/>',
    down:'<path d="M12 5V19M6.4 13.4L12 19L17.6 13.4"/>',
    trash:'<path d="M5 7H19M9.5 7V4.8H14.5V7M7 7L8 20H16L17 7M10.4 10.5V16.5M13.6 10.5V16.5"/>',
    search:'<circle cx="11" cy="11" r="6.2"/><path d="M15.6 15.6L20 20"/>',
    download:'<path d="M12 4V14.6M7.4 10.4L12 15L16.6 10.4"/><path d="M5 15.6V19H19V15.6"/>',
    upload:'<path d="M12 15V4.4M7.4 9L12 4.4L16.6 9"/><path d="M5 15.6V19H19V15.6"/>',
    install:'<path d="M12 3.6V13M8 9.4L12 13.4L16 9.4"/><rect x="4.4" y="15.4" width="15.2" height="5"/>',
    archive:'<rect x="3.6" y="4.4" width="16.8" height="4.2"/><path d="M5 8.6V19.6H19V8.6"/><path d="M10.4 12.4H13.6"/>',
    play:'<path d="M8 5.2L19 12L8 18.8Z" fill="currentColor" stroke="none"/>',
    pause:'<rect x="6.8" y="5.2" width="3.6" height="13.6" fill="currentColor" stroke="none"/><rect x="13.6" y="5.2" width="3.6" height="13.6" fill="currentColor" stroke="none"/>',
    stop:'<rect x="6.5" y="6.5" width="11" height="11" fill="currentColor" stroke="none"/>',
    reset:'<path d="M4.6 10A8 8 0 0 1 18.2 6.8M19.4 14A8 8 0 0 1 5.8 17.2"/><path d="M18.2 2.8V6.8H14.2M5.8 21.2V17.2H9.8"/>',
    info:'<circle cx="12" cy="12" r="8.4"/><path d="M12 11V16.6"/><circle cx="12" cy="7.8" r="1.2" fill="currentColor" stroke="none"/>',
    image:'<rect x="4" y="4" width="16" height="16"/><circle cx="9.4" cy="9.4" r="1.9" fill="currentColor" stroke="none"/><path d="M4 16.8L9.6 11.8L13.4 15.4L16.2 12.8L20 16.4"/>',
    music:'<circle cx="7" cy="17.4" r="3"/><circle cx="17.6" cy="15.4" r="3"/><path d="M10 17.4V6.4L20.6 4.4V15.4"/>',
    file:'<path d="M7 3.5H14L18 7.5V20.5H7Z"/><path d="M14 3.5V7.5H18"/>',
    storage:'<rect x="4" y="4.6" width="16" height="5.6"/><rect x="4" y="13.8" width="16" height="5.6"/><circle cx="7.2" cy="7.4" r="1.1" fill="currentColor" stroke="none"/><circle cx="7.2" cy="16.6" r="1.1" fill="currentColor" stroke="none"/>',
    sun:'<circle cx="12" cy="12" r="3.8"/><path d="M12 3.5V6M12 18V20.5M3.5 12H6M18 12H20.5M6 6L7.8 7.8M16.2 16.2L18 18M18 6L16.2 7.8M7.8 16.2L6 18"/>',
    moon:'<path d="M19.2 14.2A8.2 8.2 0 1 1 9.8 4.8A6.6 6.6 0 0 0 19.2 14.2Z"/>',
    bell:'<path d="M6.4 16V11A5.6 5.6 0 0 1 17.6 11V16L19.6 18H4.4Z"/><path d="M10.4 20.4H13.6"/>',
    eye:'<path d="M2.6 12C5 7.6 8.4 5.6 12 5.6C15.6 5.6 19 7.6 21.4 12C19 16.4 15.6 18.4 12 18.4C8.4 18.4 5 16.4 2.6 12Z"/><circle cx="12" cy="12" r="3"/>',
    save:'<path d="M4.4 4.4H16L19.6 8V19.6H4.4Z"/><rect x="8" y="4.4" width="8" height="5"/><rect x="8" y="13" width="8" height="6.6"/>',
    edit:'<path d="M5 19L5.7 15.9L15.9 5.7L18.3 8.1L8.1 18.3Z"/><path d="M14.3 7.3L16.7 9.7"/>',
    clock:'<circle cx="12" cy="12" r="8.4"/><path d="M12 7.2V12L15.4 14"/>',
    grip:'<circle cx="9" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.3" fill="currentColor" stroke="none"/>'
  };
  const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${P[n] || P.info}</svg>`;
  const isDark = () => document.documentElement.dataset.theme === 'dark';
  const appIcon = (name, data) => data
    ? `<img class="apic" src="${data}" alt="" draggable="false">`
    : `<img class="apic" src="${isDark() ? name + '-dark.png' : name + '.png'}" alt="" draggable="false" data-icon="${name}" data-fb="${isDark() ? name + '.png' : ''}">`;

  document.addEventListener('error', e => {
    const t = e.target;
    if (!t || t.tagName !== 'IMG') return;
    const list = String(t.dataset.fb || '').split('|').filter(Boolean);
    const next = list.shift();
    if (next) { t.dataset.fb = list.join('|'); t.src = next; return; }
    if (t.classList.contains('apic')) {
      const n = t.dataset.icon || 'info';
      const w = document.createElement('span');
      w.className = 'apic apic-fb';
      w.innerHTML = icon(P[n] ? n : 'info');
      t.replaceWith(w);
    } else if (t.dataset.wc !== undefined) t.classList.add('miss');
  }, true);

  /* ---------- тёмные варианты фонов ---------- */
  const imgCache = new Map();
  function pickImg(base) {
    if (!isDark()) return Promise.resolve(base);
    if (imgCache.has(base)) return Promise.resolve(imgCache.get(base));
    const dark = base.replace(/\.png$/i, '-dark.png');
    return new Promise(res => {
      const im = new Image();
      im.onload = () => { imgCache.set(base, dark); res(dark); };
      im.onerror = () => { imgCache.set(base, base); res(base); };
      im.src = dark;
    });
  }

  /* ---------- системные кнопки: морфинг крестик ⇄ стрелка ---------- */
  const GM_CHEV = [14.6, 5.4, 8.2, 12, 8.2, 12, 14.6, 18.6];
  const GM_X = [17.4, 6.6, 6.6, 17.4, 6.6, 6.6, 17.4, 17.4];
  const gmPath = a => `M${(+a[0]).toFixed(2)} ${(+a[1]).toFixed(2)}L${(+a[2]).toFixed(2)} ${(+a[3]).toFixed(2)}M${(+a[4]).toFixed(2)} ${(+a[5]).toFixed(2)}L${(+a[6]).toFixed(2)} ${(+a[7]).toFixed(2)}`;
  const calmSys = () => { const os = $('os'); return (os && os.dataset.motion === 'off') || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  function gmSet(btn, arr) {
    const p = btn && btn.querySelector('.gm-p');
    if (!p) return;
    btn.__gm = arr.slice();
    p.setAttribute('d', gmPath(arr));
  }
  function gmMorph(btn, toX) {
    const p = btn && btn.querySelector('.gm-p');
    if (!p) return;
    const target = toX ? GM_X : GM_CHEV;
    cancelAnimationFrame(btn.__gmr); btn.__gmr = 0;
    if (calmSys()) { gmSet(btn, target); return; }
    const from = (btn.__gm || GM_CHEV).slice();
    const D = 340, t0 = performance.now();
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const step = now => {
      const k = Math.min(1, (now - t0) / D), e = ease(k);
      p.setAttribute('d', gmPath(from.map((v, i) => v + (target[i] - v) * e)));
      if (k < 1) btn.__gmr = requestAnimationFrame(step);
      else { btn.__gm = target.slice(); btn.__gmr = 0; }
    };
    btn.__gmr = requestAnimationFrame(step);
  }
  function mountSysIcons() {
    const f = $('fsBtn'), b = $('backBtn');
    if (f && !f.querySelector('[data-s]')) f.innerHTML =
      `<svg class="ic" data-s="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="miter" aria-hidden="true"><path d="M4 9.2V4h5.2M14.8 4H20v5.2M20 14.8V20h-5.2M9.2 20H4v-5.2"/></svg>` +
      `<svg class="ic" data-s="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="miter" aria-hidden="true"><path d="M9.2 4v5.2H4M20 9.2h-5.2V4M14.8 20v-5.2H20M4 14.8h5.2V20"/></svg>`;
    if (b && !b.querySelector('.gm')) b.innerHTML = `<svg class="gm" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="gm-p" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d=""/></svg>`;
    if (b && !b.__gm) gmSet(b, GM_CHEV);
  }

  let backHideT = 0;
  function showBack(on) {
    const b = $('backBtn');
    clearTimeout(backHideT);
    if (on) {
      const wasHidden = b.hidden;
      b.hidden = false;
      if (wasHidden) b.__noanim = true;
      void b.offsetWidth;
      requestAnimationFrame(() => b.classList.remove('away'));
    } else {
      b.classList.add('away');
      backHideT = setTimeout(() => { if (b.classList.contains('away')) b.hidden = true; }, 430);
    }
  }
  function setBack(mode) {
    const b = $('backBtn');
    const m = mode === 'back' ? 'back' : 'close';
    const changed = b.dataset.mode !== m;
    b.dataset.mode = m;
    b.setAttribute('aria-label', m === 'back' ? 'назад' : 'закрыть программу');
    if (changed) {
      if (b.__noanim) gmSet(b, m === 'close' ? GM_X : GM_CHEV);
      else gmMorph(b, m === 'close');
    }
    b.__noanim = false;
  }

  /* ---------- db ---------- */
  const DB = (() => {
    const NAME = 'shnuk2', VER = 1;
    const KEY = { settings: 'key', files: 'id', apps: 'id', notifications: 'id', system: 'key' };
    let idb = null, mem = null, soft = false;
    const DEF = {
      theme: 'light', haptics: true, brightness: 1, motion: true, blur: true, round: true,
      words: true, seconds: true, volume: .7, appVol: {},
      welcomeDone: false, realNotify: true,
      cardOrder: ['files', 'gallery', 'settings', 'rec', 'world', 'apps'],
      wall: 'video', keep: true
    };
    function fallback() { soft = true; mem = {}; Object.keys(KEY).forEach(k => mem[k] = new Map()); }
    function up(d) { Object.keys(KEY).forEach(n => { if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: KEY[n] }); }); }
    function open() {
      return new Promise(res => {
        if (!('indexedDB' in window)) { fallback(); return res(); }
        let r; try { r = indexedDB.open(NAME, VER); } catch (e) { fallback(); return res(); }
        r.onupgradeneeded = e => up(e.target.result);
        r.onsuccess = e => {
          const d = e.target.result;
          if (Object.keys(KEY).some(n => !d.objectStoreNames.contains(n))) {
            const ver = d.version + 1;
            try { d.close(); } catch (x) {}
            let r2; try { r2 = indexedDB.open(NAME, ver); } catch (x) { fallback(); return res(); }
            r2.onupgradeneeded = ev => up(ev.target.result);
            r2.onsuccess = ev => { idb = ev.target.result; idb.onversionchange = () => { try { idb.close(); } catch (x) {} }; res(); };
            r2.onerror = () => { fallback(); res(); };
            r2.onblocked = () => { fallback(); res(); };
            return;
          }
          idb = d; idb.onversionchange = () => { try { idb.close(); } catch (x) {} }; res();
        };
        r.onerror = () => { fallback(); res(); };
        r.onblocked = () => { fallback(); res(); };
      });
    }
    function tx(s, m, fn) {
      return new Promise((res, rej) => {
        const t = idb.transaction(s, m); const r = fn(t.objectStore(s));
        t.oncomplete = () => res(r && 'result' in r ? r.result : undefined);
        t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
      });
    }
    return {
      DEF, open, get soft() { return soft; },
      async get(s, k) { return soft ? mem[s].get(k) : tx(s, 'readonly', o => o.get(k)); },
      async all(s) { return soft ? [...mem[s].values()] : tx(s, 'readonly', o => o.getAll()); },
      async put(s, v) { if (soft) mem[s].set(v[KEY[s]], v); else await tx(s, 'readwrite', o => o.put(v)); return v; },
      async del(s, k) { if (soft) mem[s].delete(k); else await tx(s, 'readwrite', o => o.delete(k)); },
      async clear(s) { if (soft) mem[s].clear(); else await tx(s, 'readwrite', o => o.clear()); },
      async count(s) { return soft ? mem[s].size : tx(s, 'readonly', o => o.count()); },
      async wipe() { for (const s of Object.keys(KEY)) await this.clear(s); },
      async dump() { const o = {}; for (const s of Object.keys(KEY)) { if (s === 'system') continue; o[s] = await this.all(s); } return o; },
      async restore(data, mode) {
        const st = data?.stores || data; let n = 0;
        for (const s of Object.keys(KEY)) {
          if (s === 'system' || !Array.isArray(st[s])) continue;
          if (mode === 'replace') await this.clear(s);
          for (const row of st[s]) { if (row && row[KEY[s]] !== undefined) { await this.put(s, row); n++; } }
        }
        return n;
      }
    };
  })();

  const bus = (() => {
    const m = {};
    return { on(e, f) { (m[e] = m[e] || new Set()).add(f); return () => m[e].delete(f); }, emit(e, d) { (m[e] || []).forEach(f => { try { f(d); } catch (x) { console.error(x); } }); } };
  })();

  const sound = { play() {}, preload() {}, ensure() { return true; } };
  const haptic = (p = 8) => { try { if (sys.cfg.haptics) navigator.vibrate?.(p); } catch (e) {} };

  /* ---------- время ---------- */
  const fmtTime = (d, sec) => ({ t: `${pad(d.getHours())}:${pad(d.getMinutes())}`, s: sec ? pad(d.getSeconds()) : '', suf: '' });
  const NUMW = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const TENW = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
  const HOURW = ['twelve','one','two','three','four','five','six','seven','eight','nine','ten','eleven'];
  const numWord = n => n < 20 ? NUMW[n] : TENW[Math.floor(n / 10)] + (n % 10 ? '-' + NUMW[n % 10] : '');
  const wordClock = d => {
    const m = d.getMinutes(), h = HOURW[d.getHours() % 12];
    return { a: m === 0 ? "It's exactly" : "It's " + numWord(m), b: h };
  };
  const dateLong = d => `${cap(DAY[d.getDay()])}, ${d.getDate()} ${MON[d.getMonth()]}`;
  const dateShort = ts => { const d = new Date(ts); return `${d.getDate()} ${MON[d.getMonth()].slice(0, 3)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const ago = ts => { const s = Math.max(0, (Date.now() - ts) / 1000); if (s < 60) return 'только что'; if (s < 3600) return Math.floor(s / 60) + ' мин назад'; if (s < 86400) return Math.floor(s / 3600) + ' ч назад'; return dateShort(ts); };
  const plural = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f[2]; if (b > 1 && b < 5) return f[1]; if (b === 1) return f[0]; return f[2]; };
  const bytes = n => { if (!n && n !== 0) return '—'; const u = ['Б', 'КБ', 'МБ', 'ГБ']; let i = 0; while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; } return `${n >= 10 || i === 0 ? Math.round(n) : n.toFixed(1)} ${u[i]}`; };
  const dur = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };

  /* ---------- sheets ---------- */
  let topSheet = null;
  function sheet({ title, body, actions = [], accent, onClose }) {
    topSheet?.close(true);
    const wrap = document.createElement('div');
    wrap.className = 'sh-wrap';
    if (accent) wrap.style.setProperty('--accent', accent);
    wrap.innerHTML = `<div class="sh-scrim"></div><div class="sh" role="dialog" aria-modal="true">
      <div class="sh-head"><span class="sh-t">${esc(title)}</span><button class="sh-x" data-x aria-label="закрыть">${icon('close')}</button></div>
      <div class="sh-body scroll"></div>${actions.length ? '<div class="sh-foot"></div>' : ''}</div>`;
    const bodyEl = wrap.querySelector('.sh-body');
    if (typeof body === 'string') bodyEl.innerHTML = body; else if (body) bodyEl.appendChild(body);
    let closed = false;
    const born = performance.now();
    const GRACE = 460;
    const close = fast => {
      if (closed) return; closed = true; topSheet = null;
      if (fast) wrap.remove(); else { wrap.classList.add('out'); setTimeout(() => wrap.remove(), 340); }
      onClose?.();
    };
    actions.forEach(a => {
      const b = document.createElement('button');
      b.className = 'btn' + (a.kind ? ' ' + a.kind : '');
      b.textContent = a.label;
      b.addEventListener('click', () => a.fn ? a.fn(close) : close());
      wrap.querySelector('.sh-foot').appendChild(b);
    });
    wrap.querySelector('[data-x]').addEventListener('click', () => close());
    wrap.querySelector('.sh-scrim').addEventListener('click', () => { if (performance.now() - born < GRACE) return; close(); });
    const panel = wrap.querySelector('.sh');
    let sy = null, drag = false;
    panel.addEventListener('pointerdown', e => {
      if (performance.now() - born < GRACE) return;
      if (e.target.closest('button,input,textarea,select,.sld,.ck-row,.egg,.rp-wave,.vp,.wd-pick,.wd-text')) return;
      sy = e.clientY; drag = false;
    });
    panel.addEventListener('pointermove', e => {
      if (sy === null) return;
      const dy = e.clientY - sy;
      if (!drag) { if (dy < 12) return; if (bodyEl.scrollTop > 0) { sy = null; return; } drag = true; panel.style.transition = 'none'; }
      panel.style.transform = `translateY(${Math.max(0, dy)}px)`;
    });
    const end = e => {
      if (sy === null) return;
      const dy = e.clientY - sy; sy = null;
      panel.style.transition = ''; panel.style.transform = '';
      if (drag && dy > 86) close();
      drag = false;
    };
    panel.addEventListener('pointerup', end); panel.addEventListener('pointercancel', end);
    $('sheets').appendChild(wrap);
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('on')));
    topSheet = { close };
    return { close, body: bodyEl };
  }
  const confirm = (title, text, label, fn, accent) => sheet({ title, accent, body: `<p class="sh-text">${esc(text)}</p>`, actions: [{ label: 'отмена', kind: 'ghost' }, { label, fn: c => { c(); fn(); } }] });

  const slider = (key, min, max, step, val) => `<span class="sld" data-sld="${key}"><i class="track"></i><i class="fill"></i><i class="knob"></i><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${esc(key)}"></span>`;
  function bindSlider(el, onIn, onEnd) {
    if (!el) return;
    const i = el.querySelector('input'), f = el.querySelector('.fill'), k = el.querySelector('.knob');
    const paint = v => { const p = (v - +i.min) / (+i.max - +i.min) * 100; f.style.width = p + '%'; k.style.left = p + '%'; };
    paint(+i.value);
    i.addEventListener('input', () => { paint(+i.value); onIn?.(+i.value); });
    i.addEventListener('change', () => onEnd?.(+i.value));
    el._sync = v => { if (document.activeElement !== i) { i.value = v; paint(v); } };
  }
  function download(name, data, type) {
    const b = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 6000);
  }
  function pickFiles({ accept = '', multiple = false } = {}) {
    return new Promise(res => {
      const i = document.createElement('input');
      i.type = 'file'; i.accept = accept; i.multiple = multiple;
      i.style.cssText = 'position:fixed;left:-9999px;top:-9999px';
      document.body.appendChild(i);
      let done = false;
      const fin = l => { if (done) return; done = true; i.remove(); res(l); };
      i.addEventListener('change', () => fin([...(i.files || [])]));
      window.addEventListener('focus', () => setTimeout(() => { if (!done && !i.files?.length) fin([]); }, 800), { once: true });
      i.click();
    });
  }
  const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
  const unb64 = (s, mime) => { const b = atob(s); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: mime || 'application/octet-stream' }); };

  const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zipStore(list) {
    const enc = new TextEncoder(), parts = [], cent = []; let off = 0;
    const d = new Date();
    const tm = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() / 2)) & 65535;
    const dt = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 65535;
    list.forEach(e => {
      const n = enc.encode(e.name), b = e.data, c = crc32(b);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, c, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true);
      h.setUint16(26, n.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), n, b);
      const q = new DataView(new ArrayBuffer(46));
      q.setUint32(0, 0x02014b50, true); q.setUint16(4, 20, true); q.setUint16(6, 20, true); q.setUint16(8, 0x0800, true); q.setUint16(10, 0, true);
      q.setUint16(12, tm, true); q.setUint16(14, dt, true); q.setUint32(16, c, true); q.setUint32(20, b.length, true); q.setUint32(24, b.length, true);
      q.setUint16(28, n.length, true); q.setUint32(42, off, true);
      cent.push(new Uint8Array(q.buffer), n);
      off += 30 + n.length + b.length;
    });
    let cs = 0; cent.forEach(x => cs += x.length);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, list.length, true); e.setUint16(10, list.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cent, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }
  async function zipRead(blob) {
    const b = new Uint8Array(await blob.arrayBuffer()), dv = new DataView(b.buffer);
    let eo = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eo = i; break; }
    if (eo < 0) throw new Error('это не zip-архив');
    const n = dv.getUint16(eo + 10, true); let p = dv.getUint32(eo + 16, true);
    const dec = new TextDecoder(), out = [];
    for (let i = 0; i < n; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const meth = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), us = dv.getUint32(p + 24, true);
      const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      const name = dec.decode(b.subarray(p + 46, p + 46 + nl));
      const st = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
      const raw = b.subarray(st, st + cs);
      let data;
      if (meth === 0) data = raw.slice();
      else if (meth === 8 && typeof DecompressionStream !== 'undefined') data = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      else throw new Error('сжатие ' + meth + ' не поддерживается');
      if (!name.endsWith('/')) out.push({ name, data, size: us });
      p += 46 + nl + el + cl;
    }
    return out;
  }

  /* ---------- карточки ---------- */
  const CARDS = {
    files:    { id: 'files',    app: 'files',    title: 'Файловый менеджер', sub: 'Управляйте хранилищем ShnukOS', img: 'files.png',    accent: '#e10600', icon: 'files' },
    gallery:  { id: 'gallery',  app: 'gallery',  title: 'Галерея',            sub: 'Снимки и видео системы',        img: 'photos.png',   accent: '#e10600', icon: 'gallery' },
    settings: { id: 'settings', app: 'settings', title: 'Настройки',          sub: 'Система под ваш вкус',          img: 'settings.png', accent: '#e10600', icon: 'settings' },
    rec:      { id: 'rec',      app: 'rec',      title: 'Звукозапись',        sub: 'Пишите голос и звук вокруг',    img: 'rec.png',      accent: '#e10600', icon: 'rec' },
    world:    { id: 'world',    app: 'world',    title: 'Shnuk World',        sub: 'Каталог программ сообщества',   img: 'world.png',    accent: '#e10600', icon: 'world' },
    apps:     { id: 'apps',     app: 'world',    title: 'Мои программы',      sub: 'Установлено из Shnuk World',    img: 'world.png',    accent: '#e10600', icon: 'apps', list: true }
  };
  const ORDER_CARD = { id: 'order', title: 'Порядок карточек', accent: '#e10600', icon: 'order' };
  const HOME_CARD = { id: 'home', accent: '#e10600', icon: 'home' };
  const WALLS = [
    { id: 'video', name: 'Живые', media: 'video' },
    { id: 'wall1', name: 'Домики', media: 'wall1.png' },
    { id: 'wall2', name: 'ShnukOS1', media: 'wall2.png' }
  ];

  const REG = {};
  const register = d => { REG[d.id] = Object.assign(REG[d.id] || {}, d); };

  const sys = Shnuk.sys = {
    cfg: {}, active: null, inst: null, win: null, userApps: [],
    card: 'home', cards: [], booted: false, revealed: false, fs: false, pseudoFs: false, fsAuto: false
  };
  Shnuk.register = register;
  Shnuk.ui = { icon, appIcon, esc, uid, pad, clamp, bytes, ago, dateShort, dateLong, plural, dur, sheet, confirm, slider, bindSlider, download, pickFiles, b64, unb64, zipStore, zipRead, sound, haptic, isDark, wordClock };
  Shnuk.db = DB; Shnuk.bus = bus;

  sys.set = async (k, v, live) => {
    sys.cfg[k] = v;
    apply(k, v);
    bus.emit('cfg', { k, v });
    if (!live) await DB.put('settings', { key: k, value: v });
  };
  sys.persist = k => DB.put('settings', { key: k, value: sys.cfg[k] });
  sys.appVolume = async (id, v) => { const m = { ...(sys.cfg.appVol || {}) }; m[id] = clamp(v, 0, 1); await sys.set('appVol', m); };

  function apply(k, v) {
    const os = $('os');
    switch (k) {
      case 'theme': {
        const t = v === 'dark' ? 'dark' : 'light';
        document.documentElement.dataset.theme = t;
        try { localStorage.setItem('shnuk2-theme', t); } catch (e) {}
        imgCache.clear(); toneCache.clear();
        metaColor(); renderOrder();
        if (sys.booted) {
          Wall.apply();
          refreshBg();
          if (!$('welcome').hidden) Welcome.refresh();
        }
        bus.emit('theme', t);
        break;
      }
      case 'brightness': os.style.setProperty('--dim', String((1 - v) * .7)); break;
      case 'motion': os.dataset.motion = v ? 'on' : 'off'; if (!v) paintFaces(); break;
      case 'blur': os.dataset.blur = v ? 'on' : 'off'; break;
      case 'round': os.dataset.round = v ? 'on' : 'off'; break;
      case 'words': case 'seconds': tick(); break;
      case 'wall': Wall.apply(); break;
      case 'cardOrder': buildDeck(); break;
    }
  }
  function metaColor() {
    const m = document.querySelector('meta[name="theme-color"]');
    if (!m) return;
    const dark = isDark();
    const stat = $('deck').dataset.wall === 'static';
    m.setAttribute('content', sys.active ? (dark ? '#0b0b0c' : '#ffffff') : sys.card === 'order' ? (dark ? '#0f0f10' : '#ffffff') : stat ? (dark ? '#0b0b0c' : '#f2f3f6') : '#070708');
  }

  /* ---------- клавиатура ---------- */
  const vv = window.visualViewport;
  let kbH = 0;
  function kbCalc() {
    if (!vv) return 0;
    const h = Math.round(window.innerHeight - vv.height - vv.offsetTop);
    return h > 60 ? h : 0;
  }
  function kbApply() {
    const h = kbCalc();
    if (h === kbH) return;
    kbH = h;
    document.documentElement.style.setProperty('--kb', h + 'px');
    bus.emit('keyboard', h);
  }
  if (vv) { vv.addEventListener('resize', kbApply); vv.addEventListener('scroll', kbApply); }
  window.addEventListener('resize', kbApply);
  document.addEventListener('focusin', e => {
    const t = e.target;
    if (!t || !/^(input|textarea|select)$/i.test(t.tagName || '') || t.readOnly) return;
    setTimeout(() => {
      kbApply();
      try { t.scrollIntoView({ block: 'center', behavior: sys.cfg.motion === false ? 'auto' : 'smooth' }); } catch (err) {}
    }, 320);
  });
  document.addEventListener('focusout', () => setTimeout(kbApply, 80));
  sys.kbHeight = () => kbH;

  /* ---------- статус-индикаторы: часы слева, батарея справа, только в полном экране ---------- */
  const toneCache = new Map();
  let statSeq = 0;
  function imgTone(url, fallback) {
    if (!url) return Promise.resolve(fallback);
    if (toneCache.has(url)) return Promise.resolve(toneCache.get(url));
    return new Promise(res => {
      const im = new Image();
      im.onload = () => {
        try {
          const c = document.createElement('canvas'); c.width = 24; c.height = 8;
          const g = c.getContext('2d', { willReadFrequently: true });
          g.drawImage(im, 0, 0, im.naturalWidth, Math.max(1, Math.round(im.naturalHeight * .14)), 0, 0, 24, 8);
          const d = g.getImageData(0, 0, 24, 8).data;
          let s = 0;
          for (let i = 0; i < d.length; i += 4) s += .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2];
          const tone = (s / (d.length / 4) / 255) > .55 ? 'dark' : 'light';
          toneCache.set(url, tone); res(tone);
        } catch (e) { toneCache.set(url, fallback); res(fallback); }
      };
      im.onerror = () => { toneCache.set(url, fallback); res(fallback); };
      im.src = url;
    });
  }
  function updateStatus() {
    const seq = ++statSeq;
    const os = $('os');
    const applyTone = t => { if (seq === statSeq) os.dataset.statTone = t; };
    const dark = isDark();
    if (!$('welcome').hidden) return applyTone(dark ? 'light' : 'dark');
    if (sys.active) {
      if (os.dataset.onwhite === 'on') return applyTone('dark');
      if (sys.active === 'rec') return applyTone('dark');
      return applyTone(dark ? 'light' : 'dark');
    }
    const c = sys.cards[active];
    if (!c) return applyTone(dark ? 'light' : 'dark');
    if (c.id === 'order') return applyTone(dark ? 'light' : 'dark');
    if (c.id === 'home') {
      if (Wall.isStatic()) {
        const m = /url\(["']?(.+?)["']?\)/.exec($('bgVid').style.backgroundImage || '');
        imgTone(m ? m[1] : '', dark ? 'light' : 'dark').then(applyTone);
        return;
      }
      return applyTone('light');
    }
    pickImg(c.img).then(url => imgTone(url, 'light')).then(applyTone);
  }

  /* Батарея — картинка своей ступени заряда (80…51 → battery-80 и т.д.).
     Число без обводки стоит по центру видимого корпуса картинки, а часы
     слева подтягиваются к той же оптической линии: смещение корпуса
     батарейки относительно её рамки применяется и к тексту часов. */
  const BATT_STEPS = [5, 10, 20, 30, 50, 80, 90, 100];
  const battStep = lvl => BATT_STEPS.find(s => s >= lvl) || 100;
  function battBody(img) {
    try {
      const w = img.naturalWidth, h = img.naturalHeight;
      if (!w || !h) return null;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, w, h).data;
      const top = new Int32Array(w).fill(h), bot = new Int32Array(w).fill(-1);
      let minX = w, maxX = -1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (d[(y * w + x) * 4 + 3] > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < top[x]) top[x] = y;
            if (y > bot[x]) bot[x] = y;
          }
        }
      }
      if (maxX < minX) return null;
      let mh = 0;
      for (let x = minX; x <= maxX; x++) mh = Math.max(mh, bot[x] - top[x] + 1);
      let a = maxX, b = minX, t = h, u = -1;
      for (let x = minX; x <= maxX; x++) {
        if (bot[x] - top[x] + 1 >= mh * .7) {
          if (x < a) a = x;
          if (x > b) b = x;
          if (top[x] < t) t = top[x];
          if (bot[x] > u) u = bot[x];
        }
      }
      if (b < a || u < t) return null;
      return { cx: (a + b + 1) / 2 / w, cy: (t + u + 1) / 2 / h };
    } catch (e) { return null; }
  }
  function inkShift(node) {
    try {
      if (!node) return 0;
      const cs = getComputedStyle(node);
      const fs = parseFloat(cs.fontSize);
      if (!fs) return 0;
      const g = document.createElement('canvas').getContext('2d');
      g.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      g.textBaseline = 'alphabetic';
      const m = g.measureText(node.textContent || '100');
      const A = m.fontBoundingBoxAscent, D = m.fontBoundingBoxDescent;
      const ia = m.actualBoundingBoxAscent, id = m.actualBoundingBoxDescent;
      if (![A, D, ia, id].every(Number.isFinite)) return 0;
      const baseline = (fs - (A + D)) / 2 + A;
      return fs / 2 - (baseline - (ia - id) / 2);
    } catch (e) { return 0; }
  }
  function mountBattery() {
    const el = $('statBatt');
    const clock = $('statClock');
    const clockText = clock && (clock.querySelector('[data-clocktext]') || clock);
    const body = el && el.querySelector('.sb-body');
    const img = el && el.querySelector('[data-bimg]');
    const lead = el && el.querySelector('[data-bp]');
    let metrics = null, cur = '';
    const place = () => {
      let imgDy = 0;
      if (el && body) {
        const W = body.clientWidth, H = body.clientHeight;
        if (W && H) {
          let dx = 0, dy = inkShift(lead);
          if (el.classList.contains('imgok') && img && img.naturalWidth) {
            const w = img.naturalWidth, h = img.naturalHeight;
            const s = Math.min(W / w, H / h), dw = w * s, dh = h * s;
            const ox = (W - dw) / 2, oy = (H - dh) / 2;
            if (metrics) {
              dx += ox + metrics.cx * dw - W / 2;
              imgDy = oy + metrics.cy * dh - H / 2;
              dy += imgDy;
            }
          }
          el.style.setProperty('--num-dx', dx.toFixed(2) + 'px');
          el.style.setProperty('--num-dy', dy.toFixed(2) + 'px');
        }
      }
      /* часы встают на ту же линию, что и корпус индикатора заряда */
      if (clock) clock.style.setProperty('--clock-dy', (inkShift(clockText) + imgDy).toFixed(2) + 'px');
    };
    if (el && img) {
      BATT_STEPS.forEach(s => { const im = new Image(); im.decoding = 'async'; im.src = `battery-${s}.png`; });
      img.addEventListener('load', () => { metrics = battBody(img); el.classList.add('imgok'); place(); });
      img.addEventListener('error', () => { el.classList.remove('imgok'); metrics = null; place(); });
    }
    if (window.ResizeObserver) {
      try {
        const ro = new ResizeObserver(place);
        if (body) ro.observe(body);
        if (clock) ro.observe(clock);
      } catch (e) {}
    }
    bus.on('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place).catch(() => {});
    if (el && navigator.getBattery) {
      navigator.getBattery().then(b => {
        const paint = () => {
          const lvl = clamp(Math.round(b.level * 100), 0, 100);
          el.style.setProperty('--lvl', lvl + '%');
          if (lead) lead.textContent = String(lvl);
          const src = `battery-${battStep(lvl)}.png`;
          if (img && src !== cur) { cur = src; el.classList.remove('imgok'); img.src = src; }
          el.dataset.ok = '1';
          place();
        };
        b.addEventListener('levelchange', paint);
        b.addEventListener('chargingchange', paint);
        paint();
      }).catch(() => {});
    }
    place();
  }
  function mountStatus() {
    mountBattery();
    new MutationObserver(updateStatus).observe($('os'), { attributes: true, attributeFilter: ['data-onwhite', 'data-app', 'data-inApp'] });
    bus.on('theme', updateStatus);
    bus.on('cfg', updateStatus);
    updateStatus();
  }

  /* ---------- обои ---------- */
  const Wall = (() => {
    let a = null, b = null, timer = 0, fading = false, rolling = false, want = false;
    let lastT = -1, lastAt = 0, fails = 0, rebuildAt = 0;
    const host = () => $('bgVid');
    const isStatic = () => $('deck').dataset.wall === 'static';
    const src = () => {
      const land = $('os').dataset.orient === 'landscape';
      const base = land ? 'wall-horizontal.mp4' : 'wall.mp4';
      return isDark() ? base.replace(/\.mp4$/i, '-dark.mp4') : base;
    };
    const fbSrc = () => {
      const land = $('os').dataset.orient === 'landscape';
      return land ? 'wall-horizontal.mp4' : 'wall.mp4';
    };
    function mk() {
      const v = document.createElement('video');
      v.muted = true; v.defaultMuted = true; v.setAttribute('muted', '');
      v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
      v.preload = 'auto'; v.loop = false; v.decoding = 'async';
      try { v.disablePictureInPicture = true; } catch (e) {}
      v.dataset.fb = isDark() ? fbSrc() : '';
      v.addEventListener('ended', () => { if (a === v) roll(); });
      v.addEventListener('error', () => {
        if (a !== v) return;
        const fb = v.dataset.fb;
        if (fb) { v.dataset.fb = ''; v.src = fb; v.load(); if (want && !document.hidden) play(v); return; }
        rebuild();
      });
      v.addEventListener('stalled', () => { if (a === v) lastAt = Math.min(lastAt, performance.now() - 2600); });
      v.src = src();
      return v;
    }
    function play(v) { if (!v) return; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    function drop(v) { if (!v) return; try { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } catch (e) {} }
    function clear() { host().querySelectorAll('video').forEach(drop); a = null; b = null; fading = rolling = false; lastT = -1; }
    function arm() { if (!timer) timer = setInterval(tick, 400); }
    function disarm() { if (timer) { clearInterval(timer); timer = 0; } }
    function rebuild() {
      const now = performance.now();
      if (now - rebuildAt < 2500) return;
      rebuildAt = now; fails++;
      if (fails > 6) { clear(); host().classList.add('miss'); return; }
      mount();
    }
    function mount() {
      clear();
      host().classList.remove('miss');
      const v = mk();
      v.style.zIndex = '1'; v.style.opacity = '1';
      host().appendChild(v);
      a = v; lastT = -1; lastAt = performance.now();
      if (want && !document.hidden) play(v);
      arm();
    }
    function prep() {
      if (b || !a) return;
      const n = mk();
      n.style.opacity = '0'; n.style.zIndex = '2'; a.style.zIndex = '1';
      host().appendChild(n); b = n;
    }
    function fade() {
      if (!b || fading || rolling) return;
      fading = true;
      b.style.transition = 'opacity 2s linear';
      play(b);
      requestAnimationFrame(() => requestAnimationFrame(() => { if (b) b.style.opacity = '1'; }));
    }
    function roll() {
      if (!a || rolling) return;
      rolling = true;
      const old = a;
      let n = b;
      if (!n) { n = mk(); n.style.opacity = '0'; n.style.zIndex = '2'; host().appendChild(n); b = n; }
      play(n);
      let done = false;
      const fin = () => {
        if (done) return; done = true;
        n.style.transition = 'none'; n.style.opacity = '1'; n.style.zIndex = '1';
        a = n; b = null; fading = false; rolling = false;
        lastT = -1; lastAt = performance.now(); fails = 0;
        drop(old);
        if (want && !document.hidden) play(n);
      };
      if (n.style.opacity === '1') { fin(); return; }
      n.style.transition = 'opacity .55s linear';
      requestAnimationFrame(() => requestAnimationFrame(() => { n.style.opacity = '1'; }));
      n.addEventListener('transitionend', fin, { once: true });
      setTimeout(fin, 900);
    }
    function tick() {
      if (!a || !want || document.hidden || isStatic()) return;
      if (a.ended) { roll(); return; }
      if (rolling) return;
      if (a.paused) play(a);
      const t = a.currentTime;
      if (t !== lastT) { lastT = t; lastAt = performance.now(); fails = 0; }
      else if (performance.now() - lastAt > 5000) { rebuild(); return; }
      const d = a.duration;
      if (!isFinite(d) || d <= 0) return;
      const rem = d - t;
      if (!b && rem <= 4.5) prep();
      if (b && !fading && rem <= 2) fade();
      if (rem <= .06) roll();
    }
    function setStatic(name) {
      disarm(); clear();
      const h = host();
      const exts = ['png', 'jpg', 'jpeg', 'webp'];
      const cands = isDark()
        ? [...exts.map(x => `${name}-dark.${x}`), ...exts.map(x => `${name}.${x}`)]
        : exts.map(x => `${name}.${x}`);
      const tryList = list => {
        if (!list.length) { h.classList.remove('photo'); $('deck').removeAttribute('data-wall'); fails = 0; mount(); metaColor(); updateStatus(); return; }
        const im = new Image();
        im.onload = () => {
          h.style.backgroundImage = `url("${list[0]}")`;
          h.classList.add('photo'); h.classList.remove('miss');
          $('deck').dataset.wall = 'static';
          metaColor(); updateStatus();
        };
        im.onerror = () => tryList(list.slice(1));
        im.src = list[0];
      };
      tryList(cands);
    }
    function apply() {
      const w = sys.cfg.wall, h = host();
      if (w === 'wall1' || w === 'wall2') { setStatic(w); return; }
      h.classList.remove('photo'); h.style.backgroundImage = '';
      $('deck').removeAttribute('data-wall');
      fails = 0; rebuildAt = 0;
      mount(); metaColor(); updateStatus();
    }
    function pause() { want = false; try { a?.pause(); b?.pause(); } catch (e) {} }
    function resume() {
      if (isStatic() || sys.cfg.wall !== 'video') return;
      want = true; arm();
      if (!a) { mount(); return; }
      if (!document.hidden) { play(a); if (fading) play(b); lastAt = performance.now(); }
    }
    function turn(o) { if (isStatic()) return; if ($('os').dataset.orient === o) return; fails = 0; rebuildAt = 0; mount(); }
    return { apply, pause, resume, turn, isStatic };
  })();

  /* ---------- deck ---------- */
  let secH = 1, active = 1, ready = false, rafPaint = 0, imgCur = null, bgSeq = 0;
  let scrollIdle = 0, aligning = false, lastUserScroll = 0, anchorT = 0;
  let orderQuietUntil = 0;
  const secs = () => [...$('deckScroll').children];
  const trackH = () => { const h = $('deckScroll').clientHeight; return h > 0 ? h : (secH > 0 ? secH : 1); };
  const homeIndex = () => Math.max(0, sys.cards.findIndex(c => c.id === 'home'));
  const userNear = ms => lastUserScroll && performance.now() - lastUserScroll < ms;

  function orderIds() {
    const cur = (sys.cfg.cardOrder || []).filter(id => CARDS[id]);
    Object.keys(CARDS).forEach(id => { if (!cur.includes(id)) cur.push(id); });
    return cur;
  }
  function cardList() { return [ORDER_CARD, HOME_CARD, ...orderIds().map(id => CARDS[id])]; }
  function faceHTML(c) {
    if (c.id === 'order') return `<div class="face ord-face">
      <div class="ord-head"><b>Порядок карточек</b></div>
      <div class="ord-list" data-ord></div>
    </div>`;
    if (c.id === 'home') return `<div class="face home-face">
      <div class="clock" data-clock data-mode="words">
        <span class="c-w1"></span><span class="c-w2"></span>
        <span class="c-main">00:00</span><span class="c-sec"></span><span class="c-suf"></span>
      </div>
      <div class="c-date" data-date></div>
    </div>`;
    return `<div class="face card-face">
      <h2 class="c-title">${esc(c.title)}</h2>
      <div class="c-sub">${esc(c.sub)}</div>
      ${c.list ? '<div class="mini" data-mini></div>' : ''}
    </div>`;
  }
  function buildDeck() {
    const keep = sys.card;
    const list = cardList();
    sys.cards = list;
    $('deckScroll').innerHTML = list.map(c => `<section class="deck-sec" data-card="${c.id}" style="--accent:${c.accent}">${faceHTML(c)}</section>`).join('');
    layoutDeck();
    let idx = list.findIndex(c => c.id === keep);
    if (idx < 0) idx = homeIndex();
    active = idx;
    quietScroll(idx * trackH());
    setActive(idx, true);
    renderOrder(); paintMini(); tick();
    paintFaces();
  }
  function layoutDeck() {
    const sc = $('deckScroll');
    const h = sc.clientHeight || window.innerHeight || 1;
    secH = h;
    secs().forEach(s => { s.style.height = h + 'px'; });
  }
  function quietScroll(top) {
    if (userNear(500)) return;
    const sc = $('deckScroll');
    ready = false; aligning = true;
    clearTimeout(scrollIdle);
    const put = () => { sc.scrollTop = top; };
    sc.style.scrollSnapType = 'none';
    put();
    requestAnimationFrame(() => {
      put();
      requestAnimationFrame(() => {
        put();
        sc.style.scrollSnapType = '';
        aligning = false; ready = true;
        paintFaces();
      });
    });
  }
  function holdAnchor() {
    clearInterval(anchorT);
    let n = 0;
    anchorT = setInterval(() => {
      n++;
      if (lastUserScroll || n > 16 || sys.active) { clearInterval(anchorT); anchorT = 0; return; }
      const wantPos = active * trackH();
      const d = Math.abs($('deckScroll').scrollTop - wantPos);
      if (d > secH * .4) { clearInterval(anchorT); anchorT = 0; return; }
      if (d > 1) quietScroll(wantPos);
    }, 90);
  }
  function goCard(id, smooth) {
    const i = sys.cards.findIndex(c => c.id === id);
    if (i < 0) return;
    lastUserScroll = performance.now();
    clearInterval(anchorT); anchorT = 0;
    $('deckScroll').scrollTo({ top: i * trackH(), behavior: smooth && sys.cfg.motion !== false ? 'smooth' : 'auto' });
    clearTimeout(scrollIdle);
    scrollIdle = setTimeout(settleScroll, smooth ? 420 : 90);
  }
  sys.goCard = goCard;
  sys.rebuild = buildDeck;

  function paintFaces() {
    const sc = $('deckScroll');
    const h = trackH();
    if (h !== secH) secH = h;
    const top = sc.scrollTop;
    const near = clamp(Math.round(top / h), 0, Math.max(0, sys.cards.length - 1));
    const atRest = Math.abs(top - near * h) < 1.5;
    const still = sys.cfg.motion === false;
    secs().forEach((s, i) => {
      const f = s.firstElementChild; if (!f) return;
      const delta = top - i * h;
      const raw = clamp(Math.abs(delta) / h, 0, 1);
      let d = still ? (raw < .5 ? 0 : 1) : clamp((raw - .022) / .978, 0, 1);
      if (atRest && i === near) d = 0;
      if (d <= 0) {
        f.classList.remove('moving');
        if (f.style.filter !== 'none') f.style.filter = 'none';
        if (f.style.opacity !== '1') f.style.opacity = '1';
        if (f.style.transform !== 'none') f.style.transform = 'none';
        f.style.pointerEvents = 'auto';
        return;
      }
      if (raw >= .995 || d >= .995) {
        f.classList.remove('moving');
        if (f.style.filter !== 'none') f.style.filter = 'none';
        f.style.opacity = '0';
        f.style.transform = 'translateY(42px) scale(.93)';
        f.style.pointerEvents = 'none';
        return;
      }
      f.classList.add('moving');
      const e = 1 - d;
      f.style.opacity = (e * e * e).toFixed(4);
      f.style.filter = 'blur(' + (d * 52).toFixed(2) + 'px)';
      f.style.transform = 'translateY(' + (d * 42 * (delta > 0 ? -1 : 1)).toFixed(2) + 'px) scale(' + (1 - d * .07).toFixed(4) + ')';
      f.style.pointerEvents = d < .3 ? 'auto' : 'none';
    });
  }
  function settleScroll() {
    if (!ready || aligning) return;
    const sc = $('deckScroll');
    const h = trackH();
    const i = clamp(Math.round(sc.scrollTop / h), 0, sys.cards.length - 1);
    const target = i * h;
    if (Math.abs(sc.scrollTop - target) > .5) {
      aligning = true;
      sc.scrollTop = target;
      requestAnimationFrame(() => { aligning = false; paintFaces(); });
    }
    if (i !== active) setActive(i);
    paintFaces();
  }
  function setBg(c) {
    const vid = $('bgVid'), white = $('bgWhite');
    const A = $('deck').querySelector('[data-bgi="a"]'), B = $('deck').querySelector('[data-bgi="b"]');
    if (c.id === 'order') {
      bgSeq++;
      white?.classList.add('show');
      vid.classList.remove('show');
      A?.classList.remove('show'); B?.classList.remove('show');
      imgCur = null; Wall.pause();
      return;
    }
    white?.classList.remove('show');
    if (c.id === 'home') {
      bgSeq++;
      vid.classList.add('show');
      A?.classList.remove('show'); B?.classList.remove('show');
      imgCur = null; Wall.resume();
      return;
    }
    vid.classList.remove('show');
    Wall.pause();
    if (!A || !B) return;
    const seq = ++bgSeq;
    pickImg(c.img).then(url => {
      if (seq !== bgSeq) return;
      const next = imgCur === A ? B : A;
      next.style.backgroundImage = `url("${url}")`;
      next.classList.remove('show');
      void next.offsetWidth;
      next.classList.add('show');
      if (imgCur) imgCur.classList.remove('show');
      imgCur = next;
    });
  }
  function refreshBg() {
    const c = sys.cards[active];
    if (c) setBg(c);
  }
  function setActive(i, force) {
    const c = sys.cards[i]; if (!c) return;
    if (!force && sys.card === c.id) return;
    active = i; sys.card = c.id;
    $('deck').style.setProperty('--accent', c.accent);
    $('bgGlow').style.setProperty('--accent', c.accent);
    $('deck').dataset.card = c.id;
    setBg(c); metaColor(); updateStatus();
    if (!force) { haptic(5); document.dispatchEvent(new CustomEvent('shnuk:edge')); }
    if (c.list) paintMini();
    paintFaces();
  }
  function onScroll() {
    if (aligning) return;
    lastUserScroll = performance.now();
    clearInterval(anchorT); anchorT = 0;
    if (!rafPaint) rafPaint = requestAnimationFrame(() => { rafPaint = 0; paintFaces(); });
    if (!ready) return;
    const h = trackH();
    const i = clamp(Math.round($('deckScroll').scrollTop / h), 0, sys.cards.length - 1);
    if (i !== active) setActive(i);
    clearTimeout(scrollIdle);
    scrollIdle = setTimeout(settleScroll, 110);
  }

  /* ---------- порядок карточек ---------- */
  function buildOrderList(box, opts) {
    if (!box) return;
    const animate = opts && opts.animate !== undefined ? !!opts.animate : performance.now() > orderQuietUntil;
    box.classList.toggle('no-anim', !animate);
    const ids = orderIds();
    box.innerHTML = ids.map((id, i) => `<div class="ord-row" data-oid="${id}" data-i="${i}">
      <button class="ord-grip" data-grip aria-label="перетащить: ${esc(CARDS[id].title)}">${icon('grip')}</button>
      <span class="ord-n">${i + 1}</span>
      <span class="ord-main"><b>${esc(CARDS[id].title)}</b></span>
    </div>`).join('');
    const rows = [...box.querySelectorAll('.ord-row')];
    const GAP = 6;
    let drag = null;
    const step = () => (rows[0]?.offsetHeight || 52) + GAP;
    const commit = async (from, to) => {
      if (from === to) return;
      const cur = orderIds();
      const [m] = cur.splice(from, 1);
      cur.splice(to, 0, m);
      orderQuietUntil = performance.now() + 800;
      await sys.set('cardOrder', cur);
      haptic(10);
      if (box.isConnected) buildOrderList(box, { animate: false });
    };
    rows.forEach((row, i) => {
      const grip = row.querySelector('[data-grip]');
      grip.addEventListener('pointerdown', e => {
        if (drag) return;
        e.preventDefault(); e.stopPropagation();
        try { grip.setPointerCapture(e.pointerId); } catch (x) {}
        drag = { pid: e.pointerId, from: i, to: i, y: e.clientY };
        box.classList.add('dragging'); row.classList.add('drag');
        row.style.transition = 'none';
        haptic(8);
      });
      grip.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.pid) return;
        e.preventDefault();
        const dy = e.clientY - drag.y;
        const s = step();
        const to = clamp(drag.from + Math.round(dy / s), 0, rows.length - 1);
        if (to !== drag.to) { drag.to = to; haptic(4); }
        row.style.transform = `translateY(${dy}px)`;
        rows.forEach((r, k) => {
          if (k === drag.from) return;
          let sh = 0;
          if (drag.from < to && k > drag.from && k <= to) sh = -s;
          else if (drag.from > to && k < drag.from && k >= to) sh = s;
          r.style.transform = sh ? `translateY(${sh}px)` : '';
        });
      });
      const end = e => {
        if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.pid)) return;
        const d = drag; drag = null;
        const s = step();
        row.style.transition = 'transform .26s cubic-bezier(.16,1,.3,1)';
        row.style.transform = `translateY(${(d.to - d.from) * s}px)`;
        setTimeout(() => {
          box.classList.remove('dragging'); row.classList.remove('drag');
          rows.forEach(r => { r.style.transition = ''; r.style.transform = ''; });
          commit(d.from, d.to);
        }, 250);
      };
      grip.addEventListener('pointerup', end);
      grip.addEventListener('pointercancel', end);
      grip.addEventListener('keydown', e => {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        e.preventDefault(); e.stopPropagation();
        const to = clamp(i + (e.key === 'ArrowUp' ? -1 : 1), 0, rows.length - 1);
        if (to === i) return;
        const s = step();
        row.style.transform = `translateY(${(to - i) * s}px)`;
        rows.forEach((r, k) => {
          if (k === i) return;
          let sh = 0;
          if (i < to && k > i && k <= to) sh = -s;
          else if (i > to && k < i && k >= to) sh = s;
          r.style.transform = sh ? `translateY(${sh}px)` : '';
        });
        setTimeout(() => {
          rows.forEach(r => { r.style.transform = ''; });
          commit(i, to);
        }, 250);
      });
    });
  }
  sys.buildOrderList = buildOrderList;
  function renderOrder() { buildOrderList($('deck').querySelector('[data-ord]')); bus.emit('order'); }
  sys.renderOrder = renderOrder;

  function paintMini() {
    const box = $('deck').querySelector('[data-mini]');
    if (!box) return;
    if (!sys.userApps.length) {
      box.innerHTML = `<button class="mini-empty" data-world>${icon('world')}<span><b>Пока пусто</b></span>${icon('chevR')}</button>`;
      box.querySelector('[data-world]').addEventListener('click', e => { e.stopPropagation(); sys.open('world'); });
      return;
    }
    box.innerHTML = sys.userApps.map(a => `<button class="mini-row" data-run="${a.id}">
      <span class="mini-ic">${appIcon('apps', a.iconData)}</span>
      <span class="mini-main"><b>${esc(a.name)}</b></span>
      ${icon('play')}</button>`).join('');
    box.querySelectorAll('[data-run]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); sys.open(b.dataset.run); }));
  }

  function setWord(el, text) {
    if (!el || el.textContent === text) return;
    el.textContent = text;
    if (sys.cfg.motion === false) return;
    el.classList.remove('word-in'); void el.offsetWidth; el.classList.add('word-in');
  }
  function tick() {
    const d = new Date();
    const sc = $('statClock');
    if (sc) {
      const t = sc.querySelector('[data-clocktext]') || sc;
      t.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }
    const c = $('deck').querySelector('[data-clock]');
    if (c) {
      const words = sys.cfg.words !== false;
      c.dataset.mode = words ? 'words' : 'digits';
      if (words) {
        const w = wordClock(d);
        setWord(c.querySelector('.c-w1'), w.a);
        setWord(c.querySelector('.c-w2'), w.b);
      } else {
        const f = fmtTime(d, sys.cfg.seconds !== false);
        c.querySelector('.c-main').textContent = f.t;
        c.querySelector('.c-sec').textContent = f.s;
        c.querySelector('.c-suf').textContent = f.suf;
      }
    }
    const dt = $('deck').querySelector('[data-date]');
    if (dt) dt.textContent = dateLong(d);
  }

  /* ---------- лист часов ---------- */
  function openClockSheet() {
    const el = document.createElement('div');
    el.innerHTML = `<div class="sec">Обои карточки часов</div>
      <div class="ck-row" data-ck>${WALLS.map((w, i) => `<button class="ck-tile${sys.cfg.wall === w.id ? ' on' : ''}" data-w="${w.id}" data-i="${i}" aria-pressed="${sys.cfg.wall === w.id}">
        <span class="ck-media">${w.media === 'video'
          ? `<video muted loop playsinline autoplay preload="metadata" src="${isDark() ? 'wall-dark.mp4' : 'wall.mp4'}" data-fbv="wall.mp4" aria-hidden="true"></video>`
          : `<img src="${isDark() ? w.media.replace(/\.png$/, '-dark.png') : w.media}" alt="" data-fb="${w.media}|${w.media.replace(/\.png$/, '.jpg')}|${w.media.replace(/\.png$/, '.webp')}">`}</span>
        <span class="ck-name">${esc(w.name)}</span></button>`).join('')}</div>
      <div class="sec">Часы</div>
      <div class="group">
        <div class="row"><span class="row-ic">${icon('edit')}</span><span class="row-main"><span class="row-label">Часы словами</span></span><button class="sw" data-sw="words" role="switch" aria-checked="${sys.cfg.words !== false}"><i></i></button></div>
        <div class="row"><span class="row-ic">${icon('clock')}</span><span class="row-main"><span class="row-label">Секунды</span></span><button class="sw" data-sw="seconds" role="switch" aria-checked="${sys.cfg.seconds !== false}"><i></i></button></div>
      </div>`;
    el.querySelectorAll('video[data-fbv]').forEach(v => v.addEventListener('error', () => { const fb = v.dataset.fbv; if (fb) { delete v.dataset.fbv; v.src = fb; } }, { once: true }));
    const sh = sheet({
      title: 'Часы и обои', accent: '#e10600', body: el, actions: [{ label: 'готово' }],
      onClose: () => {
        window.removeEventListener('pointermove', mv);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
      }
    });
    const row = el.querySelector('[data-ck]');
    const tiles = [...row.querySelectorAll('[data-w]')];
    const GAP = 10;
    const step = () => (tiles[0]?.offsetWidth || 200) + GAP;
    const mark = id => tiles.forEach(x => { const on = x.dataset.w === id; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
    const center = (i, smooth) => row.scrollTo({ left: i * step(), behavior: smooth && sys.cfg.motion !== false ? 'smooth' : 'auto' });
    const settleNow = () => {
      const i = clamp(Math.round(row.scrollLeft / step()), 0, tiles.length - 1);
      const id = tiles[i].dataset.w;
      center(i, true);
      if (sys.cfg.wall !== id) { sys.set('wall', id); mark(id); }
    };
    let settleT = 0;
    row.addEventListener('scroll', () => { clearTimeout(settleT); settleT = setTimeout(settleNow, 90); }, { passive: true });
    tiles.forEach((t, i) => t.addEventListener('click', () => {
      if (row.dataset.sup) return;
      sys.set('wall', t.dataset.w);
      mark(t.dataset.w);
      center(i, true);
      haptic(6);
    }));
    let drag = null;
    row.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      drag = { x: e.clientX, sl: row.scrollLeft, moved: false, id: e.pointerId };
      row.style.cursor = 'grabbing';
    });
    const mv = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 4) { drag.moved = true; row.style.scrollSnapType = 'none'; }
      if (drag.moved) { e.preventDefault(); row.scrollLeft = drag.sl - dx; }
    };
    const up = e => {
      if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.id)) return;
      const moved = drag.moved; drag = null;
      row.style.cursor = ''; row.style.scrollSnapType = '';
      if (moved) {
        row.dataset.sup = '1';
        setTimeout(() => { delete row.dataset.sup; }, 0);
        settleNow();
      }
    };
    window.addEventListener('pointermove', mv, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    requestAnimationFrame(() => center(Math.max(0, tiles.findIndex(t => t.classList.contains('on'))), false));
    el.querySelectorAll('[data-sw]').forEach(b => b.addEventListener('click', async () => {
      const k = b.dataset.sw;
      const v = !(sys.cfg[k] !== false);
      await sys.set(k, v);
      b.setAttribute('aria-checked', String(v));
      haptic(6);
    }));
    return sh;
  }
  sys.openClockSheet = openClockSheet;

  /* ---------- программы ---------- */
  function ctxFor(el, id) {
    const disp = [];
    return {
      root: el, id, db: DB, ui: Shnuk.ui, sys, bus,
      close: () => sys.close(), open: (o, p) => sys.open(o, p),
      sheet, confirm, sound,
      nav: m => setBack(m),
      notify: n => notify({ app: id, ...n }),
      cleanup: f => disp.push(f),
      on: (e, f) => { const off = bus.on(e, f); disp.push(off); return off; },
      interval: (f, ms) => { const t = setInterval(f, ms); disp.push(() => clearInterval(t)); return t; },
      raf: f => { let r = 0, live = true; const s = t => { if (!live) return; try { f(t); } catch (e) {} r = requestAnimationFrame(s); }; r = requestAnimationFrame(s); const c = { stop() { live = false; cancelAnimationFrame(r); } }; disp.push(c.stop); return c; },
      dispose: () => disp.forEach(f => { try { f(); } catch (e) {} })
    };
  }
  sys.hideSysBtns = on => {
    ['backBtn', 'fsBtn'].forEach(id => {
      const b = $(id);
      b.classList.toggle('tucked', !!on);
      b.setAttribute('aria-hidden', on ? 'true' : 'false');
    });
  };
  sys.open = (id, params) => {
    const def = REG[id];
    if (!def) { sheet({ title: 'Программа недоступна', body: `<p class="sh-text">${esc(id)} не установлена.</p>`, actions: [{ label: 'понятно' }] }); return; }
    if (sys.active === id) { if (params) def.onParams?.(sys.inst, params); return; }
    if (sys.active) sys.close(true);
    const el = document.createElement('div');
    el.className = 'app-win pre';
    el.dataset.app = id;
    el.style.setProperty('--accent', '#e10600');
    $('apps').appendChild(el);
    const ctx = ctxFor(el, id);
    let inst = {};
    try { inst = def.mount(el, ctx) || {}; }
    catch (err) {
      console.error(err); ctx.dispose(); el.remove();
      sheet({ title: 'Программа не открылась', body: `<p class="sh-text">${esc(def.name || id)} · что-то пошло не так.</p>`, actions: [{ label: 'понятно' }] });
      return;
    }
    sys.active = id; sys.inst = inst; sys.win = el; sys.ctx = ctx;
    setBack(inst.mode || 'close');
    showBack(true);
    $('os').dataset.inApp = 'on';
    $('os').dataset.app = id;
    void el.offsetWidth;
    requestAnimationFrame(() => el.classList.remove('pre'));
    Wall.pause();
    haptic(10);
    metaColor(); updateStatus();
  };
  sys.close = fast => {
    if (!sys.active) return;
    const el = sys.win, ctx = sys.ctx, inst = sys.inst, def = REG[sys.active];
    try { def?.onUnmount?.(inst); } catch (e) {}
    ctx?.dispose();
    sys.active = null; sys.inst = null; sys.win = null; sys.ctx = null;
    if (el) { if (fast) el.remove(); else { el.classList.add('out'); setTimeout(() => el.remove(), 400); } }
    showBack(false);
    $('os').dataset.inApp = 'off';
    $('os').removeAttribute('data-app');
    if (sys.card === 'home') Wall.resume();
    paintMini();
    metaColor(); updateStatus();
    requestAnimationFrame(() => { settleScroll(); paintFaces(); });
  };
  sys.back = () => {
    if (topSheet) { topSheet.close(); return; }
    if (!sys.active) return;
    let handled = false;
    try { handled = !!sys.inst?.back?.(); } catch (e) {}
    if (!handled) sys.close();
  };

  /* ---------- пользовательские программы ---------- */
  const slug = s => String(s || 'app').toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '-').replace(/^-|-$/g, '').slice(0, 28) || 'app';
  sys.slug = slug;
  async function codeHash(code) {
    try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(code || ''))); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16); }
    catch (e) { let h = 0x811c9dc5; const s = String(code || ''); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('00000000' + h.toString(16)).slice(-8); }
  }
  function userDoc(rec, token) {
    const dark = isDark();
    const bridge = `<script>(function(){var T=${JSON.stringify(token)},P=window.parent,s=0,p={};
function call(m,a){return new Promise(function(res,rej){var i=++s;p[i]={res:res,rej:rej};P.postMessage({shnuk:'app',token:T,id:i,method:m,params:a},'*');});}
window.addEventListener('message',function(e){var d=e.data||{};if(d.shnuk!=='app-reply'||d.token!==T)return;var q=p[d.id];if(!q)return;delete p[d.id];d.ok?q.res(d.value):q.rej(new Error(d.error));});
window.Shnuk={notify:function(o){return call('notify',typeof o==='string'?{title:o}:o)},storage:{get:function(k){return call('get',{key:k})},set:function(k,v){return call('set',{key:k,value:v})}},close:function(){return call('close')},theme:${JSON.stringify(dark ? 'dark' : 'light')}};
window.shnuk_notify=function(t,b){return window.Shnuk.notify({title:t,body:b})};})();<\/script>`;
    const base = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>
html,body{margin:0;min-height:100%;font-family:"Tektur","Segoe UI",system-ui,sans-serif;background:${dark ? '#0f1218;color:#eef2f7' : '#fff;color:#0a0c10'}}
body{padding:14px 14px 96px;box-sizing:border-box}button{font:inherit;padding:9px 15px;background:#e10600;color:#fff;border:0;cursor:pointer;transition:border-radius .26s cubic-bezier(.16,1,.3,1),transform .26s,filter .26s}
button:active{border-radius:999px;transform:scale(.97)}
input,textarea{font:inherit;padding:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit}
</style>`;
    const code = String(rec.code || '');
    const origin = String(rec.origin || '').trim();
    const baseTag = origin && !/<base[\s>]/i.test(code) ? `<base href="${esc(origin)}">` : '';
    if (/<html[\s>]/i.test(code)) return /<head[^>]*>/i.test(code) ? code.replace(/<head([^>]*)>/i, `<head$1>${baseTag}${base}${bridge}`) : code.replace(/<html([^>]*)>/i, `<html$1><head>${baseTag}${base}${bridge}</head>`);
    return `<!doctype html><html><head>${baseTag}${base}${bridge}</head><body>${code}</body></html>`;
  }
  function userMount(rec) {
    return (root, ctx) => {
      root.innerHTML = `<iframe class="u-frame u-full" data-frame title="${esc(rec.name)}" sandbox="allow-scripts allow-forms allow-modals allow-popups allow-pointer-lock allow-downloads"></iframe>`;
      const frame = root.querySelector('[data-frame]');
      const token = 'u' + Math.random().toString(36).slice(2);
      const key = 'uapp:' + rec.id;
      let store = {};
      DB.get('settings', key).then(r => { if (r?.value && typeof r.value === 'object') store = r.value; }).catch(() => {});
      const onMsg = async ev => {
        if (ev.source !== frame.contentWindow) return;
        const d = ev.data || {};
        if (d.shnuk !== 'app' || d.token !== token) return;
        const reply = (ok, value, error) => { try { frame.contentWindow.postMessage({ shnuk: 'app-reply', token, id: d.id, ok, value, error }, '*'); } catch (e) {} };
        try {
          if (d.method === 'notify') { await notify({ app: rec.id, title: String(d.params?.title || rec.name).slice(0, 80), body: String(d.params?.body || '').slice(0, 240) }); reply(true, true); }
          else if (d.method === 'get') reply(true, store[d.params?.key] ?? null);
          else if (d.method === 'set') { store[d.params?.key] = d.params?.value; await DB.put('settings', { key, value: store }); reply(true, true); }
          else if (d.method === 'close') { reply(true, true); sys.close(); }
          else reply(false, null, 'неизвестный метод');
        } catch (e) { reply(false, null, String(e.message || e)); }
      };
      window.addEventListener('message', onMsg);
      const build = () => { frame.srcdoc = userDoc(rec, token); };
      build();
      ctx.cleanup(() => window.removeEventListener('message', onMsg));
      return { mode: 'close', back() { sys.close(); return true; }, reload: build };
    };
  }
  async function loadApps() {
    const list = await DB.all('apps');
    sys.userApps = list.sort((a, b) => b.updatedAt - a.updatedAt);
    Object.keys(REG).forEach(k => { if (REG[k].user) delete REG[k]; });
    sys.userApps.forEach(a => {
      REG[a.id] = { id: a.id, name: a.name, user: true, mount: userMount(a), onBack(i) { return i.back(); } };
    });
    bus.emit('apps');
    paintMini();
  }
  sys.reloadApps = loadApps;
  sys.install = async (p, opts = {}) => {
    const name = String(p.name || 'Программа').trim().slice(0, 40) || 'Программа';
    const kind = ['html', 'js', 'react', 'python'].includes(p.kind) ? p.kind : 'html';
    const code = String(p.code || '');
    const hash = await codeHash(code);
    const all = await DB.all('apps');
    const same = (p.id && all.find(a => a.id === p.id)) || all.find(a => a.name.toLowerCase() === name.toLowerCase());
    const now = Date.now();
    const origin = p.origin !== undefined ? String(p.origin || '') : (same?.origin || '');
    const rec = same
      ? { ...same, name, kind, code, hash, iconData: p.iconData ?? same.iconData, desc: p.desc || same.desc, source: p.source || same.source || 'local', origin, updatedAt: now, version: (same.version || 1) + (same.hash === hash ? 0 : 1) }
      : { id: p.id || 'u-' + slug(name) + '-' + Math.random().toString(36).slice(2, 6), name, kind, code, hash, iconData: p.iconData || null, desc: p.desc || '', source: p.source || 'local', origin, createdAt: now, updatedAt: now, version: 1 };
    await DB.put('apps', rec);
    if (sys.active === rec.id) sys.close(true);
    await loadApps();
    if (!opts.quiet) await notify({ app: 'world', title: same ? 'Программа обновлена' : 'Программа установлена', body: `${name} · версия ${rec.version}`, silent: true });
    return { app: rec, updated: !!same, sameCode: same ? same.hash === hash : false };
  };
  sys.remove = async id => {
    const rec = await DB.get('apps', id); if (!rec) return false;
    if (sys.active === id) sys.close(true);
    await DB.del('apps', id);
    await loadApps();
    return rec;
  };
  sys.exportApp = async id => {
    const r = await DB.get('apps', id); if (!r) return false;
    download(slug(r.name) + '.shnuk', JSON.stringify({ shnuk: 'app', format: 1, exportedAt: new Date().toISOString(), app: { id: r.id, name: r.name, kind: r.kind, code: r.code, hash: r.hash, iconData: r.iconData, desc: r.desc, origin: r.origin || '', version: r.version } }, null, 2), 'application/x-shnuk-app');
    return true;
  };
  sys.parseShnuk = async text => {
    let d; try { d = JSON.parse(text); } catch (e) { throw new Error('файл повреждён: это не JSON'); }
    if (d?.shnuk !== 'app' || !d.app) throw new Error('это не пакет программы ShnukOS');
    if (!d.app.name || typeof d.app.code !== 'string') throw new Error('в пакете нет названия или кода');
    return d.app;
  };

  /* ---------- уведомления ---------- */
  async function notify({ app = 'system', title, body = '', silent = false }) {
    const rec = { id: uid(), app, title, body, createdAt: Date.now(), read: false };
    await DB.put('notifications', rec);
    bus.emit('notify');
    try {
      if (sys.cfg.realNotify && 'Notification' in window && Notification.permission === 'granted' && (document.hidden || sys.active !== app)) {
        const n = new Notification(title, { body, tag: rec.id, icon: 'logo.png' });
        n.onclick = () => { try { window.focus(); } catch (e) {} n.close(); };
      }
    } catch (e) {}
    return rec;
  }
  sys.notify = notify;

  /* ---------- полный экран ---------- */
  function fsLock() {
    const os = $('os');
    os.dataset.fslock = '1';
    setTimeout(() => { delete os.dataset.fslock; os.classList.remove('syshide'); }, 460);
  }
  function paintFs() {
    const on = sys.fs || sys.pseudoFs || sys.fsAuto;
    const b = $('fsBtn');
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? 'выйти из полного экрана' : 'полный экран');
    b.dataset.on = String(on);
    $('os').dataset.fs = on ? 'on' : 'off';
    updateStatus();
  }
  async function toggleFs() {
    haptic(8);
    const el = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      try { await (document.exitFullscreen?.() || document.webkitExitFullscreen?.()); } catch (e) {}
      sys.fs = false; sys.pseudoFs = false; paintFs(); return;
    }
    if (sys.pseudoFs) { sys.pseudoFs = false; paintFs(); return; }
    try {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!req) throw new Error('нет поддержки');
      await req.call(el, { navigationUI: 'hide' });
      sys.fs = true;
    } catch (e) {
      sys.pseudoFs = true;
    }
    paintFs();
  }
  document.addEventListener('fullscreenchange', () => { sys.fs = !!document.fullscreenElement; if (!sys.fs) sys.pseudoFs = false; fsLock(); paintFs(); setTimeout(resize, 140); });
  document.addEventListener('webkitfullscreenchange', () => { sys.fs = !!document.webkitFullscreenElement; fsLock(); paintFs(); setTimeout(resize, 140); });

  /* ---------- приветствие ---------- */
  function introSheet() {
    const el = document.createElement('div');
    el.innerHTML = `<img class="intro-img" src="os-system.png" alt="" data-fb="logo.png">
      <p class="intro-t">Приветствуем тебя, пользователь! ShnukOS - это удивительное место, которое призвано упростить тебе рутину, помочь тебе расслабиться.</p>`;
    sheet({ title: '', accent: '#e10600', body: el, actions: [{ label: 'начать' }] });
  }
  const Welcome = (() => {
    let i = 0, timer = 0;
    const imgs = () => [...$('wcArt').querySelectorAll('img')];
    function sources() {
      const dark = isDark();
      imgs().forEach((im, k) => {
        const n = k + 1;
        const light = `wellcome-img${n}.png|wellcome-img${n}.jpg|wellcome-img${n}.jpeg|wellcome-img${n}.webp|wellcome-img${n}`;
        const chain = dark ? `wellcome-img${n}-dark.png|wellcome-img${n}-dark.jpg|wellcome-img${n}-dark.webp|${light}` : light;
        im.classList.remove('miss');
        im.dataset.fb = chain.split('|').slice(1).join('|');
        im.src = chain.split('|')[0];
      });
    }
    function paint() { imgs().forEach((im, k) => im.classList.toggle('on', k === i)); }
    function syncTheme() {
      document.querySelectorAll('[data-wtheme]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.wtheme === (isDark() ? 'dark' : 'light'))));
    }
    function refresh() { sources(); paint(); syncTheme(); }
    function start() {
      refresh();
      clearInterval(timer);
      timer = setInterval(() => { if (!document.hidden) { i = (i + 1) % 3; paint(); } }, 5000);
    }
    function stop() { clearInterval(timer); timer = 0; }
    function bind() {
      $('wcArt').addEventListener('click', () => { i = (i + 1) % 3; paint(); });
      $('wcGo').addEventListener('click', enter);
      document.querySelectorAll('[data-wtheme]').forEach(b => b.addEventListener('click', async () => {
        const v = b.dataset.wtheme;
        if ((isDark() ? 'dark' : 'light') === v) return;
        haptic(8);
        await sys.set('theme', v);
      }));
      bus.on('theme', () => { if (!$('welcome').hidden) refresh(); });
      syncTheme();
    }
    async function enter() {
      haptic(12);
      await sys.set('welcomeDone', true);
      const w = $('welcome');
      w.classList.add('out');
      revealDeck();
      setTimeout(() => { w.hidden = true; w.classList.remove('out'); stop(); introSheet(); updateStatus(); }, 820);
    }
    return { start, stop, bind, enter, refresh };
  })();

  function revealDeck() {
    const d = $('deck');
    d.hidden = false;
    d.classList.add('pre');
    layoutDeck();
    active = homeIndex();
    sys.card = 'home';
    quietScroll(active * trackH());
    void d.offsetWidth;
    requestAnimationFrame(() => { d.classList.remove('pre'); paintFaces(); });
    setActive(active, true);
    Wall.resume();
    holdAnchor();
    setTimeout(() => { layoutDeck(); quietScroll(active * trackH()); paintFaces(); }, 860);
  }

  function resize() {
    const os = $('os');
    const w = os.clientWidth || window.innerWidth, h = os.clientHeight || window.innerHeight;
    const land = w > h;
    os.dataset.orient = land ? 'landscape' : 'portrait';
    os.dataset.compact = land && h <= 460 ? 'on' : 'off';
    /* F11/развёрнутое окно браузера тоже считаем полным экраном */
    sys.fsAuto = !document.fullscreenElement && !document.webkitFullscreenElement
      && Math.abs(window.innerHeight - screen.height) < 2 && Math.abs(window.innerWidth - screen.width) < 2;
    paintFs();
    Wall.turn(land ? 'landscape' : 'portrait');
    layoutDeck();
    if (!userNear(420)) quietScroll(clamp(active, 0, sys.cards.length - 1) * trackH());
    else { clearTimeout(scrollIdle); scrollIdle = setTimeout(settleScroll, 180); }
    bus.emit('resize');
  }

  /* ---------- старт ---------- */
  async function boot() {
    if (sys.booted) return; sys.booted = true;
    mountSysIcons();
    await DB.open();
    const rows = await DB.all('settings');
    sys.cfg = { ...DB.DEF };
    rows.forEach(r => { if (r.key in sys.cfg || r.key.startsWith('uapp:')) sys.cfg[r.key] = r.value; });
    if (!Array.isArray(sys.cfg.cardOrder)) sys.cfg.cardOrder = [...DB.DEF.cardOrder];
    delete sys.cfg.cardOff; delete sys.cfg.format24; delete sys.cfg.wallPhoto; delete sys.cfg.wallBlur; delete sys.cfg.sound;
    if (!['video', 'wall1', 'wall2'].includes(sys.cfg.wall)) sys.cfg.wall = 'video';
    if (!['light', 'dark'].includes(sys.cfg.theme)) sys.cfg.theme = 'light';

    const os = $('os');
    os.dataset.motion = sys.cfg.motion ? 'on' : 'off';
    os.dataset.blur = sys.cfg.blur ? 'on' : 'off';
    os.dataset.round = sys.cfg.round ? 'on' : 'off';
    os.dataset.inApp = 'off';
    os.style.setProperty('--dim', String((1 - sys.cfg.brightness) * .7));
    document.documentElement.dataset.theme = sys.cfg.theme;
    try { localStorage.setItem('shnuk2-theme', sys.cfg.theme); } catch (e) {}

    await loadApps();
    buildDeck();
    resize();
    Wall.apply();
    Wall.pause();
    paintFs();
    kbApply();
    mountStatus();

    const sc = $('deckScroll');
    sc.addEventListener('scroll', onScroll, { passive: true });
    if ('onscrollend' in window) sc.addEventListener('scrollend', () => { clearTimeout(scrollIdle); settleScroll(); });
    sc.addEventListener('pointerdown', () => { lastUserScroll = performance.now(); clearInterval(anchorT); anchorT = 0; }, { passive: true });
    sc.addEventListener('touchstart', () => { lastUserScroll = performance.now(); clearInterval(anchorT); anchorT = 0; }, { passive: true });
    sc.addEventListener('wheel', () => { lastUserScroll = performance.now(); clearInterval(anchorT); anchorT = 0; }, { passive: true });
    sc.addEventListener('click', e => {
      if (e.target.closest('button,input,select,textarea,.ord-list,.mini')) return;
      const sec = e.target.closest('.deck-sec'); if (!sec) return;
      const c = sys.cards.find(x => x.id === sec.dataset.card);
      if (!c) return;
      if (c.id === 'home') { openClockSheet(); return; }
      if (c.app) sys.open(c.app, c.list ? { tab: 'mine' } : undefined);
    });
    $('deck').addEventListener('transitionend', e => { if (e.propertyName === 'filter') paintFaces(); });
    Welcome.bind();
    $('fsBtn').addEventListener('click', toggleFs);
    $('backBtn').addEventListener('click', () => sys.back());
    document.addEventListener('pointerdown', () => sound.ensure(), { once: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) Wall.pause();
      else { if (!sys.active && sys.card === 'home') Wall.resume(); tick(); settleScroll(); }
    });
    window.addEventListener('pageshow', () => { if (!document.hidden && !sys.active && sys.card === 'home') Wall.resume(); });
    window.addEventListener('resize', () => { clearTimeout(window.__rz); window.__rz = setTimeout(resize, 140); });
    window.addEventListener('orientationchange', () => setTimeout(resize, 280));
    document.addEventListener('keydown', e => {
      const t = e.target;
      const typing = /^(input|textarea|select)$/i.test(t.tagName || '') || t.isContentEditable;
      if (e.key === 'Escape') { if (topSheet) { topSheet.close(); return; } if (sys.active) { sys.back(); return; } if (sys.card !== 'home') goCard('home', true); return; }
      if (typing || sys.active || topSheet) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goCard(sys.cards[clamp(active + 1, 0, sys.cards.length - 1)].id, true); }
      else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goCard(sys.cards[clamp(active - 1, 0, sys.cards.length - 1)].id, true); }
      else if (e.key === 'Enter') { const c = sys.cards[active]; if (c?.id === 'home') openClockSheet(); else if (c?.app) sys.open(c.app, c.list ? { tab: 'mine' } : undefined); }
    });
    bus.on('files', paintMini);
    setInterval(tick, 1000);

    const first = sys.cfg.welcomeDone !== true;
    window.ShnukReveal = () => {
      if (sys.revealed) return; sys.revealed = true;
      const b = $('boot');
      if (b) { b.classList.add('out'); setTimeout(() => b.remove(), 820); }
      setTimeout(() => { const f = $('fsBtn'); f.classList.remove('away'); }, first ? 460 : 300);
      if (first) {
        const w = $('welcome');
        w.hidden = false; w.classList.add('pre');
        void w.offsetWidth;
        requestAnimationFrame(() => w.classList.remove('pre'));
        Welcome.start();
      } else {
        revealDeck();
      }
      updateStatus();
      setTimeout(() => { resize(); offerUpdate(); }, 1200);
      if (DB.soft) setTimeout(() => sheet({ title: 'Память недоступна', accent: '#ffab00', body: '<p class="sh-text">Браузер не отдал IndexedDB, поэтому файлы и настройки проживут только до перезагрузки.</p>', actions: [{ label: 'понятно' }] }), 1900);
    };
  }

  async function offerUpdate() {
    const b = window.ShnukBoot;
    if (!b || b.info.mode !== 'update' || sys.__upd) return;
    sys.__upd = true;
    const meta = window.ShnukUpdate || { title: 'Доступно обновление', description: 'Веб-версия системы новее установленной сборки.' };
    const body = document.createElement('div');
    body.innerHTML = `<div class="note ok">${esc(meta.description || '')}</div><p class="sh-text">Обновление перезапустит систему. Файлы, программы и настройки останутся на месте.</p>`;
    sheet({ title: meta.title, accent: '#0a8f3c', body, actions: [{ label: 'не сейчас', kind: 'ghost' }, { label: 'обновить', fn: async c => { c(); await b.apply(); } }] });
  }
  sys.offerUpdate = offerUpdate;

  Shnuk.boot = boot;
})();