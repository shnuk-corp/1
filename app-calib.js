/* Калибровка статус-бара: живой инструмент подгонки числа заряда и часов.
   Все ползунки пишут одни и те же CSS-переменные, которыми пользуется
   настоящий индикатор, поэтому найденное положение переносится один в один. */
Shnuk.register({
  id: 'calib', name: 'Калибровка статус-бара', accent: '#e10600',
  mount(root, ctx) {
    const { ui, sys } = ctx;
    const { esc, icon, slider, bindSlider, haptic, pad } = ui;
    const os = document.getElementById('os');
    const realBatt = document.getElementById('statBatt');
    const V = () => sys.calib.get();

    const ROWS = [
      ['dy',      'Число · вертикаль',      -6,   6,  .1,  'px', 'вниз — больше'],
      ['dx',      'Число · горизонталь',    -6,   6,  .1,  'px', 'вправо — больше'],
      ['fs',      'Число · размер',          6,  14,  .1,  'px', ''],
      ['track',   'Число · трекинг',       -.05, .2,  .01, 'em', ''],
      ['nub',     'Отступ под пятачок',      0,  30,  .5,  '%',  'область числа уже корпуса'],
      ['w',       'Батарейка · ширина',     24,  52,  1,   'px', ''],
      ['h',       'Батарейка · высота',     10,  24,  1,   'px', ''],
      ['clockDy', 'Часы · вертикаль',       -6,   6,  .1,  'px', 'относительно центра батарейки'],
      ['top',     'Строка · от верха',     -10,  16,  1,   'px', ''],
      ['level',   'Уровень в превью',        0, 100,  1,   '%',  'проверка разных картинок'],
      ['zoom',    'Масштаб превью',          4,  18,  1,   '×',  '']
    ];
    const META = {};
    ROWS.forEach(r => { META[r[0]] = { label: r[1], min: r[2], max: r[3], step: r[4], unit: r[5], hint: r[6] }; });
    const PAYLOAD = ['dy', 'dx', 'fs', 'track', 'nub', 'w', 'h', 'clockDy', 'top'];

    const dec = k => META[k].step < .1 ? 2 : (META[k].step < 1 ? 1 : 0);
    const nf = (k, v) => (+v).toFixed(dec(k));
    const trim = v => String(+ (+v).toFixed(2));
    const battHTML = guides => `<span class="sb-body">
      <span class="sb-fallback" aria-hidden="true"><i class="sb-fill"></i></span>
      <img class="sb-img" data-cimg alt="" draggable="false">
      <b class="sb-num"><span data-cnum>100</span></b>
      ${guides ? '<i class="cal-g h"></i><i class="cal-g v"></i><i class="cal-region"></i>' : ''}
    </span>`;

    root.innerHTML = `<div class="cal-app" data-bg="dark">
      <div class="cal-head">
        <b>Калибровка статус-бара</b>
        <span>Настоящие часы и батарейка остались наверху экрана. Двигайте ползунки — они меняются сразу. Найдя нужное положение, скопируйте строку значений и пришлите её.</span>
      </div>
      <div class="cal-main">
        <div class="cal-left">
          <div class="cal-stage-wrap">
            <div class="cal-scale imgok" data-scale style="--z:10" data-guides="on">${battHTML(true)}</div>
            <span class="cal-tag" data-zoomtag>×10</span>
          </div>
          <div class="cal-legend">
            <span><i class="lg g"></i>центр корпуса</span>
            <span><i class="lg r"></i>область числа</span>
          </div>
          <div class="cal-real imgok">
            <span class="cal-tag">1:1</span>
            <span class="cal-clock" data-rclock>00:00</span>
            ${battHTML(false)}
          </div>
          <div class="cal-switch">
            <div class="cal-seg" data-bgseg role="group" aria-label="подложка">
              <button data-bg="dark" aria-pressed="true">Тёмный фон</button>
              <button data-bg="light" aria-pressed="false">Светлый фон</button>
            </div>
            <button class="cal-toggle" data-guidesbtn aria-pressed="true">${icon('tune')}Направляющие</button>
          </div>
        </div>
        <div class="cal-controls scroll" data-controls></div>
      </div>
      <div class="cal-out">
        <textarea class="cal-code" data-out readonly rows="2" spellcheck="false" aria-label="значения калибровки"></textarea>
        <div class="cal-acts">
          <button class="btn ghost sm" data-reset>${icon('reset')}Сброс</button>
          <button class="btn sm" data-copy>${icon('save')}Скопировать</button>
          <button class="btn dark sm" data-done>Готово</button>
        </div>
      </div>
    </div>`;

    const app = root.querySelector('.cal-app');
    const scale = root.querySelector('[data-scale]');
    const zoomTag = root.querySelector('[data-zoomtag]');
    const controls = root.querySelector('[data-controls]');
    const out = root.querySelector('[data-out]');
    const rclock = root.querySelector('[data-rclock]');
    const guidesBtn = root.querySelector('[data-guidesbtn]');
    const bgSeg = root.querySelector('[data-bgseg]');
    const copyBtn = root.querySelector('[data-copy]');
    const copies = [...root.querySelectorAll('[data-cimg]')];
    const nums = [...root.querySelectorAll('[data-cnum]')];
    const bodies = [...root.querySelectorAll('.sb-body')];
    const slds = {};

    controls.innerHTML = ROWS.map(([k, label, min, max, step, unit, hint]) => `<div class="cal-row" data-k="${k}">
      <div class="cal-l">
        <span class="cal-name">${esc(label)}</span>
        <span class="cal-val" data-v>—</span>
      </div>
      <div class="cal-ctl">
        <button class="cal-step" data-d="-1" aria-label="уменьшить">−</button>
        ${slider('cal-' + k, min, max, step, V()[k])}
        <button class="cal-step" data-d="1" aria-label="увеличить">+</button>
      </div>
      ${hint ? `<span class="cal-hint">${esc(hint)}</span>` : ''}
    </div>`).join('');

    function payload() {
      const v = V();
      return 'ShnukOS status-bar: ' + PAYLOAD.map(k => `${k}=${trim(v[k])}`).join(' ');
    }
    function paintOut() { out.value = payload(); }
    function paintRow(k) {
      const row = controls.querySelector(`.cal-row[data-k="${k}"]`);
      if (!row) return;
      row.querySelector('[data-v]').textContent = nf(k, V()[k]) + META[k].unit;
    }
    function paintPreview() {
      const v = V();
      const src = `battery-${sys.battStep(v.level)}.png`;
      copies.forEach(im => { if (im.getAttribute('src') !== src) im.src = src; });
      nums.forEach(n => { n.textContent = String(Math.round(v.level)); });
      bodies.forEach(b => b.style.setProperty('--lvl', v.level + '%'));
      scale.style.setProperty('--z', v.zoom);
      zoomTag.textContent = '×' + v.zoom;
      if (!sys.battHasApi && realBatt && sys.battPaint) sys.battPaint(v.level);
    }
    function paintBg() {
      const bg = V().bg;
      app.dataset.bg = bg;
      os.dataset.statTone = bg === 'light' ? 'dark' : 'light';
      bgSeg.querySelectorAll('[data-bg]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bg === bg)));
    }
    function paintGuides() {
      const on = V().guides !== false;
      scale.dataset.guides = on ? 'on' : 'off';
      guidesBtn.setAttribute('aria-pressed', String(on));
    }
    function paintClock() {
      const d = new Date();
      rclock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function set(k, val) {
      const m = META[k];
      let v = +val;
      if (!isFinite(v)) v = m.min;
      v = Math.min(m.max, Math.max(m.min, +v.toFixed(dec(k))));
      const patch = {}; patch[k] = v;
      sys.calib.set(patch);
      paintRow(k); paintOut();
      if (k === 'level' || k === 'zoom') paintPreview();
      const s = slds[k]; if (s && s._sync) s._sync(v);
    }

    ROWS.forEach(([k]) => {
      const row = controls.querySelector(`.cal-row[data-k="${k}"]`);
      const s = row.querySelector('.sld');
      slds[k] = s;
      bindSlider(s, v => set(k, v), null);
      row.querySelectorAll('.cal-step').forEach(b => b.addEventListener('click', () => {
        const inp = s.querySelector('input');
        set(k, +inp.value + (+b.dataset.d) * META[k].step);
        haptic(4);
      }));
      paintRow(k);
    });

    bgSeg.querySelectorAll('[data-bg]').forEach(b => b.addEventListener('click', () => {
      sys.calib.set({ bg: b.dataset.bg });
      paintBg(); haptic(5);
    }));
    guidesBtn.addEventListener('click', () => {
      sys.calib.set({ guides: V().guides === false });
      paintGuides(); haptic(5);
    });

    root.querySelector('[data-reset]').addEventListener('click', () => {
      sys.calib.reset();
      ROWS.forEach(([k]) => { const s = slds[k]; if (s && s._sync) s._sync(V()[k]); paintRow(k); });
      paintPreview(); paintBg(); paintGuides(); paintOut();
      haptic(10);
    });

    let copyT = 0;
    copyBtn.addEventListener('click', async () => {
      const text = payload();
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {}
      if (!ok) { try { out.focus(); out.select(); ok = document.execCommand('copy'); } catch (e) {} }
      if (!ok) { out.focus(); out.select(); }
      copyBtn.textContent = ok ? 'Скопировано ✓' : 'Выделите и скопируйте';
      haptic(ok ? 10 : 4);
      clearTimeout(copyT);
      copyT = setTimeout(() => { copyBtn.innerHTML = `${icon('save')}Скопировать`; }, 1800);
    });
    out.addEventListener('click', () => { out.focus(); out.select(); });
    root.querySelector('[data-done]').addEventListener('click', () => sys.close());

    /* принудительно показываем настоящую строку поверх окна калибровки */
    os.dataset.calib = 'on';
    if (realBatt && !sys.battHasApi) { realBatt.dataset.ok = '1'; if (sys.battPaint) sys.battPaint(V().level); }
    paintBg(); paintGuides(); paintPreview(); paintOut(); paintClock();
    ctx.interval(paintClock, 1000);
    ctx.on('resize', paintPreview);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(paintPreview).catch(() => {});

    ctx.cleanup(() => {
      clearTimeout(copyT);
      delete os.dataset.calib;
      if (realBatt && !sys.battHasApi) realBatt.dataset.ok = '0';
      sys.updateStatus();
    });

    return { mode: 'close', back() { return false; } };
  },
  onBack(i) { return i.back(); }
});