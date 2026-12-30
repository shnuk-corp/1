/* ---------- локальные анимированные иконки диктофона ---------- */
(() => {
  if (Shnuk.ui && Shnuk.ui.rgi) return;
  const R = {
    mic: {
      m: 'lift',
      o: '<g class="gi-m"><rect x="9.2" y="3.4" width="5.6" height="10.4" rx="2.8"/><path d="M6 11.4c0 3.3 2.7 6 6 6s6-2.7 6-6M12 17.4v3.2M9 20.6h6"/></g>',
      f: '<g class="gi-m"><rect x="9.2" y="3.4" width="5.6" height="10.4" rx="2.8"/><path d="M6 11.4c0 3.3 2.7 6 6 6s6-2.7 6-6M12 17.4v3.2M9 20.6h6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></g>'
    },
    /* стоп-квадрат без закруглений */
    stop: { m: 'pop', o: '<rect x="6.5" y="6.5" width="11" height="11"/>', f: '<rect x="6.5" y="6.5" width="11" height="11"/>' },
    check: { m: 'draw', o: '<path class="gi-m" d="M5 12.6l4.6 4.6L19 7.2"/>', f: '<path class="gi-m" d="M5 12.6l4.6 4.6L19 7.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' },
    x: { m: 'turn', o: '<g class="gi-m"><path d="M6.6 6.6l10.8 10.8M17.4 6.6L6.6 17.4"/></g>', f: '<g class="gi-m"><path d="M6.6 6.6l10.8 10.8M17.4 6.6L6.6 17.4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></g>' }
  };
  const rgi = (n, cls = '') => {
    const d = R[n] || R.mic;
    return `<svg class="gi${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" data-m="${d.m}" aria-hidden="true" focusable="false"><g class="gi-o" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d.o}</g><g class="gi-f" fill="currentColor" stroke="none">${d.f}</g></svg>`;
  };
  function rrun(g) {
    g.classList.remove('play'); void g.getBoundingClientRect().width;
    g.classList.add('play', 'lit');
    clearTimeout(g.__pt);
    g.__pt = setTimeout(() => g.classList.remove('play', 'lit'), 760);
  }
  function rplay(host) { const g = host && host.querySelector && host.querySelector('.gi'); if (g) rrun(g); }
  Shnuk.ui.rgi = rgi; Shnuk.ui.rgiPlay = rplay;
  document.addEventListener('pointerdown', e => { const h = e.target && e.target.closest && e.target.closest('[data-ranim]'); if (h) rplay(h); }, true);
  document.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.key !== ' ') return; const h = e.target && e.target.closest && e.target.closest('[data-ranim]'); if (h) rplay(h); }, true);
})();

