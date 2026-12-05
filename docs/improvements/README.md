# 仓库待优化项总览（`docs/improvements/`）

> 本目录专门记录针对 `astro-supeace` 的结构化巡检结论与后续优化建议。**所有条目均基于当前仓库源码与配置文件实证得出，暂未直接改动源码**，便于按优先级分批决策与落地。

## 专题文档索引

| 文档 | 关注维度 | 核心问题摘要 |
| --- | --- | --- |
| [`01-config-and-content.md`](./01-config-and-content.md) | 配置、内容与多语言 | 占位符邮箱/链接、未标草稿的测试文章、英文站残留上游示例、旧摘要/相似度缓存 |
| [`02-assets-and-performance.md`](./02-assets-and-performance.md) | 静态资产、性能与 SEO | 首页封面图单张达 3.7 MB、1.9 MB GIF 动图、缺少 `apple-touch-icon` / `theme-color` / `webmanifest` |
| [`03-engineering-and-ci.md`](./03-engineering-and-ci.md) | 工程质量、CI/CD 与测试 | 缺失 GitHub Actions CI、`package.json` 脚本拼写错误、`test:editor` 未入主测试、核心模块测试缺口 |
| [`04-repo-hygiene-and-docs.md`](./04-repo-hygiene-and-docs.md) | 仓库卫生与文档同步 | 过时的 `.claude/skills/blog-writer`、上游 PR 遗留截图、根目录杂项 HTML、`GETTING-STARTED.md` 断链 |

## 建议推进优先级

- **P0（影响线上访客体验或直接暴露占位内容）**
  - 压缩 `public/img/cover/5.webp`、`20.webp`、`15.webp`、`22.webp` 等超大图片（单张 1.3~3.7 MB）
  - 清理或将 `src/content/blog/note/testfunction.md` 设为 `draft: true`
  - 替换 `config/site.yaml` 中的占位邮箱 `mailto:your@email.com`
  - 决定英文站（`en`）是暂时关闭还是清理上游示例文章
- **P1（明显提升可维护性与站点专业度）**
  - 新增 `.github/workflows/ci.yml` 自动跑 `pnpm check && pnpm test && pnpm build`
  - 补齐 `apple-touch-icon.png`、`<meta name="theme-color">` 与 `site.webmanifest`
  - 重新生成 `summaries.json` / `similarities.json` 并更新 `README.md` 站点域名
  - 更新过时的 `.claude/skills/blog-writer/SKILL.md`
- **P2（长期债务清理）**
  - 清理 `.github/pr-assets/226/`、根目录 `color-palette-infographic.html`
  - 修正 `package.json` 的 `lint:fix:unssafe` 拼写与 `GETTING-STARTED.md` 断链
  - 补齐 `src/i18n/`、`src/lib/content/` 与加密管线单元测试
