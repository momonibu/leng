# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 语言要求

所有回答、注释、commit 信息均使用中文。
当你需要知道这小程序是做什么的时候，去参考[小程序核心逻辑]这个文件里面的内容。
当你需要知道这小程序ui设计的时候，去参考[小程序ui设计]这个文件里面的内容。

## Project Overview

uni-app (Vue 3) mini-program — "乐耕有道农场" (Happy Farming Farm), a virtual farming game with ad monetization. Target platform: WeChat Mini Program (appid: `wx929c2c1e4c4f62f0`). Also compatible with Alipay, Baidu, Toutiao, and 5+App.

## Build & Development

No root `package.json`. This project uses HBuilderX IDE for building and previewing.

- **Run on WeChat DevTools**: Open in HBuilderX → Run → WeChat Mini Program
- **Build for production**: HBuilderX → Publish → WeChat Mini Program
- **Cloud backend**: uniCloud on Alibaba Cloud (`uniCloud-aliyun/`)
- **Cloud database queries** are in `uniCloud-aliyun/database/JQL查询.jql`

## Architecture

```
App.vue              # Global lifecycle (onLaunch/onShow), global CSS tokens
main.js              # Vue 3 createSSRApp entry (Vue 3-only, VUE2 blocks dead)
pages.json           # Routes, tab bar (5 tabs), globalStyle
uni.scss             # Design tokens — colors, spacing, typography, shadows
utils/index.js       # All game logic — crops, fish, mining, animals, tasks, ads, payments, user data CRUD
pages/               # 11 pages, one per directory, each with {name}.vue
static/              # Tab icons (/tabs/), logo.png
uniCloud-aliyun/     # Cloud functions (empty), database JQL queries
uni_modules/         # uni-id-common, uni-config-center (identity/auth modules)
```

Key pages: `login`, `index` (home), `farm`, `task`, `asset`, `mine`, `farming`, `fishing`, `mining`, `pay`, `invite`.

## State Management

No Pinia/Vuex. All state is persisted via `uni.getStorageSync('userData')` / `uni.setStorageSync('userData')`. The `utils/index.js` file is the single source of truth for game data model and logic:

- `getUserData()` / `saveUserData()` — read/write persistent user state
- `addZhNongZhi(amount, source, platform)` — adds "助农值" (in-app currency) with a freeze period
- `unlockZhNongZhi()` — checks and releases expired frozen currency
- `canWatchAd()` / `recordAdWatch()` — ad gate logic (max 200/day, 20s cooldown)
- Game constants: `cropTypes`, `fishTypes`, `mineTypes`, `animalTypes`, `taskTypes`, `adPlatforms`, `payTypes`

Currency model: 助农值 = 120:1 RMB. Ads have a 7-14 day freeze before earnings become available.

## Code Patterns

- All pages use `navigationStyle: "custom"` (hide system nav bar)
- Tab bar uses custom icon images from `static/tabs/`
- Green color theme: primary `#3f6839`, background `#f9faf3`/`#f5f6f0`
- Global CSS utility classes in `App.vue`: `.btn`, `.btn-primary`, `.btn-secondary`, `.card`, `.text-primary`, `.text-secondary`, `.text-muted`
- Scripts in `scripts/` are one-off icon generation helpers, not part of the build pipeline