Shnuk.register({
  id: 'rec', name: 'Звукозапись', accent: '#e10600',
  mount(root, ctx) {
    const { ui, db, sys } = ctx;
    const { esc, pad, dateShort } = ui;
    const rgi = ui.rgi;

    const ruErr = e => {
      const m = String(e && e.message || e || '');
      if (/[а-яё]/i.test(m)) return m;
      if (/not-allowed|permission|denied|NotAllowed/i.test(m)) return 'микрофон недоступен: нет разрешения';
      if (/notfound|not-found|devices/i.test(m)) return 'микрофон не найден';
      if (/mediarecorder|unsupported/i.test(m)) return 'браузер не умеет записывать звук';
      return 'запись не получилась';
    };

    const REC = { mr: null, stream: null, chunks: [], t0: 0, acc: 0, timer: 0, raf: 0, ac: null, an: null, hist: [], busy: false };
    let state = 'idle';
    const URLS = new Map();
    const P = { audio: null, id: null };

    root.innerHTML = `<div class="rec-studio">
      <div class="rec-mid" data-mid style="flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px"></div>
      <div class="rec-ctrl" style="margin-top:auto">
        <button class="rc-main" data-rec data-ranim aria-label="записать">${rgi('mic')}</button>
      </div>
    </div>`;
    const mid = root.querySelector('[data-mid]');
    const btn = root.querySelector('[data-rec]');

    const fmt = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };

    /* ---------- прослушивание ---------- */
    function stopPlay() { if (P.audio) { try { P.audio.pause(); } catch (e) {} } P.audio = null; P.id = null; }
    function rowUrl(r) { let u = URLS.get(r.id); if (!u) { u = URL.createObjectURL(r.blob); URLS.set(r.id, u); } return u; }
    async function loadRows() {
      const all = await db.all('files');
      return all.filter(f => f.kind === 'audio' && f.source === 'rec').sort((a, b) => b.createdAt - a.createdAt);
    }
    function paintPlay() {
      mid.querySelectorAll('.rec-row').forEach(row => {
        const on = row.dataset.id === P.id && P.audio && !P.audio.paused;
        row.classList.toggle('on', on);
        const ic = row.querySelector('.rec-ric');
        if (ic) ic.innerHTML = on ? '<span class="pp-pause"><i></i><i></i></span>' : '<span class="pp-play"></span>';
      });
    }
    function toggleRow(r) {
      if (P.id === r.id && P.audio) {
        if (P.audio.paused) P.audio.play().catch(() => {}); else P.audio.pause();
        paintPlay(); return;
      }
      stopPlay();
      const a = new Audio(rowUrl(r));
      P.audio = a; P.id = r.id;
      a.addEventListener('play', paintPlay);
      a.addEventListener('pause', paintPlay);
      a.addEventListener('ended', paintPlay);
      a.addEventListener('error', () => { stopPlay(); paintPlay(); });
      a.play().catch(() => { stopPlay(); paintPlay(); });
      paintPlay();
      ui.haptic(6);
    }

    /* ---------- простой: только список записей ---------- */
    function idle(rows) {
      state = 'idle';
      stopPlay();
      btn.innerHTML = rgi('mic');
      btn.setAttribute('aria-label', 'записать');
      btn.classList.remove('live');
      btn.disabled = false;
      const list = rows || [];
      mid.innerHTML = `<div class="rec-idle"><div class="rec-list scroll">${list.map(r => `<button class="rec-row" data-id="${esc(r.id)}">
        <span class="rec-ric"><span class="pp-play"></span></span>
        <span class="rec-main"><b>${esc(r.name)}</b><span>${dateShort(r.createdAt)} · ${fmt(r.ms || 0)}</span></span>
      </button>`).join('')}</div></div>`;
      mid.querySelectorAll('.rec-row').forEach(row => {
        const r = list.find(x => x.id === row.dataset.id);
        if (r) row.addEventListener('click', () => toggleRow(r));
      });
    }
    async function refreshIdle() {
      const rows = await loadRows();
      if (state !== 'rec') idle(rows);
    }
    function flash(icon, text, bad) {
      stopPlay();
      mid.innerHTML = `<div class="rec-flash">${rgi(icon)}<b>${esc(text)}</b></div>`;
      const g = mid.querySelector('.gi');
      if (g) { g.style.width = '44px'; g.style.height = '44px'; g.style.color = bad ? 'var(--red)' : 'var(--green)'; g.classList.add('play', 'lit'); }
      /* всегда возвращаем список, даже если состояние ещё «saving» */
      setTimeout(() => { refreshIdle(); }, 1100);
    }

    /* ---------- волна: серая и медленная ---------- */
    const WAVE_COLS = 44, WAVE_STEP = 130;
    function drawWave() {
      const cv = mid.querySelector('[data-wave]'); if (!cv) return;
      const card = cv.parentElement;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.max(1, card.clientWidth * dpr);
      cv.height = Math.max(1, card.clientHeight * dpr);
      const g = cv.getContext('2d');
      const dark = ui.isDark();
      const COL = dark ? 'rgba(240,240,240,.40)' : 'rgba(10,10,10,.30)';
      let lastPush = 0;
      cancelAnimationFrame(REC.raf);
      const loop = now => {
        REC.raf = requestAnimationFrame(loop);
        const W = cv.width, H = cv.height;
        g.clearRect(0, 0, W, H);
        let lvl = 0;
        if (REC.an) {
          const buf = new Uint8Array(REC.an.fftSize);
          REC.an.getByteTimeDomainData(buf);
          let s = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; s += v * v; }
          lvl = Math.sqrt(s / buf.length);
        }
        if (now - lastPush >= WAVE_STEP) { lastPush = now; REC.hist.push(lvl); if (REC.hist.length > WAVE_COLS) REC.hist.shift(); }
        const bw = W / WAVE_COLS;
        g.fillStyle = COL;
        for (let i = 0; i < REC.hist.length; i++) {
          const h = Math.max(H * .07, Math.min(H * .9, REC.hist[i] * H * 2.8));
          g.fillRect(i * bw + bw * .24, (H - h) / 2, bw * .52, h);
        }
      };
      REC.raf = requestAnimationFrame(loop);
    }

    /* ---------- запись ---------- */
    async function start() {
      if (REC.busy || state === 'rec') return;
      REC.busy = true;
      stopPlay();
      let stream;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
      catch (e) { REC.busy = false; flash('x', ruErr(e), true); return; }
      let mr;
      try {
        const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', ''].find(t => !t || (window.MediaRecorder && MediaRecorder.isTypeSupported(t)));
        mr = mime ? new MediaRecorder(stream, mime ? { mimeType: mime } : undefined) : new MediaRecorder(stream);
      } catch (e) { stream.getTracks().forEach(t => t.stop()); REC.busy = false; flash('x', ruErr(e), true); return; }
      REC.mr = mr; REC.stream = stream; REC.chunks = []; REC.hist = [];
      REC.t0 = Date.now(); REC.acc = 0;
      mr.ondataavailable = ev => { if (ev.data && ev.data.size) REC.chunks.push(ev.data); };
      mr.onstop = finish;
      mr.start(250);
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        REC.ac = new AC();
        const src = REC.ac.createMediaStreamSource(stream);
        REC.an = REC.ac.createAnalyser(); REC.an.fftSize = 512;
        src.connect(REC.an);
      } catch (e) { REC.an = null; }
      state = 'rec';
      mid.innerHTML = `<span class="rec-time" data-t>00:00</span>
        <div class="rec-wave-card" style="width:100%"><canvas class="rec-wave" data-wave></canvas></div>`;
      btn.innerHTML = rgi('stop');
      btn.setAttribute('aria-label', 'остановить и сохранить');
      btn.classList.add('live');
      REC.busy = false;
      clearInterval(REC.timer);
      REC.timer = setInterval(() => { const el = mid.querySelector('[data-t]'); if (el) el.textContent = fmt(REC.acc + (Date.now() - REC.t0)); }, 200);
      drawWave();
      ui.haptic(12);
    }
    function stop() {
      if (state !== 'rec' || !REC.mr) return;
      REC.acc += Date.now() - REC.t0;
      clearInterval(REC.timer); REC.timer = 0;
      cancelAnimationFrame(REC.raf);
      state = 'saving';
      btn.disabled = true;
      try { REC.mr.stop(); } catch (e) { finish(); }
    }
    function hardStop() {
      clearInterval(REC.timer); REC.timer = 0;
      cancelAnimationFrame(REC.raf);
      if (REC.mr) { try { REC.mr.onstop = null; REC.mr.stop(); } catch (e) {} }
      if (REC.stream) REC.stream.getTracks().forEach(t => t.stop());
      if (REC.ac) { try { REC.ac.close(); } catch (e) {} }
      REC.mr = null; REC.stream = null; REC.ac = null; REC.an = null;
    }
    async function finish() {
      const mr = REC.mr, stream = REC.stream, ms = REC.acc, chunks = REC.chunks.slice();
      hardStop();
      if (stream) stream.getTracks().forEach(t => t.stop());
      state = 'idle';
      const mime = (mr && mr.mimeType) || 'audio/webm';
      const blob = new Blob(chunks, { type: mime });
      if (!blob.size || ms < 400) { flash('x', 'слишком коротко', true); return; }
      const peaks = await computePeaks(blob);
      const d = new Date();
      const name = `запись-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}${mime.includes('mp4') ? '.m4a' : '.webm'}`;
      await db.put('files', { id: ui.uid(), kind: 'audio', name, mime, blob, size: blob.size, createdAt: Date.now(), source: 'rec', ms, peaks });
      Shnuk.bus.emit('files', { from: 'rec' });
      flash('check', 'сохранено');
      ui.haptic(10);
    }
    async function computePeaks(blob) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ac = new AC();
        const ab = await blob.arrayBuffer();
        const buf = await ac.decodeAudioData(ab.slice(0));
        const data = buf.getChannelData(0);
        const N = 56, out = [], step = Math.floor(data.length / N) || 1;
        for (let i = 0; i < N; i++) { let m = 0; for (let j = i * step; j < (i + 1) * step && j < data.length; j += 8) m = Math.max(m, Math.abs(data[j])); out.push(Math.round(12 + m * 82)); }
        ac.close();
        return out;
      } catch (e) { return null; }
    }

    btn.addEventListener('click', () => { state === 'rec' ? stop() : start(); });

    ctx.cleanup(() => {
      hardStop(); stopPlay();
      URLS.forEach(u => URL.revokeObjectURL(u)); URLS.clear();
    });
    refreshIdle();

    return {
      mode: 'close',
      back() {
        if (state === 'rec') { hardStop(); state = 'idle'; refreshIdle(); return true; }
        if (P.audio && !P.audio.paused) { stopPlay(); paintPlay(); return true; }
        return false;
      }
    };
  },
  onBack(i) { return i.back(); }
});