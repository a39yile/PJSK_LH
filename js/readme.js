// ============================================ //
// 「其他」页：README 阅读器 + 中英文切换
// 直接读取仓库根目录的 README.md / README_en.md，
// 用一个极简 Markdown 渲染器排版，无第三方依赖，可离线。
// ============================================ //
;(function () {
    'use strict';

    var FILES = { zh: 'README.md', en: 'README_en.md' };
    var REMOTE_BASE = 'https://raw.githubusercontent.com/a39yile/PJSK_LH/main/';
    var STORAGE_KEY = 'pjsk-readme-lang';
    var GITHUB_FALLBACK = 'https://github.com/a39yile/PJSK_LH/blob/main/';

    var state = { lang: null, started: false, cache: {} };

    var contentEl = document.getElementById('readmeContent');
    var switchEl = document.getElementById('langSwitch');

    if (!contentEl || !switchEl) return;

    var buttons = Array.prototype.slice.call(switchEl.querySelectorAll('.lang-btn'));

    // ---------- 工具 ---------- //

    function esc(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    function indentOf(line) {
        return line.replace(/\t/g, '    ').match(/^\s*/)[0].length;
    }

    // 与 GitHub 一致的标题锚点：小写、去标点、空格转连字符（不 trim）
    function slug(text) {
        return text.toLowerCase()
            .replace(/[\u200d\ufe0f]/g, '')
            .replace(/[^\p{L}\p{N}\s-]/gu, '')
            .replace(/\s/g, '-');
    }

    function normalize(s) {
        return String(s).replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
    }

    // ---------- 行内格式 ---------- //

    function inline(text) {
        var codes = [];
        var s = esc(text).replace(/`([^`]+)`/g, function (_, code) {
            codes.push('<code>' + code + '</code>');
            return '\u0000' + (codes.length - 1) + '\u0000';
        });

        s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, function (_, alt, src) {
            return '<img src="' + src + '" alt="' + alt + '" loading="lazy">';
        });

        s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, function (_, txt, href) {
            var external = /^(https?:)?\/\//i.test(href);
            return '<a href="' + href + '"' + (external ? ' target="_blank" rel="noopener"' : '') + '>' + txt + '</a>';
        });

        s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');

        return s.replace(/\u0000(\d+)\u0000/g, function (_, i) {
            return codes[i];
        });
    }

    // ---------- 块级解析 ---------- //

    function splitRow(line) {
        var s = line.trim();
        if (s.charAt(0) === '|') s = s.slice(1);
        if (s.charAt(s.length - 1) === '|') s = s.slice(0, -1);
        return s.split('|').map(function (c) { return c.trim(); });
    }

    function parseTable(lines, i) {
        var headers = splitRow(lines[i]);
        var separators = splitRow(lines[i + 1]);
        var aligns = separators.map(function (c) {
            var left = c.charAt(0) === ':';
            var right = c.charAt(c.length - 1) === ':';
            if (left && right) return 'center';
            if (right) return 'right';
            if (left) return 'left';
            return '';
        });

        var html = '<div class="md-table-wrap"><table><thead><tr>';
        headers.forEach(function (h, idx) {
            html += '<th' + (aligns[idx] ? ' style="text-align:' + aligns[idx] + '"' : '') + '>' + inline(h) + '</th>';
        });
        html += '</tr></thead><tbody>';

        i += 2;
        while (i < lines.length && /^\s*\|/.test(lines[i])) {
            var cells = splitRow(lines[i]);
            html += '<tr>';
            headers.forEach(function (_, idx) {
                html += '<td' + (aligns[idx] ? ' style="text-align:' + aligns[idx] + '"' : '') + '>' + inline(cells[idx] || '') + '</td>';
            });
            html += '</tr>';
            i++;
        }
        html += '</tbody></table></div>';
        return { html: html, next: i };
    }

    function parseList(lines, i) {
        var baseIndent = indentOf(lines[i]);
        var ordered = /^\s*\d+\.\s+/.test(lines[i]);
        var items = [];
        var item = null;

        while (i < lines.length) {
            var line = lines[i];

            if (!line.trim()) {
                var j = i + 1;
                if (j < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[j]) && indentOf(lines[j]) >= baseIndent) {
                    i++;
                    continue;
                }
                break;
            }

            var m = /^(\s*)([-*+]|\d+\.)\s+(.*)$/.exec(line);
            if (m) {
                var ind = indentOf(line);
                if (ind < baseIndent) break;

                if (ind >= baseIndent + 2 && item) {
                    item.children.push(line);
                    i++;
                    continue;
                }

                if (item) items.push(item);
                item = { text: m[3], children: [] };
                i++;
                continue;
            }

            if (item && indentOf(line) > baseIndent) {
                item.text += ' ' + line.trim();
                i++;
                continue;
            }
            break;
        }
        if (item) items.push(item);

        var tag = ordered ? 'ol' : 'ul';
        var html = '<' + tag + '>';
        items.forEach(function (it) {
            var inner = inline(it.text);
            if (it.children.length) {
                inner += parseList(it.children, 0).html;
            }
            html += '<li>' + inner + '</li>';
        });
        html += '</' + tag + '>';
        return { html: html, next: i };
    }

    function isBlockStart(line) {
        return /^\s*(#{1,6})\s+/.test(line) ||
            /^```/.test(line) ||
            /^\s*\|/.test(line) ||
            /^\s*([-*+]|\d+\.)\s+/.test(line) ||
            /^\s*>/.test(line) ||
            /^\s*(---|\*\*\*|___)\s*$/.test(line);
    }

    function renderMarkdown(md) {
        var lines = md.replace(/\r\n?/g, '\n').split('\n');
        var out = [];
        var i = 0;

        while (i < lines.length) {
            var line = lines[i];

            if (!line.trim()) { i++; continue; }

            // 代码块
            if (/^```/.test(line)) {
                var lang = line.slice(3).trim();
                var buf = [];
                i++;
                while (i < lines.length && !/^```/.test(lines[i])) {
                    buf.push(lines[i]);
                    i++;
                }
                i++; // 跳过结束围栏
                out.push('<pre class="md-pre"><code' + (lang ? ' class="language-' + esc(lang) + '"' : '') + '>' +
                    esc(buf.join('\n')) + '</code></pre>');
                continue;
            }

            // 标题
            var h = /^(#{1,6})\s+(.*)$/.exec(line);
            if (h) {
                var level = h[1].length;
                var text = h[2].replace(/\s+#+\s*$/, '');
                out.push('<h' + level + ' id="' + slug(text) + '">' + inline(text) + '</h' + level + '>');
                i++;
                continue;
            }

            // 分割线
            if (/^\s*(---|\*\*\*|___)\s*$/.test(line)) {
                out.push('<hr>');
                i++;
                continue;
            }

            // 引用
            if (/^\s*>/.test(line)) {
                var quote = [];
                while (i < lines.length && /^\s*>/.test(lines[i])) {
                    quote.push(lines[i].replace(/^\s*>\s?/, ''));
                    i++;
                }
                out.push('<blockquote>' + inline(quote.join(' ')) + '</blockquote>');
                continue;
            }

            // 表格（表头 + 分隔行）
            if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1])) {
                var table = parseTable(lines, i);
                out.push(table.html);
                i = table.next;
                continue;
            }

            // 列表
            if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
                var list = parseList(lines, i);
                out.push(list.html);
                i = list.next;
                continue;
            }

            // 折叠块 <details>…</details>：summary 保留内联 HTML，正文递归渲染
            if (/^\s*<details[\s>]/i.test(line)) {
                var dBuf = [];
                var dDepth = 0;
                while (i < lines.length) {
                    var dl = lines[i];
                    dBuf.push(dl);
                    if (/^\s*<details[\s>]/i.test(dl)) dDepth++;
                    i++;
                    if (/^\s*<\/details>/i.test(dl)) {
                        dDepth--;
                        if (dDepth === 0) break;
                    }
                }
                var dBlock = dBuf.join('\n');
                var dSum = /<summary>([\s\S]*?)<\/summary>/i.exec(dBlock);
                var dRest = dBlock
                    .replace(/^\s*<details[^>]*>/i, '')
                    .replace(/<summary>[\s\S]*?<\/summary>/i, '')
                    .replace(/<\/details>\s*$/i, '');
                out.push('<details>' + (dSum ? '<summary>' + dSum[1].trim() + '</summary>' : '') +
                    renderMarkdown(dRest) + '</details>');
                continue;
            }

            // 段落
            var para = [];
            while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
                para.push(lines[i].trim());
                i++;
            }
            out.push('<p>' + inline(para.join(' ')) + '</p>');
        }

        return out.join('\n');
    }

    // ---------- 数据加载与渲染 ---------- //

    function versionQuery() {
        var t = new URLSearchParams(location.search).get('t');
        return t ? '?t=' + encodeURIComponent(t) : '';
    }

    function showTip(html) {
        contentEl.innerHTML = '<p class="md-tip">' + html + '</p>';
    }

    function render(md) {
        contentEl.innerHTML = renderMarkdown(md);
    }

    function showError(lang) {
        var file = FILES[lang];
        showTip('README 加载失败：既连不上 GitHub，也没能读取本地副本。' +
            '<br>可能是网络异常，或以本地文件方式打开（file://）。' +
            '<br>可<a href="' + GITHUB_FALLBACK + file + '" target="_blank" rel="noopener">在 GitHub 上查看原文</a>，' +
            '或用本地静态服务器（python3 -m http.server）访问。');
    }

    /* 带超时的文本请求，避免网络不通时一直卡在「加载中」 */
    function fetchText(url, timeoutMs) {
        var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs) : null;

        return fetch(url, ctrl ? { cache: 'no-store', signal: ctrl.signal } : { cache: 'no-store' })
            .then(function (res) {
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return res.text();
            })
            .then(function (text) {
                if (timer) clearTimeout(timer);
                return text;
            })
            .catch(function (err) {
                if (timer) clearTimeout(timer);
                throw err;
            });
    }

    /*
     * 内容来源：
     * 1) GitHub 仓库 main 分支的 README（优先，改完仓库无需等 Pages 重新部署）
     * 2) 本地 README 副本（兜底，离线 / GitHub 不可达时也能阅读）
     * 两者并行请求，先到的先渲染；GitHub 版本成功返回后会覆盖本地内容。
     */
    function load(lang) {
        if (state.cache[lang]) {
            render(state.cache[lang]);
            return;
        }

        showTip('加载中…');

        var q = versionQuery();
        var failed = 0;

        function fail() {
            failed++;
            if (failed === 2 && !state.cache[lang] && state.lang === lang) showError(lang);
        }

        // 本地副本：保证离线时也能立刻看到内容
        fetchText(FILES[lang] + q, 6000)
            .then(function (text) {
                if (!state.cache[lang]) state.cache[lang] = text;
                if (state.lang === lang) render(text);
            })
            .catch(fail);

        // GitHub 最新版：成功则以它为准
        fetchText(REMOTE_BASE + FILES[lang], 8000)
            .then(function (text) {
                state.cache[lang] = text;
                if (state.lang === lang) render(text);
            })
            .catch(fail);
    }

    // ---------- 交互 ---------- //

    function updateButtons() {
        buttons.forEach(function (b) {
            var on = b.dataset.lang === state.lang;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
    }

    function setLang(lang) {
        if (lang !== 'zh' && lang !== 'en') return;
        state.lang = lang;
        try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
        updateButtons();
        load(lang);
    }

    function savedLang() {
        try {
            var v = localStorage.getItem(STORAGE_KEY);
            if (v === 'zh' || v === 'en') return v;
        } catch (e) {}
        return 'zh';
    }

    switchEl.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.lang-btn') : null;
        if (!btn) return;
        setLang(btn.dataset.lang);
    });

    // README 里的锚点与语言互链：留在本页处理，不触发站点 hash 路由
    contentEl.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a') : null;
        if (!a) return;

        var href = a.getAttribute('href') || '';

        if (/^README_en\.md$/i.test(href)) {
            e.preventDefault();
            setLang('en');
            return;
        }
        if (/^README\.md$/i.test(href)) {
            e.preventDefault();
            setLang('zh');
            return;
        }
        if (href.charAt(0) === '#' && href.length > 1) {
            e.preventDefault();
            var target = findAnchor(href.slice(1));
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, true);

    function findAnchor(raw) {
        var id = raw;
        try { id = decodeURIComponent(raw); } catch (e) {}

        var el = document.getElementById(id);
        if (el && contentEl.contains(el)) return el;

        var key = normalize(id);
        var headings = contentEl.querySelectorAll('h1,h2,h3,h4,h5,h6');
        for (var i = 0; i < headings.length; i++) {
            if (normalize(headings[i].textContent) === key) return headings[i];
        }
        return null;
    }

    // ---------- 进入「其他」页时才加载 ---------- //

    function currentView() {
        return (location.hash || '').replace(/^#/, '').split('?')[0] || 'home';
    }

    function maybeInit() {
        if (state.started) return;

        // 独立页（qita.html）没有 SPA 的视图容器，直接初始化；
        // 主站里则等切到 #qita 再加载。
        var standalone = !document.getElementById('view-qita');
        if (!standalone && currentView() !== 'qita') return;

        state.started = true;
        setLang(savedLang());
    }

    window.addEventListener('hashchange', maybeInit);
    maybeInit();
})();