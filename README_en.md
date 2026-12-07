# PJSK_LH

> A card collection gallery for *Project SEKAI (Hatsune Miku: Colorful Stage!)* · pure static website

🌐 Other languages: [中文](README.md)

A **pure-static, fully offline** card collection gallery for *プロジェクトセカイ カラフルステージ！ feat. 初音ミク / Project SEKAI: Colorful Stage!*. No backend, no build step — open the page and browse your collection, filtered by unit, character, card type and attribute.

🌐 Live demo: https://a39yile.github.io/PJSK_LH/

## ✨ Features

- **Card gallery**: **84 cards** organized into the six main units
  - Leo/need · MORE MORE JUMP! · Vivid BAD SQUAD · Wonderlands×Showtime · 25时，在Nightcord见 (25-ji, Nightcord de.) · Virtual Singers
- **Multi-dimensional filtering**: a round button in the bottom-right corner opens a translucent floating panel for *unit / character / card type / attribute*, paired with the search box
  - The panel stays in the corner instead of pushing the page down: two columns, two rows, changes apply instantly, and a badge on the button counts active filters
  - Options carry icons — unit logos, round character portraits, attribute symbols — all replaceable with remote images (see *Remote icon table* below)
  - Card types: Permanent (常驻), Limited (期间限定), WL Limited (WL限定), BFES, CFES, Collaboration Limited (联动限定), Birthday (生日)
  - Every control is custom-drawn, no native `<select>`; keyboard ↑ / ↓ / Enter / Esc supported
- **Shareable filter state**: filter conditions are synced to the URL (`pushState`), so the link can be copied and the state survives a refresh
- **Collapsible unit sections**: tap the icon bar to expand / collapse a unit
- **Stats page**: a "统计" item in the bottom navigation charts the distribution of units / card types / attributes / characters as ratio bars — every number is computed live from the current account's data
  - Two scopes: "全部" (all cards) or "当前筛选" (the current filter result)
  - Characters list the top 12, the rest collapse into a single hint line
- **Single page, three views**: `#home` (gallery), `#stats` (stats), `#mine` (About) and `#qita` (Other) switch instantly via hash routing
- **Card detail view**: tap a card to see the full image with a two-line info bar (card name / type / character); tap the character name to jump to the corresponding unit
- **Safe external-link interstitials**: all outbound links go through `external.html` for confirmation, and only `http/https` is allowed (blocks `javascript:` injection)
- **One-tap data refresh**: the "刷新数据" button appends a timestamp to the URL so the page and every local script bypass browser and CDN caches, fetching the newest content immediately
- **Built-in README reader**: the "Other" view reads the README from the `main` branch on GitHub and switches between `zh` / `en`, remembering your last choice; if GitHub is unreachable it falls back to the local copy
  - The reading box is resizable (default 380px): drag the bottom handle or use ↑ / ↓ / PgUp / PgDn, double-click to reset; it scrolls on its own and remembers its height
- **Account switching**: keep several card datasets ("accounts") side by side, each with its own filter memory
  - Sources: the built-in data, a "new account" stored in localStorage, or an imported `.js` / `.json` file
  - "Scan data dir" auto-discovers the `.tyu` archives under `data/tyu/`
  - Rename, export the current account, delete accounts; the last used account is restored on next visit
- **Remote icon table**: one line per icon in `data/img_links.txt` — `kind:key = image URL` — swaps the unit / character / attribute icons for images on your own host or CDN
  - Accepts `http(s)://` URLs and relative paths; missing or failed images fall back to the built-in icons
  - The full key list and examples live in the comment header of that file
- **Custom font**: the whole site uses OPPO Sans from the `font/` directory, with automatic fallback when the file is missing
- **COUI visual style**: the whole UI follows the ColorOS 17 design language (24px cards, `#3482FF` primary, pill buttons, four-level text tiers, very light shadows), isolated in `css/coui.css` — remove that one `<link>` to go back to the previous look
- **Light / Dark theme**: remembers your preference (localStorage) and adapts to system preference and in-app WebViews
- **Responsive layout**: tuned for both mobile and desktop (unit bar is two rows on phones, one row on PC; the filter panel is width-capped and docked to the bottom-right on PC)

## 📊 Collection Overview

| Unit | Cards |
|---|---|
| MORE MORE JUMP! | 24 |
| Virtual Singers | 15 |
| Leo/need | 14 |
| Wonderlands×Showtime | 13 |
| Vivid BAD SQUAD | 9 |
| 25时，在Nightcord见 | 9 |
| **Total** | **84** |

## 🗂 Directory Structure

