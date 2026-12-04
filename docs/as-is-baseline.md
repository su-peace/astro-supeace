# 现状架构基线（As-Is Baseline）

> 本文档为基于当前源码与配置文件核验定稿的工程基线（Phase 0.5 已合并拍板架构决策）。引用方式统一为「相对路径 + 符号名」。

## 1. 系统拓扑与核心数据流

### 1.1 已拍板治理与演进边界
1. **独立分叉维护**：本项目（`astro-supeace`）已彻底从上游 `astro-koharu` 分叉独立维护，不再执行 `pnpm koharu update`；根目录 `AGENTS.md` 已收口为指向 `.gemini/agent.md` 的薄指针。
2. **部署策略与平台中立**：当前生产暂定 Cloudflare Pages（`site.url: https://supeace.pages.dev`），后续保留迁移至其他平台的可能，因此核心业务层必须保持平台中立（避免强绑定 Cloudflare 专属运行时 API）。仓库现有 `vercel.json`、`docker/`、`deploy/` 均作为**休眠部署模板，暂保留不删**。
3. **休眠待启用资产**：`config/site.yaml` 中当前关闭的 6 个模块（`moments`、`editor`、`bgm`、`christmas`、`analytics.umami`、`comment`）后续均计划启用，属于**休眠待启用资产**而非废弃代码；修改公共层时严禁破坏其契约或当死代码删除。原 `docs/next-plan.md` 已确认过时并归档至 `docs/archive/next-plan.md`。
4. **分层质量门禁**：
   - 默认源码改动：`pnpm check && pnpm test && pnpm build`
   - 涉及 Markdown 管线或写作室：`pnpm check && pnpm test && pnpm test:editor && pnpm build`
   - `pnpm knip` 与 Playwright 浏览器测试暂不作为日常阻断门禁。

### 1.2 配置归一化流
1. **配置真源**：`config/site.yaml`（站点基础信息、i18n、分类映射、特色系列、友链分组、公告、内容处理开关、动效、Moments、写作室、落款 `colophon`、文章动作 `postActions`、导航、评论、统计、SEO、BGM、圣诞特效、Bangumi、本地编辑器）与 `config/i18n-content.yaml`（分类、系列、特色分类、落款的跨语言覆盖）。
2. **双入口消费**：
   - 构建与集成期：`astro.config.mjs` 的 `loadConfigForAstro()` 通过 `yaml` 包同步读取 `config/site.yaml`，驱动 Markdown 插件开关、`editorIntegration`、`momentsRoutes`、`conditionalSnowfall` 与 Astro `i18n` 配置。
   - 应用代码期：`src/lib/config/site.ts` 通过 `@rollup/plugin-yaml` 导入 `config/site.yaml`，调用同目录下的纯归一化函数组装标准化配置；`src/constants/site-config.ts` 作为上层装配层导出 `routers`、`seoConfig`、`umamiSiteStatsConfig`、`momentsConfig`、`bangumiConfig`、`christmasConfig` 等。
3. **当前实例开关现状（核自 `config/site.yaml`）**：
   - 默认语言 `zh`，同时启用 `en`（`ja`、`ko` 设为 `enabled: false`）；已开启 `colophon`（落款）、`bangumi`（追番页）。
   - 休眠待启用模块：`moments.enabled: false`、`editor.enabled: false`、`bgm.enabled: false`、`christmas.enabled: false`、`analytics.umami.enabled: false`、`comment.provider: none`。

### 1.3 静态内容与 Markdown 编译流
1. **内容采集**：`src/content.config.ts` 通过 `astro/loaders` 的 `glob()`（模式来自 `src/lib/content/glob.ts` 的 `BLOG_CONTENT_GLOB_PATTERN`）加载 `src/content/blog/`，以 `dateInSiteTimezone`（来自 `src/lib/date.ts`）统一按站点时区解析日期。
2. **显式 Markdown 管线（`astro.config.mjs`）**：通过 `@astrojs/markdown-remark` 的 `unified()` 构造自定义处理器，插件顺序严格受控：
   - **Remark 阶段**：`remarkShokaPreprocess`（首置重解析）→ `remarkMath` → `remarkShokaSpoiler` → `remarkShokaRuby` → `remarkIns` / `remarkMark` → `remarkDirective` + `remarkEncryptedDirective` → `remarkLinkEmbed`（构建期抓取普通独行链接 OG 数据并读写 `.cache/og-data.json`）。
   - **Shiki 阶段**：`SHIKI_THEMES` + `shokaMetaTransformer` + `collapsibleCodeTransformer`（排除 `mermaid` 语言，由 `lazyMermaid` 集成接管）。
   - **Rehype 阶段**：`rehypeSlug` → `rehypeAutolinkHeadings` → `rehypeShokaAttrs` → `rehypeImagePlaceholder` → `rehypeKatex` → `rehypeEncryptedBlock` → `rehypeEncryptedPost`（末置加密完整渲染子树）。
