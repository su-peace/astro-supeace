# Agent 常驻协议（astro-supeace）

> 唯一真相以当前仓库源码与配置文件为准。项目已从上游 `astro-koharu` 彻底分叉独立维护，不再执行 `pnpm koharu update`；根目录 `AGENTS.md` 仅为指向本文的薄指针。

## 1. 项目定位与技术栈

- **定位与部署**：个人博客仓库（`config/site.yaml` 站点名 `苏和の博客` / `supeace`），默认纯静态构建（SSG）；当前生产暂定 Cloudflare Pages（`supeace.pages.dev`），核心层保持平台中立以便迁移，`vercel.json`、`docker/`、`deploy/` 为休眠部署模板暂保留不删。
- **运行时与包管理**：Node.js `>=22.20.0`、`pnpm@10.28.2`（`pnpm-workspace.yaml` 包含 `.` 与 `cms`）。
- **核心依赖版本**：`astro@7.1.3`、`vite@8.1.5`（Rolldown）、`react@19.2.1`、`tailwindcss@4.3.3`、`motion@12.43.0`、`nanostores@^0.11.4`、`@biomejs/biome@^2.3.10`、`typescript@^5.9.3`、`astro-pagefind@^2.0.1`、`@coszone/koharu-astro@0.2.0`、`@astrojs/node@11.0.2`；`cms/` 独立使用 `hono@^4.7.0`、`vite@^7.3.1`。

## 2. 高频可执行命令与分层门禁

- **安装 / 启动**：`pnpm install`、`pnpm cms:install`、`pnpm dev`（4321）、`pnpm cms`（4322）、`pnpm editor:og`
- **构建 / 检查**：`pnpm build`、`pnpm preview`、`pnpm --dir cms build`、`pnpm check`、`pnpm lint`、`pnpm lint:fix`
- **分层质量门禁（已拍板）**：
  - 默认源码改动：`pnpm check && pnpm test && pnpm build`
  - 涉及 Markdown 管线或写作室：`pnpm check && pnpm test && pnpm test:editor && pnpm build`
  - 非日常阻断项：`pnpm knip`、Playwright 浏览器回归（`test:*:browser`、`test:motion:browser`）
- **CI/CD 流水线配置**：**缺失**（无 `.github/workflows/`）

## 3. 源码目录地图

- `config/`：`site.yaml` 与 `i18n-content.yaml` 配置唯一真源。
- `src/pages/`：文件系统路由、`[lang]/` 多语镜像与 `_shared/routes.ts` 统一参数空间。
- `src/content/`、`src/content.config.ts`、`src/live.config.ts`：Git 博文集合与可选 Moments Live Collection 定义。
- `src/features/`：独立特性域，含 `editor/`（写作室与 `/api/editor/og`）与 `moments/`（动态碎碎念）。
- `src/lib/`：纯函数核心层，含 `config/` 归一化、`content/` 查询与落款、`markdown/` 插件管线等。
- `src/components/`、`src/layouts/`：Astro 静态壳、React 交互岛屿与 `BootScripts.astro` 防 FOUC 初始化。
- `src/hooks/`、`src/store/`、`src/styles/`、`src/i18n/`、`src/constants/`、`src/types/`：Hooks、Nanostores 全局状态、Tailwind v4 样式、多语词典、配置装配与类型契约。
- `cms/`、`api/`、`scripts/`、`docker/`、`deploy/`、`tests/`：本地 Hono+Vite CMS、休眠部署模板、Koharu CLI/资产脚本及测试套件。

## 4. 文档加载协议

- 任何编码或设计前，**必须先读** `docs/index.md`，按任务范围按需加载 `docs/as-is-baseline.md` 及专题文档；新增增量设计统一放入 `docs/specs/`。
- **严禁采信** `docs/archive/` 内任何已归档文档作为事实源；`基本有效（局部偏差）` 文档仅作参考，冲突时一律以源码为准。

## 5. 工程硬红线（通用 + 项目专属）

- **通用红线**：零表层补丁（禁绕过校验或 `suppressHydrationWarning`）、零占位实现（禁留 `TODO`/假桩）、契约变更前停机确认、未实测项标「待人工验证」。
- **配置单向分层**：新增或修改 `config/site.yaml` 字段必须经 `src/lib/config/` 下 `normalize*` 纯函数统一收敛默认值，保持 `astro.config.mjs`（`loadConfigForAstro`）与 `site.ts` 一致；严禁 `src/lib/**` 反向导入 `@constants/site-config`。
- **Markdown 管线强序与双端对齐**：修改 `astro.config.mjs` 的 `unified()` 插件链严禁打乱相对顺序（`remarkShokaPreprocess` 首置 -> `remarkMath` 早于文本扫描 -> `rehypeEncryptedBlock` / `rehypeEncryptedPost` 末置）；语法变更须同步对齐 `src/features/editor/render.ts` 与 `render.worker.ts`。
- **i18n 路由不变式**：严禁开启 Astro `i18n.fallback`；多语言启用时新增页面须补齐 `src/pages/[lang]/` 镜像或显式登记 `MIRROR_EXEMPT`，路由不得与 `RESERVED_ROUTES` 及 locale 前缀冲突。
- **休眠模块保护与平台中立**：`moments`、`editor`、`bgm`、`christmas`、`analytics.umami`、`comment` 均计划后续启用，严禁当死代码删除或在改公共层时破坏其契约；核心业务层保持平台中立，避免强绑定 Cloudflare 专属运行时 API。
- **分层质量门禁**：常规改动必过 `pnpm check && pnpm test && pnpm build`；触碰 Markdown 管线或写作室追加 `pnpm test:editor`；`pnpm knip` 与 Playwright 非日常阻断项。
