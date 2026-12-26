(() => {
  if (window.__shnukAI) return;
  window.__shnukAI = true;

  const CSS = `
.ai{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--bg)}
.ai-top{flex:none;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) max(14px,calc((100% - 860px)/2)) 8px}
.ai-brand{display:flex;align-items:center;gap:9px;min-width:0;flex:1}
.ai-mark{width:30px;height:30px;flex:none;display:grid;place-items:center;background:var(--ink);color:var(--paper)}
.ai-mark .ic{width:17px;height:17px}
.ai-brand b{font-size:15.5px;font-weight:700;letter-spacing:-.01em;line-height:1.1;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ai-brand span{display:block;font-family:"Tektur SemiCondensed";font-size:9.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ai-top .ib{width:36px;height:36px}
.ai-tune{flex:none;display:flex;align-items:center;gap:8px;padding:0 max(14px,calc((100% - 860px)/2)) 9px;overflow-x:auto;scrollbar-width:none}
.ai-tune::-webkit-scrollbar{display:none;height:0}
.ai-tune .sel{height:34px;font-size:12px;width:auto;min-width:132px;flex:none;background:var(--card)}
.ai-knob{flex:none;display:flex;align-items:center;gap:8px;background:var(--card);height:34px;padding:0 11px;min-width:168px}
.ai-knob label{font-family:"Tektur SemiCondensed";font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3);flex:none}
.ai-knob b{font-family:"Tektur SemiCondensed";font-size:11px;color:var(--ink2);min-width:30px;text-align:right;font-variant-numeric:tabular-nums}
.ai-knob .sld{height:20px;min-width:64px}
.ai-knob .sld .track,.ai-knob .sld .fill{top:8px}
.ai-knob .sld .knob{top:2px}
.ai-toggle{flex:none;display:flex;align-items:center;gap:8px;background:var(--card);height:34px;padding:0 11px;font-family:"Tektur SemiCondensed";font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)}
.ai-toggle .sw{width:38px;height:20px}
.ai-toggle .sw i{width:14px;height:14px;top:3px;left:3px}
.ai-toggle .sw[aria-checked="true"] i{transform:translateX(18px)}
.ai-scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:6px max(14px,calc((100% - 860px)/2)) calc(var(--sysz) + var(--syspad)*2 + var(--safe-b) + 16px);display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:var(--ink3) var(--sunk)}
.ai-scroll::-webkit-scrollbar{width:7px}
.ai-scroll::-webkit-scrollbar-track{background:var(--sunk)}
.ai-scroll::-webkit-scrollbar-thumb{background:var(--ink3)}
.ai-scroll::-webkit-scrollbar-thumb:hover{background:var(--ink)}
.ai-msg{max-width:min(680px,94%);padding:11px 13px;display:flex;flex-direction:column;gap:7px;animation:riseIn .4s var(--ease) backwards}
.ai-msg.bot{align-self:flex-start;background:var(--card);color:var(--ink)}
.ai-msg.me{align-self:flex-end;background:var(--ink);color:var(--paper)}
.ai-msg.err{align-self:flex-start;background:var(--sunk);color:var(--ink)}
.ai-meta{display:flex;align-items:center;gap:8px;font-family:"Tektur SemiCondensed";font-size:9.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink3)}
.ai-msg.me .ai-meta{color:rgba(255,255,255,.55)}
.ai-meta i{width:6px;height:6px;background:currentColor;flex:none;display:block}
.ai-text{font-size:14.5px;line-height:1.62;word-break:break-word}
.ai-text p{margin:0 0 8px}
.ai-text p:last-child{margin:0}
.ai-text h2,.ai-text h3,.ai-text h4{font-weight:700;line-height:1.2;margin:10px 0 6px}
.ai-text h2{font-size:18px}.ai-text h3{font-size:16px}.ai-text h4{font-size:14.5px}
.ai-text ul{margin:6px 0 8px;padding-left:18px;display:flex;flex-direction:column;gap:4px}
.ai-text li{list-style:square}
.ai-text code{font-family:"Consolas",monospace;font-size:12.5px;background:color-mix(in srgb,var(--ink) 9%,transparent);padding:1px 5px}
.ai-msg.me .ai-text code{background:rgba(255,255,255,.16)}
.ai-text a{color:inherit;text-decoration:underline}
.ai-code{position:relative;background:var(--field);color:var(--ink);padding:26px 11px 11px;margin:8px 0;overflow:auto;font-family:"Consolas",monospace;font-size:12px;line-height:1.55;white-space:pre}
.ai-code code{background:none;padding:0;font-size:12px}
.ai-code-l{position:absolute;left:11px;top:7px;font-family:"Tektur SemiCondensed";font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink3)}
.ai-copy-code{position:absolute;right:6px;top:4px;height:22px;padding:0 9px;background:var(--sunk);color:var(--ink);font-family:"Tektur SemiCondensed";font-size:10px;letter-spacing:.1em;text-transform:uppercase;transition:background .22s var(--ease),color .22s,border-radius .26s var(--ease)}
.ai-copy-code:active{background:var(--accent);color:#fff;border-radius:999px}
.ai-caret{display:inline-block;width:7px;height:14px;background:currentColor;vertical-align:-2px;margin-left:2px;animation:blink 1s steps(1,end) infinite}
.ai-acts{display:flex;gap:5px;flex-wrap:wrap}
.ai-act{height:26px;padding:0 9px;background:var(--sunk);color:var(--ink2);font-family:"Tektur SemiCondensed";font-size:10px;letter-spacing:.12em;text-transform:uppercase;display:inline-flex;align-items:center;gap:5px;transition:background .22s var(--ease),color .22s,border-radius .26s var(--ease),transform .22s var(--ease)}
.ai-act .ic{width:12px;height:12px}
.ai-act:hover{background:var(--field);color:var(--ink)}
.ai-act:active{background:var(--accent);color:#fff;border-radius:999px;transform:scale(.95)}
.ai-msg.me .ai-act{background:rgba(255,255,255,.16);color:rgba(255,255,255,.8)}
.ai-msg.me .ai-act:hover{background:rgba(255,255,255,.26);color:#fff}
.ai-stat{font-family:"Tektur SemiCondensed";font-size:10px;color:var(--ink3);letter-spacing:.08em}
.ai-prog{position:sticky;top:0;z-index:3;background:var(--card);padding:12px 13px;display:flex;flex-direction:column;gap:8px;animation:riseIn .35s var(--ease) backwards}
.ai-prog-l{display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:"Tektur SemiCondensed";font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)}
.ai-prog-bar{height:5px;background:var(--sunk);overflow:hidden}
.ai-prog-bar i{display:block;height:100%;width:0;background:var(--ink);transition:width .3s var(--ease)}
.ai-prog-t{font-size:11.5px;color:var(--ink2);line-height:1.45;word-break:break-word;max-height:44px;overflow:hidden}
.ai-empty{margin:auto;max-width:520px;width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:14px;padding:18px 0;animation:riseIn .5s var(--ease) backwards}
.ai-empty svg{width:100%;max-width:230px;height:auto;display:block}
.ai-empty h2{font-size:clamp(26px,6vw,40px);font-weight:400;letter-spacing:-.03em;line-height:1.02}
.ai-empty p{font-size:13.5px;line-height:1.6;color:var(--ink2)}
.ai-caps{display:flex;flex-direction:column;gap:6px;width:100%}
.ai-cap{display:flex;align-items:center;gap:10px;background:var(--card);padding:10px 12px;text-align:left;width:100%}
.ai-cap i{width:7px;height:7px;background:var(--ink);flex:none;display:block}
.ai-cap.off i{background:var(--ink3)}
.ai-cap b{font-size:13px;font-weight:700}
.ai-cap span{font-family:"Tektur SemiCondensed";font-size:11px;color:var(--ink3);margin-left:auto;text-align:right}
.ai-sugg{display:flex;flex-wrap:wrap;gap:6px}
.ai-find{position:absolute;left:0;right:0;bottom:0;z-index:20;display:flex;align-items:flex-end;gap:8px;padding:var(--syspad) max(calc(var(--syspad) + var(--sysz) + 12px),calc((100% - 860px)/2)) calc(var(--syspad) + var(--safe-b))}
.ai-input{flex:1;min-width:0;min-height:var(--sysz);max-height:132px;padding:15px 13px;background:color-mix(in srgb,var(--glass) 86%,transparent);backdrop-filter:blur(14px) saturate(1.25);-webkit-backdrop-filter:blur(14px) saturate(1.25);font-size:14.5px;line-height:1.35;resize:none;overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--ink3) transparent}
.ai-input:focus{background:color-mix(in srgb,var(--glass-hi) 90%,transparent)}
.ai-input::-webkit-scrollbar{width:6px}
.ai-input::-webkit-scrollbar-thumb{background:var(--ink3)}
.ai-send{width:var(--sysz);height:var(--sysz);flex:none;display:grid;place-items:center;background:var(--accent);color:#fff;transition:transform .24s var(--ease),border-radius .26s var(--ease),filter .24s,background .24s}
.ai-send .ic{width:20px;height:20px}
.ai-send:active{transform:scale(.92);border-radius:50%}
.ai-send[disabled]{opacity:.4;pointer-events:none}
.ai-send.stop{background:var(--ink)}
.ai-mic{width:var(--sysz);height:var(--sysz);flex:none;display:grid;place-items:center;background:color-mix(in srgb,var(--glass) 86%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:var(--ink);transition:transform .24s var(--ease),border-radius .26s var(--ease),background .24s,color .24s}
.ai-mic .ic{width:19px;height:19px}
.ai-mic.on{background:var(--accent);color:#fff}
.ai-mic:active{transform:scale(.92);border-radius:50%}
.ai-chats{display:flex;flex-direction:column;gap:6px}
.ai-chat{display:flex;align-items:center;gap:10px;background:var(--card);padding:10px 12px;text-align:left;width:100%;transition:background .2s var(--ease)}
.ai-chat.on{background:var(--ink);color:var(--paper)}
.ai-chat-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;text-align:left}
.ai-chat-main b{font-size:13.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ai-chat-main span{font-family:"Tektur SemiCondensed";font-size:10.5px;color:var(--ink3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ai-chat.on .ai-chat-main span{color:rgba(255,255,255,.6)}
.ai-lit{display:flex;flex-direction:column;gap:9px;background:var(--card);padding:12px}
.ai-lit-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.ai-lit-row .input{flex:1;min-width:150px;height:38px}
.ai-lit-row .sel{width:auto;height:38px}
.ai-sig{font-family:"Consolas",monospace;font-size:11px;line-height:1.5;background:var(--field);padding:9px;max-height:150px;overflow:auto;white-space:pre-wrap;word-break:break-all}
.ai-badge{display:inline-flex;align-items:center;gap:6px;font-family:"Tektur SemiCondensed";font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3);background:var(--card);height:26px;padding:0 9px;flex:none;transition:background .22s var(--ease),color .22s,border-radius .26s var(--ease)}
.ai-badge i{width:6px;height:6px;background:var(--ink3);display:block}
.ai-badge.ok i{background:var(--ink)}
.ai-badge:active{background:var(--accent);color:#fff;border-radius:999px}
.ai-hint{font-family:"Tektur SemiCondensed";font-size:10.5px;color:var(--ink3);line-height:1.5}
@media (max-width:520px){
  .ai-brand span{display:none}
  .ai-msg{max-width:100%}
  .ai-knob{min-width:150px}
}
@media (max-height:560px){
  .ai-tune{padding-bottom:6px}
  .ai-empty svg{max-width:150px}
}`;
  const style = document.createElement('style');
  style.id = 'ai-style';
  style.textContent = CSS;
  document.head.appendChild(style);

  const MODELS = [
    { id: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC', name: 'Qwen2.5 0.5B', size: '≈0.4 ГБ' },
    { id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC', name: 'Llama 3.2 1B', size: '≈0.8 ГБ' },
    { id: 'gemma-2-2b-it-q4f16_1-MLC', name: 'Gemma 2 2B', size: '≈1.4 ГБ' },
    { id: 'Llama-3.2-3B-Instruct-q4f16_1-MLC', name: 'Llama 3.2 3B', size: '≈2.2 ГБ' },
    { id: 'Phi-3.5-mini-instruct-q4f16_1-MLC', name: 'Phi 3.5 mini', size: '≈2.4 ГБ' }
  ];
  const CDN = {
    webllm: [
      'https://esm.run/@mlc-ai/web-llm',
      'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm/+esm',
      'https://esm.sh/@mlc-ai/web-llm'
    ],
    litert: [
      'https://esm.run/@litertjs/core',
      'https://cdn.jsdelivr.net/npm/@litertjs/core/+esm',
      'https://esm.sh/@litertjs/core'
    ],
    wasm: [
      'https://cdn.jsdelivr.net/npm/@litertjs/core/wasm/',
      'https://unpkg.com/@litertjs/core/wasm/'
    ]
  };
  const NET = { log: [], source: '' };
  const hostOf = u => { try { return new URL(u).host; } catch (e) { return u; } };
  const shortErr = e => String(e?.message || e).replace(/\s+/g, ' ').slice(0, 130);
  const isFile = location.protocol === 'file:';
  function netHint() {
    if (isFile) return 'Система открыта из file:// — браузер режет сетевые модули и запросы весов. Запустите рядом с index.html «python3 serve.py» и откройте http://localhost:8000/.';
    if (!navigator.onLine) return 'Устройство офлайн. Скачать модель нельзя; локальный движок Shnuk Nano работает всегда.';
    return 'Проверьте доступ к cdn.jsdelivr.net и esm.run: блокировщики рекламы, прокси или фильтры сети часто режут CDN.';
  }
  const withTimeout = (p, ms) => new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error(`таймаут ${Math.round(ms / 1000)} с`)), ms);
    p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); });
  });
  async function importAny(list, label) {
    const errs = [];
    for (const u of list) {
      try {
        const m = await withTimeout(import(u), 60000);
        NET.source = `${label} · ${hostOf(u)}`;
        NET.log.push({ what: label, url: u, ok: true });
        return m;
      } catch (e) {
        NET.log.push({ what: label, url: u, ok: false, err: shortErr(e) });
        errs.push(`${hostOf(u)} — ${shortErr(e)}`);
      }
    }
    throw new Error(`Не удалось загрузить ${label}.\n${errs.join('\n')}\n\n${netHint()}`);
  }
  async function probe(url) {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 12000);
    try {
      const r = await fetch(url, { signal: ac.signal, cache: 'no-store', mode: 'cors' });
      return `${r.ok ? 'OK' : 'HTTP ' + r.status} · ${hostOf(url)}`;
    } catch (e) { return `СРЫВ · ${hostOf(url)} — ${shortErr(e)}`; }
    finally { clearTimeout(t); }
  }

  const SUGGEST = [
    'Объясни, как работает WebLLM в браузере',
    'Посчитай (1280 * 3 + 45) / 7',
    'Переведи 12 км в мили',
    'Составь план изучения JavaScript на неделю',
    'Что умеет ShnukOS?',
    'Напиши функцию debounce на JS'
  ];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function md(src) {
    const blocks = [];
    let t = String(src ?? '').replace(/```([^\n`]*)\n?([\s\S]*?)```/g, (m, lang, code) => {
      blocks.push({ lang: (lang || '').trim(), code });
      return `\u0000B${blocks.length - 1}\u0000`;
    });
    t = esc(t)
      .replace(/`([^`\n]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<i>$2</i>')
      .replace(/^#### (.*)$/gm, '<h4>$1</h4>')
      .replace(/^### (.*)$/gm, '<h4>$1</h4>')
      .replace(/^## (.*)$/gm, '<h3>$1</h3>')
      .replace(/^# (.*)$/gm, '<h2>$1</h2>')
      .replace(/^\s*[-*•] (.*)$/gm, '<li>$1</li>')
      .replace(/(?:<li>[\s\S]*?<\/li>\s*)+/g, m => '<ul>' + m.replace(/\s*(<li>)/g, '$1') + '</ul>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .split(/\n{2,}/).map(p => /^\s*<(h\d|ul|pre)/.test(p) ? p : '<p>' + p.replace(/\n/g, '<br>') + '</p>').join('');
    return t.replace(/(?:<p>)?\u0000B(\d+)\u0000(?:<\/p>)?/g, (m, i) => {
      const b = blocks[+i];
      return `<pre class="ai-code"><span class="ai-code-l">${esc(b.lang || 'код')}</span><button class="ai-copy-code" data-code="${encodeURIComponent(b.code)}">копировать</button><code>${esc(b.code.replace(/\s+$/, ''))}</code></pre>`;
    });
  }

  /* ================= Shnuk Nano ================= */
  const CALC_FN = { sqrt: Math.sqrt, abs: Math.abs, sin: Math.sin, cos: Math.cos, tan: Math.tan, log: Math.log10, ln: Math.log, exp: Math.exp, round: Math.round, floor: Math.floor, ceil: Math.ceil };
  function calc(src) {
    const s = String(src).replace(/,/g, '.').replace(/[×хx]/gi, '*').replace(/÷/g, '/').replace(/\s+/g, '');
    if (!s || s.length > 120 || !/^[-+*/^%().0-9a-z]+$/i.test(s)) throw new Error('не выражение');
    let i = 0;
    const peek = () => s[i];
    function number() { const st = i; while (i < s.length && /[0-9.]/.test(s[i])) i++; if (st === i) throw new Error('число'); return parseFloat(s.slice(st, i)); }
    function name() { const st = i; while (i < s.length && /[a-z]/i.test(s[i])) i++; return s.slice(st, i).toLowerCase(); }
    function factor() {
      if (peek() === '-') { i++; return -factor(); }
      if (peek() === '+') { i++; return factor(); }
      if (peek() === '(') { i++; const v = sum(); if (peek() !== ')') throw new Error('скобка'); i++; return v; }
      if (/[0-9.]/.test(peek() || '')) return number();
      const n = name();
      if (n === 'pi') return Math.PI;
      if (n === 'e') return Math.E;
      if (CALC_FN[n]) { if (peek() !== '(') throw new Error('скобка'); i++; const v = sum(); if (peek() !== ')') throw new Error('скобка'); i++; return CALC_FN[n](v); }
      throw new Error('символ');
    }
    function power() { let v = factor(); while (peek() === '^') { i++; v = Math.pow(v, factor()); } return v; }
    function term() { let v = power(); while (peek() === '*' || peek() === '/' || peek() === '%') { const o = s[i++]; const r = power(); v = o === '*' ? v * r : o === '/' ? v / r : v % r; } return v; }
    function sum() { let v = term(); while (peek() === '+' || peek() === '-') { const o = s[i++]; const r = term(); v = o === '+' ? v + r : v - r; } return v; }
    const v = sum();
    if (i !== s.length) throw new Error('хвост');
    if (!isFinite(v)) throw new Error('бесконечность');
    return v;
  }
  const UNITS = {
    length: { 'м': 1, 'метр': 1, 'метров': 1, 'км': 1000, 'километр': 1000, 'см': .01, 'мм': .001, 'миля': 1609.344, 'мили': 1609.344, 'миль': 1609.344, 'ft': .3048, 'фут': .3048, 'фута': .3048, 'in': .0254, 'дюйм': .0254, 'дюйма': .0254, 'ярд': .9144 },
    mass: { 'кг': 1, 'килограмм': 1, 'г': .001, 'грамм': .001, 'мг': 1e-6, 'т': 1000, 'тонна': 1000, 'lb': .45359237, 'фунт': .45359237, 'фунта': .45359237, 'унция': .028349523 },
    time: { 'с': 1, 'сек': 1, 'секунда': 1, 'мин': 60, 'минута': 60, 'ч': 3600, 'час': 3600, 'часа': 3600, 'сут': 86400, 'день': 86400, 'дня': 86400, 'неделя': 604800 },
    data: { 'б': 1, 'байт': 1, 'кб': 1024, 'мб': 1048576, 'гб': 1073741824, 'тб': 1099511627776 }
  };
  function convert(q) {
    const m = q.toLowerCase().match(/(-?\d+[.,]?\d*)\s*([a-zа-яё]+)\s*(?:в|to|->)\s*([a-zа-яё]+)/i);
    if (!m) return null;
    const v = parseFloat(m[1].replace(',', '.')), a = m[2], b = m[3];
    if (/^(c|с|f|ф|k|к)$/.test(a) && /^(c|с|f|ф|k|к)$/.test(b)) {
      const toC = /f|ф/.test(a) ? (v - 32) * 5 / 9 : /k|к/.test(a) ? v - 273.15 : v;
      const out = /f|ф/.test(b) ? toC * 9 / 5 + 32 : /k|к/.test(b) ? toC + 273.15 : toC;
      return `${v}°${a.toUpperCase()} = **${out.toFixed(2)}°${b.toUpperCase()}**`;
    }
    for (const k of Object.keys(UNITS)) {
      const t = UNITS[k];
      if (t[a] && t[b]) return `${v} ${a} = **${(v * t[a] / t[b]).toLocaleString('ru-RU', { maximumFractionDigits: 6 })} ${b}**`;
    }
    return null;
  }
  const KNOW = [
    [/webllm|web-llm|mlc/i, '**WebLLM** запускает большую языковую модель прямо во вкладке: веса и вычисления живут на вашем GPU через WebGPU, запросы никуда не отправляются.\n\n- Модель компилируется в WASM и шейдеры WGSL, веса кешируются браузером, поэтому второй запуск почти мгновенный.\n- Первая загрузка качает от 0.4 до 2.5 ГБ — это единственный долгий шаг.\n- Интерфейс совместим с OpenAI: `engine.chat.completions.create({ messages, stream: true })`.\n- Нужен WebGPU и адрес http/https: из file:// загрузка весов срывается.'],
    [/litert|tflite|tensorflow lite/i, '**LiteRT.js** — рантайм Google для моделей `.tflite` в браузере (бывший TensorFlow Lite).\n\n- Работает на WASM с XNNPACK или на WebGPU-ускорителе.\n- В ShnukAI он отвечает за быстрый вспомогательный анализ: классификация, эмбеддинги, детекторы.\n- Загрузите свою модель ссылкой или файлом — приложение прочитает сигнатуру входов, соберёт тензор и выполнит инференс прямо здесь.'],
    [/webgpu/i, '**WebGPU** — современный графический и вычислительный API браузера: доступ к GPU через WGSL и compute-пайплайны.\n\nИменно он делает возможным локальный инференс: матричные умножения идут на видеокарте. Статус виден в верхней панели ShnukAI, подробности — по нажатию на этот значок.'],
    [/shnukos|шнукос/i, '**ShnukOS** — карточная оболочка: главный экран листается вертикально, каждая карточка открывает программу.\n\n- **Файлы** — хранилище `ShnukOS/system` и `downloads`, свайп вбок удаляет, поиск идёт по подпапкам.\n- **Галерея** — снимки и видео со своим плеером.\n- **Звукозапись** — микрофон, живая волна и расшифровка речи.\n- **Shnuk World** — каталог программ из репозитория.\n- **ShnukAI** — этот чат.\n\nВсе данные лежат в IndexedDB на устройстве.'],
    [/indexeddb|хранилищ|где лежат данные/i, 'Данные ShnukOS живут в **IndexedDB** (база `shnuk2`): магазины `files`, `apps`, `settings`, `notifications`. Ничего не уходит на сервер. Резервную копию можно собрать в «Файлы → полный бэкап».'],
    [/failed to fetch|networkerror|не грузится|ошибк[аи] сети|cors/i, '**«Failed to fetch» означает, что браузер не смог получить файл по сети.** Частые причины здесь:\n\n1. Система открыта из `file://` — модули и веса моделей блокируются. Запустите `python3 serve.py` рядом с `index.html` и откройте `http://localhost:8000/`.\n2. Нет сети или CDN закрыт прокси/блокировщиком.\n3. Слишком тяжёлая модель не влезла в память — возьмите Qwen2.5 0.5B.\n\nНажмите значок статуса сверху — там диагностика и проверка доступности CDN.'],
    [/debounce/i, '```js\nfunction debounce(fn, wait = 300) {\n  let t;\n  return (...args) => {\n    clearTimeout(t);\n    t = setTimeout(() => fn(...args), wait);\n  };\n}\n```\n\nОткладывает вызов до паузы в `wait` мс: каждый новый вызов сбрасывает таймер.'],
    [/throttle/i, '```js\nfunction throttle(fn, gap = 200) {\n  let last = 0, timer;\n  return (...args) => {\n    const now = Date.now();\n    const left = gap - (now - last);\n    clearTimeout(timer);\n    if (left <= 0) { last = now; fn(...args); }\n    else timer = setTimeout(() => { last = Date.now(); fn(...args); }, left);\n  };\n}\n```\n\nВызывает функцию не чаще раза в `gap` мс и не теряет последний вызов.']
  ];
  function summarize(text) {
    const parts = text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).filter(s => s.length > 24);
    if (parts.length < 3) return null;
    const freq = new Map();
    (text.toLowerCase().match(/[a-zа-яё]{4,}/g) || []).forEach(w => freq.set(w, (freq.get(w) || 0) + 1));
    const score = s => (s.toLowerCase().match(/[a-zа-яё]{4,}/g) || []).reduce((a, w) => a + (freq.get(w) || 0), 0) / Math.sqrt(s.length);
    return parts.map((s, i) => ({ s, i, v: score(s) })).sort((a, b) => b.v - a.v).slice(0, 3).sort((a, b) => a.i - b.i).map(x => '— ' + x.s.trim()).join('\n');
  }
  function nanoAnswer(q, history) {
    const s = q.trim(), low = s.toLowerCase();
    if (!s) return 'Напишите вопрос — я отвечу.';
    if (/^(привет|здравств|хай|hello|hi|добрый)/i.test(low)) return 'Привет! Я ShnukAI. Работаю прямо в браузере: локальный движок отвечает мгновенно, модель WebLLM даёт развёрнутые ответы. Чем помочь?';
    if (/^(спасибо|благодар)/i.test(low)) return 'Пожалуйста. Могу посчитать, перевести величины, разобрать код или объяснить устройство системы.';
    if (/который час|сколько времени|какая дата|какое сегодня/i.test(low)) {
      const d = new Date();
      return `Сейчас **${d.toLocaleTimeString('ru-RU')}**, ${d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}.`;
    }
    const conv = convert(low);
    if (conv) return conv + '\n\n_Посчитано локально, без модели._';
    const expr = low.match(/(?:посчитай|вычисли|сколько будет|calculate|=)\s*(.+)$/i) || (/^[\d\s+\-*/^%().,a-z]+$/i.test(low) && /[+\-*/^]/.test(low) ? [null, low] : null);
    if (expr) {
      try {
        const v = calc(expr[1]);
        return `\`${expr[1].trim()}\` = **${Number(v.toFixed(10)).toLocaleString('ru-RU', { maximumFractionDigits: 10 })}**\n\n_Точный расчёт локальным движком._`;
      } catch (e) {}
    }
    if (/сколько слов|символов|знаков/i.test(low)) {
      const t = s.replace(/^.*?(?:сколько|посчитай)[^:]*:/i, '').trim() || history.filter(m => m.role === 'user').slice(-2, -1).map(m => m.text).join(' ');
      return `В тексте **${(t.match(/[\p{L}\p{N}']+/gu) || []).length}** слов и **${t.length}** символов.`;
    }
    if (/^(сократи|резюме|кратко перескажи|summarize)/i.test(low)) {
      const r = summarize(s.replace(/^[^:]*:?/, '').trim());
      return r ? '**Коротко:**\n' + r : 'Пришлите текст после двоеточия: «сократи: <ваш текст>». Нужно минимум три предложения.';
    }
    if (/^(переверни|reverse)/i.test(low)) return '```\n' + s.replace(/^[^:]*:?/, '').trim().split('').reverse().join('') + '\n```';
    if (/^(верхний регистр|uppercase)/i.test(low)) return s.replace(/^[^:]*:?/, '').trim().toUpperCase();
    if (/^(нижний регистр|lowercase)/i.test(low)) return s.replace(/^[^:]*:?/, '').trim().toLowerCase();
    for (const [re, ans] of KNOW) if (re.test(low)) return ans;
    if (/план|изуч|roadmap|шаги/i.test(low)) {
      const topic = s.replace(/.*(план|изуч\w*)\s*/i, '').replace(/[?.!]/g, '').trim() || 'тема';
      return `**План на 7 дней: ${topic}**\n\n1. Обзор и термины: карта темы, 10 понятий.\n2. Минимальный рабочий пример своими руками.\n3. Разбор ошибок: сломайте пример и почините.\n4. Чтение чужого материала, конспект в 5 тезисов.\n5. Задача с ограничением в 60 минут.\n6. Свой мини-проект, доведённый до запуска.\n7. Пересказ вслух и список непонятного.\n\n_Шаблон локального движка. С моделью WebLLM план станет предметным._`;
    }
    if (/код|функци|javascript|js|python|ошибк|баг/i.test(low)) {
      return 'Локальный движок не пишет произвольный код — для этого нужна модель.\n\nНажмите значок загрузки сверху и возьмите **Qwen2.5 0.5B** (≈0.4 ГБ). Если загрузка срывается с «failed to fetch» — откройте систему через `serve.py` по адресу `http://localhost:8000/`, а не из файла.\n\nПока точно умею: считать, переводить величины, работать со временем, сжимать текст и объяснять устройство ShnukOS, WebLLM, LiteRT и WebGPU.';
    }
    return 'Я локальный движок: считаю, конвертирую, сжимаю текст и знаю устройство системы, но свободную беседу ведёт модель.\n\n**Что сделать:** нажмите значок загрузки сверху и выберите Qwen2.5 0.5B. Если появится «failed to fetch» — запустите `serve.py` и откройте `http://localhost:8000/`.\n\n**Что умею прямо сейчас:**\n- `(1280 * 3 + 45) / 7`\n- «переведи 12 км в мили»\n- «сократи: <текст>»\n- «что такое WebLLM»';
  }

  /* ================= WebLLM ================= */
  const LLM = { mod: null, engine: null, model: null };
  async function gpuInfo() {
    if (!navigator.gpu) return { ok: false, why: 'WebGPU не поддерживается этим браузером' };
    try {
      const a = await navigator.gpu.requestAdapter();
      if (!a) return { ok: false, why: 'адаптер GPU не выдан (отключено аппаратное ускорение или чёрный список драйверов)' };
      const info = a.info || (a.requestAdapterInfo ? await a.requestAdapterInfo().catch(() => null) : null);
      return { ok: true, why: [info?.vendor, info?.architecture].filter(Boolean).join(' · ') || 'адаптер готов' };
    } catch (e) { return { ok: false, why: shortErr(e) }; }
  }
  async function llmLoad(model, onProgress) {
    const g = await gpuInfo();
    if (!g.ok) throw new Error('Локальная модель недоступна: ' + g.why + '.\n\nОткройте систему в Chrome/Edge с WebGPU по адресу http://localhost или https. Локальный движок Shnuk Nano работает и без этого.');
    if (!LLM.mod) LLM.mod = await importAny(CDN.webllm, 'WebLLM');
    if (LLM.engine && LLM.model === model) return LLM.engine;
    if (LLM.engine) { try { await LLM.engine.unload(); } catch (e) {} LLM.engine = null; }
    const init = { initProgressCallback: p => onProgress(p) };
    try {
      LLM.engine = LLM.mod.CreateMLCEngine
        ? await LLM.mod.CreateMLCEngine(model, init)
        : await (async () => { const e = new LLM.mod.MLCEngine(); await e.reload(model, init); return e; })();
    } catch (e) {
      throw new Error(String(e?.message || e) + '\n\n' + netHint());
    }
    LLM.model = model;
    return LLM.engine;
  }
  async function llmStream(messages, opts, onDelta, stopFlag) {
    const engine = LLM.engine;
    const chunks = await engine.chat.completions.create({
      messages, stream: true, temperature: opts.temp, max_tokens: opts.maxTokens,
      stream_options: { include_usage: true }
    });
    let usage = null;
    for await (const ch of chunks) {
      if (stopFlag()) { try { await engine.interruptGenerate(); } catch (e) {} break; }
      const d = ch.choices?.[0]?.delta?.content;
      if (d) onDelta(typeof d === 'string' ? d : Array.isArray(d) ? d.map(x => x.text || '').join('') : '');
      if (ch.usage) usage = ch.usage;
    }
    return usage;
  }

  /* ================= LiteRT.js ================= */
  const LIT = { mod: null, ready: false, wasm: '', model: null, name: '', sig: null, last: null };
  async function litRuntime() {
    if (!LIT.mod) LIT.mod = await importAny(CDN.litert, 'LiteRT.js');
    if (!LIT.ready) {
      const errs = [];
      for (const w of CDN.wasm) {
        try { await withTimeout(LIT.mod.loadLiteRt(w), 45000); LIT.ready = true; LIT.wasm = w; break; }
        catch (e) { errs.push(`${hostOf(w)} — ${shortErr(e)}`); }
      }
      if (!LIT.ready) throw new Error('Рантайм LiteRT (WASM) не запустился.\n' + errs.join('\n') + '\n\n' + netHint());
    }
    return LIT.mod;
  }
  function details(m) {
    try {
      const get = k => (typeof m[k] === 'function' ? m[k]() : m[k]) || null;
      return { ins: get('getInputDetails') || get('inputDetails') || get('inputs'), outs: get('getOutputDetails') || get('outputDetails') || get('outputs') };
    } catch (e) { return { ins: null, outs: null }; }
  }
  function shapeOf(d) {
    const first = Array.isArray(d) ? d[0] : d;
    const sh = first?.shape || first?.dims || first?.dimensions;
    return sh ? Array.from(sh).map(n => (n > 0 ? n : 1)) : null;
  }
  async function litLoad(src, accelerator, label) {
    const mod = await litRuntime();
    if (LIT.model) { try { LIT.model.delete?.(); } catch (e) {} LIT.model = null; }
    LIT.model = await mod.loadAndCompile(src, { accelerator });
    LIT.name = label;
    LIT.sig = details(LIT.model);
    return LIT.sig;
  }
  function features(text, size) {
    const v = new Float32Array(size);
    const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    for (let i = 0; i < size; i++) {
      const w = words[i % Math.max(1, words.length)] || '';
      let h = 2166136261;
      for (let k = 0; k < w.length; k++) { h ^= w.charCodeAt(k); h = Math.imul(h, 16777619); }
      v[i] = ((h >>> 0) % 1000) / 1000 * (words.length ? 1 : 0);
    }
    return v;
  }
  async function litRun(text) {
    if (!LIT.model) throw new Error('модель LiteRT не загружена');
    const mod = LIT.mod;
    const shape = shapeOf(LIT.sig?.ins) || [1, 64];
    const size = shape.reduce((a, b) => a * b, 1);
    const input = new mod.Tensor(features(text, size), shape);
    let out;
    try { out = LIT.model.run(input) ?? LIT.model.run([input]); } catch (e) { out = LIT.model.run([input]); }
    const list = Array.isArray(out) ? out : [out];
    const t = list[0];
    let data = null;
    try { data = typeof t.data === 'function' ? await t.data() : (t.data || (typeof t.toTypedArray === 'function' ? await t.toTypedArray() : null)); } catch (e) {}
    const arr = data ? Array.from(data).slice(0, 12) : [];
    list.forEach(x => { try { x.delete?.(); } catch (e) {} });
    try { input.delete?.(); } catch (e) {}
    if (arr.length > 1) {
      const mx = Math.max(...arr);
      const ex = arr.map(v => Math.exp(v - mx));
      const sum = ex.reduce((a, b) => a + b, 0) || 1;
      const p = ex.map(v => v / sum);
      const best = p.indexOf(Math.max(...p));
      LIT.last = { label: `класс ${best}`, score: p[best], shape: shapeOf(LIT.sig?.outs) || [arr.length] };
    } else LIT.last = { label: 'значение', score: arr[0] ?? 0, shape: shapeOf(LIT.sig?.outs) || [1] };
    return { values: arr, ...LIT.last };
  }

  /* ================= программа ================= */
  Shnuk.register({
    id: 'ai', name: 'ShnukAI',
    mount(root, ctx) {
      const { ui, db } = ctx;
      const { icon, esc: e2, uid, dateShort, plural } = ui;
      const KEY = 'ai:state';
      const S = {
        chats: [], active: null, engine: 'nano', model: MODELS[0].id,
        temp: .7, maxTokens: 768, stream: true,
        litUrl: '', litAcc: 'wasm', litOn: false,
        system: 'Ты — ShnukAI, встроенный ассистент операционной системы ShnukOS. Отвечай по-русски, коротко и по делу, с примерами кода, когда это уместно.',
        busy: false, stop: false
      };
      let saveT = 0, scrollPin = true, mic = null, micOn = false;

      const newChat = (title = 'Новый чат') => ({ id: uid(), title, createdAt: Date.now(), updatedAt: Date.now(), messages: [] });
      const chat = () => S.chats.find(c => c.id === S.active) || S.chats[0];
      const dump = () => ({ chats: S.chats.slice(0, 40), active: S.active, engine: S.engine, model: S.model, temp: S.temp, maxTokens: S.maxTokens, stream: S.stream, system: S.system, litUrl: S.litUrl, litAcc: S.litAcc, litOn: S.litOn });
      function save() { clearTimeout(saveT); saveT = setTimeout(() => db.put('settings', { key: KEY, value: dump() }).catch(() => {}), 350); }
      async function restore() {
        try {
          const v = (await db.get('settings', KEY))?.value;
          if (v && Array.isArray(v.chats) && v.chats.length) {
            Object.assign(S, v); S.chats = v.chats;
            if (!S.chats.find(c => c.id === S.active)) S.active = S.chats[0].id;
            return;
          }
        } catch (e) {}
        const c = newChat('Знакомство с ShnukAI');
        c.messages.push({
          id: uid(), role: 'bot', engine: 'nano', at: Date.now(),
          text: 'Привет! Я **ShnukAI** — ассистент внутри ShnukOS.\n\nДва движка работают вместе:\n\n- **WebLLM** — языковая модель прямо в браузере на WebGPU, веса кешируются, ответы идут офлайн.\n- **LiteRT.js** — рантайм `.tflite` для быстрых вспомогательных задач; его вывод становится подсказкой к ответу.\n\nПока модель не загружена, отвечает **Shnuk Nano**: считает, переводит величины, сжимает текст и знает устройство системы.\n\n**Важно:** модели качаются только по http/https. Если система открыта двойным щелчком по файлу, запустите `serve.py` и откройте `http://localhost:8000/` — иначе будет «failed to fetch».'
        });
        S.chats = [c]; S.active = c.id;
        save();
      }

      root.innerHTML = `<div class="ai">
        <div class="ai-top">
          <span class="ai-brand"><span class="ai-mark">${icon('ai')}</span><span><b>ShnukAI</b><span data-sub>локальный инференс</span></span></span>
          <button class="ai-badge" data-gpu aria-label="диагностика"><i></i><span>gpu</span></button>
          <button class="ib" data-load aria-label="загрузить модель">${icon('download')}</button>
          <button class="ib" data-chats aria-label="чаты">${icon('files')}</button>
          <button class="ib" data-set aria-label="параметры">${icon('settings')}</button>
        </div>
        <div class="ai-tune">
          <select class="sel" data-engine aria-label="движок">
            <option value="nano">Shnuk Nano · мгновенно</option>
            <option value="webllm">WebLLM · модель на GPU</option>
          </select>
          <select class="sel" data-model aria-label="модель">${MODELS.map(m => `<option value="${m.id}">${m.name} · ${m.size}</option>`).join('')}</select>
          <span class="ai-knob"><label>темп</label>${ui.slider('ai:temp', 0, 150, 5, 70)}<b data-tempv>0.70</b></span>
          <span class="ai-knob"><label>длина</label>${ui.slider('ai:len', 128, 2048, 64, 768)}<b data-lenv>768</b></span>
          <span class="ai-toggle">поток<button class="sw" data-stream role="switch" aria-checked="true" aria-label="потоковый вывод"><i></i></button></span>
          <span class="ai-toggle">LiteRT<button class="sw" data-lit role="switch" aria-checked="false" aria-label="подсказки LiteRT"><i></i></button></span>
        </div>
        <div class="ai-scroll" data-scroll></div>
        <div class="ai-find">
          <textarea class="ai-input" data-input rows="1" placeholder="Спросите ShnukAI…" aria-label="сообщение"></textarea>
          <button class="ai-mic" data-mic hidden aria-label="голосовой ввод">${icon('rec')}</button>
          <button class="ai-send" data-send aria-label="отправить">${icon('up')}</button>
        </div>
      </div>`;

      const scroll = root.querySelector('[data-scroll]');
      const input = root.querySelector('[data-input]');
      const sendBtn = root.querySelector('[data-send]');
      const micBtn = root.querySelector('[data-mic]');
      const subEl = root.querySelector('[data-sub]');
      const gpuEl = root.querySelector('[data-gpu]');
      const engineSel = root.querySelector('[data-engine]');
      const modelSel = root.querySelector('[data-model]');
      const streamSw = root.querySelector('[data-stream]');
      const litSw = root.querySelector('[data-lit]');
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) micBtn.hidden = false;

      gpuInfo().then(g => {
        gpuEl.classList.toggle('ok', g.ok);
        gpuEl.querySelector('span').textContent = isFile ? 'file://' : g.ok ? 'webgpu готов' : 'webgpu нет';
      });

      function syncTop() {
        engineSel.value = S.engine;
        modelSel.value = S.model;
        modelSel.disabled = S.engine !== 'webllm';
        streamSw.setAttribute('aria-checked', String(S.stream));
        litSw.setAttribute('aria-checked', String(S.litOn));
        root.querySelector('[data-tempv]').textContent = S.temp.toFixed(2);
        root.querySelector('[data-lenv]').textContent = String(S.maxTokens);
        const m = MODELS.find(x => x.id === S.model);
        subEl.textContent = S.engine === 'webllm'
          ? (LLM.engine && LLM.model === S.model ? `${m?.name} · готова` : `${m?.name} · не загружена`)
          : `shnuk nano${S.litOn && LIT.model ? ' + litert' : ''}`;
        sendBtn.classList.toggle('stop', S.busy);
        sendBtn.innerHTML = S.busy ? icon('stop') : icon('up');
        sendBtn.setAttribute('aria-label', S.busy ? 'остановить' : 'отправить');
      }
      ui.bindSlider(root.querySelector('[data-sld="ai:temp"]'), v => { S.temp = v / 100; root.querySelector('[data-tempv]').textContent = S.temp.toFixed(2); save(); });
      ui.bindSlider(root.querySelector('[data-sld="ai:len"]'), v => { S.maxTokens = v; root.querySelector('[data-lenv]').textContent = String(v); save(); });
      engineSel.addEventListener('change', () => { S.engine = engineSel.value; save(); syncTop(); render(); });
      modelSel.addEventListener('change', () => { S.model = modelSel.value; save(); syncTop(); });
      streamSw.addEventListener('click', () => { S.stream = !S.stream; save(); syncTop(); });
      litSw.addEventListener('click', () => { if (!S.litOn && !LIT.model) { litSheet(); return; } S.litOn = !S.litOn; save(); syncTop(); });
      gpuEl.addEventListener('click', diagSheet);

      scroll.addEventListener('scroll', () => { scrollPin = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 90; }, { passive: true });
      const toBottom = force => { if (force || scrollPin) scroll.scrollTop = scroll.scrollHeight; };

      const emptyHTML = () => `<div class="ai-empty">
        <svg viewBox="0 0 240 132" fill="none" aria-hidden="true">
          <g stroke="currentColor" stroke-opacity=".22"><path d="M20 66h34M74 40h30M74 92h30M124 66h30M174 40h26M174 92h26"/><path d="M54 66 74 40M54 66 74 92M104 40l20 26M104 92l20-26M154 66l20-26M154 66l20 26"/></g>
          <g fill="currentColor"><rect x="12" y="58" width="16" height="16"/><rect x="66" y="32" width="16" height="16"/><rect x="66" y="84" width="16" height="16"/><rect x="116" y="58" width="16" height="16"/><rect x="166" y="32" width="16" height="16"/><rect x="166" y="84" width="16" height="16"/><rect x="212" y="58" width="16" height="16"/></g>
        </svg>
        <h2>Спросите что угодно</h2>
        <p>Ответы считаются на вашем устройстве. Загрузите модель один раз — дальше чат работает без сети.</p>
        <div class="ai-caps">
          <button class="ai-cap${navigator.gpu ? '' : ' off'}" data-diag><i></i><b>WebGPU</b><span>${navigator.gpu ? 'есть' : 'недоступен'}</span></button>
          <button class="ai-cap${LLM.engine ? '' : ' off'}" data-load2><i></i><b>WebLLM</b><span>${LLM.engine ? 'модель в памяти' : 'загрузить модель'}</span></button>
          <button class="ai-cap${LIT.model ? '' : ' off'}" data-lit2><i></i><b>LiteRT.js</b><span>${LIT.model ? e2(LIT.name) : 'подключить модель'}</span></button>
          <div class="ai-cap"><i></i><b>Shnuk Nano</b><span>всегда готов</span></div>
          ${isFile ? `<button class="ai-cap off" data-diag><i></i><b>Адрес file://</b><span>нужен localhost</span></button>` : ''}
        </div>
        <div class="ai-sugg">${SUGGEST.map(s => `<button class="chip" data-sugg="${e2(s)}">${e2(s)}</button>`).join('')}</div>
      </div>`;

      function msgNode(m) {
        const el = document.createElement('div');
        el.className = 'ai-msg ' + (m.role === 'user' ? 'me' : m.error ? 'err' : 'bot');
        el.dataset.id = m.id;
        const who = m.role === 'user' ? 'вы' : m.error ? 'ошибка' : (m.engine === 'webllm' ? 'webllm' : 'shnuk nano');
        el.innerHTML = `<div class="ai-meta"><i></i><span>${who}</span>${m.hint ? `<span>· litert: ${e2(m.hint)}</span>` : ''}</div>
          <div class="ai-text" data-text>${md(m.text)}${m.live ? '<span class="ai-caret"></span>' : ''}</div>
          ${m.tps ? `<div class="ai-stat">${m.tps} ток/с · ${m.tokens || 0} токенов · ${(m.ms / 1000).toFixed(1)} с</div>` : ''}
          <div class="ai-acts"></div>`;
        const acts = el.querySelector('.ai-acts');
        const add = (label, ic, fn) => {
          const b = document.createElement('button');
          b.className = 'ai-act';
          b.innerHTML = `${icon(ic)}<span>${label}</span>`;
          b.addEventListener('click', fn);
          acts.appendChild(b);
        };
        if (!m.live) {
          add('копировать', 'save', async () => { try { await navigator.clipboard.writeText(m.text); } catch (e) { ui.download('ответ.txt', m.text); } ui.haptic(5); });
          if (m.role === 'user') add('изменить', 'edit', () => editMessage(m.id));
          else {
            add(m.error ? 'повторить' : 'заново', 'reset', () => regenerate(m.id));
            add('удалить', 'trash', () => removeMessage(m.id));
            if (m.error) add('диагностика', 'info', diagSheet);
          }
        }
        return el;
      }
      function bindEmpty() {
        scroll.querySelectorAll('[data-sugg]').forEach(b => b.addEventListener('click', () => { input.value = b.dataset.sugg; grow(); send(); }));
        scroll.querySelectorAll('[data-diag]').forEach(b => b.addEventListener('click', diagSheet));
        scroll.querySelectorAll('[data-load2]').forEach(b => b.addEventListener('click', loadSheet));
        scroll.querySelectorAll('[data-lit2]').forEach(b => b.addEventListener('click', litSheet));
      }
      function render() {
        const c = chat();
        scroll.innerHTML = '';
        if (!c || !c.messages.length) { scroll.innerHTML = emptyHTML(); bindEmpty(); }
        else c.messages.forEach(m => scroll.appendChild(msgNode(m)));
        syncTop();
        requestAnimationFrame(() => toBottom(true));
      }
      function patch(m) {
        const el = scroll.querySelector(`[data-id="${m.id}"] [data-text]`);
        if (el) el.innerHTML = md(m.text) + (m.live ? '<span class="ai-caret"></span>' : '');
        toBottom();
      }
      function grow() { input.style.height = 'auto'; input.style.height = Math.min(132, Math.max(50, input.scrollHeight)) + 'px'; }
      input.addEventListener('input', grow);
      input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });

      function pushMessage(m) {
        const c = chat();
        c.messages.push(m);
        c.updatedAt = Date.now();
        if (c.title === 'Новый чат' && m.role === 'user') c.title = m.text.slice(0, 42) + (m.text.length > 42 ? '…' : '');
        scroll.querySelector('.ai-empty')?.remove();
        scroll.appendChild(msgNode(m));
        toBottom(true); save();
      }
      function removeMessage(id) {
        const c = chat();
        const i = c.messages.findIndex(m => m.id === id);
        if (i < 0) return;
        const removed = c.messages.splice(i);
        render(); save();
        ui.sheet({
          title: 'Сообщение удалено', accent: '#e10600',
          body: `<p class="sh-text">Удалено ${removed.length} ${plural(removed.length, ['сообщение', 'сообщения', 'сообщений'])}. Можно вернуть.</p>`,
          actions: [{ label: 'готово', kind: 'ghost' }, { label: 'вернуть', fn: cl => { c.messages.splice(i, 0, ...removed); render(); save(); cl(); } }]
        });
      }
      function editMessage(id) {
        const c = chat();
        const i = c.messages.findIndex(m => m.id === id);
        if (i < 0) return;
        input.value = c.messages[i].text;
        c.messages.splice(i);
        grow(); render(); save(); input.focus();
      }
      function regenerate(id) {
        if (S.busy) return;
        const c = chat();
        const i = c.messages.findIndex(m => m.id === id);
        if (i < 0) return;
        c.messages.splice(i);
        render(); save(); run();
      }

      async function run() {
        const c = chat(); if (!c) return;
        S.busy = true; S.stop = false; syncTop();
        const bot = { id: uid(), role: 'bot', engine: S.engine, at: Date.now(), text: '', live: true };
        const history = c.messages.filter(m => !m.error).slice(-16).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
        const lastUser = [...c.messages].reverse().find(m => m.role === 'user')?.text || '';
        let hint = '';
        if (S.litOn && LIT.model) { try { const r = await litRun(lastUser); hint = `${r.label} ${typeof r.score === 'number' ? r.score.toFixed(2) : ''}`.trim(); } catch (e) {} }
        bot.hint = hint;
        pushMessage(bot);
        const t0 = performance.now();
        let acc = '', tokens = 0, lastPaint = 0;
        const delta = d => {
          acc += d; bot.text = acc;
          const now = performance.now();
          if (S.stream && now - lastPaint > 55) { lastPaint = now; patch(bot); }
        };
        try {
          if (S.engine === 'webllm') {
            if (!LLM.engine || LLM.model !== S.model) await loadModel();
            const sysText = S.system + (hint ? `\n\nПодсказка вспомогательной модели LiteRT: ${hint}. Учти её, если уместно.` : '');
            const usage = await llmStream([{ role: 'system', content: sysText }, ...history], { temp: S.temp, maxTokens: S.maxTokens }, delta, () => S.stop);
            tokens = usage?.completion_tokens || Math.round(acc.length / 3.2);
          } else {
            const text = nanoAnswer(lastUser, c.messages);
            for (const p of (text.match(/\S+\s*|\s+/g) || [text])) {
              if (S.stop) break;
              delta(p); tokens++;
              await sleep(S.stream ? 10 + Math.random() * 18 : 0);
            }
          }
          bot.text = acc || (S.stop ? '_Остановлено._' : 'Пустой ответ.');
          bot.ms = performance.now() - t0;
          bot.tokens = tokens;
          bot.tps = bot.ms > 0 ? Math.round(tokens / (bot.ms / 1000)) : 0;
        } catch (err) {
          bot.error = true;
          bot.text = `**Не получилось.**\n\n${String(err?.message || err)}`;
        }
        bot.live = false;
        S.busy = false; S.stop = false;
        const node = scroll.querySelector(`[data-id="${bot.id}"]`);
        if (node) node.replaceWith(msgNode(bot));
        chat().updatedAt = Date.now();
        syncTop(); save(); toBottom();
      }
      function send() {
        if (S.busy) { S.stop = true; try { LLM.engine?.interruptGenerate(); } catch (e) {} return; }
        const text = input.value.trim();
        if (!text) return;
        input.value = ''; grow();
        if (!chat()) { const c = newChat(); S.chats.unshift(c); S.active = c.id; }
        pushMessage({ id: uid(), role: 'user', text, at: Date.now() });
        run();
      }
      sendBtn.addEventListener('click', send);

      micBtn.addEventListener('click', () => {
        if (!SR) return;
        if (micOn) { try { mic?.stop(); } catch (e) {} return; }
        try {
          mic = new SR();
          mic.lang = 'ru-RU'; mic.interimResults = true; mic.continuous = false;
          mic.onstart = () => { micOn = true; micBtn.classList.add('on'); };
          mic.onend = () => { micOn = false; micBtn.classList.remove('on'); };
          mic.onerror = () => { micOn = false; micBtn.classList.remove('on'); };
          mic.onresult = e => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; input.value = t; grow(); };
          mic.start();
        } catch (e) { micOn = false; micBtn.classList.remove('on'); }
      });

      let progEl = null;
      function progress(show, text, pct) {
        if (!show) { progEl?.remove(); progEl = null; return; }
        if (!progEl) {
          progEl = document.createElement('div');
          progEl.className = 'ai-prog';
          progEl.innerHTML = `<div class="ai-prog-l"><span>загрузка модели</span><span data-p>0%</span></div><div class="ai-prog-bar"><i data-b></i></div><div class="ai-prog-t" data-x></div>`;
          scroll.prepend(progEl);
        }
        progEl.querySelector('[data-x]').textContent = text || '';
        const p = Math.max(0, Math.min(100, Math.round(pct || 0)));
        progEl.querySelector('[data-p]').textContent = p + '%';
        progEl.querySelector('[data-b]').style.width = p + '%';
      }
      async function loadModel() {
        const m = MODELS.find(x => x.id === S.model) || MODELS[0];
        progress(true, 'Подключаем WebLLM и качаем веса ' + m.name, 2);
        try {
          await llmLoad(S.model, p => progress(true, p.text || 'загрузка…', (p.progress || 0) * 100));
          progress(false);
          S.engine = 'webllm'; syncTop(); save(); render(); ui.haptic(10);
        } catch (err) {
          progress(false);
          throw err;
        }
      }
      function loadSheet() {
        const el = document.createElement('div');
        el.innerHTML = `<div class="sec">Модель WebLLM</div>
          <div class="group">${MODELS.map(m => `<button class="row" data-m="${m.id}"><span class="row-ic">${icon(LLM.model === m.id ? 'check' : 'install')}</span><span class="row-main"><span class="row-label">${m.name}</span><span class="row-sub">${m.size} · ${m.id}</span></span><span class="row-val">${icon('chevR')}</span></button>`).join('')}</div>
          ${isFile ? `<div class="note bad">Открыто из file://: загрузка весов сорвётся. Запустите «python3 serve.py» и перейдите на http://localhost:8000/.</div>` : `<div class="note">Веса кешируются браузером: повторный запуск почти мгновенный, данные не покидают устройство.</div>`}`;
        const sh = ui.sheet({ title: 'Загрузить модель', accent: '#e10600', body: el, actions: [{ label: 'закрыть', kind: 'ghost' }] });
        el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', async () => {
          S.model = b.dataset.m; S.engine = 'webllm'; save(); syncTop(); sh.close();
          if (!chat()) { const c = newChat(); S.chats.unshift(c); S.active = c.id; }
          const note = { id: uid(), role: 'bot', engine: 'webllm', at: Date.now(), text: '' };
          try { await loadModel(); note.text = `Модель **${MODELS.find(x => x.id === S.model).name}** готова. Задавайте вопрос.`; }
          catch (err) { note.error = true; note.text = `**Модель не загрузилась.**\n\n${String(err?.message || err)}`; }
          pushMessage(note);
        }));
      }
      root.querySelector('[data-load]').addEventListener('click', loadSheet);

      function diagSheet() {
        const el = document.createElement('div');
        const rows = [
          ['Адрес', location.href.slice(0, 70)],
          ['Протокол', location.protocol],
          ['Защищённый контекст', String(window.isSecureContext)],
          ['Сеть', navigator.onLine ? 'онлайн' : 'офлайн'],
          ['WebGPU', navigator.gpu ? 'есть' : 'нет'],
          ['Модель WebLLM', LLM.model || 'не загружена'],
          ['LiteRT', LIT.model ? LIT.name : 'не загружена'],
          ['WASM LiteRT', LIT.wasm || '—'],
          ['Источник модулей', NET.source || '—']
        ];
        el.innerHTML = `<div class="ac-list">${rows.map(([k, v]) => `<div class="ac-row"><span class="ac-main"><b>${e2(k)}</b><span>${e2(v)}</span></span></div>`).join('')}</div>
          ${isFile ? `<div class="note bad">Главная причина «failed to fetch»: страница открыта как файл. Запустите «python3 serve.py» рядом с index.html и откройте http://localhost:8000/.</div>` : ''}
          <div class="sec">Доступность CDN</div>
          <div class="ai-lit-row"><button class="btn sm" data-probe>${icon('reset')}проверить</button></div>
          <div class="ai-sig" data-out>нажмите «проверить»</div>
          ${NET.log.length ? `<div class="sec">Журнал загрузок</div><div class="ai-sig">${e2(NET.log.slice(-8).map(l => `${l.ok ? 'OK ' : 'СРЫВ'} ${l.what} ${hostOf(l.url)}${l.err ? ' — ' + l.err : ''}`).join('\n'))}</div>` : ''}`;
        const sh = ui.sheet({ title: 'Диагностика', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
        el.querySelector('[data-probe]').addEventListener('click', async ev => {
          const out = el.querySelector('[data-out]');
          ev.currentTarget.disabled = true;
          out.textContent = 'Проверяем…';
          const urls = [CDN.webllm[0], CDN.webllm[1], CDN.litert[0], CDN.wasm[0]];
          const res = [];
          for (const u of urls) { res.push(await probe(u)); out.textContent = res.join('\n'); }
          ev.currentTarget.disabled = false;
        });
        return sh;
      }

      function litSheet() {
        const el = document.createElement('div');
        el.innerHTML = `<div class="sec">Модель LiteRT.js</div>
          <div class="ai-lit">
            <div class="ai-lit-row">
              <input class="input" data-url placeholder="https://…/model.tflite" value="${e2(S.litUrl)}" aria-label="ссылка на модель">
              <select class="sel" data-acc aria-label="ускоритель"><option value="wasm">WASM</option><option value="webgpu">WebGPU</option></select>
            </div>
            <div class="ai-lit-row">
              <button class="btn sm" data-go>${icon('install')}по ссылке</button>
              <button class="btn sm ghost" data-file>${icon('upload')}файл .tflite</button>
              <button class="btn sm ghost" data-os>${icon('files')}из ShnukOS</button>
            </div>
            <div class="ai-hint" data-state>${LIT.model ? 'Модель в памяти: ' + e2(LIT.name) : 'Рантайм подгружается при первой загрузке модели.'}</div>
            <div class="ai-sig" data-sig>${LIT.sig ? e2(JSON.stringify(LIT.sig, null, 1)).slice(0, 900) : 'сигнатура появится после загрузки'}</div>
            <div class="ai-lit-row"><button class="btn sm ghost" data-test>${icon('play')}проверить инференс</button><button class="btn sm ghost" data-off>${icon('trash')}выгрузить</button></div>
            <div class="ai-sig" data-out>${LIT.last ? e2(JSON.stringify(LIT.last)) : 'результат теста появится здесь'}</div>
          </div>`;
        const sh = ui.sheet({ title: 'LiteRT.js', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
        const state = el.querySelector('[data-state]'), sig = el.querySelector('[data-sig]'), out = el.querySelector('[data-out]');
        el.querySelector('[data-acc]').value = S.litAcc;
        const ok = (label, s) => { LIT.name = label; S.litOn = true; save(); syncTop(); state.textContent = 'Загружено: ' + label; sig.textContent = JSON.stringify(s, null, 1).slice(0, 900) || 'сигнатура недоступна'; ui.haptic(8); };
        const fail = err => { state.textContent = 'Ошибка: ' + String(err?.message || err); };
        el.querySelector('[data-go]').addEventListener('click', async () => {
          const url = el.querySelector('[data-url]').value.trim();
          if (!url) { state.textContent = 'Укажите ссылку на .tflite'; return; }
          S.litUrl = url; S.litAcc = el.querySelector('[data-acc]').value; save();
          state.textContent = 'Загружаем рантайм и модель…';
          try { ok(url.split('/').pop(), await litLoad(url, S.litAcc, url.split('/').pop())); } catch (err) { fail(err); }
        });
        el.querySelector('[data-file]').addEventListener('click', async () => {
          const p = await ui.pickFiles({ accept: '.tflite,application/octet-stream' });
          if (!p.length) return;
          state.textContent = 'Компилируем модель…';
          try { const buf = await p[0].arrayBuffer(); S.litAcc = el.querySelector('[data-acc]').value; ok(p[0].name, await litLoad(buf, S.litAcc, p[0].name)); } catch (err) { fail(err); }
        });
        el.querySelector('[data-os]').addEventListener('click', async () => {
          const all = (await db.all('files')).filter(f => /\.tflite$/i.test(f.name) && f.blob);
          if (!all.length) { state.textContent = 'В ShnukOS/downloads нет файлов .tflite'; return; }
          const list = document.createElement('div');
          list.innerHTML = `<div class="ac-list">${all.map(f => `<button class="ac-row" data-f="${f.id}"><span class="ac-main"><b>${e2(f.name)}</b><span>${ui.bytes(f.size || 0)}</span></span>${icon('chevR')}</button>`).join('')}</div>`;
          const s2 = ui.sheet({ title: 'Модели в файлах', accent: '#e10600', body: list, actions: [{ label: 'закрыть', kind: 'ghost' }] });
          list.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', async () => {
            const f = all.find(x => x.id === b.dataset.f);
            s2.close(); state.textContent = 'Компилируем модель…';
            try { ok(f.name, await litLoad(await f.blob.arrayBuffer(), el.querySelector('[data-acc]').value, f.name)); } catch (err) { fail(err); }
          }));
        });
        el.querySelector('[data-test]').addEventListener('click', async () => {
          if (!LIT.model) { state.textContent = 'Сначала загрузите модель'; return; }
          out.textContent = 'Считаем…';
          try { out.textContent = JSON.stringify(await litRun('проверка инференса ShnukAI'), null, 1); }
          catch (err) { out.textContent = 'Ошибка: ' + String(err?.message || err); }
        });
        el.querySelector('[data-off]').addEventListener('click', () => {
          try { LIT.model?.delete?.(); } catch (e) {}
          LIT.model = null; LIT.sig = null; LIT.last = null; LIT.name = '';
          S.litOn = false; save(); syncTop();
          state.textContent = 'Модель выгружена'; sig.textContent = 'сигнатура появится после загрузки'; out.textContent = 'результат теста появится здесь';
        });
      }

      function chatsSheet() {
        const el = document.createElement('div');
        let q = '', sort = 'date';
        const paint = () => {
          const list = S.chats
            .filter(c => !q || c.title.toLowerCase().includes(q) || c.messages.some(m => m.text.toLowerCase().includes(q)))
            .sort((a, b) => sort === 'date' ? b.updatedAt - a.updatedAt : a.title.localeCompare(b.title));
          el.innerHTML = `<div class="ai-lit-row">
              <input class="input" data-q placeholder="поиск по чатам" value="${e2(q)}" aria-label="поиск">
              <select class="sel" data-sort aria-label="сортировка"><option value="date">по дате</option><option value="name">по имени</option></select>
            </div>
            <div class="ai-chats">${list.length ? list.map(c => `<div class="ai-chat${c.id === S.active ? ' on' : ''}">
              <button class="ai-chat-main" data-open="${c.id}"><b>${e2(c.title)}</b><span>${c.messages.length} ${plural(c.messages.length, ['сообщение', 'сообщения', 'сообщений'])} · ${dateShort(c.updatedAt)}</span></button>
              <button class="ib" data-ren="${c.id}" aria-label="переименовать">${icon('edit')}</button>
              <button class="ib" data-exp="${c.id}" aria-label="сохранить">${icon('download')}</button>
              <button class="ib danger" data-del="${c.id}" aria-label="удалить">${icon('trash')}</button>
            </div>`).join('') : `<div class="empty small">${icon('search')}<b>Ничего не найдено</b></div>`}</div>
            <button class="btn block mt" data-new>${icon('plus')}новый чат</button>`;
          el.querySelector('[data-sort]').value = sort;
          el.querySelector('[data-q]').addEventListener('input', ev => { q = ev.target.value.toLowerCase(); paint(); el.querySelector('[data-q]').focus(); });
          el.querySelector('[data-sort]').addEventListener('change', ev => { sort = ev.target.value; paint(); });
          el.querySelector('[data-new]').addEventListener('click', () => { const c = newChat(); S.chats.unshift(c); S.active = c.id; save(); render(); sh.close(); input.focus(); });
          el.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => { S.active = b.dataset.open; save(); render(); sh.close(); }));
          el.querySelectorAll('[data-ren]').forEach(b => b.addEventListener('click', () => {
            const c = S.chats.find(x => x.id === b.dataset.ren);
            const box = document.createElement('div');
            box.innerHTML = `<input class="input" data-n value="${e2(c.title)}" maxlength="60">`;
            ui.sheet({ title: 'Переименовать', accent: '#e10600', body: box, actions: [{ label: 'отмена', kind: 'ghost' }, { label: 'сохранить', fn: cl => { const v = box.querySelector('[data-n]').value.trim(); if (v) { c.title = v; save(); paint(); } cl(); } }] });
          }));
          el.querySelectorAll('[data-exp]').forEach(b => b.addEventListener('click', () => exportChat(S.chats.find(x => x.id === b.dataset.exp))));
          el.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
            const i = S.chats.findIndex(x => x.id === b.dataset.del);
            const c = S.chats[i];
            ui.confirm('Удалить чат', `«${c.title}» исчезнет из списка. Сразу после удаления его можно вернуть.`, 'удалить', () => {
              S.chats.splice(i, 1);
              if (S.active === c.id) S.active = S.chats[0]?.id || null;
              if (!S.chats.length) { const n = newChat(); S.chats.push(n); S.active = n.id; }
              save(); render(); paint();
              ui.sheet({ title: 'Чат удалён', accent: '#e10600', body: `<p class="sh-text">«${e2(c.title)}» удалён.</p>`, actions: [{ label: 'готово', kind: 'ghost' }, { label: 'вернуть', fn: cl => { S.chats.splice(i, 0, c); S.active = c.id; save(); render(); paint(); cl(); } }] });
            }, '#e10600');
          }));
        };
        paint();
        const sh = ui.sheet({ title: 'Чаты', accent: '#e10600', body: el, actions: [{ label: 'закрыть', kind: 'ghost' }] });
      }
      function exportChat(c) {
        if (!c) return;
        const text = `# ${c.title}\n\n` + c.messages.map(m => `## ${m.role === 'user' ? 'Вы' : 'ShnukAI'}\n\n${m.text}\n`).join('\n');
        const name = c.title.replace(/[^\wа-яё -]/gi, '').slice(0, 40) + '.md';
        const el = document.createElement('div');
        el.innerHTML = `<p class="sh-text">Чат «${e2(c.title)}» — ${c.messages.length} ${plural(c.messages.length, ['сообщение', 'сообщения', 'сообщений'])}.</p>`;
        ui.sheet({
          title: 'Сохранить чат', accent: '#e10600', body: el, actions: [
            { label: 'закрыть', kind: 'ghost' },
            { label: 'скачать .md', fn: cl => { ui.download(name, text, 'text/markdown'); cl(); } },
            {
              label: 'в файлы', kind: 'ghost', fn: async cl => {
                const blob = new Blob([text], { type: 'text/markdown' });
                await db.put('files', { id: uid(), kind: 'text', name, mime: 'text/markdown', blob, size: blob.size, createdAt: Date.now(), source: 'shnuk' });
                Shnuk.bus.emit('files'); cl();
              }
            }
          ]
        });
      }

      function settingsSheet() {
        const el = document.createElement('div');
        el.innerHTML = `<div class="sec">Системная инструкция</div>
          <textarea class="input" data-sys rows="4" style="height:auto;min-height:96px;padding:11px 13px;line-height:1.5">${e2(S.system)}</textarea>
          <div class="sec">Поведение</div>
          <div class="group">
            <div class="row"><span class="row-ic">${icon('play')}</span><span class="row-main"><span class="row-label">Потоковый вывод</span><span class="row-sub">Текст появляется по мере генерации</span></span><button class="sw" data-s role="switch" aria-checked="${S.stream}"><i></i></button></div>
            <div class="row"><span class="row-ic">${icon('apps')}</span><span class="row-main"><span class="row-label">Подсказки LiteRT</span><span class="row-sub">${LIT.model ? e2(LIT.name) : 'модель не подключена'}</span></span><button class="sw" data-l role="switch" aria-checked="${S.litOn}"><i></i></button></div>
            <button class="row" data-litopen><span class="row-ic">${icon('install')}</span><span class="row-main"><span class="row-label">Модель LiteRT.js</span><span class="row-sub">Ссылка, файл или модель из ShnukOS</span></span><span class="row-val">${icon('chevR')}</span></button>
            <button class="row" data-diag><span class="row-ic">${icon('info')}</span><span class="row-main"><span class="row-label">Диагностика сети и GPU</span><span class="row-sub">Причины «failed to fetch», проверка CDN</span></span><span class="row-val">${icon('chevR')}</span></button>
          </div>
          <div class="sec">Данные</div>
          <div class="group">
            <button class="row" data-exp><span class="row-ic">${icon('download')}</span><span class="row-main"><span class="row-label">Сохранить текущий чат</span><span class="row-sub">Markdown в память устройства или в файлы</span></span><span class="row-val">${icon('chevR')}</span></button>
            <button class="row danger" data-wipe><span class="row-ic">${icon('trash')}</span><span class="row-main"><span class="row-label">Удалить все чаты</span><span class="row-sub">${S.chats.length} ${plural(S.chats.length, ['чат', 'чата', 'чатов'])} в памяти</span></span><span class="row-val">${icon('chevR')}</span></button>
          </div>`;
        const sh = ui.sheet({ title: 'Параметры ShnukAI', accent: '#e10600', body: el, actions: [{ label: 'готово' }] });
        el.querySelector('[data-sys]').addEventListener('input', ev => { S.system = ev.target.value; save(); });
        el.querySelector('[data-s]').addEventListener('click', ev => { S.stream = !S.stream; ev.currentTarget.setAttribute('aria-checked', String(S.stream)); save(); syncTop(); });
        el.querySelector('[data-l]').addEventListener('click', ev => {
          if (!S.litOn && !LIT.model) { sh.close(); litSheet(); return; }
          S.litOn = !S.litOn; ev.currentTarget.setAttribute('aria-checked', String(S.litOn)); save(); syncTop();
        });
        el.querySelector('[data-litopen]').addEventListener('click', () => { sh.close(); litSheet(); });
        el.querySelector('[data-diag]').addEventListener('click', () => { sh.close(); diagSheet(); });
        el.querySelector('[data-exp]').addEventListener('click', () => { sh.close(); exportChat(chat()); });
        el.querySelector('[data-wipe]').addEventListener('click', () => {
          ui.confirm('Удалить все чаты', 'История переписки будет стёрта. Модели в кеше браузера останутся.', 'стереть', () => {
            const backup = S.chats.slice();
            const c = newChat(); S.chats = [c]; S.active = c.id; save(); render(); sh.close();
            ui.sheet({ title: 'Чаты удалены', accent: '#e10600', body: '<p class="sh-text">Историю можно вернуть, пока это окно открыто.</p>', actions: [{ label: 'готово', kind: 'ghost' }, { label: 'вернуть', fn: cl => { S.chats = backup; S.active = backup[0].id; save(); render(); cl(); } }] });
          }, '#e10600');
        });
      }
      root.querySelector('[data-chats]').addEventListener('click', chatsSheet);
      root.querySelector('[data-set]').addEventListener('click', settingsSheet);

      root.addEventListener('click', e => {
        const c = e.target.closest('.ai-copy-code');
        if (!c) return;
        const code = decodeURIComponent(c.dataset.code || '');
        navigator.clipboard?.writeText(code).then(() => { c.textContent = 'скопировано'; setTimeout(() => { c.textContent = 'копировать'; }, 1400); }).catch(() => ui.download('код.txt', code));
      });

      ctx.cleanup(() => {
        S.stop = true;
        try { mic?.stop(); } catch (e) {}
        clearTimeout(saveT);
        db.put('settings', { key: KEY, value: dump() }).catch(() => {});
      });

      restore().then(() => { render(); grow(); });
      return {
        mode: 'close',
        back() { if (S.busy) { S.stop = true; try { LLM.engine?.interruptGenerate(); } catch (e) {} return true; } return false; },
        ask(text) { input.value = String(text || ''); grow(); send(); }
      };
    },
    onBack(i) { return i.back(); },
    onParams(i, p) { if (p?.ask) i.ask?.(p.ask); }
  });
})();