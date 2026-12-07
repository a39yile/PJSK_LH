// ============================================ //
// 统计页（#stats）
// --------------------------------------------
// 所有数字都从当前账号的卡片数据实时统计，不写死任何数量。
// 数据源：window.__pjskActiveCards()（账号切换后自动跟随）
// 触发：切到统计页、主页筛选变化、账号切换、点「刷新数据」
// ============================================ //
;(function () {
  'use strict';

  var GROUP_COLORS = {
    'Leo/need': '#4455DD',
    'MORE MORE JUMP!': '#88DD44',
    'Vivid BAD SQUAD': '#EE1166',
    'Wonderlands×Showtime': '#FF9900',
    '25时，在Nightcord见': '#884499',
    'Virtual Singers': '#33CCBB',
  };
  /**
   * 角色代表色：直接取自 pjsk.moe 角色页的 MD3 配色种子
   * （character/N/ 页面的 data-seed 与 md3 色板 --md-sys-color-primary）
   * 键为 pjsk.moe 角色编号，值为 [浅色, 深色] 两套主色。
   */
  var CHAR_SEED = {
    1: ['#0076ac', '#33aaff'], 2: ['#836e00', '#ffdd44'],
    3: ['#c14547', '#ee6666'], 4: ['#637800', '#bbdd22'],
    5: ['#8f674b', '#ffccaa'], 6: ['#3f74a2', '#99ccff'],
    7: ['#a05978', '#ffaacc'], 8: ['#207d6f', '#99eedd'],
    9: ['#c6396d', '#ff6699'], 10: ['#007a91', '#00bbdd'],
    11: ['#ba4f00', '#ff7722'], 12: ['#0070d0', '#3a91f9'],
    13: ['#916900', '#ffbb00'], 14: ['#c4358a', '#ff66bb'],
    15: ['#008054', '#33dd99'], 16: ['#8959bb', '#bb88ee'],
    17: ['#a75576', '#cd7598'], 18: ['#6969ab', '#8a8ace'],
    19: ['#876a4c', '#ccaa88'], 20: ['#8e6281', '#ddaacc'],
    21: ['#007e72', '#33ccbb'], 22: ['#896c00', '#ffcc11'],
    23: ['#7a7100', '#ffee11'], 24: ['#97606f', '#ffbbcc'],
    25: ['#cc383a', '#fa5957'], 26: ['#3366cc', '#5f8df5'],
  };

  var ATTR_COLORS = {
    cool: '#4A9BE8', cute: '#FF7BAC', happy: '#FFB92E',
    mysterious: '#A56BE0', pure: '#37D68A',
  };
  var ATTR_LABELS = {
    cool: 'Cool', cute: 'Cute', happy: 'Happy', mysterious: 'Mysterious', pure: 'Pure',
  };
  var TYPE_COLORS = ['#3482ff', '#ff8a00', '#e52e71', '#00c1b5', '#9d50bb', '#88dd44', '#f2b705'];
  var FALLBACK_COLOR = '#8a8f99';
  var scope = 'all';        // 'all' = 全部数据；'filtered' = 当前筛选结果
  var charsExpanded = false; // 角色统计是否展开全部

  /** 角色与团队的对应关系（官方色板里没收录的角色回退用团队色） */
  var CHAR_TEAM = {
    'Leo/need': ['星乃一歌', '天马咲希', '望月穗波', '日野森志步'],
    'MORE MORE JUMP!': ['花里实乃理', '桐谷遥', '桃井爱莉', '日野森雫'],
    'Vivid BAD SQUAD': ['小豆泽心羽', '白石杏', '东云彰人', '青柳冬弥'],
    'Wonderlands×Showtime': ['天马司', '凤笑梦', '草薙宁宁', '神代类'],
    '25时，在Nightcord见': ['宵崎奏', '朝比奈真冬', '东云绘名', '晓山瑞希'],
    'Virtual Singers': ['初音未来', '镜音铃', '镜音连', '巡音流歌', 'MEIKO', 'KAITO'],
  };
  /** pjsk.moe 的角色编号顺序：1-4 Leo/need，5-8 MMJ，9-12 VBS，13-16 WxS，17-20 25时，21-26 VS */
  var CHAR_IDS = [
    '星乃一歌', '天马咲希', '望月穗波', '日野森志步',
    '花里实乃理', '桐谷遥', '桃井爱莉', '日野森雫',
    '小豆泽心羽', '白石杏', '东云彰人', '青柳冬弥',
    '天马司', '凤笑梦', '草薙宁宁', '神代类',
    '宵崎奏', '朝比奈真冬', '东云绘名', '晓山瑞希',
    '初音未来', '镜音铃', '镜音连', '巡音流歌', 'MEIKO', 'KAITO',
  ];
  var _charIdMap = null;
  function charId(name) {
    if (!_charIdMap) {
      _charIdMap = {};
      CHAR_IDS.forEach(function (n, i) { _charIdMap[n] = i + 1; });
    }
    return _charIdMap[name] || 0;
  }

  /** 角色代表色：优先用官方色板，未收录的角色回退到团队主题色 */
  function characterColor(name) {
    var id = charId(name);
    if (id && CHAR_SEED[id]) return 'var(--char-color-' + id + ')';
    var team = null;
    for (var t in CHAR_TEAM) { if (CHAR_TEAM[t].indexOf(name) > -1) { team = t; break; } }
    return team ? GROUP_COLORS[team] : FALLBACK_COLOR;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /** 计数并按数量降序 */
  function countBy(cards, keyFn) {
    var map = {};
    var order = [];
    cards.forEach(function (c) {
      var k = keyFn(c);
      if (k == null || k === '') return;
      if (!map[k]) { map[k] = 0; order.push(k); }
      map[k]++;
    });
    return order.map(function (k) { return { key: k, count: map[k] }; })
      .sort(function (a, b) { return b.count - a.count || String(a.key).localeCompare(String(b.key)); });
  }

  /** 渲染一组横向占比条 */
  function renderBars(el, rows, total, opts) {
    if (!el) return;
    opts = opts || {};
    if (!rows.length) {
      el.innerHTML = '<p class="stats-empty">暂无数据</p>';
      return;
    }
    var max = rows[0].count || 1;
    el.innerHTML = rows.map(function (r, i) {
      var color = opts.color ? opts.color(r, i) : FALLBACK_COLOR;
      var label = opts.label ? opts.label(r) : r.key;
      // 长度按「相对第一名」画，读数更直观；同时给出占比
      var pct = total ? Math.round(r.count / total * 1000) / 10 : 0;
      var width = Math.max(6, Math.round(r.count / max * 100));
      return '<div class="stats-bar-row">' +
          '<span class="stats-bar-label" title="' + esc(label) + '">' + esc(label) + '</span>' +
          '<span class="stats-bar-track">' +
            '<i style="width:' + width + '%;background:' + color + '"></i>' +
          '</span>' +
          '<span class="stats-bar-num"><b>' + r.count + '</b><em>' + pct + '%</em></span>' +
        '</div>';
    }).join('');
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  /** 按当前范围取卡片：全部 / 当前筛选结果 */
  function cardsInScope() {
    var getAll = window.__pjskActiveCards;
    var all = typeof getAll === 'function' ? getAll() : (window.__pjskLiveData || []);
    if (!Array.isArray(all)) all = [];
    if (scope === 'filtered' && typeof window.__pjskFilteredCards === 'function') {
      var f = window.__pjskFilteredCards();
      if (Array.isArray(f)) return { cards: f, total: all.length };
    }
    return { cards: all, total: all.length };
  }

  function render() {
    var box = cardsInScope();
    var cards = box.cards;
    var grandTotal = box.total;
    if (!Array.isArray(cards)) cards = [];
    var dataGroups = window.__pjskDataGroups || function (list) {
      var seen = {}, out = [];
      (list || []).forEach(function (c) { if (!seen[c.group]) { seen[c.group] = 1; out.push(c.group); } });
      return out;
    };
    var total = cards.length;

    // 顶部：总数 + 概览
    setText('statsTotal', total);
    setText('statsScopeTag', scope === 'filtered' ? '当前筛选' : '全部');
    setText('statsScopeHint', scope === 'filtered'
      ? '基于当前筛选的 ' + total + ' 张卡片统计'
      : '基于全部 ' + grandTotal + ' 张卡片统计');
    var typeKinds = countBy(cards, function (c) { return c.type; }).length;
    var charKinds = countBy(cards, function (c) { return c.character; }).length;
    setText('statsSummary',
      dataGroups(cards).length + ' 个团体 · ' + charKinds + ' 位角色 · ' + typeKinds + ' 种卡型');

    // 团队分布：按 app.js 的固定顺序，颜色用团队主题色
    var order = dataGroups(cards);
    var counts = {};
    cards.forEach(function (c) { counts[c.group] = (counts[c.group] || 0) + 1; });
    var groupRows = order.map(function (g) { return { key: g, count: counts[g] || 0 }; })
      .sort(function (a, b) { return b.count - a.count; });
    renderBars(document.getElementById('statsGroups'), groupRows, total, {
      color: function (r) { return GROUP_COLORS[r.key] || FALLBACK_COLOR; },
    });

    // 卡牌类型
    var typeRows = countBy(cards, function (c) { return c.type || '未分类'; });
    renderBars(document.getElementById('statsTypes'), typeRows, total, {
      color: function (r, i) { return TYPE_COLORS[i % TYPE_COLORS.length]; },
    });

    // 属性
    var attrRows = countBy(cards, function (c) { return c.attr || ''; });
    attrRows = attrRows.map(function (r) {
      return { key: r.key, count: r.count, label: ATTR_LABELS[r.key] || (r.key || '待填写') };
    });
    renderBars(document.getElementById('statsAttrs'), attrRows, total, {
      color: function (r) { return ATTR_COLORS[r.key] || FALLBACK_COLOR; },
      label: function (r) { return r.label; },
    });

    // 角色：默认只显示前 5 名，可展开全部；每人用其代表色
    var charRows = countBy(cards, function (c) { return c.character || '未填写'; });
    var charBox = document.getElementById('statsChars');
    var TOP = 5;
    var shown = charsExpanded ? charRows : charRows.slice(0, TOP);
    renderBars(charBox, shown, total, {
      color: function (r) { return characterColor(r.key); },
    });

    // 折叠按钮：只在超过 5 位角色时出现
    var rest = charRows.length - TOP;
    if (charBox && rest > 0) {
      charBox.insertAdjacentHTML('beforeend',
        '<button type="button" class="stats-toggle" id="charsToggle">' +
        (charsExpanded ? '收起' : '展开全部 ' + charRows.length + ' 位角色') +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
        '</button>');
      var btn = document.getElementById('charsToggle');
      if (btn) {
        btn.classList.toggle('open', charsExpanded);
        btn.addEventListener('click', function () {
          charsExpanded = !charsExpanded;
          render();
          // 展开后按钮保持在视野内
          var again = document.getElementById('charsToggle');
          if (again && again.scrollIntoView) again.scrollIntoView({ block: 'nearest' });
        });
      }
    }
  }

  function bindScope() {
    var bar = document.getElementById('statsScope');
    if (!bar) return;
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.stats-scope-btn');
      if (!b) return;
      scope = b.dataset.scope;
      bar.querySelectorAll('.stats-scope-btn').forEach(function (x) {
        x.classList.toggle('active', x === b);
      });
      render();
    });
  }

  window.__pjskRenderStats = render;

  // 首次进入统计页时渲染一次
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { bindScope(); render(); });
  } else {
    bindScope();
    render();
  }
})();
