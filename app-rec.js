Shnuk.register({
  id: 'rec', name: 'Звукозапись',
  mount(root, ctx) {
    const { ui, db, sys } = ctx;
    const { icon, esc, bytes, dur, plural, dateShort } = ui;
    const S = { 
      list: [], view: 'list', cur: null, urls: [], 
      state: 'idle', ms: 0, t0: 0, tick: 0, 
      stream: null, mr: null, chunks: [], 
      ac: null, an: null, raf: 0, level: 0, 
      peaks: [], disp: [], mime: '', 
      undo: [], play: null, text: '',
      asr: null, asrRestartCount: 0
    };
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

    /* ---------- устойчивое распознавание речи ---------- */
    function startAsr() {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return;
      
      // Сбрасываем счетчик перезапусков
      S.asrRestartCount = 0;
      
      function spawnRecognition() {
        if (S.state !== 'rec') return;
        
        try {
          const r = new SR();
          r.lang = 'ru-RU'; 
          r.continuous = true; 
          r.interimResults = true;
          r.maxAlternatives = 1;
          
          let finalTranscript = '';
          
          r.onresult = e => {
            let interim = '';
            for (let i = e.resultIndex; i < e.results.length; i++) {
              const transcript = e.results[i][0].transcript;
              if (e.results[i].isFinal) {
                finalTranscript += transcript + ' ';
                S.text += transcript + ' ';
              } else {
                interim += transcript;
              }
            }
            const el = root.querySelector('[data-asr]');
            if (el) {
              el.textContent = S.text + interim;
              el.scrollTop = el.scrollHeight;
            }
          };
          
          r.onerror = e => {
            if (e.error === 'no-speech' || e.error === 'audio-capture') {
              // Игнорируем эти ошибки, продолжаем
              return;
            }
            if (e.error === 'not-allowed') {
              stopAsr();
            }
          };
          
          r.onend = () => {
            if (S.state === 'rec' && S.asrRestartCount < 50) {
              S.asrRestartCount++;
              setTimeout(() => {
                if (S.state === 'rec') {
                  spawnRecognition();
                }
              }, 100);
            }
          };
          
          r.start();
          S.asr = r;
        } catch (e) {
          console.error('ASR spawn error:', e);
        }
      }
      
      spawnRecognition();
    }
    
    function stopAsr() {
      if (S.asr) {
        try { 
          S.asr.onend = null;
          S.asr.onerror = null;
          S.asr.onresult = null;
          S.asr.stop(); 
        } catch (e) {}
        S.asr = null;
      }
      S.asrRestartCount = 0;
    }

    root.innerHTML = `<div class="ap rec-app"><div class="ap-body scroll" data-body></div></div>`;
    const body = root.querySelector('[data-body]');

    async function load() { 
      S.list = (await db.all('files')).filter(f => f.kind === 'audio').sort((a, b) => b.createdAt - a.createdAt); 
    }

    function shell() { 
      S.view = 'list'; 
      S.cur = null; 
      ctx.nav('close'); 
      paint(); 
    }
    
    function paint() {
      const total = S.list.reduce((s, f) => s + (f.ms || 0), 0);
      body.innerHTML = `<div class="rec-cta"><button class="rec-big" data-new aria-label="записать">${icon('rec')}</button>
        <div class="rec-cta-t"><b>Записать звук</b><span>${S.list.length ? S.list.length + ' ' + plural(S.list.length, ['запись', 'записи', 'записей']) + ' · ' + dur(total) : 'Речь распознаётся сама и появится на экране.'}</span></div></div>
        ${S.undo.length ? `<div class="undo"><span>Удалено ${S.undo.length} ${plural(S.undo.length, ['запись', 'записи', 'записей'])}</span><button data-undo>вернуть</button></div>` : ''}
        <div class="list" data-list></div>`;
      
      body.querySelectorAll('[data-new]').forEach(b => b.addEventListener('click', studio));
      body.querySelector('[data-undo]')?.addEventListener('click', async () => {
        for (const f of S.undo) await db.put('files', f);
        S.undo = []; 
        await load(); 
        Shnuk.bus.emit('files'); 
        paint();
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
      const f = S.list.find(x => x.id === id); 
      if (!f) return;
      
      if (S.play && S.play.dataset.id === id && !S.play.paused) { 
        S.play.pause(); 
        btn.innerHTML = icon('play'); 
        return; 
      }
      
      try { S.play?.pause(); } catch (e) {}
      body.querySelectorAll('[data-play]').forEach(x => x.innerHTML = icon('play'));
      
      const a = new Audio(url(f.blob));
      a.dataset.id = id; 
      S.play = a;
      
      a.addEventListener('ended', () => { btn.innerHTML = icon('play'); });
      a.addEventListener('error', () => { btn.innerHTML = icon('play'); });
      a.play().then(() => { btn.innerHTML = icon('pause'); }).catch(() => { btn.innerHTML = icon('play'); });
    }
    
    function info(id) {
      const f = S.list.find(x => x.id === id); 
      if (!f) return;
      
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
      
      ui.sheet({ 
        title: 'О записи', 
        accent: '#e10600', 
        body: el, 
        actions: [
          { label: 'закрыть', kind: 'ghost' },
          { label: 'скачать', kind: 'ghost', fn: c => { ui.download(f.name, f.blob); c(); } },
          { label: 'удалить', kind: 'ghost', fn: c => { c(); removeOne(f); } }
        ] 
      });
    }
    
    function removeOne(f) {
      ui.confirm('Удалить запись', `«${f.name}» будет удалена. Сразу после удаления её можно вернуть.`, 'удалить', async () => {
        S.undo = [f]; 
        await db.del('files', f.id); 
        Shnuk.bus.emit('files');
        await load(); 
        shell();
      }, '#e10600');
    }

    function studio() {
      S.view = 'studio'; 
      ctx.nav('back');
      S.state = 'idle'; 
      S.ms = 0; 
      S.peaks = []; 
      S.disp = []; 
      S.chunks = []; 
      S.text = '';
      
      body.innerHTML = `<div class="rec-studio">
        <div class="rec-time" data-time>0:00</div>
        <div class="rec-wave-wrap"><canvas class="rec-wave" data-wave></canvas></div>
        <div class="rec-asr-card">
          <div class="rec-asr-label">Расшифровка</div>
          <div class="rec-asr scroll" data-asr></div>
        </div>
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

      const fit = () => { 
        const r = cv.getBoundingClientRect(); 
        const dpr = Math.min(2, devicePixelRatio || 1); 
        cv.width = Math.max(1, r.width * dpr); 
        cv.height = Math.max(1, r.height * dpr); 
      };
      fit();
      const ro = new ResizeObserver(fit); 
      ro.observe(cv);
      ctx.cleanup(() => ro.disconnect());

      function draw() {
        const x = cv.getContext('2d'), w = cv.width, h = cv.height;
        x.clearRect(0, 0, w, h);
        const n = Math.max(40, Math.floor(w / (6 * (devicePixelRatio || 1))));
        const data = S.peaks.slice(-n);
        while (S.disp.length < n) S.disp.push(0);
        if (S.disp.length > n) S.disp = S.disp.slice(-n);
        const bw = w / n;
        
        for (let i = 0; i < n; i++) {
          const t = data[i] ?? 0;
          S.disp[i] += (t - S.disp[i]) * 0.22;
          const v = S.disp[i];
          if (v <= .012) continue;
          const bh = Math.max(3, v * h * .92);
          
          // Градиент для более красивого вида
          const gradient = x.createLinearGradient(0, (h - bh) / 2, 0, (h + bh) / 2);
          if (S.state === 'rec') {
            gradient.addColorStop(0, `rgba(225, 6, 0, ${(.5 + v * .5).toFixed(3)})`);
            gradient.addColorStop(1, `rgba(225, 6, 0, ${(.2 + v * .3).toFixed(3)})`);
          } else {
            gradient.addColorStop(0, `rgba(10, 12, 16, ${(.4 + v * .4).toFixed(3)})`);
            gradient.addColorStop(1, `rgba(10, 12, 16, ${(.15 + v * .2).toFixed(3)})`);
          }
          
          x.fillStyle = gradient;
          const xx = i * bw + bw * .2;
          const yy = (h - bh) / 2;
          const ww = bw * .6;
          
          x.beginPath();
          if (x.roundRect) {
            x.roundRect(xx, yy, ww, bh, ww / 2);
          } else {
            x.rect(xx, yy, ww, bh);
          }
          x.fill();
        }
        S.raf = requestAnimationFrame(draw);
      }
      S.raf = requestAnimationFrame(draw);

      function sample() {
        if (!S.an) return;
        const buf = new Uint8Array(S.an.fftSize);
        S.an.getByteTimeDomainData(buf);
        let peak = 0;
        for (let i = 0; i < buf.length; i++) {
          peak = Math.max(peak, Math.abs(buf[i] - 128) / 128);
        }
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
        
        // Создаем кастомный плеер вместо системного
        const playerHtml = createCustomPlayer(blob, S.peaks);
        const playerContainer = document.createElement('div');
        playerContainer.className = 'rec-player';
        playerContainer.innerHTML = playerHtml;
        
        body.querySelector('.rec-wave-card').after(playerContainer);
        
        const save = document.createElement('div');
        save.className = 'rec-save';
        save.innerHTML = `<button class="btn" data-save>${icon('save')}сохранить</button>`;
        body.querySelector('.rec-studio').insertBefore(save, body.querySelector('.rec-ctrl'));
        
        setupCustomPlayer(playerContainer, blob);
        
        save.querySelector('[data-save]').addEventListener('click', async () => {
          if (!blob) return;
          const d = new Date();
          const ext = /mp4/.test(S.mime) ? 'm4a' : /ogg/.test(S.mime) ? 'ogg' : 'webm';
          const name = `запись ${d.getFullYear()}-${ui.pad(d.getMonth() + 1)}-${ui.pad(d.getDate())} ${ui.pad(d.getHours())}-${ui.pad(d.getMinutes())}-${ui.pad(d.getSeconds())}.${ext}`;
          
          await db.put('files', { 
            id: ui.uid(), 
            kind: 'audio', 
            name, 
            mime: S.mime || 'audio/webm', 
            blob, 
            size: blob.size, 
            ms: S.ms, 
            asr: S.text || '', 
            peaks: S.peaks.filter((_, i) => i % 4 === 0).slice(0, 240).map(v => Math.round(v * 100)), 
            createdAt: Date.now(), 
            source: 'rec' 
          });
          
          Shnuk.bus.emit('files');
          await sys.notify({ 
            app: 'rec', 
            title: 'Запись сохранена', 
            body: `${name} · ${dur(S.ms)}`, 
            silent: true 
          });
          
          stopAll(); 
          await load(); 
          shell();
        });
      }
      
      function createCustomPlayer(blob, peaks) {
        const bars = (peaks.length ? peaks : Array.from({ length: 56 }, () => 18))
          .map(v => `<i style="height:${Math.max(4, v)}%"></i>`).join('');
        
        return `
          <div class="custom-player">
            <button class="cp-play" data-play>${icon('play')}</button>
            <div class="cp-wave">
              <div class="cp-wave-bg">${bars}</div>
              <div class="cp-wave-fill" data-fill>${bars}</div>
            </div>
            <div class="cp-time">
              <span data-current>0:00</span>
              <span data-total>0:00</span>
            </div>
          </div>
        `;
      }
      
      function setupCustomPlayer(container, blob) {
        const audio = new Audio(url(blob));
        const playBtn = container.querySelector('[data-play]');
        const fill = container.querySelector('[data-fill]');
        const currentTime = container.querySelector('[data-current]');
        const totalTime = container.querySelector('[data-total]');
        const wave = container.querySelector('.cp-wave');
        
        audio.addEventListener('loadedmetadata', () => {
          totalTime.textContent = dur(audio.duration);
        });
        
        audio.addEventListener('timeupdate', () => {
          const progress = (audio.currentTime / audio.duration) * 100;
          fill.style.clipPath = `inset(0 ${100 - progress}% 0 0)`;
          currentTime.textContent = dur(audio.currentTime);
        });
        
        audio.addEventListener('ended', () => {
          playBtn.innerHTML = icon('play');
        });
        
        playBtn.addEventListener('click', () => {
          if (audio.paused) {
            audio.play();
            playBtn.innerHTML = icon('pause');
          } else {
            audio.pause();
            playBtn.innerHTML = icon('play');
          }
        });
        
        wave.addEventListener('click', (e) => {
          const rect = wave.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const percent = x / rect.width;
          audio.currentTime = audio.duration * percent;
        });
      }
      
      async function start() {
        if (!supported()) return;
        
        try { 
          S.stream = await navigator.mediaDevices.getUserMedia({ 
            audio: { 
              echoCancellation: true, 
              noiseSuppression: true 
            } 
          }); 
        } catch (e) { 
          return; 
        }
        
        const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
        S.mime = types.find(t => window.MediaRecorder.isTypeSupported?.(t)) || '';
        
        try { 
          S.mr = new MediaRecorder(S.stream, S.mime ? { mimeType: S.mime } : undefined); 
        } catch (e) { 
          S.mr = new MediaRecorder(S.stream); 
        }
        
        S.chunks = [];
        S.mr.addEventListener('dataavailable', e => { 
          if (e.data?.size) S.chunks.push(e.data); 
        });
        S.mr.addEventListener('stop', () => { 
          if (S.state !== 'idle') finish(); 
        });
        S.mr.start(250);
        
        try {
          S.ac = new (window.AudioContext || window.webkitAudioContext)();
          const src = S.ac.createMediaStreamSource(S.stream);
          S.an = S.ac.createAnalyser(); 
          S.an.fftSize = 1024; 
          src.connect(S.an);
        } catch (e) {}
        
        S.state = 'rec'; 
        S.t0 = Date.now(); 
        S.peaks = []; 
        S.disp = [];
        
        clearInterval(S.tick);
        S.tick = setInterval(() => { 
          sample(); 
          setTime(); 
        }, 60);
        
        startAsr();
        
        bT.innerHTML = icon('stop') + '<span>стоп</span>';
        bT.classList.add('live');
        bP.disabled = false; 
        bC.disabled = false;
        
        ui.haptic(12);
      }
      
      function pause() {
        if (S.state === 'rec') {
          S.ms += Date.now() - S.t0;
          try { S.mr.pause(); } catch (e) {}
          stopAsr();
          S.state = 'pause';
          bP.innerHTML = icon('play') + '<span>дальше</span>';
          clearInterval(S.tick); 
          S.tick = setInterval(setTime, 200);
        } else if (S.state === 'pause') {
          try { S.mr.resume(); } catch (e) {}
          S.state = 'rec'; 
          S.t0 = Date.now();
          bP.innerHTML = icon('pause') + '<span>пауза</span>';
          clearInterval(S.tick); 
          S.tick = setInterval(() => { 
            sample(); 
            setTime(); 
          }, 60);
          startAsr();
        }
      }
      
      function stop() {
        if (S.state === 'rec') S.ms += Date.now() - S.t0;
        S.state = 'done';
        clearInterval(S.tick); 
        S.tick = 0;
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
          body.querySelector('.rec-player')?.remove();
          body.querySelector('.rec-save')?.remove();
          S.ms = 0; 
          S.text = '';
          const asr = body.querySelector('[data-asr]'); 
          if (asr) asr.textContent = '';
          start();
        } else {
          stop();
        }
      });
      
      bP.addEventListener('click', pause);
      bC.addEventListener('click', () => { 
        stopAll(); 
        studio(); 
      });
    }

    function detail(id) {
      const f = S.list.find(x => x.id === id); 
      if (!f) return;
      
      S.view = 'detail'; 
      S.cur = id; 
      ctx.nav('back');
      
      const peaks = Array.isArray(f.peaks) ? f.peaks : [];
      const playerHtml = createCustomPlayerForDetail(f.blob, peaks);
      
      body.innerHTML = `<div class="rec-detail">
        ${playerHtml}
        ${f.asr ? `<div class="rec-asr-card"><div class="rec-asr-label">Расшифровка</div><div class="rec-asr static">${esc(f.asr)}</div></div>` : ''}
        <div class="toolbar">
          <button class="btn sm ghost" data-ren>${icon('edit')}переименовать</button>
          <button class="btn sm ghost" data-dl>${icon('download')}скачать</button>
        </div>
      </div>`;
      
      setupCustomPlayerForDetail(body.querySelector('.custom-player'), f.blob);
      
      body.querySelector('[data-dl]').addEventListener('click', () => ui.download(f.name, f.blob));
      body.querySelector('[data-ren]').addEventListener('click', () => {
        const el = document.createElement('div');
        el.innerHTML = `<input class="input" data-n value="${esc(f.name)}" maxlength="90">`;
        ui.sheet({ 
          title: 'Переименовать', 
          accent: '#e10600', 
          body: el, 
          actions: [
            { 
              label: 'отмена', 
              kind: 'ghost' 
            }, 
            { 
              label: 'сохранить', 
              fn: async c => { 
                const v = el.querySelector('[data-n]').value.trim(); 
                if (v) { 
                  f.name = v; 
                  await db.put('files', f); 
                  Shnuk.bus.emit('files'); 
                  await load(); 
                  detail(id); 
                } 
                c(); 
              } 
            }
          ] 
        });
      });
    }
    
    function createCustomPlayerForDetail(blob, peaks) {
      const bars = (peaks.length ? peaks : Array.from({ length: 56 }, () => 18))
        .map(v => `<i style="height:${Math.max(4, v)}%"></i>`).join('');
      
      return `
        <div class="custom-player">
          <button class="cp-play" data-play>${icon('play')}</button>
          <div class="cp-wave">
            <div class="cp-wave-bg">${bars}</div>
            <div class="cp-wave-fill" data-fill>${bars}</div>
          </div>
          <div class="cp-time">
            <span data-current>0:00</span>
            <span data-total>0:00</span>
          </div>
        </div>
      `;
    }
    
    function setupCustomPlayerForDetail(container, blob) {
      const audio = new Audio(url(blob));
      const playBtn = container.querySelector('[data-play]');
      const fill = container.querySelector('[data-fill]');
      const currentTime = container.querySelector('[data-current]');
      const totalTime = container.querySelector('[data-total]');
      const wave = container.querySelector('.cp-wave');
      
      audio.addEventListener('loadedmetadata', () => {
        totalTime.textContent = dur(audio.duration);
      });
      
      audio.addEventListener('timeupdate', () => {
        const progress = (audio.currentTime / audio.duration) * 100;
        fill.style.clipPath = `inset(0 ${100 - progress}% 0 0)`;
        currentTime.textContent = dur(audio.currentTime);
      });
      
      audio.addEventListener('ended', () => {
        playBtn.innerHTML = icon('play');
      });
      
      playBtn.addEventListener('click', () => {
        if (audio.paused) {
          audio.play();
          playBtn.innerHTML = icon('pause');
        } else {
          audio.pause();
          playBtn.innerHTML = icon('play');
        }
      });
      
      wave.addEventListener('click', (e) => {
        const rect = wave.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percent = x / rect.width;
        audio.currentTime = audio.duration * percent;
      });
    }

    load().then(shell);
    ctx.on('files', async () => { 
      if (S.view === 'list') { 
        await load(); 
        paint(); 
      } 
    });
    
    return { 
      mode: 'close', 
      back() { 
        if (S.view !== 'list') { 
          stopAll(); 
          shell(); 
          return true; 
        } 
        return false; 
      } 
    };
  },
  onBack(i) { return i.back(); }
});