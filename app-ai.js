Shnuk.register({
  id: 'ai', name: 'ShnukAI',
  mount(root, ctx) {
    const { ui, db } = ctx;
    const { icon, esc, bytes, plural } = ui;
    const KEY = 'uapp:ai:state';

    /* ================= движок в отдельном потоке =================
       Всё скачивание, сборка и инференс живут в Worker.
       Главный поток только рисует — система не подвисает. */
    const SRC = [
      "let pipe=null,mod=null,crit=null,busy=false;",
      "const post=m=>self.postMessage(m);",
      "async function lib(urls){let last=null;for(const u of urls){try{const m=await import(u);if(m&&m.pipeline)return m;}catch(e){last=e;}}throw new Error('движок инференса не загрузился: '+String(last&&last.message||last));}",
      "function tpl(hist){try{const p=pipe.tokenizer.apply_chat_template(hist,{tokenize:false,add_generation_prompt:true});if(typeof p==='string'&&p.trim())return p;}catch(e){}return hist.map(m=>'<|im_start|>'+m.role+'\\n'+m.content+'<|im_end|>').join('\\n')+'\\n<|im_start|>assistant\\n';}",
      "self.onmessage=async ev=>{const d=ev.data||{};",
      "if(d.type==='init'){try{",
      "post({type:'phase',phase:'движок'});",
      "mod=await lib(d.libs);",
      "try{mod.env.allowLocalModels=false;mod.env.useBrowserCache=true;const w=mod.env.backends&&mod.env.backends.onnx&&mod.env.backends.onnx.wasm;if(w){w.wasmPaths=d.wasm;w.numThreads=d.threads;w.proxy=false;}}catch(e){}",
      "post({type:'phase',phase:'веса модели'});",
      "pipe=await mod.pipeline('text-generation',d.model,{device:d.device,dtype:d.dtype,progress_callback:p=>{if(p&&(p.status==='progress'||p.status==='done'))post({type:'progress',file:p.file,loaded:p.loaded||0,total:p.total||0,status:p.status});}});",
      "post({type:'phase',phase:'прогрев'});",
      "const t0=Date.now();",
      "try{await pipe(tpl([{role:'user',content:'Привет'}]),{max_new_tokens:1,do_sample:false,return_full_text:false});}catch(e){}",
      "post({type:'ready',device:d.device,dtype:d.dtype,warm:Date.now()-t0});",
      "}catch(e){post({type:'error',message:String(e&&e.message||e)});}return;}",
      "if(d.type==='generate'){",
      "if(busy){post({type:'error',id:d.id,message:'модель занята'});return;}",
      "busy=true;let n=0,first=0;const t0=Date.now();",
      "try{",
      "const hist=[{role:'system',content:d.system}].concat(d.messages);",
      "const p=tpl(hist);",
      "crit=mod.InterruptableStoppingCriteria?new mod.InterruptableStoppingCriteria():null;",
      "let streamer=null;",
      "try{if(mod.TextStreamer)streamer=new mod.TextStreamer(pipe.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:t=>{if(!t)return;n++;if(!first){first=Date.now()-t0;post({type:'first',id:d.id,ms:first});}post({type:'token',id:d.id,text:t});}});}catch(e){streamer=null;}",
      "const o={max_new_tokens:d.max,do_sample:d.temp>0.05,temperature:Math.max(0.05,d.temp),top_p:d.topP,top_k:d.topK,repetition_penalty:d.rep,no_repeat_ngram_size:d.ngram,return_full_text:false};",
      "if(streamer)o.streamer=streamer;",
      "if(crit)o.stopping_criteria=crit;",
      "const out=await pipe(p,o);",
      "let text='';const g=out&&out[0]&&out[0].generated_text;",
      "if(Array.isArray(g))text=String(g[g.length-1]&&g[g.length-1].content||'');else text=String(g||'');",
      "post({type:'done',id:d.id,tokens:n,ms:Date.now()-t0,text:text});",
      "}catch(e){post({type:'error',id:d.id,message:String(e&&e.message||e)});}",
      "busy=false;crit=null;return;}",
      "if(d.type==='abort'){try{if(crit&&crit.interrupt)crit.interrupt();}catch(e){}return;}",
      "if(d.type==='dispose'){try{if(pipe&&pipe.dispose)await pipe.dispose();}catch(e){}pipe=null;mod=null;self.close();return;}",
      "};"
    ].join('\n');

    const LIBS = [
      'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1',
      'https://esm.sh/@huggingface/transformers@3.5.1'
    ];
    const WASM = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/dist/';

    const Engine = (() => {
      const subs = new Set();
      let w = null, blob = null, refs = 0, idle = 0, seq = 0;
      let st = { state: 'idle', phase: '', model: '', device: '', dtype: '', warm: 0, files: new Map() };
      let load = null, gen = null, killT = 0;
      const emit = () => subs.forEach(f => { try { f(st); } catch (e) {} });
      function dropWorkers() {
        if (w) { try { w.terminate(); } catch (e) {} w = null; }
        if (blob) { try { URL.revokeObjectURL(blob); } catch (e) {} blob = null; }
      }
      function reset() {
        st = { state: 'idle', phase: '', model: '', device: '', dtype: '', warm: 0, files: new Map() };
        load = null;
        if (gen) { const g = gen; gen = null; g.reject(new Error('генерация остановлена')); }
        emit();
      }
      function hard() { clearTimeout(killT); dropWorkers(); reset(); }
      function fail(err) {
        const e = err instanceof Error ? err : new Error(String(err));
        if (load) { const l = load; load = null; l.reject(e); }
        if (gen) { const g = gen; gen = null; g.reject(e); }
        dropWorkers();
        st.state = 'err'; st.phase = e.message;
        emit();
      }
      function onMsg(ev) {
        const d = ev.data || {};
        if (d.type === 'phase') { st.phase = d.phase; emit(); }
        else if (d.type === 'progress') {
          st.files.set(d.file, { loaded: d.loaded, total: d.total, done: d.status === 'done' });
          emit();
        } else if (d.type === 'ready') {
          st.state = 'ready'; st.device = d.device; st.dtype = d.dtype; st.warm = d.warm; st.phase = '';
          if (load) { const l = load; load = null; l.resolve(st); }
          emit();
        } else if (d.type === 'first') { if (gen && gen.id === d.id) gen.onFirst(d.ms); }
        else if (d.type === 'token') { if (gen && gen.id === d.id) gen.onToken(d.text); }
        else if (d.type === 'done') {
          if (gen && gen.id === d.id) { const g = gen; gen = null; g.resolve(d); }
          emit();
        } else if (d.type === 'error') {
          if (d.id && gen && gen.id === d.id) { const g = gen; gen = null; g.reject(new Error(d.message)); emit(); }
          else fail(new Error(d.message));
        }
      }
      function spawn() {
        if (w) return w;
        blob = URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' }));
        w = new Worker(blob, { type: 'module' });
        w.onmessage = onMsg;
        w.onerror = e => { try { e.preventDefault(); } catch (x) {} fail(new Error(e.message || 'поток модели не запустился')); };
        w.onmessageerror = () => fail(new Error('поток модели прислал повреждённые данные'));
        return w;
      }
      return {
        status: () => st,
        subscribe(f) { subs.add(f); f(st); return () => subs.delete(f); },
        retain() { refs++; clearTimeout(idle); clearTimeout(killT); },
        release() {
          refs = Math.max(0, refs - 1);
          if (!refs) { clearTimeout(idle); idle = setTimeout(hard, 40000); }
        },
        busy: () => !!gen,
        load(cfg) {
          if (st.state === 'ready' && st.model === cfg.model && w) return Promise.resolve(st);
          if (load && st.model === cfg.model) return load.promise;
          if (gen) return Promise.reject(new Error('сначала остановите ответ'));
          dropWorkers();
          st = { state: 'load', phase: 'запуск потока', model: cfg.model, device: '', dtype: '', warm: 0, files: new Map() };
          emit();
          let resolve, reject;
          const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
          load = { promise, resolve, reject };
          try {
            spawn().postMessage({ type: 'init', model: cfg.model, device: cfg.device, dtype: cfg.dtype, threads: cfg.threads, libs: LIBS, wasm: WASM });
          } catch (e) { fail(new Error('Браузер не смог запустить отдельный поток для модели. ' + String(e && e.message || e))); }
          return promise;
        },
        run(payload, onToken, onFirst) {
          if (!w || st.state !== 'ready') return Promise.reject(new Error('модель не загружена'));
          if (gen) return Promise.reject(new Error('модель уже отвечает'));
          const id = ++seq;
          let resolve, reject;
          const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
          gen = { id, promise, resolve, reject, onToken, onFirst };
          w.postMessage({ type: 'generate', id, ...payload });
          return promise;
        },
        abort() {
          if (!gen) return;
          try { w?.postMessage({ type: 'abort' }); } catch (e) {}
          clearTimeout(killT);
          killT = setTimeout(() => { if (gen) hard(); }, 1600);
        },
        hard
      };
    })();

    /* ---------- окружение ---------- */
    const coarse = matchMedia('(pointer:coarse)').matches;
    const mobile = coarse || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const mem = navigator.deviceMemory || (mobile ? 4 : 8);
    const cores = navigator.hardwareConcurrency || (mobile ? 4 : 8);
    const weak = mobile || mem <= 4;

    const MODELS = [
      { id: 'HuggingFaceTB/SmolLM2-135M-Instruct', name: 'SmolLM2 · 135M', hint: 'Лёгкая. Единственный безопасный вариант для телефона.', size: 120, ram: 0.6 },
      { id: 'HuggingFaceTB/SmolLM2-360M-Instruct', name: 'SmolLM2 · 360M', hint: 'Средняя. Для компьютера, по-русски слабее Qwen.', size: 270, ram: 1.1 },
      { id: 'onnx-community/Qwen2.5-0.5B-Instruct', name: 'Qwen2.5 · 0.5B', hint: 'Лучше всех понимает русский. Нужен компьютер и 2 ГБ памяти.', size: 430, ram: 1.8 }
    ];
    const SUGGEST = [
      'Объясни простыми словами, что такое нейросеть',
      'Придумай пять идей для спокойных выходных',
      'Напиши короткое стихотворение про зиму',
      'Помоги составить план на завтра'
    ];
    const DEF = {
      model: weak ? MODELS[0].id : MODELS[2].id,
      device: weak ? 'wasm' : (navigator.gpu ? 'webgpu' : 'wasm'),
      temp: .5, max: weak ? 128 : 256,
      system: 'Ты — ShnukAI, встроенный помощник операционной системы ShnukOS. Всегда отвечай только на русском языке, связно и по существу вопроса. Отвечай коротко: 2–5 предложений, если не попросили подробнее. Не выдумывай факты и не показывай программный код, если о нём не просили. Если не знаешь ответа — честно скажи об этом.'
    };
    const S = {
      cfg: { ...DEF }, msgs: [], busy: false, stick: true,
      buf: '', flushT: 0, paintT: 0, saveT: 0, waitT: 0,
      first: 0, tps: 0, tokens: 0, err: ''
    };
    const model = () => MODELS.find(m => m.id === S.cfg.model) || MODELS[0];
    const fmtSize = mb => mb >= 1024 ? (mb / 1024).toFixed(1) + ' ГБ' : Math.round(mb) + ' МБ';
    const eng = () => Engine.status();
    const ready = () => eng().state === 'ready';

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
.ai-load{flex:none;display:flex;flex-direction:column;gap:8px;padding:10px max(14px,calc((100% - 760px)/2));background:var(--surface);backdrop-filter:blur(var(--blur));-webkit-backdrop-filter:blur(var(--blur))}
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
.ai-wait span{font-variant-numeric:tabular-nums}
@keyframes aiDot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-4px)}}
.ai-empty{margin:auto;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;padding:24px 14px;animation:popIn .5s var(--ease) backwards}
.ai-mark{width:74px;height:74px;border-radius:50%;display:grid;place-items:center;background:var(--card);color:var(--ink)}
.ai-mark .ic{width:36px;height:36px}
.ai-empty b{font-family:"Tektur","Segoe UI",system-ui,sans-serif;font-size:21px;font-weight:700;letter-spacing:-.02em}
.ai-empty>span{font-size:12.5px;line-height:1.6;color:var(--ink2);max-width:360px}
.ai-chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:440px}
.ai-note{font-family:"Tektur SemiCondensed";font-size:10.5px;letter-spacing:.08em;color:var(--ink3)}
.ai-guard{display:flex;gap:10px;align-items:flex-start;background:var(--field);padding:11px 13px;max-width:420px;text-align:left}
.ai-guard .ic{width:16px;height:16px;flex:none;margin-top:2px;color:var(--ink2)}
.ai-guard span{font-family:"Tektur SemiCondensed";font-size:11.5px;line-height:1.5;color:var(--ink2)}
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
.ai-opt .ai-os{font-family:"Tektur SemiCondensed";font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);flex:none;text-align:right}
.ai-opt.on .ai-os{color:rgba(255,255,255,.7)}
.ai-ta{width:100%;min-height:104px;background:var(--field);padding:11px 13px;font-size:13.5px;line-height:1.5;resize:vertical}
.ai-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.ai-stat{position:relative;background:var(--field);padding:12px 11px 10px;display:flex;flex-direction:column;gap:4px}
.ai-stat::before{content:'';position:absolute;left:0;right:0;top:0;height:2px;background:var(--ink)}
.ai-stat b{font-family:"Tektur Condensed","Tektur";font-size:19px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
.ai-stat span{font-family:"Tektur SemiCondensed";font-size:9px;letter-spacing:.13em;text-transform:uppercase;color:var(--ink3)}
@media (max-width:420px){.ai-mtext b{font-size:12.5px}.ai-empty b{font-size:19px}.ai-mark{width:62px;height:62px}.ai-stats{grid-template-columns:repeat(2,1fr)}}
`;
      document.head.appendChild(st);
    }

    /* ---------- каркас ---------- */
    root.innerHTML = `<div class="ai">
      <div class="ai-top">
        <button class="ai-model" data-model aria-label="модель и устройство">
          <span class="ai-dot" data-dot></span>
          <span class="ai-mtext"><b data-name></b><span data-state></span></span>
          <span class="ai-dev" data-dev hidden></span>
        </button>
        <button class="ib" data-cfg aria-label="настройки">${icon('settings')}</button>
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

    /* ---------- текст ---------- */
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
      let s = String(t || '').replace(/```([\s\S]*?)```/g, (_, c) => { blocks.push(c.replace(/^[\w+-]*\n/, '')); return `\u0000${blocks.length - 1}\u0000`; });
      s = esc(s).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/^\s*[-•]\s+(.*)$/gm, '· $1');
      return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<pre>${esc(blocks[+i] || '')}</pre>`);
    }

    /* ---------- шапка и загрузка ---------- */
    function paintHead() {
      const e = eng();
      const state = S.busy ? 'gen' : e.state;
      dot.className = 'ai-dot' + (state === 'idle' ? '' : ' ' + state);
      nameEl.textContent = model().name;
      stateEl.textContent = S.busy ? 'отвечает в отдельном потоке'
        : e.state === 'load' ? (e.phase || 'загрузка') + ' · поток'
        : e.state === 'ready' ? 'готова · отдельный поток'
        : e.state === 'err' ? 'нужно внимание'
        : 'модель не загружена';
      devEl.hidden = !e.device;
      devEl.textContent = e.device ? e.device + (e.dtype ? ' · ' + e.dtype : '') : '';
      sendBtn.classList.toggle('stop', S.busy);
      sendBtn.innerHTML = S.busy ? icon('stop') : icon('up');
      sendBtn.setAttribute('aria-label', S.busy ? 'остановить' : 'отправить');
      loadBox.hidden = e.state !== 'load';
    }
    function paintLoad() {
      const e = eng();
      if (e.state !== 'load') { loadBox.hidden = true; return; }
      loadBox.hidden = false;
      const list = [...e.files.entries()];
      const total = list.reduce((a, [, f]) => a + (f.total || 0), 0);
      const done = list.reduce((a, [, f]) => a + Math.min(f.loaded || 0, f.total || 0), 0);
      const pct = total ? Math.round(done / total * 100) : 0;
      loadBox.innerHTML = `<div class="ai-phase"><span>${esc(e.phase || 'загрузка')}</span><span>${total ? pct + '%' : ''}</span></div>
        ${total ? `<div class="ai-file"><span><b>${esc(model().name)}</b><b>${bytes(done)} / ${bytes(total)}</b></span><span class="ai-bar"><i style="width:${pct}%"></i></span></div>` : ''}
        ${list.slice(-2).map(([n, f]) => {
          const p = f.total ? Math.min(100, Math.round((f.loaded || 0) / f.total * 100)) : 0;
          return `<div class="ai-file"><span><b>${esc(String(n).split('/').pop())}</b><b>${p}%</b></span><span class="ai-bar"><i style="width:${p}%"></i></span></div>`;
        }).join('')}`;
    }
    const toBottom = force => { if (force || S.stick) body.scrollTop = body.scrollHeight; };

    /* ---------- сообщения ---------- */
    function paint() {
      clearInterval(S.waitT);
      if (!S.msgs.length) {
        const guard = weak
          ? `<div class="ai-guard">${icon('info')}<span>Телефон определён автоматически: взята самая лёгкая модель, один поток вычислений и короткий ответ. Модель считается в отдельном worker — интерфейс системы остаётся отзывчивым, а память освобождается при закрытии.</span></div>`
          : `<div class="ai-guard">${icon('info')}<span>Инференс идёт в отдельном потоке, поэтому прокрутка и кнопки не подвисают. Веса кэшируются браузером: повторная загрузка идёт без сети.</span></div>`;
        body.innerHTML = `<div class="ai-empty">
          <span class="ai-mark">${icon('ai')}</span>
          <b>Локальная нейросеть</b>
          <span>Веса один раз скачиваются с Hugging Face и дальше модель отвечает прямо на устройстве — без сервера и без интернета.</span>
          ${guard}
          <div class="ai-chips">${SUGGEST.map((s, i) => `<button class="chip" data-sug="${i}">${esc(s)}</button>`).join('')}</div>
          ${ready() ? '' : `<button class="btn" data-boot>${icon('download')}загрузить ${esc(model().name)} · ${fmtSize(model().size)}</button>`}
          <span class="ai-note">${esc(model().id)} · примерно ${model().ram.toFixed(1)} ГБ памяти</span>
        </div>`;
        body.querySelectorAll('[data-sug]').forEach(b => b.addEventListener('click', () => {
          input.value = SUGGEST[+b.dataset.sug];
          input.dispatchEvent(new Event('input'));
          input.focus();
        }));
        body.querySelector('[data-boot]')?.addEventListener('click', boot);
        return;
      }
      body.innerHTML = S.msgs.map((m, i) => {
        if (m.role === 'user') return `<div class="ai-msg user"><div class="ai-bub">${fmt(m.text)}</div></div>`;
        const stats = [];
        if (m.first) stats.push(`первый токен ${(m.first / 1000).toFixed(1)} с`);
        if (m.tokens) stats.push(`${m.tokens} ток`);
        if (m.tps) stats.push(`${m.tps.toFixed(1)} ток/с`);
        const inner = m.pending && !m.text
          ? `<div class="ai-wait"><i></i><i></i><i></i><span data-waitt>думает…</span></div>`
          : fmt(m.text);
        return `<div class="ai-msg bot">
          <div class="ai-bub" data-bub>${inner}</div>
          ${m.err ? `<div class="ai-fail"><b>Не получилось</b><span>${esc(m.err)}</span><div class="toolbar"><button class="btn sm" data-retry="1">${icon('reset')}повторить</button><button class="btn sm ghost" data-unload="1">${icon('trash')}выгрузить модель</button></div></div>` : ''}
          <div class="ai-meta"><span>ShnukAI</span>${stats.map(s => `<span>${esc(s)}</span>`).join('')}
            ${m.text && !m.pending ? `<button class="ai-mini" data-copy="${i}" aria-label="скопировать">${icon('save')}</button>` : ''}
            ${i === S.msgs.length - 1 && !S.busy && m.text ? `<button class="ai-mini" data-regen="1" aria-label="переспросить">${icon('reset')}</button>` : ''}
          </div>
        </div>`;
      }).join('');
      body.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(S.msgs[+b.dataset.copy].text); b.innerHTML = icon('check'); setTimeout(() => { b.innerHTML = icon('save'); }, 1200); } catch (e) {}
      }));
      body.querySelectorAll('[data-regen],[data-retry]').forEach(b => b.addEventListener('click', regen));
      body.querySelectorAll('[data-unload]').forEach(b => b.addEventListener('click', () => { Engine.hard(); paintHead(); paint(); }));
      const w = body.querySelector('[data-waitt]');
      if (w) {
        const t0 = performance.now();
        S.waitT = setInterval(() => {
          if (!w.isConnected) { clearInterval(S.waitT); return; }
          const s = (performance.now() - t0) / 1000;
          w.textContent = s < 3 ? 'думает…' : `думает ${s.toFixed(0)} с · ${eng().device === 'wasm' ? 'процессор' : 'видеоускоритель'}`;
        }, 300);
      }
      toBottom(true);
    }

    /* ---------- потоковый вывод: копим и рисуем не чаще 8 раз в секунду ---------- */
    function tailNode() { return body.querySelector('.ai-msg.bot:last-child [data-bub]'); }
    function flush() {
      S.flushT = 0;
      const a = S.msgs[S.msgs.length - 1];
      if (!a || a.role !== 'assistant') return;
      a.text = clean(S.buf).replace(/^\s+/, '');
      const node = tailNode();
      if (!node) { paint(); return; }
      clearInterval(S.waitT);
      node.textContent = a.text;
      const caret = document.createElement('span');
      caret.className = 'ai-caret';
      node.appendChild(caret);
      toBottom();
    }
    function pushToken(t) {
      S.buf += t;
      if (!S.flushT) S.flushT = setTimeout(flush, 120);
    }

    /* ---------- загрузка ---------- */
    function policy() {
      const m = model();
      const device = weak ? 'wasm' : (S.cfg.device === 'auto' ? (navigator.gpu ? 'webgpu' : 'wasm') : S.cfg.device);
      return {
        model: m.id,
        device,
        dtype: device === 'webgpu' ? 'q4f16' : 'q4',
        threads: weak ? 1 : Math.max(1, Math.min(4, cores - 1))
      };
    }
    async function boot() {
      if (eng().state === 'load') return;
      const m = model();
      if (mem < m.ram + 0.4) {
        const lighter = MODELS[0];
        S.cfg.model = lighter.id; save();
        paintHead(); paint();
        ui.sheet({
          title: 'Взяли модель полегче', accent: '#e10600',
          body: `<p class="sh-text">Устройство сообщает примерно ${mem} ГБ доступной памяти, а «${esc(m.name)}» просит около ${m.ram.toFixed(1)} ГБ. Чтобы система не зависла и вкладка не закрылась, выбрана «${esc(lighter.name)}». Загружаем её.</p>`,
          actions: [{ label: 'хорошо' }]
        });
      }
      try {
        await Engine.load(policy());
        paintHead(); paint();
      } catch (e) {
        paintHead();
        const msg = String(e && e.message || e);
        const hint = location.protocol === 'file:'
          ? ' Страница открыта из file:// — браузер блокирует загрузку весов и потоков. Запустите систему по http(s), например «python3 -m http.server» в папке системы.'
          : ' Проверьте соединение: веса скачиваются с huggingface.co один раз, дальше модель работает офлайн.';
        S.msgs.push({ role: 'assistant', text: '', err: msg + hint, pending: false });
        paint(); save();
      }
    }

    /* ---------- генерация ---------- */
    async function generate() {
      if (S.busy) return;
      if (!ready()) { await boot(); if (!ready()) return; }
      const a = { role: 'assistant', text: '', tokens: 0, tps: 0, first: 0, pending: true };
      S.msgs.push(a);
      S.busy = true; S.stick = true; S.buf = '';
      paintHead(); paint();
      const hist = S.msgs.filter(m => m !== a && m.text && !m.err).slice(weak ? -4 : -8).map(m => ({ role: m.role, content: m.text }));
      try {
        const res = await Engine.run({
          system: S.cfg.system,
          messages: hist,
          max: S.cfg.max,
          temp: S.cfg.temp,
          topP: .9, topK: 40, rep: 1.12, ngram: 6
        }, pushToken, ms => { a.first = ms; });
        clearTimeout(S.flushT); S.flushT = 0;
        if (!S.buf && res.text) S.buf = res.text;
        a.text = clean(S.buf).trim();
        a.tokens = res.tokens || Math.max(1, Math.round(a.text.length / 3.5));
        a.first = a.first || res.ms;
        a.tps = a.tokens / Math.max(.001, res.ms / 1000);
        a.pending = false;
        if (!a.text) a.text = 'Модель остановилась до первого слова. Повторите вопрос или поднимите лимит токенов в настройках.';
        S.first = a.first; S.tps = a.tps; S.tokens += a.tokens;
      } catch (e) {
        clearTimeout(S.flushT); S.flushT = 0;
        a.pending = false;
        a.text = clean(S.buf).trim();
        const msg = String(e && e.message || e);
        if (!/остановлен/i.test(msg)) a.err = msg;
        if (!a.text && !a.err) a.err = msg;
      } finally {
        S.busy = false;
        paintHead(); paint(); save();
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
    function save() {
      clearTimeout(S.saveT);
      S.saveT = setTimeout(() => {
        db.put('settings', { key: KEY, value: { cfg: S.cfg, msgs: S.msgs.slice(-40).map(m => ({ role: m.role, text: m.text, tokens: m.tokens || 0, tps: m.tps || 0, first: m.first || 0 })) } }).catch(() => {});
      }, 400);
    }

    /* ---------- шторки ---------- */
    function modelSheet() {
      const e = eng();
      const el = document.createElement('div');
      el.className = 'ai-sheet';
      el.innerHTML = `<div class="sec">Модель</div>
        <div class="ai-pick">${MODELS.map(m => {
          const risky = mem < m.ram + 0.4;
          return `<button class="ai-opt${m.id === S.cfg.model ? ' on' : ''}" data-m="${esc(m.id)}">
            <span class="ai-om"><b>${esc(m.name)}</b><span>${esc(m.hint)}${risky ? ' Для этого устройства тяжеловата.' : ''}</span></span>
            <span class="ai-os">${fmtSize(m.size)}<br>${m.ram.toFixed(1)} ГБ ОЗУ</span></button>`;
        }).join('')}</div>
        <div class="sec">Ускоритель</div>
        <div class="chips">${[['auto', 'авто'], ['webgpu', 'WebGPU'], ['wasm', 'процессор']].map(([k, n]) => `<button class="chip${S.cfg.device === k ? ' on' : ''}" data-d="${k}"${weak && k === 'webgpu' ? ' disabled' : ''}>${n}</button>`).join('')}</div>
        <div class="ai-stats">
          <div class="ai-stat"><b>${e.device ? e.device.toUpperCase() : '—'}</b><span>ускоритель</span></div>
          <div class="ai-stat"><b>${S.first ? (S.first / 1000).toFixed(1) : '—'}</b><span>первый токен, с</span></div>
          <div class="ai-stat"><b>${S.tps ? S.tps.toFixed(1) : '—'}</b><span>токенов в секунду</span></div>
        </div>
        <div class="note">Вычисления всегда идут в отдельном потоке: интерфейс системы остаётся живым даже когда модель считает. На телефоне используется один поток и лёгкая модель — иначе вкладка может закрыться от нехватки памяти. Прогрев после загрузки убирает долгую паузу перед первым словом.</div>
        <div class="group"><button class="row danger" data-a="hard"><span class="row-ic">${icon('trash')}</span><span class="row-main"><span class="row-label">Остановить и выгрузить</span><span class="row-sub">мгновенно освободит память и поток</span></span><span class="row-val">${icon('chevR')}</span></button></div>`;
      const s = ui.sheet({ title: 'Модель ShnukAI', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
      el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
        if (S.busy) return;
        S.cfg.model = b.dataset.m; save();
        el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b));
        Engine.hard(); paintHead(); paint(); s.close(); boot();
      }));
      el.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => {
        if (b.disabled) return;
        S.cfg.device = b.dataset.d; save();
        el.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('on', x === b));
      }));
      el.querySelector('[data-a="hard"]').addEventListener('click', () => { S.busy = false; Engine.hard(); paintHead(); paint(); s.close(); });
    }
    function cfgSheet() {
      const el = document.createElement('div');
      el.className = 'ai-sheet';
      el.innerHTML = `<div class="sec">Характер ответа</div>
        <div class="group">
          <div class="row col"><span class="row-line"><span class="row-label">Температура</span><span class="row-val" data-tv>${S.cfg.temp.toFixed(2)}</span></span>${ui.slider('ai:temp', 0, 120, 5, Math.round(S.cfg.temp * 100))}<span class="row-sub">Ниже 0.6 — точнее и предсказуемее. Выше 0.9 модель начинает фантазировать.</span></div>
          <div class="row col"><span class="row-line"><span class="row-label">Длина ответа</span><span class="row-val" data-mv>${S.cfg.max} ток</span></span>${ui.slider('ai:max', 48, weak ? 256 : 768, 16, S.cfg.max)}<span class="row-sub">Короткий ответ считается быстрее и меньше греет устройство.</span></div>
        </div>
        <div class="sec">Системная инструкция</div>
        <textarea class="ai-ta" data-sys maxlength="700">${esc(S.cfg.system)}</textarea>
        <div class="toolbar"><button class="btn sm ghost" data-def>${icon('reset')}стандартная инструкция</button></div>
        <div class="sec">Данные</div>
        <div class="group">
          <button class="row" data-a="export"><span class="row-ic">${icon('download')}</span><span class="row-main"><span class="row-label">Сохранить переписку</span><span class="row-sub">файл .md в память устройства</span></span><span class="row-val">${icon('chevR')}</span></button>
          <button class="row danger" data-a="clear"><span class="row-ic">${icon('trash')}</span><span class="row-main"><span class="row-label">Очистить чат</span><span class="row-sub">${S.msgs.length} ${plural(S.msgs.length, ['сообщение', 'сообщения', 'сообщений'])}</span></span><span class="row-val">${icon('chevR')}</span></button>
        </div>`;
      const s = ui.sheet({ title: 'Настройки ShnukAI', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
      ui.bindSlider(el.querySelector('[data-sld="ai:temp"]'), v => { S.cfg.temp = v / 100; el.querySelector('[data-tv]').textContent = S.cfg.temp.toFixed(2); }, save);
      ui.bindSlider(el.querySelector('[data-sld="ai:max"]'), v => { S.cfg.max = v; el.querySelector('[data-mv]').textContent = v + ' ток'; }, save);
      el.querySelector('[data-sys]').addEventListener('input', ev => { S.cfg.system = ev.target.value; save(); });
      el.querySelector('[data-def]').addEventListener('click', () => {
        S.cfg.system = DEF.system; S.cfg.temp = DEF.temp; S.cfg.max = DEF.max; save();
        el.querySelector('[data-sys]').value = DEF.system;
        el.querySelector('[data-tv]').textContent = DEF.temp.toFixed(2);
        el.querySelector('[data-mv]').textContent = DEF.max + ' ток';
        el.querySelector('[data-sld="ai:temp"]')._sync(Math.round(DEF.temp * 100));
        el.querySelector('[data-sld="ai:max"]')._sync(DEF.max);
      });
      el.querySelector('[data-a="export"]').addEventListener('click', () => {
        const e = eng();
        const md = `# ShnukAI · переписка\n\nМодель: ${S.cfg.model}\nУскоритель: ${e.device || '—'} ${e.dtype || ''}\nДата: ${new Date().toLocaleString('ru-RU')}\n\n` +
          S.msgs.map(m => `**${m.role === 'user' ? 'Вы' : 'ShnukAI'}:**\n\n${m.text || m.err || ''}\n`).join('\n---\n\n');
        ui.download('shnukai-chat.md', md, 'text/markdown;charset=utf-8');
        s.close();
      });
      el.querySelector('[data-a="clear"]').addEventListener('click', () => {
        s.close();
        if (!S.msgs.length) return;
        ui.confirm('Очистить чат', 'Переписка будет удалена с устройства. Модель и её кэш останутся.', 'очистить', () => {
          Engine.abort(); S.msgs = []; save(); paint();
        }, '#e10600');
      });
    }

    /* ---------- события ---------- */
    root.querySelector('[data-model]').addEventListener('click', modelSheet);
    root.querySelector('[data-cfg]').addEventListener('click', cfgSheet);
    sendBtn.addEventListener('click', () => {
      if (S.busy) { Engine.abort(); sendBtn.disabled = true; setTimeout(() => { sendBtn.disabled = false; }, 400); }
      else submit();
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!S.busy) submit(); }
    });
    input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(118, input.scrollHeight) + 'px'; });
    body.addEventListener('scroll', () => { S.stick = body.scrollHeight - body.scrollTop - body.clientHeight < 60; }, { passive: true });

    const off = Engine.subscribe(() => {
      paintHead();
      if (!S.paintT) S.paintT = requestAnimationFrame(() => { S.paintT = 0; paintLoad(); });
    });

    Engine.retain();
    ctx.cleanup(() => {
      off();
      Engine.abort();
      clearTimeout(S.flushT); clearTimeout(S.saveT); clearInterval(S.waitT); cancelAnimationFrame(S.paintT);
      Engine.release();
    });

    (async () => {
      try {
        const rec = await db.get('settings', KEY);
        if (rec?.value) {
          S.cfg = { ...DEF, ...(rec.value.cfg || {}) };
          if (!MODELS.some(m => m.id === S.cfg.model)) S.cfg.model = DEF.model;
          if (weak) {
            const m = MODELS.find(x => x.id === S.cfg.model);
            if (m && m.ram > 0.8) S.cfg.model = MODELS[0].id;
            S.cfg.device = 'wasm';
            if (S.cfg.max > 192) S.cfg.max = 128;
          }
          if (!S.cfg.system || S.cfg.system.length < 20) S.cfg.system = DEF.system;
          S.msgs = Array.isArray(rec.value.msgs) ? rec.value.msgs.filter(m => m && typeof m.text === 'string') : [];
        }
      } catch (e) {}
      S.tokens = S.msgs.reduce((a, m) => a + (m.tokens || 0), 0);
      const last = S.msgs.filter(m => m.role === 'assistant' && m.tps).pop();
      S.tps = last?.tps || 0; S.first = last?.first || 0;
      paintHead(); paint();
    })();

    return {
      mode: 'close',
      back() {
        if (S.busy) { Engine.abort(); return true; }
        if (eng().state === 'load' || eng().state === 'ready') { Engine.hard(); paintHead(); paint(); return true; }
        return false;
      }
    };
  },
  onBack(i) { return i.back(); }
});