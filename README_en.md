# PJSK_LH

> A card collection gallery for *Project SEKAI (Hatsune Miku: Colorful Stage!)* · pure static website

🌐 Other languages: [中文](README.md)

🌐 Live demo: https://a39yile.github.io/PJSK_LH/

A **pure-static, fully offline** card collection gallery for *プロジェクトセカイ カラフルステージ！ feat. 初音ミク / Project SEKAI: Colorful Stage!*.
No backend, no build step, no third-party dependencies — open the page and browse your collection, filter by unit / character / card type / attribute, and see your collection stats.

---

## ✨ Features

### Gallery

- No upper limit on card count — it grows with your archive data, organized into the six main units
  - Leo/need · MORE MORE JUMP! · Vivid BAD SQUAD · Wonderlands×Showtime · 25时，在Nightcord见 (25-ji, Nightcord de.) · Virtual Singers
- Tap a unit icon to expand / collapse its cards
- Tap a card for the full image; the info bar shows card name / type / character, and tapping the character jumps to that unit

### Filtering

- A **round floating button** in the bottom-right opens a **translucent frosted panel** — two columns: unit / character, then card type / attribute
- Every control is custom-drawn, no native `<select>`; selected rows get a checkmark and primary tint, with ↑ ↓ / Enter / Esc keyboard support
- Options carry icons: unit logos, round character portraits, attribute symbols
- A badge on the button counts active filters; the button turns solid primary while any filter is on
- Search box matches character or card name, 120 ms debounce, Enter applies immediately
- Filter state syncs to the URL (`pushState`) so a link can be shared and survives a refresh

### Stats