3. **查询与路由生成**：`src/lib/content/posts.ts`（`getSortedPosts`、`getNonFeaturedPosts`、`getHomePagePosts` 等）与 `categories.ts`、`tags.ts`、`locale.ts`、`post-colophon.ts`、`cache.ts`（`memoize` 构建期记忆化）向上层供电；`src/pages/_shared/routes.ts` 声明多语动态参数空间，产出 `dist/` 静态产物、Pagefind 索引及 `<post>.md` 原文文件（当 `isPostSourceEnabled` 且 `isPostSourcePublic` 为真时）。

### 1.4 运行时客户端增强与外联流
1. **布局壳与启动初始化**：`src/layouts/Layout.astro` 编排 `HeadMeta.astro`、`ClientRouter`、`UmamiAnalytics.astro`、`BootScripts.astro`（内联 FOUC 防护脚本）与 `AppShell.astro`（含 `client:panel` 延迟挂载的交互面板）。
2. **正文增强**：`src/components/common/CustomContent.astro` 挂载 React 岛屿 `ContentEnhancer`（自定义指令 `client:content` 入口 `src/lib/markdown/client-content.ts`）、按需加载 `EmbedHydrator`（`src/components/embed/EmbedHydrator.tsx` 通过 `createPortal` 懒水合 `TweetEmbed`），并在 `<script>` 中调用 `enhanceSpoilers`、`enhanceImages`、`enhanceLinkPreviews`。
3. **客户端外部依赖**：追番数据在客户端直连 Bangumi API（`src/lib/bangumi/`、`src/hooks/useBangumiData.ts`）；字体预设 `wenkai` 按需加载 jsDelivr 样式表（`src/store/settings-constants.ts` 的 `WENKAI_STYLESHEET_HREF`）；BGM（Meting API）、Umami、评论提供商在对应开关开启时于客户端加载。

### 1.5 休眠与工具子系统
- **写作室（Writing Room）**：`editor.enabled: true` 时由 `src/features/editor/integration.ts` 的 `editorIntegration` 注入 `/editor` 与 `/editor/preview` 静态页，并在开发中间件挂载 `handleEditorOGRequest`（`src/features/editor/server/http.ts`）；客户端预览通过同源 iframe（`PreviewFrame.tsx`）与 Web Worker（`render.worker.ts`）执行隔离解析；部署模板含 Vercel Function（`api/editor/og.ts`）、独立 Node（`scripts/editor-og.ts`）与 `deploy/editor/`。
- **碎碎念（Moments）**：`moments.enabled: true` 时在 `src/live.config.ts` 注册 `koharuChannels` Live Collection（`@coszone/koharu-astro/loaders`），在 `astro.config.mjs` 启用 `@astrojs/node`（`mode: 'standalone'`）与 `memoryCache({ max: 1000 })`，并通过 `momentsRoutes`（`src/features/moments/integration/momentsRoutes.ts`）注入 `prerender: false` 的动态与 308 重定向路由，请求期调用 `KOHARU_SUITE_URL`。
- **本地 CMS（`cms/`）**：独立 Hono + Vite 应用（`cms/server.ts`，端口 `4322`），读写 `src/content/blog/`、`.cache/og-data.json` 并通过 `sourceReadHandler`/`sourceWriteHandler` 与写作室共享编辑能力；`/api/*` 中间件校验本机 `Host` 头与可选 `CMS_API_KEY`。
- **CLI 与资产生成**：`scripts/koharu.tsx` 提供备份、恢复、迁移与 LQIP/摘要/相似度生成（`src/scripts/`）。

---

## 2. 核心数据契约与状态边界

