// ============================================
// 启动时加载账号存档
// --------------------------------------------
// 约定：每个账号一个 .tyu 文件，放在 data/tyu/ 目录，文件名用数字编号。
// 打开页面时按「数字从小到大」依次尝试加载，第一个加载成功的作为
// 默认账号（1.tyu → 2.tyu → 3.tyu → …）。
// .tyu 内容就是 JS（const cardsData = [...]），用 <script> 加载即可。
// ============================================
;(function () {
  'use strict';

  var DIR = 'data/tyu/';   // 账号存档目录
  var MAX = 10;      // 最多往上探的编号
  var GAP = 3;       // 连续这么多个编号都不存在就停止探测（有 3.tyu 但缺 2.tyu 也能找到）
  var misses = 0;
  var loaded = [];   // 成功加载到的 [{file, cards}]

  function loadOne(file, done) {
    var probe = document.createElement('script');
    probe.src = DIR + file;
    probe.async = false;
    probe.onload = function () {
      // 每个 .tyu 都是 `const cardsData`，会覆盖前一个的全局绑定，
      // 所以加载完立刻把结果抓下来保存，再继续下一个
      try {
        var cards = normalizeCards(window.cardsData);
        if (cards) loaded.push({ file: file, cards: cards });
      } catch (e) {}
      probe.remove();
      done();
    };
    probe.onerror = function () { probe.remove(); done(); };
    document.head.appendChild(probe);
  }

  /** 从 .tyu 文本里读账号名（形如 /* PJSK_LH_ACCOUNT { "name": "..." } *\/） */
  function readNameFromText(text) {
    var m = String(text || '').match(/PJSK_LH_ACCOUNT[\s\S]*?"name"\s*:\s*"([^"]*)"/);
    return m ? m[1] : '';
  }

  /** 同步读取某个 .tyu 的全文（用于取元数据，失败返回空串） */
  function readFileText(file) {
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', DIR + file, false);
      xhr.send();
      return xhr.responseText || '';
    } catch (e) { return ''; }
  }

  function normalizeCards(arr) {
    if (!Array.isArray(arr)) return null;
    if (!arr.length) return [];
    return arr.filter(function (c) { return c && (c.card_name || c.character); });
  }

  var i = 1;
  function syncLoad1() {
    // 同步加载 1.tyu：用 <script> 标签（不是 async），加载完立刻从 cardsData 取数。
    // 这样不依赖正则解析，也不会受数组里含分号/注释影响。
    try {
      var script = document.createElement('script');
      script.src = DIR + '1.tyu?sync=' + Date.now();
      document.head.appendChild(script);
      script.remove();
      if (typeof cardsData !== 'undefined' && Array.isArray(cardsData) && cardsData.length) {
        var cards = normalizeCards(cardsData);
        loaded.push({ file: '1.tyu', cards: cards, name: readNameFromText(readFileText('1.tyu')) });
        window.__pjskLiveData = cards.slice();
        window.__pjskDefaultData = cards;
      }
    } catch (e) { /* 交给后面的异步探测 */ }
  }

  function pre() {
    syncLoad1();
    i = 2;   // 1 号已经处理过，从 2 号继续
    next();
  }

  function next() {
    if (i > MAX || misses >= GAP) return finish();
    var file = i + '.tyu';
    i++;
    var before = loaded.length;
    loadOne(file, function () {
      if (loaded.length === before) misses++; else misses = 0;
      next();
    });
  }

  pre();

  function finish() {
    // 补全元数据：序号 + 账号名（取不到就用文件名）
    loaded.forEach(function (x) {
      x.order = parseInt(String(x.file).replace(/\D/g, ''), 10) || 999;
      if (!x.name) x.name = readNameFromText(readFileText(x.file)) || x.file.replace(/\.tyu$/i, '');
    });
    loaded.sort(function (a, b) { return a.order - b.order; });
    if (!loaded.length) {
      console.warn('[账号] data/tyu/ 目录下没有找到 1.tyu … ' + (MAX - 1) + '.tyu');
      return;
    }
    // 默认账号用序号最小的那份
    window.__pjskDefaultData = loaded[0].cards;
    window.__pjskLiveData = loaded[0].cards.slice();
    window.PJSK_TYU_FILES = loaded.map(function (x) { return x.file; });
    window.__pjskLoadedAccounts = loaded;
    window.PJSK_TYU_META = loaded.map(function (x) { return { file: x.file, name: x.name, count: x.cards.length }; });
  }
})();