- A "统计" page in the bottom navigation: ratio bars for **units / card types / attributes / characters**
- Characters list the top 5 by default — "展开全部 N 位角色" expands to everyone
- **Character colors** come straight from the MD3 palette seed on each [pjsk.moe](https://pjsk.moe/zh-cn/) character page (light and dark variants); units use the official six colors, attributes use their symbol colors
- A big total-count card at the top shows the number of cards in the current scope
- Two scopes: all cards, or the current filter result

### Account archives

- One **`.tyu` file per account**, kept in `data/tyu/` — the repo ships two:
  - `1.tyu` — the default account (loaded first at startup)
  - `2.tyu` — a second account
- The content is plain JS (`const cardsData = [...]`) loaded with a `<script>` tag — reading works exactly like a `.js` file
- At startup the page tries **1.tyu → 2.tyu → 3.tyu …** in numeric order; the first one that loads becomes the default account
- **The account name lives inside the file**: a `/* PJSK_LH_ACCOUNT { "name": "..." } */` block at the top — renaming means editing the file
- A new account starts at **0 cards**; you can also import `.tyu` / `.js` / `.json`
- Rename, export (save as `.tyu`), delete; the last used account is restored on the next visit
- Each account remembers its own filter state

### Extras

- **Remote icon table**: one line in `data/img_links.txt` (`kind:key = image URL`) swaps any filter icon for an image on your own host or CDN; missing or broken images fall back to the bundled ones
- **Resizable README box**: the "Other" view scrolls internally and remembers its height; it reads the latest README from the repo's `main` branch first and falls back to the local copy offline
- **Safe external links**: everything outbound goes through `external.html`, only `http/https` allowed
- **One-tap data refresh**: appends a timestamp so the page and local scripts bypass browser and CDN caches
- **Light / dark theme**: remembers your choice, follows system preference and in-app WebViews
- **Custom font**: OPPO Sans, with fallback when the file is missing

---

## 🎨 Visual style

The whole UI follows the **COUI (ColorOS 17)** design language. The skin lives in `css/coui.css` and loads after `css/style.css`:

| Item | Spec |
|---|---|
| Canvas / card | `#F1F2F5` light grey + pure white cards |
| Primary | `#3482FF` |
| Radii | cards 24 / inner 16 / tags 12 / pill buttons |
| Text | four tiers at 87% / 54% / 38% / 26% |
| Shadow | only two: card `0 2px 10px` / floating `0 6px 24px` |
| Spacing | multiples of 4 |

> To return to the previous palette, remove the `<link href="css/coui.css">` line from `index.html` and `qita.html`.

---

## 📊 Collection overview

Counts are never hardcoded — totals, stats and filter options are all derived from the archive data at runtime (see the in-page "统计" view). The current data is organized as:

**Six units**

Leo/need · MORE MORE JUMP! · Vivid BAD SQUAD · Wonderlands×Showtime · 25时，在Nightcord见 (25-ji, Nightcord de.) · Virtual Singers

**Card types**

常驻 · 期间限定 · 生日 · 联动限定 · WL限定 · BFES · CFES

**Attributes**

cool · cute · happy · mysterious · pure

---

## 🗂 Directory structure

The root entry files at the top stay flat; every entry below can be folded / expanded:

```
PJSK_LH/
├── index.html                  # Single-page entry (gallery / stats / About / Other)
├── detail.html                 # Card detail view
├── external.html               # Outbound link confirmation page
├── mine.html                   # Legacy entry, redirects to index.html#mine
└── qita.html                   # Standalone "Other" page
```

<details>
<summary><b>css/</b> — styles</summary>

- `style.css` — base styles
- `coui.css` — COUI skin + design tokens (loads after style.css)
</details>

<details>
<summary><b>js/</b> — scripts</summary>

- `app.js` — core: render / filter logic / URL sync / routing
- `filters.js` — filter UI (round button + translucent panel + custom listbox)
- `stats.js` — stats page (four ratio-bar groups, computed live)
- `account.js` — account switch / import / export / rename / delete
- `account-boot.js` — loads data/tyu/*.tyu in numeric order at startup
- `account-list.js` — extra account archive manifest (optional)
- `readme.js` — README renderer (built-in lightweight Markdown)
- `readme-size.js` — resizable README box
- `script.js` — theme toggle / refresh button / external-link guard
</details>

<details>
<summary><b>data/</b> — data</summary>

- `tyu/1.tyu` — default account archive
- `tyu/2.tyu` — second account archive
- `img_map.js` — icon map (unit logos / character portraits / attribute symbols)
- `img_links.txt` — remote image table (overrides the local icons)
- `gy_data.js` — "About" page link data
</details>

<details>
<summary><b>font/</b> — fonts</summary>

- `OPPO_font.ttf` — OPPO Sans webfont
</details>

<details>
<summary><b>icon/</b> — images (card art, unit icons, character portraits, nav icons)</summary>

- `25H/` `Leoneed/` `MMJ/` `VBS/` `VOCALOID/` `WS/` — card art grouped by unit
- `Tuant/` — unit logos, character portraits and info sheets (with `Attributes/` symbols and `Information/` portraits)
- `mine/` — bottom navigation icons
- `icon.png` — site icon
</details>

<details>
<summary><b>README.md / README_en.md</b> — documentation</summary>

- `README.md` — Chinese documentation
- `README_en.md` — English documentation (this file)
</details>

---

## 🚀 Running locally

Pure static site — **nothing to install**.

**Option 1: a local static server (recommended)**

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

The README reader and the remote icon table both rely on `fetch`, so this is the way to get them working.

**Option 2: double-click `index.html`**

Some browsers restrict scripts and `fetch` over `file://`: the page may come up blank and the "Other" view will report a load failure. Use option 1 in that case.

---

## 🔧 Maintenance

Everything lives in the data files — edit data, not logic.

### Add / edit a card

Edit the `cardsData` array in `data/tyu/1.tyu` (the default account):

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

Counts, stats and filter options are all derived from the data — no constants to update.

### Add an account

1. Copy `data/tyu/1.tyu` to `data/tyu/3.tyu` (keep numbering after the existing files)
2. Edit its `cardsData`, and change `"name"` in the header block to the account name you want
3. Refresh — archives load 1 → 2 → 3, and the new account shows up in the account panel

> You can also export the current account with "保存为 .tyu" and drop the file into `data/tyu/`.

### Swap filter icons for remote images

Edit `data/img_links.txt`, one line per icon:

```txt
char:星乃一歌 = https://your-cdn.example.com/ichika.png
group:Leo/need = https://your-cdn.example.com/ln.png
attr:cool = https://your-cdn.example.com/cool.png
```

Keys are `char:<character>` / `group:<unit>` / `attr:<attribute>`; the full list is in the file's comment header. Refresh and it takes effect — other icons are untouched.

### Edit the "About" page links

Edit the `linkData` array in `data/gy_data.js` (character → pjsk.moe profile pages, etc.).

### Make updates show up immediately

After uploading new files, click "刷新数据" in the top-right corner — the page and every local script are re-downloaded.

Regular visitors don't carry that parameter and go through the browser cache; GitHub Pages caches for roughly 10 minutes after a deploy.

### Replace the font

The font path is fixed at `font/OPPO_font.ttf`. After replacing it, bump `OPPO_font.ttf?v=1` to `v=2` (or higher) in `css/style.css`, `detail.html` and `external.html`, or browsers may keep the cached copy.

### Go back to the old look

Remove the `<link rel="stylesheet" href="css/coui.css">` line from `index.html` and `qita.html`.

---

## 🛠 Tech stack

- Pure HTML + CSS + JavaScript — vanilla, no framework, no bundler
- No backend, no database, works fully offline
- Hand-written lightweight Markdown renderer (`js/readme.js`)
- Hand-written filter controls (`js/filters.js`), no UI library
- Deployment: GitHub Pages

---

## 📝 Version history

**1.1 (latest)**

- 🐞 **Fixed `.tyu` import failing**: the parser matched the example `const cardsData = [...]` inside the file header comment; comments are now stripped before parsing
- 🎨 **Card detail page** rebuilt in COUI: grey canvas + white floating card, pill back button, info strip at the bottom of the card, type/attribute tags tinted with the unit and attribute colors, follows the site theme
- 🎨 **External-link page** rebuilt in COUI: circular warning icon, wrapping URL block, risk notice, primary/secondary pill buttons, Esc to close

**1.0**

- **UI**: rebuilt in COUI (ColorOS 17)
- **Filtering**: native selects replaced by a round button + translucent panel
- **New**: stats page, `.tyu` account archives, remote icon table, resizable README box
- **Structure**: scripts and styles moved into `js/` and `css/`

---

## 📦 Deployment

GitHub Pages is enabled — pushing to `main` publishes automatically:

- Live site: https://a39yile.github.io/PJSK_LH/

---

## ⚠️ Copyright

All *Project SEKAI* characters, cards and artwork belong to SEGA / Crypton Future Media and the respective rights holders.

The OPPO Sans font used by the site is copyright OPPO and used under its official license terms.

Character colors are taken from the public character pages on [pjsk.moe](https://pjsk.moe/zh-cn/) and used only to color the charts in this project.

This is a non-commercial fan project for personal collection and learning. All game assets are shown only to display a personal collection — please do not use them commercially. If a rights holder objects, the relevant content will be removed promptly.