### 2.1 Content & Config Schema
| 契约域 | 真实文件路径 | 核心符号名 / 字段说明 |
| --- | --- | --- |
| Blog Collection | `src/content.config.ts`、`src/types/blog.ts` | `blogCollection`、`BlogSchema`、`BlogSchemaInput`；除 `title`/`date` 外包含 `updated`、`draft`、`tocNumbering`、`excludeFromSummary`、`math`、`quiz`、`password`、`keywords`、`colophon`（`colophonEntrySchema`） |
| Live Collection | `src/live.config.ts` | `koharuChannels`（仅 `momentsConfig.enabled` 时定义） |
| Config 归一化 | `src/lib/config/site.ts`、`src/lib/config/types.ts` | `normalizeContentConfig`、`normalizeMotionConfig`、`normalizeEditorConfig`、`normalizeColophonConfig`、`normalizePostActionsConfig`、`normalizeFeaturedSeries`、`normalizeFriendGroups`、`normalizeMomentsConfig` |
| 保留路由集合 | `src/lib/config/reserved-routes.ts` | `RESERVED_ROUTES`（防止 series、moments 等占用的保留段） |
| 绑定图标集 | `src/lib/config/icon-sets.ts` | `BUNDLED_ICON_SETS`（`gg`、`fa6-regular`、`fa6-solid`、`ri`），同步驱动 `astro-icon` 与落款校验 |

### 2.2 路由、多语与原文公开契约
- **动态路由唯一声明点**：`src/pages/_shared/routes.ts`（`postRoute`、`postSourceRoute`、`tagRoute`、`categoryRoute`、`seriesRoute`、`postListRoute`）。
- **多语镜像不变式**：`src/pages/_shared/utils.ts` 的 `localePaths`、`getLocaleStaticPaths`、`MIRROR_EXEMPT` 与 `assertLocaleMirrorsComplete`（当存在非默认已启用 locale 时，凡未列入 `MIRROR_EXEMPT` 的根路由缺失 `src/pages/[lang]/` 镜像即直接构建失败）。
- **原文公开边界**：`src/lib/content/post-source.ts` 的 `isPostSourceEnabled` 与 `isPostSourcePublic` 保证含 `password` 或 `:::encrypted` 指令的博文（及生产环境 `draft`）永不生成 `.md` 原文端点与导入入口。

### 2.3 Nanostores 状态与浏览器存储边界
- **内存全局状态（`src/store/`）**：
  - `src/store/modal.ts`：`$activeModal`（单一互斥弹窗状态：`drawer` | `search` | `codeFullscreen` | `diagramFullscreen` | `imageLightbox` | `settings` | `null`）及 `$isDrawerOpen` 等派生 atom。
  - `src/store/app.ts`：`homeSiderSegmentType`。
  - `src/store/locale.ts`：`$locale`（监听 `astro:page-load` 同步 URL 语言）。
  - 其余域状态：`src/store/settings.ts`、`src/store/announcement.ts`、`src/store/christmas.ts`、`src/store/bgm.ts`、`src/store/player.ts`。
- **浏览器持久化存储键**：
  - `localStorage` 主题与外观：`theme`（`ThemeToggle.tsx` 与 `BootScripts.astro`）、`christmas-enabled`、`christmas-ornament-hidden`（`src/store/christmas.ts`）。
  - `localStorage` 阅读器与通用设置（`src/store/settings-constants.ts` `STORAGE_KEYS`）：`reader-font-preset`、`reader-font-family`、`reader-font-size`、`reader-line-height`、`reader-measure`、`reader-justify`、`site-scroll-progress`、`site-bgm-widget`、`site-motion-level`、`site-master-motion`（历史兼容读取键）、`site-wave`。
  - `localStorage` 公告与音频：`announcement-read-ids:v1`（及迁移源 `announcement-read-ids`）（`src/store/announcement.ts`）；`audio-player-mode`、`audio-player-volume`（`src/store/player.ts`）；歌单缓存（`src/lib/meting.ts`）。
  - `localStorage` 写作室：`koharu-editor:drafts:v1`、`koharu-editor:active:v1`、`koharu-editor:draft:<id>`（`src/features/editor/storage.ts`）；`koharu-editor:og-endpoint:v1`（`src/features/editor/link-service.ts`）。
  - `sessionStorage` 写作室：`koharu-editor:history:v1:<draftId>`（`src/features/editor/editor-history.ts`）。

