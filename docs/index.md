# 文档总控路由表（SSOT）

> 本文件是仓库文档的唯一路由索引。所有事实有效性以当前源码与配置文件为唯一真相；根目录 [`AGENTS.md`](../AGENTS.md) 已收口为指向 [`.gemini/agent.md`](../.gemini/agent.md) 的薄指针。

## 1. 阅读导航

- **新会话必读**：
  1. [`.gemini/agent.md`](../.gemini/agent.md) — 常驻规则入口、项目专属红线与分层质量门禁
  2. [`docs/index.md`](./index.md) — 本路由表与文档状态分类
  3. [`docs/as-is-baseline.md`](./as-is-baseline.md) — 现状系统拓扑、核心契约、高耦合雷区与已拍板决策
- **修改核心模块前必读**：
  - 架构、配置、内容 Schema、路由、Nanostores、主题、样式与 Markdown 管线：**仅阅读** [`docs/as-is-baseline.md`](./as-is-baseline.md)
  - 动效与减弱动画系统：[`docs/overview/08-animation-system.md`](./overview/08-animation-system.md)（前半段为现行规范，后半段示例以源码为准）
  - 部署形态与缓存边界：[`docs/overview/11-deployment-adapters.md`](./overview/11-deployment-adapters.md)
- **专项参考**：
  - 写作室与 CMS 集成：[`docs/features/editor.md`](./features/editor.md)
  - 编辑器链接预览服务（`/api/editor/og`）：[`docs/features/editor-link-service.md`](./features/editor-link-service.md)
  - 碎碎念动态归档：[`docs/features/moments.md`](./features/moments.md)（另含 [英文版](./features/moments.en.md) / [日文版](./features/moments.ja.md)）
  - 友链分组配置：[`docs/features/friend-link-groups.md`](./features/friend-link-groups.md)
  - 链接嵌入功能：[`docs/features/link-embedding.md`](./features/link-embedding.md)（注意局部偏差：Tweet 为前端 `EmbedHydrator` Portal 懒水合）
  - Agent 笔记完善与写作规范：[`docs/features/note-refinement-guide.md`](./features/note-refinement-guide.md)
- **待优化项巡检（只记录，暂未修改源码）**：
  - 总览与优先级看板：[`docs/improvements/README.md`](./improvements/README.md)（分专题存放配置与内容、静态资产与性能、工程与 CI、仓库卫生与文档 4 份独立清单）

## 2. 现行与有效文档（18 项）

| 路径 | 主题定位 | 源码一致性状态 | 阅读时机 |
| --- | --- | --- | --- |
| [`.gemini/agent.md`](../.gemini/agent.md) | Agent 常驻入口、真实命令、目录地图与 5 条专属红线 | `现行权威` | 新会话启动必读 |
| [`docs/index.md`](./index.md) | 全仓文档总控路由表与状态矩阵 | `现行权威` | 查阅任何文档前 |
| [`docs/as-is-baseline.md`](./as-is-baseline.md) | 现状系统拓扑、核心契约、高耦合雷区、偏差清单与已拍板决策 | `现行权威` | 修改核心模块前必读 |
| [`docs/features/editor.md`](./features/editor.md) | 写作室（`/editor`）与本地 CMS 共享编辑器的启用、功能与回归指南 | `现行权威` | 启用或修改写作室/CMS 前 |
| [`docs/features/editor-link-service.md`](./features/editor-link-service.md) | `/api/editor/og` 链接预览服务的多形态部署、CORS 与安全限制 | `现行权威` | 部署或改动编辑器 OG 服务前 |
| [`docs/features/friend-link-groups.md`](./features/friend-link-groups.md) | 友链分组（`friends.groups`）配置规则、页签切换与 CLI 支持 | `现行权威` | 调整友链分组配置或组件前 |
| [`docs/features/link-embedding.md`](./features/link-embedding.md) | 独行链接嵌入（Tweet/CodePen/OG 卡片）；局部偏差：误称 Tweet 为 SSR | `基本有效（局部偏差）` | 调整链接嵌入语法或卡片前 |
| [`docs/features/moments.md`](./features/moments.md) | 碎碎念（Moments）中文配置、内容语义、缓存边界与验收步骤 | `现行权威` | 启用或修改 Moments 前 |
| [`docs/features/moments.en.md`](./features/moments.en.md) | Moments 英文配置、内容语义与验收步骤 | `现行权威` | 核对 Moments 英文文档时 |
| [`docs/features/moments.ja.md`](./features/moments.ja.md) | Moments 日文配置、内容语义与验收步骤 | `现行权威` | 核对 Moments 日文文档时 |
| [`docs/features/note-refinement-guide.md`](./features/note-refinement-guide.md) | 面向 AI Agent 的笔记完善与写作规范（分类、Frontmatter、落款、Shoka/Obsidian 语法与校验清单） | `现行权威` | Agent 完善或撰写博文前 |
| [`docs/improvements/README.md`](./improvements/README.md) | 仓库待优化项总览与 P0/P1/P2 优先级看板 | `现行权威` | 规划后续优化任务前 |
| [`docs/improvements/01-config-and-content.md`](./improvements/01-config-and-content.md) | 待优化项：站点配置占位符、测试文章、多语言示例与索引缓存 | `现行权威` | 整理配置与内容资产前 |
| [`docs/improvements/02-assets-and-performance.md`](./improvements/02-assets-and-performance.md) | 待优化项：超大封面图/动图压缩、PWA 图标与首页 JSON-LD | `现行权威` | 优化性能与 SEO 前 |
| [`docs/improvements/03-engineering-and-ci.md`](./improvements/03-engineering-and-ci.md) | 待优化项：GitHub Actions CI、脚本拼写与核心模块单测缺口 | `现行权威` | 建设工程门禁与测试前 |
| [`docs/improvements/04-repo-hygiene-and-docs.md`](./improvements/04-repo-hygiene-and-docs.md) | 待优化项：过时 Skill、上游遗留文件、断链与局部文档偏差 | `现行权威` | 清理仓库卫生与同步文档前 |
| [`docs/overview/08-animation-system.md`](./overview/08-animation-system.md) | 减弱动画规范与 Motion 12.43.0 体系（前 38 行准确，后半段含旧示例） | `基本有效（局部偏差）` | 改动动效或减弱动画逻辑前 |
| [`docs/overview/11-deployment-adapters.md`](./overview/11-deployment-adapters.md) | Static nginx 与 Dynamic Astro Node 部署路径、缓存与故障隔离边界 | `现行权威` | 使用或改造动态容器部署时 |

