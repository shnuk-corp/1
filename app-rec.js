Shnuk.register({
  id: 'rec', name: 'Звукозапись',
  mount(root, ctx) {
    const { ui, db, sys } = ctx;
    const { icon, esc, bytes, dur, plural, dateShort } = ui;
    const S = { list: [], view: 'list', cur: null, urls: [], state: 'idle', ms: 0, t0: 0, tick: 0, stream: null, mr: null, chunks: [], ac: null, an: null, raf: 0, level: 0, peaks: [], mime: '', undo: [], play: null, text: '', asr: null };
    const url = b => { const u = URL.createObjectURL(b); S.urls.push(u); return u; };
    const stopAll = () => {
      cancelAnimationFrame(S.raf); S.raf = 0;
      clearInterval(S.tick); S.tick = 0;
      stopAsr();
      try { if (S.mr && S.mr.state === 'recording') S.mr.stop(); } catch (e) {}
      try { S.stream?.getTracks().forEach(t => t.stop()); } catch (e) {}
      try { S.ac?.close(); } catch (e) {}
      S.stream = null; S.mr = null; S.ac = null; S.an = null;
      try { S.play?.pause(); } catch (e) {}
      S.play = null;
    };
    ctx.cleanup(() => { S.urls.forEach(u => URL.revokeObjectURL(u)); stopAll(); });
    const supported = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

    /* ---------- распознавание речи ---------- */
    function startAsr() {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return;
      try {
        const r = new SR();
        r.lang = 'ru-RU'; r.continuous = true; r.interimResults = true;
        r.onresult = e => {
          let fin = '', inter = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const t = e.results[i][0].transcript;
            if (e.results[i].isFinal) fin += t + ' '; else inter += t;
          }
          if (fin) S.text = (S.text + ' ' + fin).replace(/\s+/g, ' ').trim();
          const el = root.querySelector('[data-asr]');
          if (el) el.textContent = (S.text + (inter ? ' ' + inter : '')).trim();
        };
        r.onend = () => { if (S.state === 'rec' && S.asr === r) { try { r.start(); } catch (e) {} } };
        r.onerror = () => {};
        r.start();
        S.asr = r;
      } catch (e) { S.asr = null; }
    }
    function stopAsr() {
      if (!S.asr) return;
      try { S.asr.onend = null; S.asr.stop(); } catch (e) {}
      S.asr = null;
    }

    root.innerHTML = `<div class="ap rec-app"><div class="ap-body scroll" data-body></div></div>`;
    const body = root.querySelector('[data-body]');

    async function load() { S.list = (await db.all('files')).filter(f => f.kind === 'audio').sort((a, b) => b.createdAt - a.createdAt); }

    function shell() { S.view = 'list'; S.cur = null; ctx.nav('close'); paint(); }
    function paint() {
      const total = S.list.reduce((s, f) => s + (f.ms || 0), 0);
      body.innerHTML = `<div class="rec-cta"><button class="rec-big" data-new aria-label="записать">${icon('rec')}</button>
        <div class="rec-cta-t"><b>Записать звук</b><span>${S.list.length ? S.list.length + ' ' + plural(S.list.length, ['запись', 'записи', 'записей']) + ' · ' + dur(total) : 'Речь распознаётся сама и появится на экране.'}</span></div></div>
        ${S.undo.length ? `<div class="undo"><span>Удалено ${S.undo.length} ${plural(S.undo.length, ['запись', 'записи', 'записей'])}</span><button data-undo>вернуть</button></div>` : ''}
        <div class="list" data-list></div>`;
      body.querySelectorAll('[data-new]').forEach(b => b.addEventListener('click', studio));
      body.querySelector('[data-undo]')?.addEventListener('click', async () => {
        for (const f of S.undo) await db.put('files', f);
        S.undo = []; await load(); Shnuk.bus.emit('files'); paint();
      });
      const box = body.querySelector('[data-list]');
      if (!S.list.length) {
        box.innerHTML = `<div class="empty">${icon('music')}<b>Записей пока нет</b><span>Нажмите красную кнопку — волна и распознанный текст появятся сразу.</span></div>`;
        return;
      }
      box.innerHTML = S.list.map(f => `<div class="lrow" data-id="${f.id}">
        <button class="lplay" data-play="${f.id}" aria-label="играть">${icon('play')}</button>
        <button class="lmain" data-open="${f.id}"><b>${esc(f.name)}</b><span>${dur(f.ms || 0)} · ${dateShort(f.createdAt)}</span></button>
        <button class="ib" data-info="${f.id}" aria-label="о записи">${icon('info')}</button></div>`).join('');
      box.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => detail(b.dataset.open)));
      box.querySelectorAll('[data-info]').forEach(b => b.addEventListener('click', () => info(b.dataset.info)));
      box.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => togglePlay(b.dataset.play, b)));
    }
    function togglePlay(id, btn) {
      const f = S.list.find(x => x.id === id); if (!f) return;
      if (S.play && S.play.dataset.id === id && !S.play.paused) { S.play.pause(); btn.innerHTML = icon('play'); return; }
      try { S.play?.pause(); } catch (e) {}
      body.querySelectorAll('[data-play]').forEach(x => x.innerHTML = icon('play'));
      const a = new Audio(url(f.blob));
      a.dataset.id = id; S.play = a;
      a.addEventListener('ended', () => { btn.innerHTML = icon('play'); });
      a.addEventListener('error', () => { btn.innerHTML = icon('play'); });
      a.play().then(() => { btn.innerHTML = icon('pause'); }).catch(() => { btn.innerHTML = icon('play'); });
    }
    function info(id) {
      const f = S.list.find(x => x.id === id); if (!f) return;
      const el = document.createElement('div');
      el.innerHTML = `<div class="fm-infohead"><span class="fm-infoic">${icon('music')}</span><b>${esc(f.name)}</b></div>
        <div class="ac-list">
          <div class="ac-row"><span class="ac-main"><b>Длительность</b><span>${dur(f.ms || 0)}</span></span></div>
          <div class="ac-row"><span class="ac-main"><b>Размер</b><span>${bytes(f.size || 0)}</span></span></div>
          <div class="ac-row"><span class="ac-main"><b>Создана</b><span>${dateShort(f.createdAt)}</span></span></div>
          <div class="ac-row"><span class="ac-main"><b>Формат</b><span>${esc(f.mime || 'audio/webm')}</span></span></div>
          <div class="ac-row"><span class="ac-main"><b>Где лежит</b><span>ShnukOS / downloads</span></span></div>
          ${f.asr ? `<div class="ac-row"><span class="ac-main"><b>Распознанная речь</b><span>${esc(f.asr)}</span></span></div>` : ''}
        </div>`;
      ui.sheet({ title: 'О записи', accent: '#e10600', body: el, actions: [
        { label: 'закрыть', kind: 'ghost' },
        { label: 'скачать', kind: 'ghost', fn: c => { ui.download(f.name, f.blob); c(); } },
        { label: 'удалить', kind: 'ghost', fn: c => { c(); removeOne(f); } }
      ] });
    }
    function removeOne(f) {
      ui.confirm('Удалить запись', `«${f.name}» будет удалена. Сразу после удаления её можно вернуть.`, 'удалить', async () => {
        S.undo = [f]; await db.del('files', f.id); Shnuk.bus.emit('files');
        await load(); shell();
      }, '#e10600');
    }

    function studio() {
      S.view = 'studio'; ctx.nav('back');
      S.state = 'idle'; S.ms = 0; S.peaks = []; S.chunks = []; S.text = '';
      body.innerHTML = `<div class="rec-studio">
        <div class="rec-time" data-time>0:00</div>
        <div class="rec-wave-wrap"><canvas class="rec-wave" data-wave></canvas></div>
        <div class="rec-asr scroll" data-asr></div>
        <div class="rec-ctrl">
          <button class="rc-btn" data-cancel disabled>${icon('close')}<span>сброс</span></button>
          <button class="rc-main" data-toggle>${icon('rec')}<span>запись</span></button>
          <button class="rc-btn" data-pause disabled>${icon('pause')}<span>пауза</span></button>
        </div>
      </div>`;
      const cv = body.querySelector('[data-wave]');
      const timeEl = body.querySelector('[data-time]');
      const bT = body.querySelector('[data-toggle]');
      const bP = body.querySelector('[data-pause]');
      const bC = body.querySelector('[data-cancel]');

      const fit = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(1, r.width * dpr); cv.height = Math.max(1, r.height * dpr); };
      fit();
      const ro = new ResizeObserver(fit); ro.observe(cv);
      ctx.cleanup(() => ro.disconnect());

      function draw() {
        const x = cv.getContext('2d'), w = cv.width, h = cv.height;
        x.clearRect(0, 0, w, h);
        const n = Math.max(40, Math.floor(w / (6 * (devicePixelRatio || 1))));
        const data = S.peaks.slice(-n);
        const bw = w / n;
        for (let i = 0; i < n; i++) {
          const v = data[i] ?? 0;
          if (v <= .012) continue;
          const bh = Math.max(3, v * h * .92);
          x.fillStyle = S.state === 'rec' ? `rgba(10,12,16,${(.34 + v * .66).toFixed(3)})` : `rgba(10,12,16,${(.16 + v * .46).toFixed(3)})`;
          x.fillRect(i * bw + bw * .2, (h - bh) / 2, bw * .6, bh);
        }
        S.raf = requestAnimationFrame(draw);
      }
      S.raf = requestAnimationFrame(draw);

      function sample() {
        if (!S.an) return;
        const buf = new Uint8Array(S.an.fftSize);
        S.an.getByteTimeDomainData(buf);
        let peak = 0;
        for (let i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i] - 128) / 128);
        S.level = S.level * .6 + peak * .4;
        S.peaks.push(Math.min(1, S.level * 1.8));
        if (S.peaks.length > 900) S.peaks.shift();
      }
      function setTime() {
        const ms = S.ms + (S.state === 'rec' ? Date.now() - S.t0 : 0);
        timeEl.textContent = dur(ms);
      }
      let blob = null;
      function finish() {
        blob = new Blob(S.chunks, { type: S.mime || 'audio/webm' });
        const save = document.createElement('div');
        save.className = 'rec-save';
        save.innerHTML = `<button class="btn" data-save>${icon('save')}сохранить</button>`;
        body.querySelector('.rec-studio').insertBefore(save, body.querySelector('.rec-ctrl'));
        const a = document.createElement('audio');
        a.controls = true; a.className = 'rec-play'; a.src = url(blob);
        body.querySelector('.rec-wave-wrap').after(a);
        save.querySelector('[data-save]').addEventListener('click', async () => {
          if (!blob) return;
          const d = new Date();
          const ext = /mp4/.test(S.mime) ? 'm4a' : /ogg/.test(S.mime) ? 'ogg' : 'webm';
          const name = `запись ${d.getFullYear()}-${ui.pad(d.getMonth() + 1)}-${ui.pad(d.getDate())} ${ui.pad(d.getHours())}-${ui.pad(d.getMinutes())}-${ui.pad(d.getSeconds())}.${ext}`;
          await db.put('files', { id: ui.uid(), kind: 'audio', name, mime: S.mime || 'audio/webm', blob, size: blob.size, ms: S.ms, asr: S.text || '', peaks: S.peaks.filter((_, i) => i % 4 === 0).slice(0, 240).map(v => Math.round(v * 100)), createdAt: Date.now(), source: 'rec' });
          Shnuk.bus.emit('files');
          await sys.notify({ app: 'rec', title: 'Запись сохранена', body: `${name} · ${dur(S.ms)}`, silent: true });
          stopAll(); await load(); shell();
        });
      }
      async function start() {
        if (!supported()) return;
        try { S.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
        catch (e) { return; }
        const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
        S.mime = types.find(t => window.MediaRecorder.isTypeSupported?.(t)) || '';
        try { S.mr = new MediaRecorder(S.stream, S.mime ? { mimeType: S.mime } : undefined); } catch (e) { S.mr = new MediaRecorder(S.stream); }
        S.chunks = [];
        S.mr.addEventListener('dataavailable', e => { if (e.data?.size) S.chunks.push(e.data); });
        S.mr.addEventListener('stop', () => { if (S.state !== 'idle') finish(); });
        S.mr.start(250);
        try {
          S.ac = new (window.AudioContext || window.webkitAudioContext)();
          const src = S.ac.createMediaStreamSource(S.stream);
          S.an = S.ac.createAnalyser(); S.an.fftSize = 1024; src.connect(S.an);
        } catch (e) {}
        S.state = 'rec'; S.t0 = Date.now(); S.peaks = [];
        clearInterval(S.tick);
        S.tick = setInterval(() => { sample(); setTime(); }, 60);
        startAsr();
        bT.innerHTML = icon('stop') + '<span>стоп</span>';
        bT.classList.add('live');
        bP.disabled = false; bC.disabled = false;
        ui.haptic(12);
      }
      function pause() {
        if (S.state === 'rec') {
          S.ms += Date.now() - S.t0;
          try { S.mr.pause(); } catch (e) {}
          stopAsr();
          S.state = 'pause';
          bP.innerHTML = icon('play') + '<span>дальше</span>';
          clearInterval(S.tick); S.tick = setInterval(setTime, 200);
        } else if (S.state === 'pause') {
          try { S.mr.resume(); } catch (e) {}
          S.state = 'rec'; S.t0 = Date.now();
          bP.innerHTML = icon('pause') + '<span>пауза</span>';
          clearInterval(S.tick); S.tick = setInterval(() => { sample(); setTime(); }, 60);
          startAsr();
        }
      }
      function stop() {
        if (S.state === 'rec') S.ms += Date.now() - S.t0;
        S.state = 'done';
        clearInterval(S.tick); S.tick = 0;
        stopAsr();
        try { S.mr.stop(); } catch (e) { finish(); }
        try { S.stream?.getTracks().forEach(t => t.stop()); } catch (e) {}
        try { S.ac?.close(); } catch (e) {}
        S.an = null;
        bT.classList.remove('live');
        bT.innerHTML = icon('rec') + '<span>заново</span>';
        bP.disabled = true;
        setTime();
      }
      bT.addEventListener('click', () => {
        if (S.state === 'idle' || S.state === 'done') {
          body.querySelector('.rec-play')?.remove();
          body.querySelector('.rec-save')?.remove();
          S.ms = 0; S.text = '';
          const asr = body.querySelector('[data-asr]'); if (asr) asr.textContent = '';
          start();
        } else stop();
      });
      bP.addEventListener('click', pause);
      bC.addEventListener('click', () => { stopAll(); studio(); });
    }

    function detail(id) {
      const f = S.list.find(x => x.id === id); if (!f) return;
      S.view = 'detail'; S.cur = id; ctx.nav('back');
      const peaks = Array.isArray(f.peaks) ? f.peaks : [];
      body.innerHTML = `<div class="rec-detail">
        <div class="rec-bars">${(peaks.length ? peaks : new Array(56).fill(18)).map((v, i) => `<i style="height:${Math.max(4, v)}%;--i:${i}"></i>`).join('')}</div>
        <audio class="rec-play" controls src="${url(f.blob)}"></audio>
        ${f.asr ? `<div class="rec-asr static">${esc(f.asr)}</div>` : ''}
        <div class="toolbar"><button class="btn sm ghost" data-ren>${icon('edit')}переименовать</button></div>
      </div>`;
      body.querySelector('[data-ren]').addEventListener('click', () => {
        const el = document.createElement('div');
        el.innerHTML = `<input class="input" data-n value="${esc(f.name)}" maxlength="90">`;
        ui.sheet({ title: 'Переименовать', accent: '#e10600', body: el, actions: [{ label: 'отмена', kind: 'ghost' }, { label: 'сохранить', fn: async c => { const v = el.querySelector('[data-n]').value.trim(); if (v) { f.name = v; await db.put('files', f); Shnuk.bus.emit('files'); await load(); detail(id); } c(); } }] });
      });
    }

    load().then(shell);
    ctx.on('files', async () => { if (S.view === 'list') { await load(); paint(); } });
    return { mode: 'close', back() { if (S.view !== 'list') { stopAll(); shell(); return true; } return false; } };
  },
  onBack(i) { return i.back(); }
});