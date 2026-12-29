# www.救世主 — 無数の明日、ただ一つの昨日

1998–2005年日本个人网站 / GeoCities / Web 1.0 / *Serial Experiments Lain* / 终之空 / 素晴日 风格的原生静态个人网站（纯 HTML + CSS + JavaScript，无构建依赖）。

## 文件结构

- `index.html` — 首页入口（10 句核心文案、机械式访客计数器、`1999/07/20`、`ENTER`、隐藏入口）
- `top.html` — 主案内页（经典左右分栏菜单、滚动字幕、自动追記日志）
- `about.html` — Ⅰ. 私について（个人简介与 100 问节选）
- `diary.html` — Ⅱ. 観測記録（1999 年日记、错乱日期 `1999/07/32`、按访问者当前真实时间生成的自动更新条目）
- `gallery.html` — Ⅲ. 写真館（6 组原创低分辨率失真摄影/GIF 与原图暗房弹窗）
- `essay.html` — Ⅳ. 思考実験（存在主义与意识流随笔）
- `music.html` — Ⅴ. 音楽室（原生 Web Audio 极简 MIDI 氛围播放器 + 推荐曲目链接）
- `bbs.html` — Ⅵ. 掲示板（1999 CGI 风格留言板，`localStorage` 本地持久化 + 延迟幽灵自动回复）
- `links.html` — Ⅶ. リンク集（88×31 像素 Banner、死链与 WebRing）
- `nowhere.html` → `layer2.html` → `layer3.html` — Ⅷ. 存在しないページ 及三层隐藏秘密页面
- `404.html` — 独立设计的 1999 Apache 风格 404 页面
- `css/style.css` — 核心 Web 1.0 样式、CRT 扫描线、白昼过曝世界观样式与移动端/iPhone Safari 适配
- `js/anomaly.js` — 诡异交互引擎（计数器故障、再访问文本微变、Shift_JIS 乱码、日期漂移、凌晨 00:00–04:59 特别欢迎语、5 连击世界观切换）
- `js/bbs.js` — 留言板脚本
- `js/audio.js` — 音乐室原生 Web Audio 合成器
- `img/` — 低分辨率压缩 JPEG、动态 GIF、像素图标与 88×31 Banner

## 诡异交互触发说明（均无突然惊吓）

1. **再访问文本变化**：刷新或再次打开同一页面（第 2 次、第 3 次及以上），部分句子会发生细微改写，并显现隐藏附言。
2. **凌晨特别欢迎语**：本地时间 `00:00–04:59` 自动触发；也可在任意时间访问 `index.html?hour=2` 或 `top.html?hour=2` 预览。
3. **5 连击进入另一套世界观（白昼・過曝領域 / 終ノ空）**：连续点击任意页面的站点标题 `www.救世主`、首页的 `神様、応答なし`、或侧边栏眼睛图标 5 次，即可切换至全站白昼过曝世界观（文案内涵同步改变，支持顶部一键返回夜晚模式；也可通过 `?world=day` 直接预览）。
4. **多层隐藏页面**：通过首页底部暗色隐藏链接 `［　］`、各页隐藏文字或菜单第 Ⅷ 项进入 `nowhere.html` → `layer2.html` → `layer3.html`。

## 免费部署说明

本网站为纯静态文件，可直接免费部署到 **Cloudflare Pages** 或 **GitHub Pages**（均自动识别根目录 `404.html`）：

- **Cloudflare Pages**：在 Cloudflare Dashboard → Workers & Pages → Create → Pages → 直接上传整个 `kyuseishu-site/` 文件夹（Direct Upload），或连接 Git 仓库（Build command 留空，Output directory 填 `/`）。
- **GitHub Pages**：将本目录推送至 GitHub 仓库的 `main` 分支，在 Repository Settings → Pages → Source 选择 `Deploy from a branch` (`main` / `root`) 即可上线。
