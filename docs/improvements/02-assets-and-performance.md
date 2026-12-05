# 02. 静态资源体积、前端性能与 SEO / PWA

## 1. 多张封面图与特效图体积严重超标（P0）

- **位置**：`public/img/cover/` 与 `public/img/effects/`
- **实测数据**：
  | 文件路径 | 当前体积 | 说明 |
  | --- | --- | --- |
  | `public/img/cover/15.webp` | **3,731.5 KB (~3.7 MB)** | 默认随机封面池成员 |
  | `public/img/cover/5.webp` | **3,298.2 KB (~3.3 MB)** | 首页精选分类「项目」固定封面 |
  | `public/img/cover/20.webp` | **2,965.8 KB (~3.0 MB)** | 首页精选分类「论文」固定封面 |
  | `public/img/effects/sparkles.gif` | **1,920.8 KB (~1.9 MB)** | 特效动图 |
  | `public/img/cover/22.webp` | **1,361.4 KB (~1.36 MB)** | 封面资源 |
  | `public/img/paper/DRGCL公开的对比图.jpg` | **521.2 KB** | 论文配图（且文件名含中文） |
- **影响**：首页精选分类卡片直接加载 `5.webp` 与 `20.webp`，仅两张卡片就会消耗超过 6 MB 下行带宽，明显拖慢首屏 LCP 与移动端访问体验。
- **建议做法**：
  - 使用 `sharp` 将所有封面图限制最大宽度（如 `1600px`）并以 `quality: 80~82` 重新压缩为 WebP，单张控制在 **80~250 KB**；
  - 评估 `sparkles.gif` 是否实际被引用，若仍在使用可转为体积小得多的 WebP 动图或降低帧率/分辨率；
  - 压缩完成后执行 `pnpm generate:lqips` 同步更新占位图数据。

## 2. 缺少移动端图标与主题色元信息（P1）

- **位置**：[`src/layouts/HeadMeta.astro`](../../src/layouts/HeadMeta.astro) 与 `public/`
- **现状问题**：
  - 当前已配备 `favicon.ico` 与 `favicon.svg`，但尚未提供 iOS Safari 添加到主屏幕使用的 `apple-touch-icon.png`（180×180）；
  - 缺少 `<meta name="theme-color">`（可配合 `media="(prefers-color-scheme: light/dark)"` 分别指定亮色/暗色地址栏配色）；
  - 缺少 `public/site.webmanifest`（PWA 图标与站点名称清单）。
- **建议做法**：基于现有的 `public/favicon.svg` 导出 `180×180`（`apple-touch-icon.png`）、`192×192` 与 `512×512` PNG，并在 `HeadMeta.astro` 中补充对应 `<link>` 与 `<meta>` 标签。

## 3. 首页与归档页缺少基础 JSON-LD 结构化数据（P2）

- **位置**：[`src/layouts/HeadMeta.astro`](../../src/layouts/HeadMeta.astro)
- **现状问题**：目前仅在文章详情页（`src/pages/post/[...slug].astro`）与 Moments 消息页注入了 `application/ld+json`，首页尚未输出 `WebSite` / `Person` 结构化数据。
- **建议做法**：在首页补充轻量的 `WebSite` + `Person` JSON-LD，有助于搜索引擎准确识别站名、站长信息与站内结构。
