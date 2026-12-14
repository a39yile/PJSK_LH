// ============================================ //
// README 阅读框：尺寸调节 + 内部滚动
// --------------------------------------------
// · 正文放进 .readme-scroll 里，超出部分在框内滚动，不再把整页拉长
// · 底部拖拽条可上下拖动改高度；键盘 ↑↓ / PgUp / PgDn 也可微调
// · 高度记忆到 localStorage（pjsk_readme_h），刷新后保持
// · 上限随窗口高度自适应；窗口尺寸变化时自动夹紧，防止框跑出屏幕
// ============================================ //
;(function () {
  'use strict';

  var LS_KEY = 'pjsk_readme_h';
  var MIN = 160;      // 最小高度（px）
  var DEFAULT = 200;  // 首次默认高度：折叠态，只露出开头几行

  var scrollEl = null;
  var panel = null;
  var resizeEl = null;
  var title = null;

  function clamp(h) {
    var max = maxHeight();
    if (h < Math.min(MIN, max)) h = Math.min(MIN, max);
    if (h > max) h = max;
    return Math.round(h);
  }

  function maxHeight() {
    return Math.max(240, Math.round(window.innerHeight * 0.68));
  }

  function savedHeight() {
    try {
      var v = parseInt(localStorage.getItem(LS_KEY), 10);
      if (!isNaN(v) && v > 0) return clamp(v);
    } catch (e) {}
    return clamp(DEFAULT);
  }

  function applyHeight(h) {
    if (!scrollEl) return;
    var v = clamp(h);
    scrollEl.style.height = v + 'px';
    if (resizeEl) resizeEl.setAttribute('aria-valuenow', v);
    if (title) title.textContent = v + ' px';
    return v;
  }

  function persist(h) {
    try { localStorage.setItem(LS_KEY, String(h)); } catch (e) {}
  }

  /** 把现有 <article> 包进滚动容器，并补上工具条按钮 / 拖拽条 */
  function build() {
    var article = document.getElementById('readmeContent');
    panel = article ? article.closest('.readme-panel') : null;
    if (!article || !panel) return;

    if (!article.classList.contains('readme-scroll')) {
      article.classList.add('readme-scroll');
    }
    scrollEl = article;

    // 拖拽条
    resizeEl = document.createElement('div');
    resizeEl.className = 'readme-resizer';
    resizeEl.setAttribute('role', 'separator');
    resizeEl.setAttribute('aria-orientation', 'horizontal');
    resizeEl.setAttribute('aria-label', '拖动调整阅读框高度');
    resizeEl.setAttribute('tabindex', '0');
    resizeEl.title = '按住上下拖动调整高度，双击恢复默认';
    resizeEl.innerHTML = '<span class="readme-resizer-grip"></span>';
    panel.appendChild(resizeEl);

    // 工具条右侧：高度读数 + 预设
    var toolbar = panel.querySelector('.readme-toolbar');
    var tools = document.createElement('div');
    tools.className = 'readme-size-tools';
    tools.innerHTML =
      '<button type="button" class="readme-size-btn" data-size="s">小</button>' +
      '<button type="button" class="readme-size-btn" data-size="m">中</button>' +
      '<button type="button" class="readme-size-btn" data-size="l">大</button>';
    title = document.createElement('span');
    title.className = 'readme-size-label';
    tools.appendChild(title);
    if (toolbar) toolbar.appendChild(tools);

    tools.addEventListener('click', function (e) {
      var b = e.target.closest('.readme-size-btn');
      if (!b) return;
      var fn = PRESETS[b.dataset.size];
      persist(applyHeight(fn ? fn() : DEFAULT));
    });

    // ---- 拖拽（Pointer Events，触屏 / 鼠标通用） ----
    var startY = 0, startH = 0, dragging = false;

    function onDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      startY = e.clientY;
      startH = scrollEl.getBoundingClientRect().height;
      resizeEl.classList.add('dragging');
      document.body.classList.add('readme-resizing');
      try { resizeEl.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    }
    function onMove(e) {
      if (!dragging) return;
      applyHeight(startH + (e.clientY - startY));
    }
    function onUp(e) {
      if (!dragging) return;
      dragging = false;
      resizeEl.classList.remove('dragging');
      document.body.classList.remove('readme-resizing');
      try { resizeEl.releasePointerCapture(e.pointerId); } catch (err) {}
      persist(parseInt(scrollEl.style.height, 10) || DEFAULT);
      markPreset();
    }

    resizeEl.addEventListener('pointerdown', onDown);
    resizeEl.addEventListener('pointermove', onMove);
    resizeEl.addEventListener('pointerup', onUp);
    resizeEl.addEventListener('pointercancel', onUp);

    // 双击恢复默认
    resizeEl.addEventListener('dblclick', function () {
      persist(applyHeight(DEFAULT));
    });

    // 键盘微调
    resizeEl.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 80 : 24;
      var cur = parseInt(scrollEl.style.height, 10) || DEFAULT;
      var next = null;
      if (e.key === 'ArrowUp') next = cur - step;
      else if (e.key === 'ArrowDown') next = cur + step;
      else if (e.key === 'PageUp') next = cur - 160;
      else if (e.key === 'PageDown') next = cur + 160;
      else if (e.key === 'Home') next = maxHeight();
      else if (e.key === 'End') next = MIN;
      if (next === null) return;
      e.preventDefault();
      persist(applyHeight(next));
      markPreset();
    });

    applyHeight(savedHeight());
    tools.addEventListener('click', function () { setTimeout(markPreset, 0); });
    markPreset();

    // 窗口变化：夹紧高度，别让框超出可视区
    window.addEventListener('resize', function () {
      applyHeight(parseInt(scrollEl.style.height, 10) || savedHeight());
    });

    // 切到「其他」视图时再校准一次（视图隐藏时高度测量不准）
    window.addEventListener('hashchange', function () {
      setTimeout(function () {
        applyHeight(parseInt(scrollEl.style.height, 10) || savedHeight());
      }, 60);
    });
  }

  /** 预设高度：向上取整到 8 的倍数，读数干净些 */
  function preset(ratio) {
    return function () { return Math.round(window.innerHeight * ratio / 8) * 8; };
  }
  var PRESETS = { s: preset(0.22), m: preset(0.46), l: preset(0.68) };

  /** 高亮当前命中的预设（手动拖出来的高度不算命中） */
  function markPreset() {
    if (!panel) return;
    var cur = parseInt(scrollEl.style.height, 10) || 0;
    panel.querySelectorAll('.readme-size-btn').forEach(function (b) {
      var p = PRESETS[b.dataset.size];
      var hit = p && Math.abs(p() - cur) <= 2;
      b.classList.toggle('active', !!hit);
      if (hit) markPreset.current = b.dataset.size;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
