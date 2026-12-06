# PJSK_LH

> Project SEKAI card personal collection gallery · Static web version

[中文](README.md)

A **purely static, offline-capable** card collection gallery for *Project SEKAI: Colorful Stage!* (プロジェクトセカイ). No backend, no build step — just open the page to browse your collection and filter it quickly by unit, character, card type, and attribute.

🌐 Live demo: https://a39yile.github.io/PJSK_LH/

## ✨ Features

- **Card gallery**: **83 cards** organized into the six main units
  - Leo/need · MORE MORE JUMP! · Vivid BAD SQUAD · Wonderlands×Showtime · 25时，在Nightcord见 (25-ji, Nightcord de.) · Virtual Singers
- **Multi-dimensional filtering**: combine filters by *keyword / card type / unit / character / attribute*
  - Card types: Permanent (常驻), Limited (期间限定), WL Limited (WL限定), BFES, CFES, Collaboration Limited (联动限定), Birthday (生日)
- **Shareable filter state**: filter conditions are synced to the URL (`pushState`), so the link can be copied and the state survives a refresh
- **Collapsible unit sections**: tap the top icon bar to expand / collapse a unit
- **Single page, three views**: `#home` (gallery), `#mine` (About), and `#qita` (Other) switch instantly via hash routing
- **Card detail view**: tap a card to see the full image with a two-line info bar (card name / type / character); tap the character name to jump to the corresponding unit
- **Safe external-link interstitials**: all outbound links go through `external.html` for confirmation, and only `http/https` is allowed (blocks `javascript:` injection)
- **One-tap data refresh**: the "刷新数据" button appends a timestamp to the URL so the page and every local script bypass browser and CDN caches, fetching the newest content immediately
- **Built-in README reader**: the "Other" view reads the README from the `main` branch on GitHub and switches between `zh` / `en`, remembering your last choice; if GitHub is unreachable it falls back to the local copy
- **Custom font**: the whole site uses OPPO Sans from the `font/` directory, with automatic fallback when the file is missing
- **Light / Dark theme**: remembers your preference (localStorage) and adapts to system preference and in-app WebViews
- **Responsive layout**: optimized for both mobile and desktop

## 📊 Collection Overview

| Unit | Cards |
|---|---|
| MORE MORE JUMP! | 23 |
| Virtual Singers | 15 |
| Leo/need | 13 |
| Wonderlands×Showtime | 12 |
| Vivid BAD SQUAD | 9 |
| 25时，在Nightcord见 | 9 |
| **Total** | **81** |

## 🗂 Directory Structure

```
PJSK_LH/
├── index.html          # Single-page entry (gallery / About / Other views)
├── detail.html         # Card detail view
├── external.html       # Outbound link confirmation page
├── mine.html           # Legacy entry, redirects to index.html#mine
├── qita.html           # Standalone Other page (README reader)
├── app.js              # Gallery logic (filtering / URL sync / routing / rendering)
├── readme.js           # README reader for the Other view (Markdown renderer + language switch)
├── script.js           # Theme toggle, refresh button, external-link interception
├── style.css           # Global styles
├── data/
│   ├── zy_data.js      # Card data cardsData (81 entries)
│   └── gy_data.js      # About-page link data linkData
├── font/
│   └── OPPO_font.ttf   # Custom font (OPPO Sans)
├── icon/               # Card images, unit icons, character avatars, backgrounds
├── README.md           # Chinese documentation
└── README_en.md        # English documentation (this file)
```

## 🚀 Running Locally

This is a purely static site with **no dependencies**. Pick either method:

**Option 1: Local static server (recommended)**

```bash
# Run in the project root
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser.

The README reader uses `fetch` to load Markdown, so it only works when the site is served over HTTP.

**Option 2: Open the file directly**

Double-click `index.html`. Some browsers restrict scripts loaded from `file://` for security reasons; if the page is blank or the Other view reports a loading error, use Option 1 instead.

## 📝 Maintenance

All content lives in data files — edit the data, no page logic changes required.

**Add / edit a card**

Edit the `cardsData` array in `data/zy_data.js`. Each entry looks like:

```js
{
  "group": "Leo/need",        // unit
  "character": "天马咲希",     // character name
  "type": "常驻",             // card type
  "card_name": "谢意满满！",   // card name
  "image": "icon/Leoneed/1098.webp"  // image path
}
```

**Edit the About-page links**

Edit the `linkData` array in `data/gy_data.js` (character → pjsk.moe profile links, etc.).

**Make updates show up immediately**

After uploading new files, tap "刷新数据" in the top-right corner. The page and all scripts are re-downloaded, so the latest data appears at once.

Regular visitors do not carry that parameter and will use the browser cache. GitHub Pages cache entries typically expire within about 10 minutes, after which the update appears automatically.

**Replace the font**

The font path is always `font/OPPO_font.ttf`. After replacing the file, bump `OPPO_font.ttf?v=1` to `v=2` (or higher) in `style.css`, `detail.html`, and `external.html`; otherwise browsers may keep serving the cached font.

**Edit this documentation**

Edit `README.md` / `README_en.md` and push to `main`. The site's Other view prefers the GitHub version, so no redeploy of page code is needed; the local copy is only a fallback when the network is unavailable.

## 🛠 Tech Stack

- Plain HTML + CSS + JavaScript (no framework, no bundler)
- No backend and no database; runs fully offline
- A small hand-written Markdown renderer (`readme.js`) with no third-party dependencies
- Deployment: GitHub Pages

## 📦 Deployment

GitHub Pages is enabled for this repository. Pushing to `main` publishes automatically:

- Live site: https://a39yile.github.io/PJSK_LH/

## ⚠️ Copyright

*Project SEKAI: Colorful Stage!* and its characters, cards, and artwork are the property of SEGA / Crypton Future Media and other rights holders.

The OPPO Sans typeface is the property of OPPO and is used under its official license terms.

This is a non-commercial fan project for personal collection and learning purposes. All game assets are shown only to display a personal collection; do not use them commercially. Content will be removed promptly upon request from the rights holders.