```
PJSK_LH/
├── index.html              # Single-page entry (gallery / stats / About / Other)
├── detail.html             # Card detail view
├── external.html           # Outbound link confirmation page
├── mine.html               # Legacy entry, redirects to index.html#mine
├── qita.html               # Standalone "Other" page (README reader)
├── css/
│   ├── style.css           # Base styles
│   └── coui.css            # COUI (ColorOS 17) skin, loaded after style.css
├── js/
│   ├── app.js              # Core gallery logic (filter / URL sync / routing / render)
│   ├── filters.js          # Filter UI (round button + translucent panel + custom listbox)
│   ├── account.js          # Account switcher (multiple data profiles)
│   ├── account-boot.js     # Loads account archives (1.tyu, 2.tyu, …) at startup
│   ├── account-list.js     # Extra account archive manifest (optional)
│   ├── readme.js           # README reader (Markdown render + language switch)
│   ├── readme-size.js      # Resizable README box
│   ├── stats.js            # Stats page (unit / type / attribute / character distribution)
│   └── script.js           # Theme toggle, refresh button, external-link guard
├── data/
│   ├── tyu/
│   │   └── 1.tyu           # Default account archive (84 entries)
│   ├── img_map.js          # Icon map (unit logos / character portraits / attribute symbols)
│   ├── img_links.txt       # Remote image table (overrides the local icons)
│   └── gy_data.js          # "About" page link data
├── font/
│   └── OPPO_font.ttf       # OPPO Sans webfont
├── icon/                   # Card art, unit icons, character portraits, backgrounds
├── README.md               # Chinese documentation
└── README_en.md            # English documentation (this file)
```

## 📝 Changelog

See [CHANGELOG.md](../CHANGELOG.md) in the repository root.

**1.0 vs 0.4.1**

- **UI**: rebuilt in COUI (ColorOS 17) — white cards on a light-grey canvas, 24px radii, `#3482FF` primary, pill buttons, four text tiers; unit bar is one row on PC and two rows on phones
- **Filtering**: native `<select>` removed — a round bottom-right button opens a translucent frosted panel with icons and full keyboard support
- **New stats page**: bar charts for units / card types / attributes / characters, official character colors, and a big total-count card
- **New account archives**: one `.tyu` file per account under `data/tyu/`, the account name lives inside the file, loaded in numeric order at startup
- **New remote icon table**: one line in `data/img_links.txt` swaps any unit / character / attribute icon
- **README box**: collapsible, resizable, scrolls internally
- **Structure**: scripts and styles moved into `js/` and `css/`

## 🚀 Running Locally

This is a pure static site — **no dependencies to install**. Pick either way:

**Option 1: a local static server (recommended)**

```bash
# Run in the project root
python3 -m http.server 8000
```

Then open http://localhost:8000 . The README reader needs `fetch` to load the Markdown, so this is the way to get it working. The remote icon table works the same way — opening the page over `file://` makes the browser block the fetch, and the icons fall back to the bundled ones.

**Option 2: open the file directly**

Double-click `index.html`. Some browsers restrict scripts over `file://`; if the page is blank or the "Other" view fails to load, use option 1.

## 📝 Maintenance

Everything lives in the data files — edit data, not logic.

**Add / edit a card**

Edit the `cardsData` array in `data/tyu/1.tyu` (the default account). Each entry looks like:

```js
{
  "group": "Leo/need",        // unit
  "character": "天马咲希",     // character
  "type": "常驻",             // card type
  "attr": "cool",             // cool / cute / happy / mysterious / pure
  "card_name": "谢意满满！",   // card name
  "image": "icon/Leoneed/1098.webp"
}
```

**Swap filter icons for remote images**

Edit `data/img_links.txt`, one line per icon:

```txt
char:星乃一歌 = https://your-cdn.example.com/ichika.png
group:Leo/need = https://your-cdn.example.com/ln.png
attr:cool = https://your-cdn.example.com/cool.png
```

Keys are `char:<character>`, `group:<unit>` and `attr:<attribute>`; the full list is in the file's comment header. Refresh the page and it takes effect — other icons are untouched.

**Edit the "About" page links**

Edit the `linkData` array in `data/gy_data.js` (character → pjsk.moe profile pages, etc.).

**Make updates show up immediately**

After uploading new files, click "刷新数据" in the top-right corner: the page and every local script are downloaded again, so you see the latest data right away.

Regular visitors don't carry that parameter and go through the browser cache. GitHub Pages caches for about 10 minutes after a deploy, then updates automatically.

**Replace the font**

The font path is fixed at `font/OPPO_font.ttf`. After replacing the file, bump `OPPO_font.ttf?v=1` to `v=2` (or higher) in `css/style.css`, `detail.html` and `external.html`, otherwise browsers may keep using the cached copy.

**Change the theme skin**

Styles come in two layers: `css/style.css` is the base, `css/coui.css` is the COUI skin on top. To return to the previous palette, remove the `css/coui.css` `<link>` from `index.html` and `qita.html`.

**Edit this document**

Just edit `README.md` / `README_en.md` and push to `main`. The "Other" view prefers the copy on GitHub, so you don't have to wait for a redeploy; the local copy is only a fallback.

## 🛠 Tech Stack

- Pure HTML + CSS + JavaScript (vanilla — no framework, no bundler)
- No backend, no database, works fully offline
- Hand-written lightweight Markdown renderer (`js/readme.js`), no third-party deps
- Hand-written filter controls (`js/filters.js`), no UI library
- Deployment: GitHub Pages

## 📦 Deployment

GitHub Pages is enabled — pushing to `main` publishes automatically:

- Live site: https://a39yile.github.io/PJSK_LH/

## ⚠️ Copyright

All *Project SEKAI* characters, cards and artwork belong to SEGA / Crypton Future Media and the respective rights holders.

The OPPO Sans font used by the site is copyright OPPO and used under its official license terms.

This is a non-commercial fan project for personal collection and learning. All game assets are shown only to display a personal collection — please do not use them commercially. If a rights holder objects, the relevant content will be removed promptly.
