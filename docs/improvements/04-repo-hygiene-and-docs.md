# 04. 仓库卫生、遗留杂项与文档 / Skill 同步

## 1. `.claude/skills/blog-writer/SKILL.md` 内容严重过时（P1）

- **位置**：[`.claude/skills/blog-writer/SKILL.md`](../../.claude/skills/blog-writer/SKILL.md)
- **现状问题**：
  - 仍指示 Agent 修改早已删除的 `_config.yml` 和 `category_map`（当前真源为 `config/site.yaml` 的 `categoryMap`）；
  - 分类列表仍停留在上游默认分类，缺少本项目新增的 `项目 (project)`、`论文 (paper)`、`题目练习 (train)`、`算法 (algorithm)`、`番剧 (anime)`；
  - 缺失 `updated`、`math`、`quiz`、`password`、`keywords`、`colophon`（落款）等现行 Frontmatter 字段及 Shoka / Obsidian 语法说明。
- **建议做法**：重写该 Skill，使其直接对齐并引用新编写的 [`docs/features/note-refinement-guide.md`](../features/note-refinement-guide.md)。

## 2. 上游历史遗留文件清理（P2）

- **位置**：
  - `.github/pr-assets/226/`（两张上游 PR #226 的移动端折叠代码块截图）
  - 根目录 `color-palette-infographic.html`（独立静态 HTML 配色演示页，未被应用代码引用）
  - `.github/FUNDING.yml`（若不打算开通 GitHub Sponsors，可直接删除，避免仓库主页显示空的赞助入口）
- **建议做法**：确认不再需要后直接移除，保持仓库根目录与 `.github/` 整洁。

## 3. `GETTING-STARTED.md` 存在断链（P2）

- **位置**：[`GETTING-STARTED.md`](../../GETTING-STARTED.md) 第 189 行、第 418 行
- **现状问题**：两处仍链接到 `./src/content/blog/tools/astro-koharu-guide.md`，但该文件在本仓库中已不存在。
- **建议做法**：改为指向现行的 [`src/content/blog/life/blog-guide.md`](../../src/content/blog/life/blog-guide.md) 或 [`docs/features/note-refinement-guide.md`](../features/note-refinement-guide.md)。

## 4. 现行专题文档的局部偏差收口（P2）

- **位置**：
  - [`docs/features/link-embedding.md`](../features/link-embedding.md)：仍称 Tweet 嵌入为“服务端渲染，无需客户端 JS”，实际源码 `EmbedHydrator.tsx` 已改为客户端 `createPortal` 懒水合；
  - [`docs/overview/08-animation-system.md`](../overview/08-animation-system.md)：后半段仍残留旧版 `MenuIcon` 代码示例。
- **建议做法**：按源码实情修订这两处偏差后，将它们在 [`docs/index.md`](../index.md) 中的状态从 `基本有效（局部偏差）` 升级为 `现行权威`。