### 2.4 磁盘缓存、HTTP 接口与环境变量契约
- **构建与进程缓存**：`.cache/og-data.json`（`src/lib/markdown/og-cache.ts`，按读写合并写回以防并发丢失，**刻意提交至 Git**）；`src/lib/content/cache.ts` 的 `memoize`（构建期进程级 Map，开发模式自动跳过）。
- **HTTP 接口**：`GET /api/editor/og?url=...`（`src/features/editor/server/http.ts` `handleEditorOGRequest`、`og-service.ts` `fetchEditorOG`；仅 HTTP(S) 80/443、DNS 公网 IP 校验与固定连接、8s 超时、1 MiB HTML 上限）；本地 CMS 接口 `/api/cms/*`（`cms/server.ts`，含 `list/read/write/source/create/toggle-draft/toggle-sticky/og-data/og-cache/config`）。
- **环境变量**：`KOHARU_SUITE_URL`（Moments 启用时必填且须为纯净 HTTP(S) origin）、`BLOG_PORT`、`ANALYZE`、`EDITOR_OG_HOST`、`EDITOR_OG_PORT`、`EDITOR_OG_ALLOWED_ORIGINS`、`PUBLIC_EDITOR_OG_ENDPOINT`、`CMS_API_KEY`、`VITE_BLOG_DEV_SERVER_URL`。

---

## 3. 高耦合雷区与测试缺口

### 3.1 高耦合雷区
1. **配置双源解析与单向分层陷阱**：`astro.config.mjs` 通过 `loadConfigForAstro()` 独立解析 `config/site.yaml`，而运行时模块走 `src/lib/config/site.ts`。一旦在某处新增配置段或默认逻辑而另一处未调用同款 `normalize*`，构建期插件与运行期渲染即产生分叉；同时 `src/lib/**` 若误引入 `@constants/site-config` 会触发循环依赖。
2. **Markdown 插件顺序敏感 + 编辑器 Worker 双轨同步**：`astro.config.mjs` 的 `unified()` 管道依赖严格先后顺序（`remarkShokaPreprocess` 首置、`remarkMath` 早于文本扫描、`rehypeEncryptedBlock/Post` 末置），而 `src/features/editor/render.ts` 与 `render.worker.ts` 需要在浏览器侧复刻对应渲染链路，改动任一语法插件均需双端同步核验。
3. **i18n 路由镜像强不变式与多源路由冲突**：非默认 locale 启用时，`src/pages/_shared/utils.ts` 的 `assertLocaleMirrorsComplete()` 在构建期扫描 `src/pages/**` 并拒绝任何未入 `MIRROR_EXEMPT` 且缺失 `[lang]/` 镜像的页面；同时 `featuredSeries`、`moments.path`/`aliases` 与 `RESERVED_ROUTES`、`enabledLocaleCodes` 之间存在交叉校验，且明确禁止在 `astro.config.mjs` 中开启 Astro `i18n.fallback`（会破坏 `[seriesSlug].astro`）。
4. **FOUC 内联脚本与响应式状态双处维护**：`src/layouts/BootScripts.astro`（静态内联 script）与 `src/store/settings.ts`、`src/store/christmas.ts`、`src/components/theme/ThemeToggle.tsx` 共同读写同一批 `localStorage` 键与 `<html>` 类名；只改一侧会导致首屏闪屏或水合状态错位。

### 3.2 测试缺口
- **主测试脚本未全覆盖**：`package.json` 的 `pnpm test` 未包含 `pnpm test:editor`（需单独运行）。
- **缺乏单元测试的核心模块**：
  - `src/i18n/`（`config.ts`、`utils.ts`、`content.ts` 及四语词典键完整性）
  - `src/lib/content/` 核心查询与转换层（`posts.ts`、`categories.ts`、`tags.ts`、`locale.ts`、`post-colophon.ts`、`similarities.ts`、`transforms.ts`、`cache.ts`）
  - `src/lib/markdown/` 加密与链接嵌入核心（`remark-encrypted-directive.ts`、`rehype-encrypted-block.ts`、`rehype-encrypted-post.ts`、`remark-link-embed.ts`、`og-fetcher.ts`）
  - `src/store/` 全量状态模块、`src/pages/_shared/`（`routes.ts`、`utils.ts`）、`src/lib/bangumi/`、`cms/src/api/`（除 `source.ts` 外）
