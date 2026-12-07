// ============================================ //
// COUI 风格筛选控件（不用原生 select）
// --------------------------------------------
// · 四个筛选器全是自绘按钮，点开弹出白卡浮层（下拉 listbox）
// · 支持键盘：↑↓ 移动、Enter/空格 选中、Esc 关闭、Tab 切换
// · 团队一变，角色列表按 app.js 的 CONFIG.teamCharacters 重建
// · 状态存在各控件实例里；app.js 通过 window.PJSKFilters / 隐藏 input 读写
// ============================================ //
;(function () {
  'use strict';

  var CHECK_SVG = '<svg class="cf-check" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M4.5 12.5l5 5 10-11"/></svg>';
  var CARET_SVG = '<svg class="cf-caret" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M6 9l6 6 6-6"/></svg>';

  var instances = {};
  var openInstance = null;
  var uid = 0;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function buildFilter(opts) {
    var key = opts.key;
    var f = {
      key: key,
      label: opts.label,
      options: opts.options || [],
      value: opts.value || 'all',
      onChange: opts.onChange || function () {},
      activeIndex: 0
    };

    var root = document.createElement('div');
    root.className = 'cf';
    root.innerHTML =
      '<button type="button" class="cf-trigger" aria-haspopup="listbox" aria-expanded="false">' +
        '<img class="cf-trigger-icon" alt="" hidden>' +
        '<span class="cf-value"></span>' + CARET_SVG +
      '</button>' +
      '<div class="cf-pop" role="listbox" tabindex="-1"></div>' +
      // 兼容层：app.js 仍按 id 读写 value
      '<input type="hidden" id="' + key + 'Filter" value="' + esc(f.value) + '">';

    f.root = root;
    f.trigger = root.querySelector('.cf-trigger');
    f.valueEl = root.querySelector('.cf-value');
    f.pop = root.querySelector('.cf-pop');
    f.hidden = root.querySelector('input[type=hidden]');
    f.triggerIcon = root.querySelector('.cf-trigger-icon');

    f.renderOptions = function () {
      f.pop.innerHTML = '';
      var head = document.createElement('div');
      head.className = 'cf-pop-head';
      head.textContent = f.label;
      f.pop.appendChild(head);
      f.options.forEach(function (opt) {
        var row = document.createElement('div');
        row.className = 'cf-opt' + (opt.value === f.value ? ' selected' : '');
        row.dataset.value = opt.value;
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', opt.value === f.value ? 'true' : 'false');
        row.innerHTML =
          (opt.icon ? '<img class="cf-opt-icon" src="' + esc(opt.icon) + '" alt="" loading="lazy" ' +
            'onerror="this.style.display=\'none\'">' : '') +
          '<span class="cf-opt-label">' + esc(opt.label) + '</span>' +
          (opt.desc ? '<span class="cf-opt-desc">' + esc(opt.desc) + '</span>' : '') +
          CHECK_SVG;
        f.pop.appendChild(row);
      });
      var idx = -1;
      for (var i = 0; i < f.options.length; i++) if (f.options[i].value === f.value) idx = i;
      f.activeIndex = idx < 0 ? 0 : idx;
      f.paintActive();
    };

    f.paintActive = function () {
      var items = f.pop.querySelectorAll('.cf-opt');
      for (var i = 0; i < items.length; i++) items[i].classList.toggle('active', i === f.activeIndex);
      var cur = items[f.activeIndex];
      if (cur) cur.scrollIntoView({ block: 'nearest' });
    };

    f.renderValue = function () {
      var cur = null;
      for (var i = 0; i < f.options.length; i++) if (f.options[i].value === f.value) cur = f.options[i];
      f.valueEl.textContent = cur ? cur.label : f.label;
      f.root.classList.toggle('has-value', f.value !== 'all');
      f.hidden.value = f.value;
      // 触发器左侧显示当前选中项的图标
      if (cur && cur.icon) {
        f.triggerIcon.src = cur.icon;
        f.triggerIcon.hidden = false;
      } else {
        f.triggerIcon.hidden = true;
        f.triggerIcon.removeAttribute('src');
      }
      // 通知外部刷新「筛选」按钮上的计数
      if (typeof api.onStateChange === 'function') api.onStateChange();
    };

    f.set = function (value, fire) {
      var ok = false;
      for (var i = 0; i < f.options.length; i++) if (f.options[i].value === value) ok = true;
      if (!ok) value = 'all';
      var changed = value !== f.value;
      f.value = value;
      f.renderOptions();
      f.renderValue();
      if (fire && changed) f.onChange(value);
    };

    f.setOptions = function (list) {
      f.options = list;
      f.set(f.value, false);
    };

    // 展开后渲染选项列表（面板内浮层显示，不改变面板尺寸）
    f.open = function () {
      if (openInstance && openInstance !== f) openInstance.close(false);
      openInstance = f;
      f.root.classList.add('open');
      f.trigger.setAttribute('aria-expanded', 'true');
      f.renderOptions();
    };

    f.close = function (focusBack) {
      f.root.classList.remove('open');
      f.trigger.setAttribute('aria-expanded', 'false');
      if (openInstance === f) openInstance = null;
      if (focusBack) f.trigger.focus({ preventScroll: true });
    };

    f.toggle = function () {
      if (f.root.classList.contains('open')) f.close(false);
      else f.open();
    };

    /**
     * 弹层定位：
     *  · 默认左对齐触发器
     *  · 触发器靠右（右列）时改为右对齐，避免弹层伸出屏幕
     *  · 触发器在页面上半屏则向下展开，否则向上展开（高亮长列表在底部也能看全）
     */
    f.fixPosition = function () {
      var r = f.root.getBoundingClientRect();
      var gap = 12;
      var vw = document.documentElement.clientWidth || window.innerWidth;
      var center = r.left + r.width / 2;

      f.pop.classList.toggle('align-right', center > vw / 2);
      f.pop.classList.toggle('drop-up', r.bottom > window.innerHeight * 0.55);
    };

    f.trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      f.toggle();
    });
    f.trigger.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        f.open();
      }
    });
    f.pop.addEventListener('click', function (e) {
      var item = e.target.closest('.cf-opt');
      if (!item) return;
      e.stopPropagation();
      f.set(item.dataset.value, true);
      f.close(true);
    });
    f.pop.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); f.close(true); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        var d = e.key === 'ArrowDown' ? 1 : -1;
        f.activeIndex = (f.activeIndex + d + f.options.length) % f.options.length;
        f.paintActive();
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        var opt = f.options[f.activeIndex];
        if (opt) { f.set(opt.value, true); f.close(true); }
        return;
      }
      if (e.key === 'Tab') f.close(false);
    });

    opts.mount.appendChild(root);
    instances[key] = f;
    f.renderOptions();
    f.renderValue();
    return f;
  }

  var api = {
    ready: false,
    create: buildFilter,
    instances: instances,
    onSearch: null,
    onStateChange: null,
    set: function (key, value) { if (instances[key]) instances[key].set(value, false); },
    get: function (key) { return instances[key] ? instances[key].value : 'all'; },
    /** chars 可以是字符串数组，也可以是 {value,label,icon} 数组 */
    setCharacters: function (chars) {
      var list = [{ value: 'all', label: '全部角色' }];
      chars.forEach(function (c) {
        list.push(typeof c === 'string' ? { value: c, label: c } : c);
      });
      if (instances.character) instances.character.setOptions(list);
    }
  };
  window.PJSKFilters = api;

  // ------------------------------------------------------------
  // 底部筛选弹窗
  // ------------------------------------------------------------
  var sheet = { el: null, scrim: null, toggle: null, badge: null };

  var sheetOpen = false;

  function openSheet() {
    if (!sheet.el || sheetOpen) return;
    sheetOpen = true;
    clearTimeout(closeTimer);   // 取消上一个「隐藏」定时器，否则会闪一下又消失
    sheet.el.hidden = false;
    // 下一帧再加类，保证过渡动画触发
    requestAnimationFrame(function () { sheet.el.classList.add('show'); });
    if (sheet.toggle) sheet.toggle.classList.add('active');
  }

  var closeTimer = null;

  function closeSheet() {
    if (!sheet.el || !sheetOpen) return;
    sheetOpen = false;
    sheet.el.classList.remove('show');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      if (!sheetOpen) sheet.el.hidden = true;
    }, 240);
    if (openInstance) openInstance.close(false);
  }

  function updateBadge() {
    if (!sheet.badge) return;
    var n = 0;
    Object.keys(instances).forEach(function (k) {
      if (instances[k].value !== 'all') n++;
    });
    sheet.badge.textContent = n;
    sheet.badge.hidden = n === 0;
    if (sheet.toggle) sheet.toggle.classList.toggle('active', n > 0);
  }

  // ------------------------------------------------------------
  // 远程图片表：data/img_links.txt（键 = 地址）
  // ------------------------------------------------------------
  function parseLinks(text) {
    var out = { group: {}, char: {}, attr: {} };
    String(text || '').split(/\r?\n/).forEach(function (line) {
      line = line.trim();
      if (!line || line.charAt(0) === '#') return;
      var i = line.indexOf('=');
      if (i < 0) return;
      var key = line.slice(0, i).trim();
      var url = line.slice(i + 1).trim();
      if (!key || !url) return;
      var j = key.indexOf(':');
      if (j < 0) return;
      var kind = key.slice(0, j).trim().toLowerCase();
      var name = key.slice(j + 1).trim();
      var bucket = kind === 'char' || kind === 'character' ? 'char'
        : kind === 'group' || kind === 'team' ? 'group'
        : kind === 'attr' || kind === 'attribute' ? 'attr' : null;
      if (bucket && name) out[bucket][name] = url;
    });
    return out;
  }

  function loadRemoteLinks() {
    var cfg = window.PJSK_IMAGES;
    var src = cfg && cfg.remote;
    if (!src || typeof fetch !== 'function') return Promise.resolve();
    return fetch(src, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (txt) {
        var map = parseLinks(txt);
        if (!map.group && !map.char && !map.attr) return;
        window.PJSK_IMAGES_OVERRIDE = map;
        if (typeof api.onLinksLoaded === 'function') api.onLinksLoaded(map);
      })
      .catch(function () { /* 没有文件 / 跨域失败都静默回退本地图 */ });
  }

  var _initBase = init;
  init = function () {
    _initBase();
    sheet.el = document.getElementById('filterSheet');
    sheet.scrim = document.getElementById('filterScrim');
    sheet.toggle = document.getElementById('filterToggle');
    sheet.badge = document.getElementById('filterBadge');
    var closeBtn = document.getElementById('filterClose');
    var applyBtn = document.getElementById('filterApply');

    if (sheet.toggle) sheet.toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      if (sheetOpen) closeSheet(); else openSheet();
    });
    if (closeBtn) closeBtn.addEventListener('click', closeSheet);
    if (applyBtn) applyBtn.addEventListener('click', closeSheet);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeSheet();
    });

    api.onStateChange = updateBadge;
    updateBadge();
    loadRemoteLinks();
  };

  api.openSheet = openSheet;
  api.closeSheet = closeSheet;
  api.loadRemoteLinks = loadRemoteLinks;

  function init() {
    var mount = document.getElementById('filterMount');
    if (!mount) return;

    var search = document.getElementById('searchInput');
    if (search) {
      var timer = null;
      var fire = function () {
        if (typeof api.onSearch === 'function') api.onSearch(search.value);
      };
      search.addEventListener('input', function () {
        clearTimeout(timer);
        timer = setTimeout(fire, 120);
      });
      search.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { clearTimeout(timer); fire(); }
        if (e.key === 'Escape') search.blur();
      });
    }

    document.addEventListener('click', function (e) {
      if (openInstance && !e.target.closest('.cf')) openInstance.close(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && openInstance) openInstance.close(true);
    });
    window.addEventListener('resize', function () {
      if (openInstance) openInstance.fixPosition();
    });

    api.ready = true;
    if (typeof window.__pjskFiltersReady === 'function') window.__pjskFiltersReady();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
