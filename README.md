# PJSK_LH

> 世界计划（Project SEKAI）卡片个人收集图鉴 · 纯静态网页版

🌐 其他语言：[English](README_en.md)

一个**纯静态、可离线运行**的《世界计划 多彩舞台！（プロジェクトセカイ / Project SEKAI: Colorful Stage!）》**卡片收藏图鉴**。无需后端、无需构建，打开网页即可浏览卡片收集，并按团队、角色、卡牌类型、属性快速筛选。

🌐 在线预览：https://a39yile.github.io/PJSK_LH/

## ✨ 功能特性

- **卡片图鉴**：收录 **84 张**卡片，按六大团体分组展示
  - Leo/need · MORE MORE JUMP! · Vivid BAD SQUAD · Wonderlands×Showtime · 25时，在Nightcord见 · Virtual Singers
- **多维筛选**：支持按「搜索关键词 / 卡牌类型 / 团队 / 角色 / 属性」组合筛选
  - 卡牌类型：常驻、期间限定、WL限定、BFES、CFES、联动限定、生日
- **筛选状态可分享**：筛选条件同步到 URL（`pushState`），可复制链接分享，刷新不丢失
- **团队分组折叠**：点击顶部图标栏可展开 / 收起对应团队
- **单页三视图**：`#home`（图鉴）、`#mine`（关于）、`#qita`（其他）通过 hash 无刷新切换
- **卡片详情页**：点击卡片查看大图，底部两排信息（卡名 / 类型 / 角色），点击角色名可跳转到对应团队
- **外链安全中转**：所有外部链接经 `external.html` 二次确认页跳转，仅放行 `http/https`，防止 `javascript:` 注入
- **一键刷新数据**：右上角「刷新数据」按钮会给地址追加时间戳，让页面与所有本地脚本绕过浏览器和 CDN 缓存，立即拿到最新内容
- **内置 README 阅读器**：「其他」页优先读取 GitHub 仓库 `main` 分支上的 README，支持 `zh` / `en` 一键切换并记住上次选择；GitHub 不可达时自动回退到本地副本
- **自定义字体**：全站使用 OPPO Sans，字体文件放在 `font/` 目录，缺失时自动回退到系统字体
- **明暗主题**：支持浅色 / 深色主题，记忆偏好（localStorage），并适配系统偏好与 APP 内 WebView
- **响应式布局**：移动端与 PC 端均做了适配

## 📊 收录概况

| 团体 | 卡片数 |
|---|---|
| MORE MORE JUMP! | 23 |
| Virtual Singers | 15 |
| Leo/need | 13 |
| Wonderlands×Showtime | 12 |
| Vivid BAD SQUAD | 9 |
| 25时，在Nightcord见 | 9 |
| **合计** | **81** |

## 🗂 目录结构

```
PJSK_LH/
├── index.html          # 单页入口（图鉴 / 关于 / 其他 三个视图）
├── detail.html         # 卡片详情大图页
├── external.html       # 外部链接确认中转页
├── mine.html           # 旧入口，跳转到 index.html#mine
├── qita.html           # 「其他」独立页（可直接打开阅读 README）
├── app.js              # 图鉴核心逻辑（筛选 / URL 同步 / 路由 / 渲染）
├── readme.js           # 「其他」页 README 阅读器（Markdown 渲染 + 语言切换）
├── script.js           # 主题切换、刷新按钮、外链拦截
├── style.css           # 全站样式
├── data/
│   ├── zy_data.js      # 卡片数据 cardsData（81 张）
│   └── gy_data.js      # 「关于」页链接数据 linkData
├── font/
│   └── OPPO_font.ttf   # 自定义字体（OPPO Sans）
├── icon/               # 卡片图、团体图标、角色头像、背景图等素材
├── README.md           # 中文说明（即本文件）
└── README_en.md        # 英文说明
```

## 🚀 本地运行

本项目是纯静态页面，**无需安装任何依赖**。两种方式任选其一：

**方式一：本地静态服务器（推荐）**

```bash
# 在项目根目录执行
python3 -m http.server 8000
```

然后浏览器访问 http://localhost:8000 。

网页里的 README 阅读器需要 `fetch` 读取 Markdown，用这种方式打开才能正常工作。

**方式二：直接打开**

直接双击 `index.html` 用浏览器打开即可。部分浏览器对本地 `file://` 加载脚本有跨域限制，若页面空白或「其他」页提示加载失败，请改用方式一。

## 📝 维护指南

所有内容都集中在数据文件里，改数据即可，不需要动页面逻辑。

**新增 / 修改卡片**

编辑 `data/zy_data.js` 中的 `cardsData` 数组，每条记录包含：

```js
{
  "group": "Leo/need",        // 所属团队
  "character": "天马咲希",     // 角色名
  "type": "常驻",             // 卡牌类型
  "card_name": "谢意满满！",   // 卡名
  "image": "icon/Leoneed/1098.webp"  // 图片路径
}
```

**修改「关于」页链接**

编辑 `data/gy_data.js` 中的 `linkData` 数组（角色 → pjsk.moe 资料页等）。

**让更新立即生效**

上传新文件后，打开页面点右上角「刷新数据」，页面和脚本都会重新下载，立刻看到最新数据。

普通访客不带这个参数，会走浏览器缓存。GitHub Pages 的缓存一般在 10 分钟左右过期，之后自动更新。

**替换字体**

字体路径固定为 `font/OPPO_font.ttf`。替换文件后，把 `style.css`、`detail.html`、`external.html` 里的 `OPPO_font.ttf?v=1` 改成 `v=2`（或更大数字），否则浏览器可能继续使用缓存中的旧字体。

**修改本说明**

直接编辑 `README.md` / `README_en.md` 并推送到 `main`。网站「其他」页会优先读取 GitHub 上的版本，不必等页面重新部署；本地副本只在网络不可达时兜底。

## 🛠 技术栈

- 纯 HTML + CSS + JavaScript（原生，无框架、无打包工具）
- 无后端、无数据库，可完全离线运行
- 自写的轻量 Markdown 渲染器（`readme.js`），无第三方依赖
- 部署：GitHub Pages

## 📦 部署

仓库已开启 GitHub Pages，推送到 `main` 分支后自动发布：

- 在线地址：https://a39yile.github.io/PJSK_LH/

## ⚠️ 版权声明

《世界计划 多彩舞台！》（Project SEKAI: Colorful Stage!）及其相关角色、卡片、图像等素材的版权归 SEGA / Crypton Future Media 等权利方所有。

站点使用的 OPPO Sans 字体版权归 OPPO 所有，按其官方许可条款使用。

本项目为非商业性的个人收藏 / 学习用途同人作品，所有游戏素材仅用于展示个人收集，请勿用于商业用途。如权利方提出异议，将第一时间移除相关内容。
