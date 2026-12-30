/* ---------- иконки: статические везде, анимированные только в нижнем баре и у «скачать» ---------- */
(() => {
  if (Shnuk.ui && Shnuk.ui.gi) return;
  const BG = 'var(--gi-bg,var(--card))';
  const GEAR = 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2z';
  const LENS = [4.8, 11, 4.8, 7.576, 7.576, 4.8, 11, 4.8, 14.424, 4.8, 17.2, 7.576, 17.2, 11, 17.2, 14.424, 14.424, 17.2, 11, 17.2, 7.576, 17.2, 4.8, 14.424, 4.8, 11];
  const HOOK = [7.4, 9.6, 7.4, 6.4, 9.6, 4.6, 12.2, 4.6, 15.2, 4.6, 17.2, 6.6, 17.2, 9.4, 17.2, 12.2, 14.6, 13.2, 13.2, 14.6, 12.4, 15.4, 12.2, 16.2, 12.2, 17.4];
  const HANDLE = [15.9, 15.9, 17.3, 17.3, 18.6, 18.6, 20, 20];
  const QDOT = [12.2, 20.5, 12.2, 20.53, 12.2, 20.56, 12.2, 20.6];
  const r2 = v => Math.round(v * 100) / 100;
  const pd = n => { let d = `M${r2(n[0])} ${r2(n[1])}`; for (let i = 2; i < n.length; i += 6) d += `C${r2(n[i])} ${r2(n[i + 1])} ${r2(n[i + 2])} ${r2(n[i + 3])} ${r2(n[i + 4])} ${r2(n[i + 5])}`; return d; };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const morphMark = () => `<g class="gi-m"><path class="mp-a" d="${pd(LENS)}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path class="mp-b" d="${pd(HANDLE)}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const G = {
    folder: { m: 'flap', o: '<g class="gi-m"><path d="M3.5 9V6.6a1 1 0 0 1 1-1h4.4l2 2h8.6a1 1 0 0 1 1 1V9"/></g><path d="M3.5 9h17v8.4a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/>', f: '<g class="gi-m"><path d="M3.5 9V6.6a1 1 0 0 1 1-1h4.4l2 2h8.6a1 1 0 0 1 1 1V9z"/></g><path d="M3.5 9.6h17v7.8a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/>' },
    folderOpen: { m: 'flap', o: '<g class="gi-m"><path d="M3.5 10V6.6a1 1 0 0 1 1-1h4.4l2 2h8.6a1 1 0 0 1 1 1V10"/></g><path d="M3.5 11h17l-2.2 8.4h-14.6z"/>', f: '<g class="gi-m"><path d="M3.5 10V6.6a1 1 0 0 1 1-1h4.4l2 2h8.6a1 1 0 0 1 1 1V10z"/></g><path d="M3.5 11h17l-2.2 8.4h-14.6z"/>' },
    clock: { m: 'spin', o: '<circle cx="12" cy="12" r="8.4"/><g class="gi-m"><path d="M12 7.4V12l3.2 2"/></g>', f: '<circle cx="12" cy="12" r="8.4"/><g class="gi-m"><path d="M12 7.4V12l3.2 2" fill="none" stroke="' + BG + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>' },
    search: { m: 'morph', o: morphMark(), f: morphMark() },
    settings: { m: 'gear', o: '<g class="gi-m"><path d="' + GEAR + '"/></g>', f: '<g class="gi-m"><path fill-rule="evenodd" d="' + GEAR + '"/></g>' },
    lock: { m: 'lift', o: '<g class="gi-m"><path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6"/></g><rect x="5" y="10.4" width="14" height="9.6" rx="1.4"/>', f: '<g class="gi-m"><path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></g><rect x="5" y="10.4" width="14" height="9.6" rx="1.4"/>' },
    file: { m: 'pop', o: '<path d="M7 3.4h6l4 4v13.2H7z"/><path d="M13 3.4v4h4"/>', f: '<path fill-rule="evenodd" d="M7 3.4h6l4 4v13.2H7z"/>' },
    doc: { m: 'pop', o: '<path d="M7 3.4h6l4 4v13.2H7z"/><path d="M13 3.4v4h4"/><path d="M9.6 12.4h4.8M9.6 15.8h4.8"/>', f: '<path d="M7 3.4h6l4 4v13.2H7z"/><path d="M9.6 12.4h4.8M9.6 15.8h4.8" fill="none" stroke="' + BG + '" stroke-width="1.6" stroke-linecap="round"/>' },
    photo: { m: 'pop', o: '<rect x="3.4" y="5" width="17.2" height="14" rx="1.4"/><circle cx="8.8" cy="9.8" r="1.6"/><path d="M4 16.4l4.4-3.8 3.4 2.9 3-2.4 4.8 4.1"/>', f: '<rect x="3.4" y="5" width="17.2" height="14" rx="1.4"/><circle cx="8.8" cy="9.8" r="1.6" fill="' + BG + '"/><path d="M4 16.4l4.4-3.8 3.4 2.9 3-2.4 4.8 4.1" fill="none" stroke="' + BG + '" stroke-width="1.6" stroke-linejoin="round"/>' },
    video: { m: 'pop', o: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.4l5.2 2.6-5.2 2.6z"/>', f: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.4l5.2 2.6-5.2 2.6z" fill="' + BG + '"/>' },
    headphones: { m: 'pop', o: '<path d="M4.4 13.4a7.6 7.6 0 0 1 15.2 0"/><rect x="3" y="13.2" width="4.2" height="7" rx="1.6"/><rect x="16.8" y="13.2" width="4.2" height="7" rx="1.6"/>', f: '<path d="M4.4 13.4a7.6 7.6 0 0 1 15.2 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="3" y="13.2" width="4.2" height="7" rx="1.6"/><rect x="16.8" y="13.2" width="4.2" height="7" rx="1.6"/>' },
    archive: { m: 'lift', o: '<g class="gi-m"><rect x="3.4" y="4.6" width="17.2" height="4.2" rx="1"/></g><path d="M5 8.8v10.6h14V8.8"/><path d="M10 12.6h4"/>', f: '<g class="gi-m"><rect x="3.4" y="4.6" width="17.2" height="4.2" rx="1"/></g><path d="M5 9.4h14v10H5z"/><path d="M10 12.6h4" fill="none" stroke="' + BG + '" stroke-width="1.6" stroke-linecap="round"/>' },
    package: { m: 'pop', o: '<path d="M12 3.2l8 4.2v9.4L12 21l-8-4.2V7.4z"/><path d="M4 7.4l8 4.2 8-4.2M12 11.6V21"/>', f: '<path d="M12 3.2l8 4.2v9.4L12 21l-8-4.2V7.4z"/><path d="M4 7.4l8 4.2 8-4.2M12 11.6V21" fill="none" stroke="' + BG + '" stroke-width="1.5" stroke-linejoin="round"/>' },
    plus: { m: 'turn', o: '<g class="gi-m"><path d="M12 5v14M5 12h14"/></g>', f: '<g class="gi-m"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></g>' },
    check: { m: 'draw', o: '<path class="gi-m" d="M5 12.6l4.6 4.6L19 7.2"/>', f: '<path class="gi-m" d="M5 12.6l4.6 4.6L19 7.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' },
    checkbox: { m: 'pop', o: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8.4 12.2l2.6 2.6 4.6-5"/>', f: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8.4 12.2l2.6 2.6 4.6-5" fill="none" stroke="' + BG + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' },
    download: { m: 'drop', o: '<g class="gi-m"><path d="M12 4v10M8 10.4l4 4 4-4"/></g><path d="M5 18.6h14"/>', f: '<g class="gi-m"><path d="M12 4v10M8 10.4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="5" y="17.6" width="14" height="2.2" rx="1.1"/>' },
    install: { m: 'drop', o: '<g class="gi-m"><path d="M12 3.4v8.2M8.4 8.2l3.6 3.6 3.6-3.6"/></g><rect x="4" y="14.6" width="16" height="5.4" rx="1.3"/>', f: '<g class="gi-m"><path d="M12 3.4v8.2M8.4 8.2l3.6 3.6 3.6-3.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="4" y="14.6" width="16" height="5.4" rx="1.3"/>' },
    trash: { m: 'lift', o: '<g class="gi-m"><path d="M4 7h16M9.4 7V4.8h5.2V7"/></g><path d="M6.6 7l1 13h8.8l1-13"/><path d="M10.4 10.6v6M13.6 10.6v6"/>', f: '<g class="gi-m"><path d="M4 7h16M9.4 7V4.8h5.2V7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></g><path d="M6.6 7.8h10.8l-1 12.2H7.6z"/><path d="M10.4 10.6v6M13.6 10.6v6" fill="none" stroke="' + BG + '" stroke-width="1.5" stroke-linecap="round"/>' },
    refresh: { m: 'spin', o: '<g class="gi-m"><path d="M4.6 12a7.4 7.4 0 0 1 12.6-5.2M19.4 12a7.4 7.4 0 0 1-12.6 5.2"/><path d="M17.4 3.4v3.6h-3.6M6.6 20.6V17h3.6"/></g>', f: '<g class="gi-m"><path d="M4.6 12a7.4 7.4 0 0 1 12.6-5.2M19.4 12a7.4 7.4 0 0 1-12.6 5.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M17.4 3.4v3.6h-3.6M6.6 20.6V17h3.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>' },
    bookmark: { m: 'pop', o: '<path d="M6.6 3.6h10.8v16.8l-5.4-3.7-5.4 3.7z"/>', f: '<path d="M6.6 3.6h10.8v16.8l-5.4-3.7-5.4 3.7z"/>' },
    binoculars: { m: 'nudge', o: '<g class="gi-m"><circle cx="7" cy="14.4" r="3.9"/><circle cx="17" cy="14.4" r="3.9"/><path d="M9.2 10.6V6.4h2.2v4.2M12.6 10.6V6.4h2.2v4.2M10.9 14h2.2"/></g>', f: '<g class="gi-m"><circle cx="7" cy="14.4" r="3.9"/><circle cx="17" cy="14.4" r="3.9"/><path d="M9.2 10.6V6.4h2.2v4.2M12.6 10.6V6.4h2.2v4.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></g>' },
    x: { m: 'turn', o: '<g class="gi-m"><path d="M6.6 6.6l10.8 10.8M17.4 6.6L6.6 17.4"/></g>', f: '<g class="gi-m"><path d="M6.6 6.6l10.8 10.8M17.4 6.6L6.6 17.4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></g>' },
    apps: { m: 'pop', o: '<rect x="4" y="4" width="6.4" height="6.4" rx="1"/><rect x="13.6" y="4" width="6.4" height="6.4" rx="1"/><rect x="4" y="13.6" width="6.4" height="6.4" rx="1"/><rect x="13.6" y="13.6" width="6.4" height="6.4" rx="1"/>', f: '<rect x="4" y="4" width="6.4" height="6.4" rx="1"/><rect x="13.6" y="4" width="6.4" height="6.4" rx="1"/><rect x="4" y="13.6" width="6.4" height="6.4" rx="1"/><rect x="13.6" y="13.6" width="6.4" height="6.4" rx="1"/>' },
    info: { m: 'pop', o: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11.2v5.4"/><circle cx="12" cy="7.9" r="1"/>', f: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11.2v5.4" fill="none" stroke="' + BG + '" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="7.9" r="1.1" fill="' + BG + '"/>' },
    edit: { m: 'nudge', o: '<g class="gi-m"><path d="M5 19l.8-3.4L15.6 5.8l2.6 2.6L8.4 18.2z"/><path d="M14.2 7.2l2.6 2.6"/></g>', f: '<g class="gi-m"><path d="M5 19l.8-3.4L15.6 5.8l2.6 2.6L8.4 18.2z"/></g>' }
  };
  const wrapO = inner => `<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
  const si = (n, cls = '') => `<svg class="si${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${wrapO((G[n] || G.file).o)}</svg>`;
  const gi = (n, cls = '') => { const d = G[n] || G.file; return `<svg class="gi${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" data-m="${d.m}" aria-hidden="true" focusable="false"><g class="gi-o" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d.o}</g><g class="gi-f" fill="currentColor" stroke="none">${d.f}</g></svg>`; };
  const swTrash = () => `<i class="sw-ic"><svg class="sw-trash" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g class="st-lid" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 7h16.8"/><path d="M9.4 7V4.9h5.2V7"/></g><g class="st-body" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.6 7.6l1 12.4h8.8l1-12.4"/><path d="M10.4 11v5.6M13.6 11v5.6"/></g></svg></i>`;
  const live = new Set();
  const calm = () => { const os = document.getElementById('os'); return (os && os.dataset.motion === 'off') || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function morph(svg) {
    const as = [...svg.querySelectorAll('.mp-a')], bs = [...svg.querySelectorAll('.mp-b')], ms = [...svg.querySelectorAll('.gi-m')];
    if (!as.length || !bs.length) return;
    const paint = k => { const da = pd(mix(LENS, HOOK, k)), db = pd(mix(HANDLE, QDOT, k)), w = (2.2 + k * .7).toFixed(2); as.forEach(p => p.setAttribute('d', da)); bs.forEach(p => { p.setAttribute('d', db); p.setAttribute('stroke-width', w); }); ms.forEach(m => { m.style.transform = `rotate(${(-5 * k).toFixed(2)}deg) scale(${(1 + .05 * Math.sin(Math.PI * k)).toFixed(3)})`; }); };
    if (calm()) { paint(0); return; }
    cancelAnimationFrame(svg.__mr); live.add(svg);
    const FWD = 420, HOLD = 200, BACK = 420, TOTAL = FWD + HOLD + BACK, t0 = performance.now();
    const step = now => { const e = now - t0; let k; if (e < FWD) k = easeInOut(e / FWD); else if (e < FWD + HOLD) k = 1; else if (e < TOTAL) k = 1 - easeInOut((e - FWD - HOLD) / BACK); else k = 0; paint(k); if (e < TOTAL) svg.__mr = requestAnimationFrame(step); else { paint(0); svg.__mr = 0; live.delete(svg); } };
    svg.__mr = requestAnimationFrame(step);
  }
  function qFall(svg) {
    if (!svg) return; const hook = svg.querySelector('.q-hook'); if (!hook) return;
    const REST = 'translate(24px,12px) rotate(180deg)';
    cancelAnimationFrame(svg.__qr);
    if (calm()) { hook.style.transform = REST; return; }
    live.add(svg);
    const g = 180, bounce = .42, ground = 12, H = 1 / 240, FLIGHT = .644;
    let y = -6, vy = -30, t = 0, acc = 0, hits = 0, settled = false, hitAt = -1, last = performance.now();
    hook.style.transform = 'translate(0px,-6px) rotate(0deg)';
    const frame = now => {
      let dt = (now - last) / 1000; last = now; if (!(dt > 0)) dt = 1 / 60; if (dt > .12) dt = .12; acc += dt;
      while (acc >= H) { acc -= H; t += H; if (!settled) { vy += g * H; y += vy * H; if (y >= ground) { y = ground; if (hitAt < 0) { hitAt = t; svg.classList.add('q-hit'); setTimeout(() => svg.classList.remove('q-hit'), 560); } if (vy > 22 && hits < 3) { vy = -vy * bounce; hits++; } else { vy = 0; settled = true; } } } }
      const k = Math.min(1, t / FLIGHT), e = -(Math.cos(Math.PI * k) - 1) / 2, x = 24 * e; let rot = 180 * e;
      if (hitAt >= 0) { const s = t - hitAt; rot = 180 + 3.2 * Math.exp(-5 * s) * Math.sin(11 * s); }
      hook.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`;
      if (t < 2.4 && !(settled && hitAt >= 0 && t > hitAt + .7)) svg.__qr = requestAnimationFrame(frame); else { hook.style.transform = REST; svg.__qr = 0; live.delete(svg); }
    };
    svg.__qr = requestAnimationFrame(frame);
  }
  function run(g) { const m = g.dataset.m === 'morph'; g.classList.remove('play'); void g.getBoundingClientRect().width; g.classList.add('play', 'lit'); if (m) morph(g); clearTimeout(g.__pt); g.__pt = setTimeout(() => g.classList.remove('play', 'lit'), m ? 1120 : 700); }
  function play(host) { const g = host && host.querySelector && host.querySelector('.gi'); if (g) run(g); }
  function open(scope, step = 60) { if (!scope) return; [...scope.querySelectorAll('.fb-btn .gi,[data-anim] .gi')].forEach((g, i) => setTimeout(() => { if (g.isConnected) run(g); }, i * step)); }
  function calmAll() { live.forEach(el => { cancelAnimationFrame(el.__mr); cancelAnimationFrame(el.__qr); el.__mr = 0; el.__qr = 0; clearTimeout(el.__pt); el.classList.remove('play', 'lit', 'q-hit'); if (el.classList.contains('qmark')) { const h = el.querySelector('.q-hook'); if (h) h.style.transform = 'translate(24px,12px) rotate(180deg)'; } else { el.querySelectorAll('.mp-a').forEach(p => p.setAttribute('d', pd(LENS))); el.querySelectorAll('.mp-b').forEach(p => { p.setAttribute('d', pd(HANDLE)); p.setAttribute('stroke-width', '2.2'); }); el.querySelectorAll('.gi-m').forEach(m => { m.style.transform = ''; }); } }); live.clear(); }
  Shnuk.ui.si = si; Shnuk.ui.gi = gi; Shnuk.ui.swTrash = swTrash; Shnuk.ui.giPlay = play; Shnuk.ui.giOpen = open; Shnuk.ui.giCalm = calmAll; Shnuk.ui.qFall = qFall; Shnuk.ui.giCalmCheck = calm;
  document.addEventListener('pointerdown', e => { const h = e.target && e.target.closest && e.target.closest('[data-anim]'); if (h) play(h); }, true);
  document.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const h = e.target && e.target.closest && e.target.closest('[data-anim]'); if (h) play(h); }, true);
})();

Shnuk.register({
  id: 'files', name: 'Файлы', accent: '#e10600',
  mount(root, ctx) {
    const { ui, db, sys, bus } = ctx;
    const { esc, bytes, plural, si, gi, swTrash, giPlay, giOpen, giCalm, qFall } = ui;
    const MON = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
    const sheet = o => ui.sheet(o);
    const confirm = (t, x, l, fn, a) => ui.confirm(t, x, l, fn, a);

    /* только человекочитаемый текст ошибок, без технических строк */
    const ruErr = e => {
      const m = String(e && e.message || e || '');
      if (/[а-яё]/i.test(m)) return m;
      if (/404|not found/i.test(m)) return 'файл не найден';
      if (/403|429|forbidden|rate/i.test(m)) return 'сервер ограничил запросы';
      if (/fetch|network|abort|timeout|load/i.test(m)) return 'нет связи с сервером';
      if (/quota|storage/i.test(m)) return 'не хватает памяти';
      if (/json|parse/i.test(m)) return 'файл повреждён';
      return 'что-то пошло не так';
    };

    const IMG = /\.(png|jpe?g|gif|webp|bmp|svg|avif)$/i, VID = /\.(mp4|webm|mov|m4v|mkv|ogv)$/i, AUD = /\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/i, TXT = /\.(txt|md|json|js|jsx|html|css|py|csv|log|xml|yml)$/i;
    const kindOf = (n, m) => { const s = String(n || '').toLowerCase(), t = String(m || ''); if (VID.test(s) || /^video\//.test(t)) return 'video'; if (IMG.test(s) || /^image\//.test(t)) return 'image'; if (AUD.test(s) || /^audio\//.test(t)) return 'audio'; if (/\.zip$/.test(s) || /zip/.test(t)) return 'archive'; if (/\.shnuk$/.test(s)) return 'app'; if (TXT.test(s) || /^text\//.test(t)) return 'text'; return 'file'; };
    const KIND_ICON = { image: 'photo', video: 'video', audio: 'headphones', archive: 'archive', app: 'package', text: 'doc', file: 'file' };
    const FILTERS = [['all', 'все'], ['image', 'картинки'], ['video', 'видео'], ['audio', 'звук'], ['archive', 'архивы'], ['app', 'программы'], ['text', 'текст'], ['folder', 'папки']];
    const SWIPE_TH = 82;
    const S = { tab: 'recent', path: [], files: [], apps: [], sets: [], notes: [], sel: new Set(), pick: false, kind: 'all', view: 'list', cur: null, undo: [], urls: [], count: 0 };
    let reading = false, playerEl = null;
    const url = b => { const u = URL.createObjectURL(b); S.urls.push(u); return u; };
    const media = [];
    const stopMedia = () => media.forEach(m => { try { m.pause(); } catch (e) {} });
    ctx.cleanup(() => { giCalm(); S.urls.forEach(u => URL.revokeObjectURL(u)); stopMedia(); if (playerEl) { playerEl.remove(); playerEl = null; } sys.hideSysBtns(false); });

    const locked = () => S.tab === 'files' && S.path[0] === 'system';
    const safeName = s => String(s || 'запись').replace(/[\\/:*?"<>|]+/g, '-').trim().slice(0, 46) || 'запись';
    const dayKey = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
    function dayLabel(ts) { const d = new Date(ts), n = new Date(); if (dayKey(d) === dayKey(n)) return 'Сегодня'; if (dayKey(d) === dayKey(new Date(n.getTime() - 864e5))) return 'Вчера'; return `${d.getDate()} ${MON[d.getMonth()]}`; }
    const QUESTION = `<svg class="qmark" viewBox="0 0 88 64" aria-hidden="true" focusable="false"><g class="q-hook" fill="none" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"><path d="M30 26 V18 Q30 14 34 14 H54 Q58 14 58 18 V26 Q58 30 54 30 H48 Q44 30 44 34 V41"/></g><circle class="q-dot" cx="44" cy="52" r="3.6" fill="currentColor"/></svg>`;

    async function load() {
      S.files = (await db.all('files')).sort((a, b) => b.createdAt - a.createdAt).map(f => ({ ...f, kind: ['image', 'audio', 'video'].includes(f.kind) ? f.kind : kindOf(f.name, f.mime) }));
      S.apps = (await db.all('apps')).sort((a, b) => b.updatedAt - a.updatedAt);
      S.sets = (await db.all('settings')).filter(r => !String(r.key).startsWith('uapp:')).sort((a, b) => String(a.key).localeCompare(String(b.key)));
      S.notes = (await db.all('notifications')).sort((a, b) => b.createdAt - a.createdAt);
    }
    function announce() { bus.emit('files', { from: 'files' }); }
    async function refresh() { if (reading) return; reading = true; try { await load(); if (S.view === 'list') paintList(); } finally { reading = false; } }
    async function commit() { await load(); if (S.view === 'list') paintList(); announce(); }

    const fileEntry = f => ({ id: f.id, name: f.name, type: 'file', kind: f.kind, size: f.size, createdAt: f.createdAt, source: f.source, blob: f.blob, mime: f.mime, w: f.w, h: f.h, ms: f.ms, locked: false });
    const dir = (name, lock, sub, ic) => ({ id: 'dir:' + name, name, type: 'folder', locked: !!lock, sub, ic: ic || 'folder' });
    function entriesAt(path) {
      const p = path;
      if (!p.length) return [dir('system', true, 'данные системы', 'lock'), dir('downloads', false, 'ваши файлы', 'folderOpen')];
      if (p[0] === 'downloads') return S.files.map(fileEntry);
      if (p[0] === 'system') {
        if (p.length === 1) return [dir('settings', true, 'настройки', 'settings'), dir('apps', true, 'программы', 'package'), dir('notifications', true, 'уведомления', 'bookmark')];
        if (p[1] === 'settings') return S.sets.map(r => { const text = JSON.stringify(r.value, null, 2); return { id: 'set:' + r.key, name: r.key + '.json', type: 'file', kind: 'text', size: new Blob([text]).size, locked: true, text }; });
        if (p[1] === 'apps') return S.apps.map(a => ({ id: 'app:' + a.id, name: sys.slug(a.name) + '.shnuk', type: 'file', kind: 'app', size: new Blob([String(a.code || '')]).size, createdAt: a.updatedAt, locked: true, text: String(a.code || ''), iconData: a.iconData }));
        if (p[1] === 'notifications') return S.notes.map((n, i) => { const text = JSON.stringify(n, null, 2); return { id: 'nt:' + n.id, name: safeName(n.title) + '-' + (i + 1) + '.json', type: 'file', kind: 'text', size: new Blob([text]).size, createdAt: n.createdAt, locked: true, text }; });
      }
      return [];
    }
    const recentList = () => S.files.slice(0, 80).map(f => ({ ...fileEntry(f), parr: ['downloads'] }));
    function collectDeep(path) { let out = []; for (const e of entriesAt(path)) { out.push({ ...e, parr: path.slice() }); if (e.type === 'folder' && !e.locked) out = out.concat(collectDeep([...path, e.name])); } return out; }
    function visible() { let l = S.tab === 'recent' ? recentList() : entriesAt(S.path).map(e => ({ ...e, parr: S.path.slice() })); if (S.kind === 'folder') l = l.filter(e => e.type === 'folder'); else if (S.kind !== 'all') l = l.filter(e => e.type === 'file' && e.kind === S.kind); return l; }
    const findEntry = id => visible().find(e => e.id === id) || recentList().find(e => e.id === id) || entriesAt(S.path).map(e => ({ ...e, parr: S.path.slice() })).find(e => e.id === id);
    const isEmpty = e => (e.blob && !e.blob.size) || (e.text != null && !String(e.text).trim());
    const rowOf = id => [...body.querySelectorAll('.fm-row')].find(r => r.dataset.id === id);

    root.innerHTML = `<div class="fm">
      <div class="fm-path" data-path hidden></div>
      <div class="fm-body scroll" data-body></div>
      <div class="fm-bar" data-bar role="tablist" aria-label="разделы файлового менеджера">
        <button class="fb-btn" data-act="recent" role="tab" aria-label="недавние">${gi('clock')}</button>
        <button class="fb-btn" data-act="files" role="tab" aria-label="файлы">${gi('folder')}</button>
        <button class="fb-btn" data-act="search" aria-label="поиск">${gi('search')}</button>
        <button class="fb-btn" data-act="menu" aria-label="фильтры и действия">${gi('settings')}</button>
      </div>
    </div>`;
    const fmEl = root.querySelector('.fm'), pathBar = root.querySelector('[data-path]'), body = root.querySelector('[data-body]'), bar = root.querySelector('[data-bar]'), btns = [...bar.querySelectorAll('.fb-btn')];
    const setPreviewMode = on => fmEl.classList.toggle('previewing', !!on);

    let pid = null, armed = null, playedBtn = null;
    const btnAt = clientX => btns.find(b => { const r = b.getBoundingClientRect(); return clientX >= r.left && clientX <= r.right; }) || null;
    function setArmed(b) { const ch = b !== armed; armed = b; btns.forEach(x => x.classList.toggle('armed', x === b)); if (b && ch) { giPlay(b); playedBtn = b; } }
    function fire(b) { if (!b) return; const k = b.dataset.act; if (k === 'menu') { openMenu(); return; } if (k === 'search') { openSearch(); return; } setTab(k); }
    bar.addEventListener('pointerdown', e => { if (e.button !== undefined && e.button !== 0) return; pid = e.pointerId; playedBtn = null; try { bar.setPointerCapture(pid); } catch (x) {} bar.classList.add('drag'); setArmed(btnAt(e.clientX)); e.preventDefault(); });
    bar.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; const b = btnAt(e.clientX); if (b !== armed) { setArmed(b); if (b) ui.haptic(3); } e.preventDefault(); });
    function finish(e, apply) { if (pid === null || (e.pointerId !== undefined && e.pointerId !== pid)) return; const t = armed; try { bar.releasePointerCapture(pid); } catch (x) {} pid = null; armed = null; bar.classList.remove('drag'); btns.forEach(x => x.classList.remove('armed')); if (apply && t) { if (t !== playedBtn) giPlay(t); fire(t); } playedBtn = null; }
    bar.addEventListener('pointerup', e => finish(e, true));
    bar.addEventListener('pointercancel', e => finish(e, false));
    bar.addEventListener('lostpointercapture', e => finish(e, false));
    btns.forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); giPlay(b); fire(b); } }));

    let lastY = 0;
    body.addEventListener('scroll', () => { const y = body.scrollTop, d = y - lastY; lastY = y; if (S.count < 15 || S.view !== 'list') { bar.classList.remove('hide'); return; } if (d > 6 && y > 40) bar.classList.add('hide'); else if (d < -6) bar.classList.remove('hide'); if (y <= 8) bar.classList.remove('hide'); }, { passive: true });
    function resetScroll() { body.scrollTop = 0; lastY = 0; bar.classList.remove('hide'); }
    function paintTabs() { btns.forEach(b => { const on = b.dataset.act === S.tab; b.classList.toggle('on', on); if (b.hasAttribute('role')) b.setAttribute('aria-selected', String(on)); }); }
    function navState() { ctx.nav(S.view !== 'list' || S.pick || S.sel.size || S.kind !== 'all' || S.tab === 'files' ? 'back' : 'close'); }
    function paintPath() {
      if (S.tab !== 'files' || S.view !== 'list') { pathBar.hidden = true; pathBar.innerHTML = ''; return; }
      const crumbs = [`<button class="fm-crumb${S.path.length ? '' : ' on'}" data-go="-1">ShnukOS</button>`];
      S.path.forEach((seg, i) => { crumbs.push(`<span class="fm-sep">/</span>`); crumbs.push(`<button class="fm-crumb${i === S.path.length - 1 ? ' on' : ''}" data-go="${i}">${esc(seg)}</button>`); });
      pathBar.innerHTML = crumbs.join('') + (locked() ? `<span class="fm-lock">${si('lock')}только чтение</span>` : '');
      pathBar.hidden = false;
      pathBar.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.go; go(i < 0 ? [] : S.path.slice(0, i + 1)); }));
    }
    function setTab(t) { if (S.tab === t && S.view === 'list') return; stopMedia(); S.tab = t; S.view = 'list'; S.sel.clear(); S.pick = false; S.kind = 'all'; S.cur = null; setPreviewMode(false); bar.hidden = false; paintTabs(); paintPath(); paintList(); resetScroll(); navState(); ui.haptic(5); }
    function go(path) { stopMedia(); S.tab = 'files'; S.path = path; S.view = 'list'; S.sel.clear(); S.pick = false; S.kind = 'all'; S.cur = null; setPreviewMode(false); bar.hidden = false; paintTabs(); paintPath(); paintList(); resetScroll(); navState(); ui.haptic(4); }

    function rowHTML(e) {
      const isDir = e.type === 'folder';
      const ic = isDir ? (e.ic || 'folder') : (KIND_ICON[e.kind] || 'file');
      const lbl = `<i class="lbl">удалить</i>`;
      return `<div class="fm-row${S.sel.has(e.id) ? ' sel' : ''}" data-id="${esc(e.id)}" style="--sw-open:0"><span class="fm-swipe-bg" aria-hidden="true"><span class="s-left">${swTrash()}${lbl}</span><span class="s-right">${lbl}${swTrash()}</span></span><span class="fm-row-in"><span class="fm-thumb${isDir ? ' dir' : ''}" data-th="${esc(e.id)}">${si(ic)}</span>${e.locked ? `<span class="fm-lockmark" aria-label="только чтение">${si('lock')}</span>` : ''}<button class="fm-name" data-open="${esc(e.id)}">${esc(e.name)}${!isDir && isEmpty(e) ? `<i class="fm-tag">пусто</i>` : ''}</button></span></div>`;
    }
    function paintList() {
      const list = visible();
      S.count = S.tab === 'recent' ? S.files.length : entriesAt(S.path).length;
      const undo = S.undo.length ? `<div class="undo"><span>Удалено ${S.undo.length} ${plural(S.undo.length, ['файл', 'файла', 'файлов'])}</span><button data-undo>вернуть</button></div>` : '';
      if (!list.length) {
        const filtered = S.kind !== 'all';
        const pic = filtered ? 'binoculars' : S.tab === 'recent' ? 'clock' : 'folder';
        body.innerHTML = undo + `<div class="empty">${si(pic)}<b>${filtered ? 'Ничего не найдено' : S.tab === 'recent' ? 'Пока пусто' : 'Папка пустая'}</b>${filtered ? `<button class="btn ghost" data-reset>сбросить фильтр</button>` : `<button class="btn" data-imp>${si('plus')}перенести с устройства</button>`}</div>`;
        body.querySelector('[data-imp]')?.addEventListener('click', importFiles);
        body.querySelector('[data-reset]')?.addEventListener('click', () => { S.kind = 'all'; paintList(); });
        bindUndo(); navState(); return;
      }
      let inner;
      if (S.tab === 'recent') { const days = {}; list.forEach(e => { const k = dayLabel(e.createdAt || 0); (days[k] = days[k] || []).push(e); }); inner = Object.entries(days).map(([k, l]) => `<div class="fm-day">${esc(k)}</div><div class="fm-list">${l.map(rowHTML).join('')}</div>`).join(''); }
      else inner = `<div class="fm-list">${list.map(rowHTML).join('')}</div>`;
      body.innerHTML = undo + inner;
      body.querySelectorAll('.fm-row').forEach(row => {
        const e = list.find(x => x.id === row.dataset.id); if (!e) return;
        row.querySelector('[data-open]').addEventListener('click', ev => { if (row.dataset.sup) return; ev.stopPropagation(); S.pick ? toggleSel(e) : openEntry(e); });
        row.addEventListener('click', () => { if (row.dataset.sup) return; S.pick ? toggleSel(e) : openEntry(e); });
        bindSwipe(row, e);
      });
      paintThumbs(body, list); bindUndo(); navState();
    }
    function paintThumbs(scope, list) {
      scope.querySelectorAll('[data-th]').forEach(t => {
        const e = list.find(x => x.id === t.dataset.th); if (!e) return;
        if (e.type === 'file' && e.kind === 'image' && e.blob && e.blob.size) { const im = document.createElement('img'); im.src = url(e.blob); im.alt = ''; im.loading = 'lazy'; im.addEventListener('error', () => { t.innerHTML = si('photo'); }, { once: true }); t.innerHTML = ''; t.appendChild(im); }
        else if (e.iconData) { const im = document.createElement('img'); im.src = e.iconData; im.alt = ''; im.addEventListener('error', () => { t.innerHTML = si('package'); }, { once: true }); t.innerHTML = ''; t.appendChild(im); }
      });
    }
    function bindUndo() { const b = body.querySelector('[data-undo]'); if (!b) return; b.addEventListener('click', async () => { for (const f of S.undo) await db.put('files', f); S.undo = []; await commit(); }); }
    function toggleSel(e) { const on = !S.sel.has(e.id); on ? S.sel.add(e.id) : S.sel.delete(e.id); const row = rowOf(e.id); if (row) row.classList.toggle('sel', on); navState(); ui.haptic(4); }
    function setPick(v) { S.pick = v; if (!v) { S.sel.clear(); body.querySelectorAll('.fm-row.sel').forEach(r => r.classList.remove('sel')); } navState(); }
    function bindSwipe(row, e) {
      const inner = row.querySelector('.fm-row-in'); if (!inner) return;
      let sx = 0, sy = 0, dx = 0, pid2 = null, active = false, over = false, axis = '';
      const clearSup = () => { clearTimeout(row.__sup); row.__sup = setTimeout(() => { delete row.dataset.sup; }, 380); };
      const setOpen = v => row.style.setProperty('--sw-open', v.toFixed(3));
      const settle = () => { row.classList.remove('swiping', 'armed', 'left', 'right'); inner.style.transform = ''; setOpen(0); };
      row.addEventListener('pointerdown', ev => { if (ev.button !== undefined && ev.button !== 0) return; if (pid2 !== null) return; clearTimeout(row.__sup); delete row.dataset.sup; pid2 = ev.pointerId; sx = ev.clientX; sy = ev.clientY; dx = 0; active = false; over = false; axis = ''; });
      row.addEventListener('pointermove', ev => { if (ev.pointerId !== pid2 || axis === 'y') return; const mx = ev.clientX - sx, my = ev.clientY - sy; if (!active) { if (Math.abs(my) > 9 && Math.abs(my) >= Math.abs(mx)) { axis = 'y'; pid2 = null; return; } if (Math.abs(mx) < 9 || Math.abs(mx) <= Math.abs(my)) return; axis = 'x'; active = true; try { row.setPointerCapture(ev.pointerId); } catch (x) {} row.classList.add('swiping'); row.dataset.sup = '1'; ui.haptic(4); } if (ev.cancelable) ev.preventDefault(); dx = mx; const a = Math.abs(dx), k = Math.min(1, a / SWIPE_TH), tx = Math.sign(dx) * (a > SWIPE_TH ? SWIPE_TH + (a - SWIPE_TH) * .34 : a); inner.style.transform = `translateX(${tx.toFixed(1)}px)`; setOpen(k); row.classList.toggle('right', dx > 0); row.classList.toggle('left', dx < 0); const no = a > SWIPE_TH; if (no !== over) { over = no; row.classList.toggle('armed', over); ui.haptic(over ? 12 : 3); } });
      const end = ev => { if (pid2 === null || (ev.pointerId !== undefined && ev.pointerId !== pid2)) return; try { row.releasePointerCapture(pid2); } catch (x) {} pid2 = null; const wa = active, d = dx; active = false; axis = ''; settle(); if (wa) { row.dataset.sup = '1'; clearSup(); if (Math.abs(d) > SWIPE_TH) { over = false; removeEntries([e]); } } else delete row.dataset.sup; dx = 0; over = false; };
      row.addEventListener('pointerup', end); row.addEventListener('pointercancel', end); row.addEventListener('lostpointercapture', end);
    }

    function openEntry(e) {
      if (!e) return;
      if (e.type === 'folder') { go([...(e.parr || S.path), e.name]); return; }
      stopMedia();
      if (e.kind === 'video' && e.blob && e.blob.size) { openPlayer(e); return; }
      preview(e);
    }

    /* ---------- полноэкранный плеер видео ---------- */
    const PLAY = '<span class="pp-play"></span>', PAUSE = '<span class="pp-pause"><i></i><i></i></span>';
    function closePlayer() {
      if (!playerEl) return;
      const v = playerEl.querySelector('video'); try { v?.pause(); } catch (e) {}
      playerEl.remove(); playerEl = null;
      sys.hideSysBtns(false);
      S.view = 'list'; S.cur = null; setPreviewMode(false);
      paintPath(); paintList(); resetScroll(); navState();
    }
    function openPlayer(e) {
      closePlayer(); stopMedia();
      S.view = 'player'; S.cur = e.id; setPreviewMode(false); pathBar.hidden = true;
      sys.hideSysBtns(true); ctx.nav('back');
      const ov = document.createElement('div'); ov.className = 'fpl';
      ov.innerHTML = `<video class="fpl-video" playsinline preload="auto"></video>
        <div class="fpl-load" data-load><span class="fpl-spin"></span><span>загрузка</span></div>
        <div class="fpl-err" data-err hidden>${si('x')}<b>Файл не проигрывается</b><button class="btn sm" data-dl2 data-anim>${gi('download')}скачать</button></div>
        <div class="fpl-bar">
          <button class="fpl-pp" data-pp aria-label="пуск пауза">${PLAY}</button>
          <span class="fpl-time" data-t>00:00 / 00:00</span>
          <span class="sld fpl-seek"><i class="track"></i><i class="fill"></i><i class="knob"></i><input type="range" min="0" max="1000" step="1" value="0" aria-label="перемотка"></span>
        </div>
        <button class="fpl-x" data-x aria-label="закрыть плеер">${si('x')}</button>`;
      root.appendChild(ov); playerEl = ov;
      const v = ov.querySelector('video'), load = ov.querySelector('[data-load]'), err = ov.querySelector('[data-err]'),
        pp = ov.querySelector('[data-pp]'), t = ov.querySelector('[data-t]'), seek = ov.querySelector('input'), fill = ov.querySelector('.fill'), knob = ov.querySelector('.knob');
      media.push(v);
      const paint = () => { const d = v.duration || 0, p = d ? v.currentTime / d : 0; fill.style.width = (p * 100) + '%'; knob.style.left = (p * 100) + '%'; if (document.activeElement !== seek) seek.value = String(Math.round(p * 1000)); t.textContent = `${fmt(v.currentTime)} / ${fmt(d)}`; };
      v.addEventListener('loadedmetadata', () => { load.hidden = true; paint(); });
      v.addEventListener('canplay', () => { load.hidden = true; paint(); });
      v.addEventListener('waiting', () => { load.hidden = false; });
      v.addEventListener('playing', () => { load.hidden = true; pp.innerHTML = PAUSE; });
      v.addEventListener('play', () => { pp.innerHTML = PAUSE; });
      v.addEventListener('pause', () => { pp.innerHTML = PLAY; });
      v.addEventListener('timeupdate', paint);
      v.addEventListener('ended', () => { pp.innerHTML = PLAY; paint(); });
      v.addEventListener('error', () => { load.hidden = true; err.hidden = false; ov.classList.add('bad'); });
      pp.addEventListener('click', () => { if (v.paused) v.play().catch(() => { err.hidden = false; ov.classList.add('bad'); }); else v.pause(); });
      v.addEventListener('click', () => { if (v.paused) v.play().catch(() => {}); else v.pause(); });
      seek.addEventListener('input', () => { if (v.duration) v.currentTime = (seek.value / 1000) * v.duration; paint(); });
      ov.querySelector('[data-dl2]').addEventListener('click', () => ui.download(e.name, e.blob));
      ov.querySelector('[data-x]').addEventListener('click', closePlayer);
      v.src = url(e.blob); v.load();
    }

    /* ---------- предпросмотр ---------- */
    async function preview(e) {
      S.view = 'preview'; S.cur = e.id; setPreviewMode(true); pathBar.hidden = true; bar.hidden = true; navState();
      const kic = KIND_ICON[e.kind] || 'file';
      let inner;
      if (isEmpty(e)) inner = `<div class="pv-empty">${si(kic)}<b>Файл пуст</b><span>В нём пока нет данных.</span></div>`;
      else if (e.kind === 'image' && e.blob) inner = `<img class="pv-img" data-img src="${url(e.blob)}" alt="${esc(e.name)}">`;
      else if (e.kind === 'audio' && e.blob) inner = `<div data-ap></div>`;
      else if (e.text != null) { const t = String(e.text); inner = `<pre class="pv-pre scroll">${esc(t.slice(0, 24000))}${t.length > 24000 ? '\n…' : ''}</pre>`; }
      else if (e.blob && (e.kind === 'text' || e.kind === 'app')) { const t = await e.blob.text(); inner = t.trim() ? `<pre class="pv-pre scroll">${esc(t.slice(0, 24000))}${t.length > 24000 ? '\n…' : ''}</pre>` : `<div class="pv-empty">${si(kic)}<b>Файл пуст</b></div>`; }
      else inner = `<div class="pv-icon">${si(kic)}</div>`;
      body.innerHTML = `<div class="fm-pvhead"><b>${esc(e.name)}</b></div><div class="pv">${inner}</div>
        <div class="toolbar">${e.blob && e.blob.size ? `<button class="btn sm" data-dl data-anim>${gi('download')}скачать</button>` : ''}</div>`;
      resetScroll();
      const ap = body.querySelector('[data-ap]');
      if (ap) ap.appendChild(audioPlayer(e));
      body.querySelector('[data-img]')?.addEventListener('error', () => { const pv = body.querySelector('.pv'); if (pv) pv.innerHTML = `<div class="pv-empty">${si('photo')}<b>Кадр не читается</b><span>Формат не поддерживается браузером.</span></div>`; }, { once: true });
      body.querySelector('[data-dl]')?.addEventListener('click', () => ui.download(e.name, e.blob));
    }

    /* ---------- аудиоплеер: корректное время, перемотка, конец, ошибки ---------- */
    function audioPlayer(e) {
      const a = new Audio();
      a.preload = 'metadata';
      a.src = url(e.blob);
      media.push(a);
      const hs = (e.peaks && e.peaks.length ? e.peaks : Array.from({ length: 56 }, (_, i) => 18 + Math.abs(Math.sin(i * .33)) * 70)).slice(0, 96);
      const bars = hs.map(v => `<i style="height:${Math.max(6, Math.min(100, v))}%"></i>`).join('');
      const el = document.createElement('div');
      el.className = 'rp';
      el.innerHTML = `<button class="rp-pp" data-pp aria-label="пуск пауза">${PLAY}</button>
        <div class="rp-mid">
          <div class="rp-wave" data-w><div class="rp-base">${bars}</div><div class="rp-fill" data-f>${bars}</div></div>
          <div class="rp-time"><span data-c>0:00</span><span data-d>0:00</span></div>
        </div>`;
      const pp = el.querySelector('[data-pp]'), w = el.querySelector('[data-w]'), f = el.querySelector('[data-f]'),
        c = el.querySelector('[data-c]'), d = el.querySelector('[data-d]');
      let total = 0, seeking = false, dead = false;

      const paint = () => {
        if (dead) return;
        const p = total ? a.currentTime / total : 0;
        f.style.clipPath = `inset(0 ${(100 - p * 100).toFixed(2)}% 0 0)`;
        c.textContent = fmt(a.currentTime);
        d.textContent = total ? fmt(total) : '0:00';
      };
      const setIcon = playing => { pp.innerHTML = playing ? PAUSE : PLAY; };

      a.addEventListener('loadedmetadata', () => { total = isFinite(a.duration) ? a.duration : 0; paint(); });
      a.addEventListener('durationchange', () => { total = isFinite(a.duration) ? a.duration : 0; paint(); });
      a.addEventListener('timeupdate', paint);
      a.addEventListener('progress', () => { if (!total && isFinite(a.duration) && a.duration) { total = a.duration; paint(); } });
      a.addEventListener('play', () => setIcon(true));
      a.addEventListener('pause', () => setIcon(false));
      a.addEventListener('ended', () => { setIcon(false); a.currentTime = 0; paint(); });
      a.addEventListener('error', () => {
        dead = true;
        el.outerHTML = `<div class="pv-empty">${si('headphones')}<b>Звук не проигрывается</b><span>Формат не поддерживается браузером. Файл можно скачать.</span></div>`;
      });

      pp.addEventListener('click', () => {
        if (dead) return;
        if (a.paused) { media.forEach(m => { if (m !== a) { try { m.pause(); } catch (x) {} } }); a.play().catch(() => { dead = true; setIcon(false); }); }
        else a.pause();
      });
      const at = ev => {
        const r = w.getBoundingClientRect();
        const k = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
        if (total) { a.currentTime = k * total; paint(); }
      };
      w.addEventListener('pointerdown', ev => { seeking = true; try { w.setPointerCapture(ev.pointerId); } catch (x) {} at(ev); });
      w.addEventListener('pointermove', ev => { if (seeking) at(ev); });
      w.addEventListener('pointerup', () => { seeking = false; });
      w.addEventListener('pointercancel', () => { seeking = false; });
      paint();
      return el;
    }

    /* ---------- удаление ---------- */
    function refuseSheet() { sheet({ title: 'Нельзя', accent: '#e10600', body: `<div class="fm-notehead">${si('lock')}<p class="sh-text">Системные данные ShnukOS удалить нельзя.</p></div>`, actions: [{ label: 'понятно' }] }); }
    function removeEntries(list) {
      const ids = []; let lockedHit = false, label = '';
      for (const e of list) { if (!e) continue; if (!label) label = e.name; if (e.locked) { lockedHit = true; continue; } if (e.type === 'folder') { if (e.name === 'downloads') S.files.forEach(f => ids.push(f.id)); else lockedHit = true; } else ids.push(e.id); }
      if (!ids.length) { if (lockedHit) refuseSheet(); return; }
      const text = list.length === 1 ? `«${label}» будет удалено.` : `Будет удалено: ${ids.length}.`;
      confirm('Удалить', text + ' Сразу после удаления можно вернуть.', 'удалить', async () => {
        S.undo = S.files.filter(f => ids.includes(f.id));
        for (const id of ids) await db.del('files', id);
        S.sel.clear();
        if (S.view === 'preview') { S.view = 'list'; setPreviewMode(false); bar.hidden = false; paintPath(); }
        await commit();
      }, '#e10600');
    }

    /* ---------- операции ---------- */
    async function importFiles() {
      const picked = await ui.pickFiles({ multiple: true }); if (!picked.length) return;
      for (const file of picked) {
        const kind = kindOf(file.name, file.type);
        const rec = { id: ui.uid(), kind, name: file.name, mime: file.type || 'application/octet-stream', blob: file, size: file.size, createdAt: Date.now(), source: 'device' };
        if (kind === 'image' && file.size && !/svg/.test(file.type)) {
          const d = await new Promise(res => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { res({ w: im.naturalWidth, h: im.naturalHeight }); URL.revokeObjectURL(u); }; im.onerror = () => { res(null); URL.revokeObjectURL(u); }; im.src = u; });
          if (d) Object.assign(rec, d);
        }
        await db.put('files', rec);
      }
      await load(); go(['downloads']); announce();
      await sys.notify({ app: 'files', title: 'Файлы перенесены', body: `${picked.length} ${plural(picked.length, ['файл', 'файла', 'файлов'])} в downloads`, silent: true });
    }
    async function makeZip() {
      const ids = S.sel.size ? [...S.sel] : visible().filter(e => e.type === 'file' && e.blob).map(e => e.id);
      const list = S.files.filter(f => ids.includes(f.id) && f.blob && f.blob.size);
      if (!list.length) { sheet({ title: 'Нечего упаковывать', accent: '#e10600', body: `<div class="fm-notehead">${si('archive')}<p class="sh-text">Сначала выделите файлы.</p></div>`, actions: [{ label: 'понятно' }] }); return; }
      const parts = []; for (const f of list) parts.push({ name: f.name, data: new Uint8Array(await f.blob.arrayBuffer()) });
      const blob = ui.zipStore(parts); const d = new Date();
      await db.put('files', { id: ui.uid(), kind: 'archive', name: `архив-${d.getFullYear()}-${ui.pad(d.getMonth() + 1)}-${ui.pad(d.getDate())}-${ui.pad(d.getHours())}${ui.pad(d.getMinutes())}.zip`, mime: 'application/zip', blob, size: blob.size, createdAt: Date.now(), source: 'shnuk' });
      S.sel.clear(); await load(); go(['downloads']); announce();
    }
    async function downloadSelected() {
      const ids = S.sel.size ? [...S.sel] : (S.cur ? [S.cur] : []);
      const list = S.files.filter(f => ids.includes(f.id) && f.blob && f.blob.size);
      if (!list.length) { sheet({ title: 'Скачать файлы', accent: '#e10600', body: `<div class="fm-notehead">${si('download')}<p class="sh-text">Сначала выделите файлы.</p></div>`, actions: [{ label: 'понятно' }] }); return; }
      if (list.length === 1) { ui.download(list[0].name, list[0].blob); return; }
      const parts = []; for (const f of list) parts.push({ name: f.name, data: new Uint8Array(await f.blob.arrayBuffer()) });
      ui.download('shnuk-files.zip', ui.zipStore(parts));
    }
    async function installDevice() {
      const p = await ui.pickFiles({ accept: '.shnuk,application/json' }); if (!p.length) return;
      try {
        const app = await sys.parseShnuk(await p[0].text());
        const r = await sys.install(app);
        await db.put('files', { id: ui.uid(), kind: 'app', name: p[0].name, mime: 'application/x-shnuk-app', blob: p[0], size: p[0].size, createdAt: Date.now(), source: 'device' });
        await load(); go(['downloads']); announce();
        sheet({ title: r.updated ? 'Обновлено' : 'Установлено', accent: '#0a8f3c', body: `<div class="fm-notehead">${si('check')}<p class="sh-text">«${esc(r.app.name)}» готова к запуску.</p></div>`, actions: [{ label: 'готово' }, { label: 'открыть', kind: 'ghost', fn: c => { c(); sys.open(r.app.id); } }] });
      } catch (err) {
        sheet({ title: 'Не установилось', accent: '#e10600', body: `<div class="fm-notehead">${si('x')}<p class="sh-text">${esc(ruErr(err))}</p></div>`, actions: [{ label: 'понятно' }] });
      }
    }
    function backup() {
      const el = document.createElement('div');
      el.innerHTML = `<div class="fm-notehead">${si('bookmark')}<p class="sh-text">Бэкап соберёт настройки, программы и все файлы downloads одним файлом.</p></div><div class="note" data-note>Собираем данные…</div>`;
      let pack = null;
      sheet({ title: 'Полный бэкап', accent: '#e10600', body: el, actions: [
        { label: 'закрыть', kind: 'ghost' },
        { label: 'скачать', fn: c => { if (!pack) return; ui.download('shnuk-backup.json', JSON.stringify(pack), 'application/json'); c(); } },
        { label: 'в downloads', kind: 'ghost', fn: async c => { if (!pack) return; const b = new Blob([JSON.stringify(pack)], { type: 'application/json' }); await db.put('files', { id: ui.uid(), kind: 'text', name: 'shnuk-backup.json', mime: 'application/json', blob: b, size: b.size, createdAt: Date.now(), source: 'backup' }); await load(); go(['downloads']); announce(); c(); } }
      ] });
      (async () => {
        try {
          const stores = await db.dump();
          for (const st of Object.keys(stores)) for (const row of stores[st]) if (row?.blob instanceof Blob) row.blob = { __b: await ui.b64(row.blob), mime: row.blob.type };
          pack = { shnuk: 'backup', format: 1, version: '2.0', exportedAt: new Date().toISOString(), stores };
          const n = el.querySelector('[data-note]'); n.className = 'note ok';
          n.textContent = `Готово: ${Object.values(stores).reduce((a, b) => a + b.length, 0)} записей · ${bytes(new Blob([JSON.stringify(pack)]).size)}`;
        } catch (err) { const n = el.querySelector('[data-note]'); n.className = 'note bad'; n.textContent = 'Не собралось: ' + ruErr(err); }
      })();
    }
    async function restore() {
      const p = await ui.pickFiles({ accept: '.json,application/json' }); if (!p.length) return;
      let d; try { d = JSON.parse(await p[0].text()); } catch (e) { sheet({ title: 'Бэкап не прочитан', accent: '#e10600', body: `<div class="fm-notehead">${si('x')}<p class="sh-text">Файл повреждён.</p></div>`, actions: [{ label: 'понятно' }] }); return; }
      if (d?.shnuk !== 'backup' || !d.stores) { sheet({ title: 'Это не бэкап', accent: '#e10600', body: `<div class="fm-notehead">${si('binoculars')}<p class="sh-text">Выберите файл, созданный кнопкой «полный бэкап».</p></div>`, actions: [{ label: 'понятно' }] }); return; }
      const total = Object.values(d.stores).reduce((n, a) => n + (Array.isArray(a) ? a.length : 0), 0);
      confirm('Восстановить бэкап', `Текущие данные заменятся копией (${total} записей). Система перезапустится.`, 'восстановить', async () => {
        for (const st of Object.keys(d.stores)) { if (!Array.isArray(d.stores[st])) continue; for (const row of d.stores[st]) if (row?.blob?.__b) row.blob = ui.unb64(row.blob.__b, row.blob.mime); }
        await db.restore(d, 'replace'); location.reload();
      }, '#e10600');
    }

    /* ---------- поиск ---------- */
    function openSearch() {
      const el = document.createElement('div');
      el.innerHTML = `<span class="search">${si('search')}<input data-sq type="text" placeholder="имя файла или папки" aria-label="поиск"></span><div class="fm-sresults scroll" data-sr></div>`;
      const s = sheet({ title: 'Поиск', accent: '#e10600', body: el });
      const inp = el.querySelector('[data-sq]'), box = el.querySelector('[data-sr]'); let t = 0;
      const paint = () => {
        const q = inp.value.trim().toLowerCase();
        const pool = S.tab === 'recent' ? recentList() : collectDeep(S.path);
        const list = (q ? pool.filter(e => e.name.toLowerCase().includes(q)) : pool).slice(0, 60);
        if (!list.length) { if (!box.querySelector('.q-empty')) { box.innerHTML = `<div class="empty q-empty">${QUESTION}<b>Ничего не найдено</b><span>Попробуйте другое имя.</span></div>`; qFall(box.querySelector('.qmark')); } return; }
        box.innerHTML = `<div class="fm-list">${list.map(rowHTML).join('')}</div>`;
        box.querySelectorAll('.fm-row').forEach(row => { const e = list.find(x => x.id === row.dataset.id); row.addEventListener('click', () => { s.close(); openEntry(e); }); });
        paintThumbs(box, list);
      };
      inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(paint, 130); });
      paint(); setTimeout(() => inp.focus(), 280); ctx.cleanup(() => clearTimeout(t));
    }

    /* ---------- меню ---------- */
    function openMenu() {
      const el = document.createElement('div');
      const list = visible(); const pickable = list.filter(e => e.type === 'file' && !e.locked);
      const row = (a, ic, label, sub, danger) => `<button class="row${danger ? ' danger' : ''}" data-a="${a}"><span class="row-ic">${si(ic)}</span><span class="row-main"><span class="row-label">${esc(label)}</span><span class="row-sub">${esc(sub)}</span></span></button>`;
      el.innerHTML = `<div class="sec">Показать</div>
        <div class="chips">${FILTERS.map(([k, n]) => `<button class="chip${S.kind === k ? ' on' : ''}" data-f="${k}">${n}</button>`).join('')}</div>
        <div class="sec">Действия</div>
        <div class="group">
          ${row('pick', 'checkbox', S.pick ? 'Завершить выделение' : 'Выделить файлы', S.sel.size ? 'отмечено: ' + S.sel.size : 'отмеченные строки становятся красными')}
          ${row('all', 'check', S.sel.size && S.sel.size === pickable.length ? 'Снять выделение' : 'Выделить всё', pickable.length ? 'доступно файлов: ' + pickable.length : 'здесь нечего выделять')}
          ${row('imp', 'plus', 'Перенести с устройства', 'попадёт в ShnukOS / downloads')}
          ${row('dl', 'download', 'Скачать отмеченное', S.sel.size ? S.sel.size + ' отмечено' : 'сначала выделите файлы')}
          ${row('zip', 'archive', 'Собрать в архив', 'zip появится в downloads')}
          ${row('inst', 'install', 'Установить .shnuk', 'пакет программы с устройства')}
          ${row('backup', 'bookmark', 'Полный бэкап', 'все данные одним файлом')}
          ${row('restore', 'refresh', 'Восстановить бэкап', 'заменит текущие данные')}
          ${row('del', 'trash', 'Удалить отмеченное', locked() ? 'папка system только для чтения' : S.sel.size ? S.sel.size + ' отмечено' : 'смахните строку влево или вправо', true)}
        </div>
        <div class="note">${si('trash')} Смахните файл или папку, чтобы удалить с подтверждением.</div>
        ${locked() ? `<div class="note bad">${si('lock')} Вы внутри системной папки: файлы можно смотреть и скачивать, но не изменять.</div>` : ''}`;
      const s = sheet({ title: 'Фильтры и действия', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
      el.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { S.kind = b.dataset.f; el.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x.dataset.f === S.kind)); paintList(); }));
      const run = fn => { s.close(); fn(); };
      el.querySelector('[data-a="pick"]').addEventListener('click', () => { s.close(); setPick(!S.pick); });
      el.querySelector('[data-a="all"]').addEventListener('click', () => { s.close(); if (!pickable.length) return; S.pick = true; const all = S.sel.size === pickable.length; if (all) S.sel.clear(); else pickable.forEach(e => S.sel.add(e.id)); body.querySelectorAll('.fm-row').forEach(r => r.classList.toggle('sel', S.sel.has(r.dataset.id))); navState(); });
      el.querySelector('[data-a="imp"]').addEventListener('click', () => run(importFiles));
      el.querySelector('[data-a="dl"]').addEventListener('click', () => run(downloadSelected));
      el.querySelector('[data-a="zip"]').addEventListener('click', () => run(makeZip));
      el.querySelector('[data-a="inst"]').addEventListener('click', () => run(installDevice));
      el.querySelector('[data-a="backup"]').addEventListener('click', () => run(backup));
      el.querySelector('[data-a="restore"]').addEventListener('click', () => run(restore));
      el.querySelector('[data-a="del"]').addEventListener('click', () => { s.close(); removeEntries([...S.sel].map(id => findEntry(id)).filter(Boolean)); });
    }

    paintTabs(); paintPath();
    refresh().then(() => { resetScroll(); navState(); giOpen(bar, 70); });
    ctx.on('files', d => { if (d && d.from === 'files') return; refresh(); });
    ctx.on('apps', () => refresh());

    return {
      mode: 'close',
      back() {
        if (S.view === 'player') { closePlayer(); return true; }
        if (S.view === 'preview') { stopMedia(); S.view = 'list'; setPreviewMode(false); bar.hidden = false; paintPath(); paintList(); resetScroll(); navState(); return true; }
        if (S.pick) { setPick(false); return true; }
        if (S.sel.size) { S.sel.clear(); body.querySelectorAll('.fm-row.sel').forEach(r => r.classList.remove('sel')); navState(); return true; }
        if (S.kind !== 'all') { S.kind = 'all'; paintList(); return true; }
        if (S.tab === 'files' && S.path.length) { go(S.path.slice(0, -1)); return true; }
        if (S.tab === 'files') { setTab('recent'); return true; }
        return false;
      }
    };
  },
  onBack(i) { return i.back(); }
});