## 3. 已归档文档（`docs/archive/`，严禁作为事实源采信）（16 项）

> 以下文档已于 Phase 0.5 迁入 `docs/archive/` 保留相对路径备查，**严禁**作为现行设计或实现依据。

| 路径 | 原主题定位 | 归档原因 |
| --- | --- | --- |
| [`docs/archive/design/g2.7-moments-integration.md`](./archive/design/g2.7-moments-integration.md) | G2.7 碎碎念动态归档历史设计稿与决策日志 | 阶段性设计稿（头标仍为实施中），已由源码与 `features/moments.md` 接替 |
| [`docs/archive/mermaid-firefox-diagnosis.md`](./archive/mermaid-firefox-diagnosis.md) | Mermaid 误显 SVG 样式文本排查记录 | 一次性问题排障与修复验证快照 |
| [`docs/archive/next-plan.md`](./archive/next-plan.md) | 个人博客演进随手备忘 | 人工确认已过时 |
| [`docs/archive/overview/00-overview.md`](./archive/overview/00-overview.md) | 早期项目总览 | 已过时（误标 Astro 5.2.3、ESLint、`_config.yml`），已并入基线 |
| [`docs/archive/overview/01-architecture.md`](./archive/overview/01-architecture.md) | 早期架构详解 | 已过时（含已删 `@yeskunall/astro-umami` 等），已并入基线 |
| [`docs/archive/overview/02-content-system.md`](./archive/overview/02-content-system.md) | 早期内容系统解析 | 已过时（缺 10+ Schema 字段，旧周刊/分类描述），已并入基线 |
| [`docs/archive/overview/03-routing.md`](./archive/overview/03-routing.md) | 早期路由详解 | 已过时（含已删 `weekly.astro` 等，缺 i18n 镜像与注入路由），已并入基线 |
| [`docs/archive/overview/04-component-patterns.md`](./archive/overview/04-component-patterns.md) | 早期组件模式 | 已过时（依赖已删 `store/ui.ts`、`FloatingErrorBoundary`），已并入基线 |
| [`docs/archive/overview/05-ui-components.md`](./archive/overview/05-ui-components.md) | 早期 UI 组件实现 | 已过时（大篇幅解析已删 `card.tsx` 等），已并入基线 |
| [`docs/archive/overview/06-state-management.md`](./archive/overview/06-state-management.md) | 早期 Nanostores 指南 | 已过时（围绕已删 `src/store/ui.ts`），已并入基线 |
| [`docs/archive/overview/07-theme-system.md`](./archive/overview/07-theme-system.md) | 早期主题系统文档 | 已过时（指向已删 `ThemeToggle.astro` 等），已并入基线 |
| [`docs/archive/overview/09-styling.md`](./archive/overview/09-styling.md) | 早期样式体系 | 已过时（旧样式入口与缺失 30+ 样式表），已并入基线 |
| [`docs/archive/overview/10-markdown-system.md`](./archive/overview/10-markdown-system.md) | 早期 Markdown 管线 | 已过时（未反映 `unified()` 与 Shoka/加密/增强插件），已并入基线 |
| [`docs/archive/overview/12-astro-7-upgrade.md`](./archive/overview/12-astro-7-upgrade.md) | Astro 7 + Vite 8 + Rolldown 前置升级说明 | 历史升级快照，含阶段性「不启用动态路由」旧声明 |
| [`docs/archive/performance/lighthouse-green-review.html`](./archive/performance/lighthouse-green-review.html) | 上游 PR #274 页面优化截图与 Lighthouse 对照 | 上游历史版本离线快照 |
| [`docs/archive/performance/site-loading-2026-10-07.md`](./archive/performance/site-loading-2026-10-07.md) | 2026-10-07 离线性能对比矩阵 | 历史基线性能对比快照 |

## 4. 维护约定

- **新增设计**：后续所有增量特性设计、契约变更提案统一放入 `docs/specs/` 目录（已初始化 `.gitkeep`）。
- **废弃归档**：已过时或一次性历史文档经确认后迁入 `docs/archive/`（保留相对子目录）。
- **同步更新**：任何新增、修改或归档动作完成后，必须同步更新本文件的两张表与阅读导航。
