/** 
 * 世界计划卡片图鉴 - 主应用逻辑 (带筛选状态记忆)
 */ 
;(function () { 
  'use strict'; 

  // ============================================ 
  // 1. 配置 
  // ============================================ 
  const CONFIG = { 
    groupsOrder: [ 
      'Leo/need', 
      'MORE MORE JUMP!', 
      'Vivid BAD SQUAD', 
      'Wonderlands×Showtime', 
      '25时，在Nightcord见', 
      'Virtual Singers', 
    ], 
    groupColors: { 
      'Leo/need': '#4455DD', 
      'MORE MORE JUMP!': '#88DD44', 
      'Vivid BAD SQUAD': '#EE1166', 
      'Wonderlands×Showtime': '#FF9900', 
      '25时，在Nightcord见': '#884499', 
      'Virtual Singers': '#33CCBB', 
    }, 
    groupIcons: { 
      'Leo/need': 'icon/Tuant/ln.webp', 
      'MORE MORE JUMP!': 'icon/Tuant/mmj.webp', 
      'Vivid BAD SQUAD': 'icon/Tuant/vbs.webp', 
      'Wonderlands×Showtime': 'icon/Tuant/wxs.webp', 
      '25时，在Nightcord见': 'icon/Tuant/n25.webp', 
      'Virtual Singers': 'icon/Tuant/vs.webp', 
    }, 
    teamCharacters: { 
      'Virtual Singers': ['初音未来', '镜音铃', '镜音连', '巡音流歌', 'MEIKO', 'KAITO'], 
      'Leo/need': ['星乃一歌', '天马咲希', '望月穗波', '日野森志步'], 
      'MORE MORE JUMP!': ['花里实乃理', '桐谷遥', '桃井爱莉', '日野森雫'], 
      'Vivid BAD SQUAD': ['小豆泽心羽', '白石杏', '东云彰人', '青柳冬弥'], 
      'Wonderlands×Showtime': ['天马司', '凤笑梦', '草薙宁宁', '神代类'], 
      '25时，在Nightcord见': ['宵崎奏', '朝比奈真冬', '东云绘名', '晓山瑞希'], 
    }, 
    cardTypes: ['常驻', '期间限定', 'WL限定', 'BFES', 'CFES', '联动限定','生日'],
    // ==========================================
    // 卡片属性（与 zy_data.js 的 attr 字段一一对应）
    // 顺序即筛选下拉与角标的显示顺序
    // ==========================================
    attributes: ['cool', 'cute', 'happy', 'mysterious', 'pure'],
    attrLabels: {
      'cool': 'Cool',
      'cute': 'Cute',
      'happy': 'Happy',
      'mysterious': 'Mysterious',
      'pure': 'Pure',
    },
    // 角标与筛选文字的颜色，未配置时回退 #888
    attrColors: {
      'cool': '#4A9BE8',
      'cute': '#FF7BAC',
      'happy': '#FFB92E',
      'mysterious': '#A56BE0',
      'pure': '#37D68A',
    },
    // 属性图标：把图放到 icon/Attr/ 下后，在这里填相对路径即可自动生效
    // 留空时角标退化为「彩色圆点 + 文字」，不占位、不报 404
    attrIcons: {
      'cool': 'icon/Tuant/Attributes/cool.webp',
      'cute': 'icon/Tuant/Attributes/cute.webp',
      'happy': 'icon/Tuant/Attributes/happy.webp',
      'mysterious': 'icon/Tuant/Attributes/mysterious.webp',
      'pure': 'icon/Tuant/Attributes/pure.webp',
    },
    // 未填写属性的卡片占位（attr 为空串时显示）
    attrEmptyLabel: '属性待填写',
    groupLabels: { 
      'Virtual Singers': 'VOCALOID', 
      '25时，在Nightcord见': '25点，Nightcord见。', 
    }, 
  }; 

  // ============================================ 
  // 2. DOM 缓存 
  // ============================================ 
  const DOM = { 
    searchInput: () => document.getElementById('searchInput'), 
    typeFilter: () => document.getElementById('typeFilter'), 
    groupFilter: () => document.getElementById('groupFilter'), 
    characterFilter: () => document.getElementById('characterFilter'),
    attrFilter: () => document.getElementById('attrFilter'), 
    iconBar: () => document.getElementById('iconBar'), 
    cardContainer: () => document.getElementById('cardContainer'), 
    totalCount: () => document.getElementById('totalCount'), 
    stats: () => document.getElementById('stats'), 
    resetFilter: () => document.getElementById('resetFilter'), 
  }; 

  // ============================================ 
  // 3. 工具函数 
  // ============================================ 
  function esc(str) { 
    const div = document.createElement('div'); 
    div.textContent = str; 
    return div.innerHTML; 
  } 
  function groupLabel(group) { 
    return CONFIG.groupLabels[group] || group; 
  } 
  function groupColor(group) { 
    return CONFIG.groupColors[group] || '#888'; 
  } 
  /** 属性显示名（未配置时原样返回 key，便于自定义扩展） */ 
  function attrLabel(attr) { 
    return CONFIG.attrLabels[attr] || attr; 
  } 
  /** 属性色（未配置时回退中性灰） */ 
  function attrColor(attr) { 
    return CONFIG.attrColors[attr] || '#888'; 
  } 
  /** 属性图标路径；CONFIG.attrIcons 留空则返回空串，角标自动退化为圆点 */ 
  function attrIcon(attr) { 
    return CONFIG.attrIcons[attr] || ''; 
  } 
  /** 
   * 属性角标：配了图标就是「图标+文字」，没配就是「彩色圆点+文字」； 
   * attr 为空串时输出灰色占位角标，方便定位还没填属性的卡。 
   * 图片加载失败自动隐藏 img，不会露出裂图。 
   */ 
  function renderAttrBadge(attr) { 
    if (!attr) { 
      return '<span class="attr-badge attr-badge-empty" data-attr="">' + esc(CONFIG.attrEmptyLabel) + '</span>'; 
    } 
    const color = attrColor(attr); 
    const icon = attrIcon(attr); 
    const iconHtml = icon 
      ? '<img src="' + esc(icon) + '" alt="' + esc(attrLabel(attr)) + '" onerror="this.style.display=\'none\'">' 
      : '<span class="attr-dot" style="background:' + color + '"></span>'; 
    return '<span class="attr-badge" data-attr="' + esc(attr) + '" style="color:' + color 
      + ';border-color:' + color + '">' + iconHtml + esc(attrLabel(attr)) + '</span>'; 
  } 


  // ============================================ 
  // 4. 渲染函数 
  // ============================================ 
  function renderCard(card, color) { 
    const imgPath = card.image ? esc(card.image) : '';
    // 携带卡名/种类/角色/团队序号，供详情页两排文字与跳「关于」页展开定位
    const detailParams = `?img=${imgPath}`
      + `&name=${encodeURIComponent(card.card_name)}`
      + `&type=${encodeURIComponent(card.type)}`
      + `&char=${encodeURIComponent(card.character)}`
      + `&attr=${encodeURIComponent(card.attr || '')}`
      + `&g=${CONFIG.groupsOrder.indexOf(card.group)}`;
    const linkStart = `<a href="detail.html${detailParams}" class="card-link">`;
    const linkEnd = `</a>`;

    const imageHtml = card.image 
      ? `<img src="${imgPath}" alt="${esc(card.character)} - ${esc(card.card_name)}">` 
      : '<span style="color:#666;">[ 图片占位 ]</span>';

    return ` 
        ${linkStart}
        <div class="card-item"> 
            <div class="card-image-placeholder" style="border-color: ${color}"> 
                ${imageHtml} 
            </div> 
            <div class="card-content"> 
                <div class="character-name" style="color: ${color}">${esc(card.character)}</div> 
                <div class="card-name">${esc(card.card_name)}</div> 
                <div class="card-tags"> 
                    <span class="card-type type-${esc(card.type)}">${esc(card.type)}</span> 
                    ${renderAttrBadge(card.attr)} 
                </div> 
            </div> 
        </div>
        ${linkEnd}`; 
  } 

  function renderIconBar(cards) { 
    return CONFIG.groupsOrder 
      .map(group => { 
        const count = cards.filter(c => c.group === group).length; 
        if (count === 0) return ''; 
        const color = groupColor(group); 
        const icon = CONFIG.groupIcons[group] || ''; 
        return ` 
          <div class="icon-btn" data-group="${esc(group)}" style="color: ${color}"> 
            <span class="icon-emoji"><img src="${esc(icon)}" alt="${esc(group)}"></span> 
            <span class="icon-count">${count} 张</span> 
          </div>`; 
      }) 
      .join(''); 
  } 

  function renderCardSections(cards, isFiltered) { 
    return CONFIG.groupsOrder 
      .map(group => { 
        const groupCards = cards.filter(c => c.group === group); 
        if (groupCards.length === 0) return ''; 
        const color = groupColor(group); 
        const expandedClass = isFiltered ? ' expanded' : ''; 
        const cardsHtml = groupCards.map(c => renderCard(c, color)).join(''); 
        return ` 
          <div class="group-section${expandedClass}" data-group="${esc(group)}"> 
            <div class="card-grid">${cardsHtml}</div> 
          </div>`; 
      }) 
      .join(''); 
  } 

  // ============================================ 
  // 5. 下拉框逻辑 
  // ============================================ 
  function populateGroupFilter() { 
    const select = DOM.groupFilter(); 
    select.innerHTML = '<option value="all">团队</option>'; 
    CONFIG.groupsOrder.forEach(group => { 
      const opt = document.createElement('option'); 
      opt.value = group; 
      opt.textContent = groupLabel(group); 
      select.appendChild(opt); 
    }); 
  } 
  function populateTypeFilter() { 
    const select = DOM.typeFilter(); 
    select.innerHTML = '<option value="all">卡片类型</option>'; 
    CONFIG.cardTypes.forEach(type => { 
      const opt = document.createElement('option'); 
      opt.value = type; 
      opt.textContent = type; 
      select.appendChild(opt); 
    }); 
  } 
  function populateAttrFilter() { 
    const select = DOM.attrFilter(); 
    if (!select) return; 
    select.innerHTML = '<option value="all">属性</option>'; 
    CONFIG.attributes.forEach(attr => { 
      const opt = document.createElement('option'); 
      opt.value = attr; 
      opt.textContent = attrLabel(attr); 
      select.appendChild(opt); 
    }); 
  } 
  function updateCharacterFilter(groupValue) { 
    const select = DOM.characterFilter(); 
    select.innerHTML = '<option value="all">角色</option>'; 
    const groupsToShow = groupValue === 'all' ? CONFIG.groupsOrder : [groupValue]; 
    groupsToShow.forEach(group => { 
      const chars = CONFIG.teamCharacters[group]; 
      if (!chars || chars.length === 0) return; 
      // 【修改】不再按团体分类（移除 optgroup），角色直接平铺 
      chars.forEach(char => { 
        const opt = document.createElement('option'); 
        opt.value = char; 
        opt.textContent = char; 
        select.appendChild(opt); 
      }); 
    }); 
  } 

  // ============================================ 
  // 6. 筛选与 URL 同步逻辑 
  // ============================================ 
  function getFilteredCards() { 
    const searchTerm = DOM.searchInput().value.toLowerCase(); 
    const typeValue = DOM.typeFilter().value; 
    const groupValue = DOM.groupFilter().value; 
    const characterValue = DOM.characterFilter().value; 
    const attrValue = DOM.attrFilter().value; 
    const isFiltered = searchTerm !== '' || typeValue !== 'all' || groupValue !== 'all' 
      || characterValue !== 'all' || attrValue !== 'all'; 
    const filtered = cardsData.filter(card => { 
      const matchSearch = !searchTerm || card.character.toLowerCase().includes(searchTerm) || card.card_name.toLowerCase().includes(searchTerm); 
      const matchType = typeValue === 'all' || card.type === typeValue; 
      const matchGroup = groupValue === 'all' || card.group === groupValue; 
      const matchCharacter = characterValue === 'all' || card.character === characterValue; 
      const matchAttr = attrValue === 'all' || card.attr === attrValue; 
      return matchSearch && matchType && matchGroup && matchCharacter && matchAttr; 
    }); 
    return { filtered, isFiltered }; 
  } 

  /** 
   * 新增：更新浏览器地址栏参数，但不刷新页面 
   */
  function updateURL() {
      const params = new URLSearchParams();
      const search = DOM.searchInput().value.trim();
      const type = DOM.typeFilter().value;
      const group = DOM.groupFilter().value;
      const char = DOM.characterFilter().value;
      const attr = DOM.attrFilter().value;

      if (search) params.set('q', search);
      if (type !== 'all') params.set('type', type);
      if (group !== 'all') params.set('group', group);
      if (char !== 'all') params.set('char', char);
      if (attr !== 'all') params.set('attr', attr);

      // 保留「刷新数据」产生的 t 时间戳，避免切筛选时把它抹掉
      const t = new URLSearchParams(window.location.search).get('t');
      if (t) params.set('t', t);

      // 使用 pushState 避免页面刷新，同时记录历史
      const newURL = (params.toString() ? `?${params.toString()}` : window.location.pathname) + window.location.hash;
      window.history.pushState({}, '', newURL);
  }

  /** 
   * 新增：从 URL 参数恢复筛选状态 
   */
  function initFromURL() {
      const params = new URLSearchParams(window.location.search);
      
      if (params.has('q')) DOM.searchInput().value = params.get('q');
      if (params.has('type')) DOM.typeFilter().value = params.get('type');
      if (params.has('group')) {
          DOM.groupFilter().value = params.get('group');
          updateCharacterFilter(params.get('group')); // 先更新角色列表
      }
      if (params.has('char')) DOM.characterFilter().value = params.get('char');
      if (params.has('attr')) DOM.attrFilter().value = params.get('attr');
  }

  /** 
   * 新增：重置所有筛选条件（搜索词、类型、团队、角色） 
   */ 
  function resetFilters() { 
    DOM.searchInput().value = ''; 
    DOM.typeFilter().value = 'all'; 
    DOM.groupFilter().value = 'all'; 
    updateCharacterFilter('all'); 
    DOM.characterFilter().value = 'all'; 
    DOM.attrFilter().value = 'all'; 
    // 清除所有分组的展开/选中状态由 refresh 重新渲染完成 
    refresh(); 
  } 

  function refresh() { 
    const { filtered, isFiltered } = getFilteredCards(); 
    DOM.iconBar().innerHTML = renderIconBar(filtered); 
    DOM.cardContainer().innerHTML = renderCardSections(filtered, isFiltered); 
    DOM.totalCount().textContent = filtered.length; 
    DOM.stats().textContent = `共 ${filtered.length} 张卡片 | ${CONFIG.groupsOrder.length} 个团体`; 
    if (isFiltered) { 
      document.querySelectorAll('.icon-btn').forEach(btn => btn.classList.add('active')); 
    } 
    // 每次刷新视图后，同步更新 URL
    updateURL();
  } 

  // ============================================ 
  // 7. 事件绑定 
  // ============================================ 
  function handleIconClick(e) { 
    const btn = e.target.closest('.icon-btn'); 
    if (!btn) return; 
    const group = btn.getAttribute('data-group'); 
    const section = document.querySelector(`.group-section[data-group="${group}"]`); 
    if (section) section.classList.toggle('expanded'); 
    btn.classList.toggle('active'); 
  } 
  function bindEvents() { 
    DOM.searchInput().addEventListener('input', refresh); 
    DOM.typeFilter().addEventListener('change', refresh); 
    DOM.groupFilter().addEventListener('change', function () { 
      DOM.characterFilter().value = 'all'; 
      updateCharacterFilter(this.value); 
      refresh(); 
    }); 
    DOM.characterFilter().addEventListener('change', refresh); 
    DOM.attrFilter().addEventListener('change', refresh); 
    DOM.iconBar().addEventListener('click', handleIconClick); 
    DOM.resetFilter().addEventListener('click', resetFilters); 
  } 

  // ============================================ 
  // 7.5 「我的」视图（数据来自 data/gy_data.js，由 index.html 提前引入） 
  // ============================================ 
  const MINE_COLORS = ['6a5af9', 'ff8a00', 'e52e71', '00c1b5', '88dd44', '9d50bb']; 
  const MINE_URL_COLORS = { 
    'proj SEKAI': '#64b5f4', 'SEKAI': '#64b5f4', 'Twitter': '#14b8a6', 'X': '#14b8a6', 
    'YouTube': '#ef5350', 'Instagram': '#ab47bc', 'GitHub': '#8d99ae', 
    'facebook': '#5c6bc0', 'Bilibili': '#ff8a80', 'App Store': '#42a5f5', 'Google Play': '#66bb6a', 
  }; 
  let mineRendered = false; 

  function mineSvgPlaceholder(n) { 
    const color = MINE_COLORS[(n - 1) % MINE_COLORS.length]; 
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E" 
      + "%3Crect width='48' height='48' rx='12' fill='%23" + color + "'/%3E" 
      + "%3Ctext x='24' y='32' font-size='22' font-family='sans-serif' text-anchor='middle' fill='white'%3E" 
      + n + "%3C/text%3E%3C/svg%3E"; 
  } 

  function mineMainImg(iconSrc, index) { 
    const img = document.createElement('img'); 
    img.className = 'link-icon'; 
    img.alt = '链接图标' + index; 
    img.src = iconSrc || mineSvgPlaceholder(index); 
    img.onerror = function () { this.onerror = null; this.src = mineSvgPlaceholder(index); }; 
    return img; 
  } 

  function mineSubImg(src) { 
    const img = document.createElement('img'); 
    img.className = 'sub-icon'; 
    img.alt = ''; 
    img.src = src; 
    img.onerror = function () { 
      const dot = document.createElement('span'); 
      dot.className = 'sub-dot'; 
      this.replaceWith(dot); 
    }; 
    return img; 
  } 

  function renderLinkGroups() { 
    if (mineRendered) return; 
    const list = document.getElementById('linkList'); 
    if (!list) return; 
    const DATA = (typeof gy_data !== 'undefined') ? gy_data 
      : (typeof linkData !== 'undefined') ? linkData 
      : (typeof gyData !== 'undefined') ? gyData : null; 
    if (!DATA) return; 
    list.innerHTML = ''; 
    mineRendered = true; 

    DATA.forEach(function (group, gi) { 
      const wrap = document.createElement('div'); 
      wrap.className = 'link-group'; 

      const card = document.createElement('div'); 
      card.className = 'link-card'; 
      card.appendChild(mineMainImg(group.icon, gi + 1)); 
      const info = document.createElement('div'); 
      info.className = 'link-info'; 
      info.innerHTML = '<span class="link-title">' + esc(group.title) + '</span>' 
        + '<span class="link-desc">' + esc(group.desc) + '</span>'; 
      card.appendChild(info); 
      card.insertAdjacentHTML('beforeend', '<span class="link-arrow">›</span>'); 
      card.addEventListener('click', function () { wrap.classList.toggle('open'); }); 
      wrap.appendChild(card); 

      const subList = document.createElement('div'); 
      subList.className = 'link-sub-list'; 
      (group.links || []).forEach(function (item) { 
        const a = document.createElement('a'); 
        a.className = 'link-sub-item'; 
        // 外链统一经 external.html 确认页中转 
        a.href = (item.url && /^https?:\/\//i.test(item.url)) 
          ? 'external.html?u=' + encodeURIComponent(item.url) 
          : 'javascript:void(0)'; 
        a.appendChild(mineSubImg(item.img)); 
        const label = document.createElement('span'); 
        if (item.text && typeof item.text === 'object') { 
          const t = document.createElement('span'); 
          t.className = 'sub-label'; 
          t.textContent = item.text.name || ''; 
          label.appendChild(t); 
          const u = document.createElement('span'); 
          const key = item.text.urlKey || ''; 
          u.textContent = key; 
          u.className = 'sub-url'; 
          u.style.color = MINE_URL_COLORS[key] || '#999'; 
          label.appendChild(u); 
        } else { 
          label.textContent = item.text == null ? '' : item.text; 
        } 
        a.appendChild(label); 
        subList.appendChild(a); 
      }); 
      wrap.appendChild(subList); 
      list.appendChild(wrap); 
    }); 
  } 

  /** #mine?open=N 或旧链接 ?open=N：自动展开对应团队卡片 */ 
  function mineAutoOpen(query) { 
    let idx = query ? parseInt(new URLSearchParams(query).get('open')) : NaN; 
    if (isNaN(idx)) { 
      const legacy = new URLSearchParams(window.location.search).get('open'); 
      if (legacy !== null) idx = parseInt(legacy); 
    } 
    if (isNaN(idx)) return; 
    const el = document.querySelectorAll('#view-mine .link-group')[idx]; 
    if (!el) return; 
    el.classList.add('open'); 
    setTimeout(function () { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80); 
  } 

  // ---- hash 路由：#home / #mine（可带 ?open=N） ---- 
  function parseHash() { 
    const h = window.location.hash.replace(/^#/, '') || 'home'; 
    const qi = h.indexOf('?'); 
    return { view: qi === -1 ? h : h.slice(0, qi), query: qi === -1 ? '' : h.slice(qi + 1) }; 
  } 

  // 视图注册表：新增视图只需往这里加一项，DOM 用 #view-<key> 命名即可
  const VIEW_KEYS = ['home', 'mine', 'qita']; 
  const VIEW_TITLES = { 
    home: '世界计划卡片个人收集图鉴 | Project SEKAI Cards', 
    mine: '关于 - Project SEKAI', 
    qita: '其他 - Project SEKAI', 
  }; 
  let lastView = null; 

  function routeView() { 
    const { view, query } = parseHash(); 
    const current = VIEW_KEYS.indexOf(view) === -1 ? 'home' : view; 

    // 在同一帧里一次性完成所有视图的显隐，避免出现「都不可见」的空档（那会直接露出背景）
    VIEW_KEYS.forEach(function (key) { 
      const el = document.getElementById('view-' + key); 
      if (el) el.classList.toggle('active', key === current); 
    }); 
    document.querySelectorAll('.nav-item').forEach(function (n) { 
      n.classList.toggle('active', n.dataset.view === current); 
    }); 
    document.title = VIEW_TITLES[current] || VIEW_TITLES.home; 
    if (current === 'mine') { 
      renderLinkGroups(); 
      mineAutoOpen(query); 
    } 
    // 只有真正换了视图才回到顶部；同一个视图内点导航不再无谓滚动（减少布局抖动）
    if (lastView !== current) { 
      lastView = current; 
      window.scrollTo(0, 0); 
    } 
  } 

  // ============================================ 
  // 8. 初始化 
  // ============================================ 
  function init() { 
    // 1) 先建立视图路由：哪怕后面的卡片数据出问题，底部导航也必须能正常切换
    window.addEventListener('hashchange', routeView); 
    routeView(); 

    // 2) 再初始化主页数据与交互；任何一步失败都不该拖垮导航
    try { 
      populateGroupFilter(); 
      populateTypeFilter(); 
      populateAttrFilter(); 
      updateCharacterFilter('all'); 
      bindEvents(); 
      // 先尝试从 URL 恢复状态
      initFromURL();
      // 再进行首次渲染
      refresh(); 
      // 兜底：若以 mine.html?open=N 旧地址进来被重定向，参数可能落在 search 上
      if (parseHash().view === 'mine') mineAutoOpen(''); 
    } catch (err) { 
      console.error('[图鉴] 主页数据初始化失败，导航仍可正常使用：', err); 
    } 
  } 
  if (document.readyState === 'loading') { 
    document.addEventListener('DOMContentLoaded', init); 
  } else { 
    init(); 
  } 
})();
