// ============================================ //
// 账号切换（数据实例切换）
// --------------------------------------------
// 每个「账号」= 一套卡片数据。内置的 cardsData（data/zy_data.js）
// 是「默认账号」，不可删除；其余账号的数据单独保存：
//   · 本地新建的账号     → localStorage（键 PJSK_ACC_DATA_<id>）
//   · 扫描 data/ 得到的  → 直接加载 data/<文件>.js
// 当前账号、账号列表、每个账号各自的筛选条件都分别记忆。
// ============================================ //
;(function () {
  'use strict';

  var LS_ACCOUNTS = 'pjsk_accounts';        // [{id, name, source:'default'|'local'|'external', file}]
  var LS_CURRENT = 'pjsk_current_account';
  var LS_DATA_PREFIX = 'PJSK_ACC_DATA_';    // 本地账号的数据
  var LS_FILTER_PREFIX = 'PJSK_ACC_FILTER_'; // 每个账号独立的筛选状态 JSON

  // 只有改名后的账号才拿到独立筛选记忆，默认账号继续沿用原来的 URL/localStorage 逻辑
  var renameOverride = null;

  // ---------- 存储封装（隐私模式下 localStorage 可能抛异常） ----------
  function lsGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function lsSet(key, val) { try { localStorage.setItem(key, val); return true; } catch (e) { return false; } }
  function lsDel(key) { try { localStorage.removeItem(key); } catch (e) {} }

  function readJSON(key, fallback) {
    var raw = lsGet(key);
    if (!raw) return fallback;
    try { var v = JSON.parse(raw); return v == null ? fallback : v; } catch (e) { return fallback; }
  }

  // ---------- 账号列表 ----------
  /** 默认账号名：取 data/tyu 里序号最小的那份存档中记录的名字 */
  function defaultName() {
    var meta = window.PJSK_TYU_META;
    if (Array.isArray(meta) && meta.length && meta[0].name) return meta[0].name;
    return '默认账号';
  }

  function loadAccounts() {
    var list = readJSON(LS_ACCOUNTS, null);
    if (!Array.isArray(list) || !list.length) {
      list = [{ id: 'default', name: defaultName(), source: 'default' }];
      saveAccounts(list);
    }
    // 默认账号名始终以文件为准
    list.forEach(function (a) {
      if (a.id === 'default') a.name = defaultName();
    });
    if (!list.some(function (a) { return a.id === 'default'; })) {
      list.unshift({ id: 'default', name: '默认账号', source: 'default' });
      saveAccounts(list);
    }
    return list;
  }
  function saveAccounts(list) { lsSet(LS_ACCOUNTS, JSON.stringify(list)); }

  function currentId() {
    var id = lsGet(LS_CURRENT);
    var list = loadAccounts();
    if (!id || !list.some(function (a) { return a.id === id; })) id = 'default';
    return id;
  }
  function currentAccount(list) {
    list = list || loadAccounts();
    var id = currentId();
    return list.filter(function (a) { return a.id === id; })[0] || list[0];
  }

  // ---------- 数据校验 ----------
  function normalizeCard(c) {
    if (!c || typeof c !== 'object') return null;
    var card = {
      group: String(c.group || ''),
      character: String(c.character || ''),
      type: String(c.type || ''),
      attr: typeof c.attr === 'string' ? c.attr : '',
      card_name: String(c.card_name || ''),
      image: String(c.image || ''),
    };
    if (!card.card_name && !card.character) return null;
    return card;
  }
  function normalizeData(arr) {
    if (!Array.isArray(arr)) {
      // 兼容 {cardsData:[...]} / {cards:[...]} 之类的导出形态
      if (arr && typeof arr === 'object') arr = arr.cardsData || arr.cards || arr.data;
    }
    if (!Array.isArray(arr)) return null;
    // 空数组是合法的（新账号就是 0 张卡），必须原样返回 []
    if (arr.length === 0) return [];
    var out = arr.map(normalizeCard).filter(Boolean);
    return out.length ? out : null;
  }

  /** 从任意 JSON 对象里挖出卡片数组（支持直接数组、{cardsData}、带包裹的导出） */
  function pickCardsFromObject(obj, depth) {
    depth = depth || 0;
    var direct = normalizeData(obj);
    if (direct) return direct;
    if (obj && typeof obj === 'object' && depth < 3) {
      var keys = Object.keys(obj);
      for (var i = 0; i < keys.length; i++) {
        var v = obj[keys[i]];
        if (Array.isArray(v) || (v && typeof v === 'object')) {
          var got = pickCardsFromObject(v, depth + 1);
          if (got) return got;
        }
      }
    }
    return null;
  }

  /**
   * 解析一段 JS/JSON 文本，取出 cardsData。
   * 优先直接 JSON.parse；否则用 new Function 在伪沙箱里求「最后一个数组表达式」。
   * 只在用户主动导入本地文件时触发，不加载远端脚本。
   */
  /** 去掉注释（字符串里的 // 与 /* 不受影响），避免注释里的示例代码被当成真数据 */
  function stripComments(code) {
    var out = '';
    var i = 0;
    var n = code.length;
    var q = null;   // 当前字符串引号
    while (i < n) {
      var c = code[i];
      var d = code[i + 1];
      if (q) {
        out += c;
        if (c === '\\') { out += (d || ''); i += 2; continue; }
        if (c === q) q = null;
        i++;
        continue;
      }
      if (c === '"' || c === "'" || c === '`') { q = c; out += c; i++; continue; }
      if (c === '/' && d === '/') {           // 行注释
        while (i < n && code[i] !== '\n') i++;
        continue;
      }
      if (c === '/' && d === '*') {           // 块注释
        i += 2;
        while (i < n && !(code[i] === '*' && code[i + 1] === '/')) i++;
        i += 2;
        continue;
      }
      out += c;
      i++;
    }
    return out;
  }

  function parseCardsSource(rawText) {
    var text = String(rawText || '').replace(/^\uFEFF/, '');

    // 1) 纯 JSON
    try {
      var j = JSON.parse(text);
      var cards = pickCardsFromObject(j);
      if (cards) return cards;
    } catch (e) { /* 不是纯 JSON，继续 */ }

    // 2) 去掉注释后再找赋值（关键：文件头注释里常写着 const cardsData = [...] 这类示例）
    var code = stripComments(text);
    var re = /(?:cardsData|cards)\s*=\s*/g;
    var m;
    while ((m = re.exec(code))) {
      var expr = code.slice(m.index + m[0].length);
      // 只取到最外层数组结束：截掉第一个 '];' 之后的内容无妨，求值失败会继续尝试下一处
      var parsed = evalArrayExpr(expr);
      var cards2 = normalizeData(parsed);
      if (cards2) return cards2;
    }

    // 3) 兜底：试着直接执行整段代码，再从句法树以外找数组
    try {
      var fn = new Function(String(text).replace(/\bconst\b|\blet\b|\bvar\b/g, 'var') +
        '\n;return typeof cardsData !== "undefined" ? cardsData : null;');
      var got = normalizeData(fn());
      if (got) return got;
    } catch (e2) { /* 忽略 */ }

    return null;
  }

  function evalArrayExpr(expr) {
    try {
      // 去掉尾部的分号、注释；返回值即表达式结果
      var body = expr.replace(/;\s*$/,'');
      var fn = new Function('"use strict";return (' + body + ');');
      return fn();
    } catch (e) {
      return null;
    }
  }

  // ---------- 应用数据 ----------
  // zy_data.js 用 `const cardsData` 声明 —— 全局 const 不可重新赋值，
  // app.js 作用域内的指针也改不了。所以卡片源以 window.__pjskLiveData 为准，
  // app.js 的 render 阶段会优先读它（见 app.js 顶部 activeCards()）。
  var MIRROR = '__pjskLiveData';

  /**
   * 启动时建一层「活的镜像」：把当前的卡片数组挂在 window.__pjskLiveData，
   * 再由 app.js 的 render 阶段读取它 —— 这样即使 zy_data.js 用的是不可重赋值的
   * 全局 const，切换账号后也能立刻渲染新数据。
   */
  function installMirror() {
    // 给「默认账号」留一份初始数据快照（此时还没被任何切换动过）
    var initial = (typeof cardsData !== 'undefined') ? cardsData : window.cardsData;
    if (Array.isArray(initial)) window.__pjskDefaultData = initial.slice();

    // index.html 在 app.js 之前已经放好 window.__pjskLiveData，这里只做兜底
    if (!Array.isArray(window[MIRROR]) || !window[MIRROR].length) {
      var live = (typeof cardsData !== 'undefined') ? cardsData : window.cardsData;
      if (Array.isArray(live) && live.length) window[MIRROR] = live;
    }
  }

  /**
   * 就地替换数据数组的内容（splice 而非换引用）。
   * 原因：zy_data.js 的 const cardsData 与 window.__pjskLiveData 指向同一数组，
   * 改内容两边一起生效；而全局 const 不能重新赋值，换引用会直接抛 TypeError。
   */
  function applyCards(cards) {
    var live = window[MIRROR];
    if (Array.isArray(live)) {
      live.splice.apply(live, [0, live.length].concat(cards));
    } else {
      window[MIRROR] = cards.slice();
    }
    try { window[MIRROR + '_owner'] = currentId(); } catch (e) {}
    refreshView();
  }

  /** 让主页重新渲染（优先用 app.js 暴露的 refresh） */
  function refreshView() {
    if (typeof window.__pjskRender === 'function') { try { window.__pjskRender(); return; } catch (e) {} }
    // 兜底：切一次 group 下拉再还原，借 app.js 的 change 处理触发 refresh()
    var g = document.getElementById('groupFilter');
    if (g) {
      var v = g.value;
      g.dispatchEvent(new Event('change'));
      g.value = v;
      g.dispatchEvent(new Event('change'));
    }
  }

  // ---------- 每个账号独立的筛选记忆 ----------
  function saveFilterFor(id) {
    var q = document.getElementById('searchInput');
    if (!q) return;
    var st = {
      q: q.value,
      type: document.getElementById('typeFilter').value,
      group: document.getElementById('groupFilter').value,
      char: document.getElementById('characterFilter').value,
      attr: document.getElementById('attrFilter').value,
    };
    lsSet(LS_FILTER_PREFIX + id, JSON.stringify(st));
  }

  function restoreFilterFor(id, fallbackToDefault) {
    var st = readJSON(LS_FILTER_PREFIX + id, null);
    var q = document.getElementById('searchInput');
    if (!q) return;
    if (!st) {
      if (!fallbackToDefault) return false;
      st = { q: '', type: 'all', group: 'all', char: 'all', attr: 'all' };
    }
    q.value = st.q || '';
    var g = document.getElementById('groupFilter');
    g.value = st.group || 'all';
    g.dispatchEvent(new Event('change')); // 重建角色下拉
    document.getElementById('characterFilter').value = st.char || 'all';
    document.getElementById('typeFilter').value = st.type || 'all';
    document.getElementById('attrFilter').value = st.attr || 'all';
    refreshView();
    return true;
  }

  function hasOwnFilter(id) { return !!lsGet(LS_FILTER_PREFIX + id); }

  // ---------- 弹层 ----------
  var panel = null;

  function buildPanel() {
    panel = document.createElement('div');
    panel.id = 'account-panel';
    panel.className = 'account-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', '账号切换');
    panel.innerHTML =
      '<div class="acc-head">' +
        '<span class="acc-title">账号切换</span>' +
        '<button type="button" class="acc-close" aria-label="关闭">×</button>' +
      '</div>' +
      '<div class="acc-list" id="accList"></div>' +
      '<div class="acc-actions">' +
        '<button type="button" class="acc-btn acc-add" id="accAdd">新建账号</button>' +
        '<label class="acc-btn acc-import" for="accFile">导入文件</label>' +
        '<input type="file" id="accFile" accept=".tyu,.js,.json,.txt" hidden>' +
        '<button type="button" class="acc-btn acc-scan" id="accScan">扫描 data 目录</button>' +
      '</div>' +
      '<div class="acc-export-row">' +
        '<button type="button" class="acc-btn acc-export" id="accExport">保存为 .tyu</button>' +
        '<button type="button" class="acc-btn acc-persist" id="accPersist">存回 data 目录</button>' +
        '<button type="button" class="acc-btn acc-del" id="accDel">删除当前账号</button>' +
      '</div>' +
      '<p class="acc-tip">新建账号从 0 张卡片开始。点「保存为 .tyu」下载账号存档（内容是 JS，读取方式同 <code>.js</code>）；' +
      '若浏览器支持写文件，「存回 data 目录」会把它直接写进 <code>data/&lt;账号名&gt;.tyu</code>，放进仓库即可在别的设备上扫描到。</p>';
    document.body.appendChild(panel);

    panel.querySelector('.acc-close').addEventListener('click', closePanel);
    document.getElementById('accAdd').addEventListener('click', onAdd);
    document.getElementById('accScan').addEventListener('click', onScan);
    document.getElementById('accExport').addEventListener('click', onExport);
    var persistBtn = document.getElementById('accPersist');
    if (persistBtn) persistBtn.addEventListener('click', onPersist);
    document.getElementById('accDel').addEventListener('click', onDelete);
    document.getElementById('accFile').addEventListener('change', onFile);

    // 点空白处关闭
    document.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target)
          && !(e.target.closest && e.target.closest('#account-toggle'))) {
        closePanel();
      }
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
    });
  }

  function openPanel() {
    if (!panel) buildPanel();
    renderList();
    panel.classList.add('open');
    updateBadge();
  }
  function closePanel() { if (panel) panel.classList.remove('open'); }
  function togglePanel() { if (panel && panel.classList.contains('open')) closePanel(); else openPanel(); }

  function sourceTag(a) {
    if (a.source === 'default') return '内置';
    if (a.source === 'external') return 'data/' + (a.file || '');
    return '本地';
  }

  function renderList() {
    var list = loadAccounts();
    var cur = currentId();
    var wrap = document.getElementById('accList');
    wrap.innerHTML = '';
    list.forEach(function (a) {
      var count = '';
      try {
        var data = readAccountData(a);
        if (data) count = data.length + ' 张';
      } catch (e) {}
      var row = document.createElement('div');
      row.className = 'acc-row' + (a.id === cur ? ' active' : '');
      row.innerHTML =
        '<div class="acc-row-main">' +
          '<span class="acc-name">' + escHtml(a.name) + '</span>' +
          '<span class="acc-meta">' + escHtml(sourceTag(a)) + (count ? ' · ' + count : '') + '</span>' +
        '</div>' +
        '<button type="button" class="acc-rename" title="重命名">改名</button>' +
        (a.id === 'default' ? '' : '<button type="button" class="acc-remove" title="删除">×</button>');
      row.querySelector('.acc-row-main').addEventListener('click', function () { switchTo(a.id); });
      row.querySelector('.acc-rename').addEventListener('click', function (e) {
        e.stopPropagation();
        var name = prompt('账号名称', a.name);
        if (!name) return;
        renameAccount(a.id, name.trim());
      });
      var rm = row.querySelector('.acc-remove');
      if (rm) rm.addEventListener('click', function (e) {
        e.stopPropagation();
        removeAccount(a.id, false);
      });
      wrap.appendChild(row);
    });
    var delBtn = document.getElementById('accDel');
    if (delBtn) delBtn.disabled = (cur === 'default');
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- .tyu 账号文件 ----------
  // .tyu 本质是纯文本（内容是 JS），所以可以当 .js 直接加载；
  // 后缀换成 .tyu 只是标明「这是一份账号存档」，避免和 data/ 里的数据文件混在一起。
  function toTyu(name, cards) {
    // 账号名就存在文件里：页面启动时从这里读，而不是依赖 localStorage
    return '/* PJSK_LH_ACCOUNT\n' +
      JSON.stringify({ name: name, updated: new Date().toISOString() }, null, 2) + '\n' +
      '*/\n\n' +
      '// ============================================\n' +
      '// PJSK_LH 账号存档 · ' + name + '\n' +
      '// 内容是 JS：const cardsData = [...]，用 <script> 加载，读取方式与 .js 相同\n' +
      '// 账号名写在文件开头的 PJSK_LH_ACCOUNT 注释块里，改这里就等于改名\n' +
      '// ============================================\n\n' +
      'const cardsData = ' + JSON.stringify(cards || [], null, 2) + ';\n';
  }

  /** 从任意文本里取出 PJSK_LH_ACCOUNT 里的账号名 */
  function readNameFromText(text) {
    var m = String(text || '').match(/PJSK_LH_ACCOUNT[\s\S]*?"name"\s*:\s*"([^"]*)"/);
    return m ? m[1] : '';
  }

  /** 取某个 .tyu 文件的账号名（同步读，失败返回空串） */
  function readFileName(file) {
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', 'data/tyu/' + file, false);
      xhr.send();
      return readNameFromText(xhr.responseText);
    } catch (e) { return ''; }
  }

  /** 保存（下载）指定账号为 .tyu 文件 */
  function saveAccountFile(acc) {
    if (!acc) return;
    var cards = readAccountData(acc) || [];
    var blob = new Blob([toTyu(acc.name, cards)], { type: 'text/javascript;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = accountFileName(acc);
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /** 把一个账号的数据同步保存到 data/<file>.tyu（仅当浏览器允许写文件时） */
  /** 账号名 -> data 目录下的 .tyu 文件名 */
  function accountFileName(acc) {
    if (acc.file) return acc.file;
    return acc.name.replace(/[\\/:*?"<>|\s]+/g, '_') + '.tyu';
  }

  function saveAccountToData(acc, cardList) {
    if (!acc) return false;
    try {
      var fs = window.PJSKFileSystem;
      if (!fs || !fs.write) return false;
      fs.write('data/tyu/' + accountFileName(acc), toTyu(acc.name, cardList));
      return true;
    } catch (e) { return false; }
  }

  // ---------- 读取某个账号的数据 ----------
  /** 存档型账号（带 file）重新读一遍文件里的名字 */
  function refreshName(acc) {
    if (!acc || !acc.file) return acc;
    var n = readFileName(acc.file);
    if (n) acc.name = n;
    return acc;
  }

  function readAccountData(a) {
    if (a.source === 'default') {
      // 默认账号 = data/ 目录里序号最小的那个 .tyu（启动时已加载到 window.__pjskLiveData）
      if (window.__pjskDefaultData) return window.__pjskDefaultData;
      return normalizeData(window.__pjskLiveData || []);
    }
    if (a.source === 'local') {
      var raw = lsGet(LS_DATA_PREFIX + a.id);
      if (raw === null) return null;
      var parsed = normalizeData(JSON.parse(raw));
      return parsed === null ? [] : parsed;
    }
    if (a.source === 'external') {
      // 提前加载时缓存在内存里
      return window.__pjskExtData && window.__pjskExtData[a.id] ? window.__pjskExtData[a.id] : null;
    }
    return null;
  }

  // ---------- 切换 ----------
  function switchTo(id) {
    var prev = currentId();
    if (prev !== id) saveFilterFor(prev);

    var list = loadAccounts();
    var acc = list.filter(function (a) { return a.id === id; })[0];
    if (!acc) return;

    var data;
    if (acc.source === 'external') {
      data = readAccountData(acc);
      if (!data) {
        // 还没加载过：动态插入 <script> 读取 data/<file>
        loadExternalScript(acc, function (ok) {
          if (!ok) { alert('加载 ' + acc.file + ' 失败'); return; }
          finishSwitch(acc, currentId(), list);
        });
        return;
      }
    } else {
      data = readAccountData(acc);
    }
    if (!data) { alert('该账号数据不存在或已损坏'); return; } // [] 是合法的空账号
    finishSwitch(acc, prev, list, data);
  }

  function finishSwitch(acc, prev, list, presetData) {
    var data = presetData || readAccountData(acc);
    if (!data) return;
    lsSet(LS_CURRENT, acc.id);
    applyCards(data);
    updateBadge();
    var restored = restoreFilterFor(acc.id, acc.id === 'default');
    if (!restored) {
      // 新账号：清空筛选，从干净的状态开始看
      var q = document.getElementById('searchInput');
      if (q) { q.value = ''; }
      var g = document.getElementById('groupFilter');
      if (g) { g.value = 'all'; g.dispatchEvent(new Event('change')); }
      ['typeFilter', 'attrFilter', 'characterFilter'].forEach(function (k) {
        var el = document.getElementById(k);
        if (el) el.value = 'all';
      });
      refreshView();
    }
    updateBadge();
    updateExportGuard(list);
    if (panel && panel.classList.contains('open')) renderList();
  }

  function loadExternalScript(acc, cb) {
    var s = document.createElement('script');
    var q = new URLSearchParams(location.search).get('t');
    s.src = 'data/' + acc.file + (q ? '?t=' + encodeURIComponent(q) : '');
    s.onload = function () {
      var d = normalizeData(typeof cardsData !== 'undefined' ? cardsData : window.cardsData);
      if (!d) d = pickCardsFromObject(window);
      if (d) {
        window.__pjskExtData = window.__pjskExtData || {};
        window.__pjskExtData[acc.id] = d;
        cb(true);
      } else cb(false);
    };
    s.onerror = function () { cb(false); };
    document.head.appendChild(s);
  }

  // ---------- 新建 / 导入 / 导出 / 删除 / 改名 ----------
  function uid() { return 'acc_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function onAdd() {
    var name = prompt('新账号名称', '我的收藏 ' + (loadAccounts().length));
    if (!name) return;
    var list = loadAccounts();
    var acc = { id: uid(), name: name.trim(), source: 'local' };
    list.push(acc);
    saveAccounts(list);
    // 新账号从「零张卡片」开始：不复制任何数据，收卡后再「保存数据」
    lsSet(LS_DATA_PREFIX + acc.id, '[]');
    renderList();
    switchTo(acc.id);
  }

  function addFromCards(name, cards, source, file) {
    var list = loadAccounts();
    var acc = { id: uid(), name: name, source: source || 'local' };
    if (file) acc.file = file;
    list.push(acc);
    saveAccounts(list);
    if (source === 'local') lsSet(LS_DATA_PREFIX + acc.id, JSON.stringify(cards));
    else { window.__pjskExtData = window.__pjskExtData || {}; window.__pjskExtData[acc.id] = cards; }
    renderList();
    switchTo(acc.id);
  }

  function onFile(e) {
    var f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      var cards = parseCardsSource(reader.result);
      if (!cards) { alert('没能从文件中识别出卡片数据。\n请确认文件内有 cardsData 数组。'); return; }
      var isTyu = /\.tyu$/i.test(f.name);
      // .tyu 优先用文件里记录的账号名，没有才退回文件名
      var name = (isTyu && readNameFromText(reader.result)) || f.name.replace(/\.(tyu|js|json|txt)$/i, '');
      if (!confirm('识别到 ' + cards.length + ' 张卡片，导入为账号「' + name + '」？')) return;
      // .tyu 导入的账号记住来源文件名，方便再导回到 data/ 里
      addFromCards(name, cards, isTyu ? 'external' : 'local', isTyu ? f.name : null);
    };
    reader.readAsText(f, 'utf-8');
  }

  /** 扫描 data 目录：探测 zy_data2.js、zy_data3.js …… 是否存在 */
  function onScan() {
    var list = loadAccounts();
    var found = [];
    // 优先扫 .tyu（每个账号一个文件），同时兼容旧的 zy_dataN.js
    var names = (window.PJSK_TYU_FILES || []).concat(window.PJSK_ACCOUNT_FILES || []);
    for (var n = 1; n <= 10; n++) names.push(n + '.tyu');
    var pending = names.length;
    names.forEach(function (file) {
      var s = document.createElement('script');
      s.src = (/\.tyu$/i.test(file) ? 'data/tyu/' : 'data/') + file;
      s.onload = function () {
        var d = pickCardsFromObject(window.cardsData) || pickCardsFromObject(window);
        if (d && !list.some(function (a) { return a.file === file; })) {
          found.push({ file: file, cards: d });
        }
        done();
      };
      s.onerror = done;
      document.head.appendChild(s);
      function done() { if (--pending === 0) finish(); }
    });

    function finish() {
      if (!found.length) {
        alert('data/tyu/ 里没有发现新的账号存档。\n\n想加账号：把 xxx.tyu 放进 data/tyu/ 后再点扫描，\n或直接用「导入文件」。');
        return;
      }
      found.forEach(function (f) {
        var nm = /\.tyu$/i.test(f.file) ? (readFileName(f.file) || f.file.replace(/\.tyu$/i, '')) : f.file.replace(/\.js$/i, '');
        addFromCards(nm, f.cards, 'external', f.file);
      });
      alert('已添加 ' + found.length + ' 个账号。');
    }
  }

  /** 「保存为 .tyu」：下载账号存档；能写文件的话同时更新 data/<file> */
  function onExport() {
    var acc = currentAccount();
    if (!acc) return;
    var cards = readAccountData(acc) || [];
    var wrote = saveAccountToData(acc, cards);
    saveAccountFile(acc);  // 下载存档（每个账号一个 .tyu）
    if (!wrote) {
      // 浏览器不能直接写文件时的提示（真机 / GitHub Pages 都是这种情况）
      console.info('[账号] 已下载 .tyu；如需长期保存，把它放进 data/ 目录即可被「扫描 data 目录」发现。');
    }
  }

  /** 「存回 data 目录」：仅浏览器支持文件写入时有效，否则给下载 */
  function onPersist() {
    var acc = currentAccount();
    if (!acc) return;
    var cards = readAccountData(acc) || [];
    if (saveAccountToData(acc, cards)) {
      alert('已写入 data/tyu/' + accountFileName(acc) + '\n提交这个文件到仓库即可在别的设备上使用。');
    } else {
      alert('当前浏览器不允许网页直接写文件。\n已改为下载 .tyu，把它放进项目的 data/ 目录即可。');
      saveAccountFile(acc);
    }
  }

  function onDelete() {
    var acc = currentAccount();
    if (acc.id === 'default') return;
    removeAccount(acc.id, true);
  }

  function removeAccount(id, switchAway) {
    var list = loadAccounts();
    var acc = list.filter(function (a) { return a.id === id; })[0];
    if (!acc || acc.id === 'default') return;
    if (!confirm('删除账号「' + acc.name + '」？该账号的数据将一并清除，无法恢复。')) return;
    saveAccounts(list.filter(function (a) { return a.id !== id; }));
    lsDel(LS_DATA_PREFIX + id);
    lsDel(LS_FILTER_PREFIX + id);
    if (window.__pjskExtData) delete window.__pjskExtData[id];
    if (lsGet(LS_CURRENT) === id) {
      // 删的就是当前账号（不管从列表还是底部按钮触发），一律回落到默认账号
      lsSet(LS_CURRENT, 'default');
      switchTo('default');
    } else {
      renderList();
    }
    updateBadge();
    if (panel && panel.classList.contains('open')) renderList();
  }

  function renameAccount(id, name) {
    if (!name) return;
    var list = loadAccounts();
    var target = null;
    list.forEach(function (a) { if (a.id === id) { a.name = name; target = a; } });
    saveAccounts(list);
    renderList();
    updateBadge();

    // 存档型账号：把新名字写回 .tyu 的 PJSK_LH_ACCOUNT 块（浏览器允许写文件时）；
    // 否则提示用户保存为新文件，避免界面名与文件里的名字不一致
    if (target && target.file) {
      var wrote = false;
      try {
        var fs = window.PJSKFileSystem;
        if (fs && fs.write) {
          fs.write('data/tyu/' + target.file, toTyu(name, readAccountData(target) || []));
          wrote = true;
        }
      } catch (e) {}
      if (!wrote) {
        console.info('[账号] 已改名。存档文件 data/tyu/' + target.file +
          ' 内的账号名仍为旧值，可点「保存为 .tyu」导出新名字的存档。');
      }
    }
  }

  // ---------- 顶部按钮 / 角标 ----------
  function updateBadge() {
    var btn = document.getElementById('account-toggle');
    if (!btn) return;
    var acc = currentAccount();
    var nameEl = btn.querySelector('.acc-toggle-name');
    if (nameEl) nameEl.textContent = acc.name;
    btn.title = '当前账号：' + acc.name;
  }

  function updateExportGuard(list) { /* 预留：外部账号不可删除时的按钮态 */ }

  function buildToggle() {
    var btn = document.createElement('button');
    btn.id = 'account-toggle';
    btn.type = 'button';
    btn.className = 'account-toggle';
    btn.innerHTML =
      '<svg class="acc-avatar" viewBox="0 0 24 24" aria-hidden="true">' +
        '<circle cx="12" cy="8.2" r="3.8"/>' +
        '<path d="M4 20c0-4.4 3.6-6.6 8-6.6s8 2.2 8 6.6"/>' +
      '</svg>' +
      '<span class="acc-toggle-name"></span>' +
      '<svg class="acc-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    document.body.appendChild(btn);
    btn.addEventListener('click', togglePanel);
    updateBadge();
  }

  // ---------- 启动 ----------
  function boot() {
    installMirror();
    buildToggle();

    // 若上次停在非默认账号，启动时自动切回去
    // 启动时把存档型账号的名字刷新一遍（以文件里的为准）
    (loadAccounts() || []).forEach(function (a) {
      if (a.file) { var n = readFileName(a.file); if (n && n !== a.name) a.name = n; }
    });
    saveAccounts(loadAccounts());
    var id = currentId();
    if (id !== 'default') {
      var acc = currentAccount();
      if (acc) switchTo(id);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  // 对外暴露，便于调试 / 其他页面联动
  window.PJSKAccount = {
    list: loadAccounts,
    current: currentAccount,
    switchTo: switchTo,
    open: openPanel,
    parse: parseCardsSource,
  };
})();
