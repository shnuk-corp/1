Shnuk.register({
  id: 'ai', name: 'ShnukAI',
  mount(root, ctx) {
    const { ui, db, sys } = ctx;
    const { icon, esc, bytes, plural } = ui;
    const KEY = 'uapp:ai:state';
    const CDN = [
      'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1',
      'https://esm.sh/@huggingface/transformers@3.5.1'
    ];
    const MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') || Math.min(screen.width, screen.height) < 820;
    const CORES = Math.max(1, navigator.hardwareConcurrency || 2);
    const RAM = navigator.deviceMemory || (MOBILE ? 4 : 8);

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
.ai-opt .ai-os{font-family:"Tektur SemiCondensed";font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);flex:none;text-align:right}
.ai-opt.on .ai-os{color:rgba(255,255,255,.7)}
.ai-ta{width:100%;min-height:96px;background:var(--field);padding:11px 13px;font-size:13.5px;line-height:1.5;resize:vertical}
.ai-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.ai-stat{position:relative;background:var(--field);padding:12px 11px 10px;display:flex;flex-direction:column;gap:4px}
.ai-stat::before{content:'';position:absolute;left:0;right:0;top:0;height:2px;background:var(--ink)}
.ai-stat b{font-family:"Tektur Condensed","Tektur";font-size:19px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
.ai-stat span{font-family:"Tektur SemiCondensed";font-size:9px;letter-spacing:.13em;text-transform:uppercase;color:var(--ink3)}
.ai-probe{background:var(--field);padding:11px 13px;font-size:13px;line-height:1.55;white-space:pre-wrap;word-break:break-word;max-height:24vh;overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--ink3) var(--sunk)}
.ai-probe::-webkit-scrollbar{width:6px}
.ai-probe::-webkit-scrollbar-track{background:var(--sunk)}
.ai-probe::-webkit-scrollbar-thumb{background:var(--ink3)}
@media (max-width:420px){.ai-mtext b{font-size:12.5px}.ai-empty b{font-size:19px}.ai-mark{width:64px;height:64px}.ai-stats{grid-template-columns:repeat(2,1fr)}}
`;
      document.head.appendChild(st);
    }

    /* ---------- модели ---------- */
    const MODELS = [
      { id: 'HuggingFaceTB/SmolLM2-135M-Instruct', name: 'SmolLM2 · 135M', hint: 'Лёгкая. Рекомендована для телефона: минимум памяти и нагрузки.', size: 120, ram: 450 },
      { id: 'HuggingFaceTB/SmolLM2-360M-Instruct', name: 'SmolLM2 · 360M', hint: 'Средняя. Заметно умнее, но тяжелее для слабого устройства.', size: 270, ram: 900 },
      { id: 'onnx-community/Qwen2.5-0.5B-Instruct', name: 'Qwen2.5 · 0.5B', hint: 'Лучший русский. Только для компьютера или мощного телефона.', size: 430, ram: 1600 }
    ];
    const SUGGEST = [
      'Объясни простыми словами, что такое нейросеть',
      'Придумай пять идей для спокойных выходных',
      'Напиши короткое стихотворение про зиму',
      'Помоги составить план на завтра'
    ];
    const DEF = {
      model: MOBILE || RAM <= 4 ? MODELS[0].id : MODELS[1].id,
      device: 'auto', eco: true, temp: .5, max: MOBILE ? 96 : 160, loaded: false, idle: 90,
      system: 'Ты — ShnukAI, помощник системы ShnukOS. Отвечай только по-русски, связно и по делу: 2–4 предложения. Не показывай код, если о нём не просили. Не знаешь — скажи прямо.'
    };
    const S = {
      cfg: { ...DEF }, msgs: [], state: 'idle', phase: '', busy: false,
      device: '', dtype: '', thread: '', files: new Map(), stick: true,
      saveT: 0, paintT: 0, tailT: 0, waitT: 0, waitEl: null, idleT: 0,
      first: 0, tps: 0, tokens: 0, warm: 0, tries: 0
    };
    const model = () => MODELS.find(m => m.id === S.cfg.model) || MODELS[0];
    const fmtSize = mb => mb >= 1024 ? (mb / 1024).toFixed(1) + ' ГБ' : Math.round(mb) + ' МБ';
    const label = () => S.state === 'load' ? (S.phase || 'загрузка')
      : S.state === 'gen' ? 'печатает ответ'
      : S.state === 'err' ? 'нужно внимание'
      : ENG.ready ? `готова · ${S.thread || 'поток'}` : 'модель выгружена';

    /* ================= движок: отдельный поток ================= */
    const WORKER_SRC = `
let T=null,pipe=null,key='',crit=null,busy=false;
const CDN=${JSON.stringify(CDN)};
const post=(m)=>self.postMessage(m);
async function boot(){
  for(const u of CDN){ try{ T=await import(u); break; }catch(e){} }
  if(!T) throw new Error('движок не скачался');
  T.env.allowLocalModels=false; T.env.useBrowserCache=true;
  const w=T.env.backends&&T.env.backends.onnx&&T.env.backends.onnx.wasm;
  if(w){ w.numThreads=1; w.proxy=false; w.wasmPaths='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/dist/'; }
}
function tmpl(tok,msgs){
  try{ const p=tok.apply_chat_template(msgs,{tokenize:false,add_generation_prompt:true}); if(typeof p==='string'&&p.trim()) return p; }catch(e){}
  return msgs.map(m=>'<|im_start|>'+m.role+'\\n'+m.content+'<|im_end|>').join('\\n')+'\\n<|im_start|>assistant\\n';
}
function pick(o){ const g=o&&o[0]&&o[0].generated_text; if(Array.isArray(g)) return String(g[g.length-1]&&g[g.length-1].content||''); return String(g||''); }
async function load(p){
  const k=p.model+'|'+p.device+'|'+p.dtype;
  if(pipe&&key===k) return;
  if(pipe){ try{ await pipe.dispose(); }catch(e){} pipe=null; }
  pipe=await T.pipeline('text-generation',p.model,{
    device:p.device, dtype:p.dtype,
    progress_callback:x=>post({type:'prog',p:x}),
    session_options:{ enableCpuMemArena:false, enableMemPattern:false, executionMode:'sequential', graphOptimizationLevel:'basic', intraOpNumThreads:1, interOpNumThreads:1 }
  });
  key=k;
}
async function gen(p){
  busy=true; crit=null;
  const prompt=tmpl(pipe.tokenizer,p.messages);
  let streamer=null;
  try{
    streamer=new T.TextStreamer(pipe.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:t=>{ if(t) post({type:'tok',t}); }});
  }catch(e){ streamer=null; }
  const opts={ max_new_tokens:p.max, do_sample:p.temp>0.05, temperature:Math.max(0.05,p.temp), top_p:0.9, top_k:40, repetition_penalty:1.1, return_full_text:false };
  if(streamer) opts.streamer=streamer;
  try{ if(T.InterruptableStoppingCriteria){ crit=new T.InterruptableStoppingCriteria(); opts.stopping_criteria=crit; } }catch(e){ crit=null; }
  try{ const out=await pipe(prompt,opts); post({type:'done',text:pick(out)}); }
  finally{ busy=false; crit=null; }
}
self.onmessage=async(e)=>{
  const d=e.data||{};
  try{
    if(d.cmd==='init'){ await boot(); post({id:d.id,ok:true}); }
    else if(d.cmd==='load'){ await load(d); post({id:d.id,ok:true}); }
    else if(d.cmd==='warm'){ await gen({messages:[{role:'user',content:'Привет'}],max:1,temp:0}); post({id:d.id,ok:true}); }
    else if(d.cmd==='gen'){ await gen(d); post({id:d.id,ok:true}); }
    else if(d.cmd==='stop'){ try{ crit&&crit.interrupt(); }catch(x){} post({id:d.id,ok:true}); }
    else if(d.cmd==='dispose'){ try{ await pipe&&pipe.dispose(); }catch(x){} pipe=null; key=''; post({id:d.id,ok:true}); }
  }catch(err){ post({id:d.id,ok:false,error:String(err&&err.message||err)}); }
};
`;

    const ENG = (() => {
      let worker = null, url = '', seq = 0, ready = false, mode = 'worker';
      const waits = new Map();
      let T = null, pipe = null, key = '', crit = null, onTok = null, onProg = null;
      const fail = m => { waits.forEach(w => w.rej(new Error(m))); waits.clear(); };
      function kill() {
        ready = false;
        if (worker) { try { worker.terminate(); } catch (e) {} worker = null; }
        if (url) { try { URL.revokeObjectURL(url); } catch (e) {} url = ''; }
        fail('движок остановлен');
        if (pipe) { try { pipe.dispose(); } catch (e) {} pipe = null; }
        key = ''; crit = null; T = null;
      }
      async function start() {
        if (ready) return mode;
        try {
          const blob = new Blob([WORKER_SRC], { type: 'text/javascript' });
          url = URL.createObjectURL(blob);
          worker = new Worker(url, { type: 'module' });
          worker.onmessage = e => {
            const d = e.data || {};
            if (d.type === 'prog') { onProg && onProg(d.p); return; }
            if (d.type === 'tok') { onTok && onTok(d.t); return; }
            if (d.type === 'done') { const w = waits.get(d.id); if (w) { waits.delete(d.id); w.res({ text: d.text }); } return; }
            const w = waits.get(d.id);
            if (w) { waits.delete(d.id); d.ok ? w.res(d) : w.rej(new Error(d.error)); }
          };
          worker.onerror = e => { fail(String(e.message || 'поток недоступен')); };
          await rpc('init', {}, 120000);
          mode = 'worker'; ready = true;
          return mode;
        } catch (e) {
          if (worker) { try { worker.terminate(); } catch (x) {} worker = null; }
          if (url) { try { URL.revokeObjectURL(url); } catch (x) {} url = ''; }
          mode = 'main'; ready = true;
          return mode;
        }
      }
      function rpc(cmd, payload, ms) {
        return new Promise((res, rej) => {
          const id = ++seq;
          const t = setTimeout(() => { waits.delete(id); rej(new Error('движок не ответил')); }, ms || 600000);
          waits.set(id, { res: v => { clearTimeout(t); res(v); }, rej: e => { clearTimeout(t); rej(e); } });
          try { worker.postMessage({ id, cmd, ...payload }); } catch (e) { clearTimeout(t); waits.delete(id); rej(e); }
        });
      }
      async function mainLib() {
        if (T) return T;
        let last = null;
        for (const u of ['./transformers.js', ...CDN]) {
          try { const m = await import(/* webpackIgnore: true */ u); if (m && m.pipeline) { T = m; break; } } catch (e) { last = e; }
        }
        if (!T) throw new Error('движок не скачался: ' + String(last && last.message || last));
        T.env.allowLocalModels = false; T.env.useBrowserCache = true;
        const w = T.env.backends?.onnx?.wasm;
        if (w) { w.numThreads = 1; w.proxy = false; w.wasmPaths = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/dist/'; }
        return T;
      }
      function tmpl(tok, msgs) {
        try { const p = tok.apply_chat_template(msgs, { tokenize: false, add_generation_prompt: true }); if (typeof p === 'string' && p.trim()) return p; } catch (e) {}
        return msgs.map(m => `<|im_start|>${m.role}\n${m.content}<|im_end|>`).join('\n') + '\n<|im_start|>assistant\n';
      }
      async function mainLoad(p) {
        const k = p.model + '|' + p.device + '|' + p.dtype;
        if (pipe && key === k) return;
        const M = await mainLib();
        if (pipe) { try { await pipe.dispose(); } catch (e) {} pipe = null; }
        pipe = await M.pipeline('text-generation', p.model, {
          device: p.device, dtype: p.dtype,
          progress_callback: x => onProg && onProg(x),
          session_options: { enableCpuMemArena: false, enableMemPattern: false, executionMode: 'sequential', graphOptimizationLevel: 'basic', intraOpNumThreads: 1, interOpNumThreads: 1 }
        });
        key = k;
      }
      async function mainGen(p) {
        const M = T;
        const prompt = tmpl(pipe.tokenizer, p.messages);
        let streamer = null;
        try { streamer = new M.TextStreamer(pipe.tokenizer, { skip_prompt: true, skip_special_tokens: true, callback_function: t => { if (t && onTok) onTok(t); } }); } catch (e) {}
        const opts = { max_new_tokens: p.max, do_sample: p.temp > .05, temperature: Math.max(.05, p.temp), top_p: .9, top_k: 40, repetition_penalty: 1.1, return_full_text: false };
        if (streamer) opts.streamer = streamer;
        try { if (M.InterruptableStoppingCriteria) { crit = new M.InterruptableStoppingCriteria(); opts.stopping_criteria = crit; } } catch (e) { crit = null; }
        const out = await pipe(prompt, opts);
        crit = null;
        const g = out?.[0]?.generated_text;
        return { text: Array.isArray(g) ? String(g[g.length - 1]?.content || '') : String(g || '') };
      }
      return {
        get ready() { return ready; },
        get mode() { return mode; },
        set handlers(h) { onTok = h.tok; onProg = h.prog; },
        start, kill,
        async load(p) {
          await start();
          if (mode === 'worker') return rpc('load', p, 900000);
          return mainLoad(p);
        },
        async warm() {
          if (mode === 'worker') return rpc('warm', {}, 300000);
          return mainGen({ messages: [{ role: 'user', content: 'Привет' }], max: 1, temp: 0 });
        },
        async gen(p) {
          if (mode === 'worker') return rpc('gen', p, 600000);
          return mainGen(p);
        },
        async stop() {
          if (mode === 'worker') { try { await rpc('stop', {}, 4000); } catch (e) {} return; }
          try { crit && crit.interrupt(); } catch (e) {}
        },
        async dispose() {
          if (mode === 'worker' && worker) { try { await rpc('dispose', {}, 8000); } catch (e) {} return; }
          if (pipe) { try { await pipe.dispose(); } catch (e) {} pipe = null; key = ''; }
        }
      };
    })();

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

    ENG.handlers = { tok: onToken, prog: onProg };
    root.querySelector('[data-model]').addEventListener('click', modelSheet);
    root.querySelector('[data-cfg]').addEventListener('click', cfgSheet);
    sendBtn.addEventListener('click', () => S.busy ? halt() : submit());
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!S.busy) submit(); } });
    input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(118, input.scrollHeight) + 'px'; touchIdle(); });
    body.addEventListener('scroll', () => { S.stick = body.scrollHeight - body.scrollTop - body.clientHeight < 60; }, { passive: true });

    /* ---------- состояние ---------- */
    function setState(v, phase) {
      S.state = v;
      if (phase !== undefined) S.phase = phase;
      dot.className = 'ai-dot' + (v === 'idle' ? '' : ' ' + v);
      nameEl.textContent = model().name;
      stateEl.textContent = label();
      devEl.hidden = !S.device;
      devEl.textContent = S.device ? S.device + ' · ' + S.dtype : '';
      sendBtn.classList.toggle('stop', S.busy);
      sendBtn.innerHTML = S.busy ? icon('stop') : icon('up');
      sendBtn.setAttribute('aria-label', S.busy ? 'остановить' : 'отправить');
      loadBox.hidden = v !== 'load';
      if (v === 'load') paintLoad();
      const os = document.getElementById('os');
      if (os) os.dataset.ai = (v === 'load' || v === 'gen') ? 'busy' : 'free';
    }
    function save() {
      clearTimeout(S.saveT);
      S.saveT = setTimeout(() => {
        db.put('settings', { key: KEY, value: { cfg: S.cfg, msgs: S.msgs.slice(-30).map(m => ({ role: m.role, text: m.text, tokens: m.tokens || 0, tps: m.tps || 0, first: m.first || 0 })) } }).catch(() => {});
      }, 500);
    }
    const toBottom = force => { if (force || S.stick) body.scrollTop = body.scrollHeight; };
    function touchIdle() {
      clearTimeout(S.idleT);
      if (!S.cfg.idle || !ENG.ready) return;
      S.idleT = setTimeout(async () => {
        if (S.busy) { touchIdle(); return; }
        await ENG.dispose();
        S.device = ''; S.dtype = ''; S.warm = 0;
        setState('idle'); paint();
      }, S.cfg.idle * 1000);
    }

    /* ---------- очистка вывода ---------- */
    function clean(t) {
      return String(t || '')
        .replace(/<\|im_start\|>/g, '').replace(/<\|im_end\|>/g, '').replace(/<\|endoftext\|>/g, '')
        .replace(/<\|[^|]{0,24}\|>/g, '').replace(/<\/?s>/g, '').replace(/\[\/?INST\]/g, '')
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
        const m = model();
        body.innerHTML = `<div class="ai-empty">
          <span class="ai-mark">${icon('ai')}</span>
          <b>Локальная нейросеть</b>
          <span>Веса один раз скачиваются с Hugging Face и кэшируются. Ответы считает отдельный поток, поэтому система остаётся отзывчивой, а после простоя модель сама выгружается из памяти.</span>
          <div class="ai-chips">${SUGGEST.map((s, i) => `<button class="chip" data-sug="${i}">${esc(s)}</button>`).join('')}</div>
          ${ENG.ready && S.device ? '' : `<button class="btn" data-boot>${icon('download')}загрузить ${esc(m.name)} · ${fmtSize(m.size)}</button>`}
          <span class="ai-note">${MOBILE ? 'телефон · ' : ''}эко-режим ${S.cfg.eco ? 'включён' : 'выключен'} · примерно ${fmtSize(m.ram)} памяти</span>
        </div>`;
        body.querySelectorAll('[data-sug]').forEach(b => b.addEventListener('click', () => {
          input.value = SUGGEST[+b.dataset.sug]; input.dispatchEvent(new Event('input')); input.focus();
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
        const inner = m.pending && !m.text
          ? `<div class="ai-wait" data-wait><i></i><i></i><i></i><span data-waitt>думает…</span></div>`
          : fmt(m.text);
        return `<div class="ai-msg bot" data-i="${i}">
          <div class="ai-bub" data-bub>${inner}</div>
          ${m.err ? `<div class="ai-fail"><b>Не получилось</b><span>${esc(m.err)}</span><div class="toolbar"><button class="btn sm" data-retry="${i}">${icon('reset')}повторить легче</button></div></div>` : ''}
          <div class="ai-meta"><span>ShnukAI</span>${stats.map(s => `<span>${esc(s)}</span>`).join('')}
            ${m.text && !m.pending ? `<button class="ai-mini" data-copy="${i}" aria-label="скопировать">${icon('save')}</button>` : ''}
            ${i === S.msgs.length - 1 && !S.busy && m.text ? `<button class="ai-mini" data-regen="${i}" aria-label="переспросить">${icon('reset')}</button>` : ''}
          </div></div>`;
      }).join('');
      body.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(S.msgs[+b.dataset.copy].text); b.innerHTML = icon('check'); setTimeout(() => { b.innerHTML = icon('save'); }, 1200); } catch (e) {}
      }));
      body.querySelectorAll('[data-regen],[data-retry]').forEach(b => b.addEventListener('click', () => regen(b.hasAttribute('data-retry'))));
      const w = body.querySelector('[data-wait]');
      if (w) {
        S.waitEl = w.querySelector('[data-waitt]');
        const t0 = performance.now();
        S.waitT = setInterval(() => {
          if (!S.waitEl || !S.waitEl.isConnected) { clearInterval(S.waitT); return; }
          const s = (performance.now() - t0) / 1000;
          S.waitEl.textContent = s < 3 ? 'думает…' : `думает ${s.toFixed(0)} с`;
        }, 400);
      }
      toBottom(true);
    }
    function tailNode() { return body.querySelector('.ai-msg.bot:last-child [data-bub]'); }
    function paintTail() {
      const last = S.msgs[S.msgs.length - 1];
      if (!last || last.role !== 'assistant') return;
      const node = tailNode();
      if (!node) { paint(); return; }
      if (S.waitEl) { clearInterval(S.waitT); S.waitEl = null; }
      node.textContent = last.text;
      const c = document.createElement('span'); c.className = 'ai-caret';
      node.appendChild(c);
      toBottom();
    }
    function scheduleTail() {
      if (S.tailT) return;
      S.tailT = setTimeout(() => { S.tailT = 0; paintTail(); }, 110);
    }
    function paintLoad() {
      if (S.state !== 'load') return;
      const list = [...S.files.entries()];
      const total = list.reduce((a, [, f]) => a + (f.total || 0), 0);
      const done = list.reduce((a, [, f]) => a + Math.min(f.loaded || 0, f.total || 0), 0);
      const pct = total ? Math.round(done / total * 100) : 0;
      loadBox.innerHTML = `<div class="ai-phase"><span>${esc(S.phase || 'загрузка')}</span><span>${total ? pct + '%' : ''}</span></div>
        ${total ? `<div class="ai-file"><span><b>${esc(model().name)}</b><b>${bytes(done)} / ${bytes(total)}</b></span><span class="ai-bar"><i style="width:${pct}%"></i></span></div>` : ''}
        ${list.slice(-2).map(([n, f]) => {
          const p = f.total ? Math.min(100, Math.round((f.loaded || 0) / f.total * 100)) : 0;
          return `<div class="ai-file"><span><b>${esc(String(n).split('/').pop())}</b><b>${p}%</b></span><span class="ai-bar"><i style="width:${p}%"></i></span></div>`;
        }).join('')}`;
    }
    function showErr(e) {
      const msg = String(e && e.message || e);
      setState('err');
      const hint = location.protocol === 'file:'
        ? ' Страница открыта из file:// — браузер блокирует загрузку весов. Запустите систему по http(s).'
        : /memory|allocation|abort|out of/i.test(msg)
          ? ' Устройству не хватило памяти. Выберите модель полегче — 135M работает даже на слабых телефонах.'
          : ' Проверьте соединение: веса скачиваются один раз, дальше модель работает офлайн.';
      S.msgs.push({ role: 'assistant', text: '', err: msg + hint, pending: false });
      paint(); save();
    }

    /* ---------- события движка ---------- */
    function onProg(p) {
      if (!p) return;
      if (p.status === 'progress' && p.file) S.files.set(p.file, { loaded: p.loaded || 0, total: p.total || 0 });
      else if (p.status === 'done' && p.file) { const f = S.files.get(p.file); if (f) f.loaded = f.total; }
      if (!S.paintT) S.paintT = requestAnimationFrame(() => { S.paintT = 0; paintLoad(); });
    }
    let acc = null, tokN = 0, tokT0 = 0;
    function onToken(t) {
      if (!acc) return;
      if (!acc.first) acc.first = (performance.now() - tokT0) / 1000;
      tokN++;
      acc.raw += t;
      if (acc.raw.length > 12000) { halt(); return; }
      acc.text = clean(acc.raw).replace(/^\s+/, '');
      acc.pending = false;
      acc.tps = tokN / Math.max(.001, (performance.now() - tokT0) / 1000);
      scheduleTail();
    }

    /* ---------- загрузка модели ---------- */
    function plan() {
      const eco = S.cfg.eco;
      const want = S.cfg.device === 'auto' ? (!MOBILE && navigator.gpu && RAM >= 8 ? 'webgpu' : 'wasm') : S.cfg.device;
      const list = want === 'webgpu' ? [['webgpu', 'q4'], ['wasm', 'q4']] : [['wasm', 'q4']];
      return { list, eco };
    }
    async function ensureModel() {
      if (S.device && ENG.ready && S.built === `${S.cfg.model}|${S.cfg.device}|${S.cfg.eco}`) { touchIdle(); return true; }
      S.files = new Map();
      setState('load', 'запуск движка');
      const mode = await ENG.start();
      S.thread = mode === 'worker' ? 'отдельный поток' : 'основной поток';
      const { list } = plan();
      let last = null;
      for (const [device, dtype] of list) {
        try {
          setState('load', device === 'webgpu' ? 'сборка на видеоускорителе' : 'сборка на процессоре');
          await ENG.load({ model: S.cfg.model, device, dtype });
          S.device = device; S.dtype = dtype;
          setState('load', 'прогрев модели');
          const t0 = performance.now();
          acc = null;
          try { await ENG.warm(); } catch (e) {}
          S.warm = Math.round(performance.now() - t0);
          S.built = `${S.cfg.model}|${device}|${S.cfg.eco}`;
          S.cfg.loaded = true; save();
          setState('ready'); touchIdle();
          return true;
        } catch (e) { last = e; }
      }
      throw last || new Error('модель не собралась');
    }
    function halt() { ENG.stop(); }

    /* ---------- генерация ---------- */
    function history() {
      const lim = S.cfg.eco ? 4 : 6;
      const cut = S.cfg.eco ? 420 : 700;
      return [{ role: 'system', content: S.cfg.system },
        ...S.msgs.filter(m => m.text && !m.err && m.role !== 'assistant' || (m.role === 'assistant' && m.text && !m.err))
          .slice(-lim).map(m => ({ role: m.role, content: m.text.slice(0, cut) }))];
    }
    async function generate(lighter) {
      if (S.busy) return;
      const a = { role: 'assistant', text: '', raw: '', tokens: 0, tps: 0, first: 0, pending: true };
      S.msgs.push(a);
      S.busy = true; S.stick = true; acc = a; tokN = 0;
      setState('gen'); paint();
      try {
        await ensureModel();
        setState('gen'); paint();
        tokT0 = performance.now();
        const max = lighter ? Math.min(64, S.cfg.max) : S.cfg.max;
        const res = await ENG.gen({ messages: history(), max, temp: S.cfg.temp });
        if (!a.raw && res && res.text) a.raw = res.text;
        a.text = clean(a.raw).trim();
        a.tokens = tokN || Math.max(1, Math.round(a.text.length / 3.5));
        a.tps = a.tokens / Math.max(.001, (performance.now() - tokT0) / 1000);
        a.pending = false;
        if (!a.text) a.text = 'Модель не успела выдать текст. Попробуйте ещё раз или выберите модель полегче.';
        S.first = a.first; S.tps = a.tps; S.tokens += a.tokens;
        S.tries = 0;
      } catch (e) {
        a.pending = false;
        const msg = String(e && e.message || e);
        if (S.tries === 0 && /memory|allocation|abort|out of|aborted/i.test(msg)) {
          S.tries++;
          await ENG.dispose();
          S.device = ''; S.dtype = ''; S.built = '';
          S.cfg.eco = true; S.cfg.max = Math.min(64, S.cfg.max);
          const i = MODELS.findIndex(m => m.id === S.cfg.model);
          if (i > 0) S.cfg.model = MODELS[0].id;
          a.err = 'Не хватило памяти. Включён лёгкий режим и модель поменьше — нажмите «повторить легче».';
        } else {
          a.err = msg + (location.protocol === 'file:' ? ' Страница открыта из file:// — запустите систему по http(s).' : '');
        }
        setState(S.device ? 'ready' : 'err');
      } finally {
        acc = null; S.busy = false;
        clearTimeout(S.tailT); S.tailT = 0;
        if (S.state !== 'err') setState(S.device ? 'ready' : 'idle');
        paint(); save(); touchIdle();
      }
    }
    function submit() {
      const text = input.value.trim();
      if (!text || S.busy) return;
      input.value = ''; input.style.height = 'auto';
      S.msgs.push({ role: 'user', text: text.slice(0, 1200) });
      save(); generate(false);
    }
    function regen(lighter) {
      if (S.busy) return;
      while (S.msgs.length && S.msgs[S.msgs.length - 1].role === 'assistant') S.msgs.pop();
      if (!S.msgs.length) return;
      save(); generate(!!lighter);
    }

    /* ---------- шторки ---------- */
    function modelSheet() {
      const el = document.createElement('div');
      el.className = 'ai-sheet';
      el.innerHTML = `<div class="sec">Модель</div>
        <div class="ai-pick">${MODELS.map(m => `<button class="ai-opt${m.id === S.cfg.model ? ' on' : ''}" data-m="${esc(m.id)}">
          <span class="ai-om"><b>${esc(m.name)}</b><span>${esc(m.hint)}</span></span>
          <span class="ai-os">${fmtSize(m.size)}<br>≈${fmtSize(m.ram)} ОЗУ</span></button>`).join('')}</div>
        <div class="sec">Устройство</div>
        <div class="chips">${[['auto', 'авто'], ['wasm', 'процессор'], ['webgpu', 'WebGPU']].map(([k, n]) => `<button class="chip${S.cfg.device === k ? ' on' : ''}" data-d="${k}">${n}</button>`).join('')}</div>
        <div class="ai-stats">
          <div class="ai-stat"><b>${S.device ? S.device.toUpperCase() : '—'}</b><span>ускоритель</span></div>
          <div class="ai-stat"><b>${S.first ? S.first.toFixed(1) : '—'}</b><span>первый токен, с</span></div>
          <div class="ai-stat"><b>${S.tps ? S.tps.toFixed(1) : '—'}</b><span>токенов в секунду</span></div>
        </div>
        <div class="note">Считает ${esc(S.thread || 'отдельный поток')} в один поток — интерфейс не блокируется. Эко-режим режет длину ответа и контекст, а после простоя модель выгружается из памяти.</div>`;
      const s = ui.sheet({ title: 'Модель ShnukAI', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
      el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
        if (S.busy) return;
        S.cfg.model = b.dataset.m; S.built = ''; S.warm = 0; save();
        el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b));
        setState('idle'); paint(); s.close();
        ensureModel().then(() => paint()).catch(showErr);
      }));
      el.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => {
        S.cfg.device = b.dataset.d; S.built = ''; save();
        el.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('on', x === b));
      }));
    }
    function cfgSheet() {
      const el = document.createElement('div');
      el.className = 'ai-sheet';
      el.innerHTML = `<div class="sec">Нагрузка</div>
        <div class="group">
          <div class="row"><span class="row-ic">${icon('storage')}</span><span class="row-main"><span class="row-label">Эко-режим</span><span class="row-sub">Короткие ответы, малый контекст, один поток. Рекомендуется на телефоне.</span></span><button class="sw" data-eco role="switch" aria-checked="${S.cfg.eco}"><i></i></button></div>
          <div class="row col"><span class="row-line"><span class="row-label">Длина ответа</span><span class="row-val" data-mv>${S.cfg.max} ток</span></span>${ui.slider('ai:max', 32, 384, 16, S.cfg.max)}<span class="row-sub">Чем короче ответ, тем меньше памяти и времени.</span></div>
          <div class="row col"><span class="row-line"><span class="row-label">Выгружать через простой</span><span class="row-val" data-iv>${S.cfg.idle ? S.cfg.idle + ' с' : 'не выгружать'}</span></span>${ui.slider('ai:idle', 0, 300, 30, S.cfg.idle)}</div>
          <div class="row col"><span class="row-line"><span class="row-label">Температура</span><span class="row-val" data-tv>${S.cfg.temp.toFixed(2)}</span></span>${ui.slider('ai:temp', 0, 120, 5, Math.round(S.cfg.temp * 100))}</div>
        </div>
        <div class="sec">Системная инструкция</div>
        <textarea class="ai-ta" data-sys maxlength="600">${esc(S.cfg.system)}</textarea>
        <div class="toolbar"><button class="btn sm ghost" data-def>${icon('reset')}стандартная</button><button class="btn sm" data-probe>${icon('play')}проверить модель</button></div>
        <div class="ai-probe" data-out hidden></div>
        <div class="sec">Данные</div>
        <div class="group">
          <button class="row" data-a="export"><span class="row-ic">${icon('download')}</span><span class="row-main"><span class="row-label">Сохранить переписку</span><span class="row-sub">файл .md в память устройства</span></span><span class="row-val">${icon('chevR')}</span></button>
          <button class="row" data-a="unload"><span class="row-ic">${icon('reset')}</span><span class="row-main"><span class="row-label">Выгрузить сейчас</span><span class="row-sub">освободит память, веса останутся в кэше</span></span><span class="row-val">${icon('chevR')}</span></button>
          <button class="row danger" data-a="clear"><span class="row-ic">${icon('trash')}</span><span class="row-main"><span class="row-label">Очистить чат</span><span class="row-sub">${S.msgs.length} ${plural(S.msgs.length, ['сообщение', 'сообщения', 'сообщений'])}</span></span><span class="row-val">${icon('chevR')}</span></button>
        </div>`;
      const s = ui.sheet({ title: 'Настройки ShnukAI', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
      el.querySelector('[data-eco]').addEventListener('click', e => {
        S.cfg.eco = !S.cfg.eco;
        e.currentTarget.setAttribute('aria-checked', String(S.cfg.eco));
        if (S.cfg.eco) S.cfg.max = Math.min(S.cfg.max, MOBILE ? 96 : 160);
        S.built = ''; save();
        el.querySelector('[data-mv]').textContent = S.cfg.max + ' ток';
        el.querySelector('[data-sld="ai:max"]')._sync(S.cfg.max);
      });
      ui.bindSlider(el.querySelector('[data-sld="ai:max"]'), v => { S.cfg.max = v; el.querySelector('[data-mv]').textContent = v + ' ток'; }, save);
      ui.bindSlider(el.querySelector('[data-sld="ai:idle"]'), v => { S.cfg.idle = v; el.querySelector('[data-iv]').textContent = v ? v + ' с' : 'не выгружать'; }, () => { save(); touchIdle(); });
      ui.bindSlider(el.querySelector('[data-sld="ai:temp"]'), v => { S.cfg.temp = v / 100; el.querySelector('[data-tv]').textContent = S.cfg.temp.toFixed(2); }, save);
      el.querySelector('[data-sys]').addEventListener('input', e => { S.cfg.system = e.target.value; save(); });
      el.querySelector('[data-def]').addEventListener('click', () => {
        S.cfg.system = DEF.system; S.cfg.temp = DEF.temp; save();
        el.querySelector('[data-sys]').value = DEF.system;
        el.querySelector('[data-tv]').textContent = DEF.temp.toFixed(2);
        el.querySelector('[data-sld="ai:temp"]')._sync(Math.round(DEF.temp * 100));
      });
      el.querySelector('[data-probe]').addEventListener('click', async () => {
        const out = el.querySelector('[data-out]');
        out.hidden = false; out.textContent = 'проверяем…';
        acc = null;
        try {
          await ensureModel();
          const t0 = performance.now();
          const r = await ENG.gen({ messages: [{ role: 'system', content: S.cfg.system }, { role: 'user', content: 'Ответь одним предложением по-русски: кто ты?' }], max: 40, temp: 0 });
          out.textContent = clean(r && r.text).trim() + `\n\n— ${((performance.now() - t0) / 1000).toFixed(1)} с · ${S.device} · ${S.thread}`;
        } catch (e) { out.textContent = 'Проверка не прошла: ' + String(e && e.message || e); }
      });
      el.querySelector('[data-a="export"]').addEventListener('click', () => {
        const md = `# ShnukAI\n\nМодель: ${S.cfg.model}\nУстройство: ${S.device || '—'}\nДата: ${new Date().toLocaleString('ru-RU')}\n\n` +
          S.msgs.map(m => `**${m.role === 'user' ? 'Вы' : 'ShnukAI'}:**\n\n${m.text || m.err || ''}\n`).join('\n---\n\n');
        ui.download('shnukai-chat.md', md, 'text/markdown;charset=utf-8'); s.close();
      });
      el.querySelector('[data-a="unload"]').addEventListener('click', async () => {
        halt(); await ENG.dispose();
        S.device = ''; S.dtype = ''; S.built = ''; S.warm = 0;
        setState('idle'); paint(); s.close();
      });
      el.querySelector('[data-a="clear"]').addEventListener('click', () => {
        s.close();
        if (!S.msgs.length) return;
        ui.confirm('Очистить чат', 'Переписка будет удалена с устройства. Модель и кэш останутся.', 'очистить', () => {
          halt(); S.msgs = []; save(); paint();
        }, '#e10600');
      });
    }

    /* ---------- жизненный цикл ---------- */
    ctx.cleanup(() => {
      halt();
      clearTimeout(S.saveT); clearTimeout(S.tailT); clearTimeout(S.idleT);
      clearInterval(S.waitT); cancelAnimationFrame(S.paintT);
      ENG.kill();
      const os = document.getElementById('os');
      if (os) os.dataset.ai = 'free';
    });

    (async () => {
      try {
        const rec = await db.get('settings', KEY);
        if (rec?.value) {
          S.cfg = { ...DEF, ...(rec.value.cfg || {}) };
          if (!MODELS.some(m => m.id === S.cfg.model)) S.cfg.model = DEF.model;
          if (!S.cfg.system || S.cfg.system.length < 20) S.cfg.system = DEF.system;
          S.cfg.max = Math.min(S.cfg.max, MOBILE ? 128 : 256);
          S.msgs = Array.isArray(rec.value.msgs) ? rec.value.msgs.filter(m => m && typeof m.text === 'string') : [];
        }
      } catch (e) {}
      S.tokens = S.msgs.reduce((a, m) => a + (m.tokens || 0), 0);
      const last = S.msgs.filter(m => m.role === 'assistant' && m.tps).pop();
      S.tps = last?.tps || 0; S.first = last?.first || 0;
      setState('idle'); paint();
    })();

    return { mode: 'close', back() { if (S.busy) { halt(); return true; } return false; } };
  },
  onBack(i) { return i.back(); }
});