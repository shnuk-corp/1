/* Загрузчик ShnukOS: ядро и программы, затем тёплый прогрев картинок,
   шрифтов и медиа один раз до показа интерфейса.
   Никакой локальной установки и обновлений — система просто грузится с файлов. */
(function () {
  'use strict';
  if (window.__BOT) return;
  var UI = window.ShnukBootUI || { lift: function () {}, set: function () {}, done: function (cb) { if (cb) cb(); } };
  var T0 = performance.now();
  var MIN_MS = 1700;
  UI.lift();

  var items = [];
  function add(w, run) { items.push({ w: w, run: run }); }
  var total = 0, doneW = 0;
  function bump(w) { doneW += w; UI.set(doneW / total); }

  function loadCss(href) {
    return new Promise(function (res) {
      var l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = href;
      l.onload = res; l.onerror = res;
      document.head.appendChild(l);
    });
  }
  function loadScript(src) {
    return new Promise(function (res) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = res;
      document.body.appendChild(s);
    });
  }
  function loadImg(src, alts) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = res;
      im.onerror = function () {
        if (alts && alts.length) loadImg(alts[0], alts.slice(1)).then(res);
        else res();
      };
      im.src = src;
    });
  }
  function loadFont(spec) {
    if (document.fonts && document.fonts.load) return document.fonts.load(spec).catch(function () {});
    return Promise.resolve();
  }
  function warmVideo(src) {
    return new Promise(function (res) {
      var v = document.createElement('video');
      v.preload = 'metadata'; v.muted = true; v.playsInline = true;
      var t = setTimeout(res, 5000);
      v.addEventListener('loadedmetadata', function () { clearTimeout(t); res(); }, { once: true });
      v.addEventListener('error', function () { clearTimeout(t); res(); }, { once: true });
      v.src = src;
    });
  }

  /* ---------- ядро и программы: строго по порядку ---------- */
  add(14, function () {
    return loadCss('styles.css?v=' + Date.now())
      .then(function () { return loadScript('system.js?v=' + Date.now()); })
      .then(function () { return loadScript('app-files.js?v=' + Date.now()); })
      .then(function () { return loadScript('app-gallery.js?v=' + Date.now()); })
      .then(function () { return loadScript('app-settings.js?v=' + Date.now()); })
      .then(function () { return loadScript('app-rec.js?v=' + Date.now()); })
      .then(function () { return loadScript('app-world.js?v=' + Date.now()); });
  });

  /* ---------- картинки интерфейса, параллельно ---------- */
  ['logo.png', 'os-system.png', 'wall1.png', 'wall2.png',
    'files.png', 'photos.png', 'settings.png', 'rec.png', 'world.png',
    'apps.png', 'apps-dark.png'].forEach(function (src) {
    add(1, function () { return loadImg(src); });
  });

  /* в Яндекс.Браузере индикатор заряда не показывается — картинки не нужны */
  if (!window.__YANDEX) {
    ['battery-100.png', 'battery-90.png', 'battery-80.png', 'battery-50.png',
      'battery-30.png', 'battery-20.png', 'battery-10.png', 'battery-5.png'].forEach(function (src) {
      add(1, function () { return loadImg(src); });
    });
  }

  [1, 2, 3].forEach(function (n) {
    add(1, function () { return loadImg('wellcome-img' + n + '.png', ['wellcome-img' + n + '.jpg', 'wellcome-img' + n + '.webp']); });
  });

  /* ---------- шрифты ---------- */
  add(1, function () {
    return Promise.all([
      loadFont('400 16px Tektur'), loadFont('500 16px Tektur'),
      loadFont('600 16px Tektur'), loadFont('700 16px Tektur')
    ]);
  });
  add(1, function () {
    return Promise.all([loadFont('400 16px "Tektur Condensed"'), loadFont('700 16px "Tektur Condensed"')]);
  });
  add(1, function () {
    return Promise.all([
      loadFont('400 16px "Tektur SemiCondensed"'),
      loadFont('500 16px "Tektur SemiCondensed"'),
      loadFont('600 16px "Tektur SemiCondensed"'),
      loadFont('700 16px "Tektur SemiCondensed"')
    ]);
  });

  /* ---------- живые обои: прогрев метаданных ---------- */
  add(1, function () { return warmVideo('wall.mp4'); });
  add(1, function () { return warmVideo('wall-horizontal.mp4'); });

  total = items.reduce(function (a, b) { return a + b.w; }, 0);

  function reveal() {
    if (window.ShnukReveal) { window.ShnukReveal(); return; }
    var n = 0;
    var t = setInterval(function () {
      if (window.ShnukReveal) { clearInterval(t); window.ShnukReveal(); }
      else if (++n > 200) {
        clearInterval(t);
        window.ShnukFail('Система не готова', 'Ядро не ответило после загрузки ресурсов. Перезагрузите страницу.');
      }
    }, 50);
  }

  Promise.all(items.map(function (it) {
    return Promise.resolve()
      .then(it.run)
      .catch(function () {})
      .then(function () { bump(it.w); });
  })).then(function () {
    var wait = Math.max(0, MIN_MS - (performance.now() - T0));
    setTimeout(function () {
      if (!window.Shnuk || !window.Shnuk.boot) {
        window.ShnukFail('Ядро не загрузилось', 'Не найден system.js или одна из программ системы. Проверьте, что все файлы лежат рядом с index.html.');
        return;
      }
      window.Shnuk.boot();
      UI.done(reveal);
    }, wait);
  });
})();