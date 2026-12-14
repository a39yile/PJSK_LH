# PJSK_LH

> 世界计划（Project SEKAI）卡片个人收集图鉴 · 纯静态网页版

🌐 其他语言：[English](README_en.md)

🌐 在线预览：https://a39yile.github.io/PJSK_LH/

一个**纯静态、可离线运行**的《世界计划 多彩舞台！（プロジェクトセカイ / Project SEKAI: Colorful Stage!）》卡片收藏图鉴。
无后端、无构建步骤、无第三方依赖 —— 打开网页即可浏览自己的卡片收藏，按团队 / 角色 / 卡牌类型 / 属性筛选，并查看收集统计。

---

## ✨ 功能一览

### 图鉴

- 卡片数量**不设上限**，随存档数据自由增长，按六大团体分组
  - Leo/need · MORE MORE JUMP! · Vivid BAD SQUAD · Wonderlands×Showtime · 25时，在Nightcord见 · Virtual Singers
- 点击团体图标展开 / 收起该团队的卡片
- 点击卡片进入详情页看大图，底部两排信息（卡名 / 类型 / 角色），点角色名跳到对应团队页

### 筛选

- 右下角**圆形悬浮按钮**唤出**半透明毛玻璃面板**，两列两行：团队 / 角色、卡牌类型 / 属性
- 控件全部自绘，不使用浏览器原生下拉框；选中项带勾选与主色高亮，支持键盘 ↑↓ / Enter / Esc
- 选项带图标：团队徽标、角色圆形头像、属性图案
- 按钮角标显示当前生效的筛选项数量，有筛选时按钮变主色实心
- 搜索框支持角色名 / 卡名，输入防抖 120ms，回车立即生效
- 筛选条件同步到 URL（`pushState`），可复制链接分享，刷新不丢失

### 统计