- **门禁缺失**：仓库无 `.github/workflows/` CI 自动化门禁；浏览器端测试（`tests/motion/`、`tests/diagram/`、`tests/search/`、`tests/lightbox/`、`tests/toc/`、`tests/editor/*.browser.mjs`）依赖本地服务与 Playwright 环境，不作为日常阻断门禁。

---

## 4. 存量文档与源码关键偏差清单（已归档项标注新路径）

1. **`docs/archive/overview/00-overview.md`**：依赖表写 `astro 5.2.3`（实为 `7.1.3`），目录仍写 `src/content/config.ts`（实为 `src/content.config.ts`）与 `_config.yml`（已删除，现为 `config/site.yaml`），命令写 `ESLint`（实为 Biome）。
2. **`docs/archive/overview/01-architecture.md`**：引用已删除的 `@yeskunall/astro-umami`（已改为本地 `UmamiAnalytics.astro`），`Layout.astro`、`astro.config.mjs` 代码示例均为早期静态写法。
3. **`docs/archive/overview/02-content-system.md`**：Schema 缺 `updated`、`draft`、`tocNumbering`、`excludeFromSummary`、`math`、`quiz`、`password`、`keywords`、`colophon` 及自定义时区解析；分类映射与周刊接口已演进为 `featuredSeries` 列表与 `getNonFeaturedPosts`。
4. **`docs/archive/overview/03-routing.md`**：列出已不存在的 `src/pages/weekly.astro` 与 `src/pages/tags/[...slug].astro`（实为 `[seriesSlug].astro` 与 `tags/[tag].astro`），完全缺失 `[lang]/` 多语镜像、`_shared/routes.ts`、`post/[...slug].md.ts`、写作室与 Moments 注入路由。
5. **`docs/archive/overview/04-component-patterns.md` / `05-ui-components.md` / `06-state-management.md` / `07-theme-system.md`**：核心围绕已删除的 `src/store/ui.ts`、`FloatingErrorBoundary.tsx`、`src/components/ui/card.tsx`、`src/components/theme/ThemeToggle.astro` 展开；实际已演进为 `src/store/modal.ts` 等 9 个 store 与 React 版 `ThemeToggle.tsx` + `BootScripts.astro`。
6. **`docs/archive/overview/09-styling.md`**：入口清单引用不存在的 `theme/font.css` 与旧路径 `global/shadcn.css`（现为 `theme/shadcn.css`），遗漏 30+ 现行组件/主题样式表及 `@layer motion-defaults`。
7. **`docs/archive/overview/10-markdown-system.md`**：仍描述为 Astro 默认内置 Markdown 配置，未反映 `unified()` 管线、Shoka 扩展、加密指令、链接嵌入与 `ContentEnhancer`。
8. **局部偏差与历史快照**：现行 `docs/features/link-embedding.md` 误称 Tweet 嵌入为「服务端渲染，无需客户端 JS」（源码 `EmbedHydrator.tsx` 为客户端 `createPortal` 懒加载 `TweetEmbed`）；现行 `docs/overview/08-animation-system.md` 后半段仍残留旧 `MenuIcon` 教程片段；`docs/archive/overview/12-astro-7-upgrade.md` 与 `docs/archive/design/g2.7-moments-integration.md` 停留在各自 PR 阶段口吻。

---

## 5. 待人工确认与后续待补全边界

- Phase 0 提出的所有架构、分叉、部署策略、休眠模块与质量门禁均已于 Phase 0.5 拍板定稿，当前基线**无未决的架构阻断项**。
- **后续启用休眠能力或配置生产托管时需补全的外部依赖（非未决阻断）**：
  - 若在 Cloudflare Pages（`supeace.pages.dev`）启用 Moments 动态模式或 `/api/editor/og`，需评估运行时适配器与外部服务地址（`KOHARU_SUITE_URL`、独立 OG 实例等，对应文档参见 `docs/features/moments.md` 与 `docs/features/editor-link-service.md`）。
  - 启用 `comment`、`analytics.umami`、`bgm` 时需在 `config/site.yaml` 与对应环境变量补充外部服务端点与凭据。
