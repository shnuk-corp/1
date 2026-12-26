Shnuk.register({
  id: 'ai', name: 'ShnukAI',
  mount(root, ctx) {
    const { ui, db, sys } = ctx;
    const { icon, esc, bytes, plural } = ui;
    const KEY = 'uapp:ai:state';

    /* ---------- стили ---------- */
    if (!document.getElementById('ai-style')) {
      const st = document.createElement('style');
      st.id = 'ai-style';
      st.textContent = `
.ai{flex:1;min-height:0;display:flex;flex-direction:column;position:relative}
.ai-top{flex:none;display:flex;align-items:center;gap:8px;padding:calc(12px + env(safe-area-inset-top,0px)) max(14px,calc((100% - 760px)/2)) 10px;background:var(--surface);backdrop-filter:blur(var(--blur));-webkit-backdrop-filter:blur(var(--blur))}
.ai-model{flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:9px 11px;background:var(--field);text-align:left;transition:background .22s var(--ease),border-radius .26s var(--ease)}
.ai-model:hover{background:var(--sunk)}
.ai-model:active{border-radius:999px}
.ai-dot{width:9px;height:9px;border-radius:50%;background:var(--ink3);flex:none;transition:background .3s var(--ease)}
.ai-dot.load{background:var(--amber);animation:blink 1.1s ease-in-out infinite}
.ai-dot.ready{background:var(--green)}
.ai-dot.gen{background:var(--ink);animation:blink .8s ease-in-out infinite}
.ai-dot.err{background:var(--red)}
.ai-mtext{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.ai-mtext b{font-size:13.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ai-mtext span{font-family:"Tektur SemiCondensed";font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ai-dev{font-family:"Tektur SemiCondensed";font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink2);background:var(--sunk);padding:3px 6px;flex:none}
.ai-load{flex:none;display:flex;flex-direction:column;gap:8px;padding:10px max(14px,calc((100% - 760px)/2));background:var(--surface);backdrop-filter:blur(var(--blur));-webkit-backdrop-filter:blur(var(--blur));animation:riseIn .35s var(--ease) backwards}
.ai-load[hidden]{display:none}
.ai-phase{display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:"Tektur SemiCondensed";font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink2)}
.ai-file{display:flex;flex-direction:column;gap:4px}
.ai-file span{font-family:"Tektur SemiCondensed";font-size:10px;color:var(--ink3);display:flex;justify-content:space-between;gap:10px}
.ai-file span b{font-weight:500;color:var(--ink2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ai-bar{height:4px;background:var(--sunk);overflow:hidden}
.ai-bar i{display:block;height:100%;width:0;background:var(--ink);transition:width .3s var(--ease)}
.ai-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px max(14px,calc((100% - 760px)/2)) 16px;display:flex;flex-direction:column;gap:12px;scrollbar-width:thin;scrollbar-color:var(--ink3) var(--sunk)}
.ai-body::-webkit-scrollbar{width:7px}
.ai-body::-webkit-scrollbar-track{background:var(--sunk)}
.ai-body::-webkit-scrollbar-thumb{background:var(--ink3)}
.ai-body::-webkit-scrollbar-thumb:hover{background:var(--ink)}
.ai-msg{display:flex;flex-direction:column;gap:6px;max-width:min(640px,92%);animation:riseIn .42s var(--ease) backwards}
.ai-msg.user{align-self:flex-end;align-items:flex-end}
.ai-msg.bot{align-self:flex-start;align-items:flex-start;width:min(640px,100%);max-width:100%}
.ai-bub{padding:12px 14px;background:var(--card);font-size:14.5px;line-height:1.62;white-space:pre-wrap;word-break:break-word;width:100%}
.ai-msg.user .ai-bub{background:var(--ink);color:var(--paper);width:auto}
.ai-bub b{font-weight:700}
.ai-bub code{font-family:"Consolas",monospace;font-size:12.5px;background:var(--sunk);padding:1px 5px}
.ai-msg.user .ai-bub code{background:rgba(255,255,255,.18)}
.ai-bub pre{font-family:"Consolas",monospace;font-size:12.5px;line-height:1.55;background:var(--field);padding:10px 12px;margin:8px 0;overflow-x:auto;white-space:pre;scrollbar-width:thin;scrollbar-color:var(--ink3) var(--sunk)}
.ai-bub pre::-webkit-scrollbar{height:6px}
.ai-bub pre::-webkit-scrollbar-track{background:var(--sunk)}
.ai-bub pre::-webkit-scrollbar-thumb{background:var(--ink3)}
.ai-msg.user .ai-bub pre{background:rgba(255,255,255,.12)}
.ai-caret{display:inline-block;width:8px;height:15px;background:var(--ink);vertical-align:-2px;margin-left:2px;animation:blink .9s steps(1,end) infinite}
.ai-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-family:"Tektur SemiCondensed";font-size:9.5px;letter-spacing:.13em;text-transform:uppercase;color:var(--ink3)}
.ai-mini{width:26px;height:26px;flex:none;display:grid;place-items:center;background:var(--sunk);color:var(--ink2);transition:background .22s var(--ease),color .22s,border-radius .26s var(--ease),transform .22s var(--ease)}
.ai-mini .ic{width:13px;height:13px}
.ai-mini:hover{background:var(--field);color:var(--ink)}
.ai-mini:active{border-radius:50%;transform:scale(.9);background:var(--accent);color:#fff}
.ai-wait{display:flex;align-items:center;gap:10px;padding:12px 14px;background:var(--card);font-family:"Tektur SemiCondensed";font-size:12px;color:var(--ink2)}
.ai-wait i{width:7px;height:7px;border-radius:50%;background:var(--ink3);animation:aiDot 1.1s ease-in-out infinite;flex:none}
.ai-wait i:nth-child(2){animation-delay:.15s}
.ai-wait i:nth-child(3){animation-delay:.3s}
.ai-wait span{margin-left:2px;font-variant-numeric:tabular-nums}
@keyframes aiDot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-4px)}}
.ai-empty{margin:auto;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;padding:26px 14px;animation:popIn .5s var(--ease) backwards}
.ai-mark{width:76px;height:76px;border-radius:50%;display:grid;place-items:center;background:var(--card);color:var(--ink)}
.ai-mark .ic{width:38px;height:38px}
.ai-empty b{font-family:"Tektur","Segoe UI",system-ui,sans-serif;font-size:22px;font-weight:700;letter-spacing:-.02em}
.ai-empty>span{font-size:12.5px;line-height:1.6;color:var(--ink2);max-width:360px}
.ai-chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:440px}
.ai-note{font-family:"Tektur SemiCondensed";font-size:10.5px;letter-spacing:.08em;color:var(--ink3)}
.ai-fail{background:var(--card);padding:14px;display:flex;flex-direction:column;gap:9px;animation:riseIn .4s var(--ease) backwards}
.ai-fail b{font-size:15px}
.ai-fail span{font-size:12.5px;line-height:1.55;color:var(--ink2);word-break:break-word}
.ai-find{flex:none;position:absolute;left:0;right:0;bottom:0;z-index:20;display:flex;align-items:flex-end;gap:8px;padding:var(--syspad) max(calc(var(--syspad) + var(--sysz) + 12px),calc((100% - 760px)/2)) calc(var(--syspad) + var(--safe-b));background:none}
.ai-field{flex:1;min-width:0;display:flex;align-items:flex-end;gap:9px;min-height:var(--sysz);background:color-mix(in srgb,var(--glass) 84%,transparent);backdrop-filter:blur(14px) saturate(1.25);-webkit-backdrop-filter:blur(14px) saturate(1.25);padding:0 13px;transition:background .22s var(--ease)}
.ai-field:focus-within{background:color-mix(in srgb,var(--glass-hi) 88%,transparent)}
.ai-input{flex:1;min-width:0;max-height:118px;overflow-y:auto;background:none;font-size:14.5px;line-height:1.45;padding:15px 0;resize:none;scrollbar-width:thin;scrollbar-color:var(--ink3) transparent}
.ai-input::-webkit-scrollbar{width:5px}
.ai-input::-webkit-scrollbar-thumb{background:var(--ink3)}
.ai-send{width:var(--sysz);height:var(--sysz);flex:none;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 86%,transparent);color:#fff;backdrop-filter:blur(14px) saturate(1.25);-webkit-backdrop-filter:blur(14px) saturate(1.25);transition:transform .24s var(--ease),border-radius .26s var(--ease),filter .24s,background .24s}
.ai-send .ic{width:20px;height:20px}
.ai-send:hover{filter:brightness(1.08)}
.ai-send:active{transform:scale(.92);border-radius:50%}
.ai-send.stop{background:color-mix(in srgb,var(--ink) 86%,transparent)}
.ai-send[disabled]{opacity:.36;pointer-events:none}
.ai-sheet{display:flex;flex-direction:column;gap:11px}
.ai-pick{display:flex;flex-direction:column;gap:6px}
.ai-opt{display:flex;align-items:center;gap:11px;padding:11px 12px;background:var(--field);text-align:left;transition:background .2s var(--ease),border-radius .26s var(--ease)}
.ai-opt:hover{background:var(--sunk)}
.ai-opt.on{background:var(--ink);color:var(--paper)}
.ai-opt .ai-om{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.ai-opt .ai-om b{font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ai-opt .ai-om span{font-family:"Tektur SemiCondensed";font-size:10.5px;color:var(--ink3);line-height:1.4}
.ai-opt.on .ai-om span{color:rgba(255,255,255,.66)}
.ai-opt .ai-os{font-family:"Tektur SemiCondensed";font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);flex:none}
.ai-opt.on .ai-os{color:rgba(255,255,255,.7)}
.ai-ta{width:100%;min-height:104px;background:var(--field);padding:11px 13px;font-size:13.5px;line-height:1.5;resize:vertical}
.ai-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.ai-stat{position:relative;background:var(--field);padding:12px 11px 10px;display:flex;flex-direction:column;gap:4px}
.ai-stat::before{content:'';position:absolute;left:0;right:0;top:0;height:2px;background:var(--ink)}
.ai-stat b{font-family:"Tektur Condensed","Tektur";font-size:19px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
.ai-stat span{font-family:"Tektur SemiCondensed";font-size:9px;letter-spacing:.13em;text-transform:uppercase;color:var(--ink3)}
.ai-probe{background:var(--field);padding:11px 13px;font-size:13px;line-height:1.55;white-space:pre-wrap;word-break:break-word;max-height:26vh;overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--ink3) var(--sunk)}
.ai-probe::-webkit-scrollbar{width:6px}
.ai-probe::-webkit-scrollbar-track{background:var(--sunk)}
.ai-probe::-webkit-scrollbar-thumb{background:var(--ink3)}
@media (max-width:420px){.ai-mtext b{font-size:12.5px}.ai-empty b{font-size:19px}.ai-mark{width:64px;height:64px}.ai-stats{grid-template-columns:repeat(2,1fr)}}
`;
      document.head.appendChild(st);
    }

    /* ---------- модели: только instruct, с рабочими ONNX-весами ---------- */
    const MODELS = [
      { id: 'onnx-community/Qwen2.5-0.5B-Instruct', name: 'Qwen2.5 · 0.5B', hint: 'Понимает русский, держит тему разговора. Лучший выбор.', size: 430, chat: 'chatml' },
      { id: 'HuggingFaceTB/SmolLM2-360M-Instruct', name: 'SmolLM2 · 360M', hint: 'Заметно быстрее, но по-русски отвечает слабее.', size: 270, chat: 'chatml' },
      { id: 'HuggingFaceTB/SmolLM2-135M-Instruct', name: 'SmolLM2 · 135M', hint: 'Самая лёгкая. Только для простых коротких вопросов.', size: 120, chat: 'chatml' }
    ];
    const LIBS = [
      './transformers.js',
      'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1',
      'https://esm.sh/@huggingface/transformers@3.5.1'
    ];
    const SUGGEST = [
      'Объясни простыми словами, что такое нейросеть',
      'Придумай пять идей для спокойных выходных',
      'Напиши короткое стихотворение про зиму',
      'Помоги составить план на завтра'
    ];
    const DEF = {
      model: MODELS[0].id, device: 'auto', temp: .5, max: 256, loaded: false,
      system: 'Ты — ShnukAI, встроенный помощник операционной системы ShnukOS. Всегда отвечай только на русском языке, связно и по существу вопроса. Отвечай коротко: 2–5 предложений, если не попросили подробнее. Не выдумывай факты и не показывай программный код, если о нём не просили. Если не знаешь ответа — честно скажи об этом.'
    };
    const S = {
      cfg: { ...DEF }, msgs: [], state: 'idle', phase: '', busy: false,
      mod: null, pipe: null, builtFor: '', device: '', dtype: '',
      files: new Map(), stop: null, stick: true, saveT: 0, paintT: 0,
      warm: 0, first: 0, tps: 0, tokens: 0, waitT: 0, waitEl: null
    };

    const model = () => MODELS.find(m => m.id === S.cfg.model) || MODELS[0];
    const fmtSize = mb => mb >= 1024 ? (mb / 1024).toFixed(1) + ' ГБ' : Math.round(mb) + ' МБ';
    const label = () => S.state === 'load' ? (S.phase || 'загрузка модели')
      : S.state === 'gen' ? 'печатает ответ'
      : S.state === 'err' ? 'нужно внимание'
      : S.pipe ? 'модель готова · ' + (S.warm ? 'прогрета' : 'готова к работе') : 'модель не загружена';

    /* ---------- каркас ---------- */
    root.innerHTML = `<div class="ai">
      <div class="ai-top">
        <button class="ai-model" data-model aria-label="выбор модели">
          <span class="ai-dot" data-dot></span>
          <span class="ai-mtext"><b data-name></b><span data-state></span></span>
          <span class="ai-dev" data-dev hidden></span>
        </button>
        <button class="ib" data-cfg aria-label="настройки модели">${icon('settings')}</button>
      </div>
      <div class="ai-load" data-load hidden></div>
      <div class="ai-body" data-body></div>
      <div class="ai-find">
        <span class="ai-field"><textarea class="ai-input" data-input rows="1" placeholder="Спросите что-нибудь у ShnukAI" aria-label="сообщение"></textarea></span>
        <button class="ai-send" data-send aria-label="отправить">${icon('up')}</button>
      </div>
    </div>`;
    const body = root.querySelector('[data-body]');
    const loadBox = root.querySelector('[data-load]');
    const input = root.querySelector('[data-input]');
    const sendBtn = root.querySelector('[data-send]');
    const dot = root.querySelector('[data-dot]');
    const nameEl = root.querySelector('[data-name]');
    const stateEl = root.querySelector('[data-state]');
    const devEl = root.querySelector('[data-dev]');

    root.querySelector('[data-model]').addEventListener('click', modelSheet);
    root.querySelector('[data-cfg]').addEventListener('click', cfgSheet);
    sendBtn.addEventListener('click', () => S.busy ? halt() : submit());
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!S.busy) submit(); }
    });
    input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(118, input.scrollHeight) + 'px'; });
    body.addEventListener('scroll', () => { S.stick = body.scrollHeight - body.scrollTop - body.clientHeight < 60; }, { passive: true });

    /* ---------- состояние ---------- */
    function setState(v, phase) {
      S.state = v;
      if (phase !== undefined) S.phase = phase;
      dot.className = 'ai-dot' + (v === 'idle' ? '' : ' ' + v);
      nameEl.textContent = model().name;
      stateEl.textContent = label();
      devEl.hidden = !S.device;
      devEl.textContent = S.device ? S.device + (S.dtype ? ' · ' + S.dtype : '') : '';
      sendBtn.classList.toggle('stop', S.busy);
      sendBtn.innerHTML = S.busy ? icon('stop') : icon('up');
      sendBtn.setAttribute('aria-label', S.busy ? 'остановить' : 'отправить');
      loadBox.hidden = v !== 'load';
      if (v === 'load') paintLoad();
    }
    function save() {
      clearTimeout(S.saveT);
      S.saveT = setTimeout(() => {
        db.put('settings', { key: KEY, value: { cfg: S.cfg, msgs: S.msgs.slice(-40).map(m => ({ role: m.role, text: m.text, tokens: m.tokens || 0, tps: m.tps || 0, first: m.first || 0 })) } }).catch(() => {});
      }, 400);
    }
    const toBottom = force => { if (force || S.stick) body.scrollTop = body.scrollHeight; };

    /* ---------- очистка вывода модели ---------- */
    function clean(t) {
      return String(t || '')
        .replace(/<\|im_start\|>/g, '').replace(/<\|im_end\|>/g, '')
        .replace(/<\|endoftext\|>/g, '').replace(/<\|[^|]{0,24}\|>/g, '')
        .replace(/<\/?s>/g, '').replace(/\[\/?INST\]/g, '')
        .replace(/Ġ/g, ' ').replace(/Ċ/g, '\n').replace(/ĉ/g, '\t')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFD]/g, '')
        .replace(/^\s*(assistant|system|user)\s*[:\n]/i, '')
        .replace(/\n{3,}/g, '\n\n');
    }
    function fmt(t) {
      const blocks = [];
      let s = String(t || '').replace(/```([\s\S]*?)```/g, (_, code) => { blocks.push(code.replace(/^[\w+-]*\n/, '')); return `\u0000${blocks.length - 1}\u0000`; });
      s = esc(s).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/^\s*[-•]\s+(.*)$/gm, '· $1');
      return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<pre>${esc(blocks[+i] || '')}</pre>`);
    }

    /* ---------- отрисовка ---------- */
    function paint() {
      clearInterval(S.waitT); S.waitEl = null;
      if (!S.msgs.length) {
        body.innerHTML = `<div class="ai-empty">
          <span class="ai-mark">${icon('ai')}</span>
          <b>Локальная нейросеть</b>
          <span>Модель один раз скачивается с Hugging Face, кэшируется в памяти устройства и дальше считает ответы прямо здесь — без сервера и без интернета.</span>
          <div class="ai-chips">${SUGGEST.map((s, i) => `<button class="chip" data-sug="${i}">${esc(s)}</button>`).join('')}</div>
          ${S.pipe ? '' : `<button class="btn" data-boot>${icon('download')}загрузить модель · ${fmtSize(model().size)}</button>`}
          <span class="ai-note">${esc(model().id)}</span>
        </div>`;
        body.querySelectorAll('[data-sug]').forEach(b => b.addEventListener('click', () => {
          input.value = SUGGEST[+b.dataset.sug];
          input.dispatchEvent(new Event('input'));
          input.focus();
        }));
        body.querySelector('[data-boot]')?.addEventListener('click', () => ensureModel().then(() => paint()).catch(showErr));
        return;
      }
      body.innerHTML = S.msgs.map((m, i) => {
        if (m.role === 'user') return `<div class="ai-msg user"><div class="ai-bub">${fmt(m.text)}</div></div>`;
        const stats = [];
        if (m.first) stats.push(`первый токен ${m.first.toFixed(1)} с`);
        if (m.tokens) stats.push(`${m.tokens} ток`);
        if (m.tps) stats.push(`${m.tps.toFixed(1)} ток/с`);
        const bodyHtml = m.pending && !m.text
          ? `<div class="ai-wait" data-wait><i></i><i></i><i></i><span data-waitt>думает…</span></div>`
          : fmt(m.text);
        return `<div class="ai-msg bot" data-i="${i}">
          <div class="ai-bub" data-bub>${bodyHtml}</div>
          ${m.err ? `<div class="ai-fail"><b>Не получилось</b><span>${esc(m.err)}</span><div class="toolbar"><button class="btn sm" data-retry="${i}">${icon('reset')}повторить</button></div></div>` : ''}
          <div class="ai-meta"><span>ShnukAI</span>${stats.map(s => `<span>${esc(s)}</span>`).join('')}
            ${m.text && !m.pending ? `<button class="ai-mini" data-copy="${i}" aria-label="скопировать">${icon('save')}</button>` : ''}
            ${i === S.msgs.length - 1 && !S.busy && m.text ? `<button class="ai-mini" data-regen="${i}" aria-label="переспросить">${icon('reset')}</button>` : ''}
          </div>
        </div>`;
      }).join('');
      body.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(S.msgs[+b.dataset.copy].text); b.innerHTML = icon('check'); setTimeout(() => { b.innerHTML = icon('save'); }, 1200); } catch (e) {}
      }));
      body.querySelectorAll('[data-regen],[data-retry]').forEach(b => b.addEventListener('click', () => regen()));
      const w = body.querySelector('[data-wait]');
      if (w) {
        S.waitEl = w.querySelector('[data-waitt]');
        const t0 = performance.now();
        S.waitT = setInterval(() => {
          if (!S.waitEl || !S.waitEl.isConnected) { clearInterval(S.waitT); return; }
          const s = (performance.now() - t0) / 1000;
          S.waitEl.textContent = s < 3 ? 'думает…' : `думает ${s.toFixed(0)} с${S.device === 'wasm' ? ' · считает на процессоре' : ''}`;
        }, 250);
      }
      toBottom(true);
    }
    function paintTail() {
      const last = S.msgs[S.msgs.length - 1];
      if (!last || last.role !== 'assistant') return;
      const node = body.querySelector('.ai-msg.bot:last-child [data-bub]');
      if (!node) { paint(); return; }
      if (S.waitEl) { clearInterval(S.waitT); S.waitEl = null; }
      node.innerHTML = fmt(last.text) + '<span class="ai-caret"></span>';
      toBottom();
    }
    function paintLoad() {
      if (S.state !== 'load') return;
      const list = [...S.files.entries()];
      const total = list.reduce((a, [, f]) => a + (f.total || 0), 0);
      const done = list.reduce((a, [, f]) => a + Math.min(f.loaded || 0, f.total || 0), 0);
      const pct = total ? Math.round(done / total * 100) : 0;
      loadBox.innerHTML = `<div class="ai-phase"><span>${esc(S.phase || 'загрузка модели')}</span><span>${total ? pct + '%' : ''}</span></div>
        ${total ? `<div class="ai-file"><span><b>${esc(model().name)}</b><b>${bytes(done)} / ${bytes(total)}</b></span><span class="ai-bar"><i style="width:${pct}%"></i></span></div>` : ''}
        ${list.slice(-2).map(([name, f]) => {
          const p = f.total ? Math.min(100, Math.round((f.loaded || 0) / f.total * 100)) : 0;
          return `<div class="ai-file"><span><b>${esc(String(name).split('/').pop())}</b><b>${p}%</b></span><span class="ai-bar"><i style="width:${p}%"></i></span></div>`;
        }).join('')}`;
    }
    function showErr(e) {
      const msg = String(e && e.message || e);
      setState('err');
      const hint = location.protocol === 'file:'
        ? ' Страница открыта из file:// — браузер блокирует скачивание весов. Запустите систему по http(s), например «python3 -m http.server» в папке системы.'
        : ' Проверьте соединение: веса скачиваются с huggingface.co один раз, дальше модель работает офлайн.';
      S.msgs.push({ role: 'assistant', text: '', err: msg + hint, pending: false });
      paint(); save();
    }

    /* ---------- движок ---------- */
    async function loadLib() {
      if (S.mod) return S.mod;
      let last = null;
      for (const src of LIBS) {
        try {
          const m = await import(/* webpackIgnore: true */ src);
          if (!m || !m.pipeline) throw new Error('модуль не подошёл');
          try {
            m.env.allowLocalModels = false;
            m.env.useBrowserCache = true;
            const wasm = m.env.backends?.onnx?.wasm;
            if (wasm) {
              wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/dist/';
              wasm.numThreads = Math.max(1, Math.min(4, navigator.hardwareConcurrency || 2));
            }
          } catch (e) {}
          S.mod = m;
          return m;
        } catch (e) { last = e; }
      }
      throw new Error('Не удалось загрузить движок инференса. ' + String(last && last.message || last));
    }
    function onProg(p) {
      if (!p) return;
      if (p.status === 'progress' && p.file) S.files.set(p.file, { loaded: p.loaded || 0, total: p.total || 0 });
      else if (p.status === 'done' && p.file) { const f = S.files.get(p.file); if (f) f.loaded = f.total; }
      if (!S.paintT) S.paintT = requestAnimationFrame(() => { S.paintT = 0; paintLoad(); });
    }

    /* ---------- шаблон диалога: без него модель несёт чушь ---------- */
    function buildPrompt(pipe, hist) {
      const tok = pipe.tokenizer;
      try {
        if (typeof tok.apply_chat_template === 'function') {
          const p = tok.apply_chat_template(hist, { tokenize: false, add_generation_prompt: true });
          if (typeof p === 'string' && p.trim()) return p;
        }
      } catch (e) {}
      return hist.map(m => `<|im_start|>${m.role}\n${m.content}<|im_end|>`).join('\n') + '\n<|im_start|>assistant\n';
    }

    async function ensureModel() {
      const want = `${S.cfg.model}|${S.cfg.device}`;
      if (S.pipe && S.builtFor === want) return S.pipe;
      setState('load', 'загрузка весов'); S.files = new Map(); paintLoad();
      const mod = await loadLib();
      const pref = S.cfg.device === 'auto' ? (navigator.gpu ? 'webgpu' : 'wasm') : S.cfg.device;
      const tries = pref === 'webgpu'
        ? [['webgpu', 'q4f16'], ['webgpu', 'q4'], ['wasm', 'q4']]
        : [[pref, 'q4'], ['wasm', 'q4']];
      let last = null;
      for (const [device, dtype] of tries) {
        try {
          if (S.pipe) { try { await S.pipe.dispose(); } catch (e) {} S.pipe = null; }
          setState('load', device === 'webgpu' ? 'сборка на видеоускорителе' : 'сборка на процессоре');
          const pipe = await mod.pipeline('text-generation', S.cfg.model, { device, dtype, progress_callback: onProg });
          S.pipe = pipe; S.device = device; S.dtype = dtype; S.builtFor = want;
          /* прогрев: компиляция ядер, чтобы первый ответ не висел минуту */
          setState('load', 'прогрев модели');
          const t0 = performance.now();
          try {
            const p = buildPrompt(pipe, [{ role: 'system', content: S.cfg.system }, { role: 'user', content: 'Привет' }]);
            await pipe(p, { max_new_tokens: 1, do_sample: false, return_full_text: false });
          } catch (e) {}
          S.warm = Math.round(performance.now() - t0);
          S.cfg.loaded = true; save();
          setState('ready');
          return pipe;
        } catch (e) { last = e; }
      }
      throw last || new Error('модель не собралась');
    }

    /* ---------- остановка ---------- */
    function makeStop() {
      const M = S.mod;
      const flag = { v: false };
      try {
        if (M.InterruptableStoppingCriteria) {
          const s = new M.InterruptableStoppingCriteria();
          return { crit: s, fire: () => { flag.v = true; try { s.interrupt(); } catch (e) {} }, get stopped() { return flag.v; } };
        }
        if (M.StoppingCriteria) {
          class K extends M.StoppingCriteria { _call() { return [flag.v]; } }
          const one = new K();
          const crit = M.StoppingCriteriaList ? new M.StoppingCriteriaList([one]) : one;
          return { crit, fire: () => { flag.v = true; }, get stopped() { return flag.v; } };
        }
      } catch (e) {}
      return { crit: null, fire: () => { flag.v = true; }, get stopped() { return flag.v; } };
    }
    function halt() { try { S.stop?.fire(); } catch (e) {} }

    /* ---------- генерация ---------- */
    function extract(out) {
      const g = out?.[0]?.generated_text;
      if (Array.isArray(g)) return String(g[g.length - 1]?.content || '');
      return String(g || '');
    }
    async function generate() {
      if (S.busy) return;
      const a = { role: 'assistant', text: '', raw: '', tokens: 0, tps: 0, first: 0, pending: true };
      S.msgs.push(a);
      S.busy = true; S.stick = true;
      setState('gen'); paint();
      const hist = [{ role: 'system', content: S.cfg.system },
        ...S.msgs.filter(m => m !== a && m.text && !m.err).slice(-8).map(m => ({ role: m.role, content: m.text }))];
      let n = 0, t0 = 0;
      try {
        const pipe = await ensureModel();
        setState('gen'); paint();
        const prompt = buildPrompt(pipe, hist);
        const stop = makeStop(); S.stop = stop;
        t0 = performance.now();
        let streamer = null;
        try {
          if (S.mod.TextStreamer) streamer = new S.mod.TextStreamer(pipe.tokenizer, {
            skip_prompt: true, skip_special_tokens: true, decode_kwargs: { skip_special_tokens: true },
            callback_function: chunk => {
              if (!chunk || stop.stopped) return;
              if (!a.first) a.first = (performance.now() - t0) / 1000;
              n++;
              a.raw += chunk;
              if (/<\|im_end\|>|<\|endoftext\|>|<\/s>/.test(a.raw)) { stop.fire(); }
              a.text = clean(a.raw).replace(/^\s+/, '');
              a.pending = false;
              a.tps = n / Math.max(.001, (performance.now() - t0) / 1000);
              paintTail();
            }
          });
        } catch (e) { streamer = null; }
        const opts = {
          max_new_tokens: S.cfg.max,
          do_sample: S.cfg.temp > .05,
          temperature: Math.max(.05, S.cfg.temp),
          top_p: .9, top_k: 40,
          repetition_penalty: 1.12,
          no_repeat_ngram_size: 6,
          return_full_text: false,
          pad_token_id: pipe.tokenizer.eos_token_id ?? undefined,
          eos_token_id: pipe.tokenizer.eos_token_id ?? undefined
        };
        if (streamer) opts.streamer = streamer;
        if (stop.crit) opts.stopping_criteria = stop.crit;
        const out = await pipe(prompt, opts);
        if (!a.raw) a.raw = extract(out);
        a.text = clean(a.raw).trim();
        a.tokens = n || Math.max(1, Math.round(a.text.length / 3.5));
        a.tps = a.tokens / Math.max(.001, (performance.now() - t0) / 1000);
        a.pending = false;
        if (!a.text) a.text = 'Модель остановилась до первого слова. Попробуйте повторить вопрос или поднять лимит токенов в настройках.';
        S.first = a.first; S.tps = a.tps; S.tokens += a.tokens;
      } catch (e) {
        a.pending = false;
        a.err = String(e && e.message || e);
        if (/fetch|network|Failed|load/i.test(a.err) && location.protocol === 'file:') a.err += ' Страница открыта из file:// — запустите систему по http(s).';
        setState(S.pipe ? 'ready' : 'err');
      } finally {
        S.busy = false; S.stop = null;
        if (S.state !== 'err') setState(S.pipe ? 'ready' : 'idle');
        paint(); save();
      }
    }
    function submit() {
      const text = input.value.trim();
      if (!text || S.busy) return;
      input.value = ''; input.style.height = 'auto';
      S.msgs.push({ role: 'user', text });
      save(); generate();
    }
    function regen() {
      if (S.busy) return;
      while (S.msgs.length && S.msgs[S.msgs.length - 1].role === 'assistant') S.msgs.pop();
      if (!S.msgs.length) return;
      save(); generate();
    }

    /* ---------- шторки ---------- */
    function modelSheet() {
      const el = document.createElement('div');
      el.className = 'ai-sheet';
      el.innerHTML = `<div class="sec">Модель</div>
        <div class="ai-pick">${MODELS.map(m => `<button class="ai-opt${m.id === S.cfg.model ? ' on' : ''}" data-m="${esc(m.id)}">
          <span class="ai-om"><b>${esc(m.name)}</b><span>${esc(m.hint)}</span></span>
          <span class="ai-os">≈${fmtSize(m.size)}</span></button>`).join('')}</div>
        <div class="sec">Устройство</div>
        <div class="chips">${[['auto', 'авто'], ['webgpu', 'WebGPU'], ['wasm', 'процессор']].map(([k, n]) => `<button class="chip${S.cfg.device === k ? ' on' : ''}" data-d="${k}">${n}</button>`).join('')}</div>
        <div class="ai-stats">
          <div class="ai-stat"><b>${S.device ? S.device.toUpperCase() : '—'}</b><span>ускоритель</span></div>
          <div class="ai-stat"><b>${S.first ? S.first.toFixed(1) : '—'}</b><span>первый токен, с</span></div>
          <div class="ai-stat"><b>${S.tps ? S.tps.toFixed(1) : '—'}</b><span>токенов в секунду</span></div>
        </div>
        <div class="note">На процессоре 0.5B считает несколько токенов в секунду — первый ответ может идти десяток секунд. WebGPU ускоряет в разы. Прогрев после загрузки убирает долгую паузу перед первым словом.</div>`;
      const s = ui.sheet({ title: 'Модель ShnukAI', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
      el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
        if (S.busy) return;
        S.cfg.model = b.dataset.m; S.builtFor = ''; S.warm = 0; save();
        el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b));
        setState(S.pipe ? 'ready' : 'idle'); paint();
        s.close();
        ensureModel().then(() => paint()).catch(showErr);
      }));
      el.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => {
        S.cfg.device = b.dataset.d; S.builtFor = ''; S.warm = 0; save();
        el.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('on', x === b));
      }));
    }
    function cfgSheet() {
      const el = document.createElement('div');
      el.className = 'ai-sheet';
      el.innerHTML = `<div class="sec">Характер ответа</div>
        <div class="group">
          <div class="row col"><span class="row-line"><span class="row-label">Температура</span><span class="row-val" data-tv>${S.cfg.temp.toFixed(2)}</span></span>${ui.slider('ai:temp', 0, 120, 5, Math.round(S.cfg.temp * 100))}<span class="row-sub">Ниже 0.6 — ответы точнее и предсказуемее. Выше 0.9 модель начинает фантазировать.</span></div>
          <div class="row col"><span class="row-line"><span class="row-label">Длина ответа</span><span class="row-val" data-mv>${S.cfg.max} ток</span></span>${ui.slider('ai:max', 64, 768, 32, S.cfg.max)}</div>
        </div>
        <div class="sec">Системная инструкция</div>
        <textarea class="ai-ta" data-sys maxlength="700">${esc(S.cfg.system)}</textarea>
        <div class="toolbar"><button class="btn sm ghost" data-def>${icon('reset')}вернуть стандартную</button><button class="btn sm" data-probe>${icon('play')}проверить модель</button></div>
        <div class="ai-probe" data-out hidden></div>
        <div class="sec">Данные</div>
        <div class="group">
          <button class="row" data-a="export"><span class="row-ic">${icon('download')}</span><span class="row-main"><span class="row-label">Сохранить переписку</span><span class="row-sub">файл .md в память устройства</span></span><span class="row-val">${icon('chevR')}</span></button>
          <button class="row" data-a="unload"><span class="row-ic">${icon('reset')}</span><span class="row-main"><span class="row-label">Выгрузить модель</span><span class="row-sub">освободит память, веса останутся в кэше</span></span><span class="row-val">${icon('chevR')}</span></button>
          <button class="row danger" data-a="clear"><span class="row-ic">${icon('trash')}</span><span class="row-main"><span class="row-label">Очистить чат</span><span class="row-sub">${S.msgs.length} ${plural(S.msgs.length, ['сообщение', 'сообщения', 'сообщений'])}</span></span><span class="row-val">${icon('chevR')}</span></button>
        </div>`;
      const s = ui.sheet({ title: 'Настройки ShnukAI', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
      ui.bindSlider(el.querySelector('[data-sld="ai:temp"]'), v => { S.cfg.temp = v / 100; el.querySelector('[data-tv]').textContent = S.cfg.temp.toFixed(2); }, save);
      ui.bindSlider(el.querySelector('[data-sld="ai:max"]'), v => { S.cfg.max = v; el.querySelector('[data-mv]').textContent = v + ' ток'; }, save);
      el.querySelector('[data-sys]').addEventListener('input', e => { S.cfg.system = e.target.value; save(); });
      el.querySelector('[data-def]').addEventListener('click', () => {
        S.cfg.system = DEF.system; S.cfg.temp = DEF.temp; S.cfg.max = DEF.max; save();
        el.querySelector('[data-sys]').value = DEF.system;
        el.querySelector('[data-tv]').textContent = DEF.temp.toFixed(2);
        el.querySelector('[data-mv]').textContent = DEF.max + ' ток';
        el.querySelector('[data-sld="ai:temp"]')._sync(Math.round(DEF.temp * 100));
        el.querySelector('[data-sld="ai:max"]')._sync(DEF.max);
      });
      el.querySelector('[data-probe]').addEventListener('click', async () => {
        const out = el.querySelector('[data-out]');
        out.hidden = false; out.textContent = 'проверяем модель…';
        try {
          const pipe = await ensureModel();
          const p = buildPrompt(pipe, [{ role: 'system', content: S.cfg.system }, { role: 'user', content: 'Ответь одним предложением по-русски: кто ты?' }]);
          const t0 = performance.now();
          const r = await pipe(p, { max_new_tokens: 48, do_sample: false, return_full_text: false, repetition_penalty: 1.12, no_repeat_ngram_size: 6 });
          out.textContent = clean(extract(r)).trim() + `\n\n— ${((performance.now() - t0) / 1000).toFixed(1)} с · ${S.device} · ${S.dtype}`;
        } catch (e) { out.textContent = 'Проверка не прошла: ' + String(e && e.message || e); }
      });
      el.querySelector('[data-a="export"]').addEventListener('click', () => {
        const md = `# ShnukAI · переписка\n\nМодель: ${S.cfg.model}\nУстройство: ${S.device || '—'} ${S.dtype || ''}\nДата: ${new Date().toLocaleString('ru-RU')}\n\n` +
          S.msgs.map(m => `**${m.role === 'user' ? 'Вы' : 'ShnukAI'}:**\n\n${m.text || m.err || ''}\n`).join('\n---\n\n');
        ui.download('shnukai-chat.md', md, 'text/markdown;charset=utf-8');
        s.close();
      });
      el.querySelector('[data-a="unload"]').addEventListener('click', async () => {
        halt();
        try { await S.pipe?.dispose(); } catch (e) {}
        S.pipe = null; S.builtFor = ''; S.device = ''; S.dtype = ''; S.warm = 0;
        setState('idle'); paint(); s.close();
      });
      el.querySelector('[data-a="clear"]').addEventListener('click', () => {
        s.close();
        if (!S.msgs.length) return;
        ui.confirm('Очистить чат', 'Переписка будет удалена с устройства. Модель и её кэш останутся.', 'очистить', () => {
          halt(); S.msgs = []; save(); paint();
        }, '#e10600');
      });
    }

    /* ---------- жизненный цикл ---------- */
    ctx.cleanup(() => {
      halt();
      clearTimeout(S.saveT);
      clearInterval(S.waitT);
      cancelAnimationFrame(S.paintT);
      try { S.pipe?.dispose(); } catch (e) {}
      S.pipe = null; S.mod = null;
    });

    (async () => {
      try {
        const rec = await db.get('settings', KEY);
        if (rec?.value) {
          S.cfg = { ...DEF, ...(rec.value.cfg || {}) };
          if (!MODELS.some(m => m.id === S.cfg.model)) S.cfg.model = DEF.model;
          if (!S.cfg.system || S.cfg.system.length < 20) S.cfg.system = DEF.system;
          S.msgs = Array.isArray(rec.value.msgs) ? rec.value.msgs.filter(m => m && typeof m.text === 'string') : [];
        }
      } catch (e) {}
      S.tokens = S.msgs.reduce((a, m) => a + (m.tokens || 0), 0);
      const last = S.msgs.filter(m => m.role === 'assistant' && m.tps).pop();
      S.tps = last?.tps || 0; S.first = last?.first || 0;
      setState('idle'); paint();
      if (S.cfg.loaded) ensureModel().then(() => paint()).catch(() => { setState('idle'); paint(); });
    })();

    return { mode: 'close', back() { if (S.busy) { halt(); return true; } return false; } };
  },
  onBack(i) { return i.back(); }
});