- 底部导航「统计」页：团队 / 卡牌类型 / 属性 / 角色四组分布占比条
- 角色默认列前 5 位，「展开全部 N 位角色」一键铺开
- **角色代表色**直接取自 [pjsk.moe](https://pjsk.moe/zh-cn/) 角色页的 MD3 配色主色，浅色 / 深色主题各一套；团队用官方六色，属性用各自图案色
- 顶部大数字卡片显示当前范围的卡片总数
- 支持「全部 / 当前筛选」两种范围

### 账号存档

- 每个账号一个 **`.tyu` 文件**，放在 `data/tyu/` 目录，当前仓库自带两份：
  - `1.tyu` —— 默认账号（启动时最先加载，作为初始账号）
  - `2.tyu` —— 第二账号
- 文件内容就是 JS（`const cardsData = [...]`），用 `<script>` 加载，读取方式和 `.js` 完全一样
- 页面启动按 **1.tyu → 2.tyu → 3.tyu …** 数字从小到大加载，第一份成功的作为默认账号
- **账号名写在文件里**：文件头部 `/* PJSK_LH_ACCOUNT { "name": "..." } */`，改名以文件为准
- 新建账号从 **0 张卡片**开始；也可导入 `.tyu` / `.js` / `.json`
- 支持重命名、导出（保存为 `.tyu`）、删除；下次打开自动回到上次的账号
- 每个账号独立记忆自己的筛选条件

### 其他

- **远程图片表**：`data/img_links.txt` 一行 `种类:键 = 图片地址`，即可把筛选器图标换成图床 / CDN 上的图片；不填或加载失败自动回退本地图
- **可调高度 README 阅读框**：「其他」页可调高度、框内独立滚动、记住高度；优先读仓库 `main` 分支的最新 README，离线时回退本地副本
- **外链安全中转**：所有外部链接经 `external.html` 二次确认，仅放行 `http/https`
- **一键刷新数据**：给地址追加时间戳，绕过浏览器与 CDN 缓存
- **明暗主题**：记忆偏好，适配系统偏好与 APP 内 WebView
- **自定义字体**：OPPO Sans，缺失时回退系统字体

---

## 🎨 界面风格

整体按 **COUI（ColorOS 17）** 设计语言绘制，皮肤单独放在 `css/coui.css`，加载在 `css/style.css` 之后覆盖：

| 项 | 规范 |
|---|---|
| 底色 / 卡片 | `#F1F2F5` 浅灰 + 纯白卡片 |
| 主色 | `#3482FF` |
| 圆角 | 卡片 24 / 内部元素 16 / 标签 12 / 按钮胶囊 |
| 文字 | 四级灰阶 87% / 54% / 38% / 26% |
| 阴影 | 只两级：卡片 `0 2px 10px` / 浮层 `0 6px 24px` |
| 间距 | 4 的倍数 |

> 想回到旧版配色：删掉 `index.html` 与 `qita.html` 里 `css/coui.css` 的那行 `<link>` 即可。

---

## 📊 收录概况

卡片数量不写死 —— 统计、计数、筛选选项全部由存档数据实时算出，详见页面「统计」页。当前数据的分类结构：

**六大团体**

Leo/need · MORE MORE JUMP! · Vivid BAD SQUAD · Wonderlands×Showtime · 25时，在Nightcord见 · Virtual Singers

**卡牌类型**

常驻 · 期间限定 · 生日 · 联动限定 · WL限定 · BFES · CFES

**属性**

cool · cute · happy · mysterious · pure

---

## 🗂 目录结构

开头的根目录入口文件保持平铺，其余每一条都可点击折叠 / 展开：

```
PJSK_LH/
├── index.html                  # 单页入口（图鉴 / 统计 / 关于 / 其他 四个视图）
├── detail.html                 # 卡片详情大图页
├── external.html               # 外链确认中转页
├── mine.html                   # 旧入口，跳转到 index.html#mine
└── qita.html                   # 「其他」独立页
```

<details>
<summary><b>css/</b> — 样式</summary>

- `style.css` — 基础样式
- `coui.css` — COUI 皮肤 + 设计令牌（加载在 style.css 之后）
</details>

<details>
<summary><b>js/</b> — 脚本</summary>

- `app.js` — 图鉴核心：渲染 / 筛选逻辑 / URL 同步 / 路由
- `filters.js` — 筛选控件（圆形按钮 + 半透明面板 + 自绘选项）
- `stats.js` — 统计页（四组占比条，实时计算）
- `account.js` — 账号切换 / 导入导出 / 改名删除
- `account-boot.js` — 启动时按序号加载 data/tyu/*.tyu
- `account-list.js` — 额外账号存档清单（可选）
- `readme.js` — README 渲染器（自带轻量 Markdown）
- `readme-size.js` — README 阅读框（调高度 + 框内滚动）
- `script.js` — 主题切换 / 刷新按钮 / 外链拦截
</details>

<details>
<summary><b>data/</b> — 数据</summary>

- `tyu/1.tyu` — 默认账号存档
- `tyu/2.tyu` — 第二账号存档
- `img_map.js` — 图标映射（团队徽标 / 角色头像 / 属性图案）
- `img_links.txt` — 远程图片链接表（可覆盖上面的本地图标）
- `gy_data.js` — 「关于」页链接数据
</details>

<details>
<summary><b>font/</b> — 字体</summary>

- `OPPO_font.ttf` — OPPO Sans 字体
</details>

<details>
<summary><b>icon/</b> — 图片素材（卡片图、团体图标、角色头像、底栏图标）</summary>

- `25H/` `Leoneed/` `MMJ/` `VBS/` `VOCALOID/` `WS/` — 按团体分组的卡片图
- `Tuant/` — 团体徽标、角色头像与信息图（含 `Attributes/` 属性图案、`Information/` 角色信息图）
- `mine/` — 底栏图标
- `icon.png` — 站点图标
</details>

<details>
<summary><b>README.md / README_en.md</b> — 文档</summary>

- `README.md` — 中文说明（本文件）
- `README_en.md` — 英文说明
</details>

---

## 🚀 本地运行

纯静态页面，**无需安装依赖**。

**方式一：本地静态服务器（推荐）**

```bash
python3 -m http.server 8000
```

然后访问 <http://localhost:8000>。

README 阅读器和远程图片表都依赖 `fetch`，用这种方式打开才能正常工作。

**方式二：直接双击 `index.html`**

部分浏览器会限制 `file://` 下的脚本与 fetch：页面可能空白，「其他」页会提示加载失败。遇到这种情况改用方式一。

---

## 🔧 维护指南

所有内容都在数据文件里，改数据即可，不需要动页面逻辑。

### 新增 / 修改卡片

编辑 `data/tyu/1.tyu` 里的 `cardsData` 数组（默认账号）：

```js
{
  "group": "Leo/need",        // 所属团队
  "character": "天马咲希",     // 角色名
  "type": "常驻",             // 卡牌类型
  "attr": "cool",             // cool / cute / happy / mysterious / pure
  "card_name": "谢意满满！",   // 卡名
  "image": "icon/Leoneed/1098.webp"
}
```

统计、计数、筛选选项都由数据实时算出来，新增卡片后不需要改任何常量。

### 增加一个账号

1. 复制 `data/tyu/1.tyu` 为 `data/tyu/3.tyu`（文件名接着现有序号往下排）
2. 改里面的 `cardsData`，并把头部 `"name"` 改成想要的账号名
3. 刷新页面，页面会按 1 → 2 → 3 的顺序加载，账号面板里就能看到了

> 也可以用页面里的「保存为 .tyu」导出当前账号，再放进 `data/tyu/`。

### 把筛选图标换成网络图片

编辑 `data/img_links.txt`，每行一条：

```txt
char:星乃一歌 = https://your-cdn.example.com/ichika.png
group:Leo/need = https://your-cdn.example.com/ln.png
attr:cool = https://your-cdn.example.com/cool.png
```

键名是 `char:<角色名>` / `group:<团队名>` / `attr:<属性>`，完整清单见文件开头注释。改完刷新即可，不影响其他图标。

### 修改「关于」页链接

编辑 `data/gy_data.js` 的 `linkData` 数组（角色 → pjsk.moe 资料页等）。

### 让更新立即生效

上传新文件后，点右上角「刷新数据」——页面与所有本地脚本会重新下载，立刻看到最新内容。

普通访客不带这个参数，走浏览器缓存；GitHub Pages 的缓存约 10 分钟后过期自动更新。

### 替换字体

字体路径固定为 `font/OPPO_font.ttf`。替换后把 `css/style.css`、`detail.html`、`external.html` 里的 `OPPO_font.ttf?v=1` 改成 `v=2`（或更大），否则浏览器可能继续用缓存里的旧字体。

### 换回旧版外观

删除 `index.html` 与 `qita.html` 中的 `<link rel="stylesheet" href="css/coui.css">` 即可。

---

## 🛠 技术栈

- 纯 HTML + CSS + JavaScript，原生，无框架、无打包工具
- 无后端、无数据库，可完全离线运行
- 自写轻量 Markdown 渲染器（`js/readme.js`）
- 自写筛选控件（`js/filters.js`），不依赖任何 UI 库
- 部署：GitHub Pages

---

## 📝 版本历史

**1.1（最新）**

- 🐞 **修复导入 `.tyu` 失败**：解析器先匹配到了文件头注释里的示例 `const cardsData = [...]`，把注释当数据去求值；现在先剥离注释再解析
- 🎨 **卡片详情页**改为 COUI：灰底 + 白色浮层卡、返回胶囊按钮、信息区移到卡片底部、类型 / 属性标签用团队色与属性色的浅底胶囊、跟随明暗主题
- 🎨 **外链确认页**改为 COUI：圆形警告图标、地址块自动换行、风险提示块、主 / 次胶囊按钮、支持 Esc 关闭

**1.0**

- **界面**：整体重构为 COUI（ColorOS 17）
- **筛选**：原生下拉 → 右下角按钮 + 半透明面板
- **新增**：统计页、账号存档（`.tyu`）、远程图片表、可调高度 README 框
- **结构**：脚本与样式归入 `js/` 与 `css/`

---

## 📦 部署

已开启 GitHub Pages，推送到 `main` 分支后自动发布：

- 在线地址：https://a39yile.github.io/PJSK_LH/

---

## ⚠️ 版权声明

《世界计划 多彩舞台！》（Project SEKAI: Colorful Stage!）及其相关角色、卡片、图像等素材的版权归 SEGA / Crypton Future Media 等权利方所有。

站点使用的 OPPO Sans 字体版权归 OPPO 所有，按其官方许可条款使用。

角色代表色取自 [pjsk.moe](https://pjsk.moe/zh-cn/) 公开的角色页配色，仅用于本项目的图表着色。

本项目为非商业性的个人收藏 / 学习用途同人作品，所有游戏素材仅用于展示个人收集，请勿用于商业用途。如权利方提出异议，将第一时间移除相关内容。
